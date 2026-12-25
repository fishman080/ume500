/* 配樂：每一關一首，旋律、和弦、低音、分散音、鼓都在這裡即時演奏（自己寫的曲子，沒有用別人的音樂）
   m＝旋律，一小節 8 格：數字和 a–f 是音階第幾個音，- 是延長，. 是休息；c＝每小節的和弦 */
(()=>{
const{AC,noise}=G.AU,MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10];
const SONG={
 world:{g:.4,b:100,k:65,s:MAJ,v:'flute',bass:'soft',dr:['x.......','....x...','..x...x.'],pad:1,arp:1,
  A:{c:[0,5,3,4,0,5,4,0],m:'4-2-4-7- 5---7-5- 3-5-7-5- 4-----.. 4-2-4-7- 9---7-5- 4-6-4-1- 0-----..'},
  B:{c:[3,4,2,5,3,4,0,0],m:'7-7-5-7- 8---6-4- 6-6-4-6- 7-----5- 7-7-5-3- 4-6-8-6- 7------- ....4-5-'}},
 grade:{b:126,k:60,s:MAJ,v:'pluck',bass:'bounce',dr:['x...x...','..x...x.','.x.x.x.x'],arp:1,
  A:{c:[0,0,3,4,0,5,1,4],m:'0.2.4.2. 7-4-2-4- 5.5.7.5. 6-4-.... 0.2.4.2. 9-7-5-4- 3.5.5.3. 1-4-....'},
  B:{c:[5,3,0,4,5,3,4,4],m:'9-9-7-5- 7-5-3--- 4-4-2-0- 1-2-4--- 9-9-7-5- 7-8-a-7- 8-6-4-6- 8---4---'}},
 pit:{b:138,k:69,s:MIN,v:'pluck',bass:'drive',dr:['x..x..x.','..x...x.','x.xxx.xx'],taiko:1,arp:1,
  A:{c:[0,0,5,6,0,0,6,0],m:'0-0-2-3- 4-4.2-3- 5-.57-5- 6---3--- 7-.77-4- 2-2.4-2- 1-2-3-1- 0-----..'},
  B:{c:[3,3,0,0,5,5,6,6],m:'7-7-a-7- 5-7-5-3- 4-4-7-4- 2---0--- 7-5-7-9- 9-7-5-7- 8-6-8-a- a-------'}},
 order:{b:132,k:62,s:MAJ,v:'lead',bass:'drive',dr:['x...x.x.','..x...x.','xxxxxxxx'],pad:1,arp:1,
  A:{c:[0,4,5,3,0,4,3,4],m:'0-4---2- 4-6-8--- 9-7-5-7- 7---5-3- 0-4---7- 8-6-4-6- 7-5-3-5- 4-----..'},
  B:{c:[3,4,0,5,3,4,5,4],m:'a---7-9- 8---6-4- 7---4-2- 5-----7- a---7-9- 8-9-b-d- c---9--- b---8---'}},
 jar:{b:120,k:64,s:MIN,v:'flute',bass:'bounce',dr:['x...x...','..x...x.','..x.x.xx'],pad:1,arp:1,taiko:1,
  A:{c:[0,5,2,6,0,5,6,0],m:'4---7-4- 5-4-2--- 6-4-2-4- 3---1--- 4---7-9- 9-7-5-7- 8-6-3-1- 0-----..'},
  B:{c:[5,6,0,0,5,6,2,4],m:'9---7-5- 8---6-3- 7-4-2-4- 7-----.. 9-a-9-7- 8-9-8-6- 9---6-4- 8---6---'}},
 grill:{b:112,k:67,s:MAJ,v:'pluck',bass:'bounce',sw:.16,dr:['x..x.x..','..x...x.','xxxxxxxx'],arp:1,
  A:{c:[0,3,0,4,0,3,4,0],m:'0.24.4.2 5.57.5.3 4.42.0.2 1---4--- 0.24.4.7 a.a7.5.3 6.64.1.4 7---....'},
  B:{c:[5,1,4,0,5,1,4,4],m:'9.97.5-. 8.85.3-. 6.68.6.4 7-4-2--- 9.97.5-. 8.8a.8-. b-8-6-4- 8-6-4-1-'}},
 bonus:{b:144,k:65,s:MAJ,v:'bell',bass:'bounce',dr:['x...x...','..x...x.','.x.x.x.x'],taiko:1,arp:1,
  A:{c:[0,3,4,0,0,3,4,0],m:'4.5.4.2. 7-5-3--- 8.8.6.4. 7-4-2--- 4.5.4.2. 7-9-a--- b.9.8.6. 7-----..'},
  B:{c:[3,0,4,0,3,0,1,4],m:'a.9.7.5. 9-7-4--- 8.8.6.4. 7-----.. a.9.7.5. 9-b-9--- 8-5-8-a- b---8---'}},
 chest:{b:154,k:60,s:MIN,v:'lead',bass:'drive',dr:['x..x..x.','..x...x.','xxxxxxxx'],taiko:1,pad:1,arp:1,
  A:{c:[0,0,5,6,0,0,3,4],m:'0.0.2.0. 4-3-2-0- 5.5.7.5. 6-4-1--- 0.0.2.0. 7-6-4-2- 3.5.7.a. 8---6---'},
  B:{c:[5,6,0,0,5,6,4,4],m:'9-7-5-7- 8-6-3-6- 7---4-2- 0-2-4-7- 9-7-5-9- a-8-6-a- b-b-8-6- 8-------'}}};
for(const k in SONG)for(const p of['A','B'])SONG[k][p].m=SONG[k][p].m.replace(/ /g,'');
G.SONG=SONG;
const LOUD=2.6;let seen=0;(function fr(){seen=performance.now();requestAnimationFrame(fr)})();
let sg=null,st=0,nt=0,bus=null,send=null,ac=null;
// 一條旋律線：attack 快慢、低通濾波、送多少到回音
const osc=(type,f,t,len,vol,{a=.006,cut=0,det=0,vib=0,wet=0}={})=>{const o=ac.createOscillator(),g=ac.createGain();let e=g;o.type=type;o.frequency.value=f;o.detune.value=det;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.setValueAtTime(vol,t+Math.max(a,len*.45));g.gain.exponentialRampToValueAtTime(.0006,t+len);o.connect(g);if(cut){const q=ac.createBiquadFilter();q.type='lowpass';q.frequency.value=cut;g.connect(q);e=q}if(vib){const l=ac.createOscillator(),d=ac.createGain();l.frequency.value=5.4;d.gain.value=vib;l.connect(d).connect(o.detune);l.start(t+.12);l.stop(t+len)}e.connect(bus);if(wet){const w=ac.createGain();w.gain.value=wet;e.connect(w).connect(send)}o.start(t);o.stop(t+len+.03)};
const pl=(f,t,len,vol,wet=.25)=>{const o=ac.createOscillator(),p=ac.createOscillator(),g=ac.createGain(),h=ac.createGain(),w=ac.createGain();o.type='triangle';p.type='sine';o.frequency.value=f;p.frequency.value=f*3;h.gain.setValueAtTime(.3,t);h.gain.exponentialRampToValueAtTime(.001,t+.09);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0006,t+len);w.gain.value=wet;o.connect(g);p.connect(h).connect(g);g.connect(bus);g.connect(w).connect(send);o.start(t);p.start(t);o.stop(t+len+.02);p.stop(t+.1)};
const VO={pluck:(f,t,l,v)=>pl(f,t,Math.max(.32,l*1.2),v*1.25),flute:(f,t,l,v)=>{osc('sine',f,t,l*1.05,v*1.1,{a:.035,vib:14,wet:.35});osc('triangle',f,t,l,v*.35,{a:.03,cut:2400})},
  bell:(f,t,l,v)=>{osc('sine',f*2,t,Math.max(.5,l),v*.75,{a:.003,wet:.45});osc('sine',f*5.4,t,.12,v*.18,{a:.002});osc('triangle',f,t,Math.max(.3,l*.8),v*.5,{a:.003})},
  lead:(f,t,l,v)=>{osc('sawtooth',f,t,l*1.02,v*.42,{a:.012,cut:2300,det:-7,wet:.25});osc('sawtooth',f,t,l*1.02,v*.42,{a:.012,cut:2300,det:7})}};
const drum=(k,t,v)=>{const o=ac.createOscillator(),g=ac.createGain(),[a,b,l,m]={k:[130,42,.17,.17],t:[165,62,.3,.15],u:[230,96,.22,.09]}[k];o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+l*.7);g.gain.setValueAtTime(m*v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g).connect(bus);o.start(t);o.stop(t+l+.02)};
const init=()=>{ac=AC();if(bus)return;bus=ac.createGain();bus.gain.value=0;/* 手機喇叭放不出低音：切掉太低的、把旋律那一段拉亮，整體再加大 */const hp=ac.createBiquadFilter(),eq=ac.createBiquadFilter(),up=ac.createGain();hp.type='highpass';hp.frequency.value=70;eq.type='highshelf';eq.frequency.value=650;eq.gain.value=6;up.gain.value=LOUD;bus.connect(hp).connect(eq).connect(up).connect(G.AU.out);send=ac.createGain();const d=ac.createDelay(1),f=ac.createGain(),l=ac.createBiquadFilter();d.delayTime.value=.27;f.gain.value=.34;l.type='lowpass';l.frequency.value=2600;send.connect(d).connect(l).connect(f).connect(d);l.connect(bus)};
G.music=k=>{const n=SONG[k]||null;if(n===sg&&n)return;sg=n;st=0;nt=0;if(bus){const g=bus.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(n?n.g||.52:0,t+(n?.4:.15))}};
const step=(t,q)=>{const s=sg,cute=G.S.style==='cute',bar=(st>>3)%32,pass=bar>>3,sec=pass%2?s.B:s.A,bi=bar%8,i=st%8,full=pass>1,pos=bi*8+i,ch=sec.c[bi],dv=cute?.55:1.15;
  const hz=(d,o=0)=>440*2**((s.k+s.s[((d%7)+7)%7]+12*(Math.floor(d/7)+o)-69)/12),c=sec.m[pos];if(i%2&&s.sw)t+=q*s.sw;
  if(c!=='-'&&c!=='.'){let l=1;while(sec.m[pos+l]==='-'&&l<8)l++;const d=parseInt(c,16),v=cute?(s.v==='flute'?'flute':'bell'):s.v;VO[v](hz(d),t,q*l*.96,.052);if(full)pl(hz(d-2),t,q*l,.016,.1);if(full&&pass===3&&!cute)osc('triangle',hz(d,1),t,q*l*.7,.012,{cut:3800})}
  // 低音
  const bp={soft:'0...4...',bounce:'0..04.7.',drive:'0.0070.4'}[s.bass][i];if(bp!=='.')osc('triangle',hz(ch+ +bp,ch>4?-2:-1)/(ch>4?1:2)*1,t,q*(s.bass==='soft'?3.4:.95),.085,{cut:620,a:.01});
  // 和弦鋪底
  if(s.pad&&i===0)for(const k of[0,2,4])osc('triangle',hz(ch+k),t,q*7.8,full?.013:.01,{a:.18,cut:1500,det:k*3-6});
  // 分散音
  if(s.arp&&(pass>0||s.v==='pluck'&&bi>3))for(let j=0;j<2;j++){const n=[0,2,4,7,4,2,7,9][(i*2+j)%8];if(full||j===0)pl(hz(ch+n,ch>3?0:1),t+j*q/2,.22,full?.013:.011,.3)}
  // 鼓
  if(bar>0||s!==SONG.world){const[k,sn,h]=s.dr;if(k[i]==='x')drum('k',t,dv);if(sn[i]==='x'&&(pass>0||bi>1)){if(cute)noise(t,.05,.028,3200,1.2,bus);else{noise(t,.11,.05,1900,.7,bus);drum('u',t,.4)}}if(h[i]==='x')noise(t,.03,(i%2?.01:.017)*dv,8200,1,bus);if(s.taiko&&!cute){if(i===0&&bi%2===0)drum('t',t,1);if(full&&(i===3||i===6))drum('t',t,.55)}
    if(bi===7&&i>3){drum('u',t,dv*.6);if(i>5)drum('u',t+q/2,dv*.7)}if(pos===0&&pass>0)noise(t,.5,.035*dv,6500,.5,bus)}};
let ducked=false;G.duck=on=>{ducked=on;if(!bus)return;const g=bus.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(on||!sg?0:sg.g||.52,t+.18);nt=0};
setInterval(()=>{if(!sg||ducked||G.S.mute||performance.now()-seen>2500||!G.AU.ac)return;init();if(ac.state!=='running')return;if(bus.gain.value<.01&&nt===0){bus.gain.cancelScheduledValues(ac.currentTime);bus.gain.setValueAtTime(.001,ac.currentTime);bus.gain.linearRampToValueAtTime(sg.g||.52,ac.currentTime+.4)}const q=60/(sg.b*(G.fever>0?1.14:1))/2,t=ac.currentTime;if(nt<t)nt=t+.06;while(nt<t+.28){step(nt,q);nt+=q;st++}},90);
})();
