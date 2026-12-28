// Карта уровней: дорожка снизу вверх, листается пальцем, колесом или мышью
const WorldMap={step:150,
 show(){$('map').classList.add('show');document.body.classList.add('onmap');const n=LEVELS.length,H=n*this.step+260,w=$('world'),x=i=>50+29*Math.sin(i*1.15),y=i=>H-130-i*this.step;
  let open=0;while(open<n-1&&save.stars[open])open++;const walked=this.seen<open?this.seen:null;this.seen=open;
  const path=to=>{let d=`M${x(0)} ${y(0)}`;for(let i=1;i<=to;i++){const m=(y(i-1)+y(i))/2;d+=` C${x(i-1)} ${m} ${x(i)} ${m} ${x(i)} ${y(i)}`}return d};
  const line=(c,s,dash='',to=n-1,cls='')=>`<path class="${cls}" d="${path(to)}" fill="none" stroke="${c}" stroke-width="${s}" stroke-linecap="round" stroke-dasharray="${dash}" vector-effect="non-scaling-stroke"/>`;
  let h=`<svg viewBox="0 0 100 ${H}" preserveAspectRatio="none">${line('#c9774d',46)}${line('#ffe2a8',36)}${line('#e3a5b8',8,'2 20')}${open?line('#ffd23f',22,'',open,'gold')+line('#ff5a94',8,'2 20',open,'go'):''}</svg>`;
  // островки — фрагменты вашего фона
  const crops=[[9,30],[33,30],[52,88],[93,30],[82,75],[61,30],[15,85]];
  for(let i=0;i<n;i+=2){const W=world(i),cs=W.isles||crops,[cx,cy]=cs[(i/2)%cs.length];h+=`<div class="isle" style="background-image:url(assets/img/${W.bg});top:${y(i)-150}px;${x(i)>50?'left:1%':'right:1%'};background-position:${cx}% ${cy}%;animation-delay:-${i}s"></div>`}
  for(let i=1;i<n;i+=2)h+=`<img class="deco" src="assets/img/${['bear1','hammer','bear2','boost','bear4','col','bear3','bear0','bomb','bear5'][(i>>1)%10]}.png" style="top:${y(i)-40}px;left:${x(i)>50?x(i)-34:x(i)+24}%;animation-delay:-${i*.3}s">`;
  // название мира и новинка, которая в нём появляется
  WORLDS.slice(0,Math.ceil(n/5)).forEach((z,k)=>h+=`<div class="zone" style="top:${y(k*5)+(k?66:55)}px">${NEWS[k*5].map(q=>`<i class="pic n-${q}">${newsPic(q)}</i>`).join('')}${z[save.lang]}</div>`);
  w.style.background=`linear-gradient(to top,${WORLDS.slice(0,Math.ceil(n/5)).map((z,k)=>`${z.sky} ${(130+(k*5+2)*this.step)/H*100}%`).join(',')})`;
  for(let i=0;i<24;i++)h+=`<span class="twinkle" style="left:${Math.random()*96}%;top:${Math.random()*H}px;animation-delay:-${Math.random()*3}s">✦</span>`;
  w.style.height=H+'px';w.innerHTML=h;
  for(let i=0;i<n;i++){const b=document.createElement('button'),lock=i>open&&!save.openAll;
   b.className='node'+(lock?' lock':'')+(i===open?' now':'')+(i%5===4?' big':'');b.style.left=x(i)+'%';b.style.top=y(i)+'px';
   b.innerHTML=`${lock?'🔒':i+1}<small>${save.stars[i]?stars(save.stars[i]):''}</small>${i===open?'<img src="assets/img/bear1.png">':''}`;
   if(i===open&&walked!==null){const m=b.querySelector('img'),dx=(x(walked)-x(open))/100*w.clientWidth,dy=y(walked)-y(open);m&&requestAnimationFrame(()=>m.animate([{translate:`${dx}px ${dy}px`},{translate:`${dx*.75}px ${dy*.75-50}px`},{translate:`${dx*.5}px ${dy*.5}px`},{translate:`${dx*.25}px ${dy*.25-50}px`},{translate:'0 0'}],{duration:1100,delay:250,fill:'backwards',easing:'ease-in-out'}))}
   b.onclick=()=>{if(lock||this.moved)return;Sound.start();start(i)};w.append(b)}
  // анимируется только то, что видно на экране
  this.io?.disconnect();this.io=new IntersectionObserver(a=>a.forEach(e=>e.target.classList.toggle('off',!e.isIntersecting)),{root:$('scroll')});w.querySelectorAll('.deco,.twinkle,.node').forEach(e=>this.io.observe(e));
  $('mapTitle').textContent=T('levels');$('total').innerHTML=star(true)+`<span><em>${save.stars.reduce((a,s)=>a+(s||0),0)}</em>/${n*3}</span>`;
  $('scroll').scrollTop=y(save.openAll?lv:open)-innerHeight*.6;scenery(open);$('map').style.backgroundImage=`linear-gradient(#ffd3e490,#ffd3e490),url(assets/img/${world(open).bg})`},
 hide(){$('map').classList.remove('show');document.body.classList.remove('onmap')}
};
(()=>{const s=document.getElementById('scroll');let from=null;
 s.addEventListener('pointerdown',e=>{WorldMap.moved=false;from={y:e.clientY,top:s.scrollTop,mouse:e.pointerType==='mouse'}});
 addEventListener('pointermove',e=>{if(!from)return;const d=e.clientY-from.y;if(Math.abs(d)>8){WorldMap.moved=true;if(from.mouse)s.scrollTop=from.top-d}});
 addEventListener('pointerup',()=>from=null);addEventListener('pointercancel',()=>from=null)})();
