// Экраны, таймер, бустеры, управление, сохранение
const $=id=>document.getElementById(id);
let save={lang:'ru',sfx:true,music:true,stars:[]};
try{Object.assign(save,JSON.parse(localStorage.getItem('bears3')))}catch(e){}
const langOf=c=>{c=(c||'').slice(0,2);return c==='tr'?'tr':['ru','be','kk','uk','uz'].includes(c)?'ru':'en'};
if(!save.manual)save.lang=langOf(navigator.language);delete save.openAll;
const store=()=>{try{localStorage.setItem('bears3',JSON.stringify(save))}catch(e){}cloudSave()};
// облако Яндекса: берём лучший результат по каждому уровню из двух копий
let player=null;
const cloudSave=()=>player?.setData({stars:Array.from(save.stars,s=>s||0)},true).catch(e=>console.warn('cloud save',e));
async function cloudLoad(){try{player=await ysdk.getPlayer();const d=await player.getData(['stars']),c=d.stars||[];
 save.stars=Array.from({length:Math.max(c.length,save.stars.length)},(_,i)=>Math.max(c[i]||0,save.stars[i]||0));store()}catch(e){console.warn('cloud load',e)}}
// реклама за вознаграждение: награда только после onRewarded
let adBusy=false,revived=false;
function reward(give){if(!ysdk||adBusy)return;adBusy=true;let got=false;const id=Board.id,end=()=>{adBusy=false;Sound.mute('ad',false)};
 ysdk.adv.showRewardedVideo({callbacks:{onOpen:()=>Sound.mute('ad',true),onRewarded:()=>got=true,onClose:()=>{end();if(got&&id===Board.id)give();got=false},onError:end}})}
const T=k=>TEXT[save.lang][k];
// звёзды по остатку ходов: 3 — осталось от 30%, 2 — от 12%
const need=L=>[Math.ceil(L.moves*.3),Math.ceil(L.moves*.12)],rating=()=>{const [a,b]=need(LEVELS[lv]);return revived?1:moves>=a?3:moves>=b?2:1};
Sound.sfx=save.sfx;Sound.music=save.music;
let lv=0,left={},flying={},score=0,shown=0,moves=0,playing=false,tool=null,pick=null,used={};
const MAX={hammer:3,swap:5,boost:2};

function modal(title,body,buttons){const b=$('box');b.innerHTML=`<h2>${title}</h2>${body}`;
 buttons.forEach(([label,fn])=>{const e=document.createElement('button');e.className='btn';e.style.animationDelay=.12+b.children.length*.05+'s';e.textContent=label;e.onclick=()=>{Sound.start();fn()};b.append(e)});
 $('modal').classList.add('show')}
const close=()=>$('modal').classList.remove('show');

const star=on=>`<img class="star${on?'':' off'}" src="assets/img/star.svg">`,stars=n=>[0,1,2].map(i=>star(i<n)).join('');
function hud(){const L=LEVELS[lv];$('title').textContent=T('level')+' '+(lv+1);
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=T(e.dataset.i));document.documentElement.lang=save.lang;
 $('clock').textContent=moves;$('clock').classList.toggle('low',moves<=5);
 $('fill').style.width=moves/L.moves*100+'%';
 const n=rating();if($('rate').dataset.n!=n){$('rate').dataset.n=n;$('rate').innerHTML=stars(n)}
 document.querySelectorAll('.bar span').forEach((e,i)=>{e.style.left=need(L)[i]/L.moves*100+'%';e.innerHTML=star(moves>=need(L)[i])});
 for(const k in left){const n=left[k]+(flying[k]||0),e=$('goals').querySelector(`[data-k="${k}"] span`),v=n?'×'+n:'✔';if(e&&e.textContent!==v)e.textContent=v}}
const icon=k=>`assets/img/${k==='jelly'?'jelly1':k==='box'?'box2':k==='cherry'?k:'bear'+k}.png`;
// цели рисуются один раз, дальше меняются только числа
function goals(){$('goals').classList.toggle('many',Object.keys(left).length>4);$('goals').innerHTML=Object.entries(left).map(([k,n])=>`<div data-k="${k}"><img src="${icon(k)}"><span>×${n}</span></div>`).join('')}
// очки «накручиваются»
function roll(){if(shown===score)return;shown+=Math.ceil((score-shown)/6);$('score').textContent=shown}setInterval(roll,40);
const bump=e=>e&&e.animate([{transform:'scale(1)'},{transform:'scale(1.35) rotate(-6deg)'},{transform:'scale(.94) rotate(3deg)'},{transform:'none'}],{duration:320,easing:'ease-out'});
// впервые встретившиеся на этом уровне элементы
const NEWS=LEVELS.map((L,i)=>i?Object.keys(L).filter(k=>TEXT.ru.intro[k]&&!LEVELS.slice(0,i).some(q=>q[k])):['square']);
const newsPic=k=>k==='square'?'<img src="assets/img/bear1.png">'.repeat(4):k==='ice'?'<img src="assets/img/ice3.png">':
 k==='lock'?'<img src="assets/img/lock2.png">':k==='honey'?`<img src="assets/img/bear2.png"><img src="assets/img/${k}.png">`:k==='magic'?'<img src="assets/img/magic.png"><img class="mini" src="assets/img/bear5.png">':k==='jelly'?'<img src="assets/img/jelly1.png"><img src="assets/img/bear3.png">':
 k==='fuse'?'<img src="assets/img/fuse0.png">':`<img src="assets/img/${k==='box'?'box2':k}.png">`;
const newsCard=k=>`<div class="news"><div class="pic n-${k}">${newsPic(k)}</div><div><em>${T('news')}</em><b>${T('intro')[k][0]}</b><p>${T('intro')[k][1]}</p></div></div>`;
const world=i=>WORLDS[Math.min(WORLDS.length-1,i/5|0)];
function scenery(i){const w=world(i);$('sky').style.backgroundImage=`url(assets/img/${w.bg})`;$('tint').style.background=w.tint}
function boosters(){$('boosters').innerHTML='';for(const k in MAX){const b=document.createElement('button'),n=MAX[k]-(used[k]||0);b.dataset.b=k;const ad=!n&&!!ysdk;b.disabled=!n&&!ad;
 b.className=tool===k?'on':'';b.innerHTML=`<img src="assets/img/${k}.png"><em>${ad?'▶+1':'×'+n}</em><div>${T(k)}</div>`;
 b.onclick=()=>{if(Board.busy)return;if(ad){if(playing)reward(()=>{used[k]--;boosters()});return}if(!n)return;tool=tool===k?null:k;unpick();boosters()};$('boosters').append(b)}
 $('board').classList.toggle('aim',!!tool)}
function unpick(){if(pick)Board.g[pick[0]][pick[1]]?.el.classList.remove('sel');pick=null}
function spend(){used[tool]=(used[tool]||0)+1;tool=null;boosters()}

const done=()=>Object.values(left).every(n=>!n);
function start(i){$('game').classList.remove('hidden');WorldMap.hide();playing=false;lv=i;const L=LEVELS[i];scenery(i);score=shown=0;moves=LEVELS[i].moves;flying={};used={};revived=false;tool=pick=null;$('score').textContent=0;
 Board.init($('board'),L,{done,
  collect(got,p){score+=p;for(const k in got)if(k in left)left[k]=Math.max(0,left[k]-got[k]);if(done())playing=false;hud();bump($('score'))},
  // мишка летит к счётчику, число меняется, когда он долетел
  fly(k,r,c,delay){if(!(k in left)||left[k]-(flying[k]||0)<=0)return;const id=Board.id,to=$('goals').querySelector(`[data-k="${k}"] img`);if(!to)return;
   flying[k]=(flying[k]||0)+1;const pic=k==='box'?'assets/img/box1.png':icon(k);
   setTimeout(()=>{if(id!==Board.id)return;const [x,y,w]=FX.at($('board'),r,c);FX.fly(pic,x,y,w*.85,to,()=>{if(id!==Board.id)return;flying[k]=Math.max(0,flying[k]-1);hud();bump(to);Sound.play('goal')})},delay+130)},
  move(){moves=Math.max(0,moves-1);hud();bump($('clock'))},
  penalty(n,r,c){moves=Math.max(0,moves-n);Board.text(`−${n} ${T('mv')}`,c,r,5);hud();bump($('clock'))},
  gift(r,c){const id=Board.id,k=pickOne(Object.keys(MAX)),to=$('boosters').querySelector(`[data-b="${k}"] img`),[x,y,w]=FX.at($('board'),r,c);Sound.play('gift');
   FX.fly(`assets/img/${k}.png`,x,y,w*1.2,to,()=>{if(id!==Board.id)return;used[k]=(used[k]||0)-1;boosters();bump($('boosters').querySelector(`[data-b="${k}"]`))})},
  settled(){idle=0;if(done())win();else if(!moves)lose()}});
 left={...L.goals,...Board.autoGoals()};goals();hud();boosters();
 modal(T('level')+' '+(i+1),`${NEWS[i].map(newsCard).join('')}<p>${T('goal')}</p><div class="goals card">${$('goals').innerHTML}</div><p>${T('time')}: ${L.moves}<br>${T('t3')} ${need(L)[0]}<br>${T('t2')} ${need(L)[1]}</p>`,
  [[T('play'),async()=>{close();if(await Board.rain()){playing=true;idle=0}}],[T('map'),map]])}
async function win(){const n=rating(),id=Board.id;playing=false;save.stars[lv]=Math.max(n,save.stars[lv]||0);store();Board.busy=true;Sound.play('win');FX.fireworks();
 // мишки прыгают волной
 Board.g.forEach((row,r)=>row.forEach((p,c)=>p?.body.animate([{transform:'none'},{transform:'scale(1.15,.8)',offset:.2},{transform:'translateY(-55%) scale(.92,1.12) rotate(8deg)',offset:.5},{transform:'scale(1.15,.82)',offset:.8},{transform:'none'}],{duration:620,delay:(r+c)*45,easing:'ease-out'})));
 await wait(1300);if(id!==Board.id||$('map').classList.contains('show'))return;
 const btn=[[T('restart'),()=>start(lv)],[T('map'),map]];if(lv<LEVELS.length-1)btn.unshift([T('next'),()=>{showAd();start(lv+1)}]);
 modal(T('win'),`<div class="stars">${stars(n)}</div><p>${T('left')}: ${moves}<br>${T('score')}: ${score}</p>`,btn)}
function lose(){playing=false;Sound.play('bad');const btn=[[T('restart'),()=>start(lv)],[T('map'),map]];
 if(ysdk&&!revived)btn.unshift([T('revive'),()=>reward(()=>{revived=true;moves+=5;close();playing=true;idle=0;hud()})]);
 modal(T('lose'),`<p>${T('loseText')}</p>`,btn)}
function map(){playing=false;Board.id++;close();WorldMap.show()}
function settings(back){const flip=k=>()=>{save[k]=!save[k];Sound[k]=save[k];store();settings(back)};
 modal(T('settings'),'',[[T('lang'),()=>{save.lang={ru:'en',en:'tr',tr:'ru'}[save.lang];save.manual=true;store();hud();boosters();settings(back)}],
  [`${T('sound')}: ${T(save.sfx?'on':'off')}`,flip('sfx')],[`${T('music')}: ${T(save.music?'on':'off')}`,flip('music')],[T('resume'),back]])}
function pause(){if(!playing)return;playing=false;modal(T('pause'),'',[[T('resume'),()=>{close();playing=true}],[T('restart'),()=>start(lv)],[T('settings'),()=>settings(()=>{playing=true;pause()})],[T('map'),map]])}
$('pause').onclick=pause;
$('gear').onclick=()=>{if(!playing)return;playing=false;settings(()=>{close();playing=true})};

let down=null;
const cellAt=e=>{const b=$('board').getBoundingClientRect(),r=(e.clientY-b.top)/b.height*8|0,c=(e.clientX-b.left)/b.width*8|0;return r>=0&&r<8&&c>=0&&c<8?[r,c]:null};
async function move(a,b){unpick();const sw=tool==='swap',ok=await Board.swap(a,b,sw);if(ok&&sw&&tool==='swap')spend()}
// бустер прилетает на поле, замахивается и бьёт
async function strike(k,[r,c],cells){spend();const id=Board.id;Board.busy=true;const i=new Image();i.src=`assets/img/${k}.png`;i.className='strike';i.style.left=c*12.5+'%';i.style.top=r*12.5+'%';$('board').append(i);
 i.animate(k==='hammer'?[{transform:'translate(60%,-70%) scale(0) rotate(0deg)'},{transform:'translate(55%,-65%) scale(1.7) rotate(45deg)',offset:.55},{transform:'translate(10%,-15%) scale(1.7) rotate(-35deg)'}]
  :[{transform:'translateY(-260%) scale(1.8) rotate(-200deg)',opacity:.4},{transform:'scale(1.3) rotate(0deg)',offset:.7},{transform:'scale(1.9,1.2)'}],{duration:340,easing:'ease-in',fill:'forwards'});
 await wait(340);i.remove();if(id!==Board.id)return;const [x,y,w]=FX.at($('board'),r,c);FX.rays(x,y,w*(k==='boost'?3:1.6),'#fff6c2');FX.ring(x,y,w*(k==='boost'?2.6:1.2),'#fff',16);FX.shake(k==='boost'?12:6,320);if(k==='boost'){FX.confetti(x,y,40,w*.16);Sound.play('bomb')}
 Board.busy=false;Board.hit(cells)}
// подсказка, если игрок задумался
let idle=0;setInterval(()=>{if(!playing||Board.busy||pick||tool){idle=0;return}if(++idle<8)return;idle=0;const h=Board.hint();if(!h)return;
 h.forEach(([r,c],i)=>{const o=h[1-i]||[r-.3,c];Board.g[r][c].body.animate([{translate:'0 0'},{translate:`${(o[1]-c)*22}% ${(o[0]-r)*22}%`},{translate:'0 0'},{translate:`${(o[1]-c)*22}% ${(o[0]-r)*22}%`},{translate:'0 0'}],{duration:1000,easing:'ease-in-out'})})},1000);
let hov=null;
$('board').addEventListener('pointermove',e=>{const at=cellAt(e),p=at&&e.pointerType==='mouse'&&Board.g[at[0]][at[1]];if(p===hov)return;hov?.el.classList.remove('hover');hov=p;if(p&&playing){p.el.classList.add('hover');Sound.tone(720,.06,'sine',.03)}});
$('board').addEventListener('pointerleave',()=>{hov?.el.classList.remove('hover');hov=null});
$('board').onpointerdown=e=>{Sound.start();idle=0;if(!playing||Board.busy)return;const at=cellAt(e);if(!at)return;const [r,c]=at;
 if(tool==='hammer'){if(Board.g[r][c].k==='cherry'){Sound.play('bad');return Board.refuse(r,c)}return strike('hammer',at,[at])}
 if(tool==='boost'){const a=[];for(let y=r-1;y<=r+1;y++)for(let x=c-1;x<=c+1;x++)if(y>=0&&y<8&&x>=0&&x<8)a.push([y,x]);return strike('boost',at,a)}
 if(pick){const d=Math.abs(pick[0]-r)+Math.abs(pick[1]-c);if(d===1||(d&&tool==='swap'))return move(pick,at)}
 unpick();if(!tool&&!Board.canMove(r,c)&&!POWER[Board.g[r][c].k]){Sound.play('bad');return Board.refuse(r,c)}
 pick=at;Board.g[r][c].el.classList.add('sel');down={x:e.clientX,y:e.clientY,at}};
window.onpointermove=e=>{if(!down||!playing)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;
 if(Math.max(Math.abs(dx),Math.abs(dy))<$('board').clientWidth/22)return;
 const h=Math.abs(dx)>Math.abs(dy),a=down.at,b=[a[0]+(h?0:Math.sign(dy)),a[1]+(h?Math.sign(dx):0)];down=null;
 if(b[0]>=0&&b[0]<8&&b[1]>=0&&b[1]<8&&!Board.busy)move(a,b)};
window.onpointerup=()=>{if(down&&playing&&!Board.busy){const [r,c]=down.at;if(!tool&&POWER[Board.g[r][c].k]){unpick();Board.hit([down.at],true)}}down=null};
window.onpointercancel=()=>down=null;

// фон чуть смещается за курсором
addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&!CALM)$('sky').style.translate=`${(e.clientX/innerWidth-.5)*-18}px ${(e.clientY/innerHeight-.5)*-12}px`});
$('mapGear').onclick=()=>{Sound.start();settings(map)};
function fit(){const g=$('game'),W=innerWidth,H=g.clientHeight,hud=g.querySelector('.hud'),bo=$('boosters');
 const s=W>H?Math.min(H-16,W-hud.offsetWidth-44,900):Math.min(W-12,H-hud.offsetHeight-bo.offsetHeight-44,760);
 g.style.setProperty('--s',Math.max(220,s)+'px')}
const ro=new ResizeObserver(fit);[$('game'),$('game').querySelector('.hud'),$('boosters')].forEach(e=>ro.observe(e));
map();
Sound.start();['pointerdown','pointerup','touchend','keydown','click'].forEach(e=>addEventListener(e,()=>Sound.start(),true));
