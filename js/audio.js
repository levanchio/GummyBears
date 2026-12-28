// Все звуки и музыка синтезируются в браузере, файлы не нужны
const Sound={ctx:null,sfx:true,music:true,step:0,
 muted:new Set(),
 mute(why,on){this.muted[on?'add':'delete'](why);if(this.ctx)this.muted.size?this.ctx.suspend():this.ctx.resume()},
 start(){if(this.muted.size)return;if(this.ctx){this.ctx.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;this.ctx=new A();setInterval(()=>this.tick(),230)},
 tone(f,d=.15,type='sine',vol=.12,delay=0,to){const c=this.ctx;if(!c)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d)},
 play(n,k=1){if(!this.sfx)return;
  if(n==='ice')[2400,3100,1900,3600].forEach((f,i)=>this.tone(f,.12,'triangle',.07,.25+i*.035,f*.6));
  if(n==='swap')this.tone(300,.12,'sine',.12,0,500);
  if(n==='pop')[0,4,7].forEach((s,i)=>this.tone(440*2**((s+k*2)/12),.14,'triangle',.12,i*.05));
  if(n==='bad')this.tone(180,.2,'square',.05,0,110);
  if(n==='rocket')this.tone(200,.5,'sawtooth',.08,0,1500);
  if(n==='bomb'){this.tone(160,.8,'sawtooth',.2,0,30);this.tone(90,.9,'square',.12,0,25)}
  if(n==='square'){this.tone(300,.24,'sine',.1,0,900);[0,4,7,12].forEach((s,i)=>this.tone(523*2**((s+k)/12),.18,'triangle',.11,.22+i*.03))}
  if(n==='born')[0,7,12,19].forEach((s,i)=>this.tone(660*2**(s/12),.2,'sine',.08,.15+i*.05));
  if(n==='crunch')[210,150,260,120].forEach((f,i)=>this.tone(f,.06,'square',.05,i*.03,f*.5));
  if(n==='unlock')[900,1400,1900].forEach((f,i)=>this.tone(f,.09,'square',.025,.05+i*.05));
  if(n==='honey')this.tone(420,.28,'sine',.09,0,170);
  if(n==='cherry')[0,5,9,12].forEach((s,i)=>this.tone(587*2**(s/12),.25,'triangle',.12,i*.07));
  if(n==='gift')[0,4,7,11,14].forEach((s,i)=>this.tone(700*2**(s/12),.22,'sine',.09,i*.06));
  if(n==='tick')this.tone(1500,.03,'square',.02);
  if(n==='alarm')[0,1,2,3].forEach(i=>this.tone(i%2?700:950,.12,'square',.06,i*.12));
  if(n==='land')this.tone(150,.09,'sine',.09,0,80);
  if(n==='rain')[0,2,4,7,9,12].forEach((s,i)=>this.tone(392*2**(s/12),.16,'sine',.06,i*.09));
  if(n==='goal')this.tone(1050+Math.random()*160,.08,'sine',.045);
  if(n==='win')[0,4,7,12,16].forEach((s,i)=>this.tone(523*2**(s/12),.35,'triangle',.14,i*.12))},
 tick(){if(!this.music||document.hidden||this.ctx.state!=='running')return;const m=[0,4,7,4,9,7,4,2,5,9,12,9,7,11,14,11],s=this.step++%32;
  this.tone(392*2**((m[s%16]+(s>23?5:0))/12),.3,'sine',.035);
  if(s%4===0)this.tone(98*2**([0,9,5,7][(s/4|0)%4]/12),.8,'triangle',.06)}};
