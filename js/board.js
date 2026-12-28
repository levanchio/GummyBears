// Логика поля: совпадения (линии и квадраты 2×2), бонусы, препятствия, падение фишек
const N=8,wait=ms=>new Promise(r=>setTimeout(r,ms));
const POWER={row:1,col:1,bomb:1};           // бонусы: взрываются от касания или обмена
const SOLID={box:1,gift:1};                 // нельзя двигать, ломаются от взрыва рядом
const HONEY_MAX=18;                         // больше мёд не растекается
const FALL=d=>130+95*Math.sqrt(d);          // время падения на d клеток, мс
const pickOne=a=>a[Math.random()*a.length|0];
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

const Board={el:null,g:[],jelly:[],honey:[],busy:false,id:0,on:{},L:{},

 // ---------- картинки и элементы ----------
 src(p){return 'assets/img/'+(p.k==='box'?'box'+Math.min(2,p.hp):p.k||(p.ice?'ice':p.lock?'lock':p.fuse?'fuse':'bear')+p.t)+'.png'},
 make(p,r,c){
  p.el=document.createElement('div');p.body=document.createElement('div');p.body.className='body';p.el.append(p.body);
  this.dress(p);this.place(p,r,c);this.el.append(p.el);return p},
 // собрать вид фишки заново из её свойств
 dress(p){
  p.el.className='piece '+(p.k?'k-'+p.k+(POWER[p.k]?' special':''):'t'+p.t)+(p.ice?' ice':'')+(p.lock?' locked':'')+(p.magic?' magic':'');
  p.body.innerHTML=(p.magic?'<img class="halo" draggable="false" src="assets/img/magic.png">':'')
   +`<img class="main" draggable="false" src="${this.src(p)}">`
   +(p.fuse?`<span class="fuse${p.fuse<4?' hot':''}"><b>${p.fuse}</b></span>`:'')},
 place(p,r,c){p.r=r;p.c=c;p.el.style.transform=`translate(${c*100}%,${r*100}%)`},
 // падение: разгон, удар, пружинка
 drop(p,r,c,delay=0){
  const from=p.r,d=r-from,ms=FALL(d);this.place(p,r,c);
  p.el.animate([{transform:`translate(${c*100}%,${from*100}%)`},{transform:`translate(${c*100}%,${r*100}%)`}],{duration:ms,delay,easing:'cubic-bezier(.45,.05,.85,.7)',fill:'backwards'});
  const k=Math.min(1,.45+d*.12);
  p.body.animate([{transform:`scale(${1-.1*k},${1+.12*k})`,offset:0},{transform:`scale(${1+.2*k},${1-.24*k})`,offset:.25},{transform:`scale(${1-.1*k},${1+.13*k})`,offset:.55},{transform:`scale(${1+.04*k},${1-.05*k})`,offset:.8},{transform:'none'}],{duration:380,delay:delay+ms-30,easing:'ease-out'});
  return delay+ms},
 // обмен по дуге: одна фишка проходит спереди, другая сзади
 slide(p,r,c,front){
  const a=[p.r,p.c],m=[(a[0]+r)/2,(a[1]+c)/2],at=(y,x,s)=>`translate(${x*100}%,${y*100}%) scale(${s})`;this.place(p,r,c);
  p.el.animate([{transform:at(...a,1)},{transform:at(...m,front?1.22:.78)},{transform:at(r,c,1)}],{duration:240,easing:'ease-in-out'});
  p.body.animate([{rotate:'0deg'},{rotate:(front?1:-1)*((c-a[1])*14||8)+'deg'},{rotate:'0deg'}],{duration:260})},
 // соседи отшатываются от взрыва
 recoil(y,x,power,radius){
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const p=this.g[r][c],d=Math.hypot(r-y,c-x);if(!p||!d||d>radius)continue;
   const f=power*(1-d/(radius+1));p.body.animate([{translate:'0 0'},{translate:`${(c-x)/d*f}% ${(r-y)/d*f}%`},{translate:'0 0'}],{duration:320,delay:d*30,easing:'ease-out'})}},
 refuse(r,c){const p=this.g[r][c];p&&p.body.animate([0,-9,9,-6,5,0].map(x=>({translate:x+'% 0'})),{duration:300})},

 // ---------- создание уровня ----------
 init(el,L,on){
  this.el=el;this.L=L;this.on=on;this.busy=true;this.id++;el.innerHTML='';el.classList.add('waiting');
  const grid=v=>Array.from({length:N},()=>Array(N).fill(v));
  this.jelly=grid(0);this.honey=grid(null);
  this.cherryQueue=L.cherry||0;
  const jm=PATTERNS[L.jelly],bm=PATTERNS[L.box];
  for(let tries=0;tries<200;tries++){
   this.g=grid(null);this.honey=grid(null);
   for(let r=0;r<N;r++)for(let c=0;c<N;c++){
    if(bm&&bm[r][c]!=='.'){this.g[r][c]={t:-1,k:'box',hp:+bm[r][c]||1};continue}
    let t,n=0;do{t=this.rnd();this.g[r][c]={t}}while(this.inMatch(r,c)&&n++<40)}
   this.pickBears(L.ice).forEach(([r,c])=>this.g[r][c].ice=true);
   this.pickBears(L.lock).forEach(([r,c])=>this.g[r][c].lock=true);
   this.pickBears(L.fuse).forEach(([r,c])=>this.g[r][c].fuse=this.fuseTime());
   this.pickBears(L.magic).forEach(([r,c])=>this.g[r][c].magic=true);
   this.pickBears(L.gift).forEach(([r,c])=>this.g[r][c]={t:-1,k:'gift'});
   this.pickBears(Math.min(3,L.cherry||0),r=>r>0&&r<4).forEach(([r,c])=>this.g[r][c]={t:-1,k:'cherry'});
   this.pickBears(L.honey,(r,c)=>r>1).forEach(([r,c])=>this.honey[r][c]=1);
   if(!this.groups().length&&this.moves().length)break}
  this.cherryQueue-=this.count(p=>p.k==='cherry');
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){
   const d=document.createElement('div');d.className='cell'+((r+c)%2?' odd':'');d.style.transform=`translate(${c*100}%,${r*100}%)`;el.append(d);
   if(jm&&jm[r][c]!=='.'){this.jelly[r][c]=+jm[r][c]||1;d.innerHTML='<img class="jelly" draggable="false">';this.drawJelly(r,c)}}
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){this.make(this.g[r][c],r,c);if(this.honey[r][c]){this.honey[r][c]=null;this.pour(r,c)}}},
 // сколько всего надо собрать «автоматических» целей
 autoGoals(){const o={},s=this.jelly.flat().reduce((a,b)=>a+b,0),b=this.count(p=>p.k==='box');if(s)o.jelly=s;if(b)o.box=b;if(this.L.cherry)o.cherry=this.L.cherry;return o},
 // мишки сыплются на поле в начале уровня
 async rain(){
  const id=this.id;this.el.classList.remove('waiting');let end=0;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const p=this.g[r][c];p.r=r-N-1;end=Math.max(end,this.drop(p,r,c,c*35+(N-1-r)*45))}
  Sound.play('rain');await wait(end+150);if(id===this.id)this.busy=false;return id===this.id},
 rnd(){return Math.random()*this.L.colors|0},
 fuseTime(){return 8+(Math.random()*2|0)},
 count(f){return this.g.flat().filter(p=>p&&f(p)).length},
 plain(p){return p&&p.t>=0&&!p.ice&&!p.lock&&!p.fuse&&!p.magic},
 pickBears(n=0,where=()=>true){const a=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(this.plain(this.g[r][c])&&where(r,c))a.push([r,c]);return mix(a).slice(0,n)},
 drawJelly(r,c){const n=this.jelly[r][c],i=this.el.children[r*N+c]?.firstChild||this.el.lastChild.firstChild;if(!i)return;if(n)i.src=`assets/img/jelly${Math.min(2,n)}.png`;else i.remove()},
 pour(r,c){const i=new Image();i.src='assets/img/honey.png';i.className='honey';i.draggable=false;i.style.transform=`translate(${c*100}%,${r*100}%)`;this.honey[r][c]=i;this.el.append(i)},

 // ---------- совпадения и ходы ----------
 tAt(r,c){const p=this.g[r]?.[c];return p&&p.t>=0?p.t:-1},
 // входит ли клетка в линию из 3+ или квадрат 2×2
 inMatch(r,c){
  const t=this.tAt(r,c);if(t<0)return false;const s=(y,x)=>this.tAt(y,x)===t,run=(dy,dx)=>{let n=0;while(s(r+dy*(n+1),c+dx*(n+1)))n++;return n};
  if(run(0,1)+run(0,-1)>1||run(1,0)+run(-1,0)>1)return true;
  for(const y of [-1,1])for(const x of [-1,1])if(s(r+y,c)&&s(r,c+x)&&s(r+y,c+x))return true;
  return false},
 groups(){const out=[];
  for(const v of [0,1])for(let i=0;i<N;i++)for(let j=0;j<N;){const at=k=>v?[k,i]:[i,k],t=this.tAt(...at(j));let e=j+1;while(e<N&&t>=0&&this.tAt(...at(e))===t)e++;
   if(e-j>2)out.push({v,cells:Array.from({length:e-j},(_,k)=>at(j+k))});j=e}
  for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++){const t=this.tAt(r,c);if(t>=0&&this.tAt(r,c+1)===t&&this.tAt(r+1,c)===t&&this.tAt(r+1,c+1)===t)out.push({square:[r+.5,c+.5],t,cells:[[r,c],[r,c+1],[r+1,c],[r+1,c+1]]})}
  return out},
 canMove(r,c){const p=this.g[r]?.[c];return !!p&&!p.lock&&!SOLID[p.k]&&!this.honey[r][c]},
 moves(){const out=[],g=this.g;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(this.canMove(r,c))for(const [y,x] of [[r+1,c],[r,c+1]])if(this.canMove(y,x)){
   const a=g[r][c],b=g[y][x];if(a.t>=0&&a.t===b.t)continue;
   g[r][c]=b;g[y][x]=a;if(this.inMatch(r,c)||this.inMatch(y,x))out.push([[r,c],[y,x]]);g[r][c]=a;g[y][x]=b}
  return out},
 hint(){const m=this.moves();if(m.length)return pickOne(m);for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(POWER[this.g[r][c]?.k])return [[r,c]];return null},

 // ---------- ход игрока ----------
 swapData(a,b){const g=this.g,A=g[a[0]][a[1]],B=g[b[0]][b[1]];g[a[0]][a[1]]=B;g[b[0]][b[1]]=A;this.slide(A,...b,true);this.slide(B,...a,false)},
 async swap(a,b,free){
  if(this.busy)return false;
  if(!free)for(const q of [a,b])if(!this.canMove(...q)){Sound.play('bad');this.refuse(...q);return false}
  this.busy=true;const id=this.id;Sound.play('swap');this.swapData(a,b);await wait(250);if(id!==this.id)return false;
  const sp=[a,b].filter(([r,c])=>POWER[this.g[r][c].k]);this.honeyHit=false;
  if(sp.length)await this.clear(sp);
  else if(!free&&!this.inMatch(...a)&&!this.inMatch(...b)){Sound.play('bad');this.swapData(a,b);await wait(250);if(id===this.id)this.busy=false;return false}
  if(!free)this.on.move();
  await this.settle([b,a],id,!free);return true},
 // удар бустером или касание бонуса (turn — считается ходом)
 async hit(cells,turn){if(this.busy)return;this.busy=true;const id=this.id;this.honeyHit=false;if(turn)this.on.move();await this.clear(cells);await this.settle([],id,turn)},
 // всё, что происходит после хода, пока поле не успокоится
 async settle(pref,id,turn){let combo=0;
  while(id===this.id){
   if(this.g.some(row=>row.includes(null))){await this.fall();continue}
   if(await this.takeCherries())continue;
   const G=this.groups();
   if(G.length){combo++;await this.explode(G,pref,combo);pref=[];continue}
   if(turn&&!this.on.done()){turn=false;await this.nature();continue}
   if(!this.on.done()&&!this.moves().length&&!this.count(p=>POWER[p.k])){await this.shuffle(id);continue}
   this.busy=false;this.on.settled();return}},
 // взрыв собранных линий и квадратов
 async explode(G,pref,combo){
  const cells=[],spawn=[],merge={},squares=[];
  for(const {cells:run,v,square,t} of G){cells.push(...run);
   if(square){squares.push([...square,t]);continue}
   if(run.length>3){const free=run.filter(([y,x])=>!this.g[y][x].ice&&!this.g[y][x].lock),at=free.find(q=>pref.some(p=>q+''===p+''))||free[free.length>>1];
    if(at){spawn.push({at,k:run.length>4?'bomb':v?'col':'row'});run.forEach(([y,x])=>merge[y*N+x]=at)}}}
  for(const {cells:q,square} of G)if(square)q.forEach(([y,x])=>merge[y*N+x]??=square);
  await this.clear(cells,{spawn,merge,squares,combo,match:true})},

 async clear(cells,{spawn=[],merge={},squares=[],combo=1,match=false}={}){
  const hits=new Map(),delay={},q=[],id=this.id;let boom=false,rocket=false,adj=[];
  const add=(r,c)=>{const key=r*N+c;if(this.g[r][c]&&!hits.has(key)){hits.set(key,[r,c]);q.push([r,c])}};
  cells.forEach(x=>add(...x));
  for(let i=0;i<q.length;i++){const [r,c]=q[i],k=this.g[r][c].k,d0=delay[r*N+c]||0;
   if(k==='row'||k==='col'){const h=k==='row';rocket=true;setTimeout(()=>{if(id===this.id){FX.rocket(this.el,k,r,c);this.recoil(r,c,16,2)}},d0);
    for(let j=0;j<N;j++){const y=h?r:j,x=h?j:c;delay[y*N+x]??=d0+Math.abs(j-(h?c:r))*45;add(y,x)}}
   if(k==='bomb'){boom=true;setTimeout(()=>{if(id===this.id)FX.bomb(this.el,r,c)},d0);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++){delay[y*N+x]??=d0+Math.hypot(y-r,x-c)*55;add(y,x)}}}
  // соседи совпадения: ломаются вафли и подарки, смывается мёд
  if(match)for(const [r,c] of cells)for(const [y,x] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]]){if(y<0||x<0||y>=N||x>=N)continue;if(SOLID[this.g[y][x]?.k])hits.set(y*N+x,[y,x]);else if(this.honey[y][x])adj.push([y,x])}
  adj.forEach(([r,c])=>this.wash(r,c,60));

  const list=[...hits.values()],any=f=>list.some(([r,c])=>f(this.g[r][c]));
  if(any(p=>p.ice))Sound.play('ice');if(any(p=>SOLID[p.k]))Sound.play('crunch');if(any(p=>p.lock))Sound.play('unlock');
  Sound.play(boom?'bomb':rocket?'rocket':squares.length?'square':'pop',combo);
  if(boom)FX.shake(16,650);else if(rocket)FX.shake(6,300);else if(combo>2)FX.shake(3,220);
  for(const [y,x,t] of squares){FX.square(this.el,y,x,t);this.recoil(y,x,14,2.6)}

  const got={};let pts=0;const count=(k,r,c,d)=>{got[k]=(got[k]||0)+1;this.on.fly(k,r,c,d)};
  for(const [r,c] of list){const p=this.g[r][c],key=r*N+c,d=delay[key]||0,later=f=>setTimeout(()=>{if(id===this.id)f()},d);
   if(this.honey[r][c])this.wash(r,c,d);
   if(this.jelly[r][c]&&!SOLID[p.k]&&p.k!=='cherry'){this.jelly[r][c]--;pts+=40;count('jelly',r,c,d);later(()=>{this.drawJelly(r,c);FX.chips(this.el,r,c,['#ff8fbd','#ffd0e6','#c47bea'],8)})}
   if(p.k==='cherry')continue;
   if(p.k==='box'&&--p.hp>0){pts+=20;later(()=>{p.body.querySelector('.main').src=this.src(p);this.refuse(r,c);FX.chips(this.el,r,c,['#e9a24e','#ffd99a','#7a4021'],10)});continue}
   if(p.lock){p.lock=false;pts+=30;later(()=>this.unlock(p,r,c));continue}
   if(p.ice){p.ice=false;pts+=30;later(()=>this.thaw(p,r,c));continue}
   pts+=20*combo;this.g[r][c]=null;
   if(p.k==='box'){pts+=40;count('box',r,c,d);later(()=>FX.chips(this.el,r,c,['#e9a24e','#ffd99a','#7a4021'],26))}
   else if(p.k==='gift')later(()=>{FX.gift(this.el,r,c);this.on.gift(r,c)});
   else if(p.t>=0)count(p.t,r,c,d);
   this.vanish(p,r,c,d,merge[key],id)}
  const made=[];
  for(const s of spawn){const [r,c]=s.at;if(this.g[r][c])continue;const p=this.make({t:-1,k:s.k},r,c);this.g[r][c]=p;made.push(p);
   p.body.animate([{transform:'scale(0) rotate(-200deg)'},{transform:'scale(1.5) rotate(15deg)',offset:.6},{transform:'none'}],{duration:460,delay:170,fill:'backwards',easing:'ease-out'});
   setTimeout(()=>{if(id===this.id)FX.born(this.el,r,c)},190)}
  if(made.length)Sound.play('born');
  const mid=squares[0]||q[q.length>>1]||[3,3];this.text('+'+pts,mid[1],mid[0],combo);this.on.collect(got,pts);
  if(combo>1)FX.praise(this.el,combo);else if(squares.length&&match)FX.praise(this.el,0);
  await wait(boom?950:rocket?720:squares.length||made.length?600:480)},
 // мишка лопается: сжался — раздулся — брызги; при слиянии летит в точку сбора
 vanish(p,r,c,d,to,id){
  const jump=to?`translate(${(to[1]-c)*100}%,${(to[0]-r)*100}%)`:'none',spin=to&&to[0]%1?` rotate(${200}deg)`:'';
  p.el.style.zIndex=3;
  p.body.animate(to?[{transform:'scale(1)'},{transform:'scale(1.15,.9)',offset:.25},{transform:`${jump} scale(.35)${spin}`,opacity:.9}]
   :[{transform:'scale(1)'},{transform:'scale(1.25,.72)',offset:.35},{transform:'scale(.85,1.3)',offset:.65},{transform:'scale(1.45)',opacity:0}],{duration:to?230:220,delay:d,fill:'both',easing:'ease-in'});
  setTimeout(()=>{p.el.remove();if(id!==this.id)return;if(p.t>=0)FX.burst(this.el,r,c,p.t,to?.5:1)},d+(to?225:150))},
 thaw(p,r,c){
  p.body.animate([0,-7,7,-5,0].map((x,i)=>({translate:x+'% 0',rotate:x*.7+'deg',scale:1+i*.05})),{duration:240});
  setTimeout(()=>{if(!p.el.isConnected)return;this.dress(p);FX.ice(this.el,r,c);p.body.animate([{transform:'scale(1.4)',filter:'brightness(2)'},{transform:'scale(.92)'},{transform:'none',filter:'none'}],{duration:420,easing:'ease-out'})},240)},
 unlock(p,r,c){this.dress(p);FX.chips(this.el,r,c,['#6d1f42','#b04a72','#ffc02e'],18);p.body.animate([{transform:'scale(.8)'},{transform:'scale(1.3) rotate(-8deg)'},{transform:'scale(.95) rotate(4deg)'},{transform:'none'}],{duration:460,easing:'ease-out'})},
 wash(r,c,d){const i=this.honey[r][c];if(!i)return;this.honey[r][c]=null;this.honeyHit=true;const id=this.id;
  setTimeout(()=>{if(id===this.id)FX.chips(this.el,r,c,['#ffc52e','#ffe48a','#e88a00'],14,true)},d);
  i.animate([{opacity:1},{scale:'1.25',opacity:0}],{duration:260,delay:d,fill:'both'});setTimeout(()=>i.remove(),d+260);Sound.play('honey')},

 // ---------- падение ----------
 async fall(){let end=0;
  for(let c=0;c<N;c++){let w=N-1;
   for(let r=N-1;r>=0;r--){const p=this.g[r][c];if(!p)continue;if(w!==r){this.g[r][c]=null;this.g[w][c]=p;end=Math.max(end,this.drop(p,w,c,(N-1-r)*8))}w--}
   for(let r=w;r>=0;r--){const p=this.make(this.fresh(),r-w-1,c);this.g[r][c]=p;end=Math.max(end,this.drop(p,r,c,(N-1-r)*8))}}
  await wait(end+20);Sound.play('land')},
 // новая фишка сверху — иногда с сюрпризом
 fresh(){const L=this.L,chance=x=>Math.random()<x;
  const ch=this.cherryQueue>0?this.count(p=>p.k==='cherry'):3;
  if(ch<3&&(!ch||chance(.2))){this.cherryQueue--;return{t:-1,k:'cherry'}}
  if(L.gift&&this.count(p=>p.k==='gift')<L.gift&&chance(.008))return{t:-1,k:'gift'};
  const p={t:this.rnd()};
  if(chance((L.ice||0)*.003))p.ice=true;
  else if(chance((L.lock||0)*.003))p.lock=true;
  else if(L.fuse&&this.count(q=>q.fuse)<L.fuse&&chance(.04))p.fuse=this.fuseTime();
  else if(L.magic&&this.count(q=>q.magic)<L.magic&&chance(.06))p.magic=true;
  return p},
 async takeCherries(){const row=N-1,cs=[];for(let c=0;c<N;c++)if(this.g[row][c]?.k==='cherry')cs.push(c);if(!cs.length)return false;
  for(const c of cs){const p=this.g[row][c];this.g[row][c]=null;this.on.fly('cherry',row,c,0);FX.born(this.el,row,c);p.el.remove();this.text('+500',c,row,3)}
  Sound.play('cherry');this.on.collect({cherry:cs.length},500*cs.length);await wait(320);return true},

 // ---------- жизнь поля после хода ----------
 async nature(){let ms=0;
  // хамелеоны меняют цвет (но сами совпадений не создают)
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const p=this.g[r][c];if(!p.magic)continue;const old=p.t,ok=[];
   for(let t=0;t<this.L.colors;t++)if(t!==old){p.t=t;if(!this.inMatch(r,c))ok.push(t)}
   p.t=ok.length?pickOne(ok):old;if(p.t===old)continue;ms=Math.max(ms,300);
   p.body.animate([{transform:'scale(1)'},{transform:'scale(0,1.15)'},{transform:'scale(1)'}],{duration:320});setTimeout(()=>{if(p.el.isConnected)this.dress(p)},160);FX.sparkle(this.el,r,c)}
  // мёд растекается, если его не тронули
  const hs=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(this.honey[r][c])hs.push([r,c]);
  if(hs.length&&!this.honeyHit&&hs.length<HONEY_MAX){const to=[];
   for(const [r,c] of hs)for(const [y,x] of [[r-1,c],[r+1,c],[r,c-1],[r,c+1]])if(this.g[y]?.[x]&&!this.honey[y][x]&&this.g[y][x].t>=0)to.push([y,x,r,c]);
   if(to.length){const [y,x,r,c]=pickOne(to);this.pour(y,x);this.honey[y][x].animate([{translate:`${(c-x)*60}% ${(r-y)*60}%`,scale:'.3',opacity:.4},{translate:'0 0',scale:'1.12',opacity:1,offset:.7},{scale:'1'}],{duration:420,easing:'ease-out'});Sound.play('honey');ms=Math.max(ms,380)}}
  // мишки-будильники тикают
  let tick=false;
  for(let r=0;r<N;r++)for(let c=0;c<N;c++){const p=this.g[r][c];if(!p.fuse)continue;p.fuse--;tick=true;
   if(p.fuse>0){const f=p.body.querySelector('.fuse');if(f){f.lastChild.textContent=p.fuse;f.classList.toggle('hot',p.fuse<4);f.animate([{scale:1},{scale:1.35},{scale:1}],{duration:260})}continue}
   delete p.fuse;this.dress(p);FX.alarm(this.el,r,c);FX.shake(8,400);this.on.penalty(2,r,c);Sound.play('alarm');ms=Math.max(ms,600);
   for(let y=r-1;y<=r+1;y++)for(let x=c-1;x<=c+1;x++){const q=this.g[y]?.[x];if(this.plain(q)){q.ice=true;this.dress(q);q.body.animate([{transform:'scale(.7)',filter:'brightness(2)'},{transform:'scale(1.12)'},{transform:'none',filter:'none'}],{duration:360})}}}
  if(tick)Sound.play('tick');
  if(ms)await wait(ms)},
 // ходов нет — перемешиваем мишек, препятствия остаются на местах
 async shuffle(id){
  const at=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)if(this.g[r][c].t>=0)at.push([r,c]);const ps=at.map(([r,c])=>this.g[r][c]);let ok=false;
  for(let i=0;i<300&&!ok;i++){mix(ps);at.forEach(([r,c],k)=>this.g[r][c]=ps[k]);if(i>150)ps.forEach(p=>p.t=this.rnd());ok=!this.groups().length&&this.moves().length>0}
  FX.banner(this.el,T('mixing'));Sound.play('rain');
  at.forEach(([r,c])=>{const p=this.g[r][c];this.dress(p);this.slide(p,r,c,Math.random()<.5)});
  // совсем нет вариантов (всё залито мёдом или в цепях) — дарим бомбу
  if(!ok){const [r,c]=pickOne(at),p=this.g[r][c];Object.assign(p,{t:-1,k:'bomb',ice:false,lock:false,fuse:0,magic:false});this.dress(p)}
  await wait(700)},
 text(s,c,r,combo=1){const d=document.createElement('div');d.className='float f'+Math.min(combo,4);d.textContent=s;d.style.left=(c+.5)*12.5+'%';d.style.top=r*12.5+'%';this.el.append(d);setTimeout(()=>d.remove(),950)}
};
