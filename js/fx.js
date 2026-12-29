// Эффекты: живой фон, мармеладные брызги, взрывы, ракеты, конфетти, полёт мишек к цели
const CALM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const FX={parts:[],amb:[],flyers:[],
 col:['#d46be0','#ff4d4d','#7ed934','#35c3f0','#ffd92e','#ff9320'],
 dark:['#8e2fa3','#b8142b','#3f9414','#1277b0','#d99a00','#c75a00'],
 gels:[],img:{},
 rnd:(a,b)=>a+Math.random()*(b-a),
 at(el,r,c){const b=el.getBoundingClientRect(),w=b.width/8;return[b.left+(c+.5)*w,b.top+(r+.5)*w,w]},
 pic(src){return this.img[src]??=Object.assign(new Image(),{src})},
 put(p){if(this.parts.length<900)this.parts.push({life:1,fade:.022,g:0,vx:0,vy:0,rot:0,spin:0,...p})},
 // разлёт простых искр и звёздочек
 add(x,y,color,n,speed,size=6,g=.18){for(let i=0;i<n;i++){const a=this.rnd(0,7),v=this.rnd(.3,1)*speed;this.put({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:this.rnd(.5,1.4)*size,c:color||this.col[Math.random()*6|0],g,k:Math.random()<.5?'star':'dot'})}},
 ring(x,y,max,color,w=12){this.put({k:'ring',x,y,s:max,c:color,w,fade:.045})},
 // мармеладные капли с бликом
 gel(x,y,t,n,speed,size){for(let i=0;i<n;i++){const a=this.rnd(0,7),v=this.rnd(.35,1)*speed;this.put({k:'gel',t,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-speed*.35,s:this.rnd(.45,1.15)*size,g:.32,fade:this.rnd(.016,.026),spin:this.rnd(-.2,.2),rot:this.rnd(0,6)})}},
 burst(el,r,c,t,k=1){const[x,y,w]=this.at(el,r,c);this.gel(x,y,t,Math.round(9*k)+2,w*.075,w*.2);this.add(x,y,'#fff',3,w*.05,w*.06,0);if(k===1)this.ring(x,y,w*.62,this.col[t],8)},
 chips(el,r,c,cols,n,drip){const[x,y,w]=this.at(el,r,c);for(let i=0;i<n;i++){const a=this.rnd(0,7),v=this.rnd(.02,.09)*w;this.put({k:drip?'drop':'chip',x:x+this.rnd(-.3,.3)*w,y:y+this.rnd(-.3,.3)*w,vx:Math.cos(a)*v,vy:Math.sin(a)*v-w*.03,s:this.rnd(.05,.13)*w,c:cols[i%cols.length],g:.36,fade:.02,rot:a,spin:this.rnd(-.3,.3)})}},
 sparkle(el,r,c){const[x,y,w]=this.at(el,r,c);for(let i=0;i<10;i++){const a=i*Math.PI/5;this.put({k:'star',x,y,vx:Math.cos(a)*w*.045,vy:Math.sin(a)*w*.045,s:w*.09,c:this.col[i%6],fade:.03})}},
 born(el,r,c){const[x,y,w]=this.at(el,r,c);this.rays(x,y,w*1.5,'#fff6c2',10);this.ring(x,y,w*1.3,'#ffd23f');this.add(x,y,'#fff3a6',16,w*.09,w*.09,0)},
 rays(x,y,r,c,n=12){this.put({k:'rays',x,y,s:r,c,n,rot:this.rnd(0,3),spin:.03,fade:.03})},
 // квадрат 2×2: закрутка и мармеладный хлопок
 square(el,r,c,t){const[x,y,w]=this.at(el,r,c);
  for(let i=0;i<20;i++){const a=i/20*Math.PI*2;this.put({k:'swirl',x,y,a,d:w*1.35,s:w*.075,c:i%2?'#fff':this.col[t],fade:.065})}
  setTimeout(()=>{this.put({k:'box',x,y,s:w*2.1,c:this.col[t],fade:.045});this.put({k:'box',x,y,s:w*1.5,c:'#fff',fade:.05});this.rays(x,y,w*1.7,'#ffffff',8);this.gel(x,y,t,18,w*.13,w*.26);this.add(x,y,'#fff',14,w*.12,w*.09,.05)},225)},
 bomb(el,r,c){const[x,y,w]=this.at(el,r,c);this.rays(x,y,w*7,'#fff7c9',18);
  [3,5,7,9,11].forEach((k,i)=>setTimeout(()=>{this.ring(x,y,w*k,['#fff','#ffd23f','#ff5fa2','#7fe0ff','#b98bff'][i],20);for(let t=0;t<6;t++)this.gel(x,y,t,i?2:5,w*(.14+i*.04),w*.2);this.confetti(x,y,14,w*(.1+i*.03))},i*95));
  this.flash(x,y)},
 flash(x,y){const f=document.createElement('div');f.className='flash';f.style.setProperty('--x',x+'px');f.style.setProperty('--y',y+'px');document.body.append(f);setTimeout(()=>f.remove(),700)},
 confetti(x,y,n,v,up=0){for(let i=0;i<n;i++){const a=up?this.rnd(-Math.PI*.8,-Math.PI*.2):this.rnd(0,7),s=this.rnd(.3,1)*v;this.put({k:'conf',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,s:this.rnd(5,11),c:this.col[i%6],g:.13,fade:this.rnd(.006,.012),rot:a,spin:this.rnd(-.25,.25)})}},
 ice(el,r,c){const[x,y,w]=this.at(el,r,c);this.ring(x,y,w,'#bfefff');
  for(let i=0;i<20;i++){const a=this.rnd(0,7),v=this.rnd(.03,.1)*w;this.put({k:'shard',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-2,s:this.rnd(.08,.22)*w,c:['#fff','#c8f1ff','#8fd8ff'][i%3],g:.35,rot:a,spin:this.rnd(-.3,.3)})}
  for(let i=0;i<5;i++)this.put({k:'puff',x:x+this.rnd(-.3,.3)*w,y:y+this.rnd(-.2,.3)*w,vx:this.rnd(-1,1),vy:-.8,s:w*.35,c:'#e4f8ff',fade:.025})},
 gift(el,r,c){const[x,y,w]=this.at(el,r,c);this.rays(x,y,w*2,'#fff2a8',12);this.confetti(x,y,30,w*.12,1);this.ring(x,y,w*1.4,'#7fe3ff')},
 alarm(el,r,c){const[x,y,w]=this.at(el,r,c);[1.2,2,2.8].forEach((k,i)=>setTimeout(()=>this.ring(x,y,w*k,i%2?'#fff':'#ff4d6d',14),i*110));this.add(x,y,'#ff6b6b',26,w*.12,w*.1)},
 rocket(el,k,r,c){const h=k==='row',[x,y,w]=this.at(el,r,c),b=el.getBoundingClientRect();this.ring(x,y,w*1.6,'#fff');this.rays(x,y,w*1.3,'#fff2a8',8);
  const beam=document.createElement('div');beam.className='beam '+k;beam.style[h?'top':'left']=(h?r:c)*12.5+'%';beam.style.transformOrigin=h?`${(c+.5)*12.5}% 50%`:`50% ${(r+.5)*12.5}%`;el.append(beam);setTimeout(()=>beam.remove(),600);
  for(const d of [1,-1]){const s=w*1.6,x1=h?(d>0?b.right+s*1.5:b.left-s*1.5):x,y1=h?y:(d>0?b.top-s*1.5:b.bottom+s*1.5);
   this.flyers.push({im:this.pic(`assets/img/${k}1.png`),x0:x,y0:y,cx:(x+x1)/2,cy:(y+y1)/2,x1,y1,s0:s,s1:s,q:0,ms:480,ease:q=>q*q*.6+q*.4,fx:h?d:1,fy:h?1:d,
    trail:(px,py)=>{for(let i=0;i<4;i++)this.put({k:i?'dot':'star',x:px-(h?d*s*.4:0),y:py+(h?0:d*s*.4),vx:h?-d*this.rnd(0,3):this.rnd(-1.6,1.6),vy:h?this.rnd(-1.6,1.6):d*this.rnd(0,3),s:this.rnd(5,12),c:['#fff','#ffd23f','#ff7a2e','#ff5fa2'][i],fade:.04})}})}},
 // собранный мишка улетает к своей цели
 fly(src,x,y,size,target,done){if(this.flyers.length>40)return done();const b=target.getBoundingClientRect(),x1=b.left+b.width/2,y1=b.top+b.height/2;
  this.flyers.push({im:this.pic(src),x0:x,y0:y,cx:(x+x1)/2+this.rnd(-120,120),cy:Math.min(y,y1)-this.rnd(40,170),x1,y1,s0:size,s1:Math.max(26,b.width*.55),q:0,ms:this.rnd(480,680),ease:q=>q*q*(3-2*q),fx:1,fy:1,spin:this.rnd(-.8,.8),done,
   trail:(px,py)=>Math.random()<.6&&this.put({k:'star',x:px,y:py,vx:this.rnd(-.6,.6),vy:this.rnd(-.6,.6),s:this.rnd(4,9),c:'#fff3b0',fade:.04})})},
 shake(px,ms){if(CALM)return;const e=document.querySelector('.wrap'),k=[];for(let i=0;i<8;i++){const f=1-i/8;k.push({transform:`translate(${this.rnd(-px,px)*f}px,${this.rnd(-px,px)*f}px) rotate(${this.rnd(-px,px)*f*.05}deg)`})}k.push({transform:'none'});e.animate(k,{duration:ms})},
 banner(el,text,cls=''){const d=document.createElement('div');d.className='praise '+cls;[...text].forEach((ch,i)=>{const s=document.createElement('span');s.textContent=ch===' '?'\u00a0':ch;s.style.animationDelay=i*28+'ms';s.style.setProperty('--h',this.col[(i+(text.length%6))%6]);d.append(s)});el.append(d);setTimeout(()=>d.remove(),1250)},
 praise(el,n){const w=TEXT[save.lang];this.banner(el,n?w.praise[Math.min(n-2,w.praise.length-1)]:w.square,'p'+Math.min(n,5))},
 fireworks(){for(let i=0;i<10;i++)setTimeout(()=>{const x=this.rnd(.1,.9)*innerWidth,y=this.rnd(.1,.55)*innerHeight;this.ring(x,y,110,'#fff');this.add(x,y,this.col[i%6],46,9,9,.1);this.gel(x,y,i%6,8,8,22)},i*230);
  for(const s of [0,1])for(let i=0;i<4;i++)setTimeout(()=>{for(let j=0;j<26;j++){const a=-Math.PI/2+(s?-1:1)*this.rnd(.15,.75),v=this.rnd(9,20);this.put({k:'conf',x:s*innerWidth,y:innerHeight*.9,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:this.rnd(6,12),c:this.col[j%6],g:.2,fade:.006,rot:a,spin:this.rnd(-.25,.25)})}},i*350)}
};
(()=>{const [bg,top]=['bgfx','fx'].map(id=>document.getElementById(id)),B=bg.getContext('2d'),C=top.getContext('2d');let D=1;
 const size=()=>{D=Math.min(2,devicePixelRatio||1);bg.width=innerWidth;bg.height=innerHeight;top.width=innerWidth*D;top.height=innerHeight*D;for(const c of [bg,top]){c.style.width=innerWidth+'px';c.style.height=innerHeight+'px'}};size();addEventListener('resize',size);
 // заранее рисуем глянцевые капли, чтобы не считать градиенты каждый кадр
 FX.gels=FX.col.map((c,i)=>{const k=document.createElement('canvas');k.width=k.height=48;const g=k.getContext('2d'),q=g.createRadialGradient(19,16,2,24,24,22);q.addColorStop(0,'#fff');q.addColorStop(.25,c);q.addColorStop(.8,c);q.addColorStop(1,FX.dark[i]);g.fillStyle=q;g.beginPath();g.ellipse(24,24,21,18,0,0,7);g.fill();g.fillStyle='#fffc';g.beginPath();g.ellipse(17,15,6,3.4,-.6,0,7);g.fill();return k});
 for(const n of ['row','col','cherry','box1','jelly1','gift',...[0,1,2,3,4,5].map(i=>'bear'+i)])FX.pic(`assets/img/${n}.png`);
 for(let i=0;i<84;i++)FX.amb.push({x:Math.random(),y:Math.random(),s:FX.rnd(3,11),p:FX.rnd(0,7),v:FX.rnd(.0002,.0009),k:i<18?'bubble':i<40?'sprinkle':'star',c:i%3?'#fff':'#fff2a8',h:FX.col[i%6]});
 const star=(c,x,y,s)=>{c.beginPath();for(let i=0;i<8;i++){const r=i%2?s*.28:s,a=i*Math.PI/4;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}c.fill()};
 const dot=(c,x,y,r)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fill()};
 let t=0,prev=0;
 requestAnimationFrame(function loop(now){const dt=Math.min(50,now-prev||16),f=dt/16.67;prev=now;t+=dt/1000;
  if(document.body.classList.contains('onmap')&&!FX.parts.length&&!FX.flyers.length){C.clearRect(0,0,innerWidth,innerHeight);return requestAnimationFrame(loop)}
  B.clearRect(0,0,bg.width,bg.height);
  // мягкие лучи солнца
  const R=Math.hypot(bg.width,bg.height);B.fillStyle='#fffbe0';
  for(let i=0;i<5;i++){const a=.25+i*.3+Math.sin(t*.12+i)*.09,w=.05+.02*Math.sin(t*.4+i*2);B.globalAlpha=.10+.05*Math.sin(t*.5+i*1.7);B.beginPath();B.moveTo(-40,-60);B.lineTo(Math.cos(a-w)*R,Math.sin(a-w)*R);B.lineTo(Math.cos(a+w)*R,Math.sin(a+w)*R);B.fill()}
  for(const a of FX.amb){const down=a.k==='sprinkle';a.y+=(down?1.3:a.k==='bubble'?-2:-1)*a.v*f;if(a.y<-.05){a.y=1.05;a.x=Math.random()}if(a.y>1.05){a.y=-.05;a.x=Math.random()}
   const x=a.x*bg.width+Math.sin(t+a.p)*14,y=a.y*bg.height;B.fillStyle=B.strokeStyle=a.c;
   if(a.k==='bubble'){B.globalAlpha=.6;B.lineWidth=2;B.beginPath();B.arc(x,y,a.s*2.2,0,7);B.stroke();dot(B,x-a.s*.8,y-a.s*.8,a.s*.45)}
   else if(down){B.globalAlpha=.75;B.save();B.translate(x,y);B.rotate(a.p+t*(a.p>3?.7:-.7));B.lineCap='round';B.lineWidth=5;B.strokeStyle=a.h;B.beginPath();B.moveTo(-5,0);B.lineTo(5,0);B.stroke();B.restore()}
   else{B.globalAlpha=Math.abs(Math.sin(t*2+a.p));star(B,x,y,a.s)}}
  C.setTransform(D,0,0,D,0,0);C.clearRect(0,0,innerWidth,innerHeight);
  FX.parts=FX.parts.filter(p=>p.life>0);
  for(const p of FX.parts){p.life-=p.fade*f;const L=Math.max(0,p.life);C.globalAlpha=Math.min(1,L*1.6);C.fillStyle=C.strokeStyle=p.c||'#fff';
   p.x+=p.vx*f;p.y+=p.vy*f;p.vy+=p.g*f;const drag=.965**f;p.vx*=drag;if(!p.g)p.vy*=drag;p.rot+=p.spin*f;const s=p.s;
   switch(p.k){
    case'ring':C.lineWidth=p.w*L;C.beginPath();C.arc(p.x,p.y,s*(1-L*L),0,7);C.stroke();break;
    case'box':{const q=s*(1-L*L)*1.15;C.lineWidth=16*L;C.beginPath();C.roundRect?C.roundRect(p.x-q/2,p.y-q/2,q,q,q*.22):C.rect(p.x-q/2,p.y-q/2,q,q);C.stroke();break}
    case'rays':C.globalAlpha=L*.65;for(let i=0;i<p.n;i++){const a=p.rot+i/p.n*Math.PI*2,q=s*(1.1-L*.6),w=.5/p.n*3*L;C.beginPath();C.moveTo(p.x,p.y);C.lineTo(p.x+Math.cos(a-w)*q,p.y+Math.sin(a-w)*q);C.lineTo(p.x+Math.cos(a+w)*q,p.y+Math.sin(a+w)*q);C.fill()}break;
    case'swirl':{const a=p.a+(1-L)*5,d=p.d*L;dot(C,p.x+Math.cos(a)*d,p.y+Math.sin(a)*d,s*(.5+L));break}
    case'gel':{const st=1+Math.min(.5,Math.hypot(p.vx,p.vy)*.03),z=s*Math.min(1,L*2.2);C.save();C.translate(p.x,p.y);C.rotate(Math.atan2(p.vy,p.vx));C.drawImage(FX.gels[p.t],-z*st/2,-z/st/2,z*st,z/st);C.restore();break}
    case'puff':C.globalAlpha=L*.45;dot(C,p.x,p.y,s*(1.5-L));break;
    case'drop':C.beginPath();C.ellipse(p.x,p.y,s*.6,s*(.8+Math.abs(p.vy)*.05),0,0,7);C.fill();break;
    case'conf':C.save();C.translate(p.x,p.y);C.rotate(p.rot);C.scale(1,Math.cos(p.rot*3+t*6));C.fillRect(-s/2,-s*.32,s,s*.64);C.restore();break;
    case'chip':C.save();C.translate(p.x,p.y);C.rotate(p.rot);C.strokeStyle='#0003';C.lineWidth=1.5;C.beginPath();C.rect(-s/2,-s*.4,s,s*.8);C.fill();C.stroke();C.restore();break;
    case'shard':C.save();C.translate(p.x,p.y);C.rotate(p.rot);C.beginPath();C.moveTo(0,-s);C.lineTo(s*.6,s*.5);C.lineTo(-s*.5,s*.3);C.closePath();C.fill();C.strokeStyle='#5bb8e8';C.lineWidth=1.5;C.stroke();C.restore();break;
    case'star':star(C,p.x,p.y,s*L*1.6);break;
    default:dot(C,p.x,p.y,s*L*.7)}}
  // летящие картинки: мишки к целям и ракеты
  C.globalAlpha=1;const live=[];
  for(const o of FX.flyers){o.q+=dt/o.ms;const q=o.ease(Math.min(1,o.q)),u=1-q,x=u*u*o.x0+2*u*q*o.cx+q*q*o.x1,y=u*u*o.y0+2*u*q*o.cy+q*q*o.y1,s=(o.s0+(o.s1-o.s0)*q)*(o.done?1+Math.sin(q*Math.PI)*.35:1);
   o.trail?.(x,y);if(o.im.complete&&o.im.naturalWidth){C.save();C.translate(x,y);C.scale(o.fx,o.fy);if(o.spin)C.rotate(o.spin*Math.sin(q*Math.PI));C.drawImage(o.im,-s/2,-s/2,s,s);C.restore()}
   if(o.q<1)live.push(o);else o.done?.()}
  FX.flyers=live;
  requestAnimationFrame(loop)})})();
