/* 共用引擎：存檔、聲音、畫面、角色、特效 */
window.G={};
(()=>{
const T=THREE,$=s=>document.querySelector(s),KEY='ume500-v1',NF=30;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,k)=>a+(b-a)*k,rnd=(a,b)=>a+Math.random()*(b-a),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a},ease=t=>1-(1-t)**3;
const fresh=()=>({ok:[],open:false,src:'',no:'',used:'',mute:false,fl:[],st:{},cd:[],lv:1,best:{},q:{},style:'shoot',coin:15,own:[],gear:{}});
G.fresh=fresh;G.S=fresh();try{G.S={...G.S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){}
G.save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G.S))}catch(e){}};
Object.assign(G,{$,T,V,clamp,lerp,rnd,shuf,ease,NF,calm:matchMedia('(prefers-reduced-motion:reduce)').matches});
// 難度：0 親子、1 挑戰、2 達人
G.hard=(a,b,c)=>[a,b,c][G.S.lv];

/* ---------- 聲音 ---------- */
let ac,mst;const AC=()=>{if(!ac){ac=new (window.AudioContext||webkitAudioContext)();mst=ac.createDynamicsCompressor();mst.connect(ac.destination)}if(ac.state!=='running'&&ac.state!=='closed')ac.resume().catch(()=>{});return ac};
/* 手機聲音：iPhone 側邊切靜音時網頁音樂會整個沒聲音，要宣告成「播放」類型；舊系統沒有這個設定，改用一段無聲音檔帶起來。
   接電話、切 App、鎖螢幕後聲音會被系統停住，手指再碰畫面就重新接上 */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);let quietEl=null,seenT=-1,seenAt=0;
const wake=()=>{if(G.S.mute)return;const as=navigator.audioSession;try{if(as)as.type='playback'}catch(e){}
  if(IOS&&!as)try{if(!quietEl){const n=4000,u=new Uint8Array(44+n).fill(128),d=new DataView(u.buffer),w=(o,s)=>[...s].forEach((c,i)=>u[o+i]=c.charCodeAt(0));w(0,'RIFF');d.setUint32(4,36+n,true);w(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,8000,true);d.setUint16(32,1,true);d.setUint16(34,8,true);w(36,'data');d.setUint32(40,n,true);let s='';for(const b of u)s+=String.fromCharCode(b);quietEl=new Audio('data:audio/wav;base64,'+btoa(s));quietEl.loop=true;quietEl.setAttribute('playsinline','')}if(quietEl.paused)quietEl.play().catch(()=>{})}catch(e){}
  try{AC();const t=performance.now();if(ac.state==='running'&&t-seenAt>700){if(ac.currentTime===seenT)ac.suspend().then(()=>ac.resume()).catch(()=>{});seenT=ac.currentTime;seenAt=t}}catch(e){}};
const rest=()=>{quietEl&&quietEl.pause();if(ac&&ac.state==='running')ac.suspend().catch(()=>{});seenT=-1};
for(const x of['pointerup','touchend','click','keydown'])addEventListener(x,wake,{capture:true,passive:true});document.addEventListener('visibilitychange',()=>document.hidden?rest():ac&&wake());
function note(f,t,len=.2,type='triangle',vol=.14,to){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g).connect(mst);o.start(t);o.stop(t+len+.03)}
let nb;function noise(t,len=.12,vol=.12,fq=1800,q=.8,to=mst){if(!nb){nb=ac.createBuffer(1,ac.sampleRate*.5,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nb;f.type='bandpass';f.frequency.value=fq;f.Q.value=q;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(to);s.start(t);s.stop(t+len)}
const snd=fn=>{if(G.S.mute||G.quiet)return;try{AC();fn(ac.currentTime)}catch(e){}};
G.sfx={
  tone:(fs,gap=.08,type='triangle',vol=.14,len=.2)=>snd(t=>[].concat(fs).forEach((f,i)=>note(f,t+i*gap,len,type,vol))),
  good:()=>snd(t=>{note(660,t,.14);note(990,t+.07,.2)}),bad:()=>snd(t=>{note(220,t,.18,'square',.05,120)}),
  hop:()=>snd(t=>note(300,t,.16,'sine',.13,640)),dash:()=>snd(t=>{noise(t,.2,.16,900,.6);note(500,t,.15,'sine',.06,180)}),
  thud:()=>snd(t=>{note(120,t,.12,'sine',.16,55);noise(t,.06,.05,500)}),stomp:n=>snd(t=>{note(150,t,.14,'sine',.25,60);note(440*2**(Math.min(n,12)/12),t+.02,.2,'triangle',.15)}),
  hurt:()=>snd(t=>{note(300,t,.2,'triangle',.08,130);noise(t,.08,.04,600)}),lose:()=>snd(t=>{note(392,t+.1,.35,'sine',.04);note(294,t+.38,.6,'sine',.035)}),coin:n=>snd(t=>{note(880*2**((n%5)*2/12),t,.09,'square',.045);note(1320*2**((n%5)*2/12),t+.06,.18,'square',.045)}),
  boom:()=>snd(t=>{note(90,t,.5,'sine',.32,30);noise(t,.4,.22,300,.4)}),splash:()=>snd(t=>{noise(t,.35,.2,900,.5);noise(t+.07,.3,.12,2200,.5)}),
  yay:()=>snd(t=>[523,659,784,1047,1319].forEach((f,i)=>note(f,t+i*.09,.35,'triangle',.14))),tick:()=>snd(t=>note(1200,t,.05,'square',.04)),shot:s=>snd(t=>{note(s?900:520,t,.09,'square',.045,s?300:160);noise(t,.05,.07,s?4200:1500)}),squirt:()=>snd(t=>noise(t,.09,.06,2600,1.4)),sizzle:()=>snd(t=>noise(t,.5,.05,5200,.8)),pop:()=>snd(t=>{note(260,t,.07,'sine',.1,130)})};
G.buzz=n=>{try{if(navigator.userActivation?.hasBeenActive!==false)navigator.vibrate?.(n)}catch(e){}};
G.AU={AC,noise,wake,rest,get ac(){return ac},get out(){return mst}}; // 配樂在 music.js

/* ---------- 畫面 ---------- */
const cv=$('#cv'),R=G.R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;
G.ratio=Math.min(devicePixelRatio||1,1.75);R.setPixelRatio(G.ratio);
G.time={value:0};
/* 程序產生的紋理：木紋、石板、草地、屋瓦、布紋 */
const cvs=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const ctex=(c,rx=1,ry=rx)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=4;return t};
G.ctex=ctex;G.cvs=cvs;
const TX={
  wood:cvs(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){x.fillStyle=`rgba(90,50,20,${.05+i%2*.1})`;x.fillRect(0,i*64,w,64);for(let j=0;j<16;j++){x.strokeStyle=`rgba(70,35,10,${rnd(.08,.28)})`;x.lineWidth=rnd(.6,2.2);x.beginPath();const y=i*64+rnd(4,60);x.moveTo(0,y);x.bezierCurveTo(80,y+rnd(-7,7),170,y+rnd(-7,7),w,y);x.stroke()}x.fillStyle='rgba(40,18,6,.6)';x.fillRect(0,i*64,w,3)}}),
  stone:cvs(512,512,(x,w,h)=>{x.fillStyle='#cdbb98';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=0;c<9;c++){const v=rnd(-16,16);x.fillStyle=`rgb(${236+v|0},${218+v|0},${184+v|0})`;x.beginPath();x.roundRect(c*64-(r%2)*32+4+rnd(-2,2),r*64+4+rnd(-2,2),56,56,15);x.fill();x.fillStyle='rgba(255,255,255,.18)';x.fillRect(c*64-(r%2)*32+14,r*64+11,32,5)}}),
  grass:cvs(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=Math.random()<.5?`rgba(60,100,10,${rnd(.04,.17)})`:`rgba(255,255,170,${rnd(.05,.2)})`;x.beginPath();x.ellipse(rnd(0,w),rnd(0,h),rnd(2,12),rnd(2,9),rnd(0,3),0,7);x.fill()}}),
  tile:cvs(256,256,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let c=0;c<9;c++){const g=x.createLinearGradient(0,r*32,0,r*32+32);g.addColorStop(0,'rgba(0,0,0,.05)');g.addColorStop(1,'rgba(0,0,0,.5)');x.fillStyle=g;x.beginPath();x.roundRect(c*32-(r%2)*16+1,r*32,30,31,[0,0,14,14]);x.fill()}}),
  metal:cvs(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);for(let i=0;i<150;i++){x.fillStyle=`rgba(30,40,60,${rnd(.02,.1)})`;x.fillRect(0,rnd(0,h),w,rnd(.5,2))}})};
G.TX=TX;const mats={};
// mat('#顏色','材質')：wood 木頭、metal 金屬、gloss 亮面、glow 發光、tile 屋瓦
const mat=G.mat=(c,k='')=>mats[c+k]||(mats[c+k]=(()=>{const o={color:c,roughness:.78,metalness:0,envMapIntensity:0.46};if(k==='wood'){o.map=ctex(TX.wood);o.roughness=.85}if(k==='tile'){o.map=ctex(TX.tile,5,4);o.roughness=.6}if(k==='metal'){o.map=ctex(TX.metal);o.metalness=.65;o.roughness=.34;o.envMapIntensity=.9}if(k==='gloss'){o.roughness=.22;o.envMapIntensity=.7}if(k==='glow'){o.emissive=c;o.emissiveIntensity=.9}return new T.MeshStandardMaterial(o)})());
// 邊緣光：讓角色和道具從背景跳出來
const rim=G.rim=(m,k=.32,c='1.,.9,.74')=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{float rk=1.-saturate(dot(normalize(vViewPosition),normal));outgoingLight+=vec3(${c})*rk*rk*rk*${k.toFixed(2)};}\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'rim'+k+c;return m};
const VC=G.VC=rim(new T.MeshStandardMaterial({vertexColors:true,roughness:.58,envMapIntensity:0.55,side:T.DoubleSide}));
const box=G.box=(w,h,d)=>new T.BoxGeometry(w,h,d),cyl=G.cyl=(a,b,h,n=24)=>new T.CylinderGeometry(a,b,h,n),orb=G.orb=(r,n=22)=>new T.SphereGeometry(r,n,Math.max(8,n*.7|0));
// 圓角方塊，比直角方塊精緻
G.rbox=(w,h,d,r=.12)=>{const s=new T.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const q=Math.min(r,d/3);return new T.ExtrudeGeometry(s,{depth:d-2*q,bevelEnabled:true,bevelSize:q*.6,bevelThickness:q,bevelSegments:2,curveSegments:4}).translate(0,0,-d/2+q)};
const shade=G.shade=m=>{m.castShadow=m.receiveShadow=true;return m};
const add=G.add=(g,geo,c,x=0,y=0,z=0,f)=>{const m=shade(new T.Mesh(geo,typeof c==='string'?mat(c):c));m.position.set(x,y,z);f&&f(m);g.add(m);return m};
// 合併零件；ao 讓靠近地面的地方自然變暗
G.bake=(fn,ao=.3)=>{const g=new T.Group();fn(g);g.updateMatrixWorld(true);const p=[],n=[],c=[],ix=[];let top=.01;
  g.traverse(m=>{if(!m.isMesh)return;const q=m.geometry.clone().applyMatrix4(m.matrixWorld),o=p.length/3,k=m.material.color,a=q.attributes.position,N=q.attributes.normal;for(let i=0;i<a.count;i++){p.push(a.getX(i),a.getY(i),a.getZ(i));n.push(N.getX(i),N.getY(i),N.getZ(i));c.push(k.r,k.g,k.b);top=Math.max(top,a.getY(i))}
    if(q.index)for(const i of q.index.array)ix.push(i+o);else for(let i=0;i<a.count;i++)ix.push(i+o)});
  for(let i=0;i<p.length/3;i++){const k=(1-ao*(1-clamp(p[i*3+1]/Math.min(top,2.4),0,1)))*(1+.07*n[i*3+1]);c[i*3]*=k;c[i*3+1]*=k;c[i*3+2]*=k}
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.setAttribute('normal',new T.Float32BufferAttribute(n,3));b.setAttribute('color',new T.Float32BufferAttribute(c,3));b.setIndex(ix);return b};
G.model=(fn,ao)=>shade(new T.Mesh(G.bake(fn,ao),VC));
G.group=fn=>{const g=new T.Group();fn(g);return g};
G.tex=(text,{w=256,h=256,bg,fg='#fff',size=120,round=0,line='',lines}={})=>ctex(cvs(w,h,x=>{if(bg){x.fillStyle=bg;x.beginPath();x.roundRect(5,5,w-10,h-10,round);x.fill();if(line){x.lineWidth=9;x.strokeStyle=line;x.stroke()}}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`${size}px Huninn,"PingFang TC","Microsoft JhengHei",sans-serif`;const a=lines||[text];a.forEach((s,i)=>x.fillText(s,w/2,h/2+(i-(a.length-1)/2)*size*1.18+size*.05))}));
G.sign=(text,hgt=.95,o={})=>{const w=Math.max(150,text.length*74+70),s=new T.Sprite(new T.SpriteMaterial({map:G.tex(text,{w,h:128,bg:'#3D1B4E',fg:'#FFF8F0',size:68,round:58,...o}),toneMapped:false}));s.scale.set(hgt*w/128,hgt,1);return s};
G.petal=(r=.3,d=.1)=>{const s=new T.Shape();for(let i=0;i<=60;i++){const a=i/60*Math.PI*2,q=r*(.72+.32*Math.abs(Math.cos(a*2.5)));i?s.lineTo(Math.sin(a)*q,Math.cos(a)*q):s.moveTo(Math.sin(a)*q,Math.cos(a)*q)}return new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:r*.05,bevelThickness:r*.06,bevelSegments:1}).translate(0,0,-d/2)};
const glowT=ctex(cvs(128,128,x=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
G.glow=(c,s=2,o=.7)=>{const m=new T.Sprite(new T.SpriteMaterial({map:glowT,color:c,transparent:true,opacity:o,blending:T.AdditiveBlending,depthWrite:false}));m.scale.setScalar(s);return m};

/* 天空：漸層、太陽、會飄的雲 */
const SKYV='varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
SKYF=`varying vec3 d;uniform vec3 a,b,c,sc,sd;uniform float t,cl;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float f(vec2 p){float v=0.,k=.5;for(int i=0;i<4;i++){v+=k*n(p);p=p*2.1+3.1;k*=.5;}return v;}
void main(){vec3 v=normalize(d);float y=v.y;vec3 o=mix(c,b,smoothstep(-.02,.2,y));o=mix(o,a,smoothstep(.16,.75,y));float s=max(dot(v,normalize(sd)),0.);o+=sc*(pow(s,700.)*3.+pow(s,24.)*.32+pow(s,5.)*.12);if(y>.02){vec2 q=v.xz/(y+.18)*1.3+vec2(t*.012,0.);float k=smoothstep(.5,.78,f(q))*cl*smoothstep(.02,.2,y);vec3 w=mix(vec3(1.),sc,.25)*(.86+.24*f(q*2.2+4.));o=mix(o,w,k*.88);}gl_FragColor=vec4(o,1.);
#include <colorspace_fragment>
}`;
const C=c=>new T.Color(c);
G.SKY={morning:{a:'#3F9BE0',b:'#9AD4F2',c:'#FFE6C9',sc:'#FFE9B8',sd:[.5,.62,.35],cl:1,h:['#DDEFFF','#7F9A4A',1.05],d:['#FFF0D2',2.7],fog:'#CFE6EE'},
  noon:{a:'#2B86DC',b:'#83CBF5',c:'#E7F6FF',sc:'#FFF6DC',sd:[.35,.9,.3],cl:.8,h:['#E4F3FF','#8AA24E',1.05],d:['#FFFAEC',2.9],fog:'#CDE8F6'},
  gold:{a:'#5C7FC9',b:'#F6B98A',c:'#FFD9A0',sc:'#FFB45E',sd:[-.7,.3,-.45],cl:1,h:['#FFE2CC','#8F8A4A',.95],d:['#FFC98A',2.9],fog:'#F6CFA8'},
  dusk:{a:'#2E2A66',b:'#8E4F8F',c:'#F59A7D',sc:'#FF9E6B',sd:[-.45,.3,.3],cl:.7,h:['#E6D6FF','#8A6A80',3],d:['#FFC9A0',2.9],fog:'#A8739A'},
  cave:{a:'#1B1030',b:'#3A2158',c:'#6B3A7A',sc:'#B48CFF',sd:[.2,.9,.3],cl:.25,h:['#DCC8FF','#6A4A90',3.4],d:['#FFF0E0',2.9],fog:'#3A2158'},
  storm:{a:'#3E5570',b:'#7A93A8',c:'#B9CBD3',sc:'#DDE8EE',sd:[.3,.8,.2],cl:1.3,h:['#D5E2EC','#63705A',1.05],d:['#EAF2F8',1.7],fog:'#9FB4C0'}};
const pm=new T.PMREMGenerator(R),skyGeo=new T.SphereGeometry(1,40,24),envC={};
const skyMat=p=>new T.ShaderMaterial({vertexShader:SKYV,fragmentShader:SKYF,side:T.BackSide,depthWrite:false,toneMapped:false,uniforms:{a:{value:C(p.a)},b:{value:C(p.b)},c:{value:C(p.c)},sc:{value:C(p.sc)},sd:{value:V(...p.sd)},t:G.time,cl:{value:p.cl}}});
const envOf=k=>{const p=G.SKY[k];if(!envC[k]){const e=new T.Scene(),m=new T.Mesh(skyGeo,skyMat(p));m.scale.setScalar(50);e.add(m);const f=new T.Mesh(new T.CircleGeometry(40,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:p.h[1]}));f.position.y=-6;e.add(f);envC[k]=pm.fromScene(e,.03).texture}return envC[k]};G.envOf=envOf;
G.skyTo=(s,k)=>{if(s.skyK===k)return;s.skyK=k;const p=G.SKY[k],u=s.sky.material.uniforms;s.environment=envOf(k);s.fog.color.set(p.fog);for(const q of['a','b','c','sc'])u[q].value.set(p[q]);u.sd.value.set(...p.sd);u.cl.value=p.cl;s.sun.color.set(p.d[0]);s.sun.intensity=p.d[1]*1.25;s.hemi.color.set(p.h[0]);s.hemi.groundColor.set(p.h[1]);s.hemi.intensity=p.h[2]*.5;s.sd.set(...p.sd).normalize();if(s.sd.y<.45)s.sd.y=.45;s.sd.normalize()};
G.scene=(k,near=34,far=95)=>{const p=G.SKY[k],s=new T.Scene();s.skyK=k;
  s.environment=envOf(k);s.fog=new T.Fog(p.fog,near,far);s.sky=new T.Mesh(skyGeo,skyMat(p));s.sky.frustumCulled=false;s.sky.renderOrder=-1;const h=new T.HemisphereLight(p.h[0],p.h[1],p.h[2]*.5),d=new T.DirectionalLight(p.d[0],p.d[1]*1.25);d.castShadow=true;d.shadow.mapSize.set(1536,1536);const c=d.shadow.camera;c.left=c.bottom=-15;c.right=c.top=15;c.near=1;c.far=70;d.shadow.bias=-.0006;d.shadow.normalBias=.05;d.shadow.radius=3;s.add(s.sky,h,d,d.target);s.sun=d;s.hemi=h;s.sd=V(...p.sd).normalize();if(s.sd.y<.45)s.sd.y=.45;s.sd.normalize();return s};

/* 會隨風搖的草 */
const bladeG=(()=>{const g=new T.BufferGeometry(),p=[],c=[],ix=[],n=[];for(let b=0;b<3;b++){const a=b*2.1,w=.07,x=Math.cos(a)*.12,z=Math.sin(a)*.12,o=p.length/3,q=.8+b*.18;p.push(x-w,0,z,x+w,0,z,x+.08*Math.cos(a),q*.5,z+.08*Math.sin(a));for(const k of[.42,.42,1.12])c.push(k,k,k);for(let i=0;i<3;i++)n.push(0,1,0);ix.push(o,o+1,o+2)}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g})();
G.wind={value:1};G.push={value:V(0,-9,0)};
G.grass=(list,c1='#6FA62A',c2='#B5D558')=>{const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.9,side:T.DoubleSide,envMapIntensity:0.31});m.onBeforeCompile=s=>{s.uniforms.uT=G.time;s.uniforms.uW=G.wind;s.uniforms.uP=G.push;s.vertexShader='uniform float uT,uW;uniform vec3 uP;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 wp=(instanceMatrix*vec4(position,1.)).xyz;float k=position.y*position.y*2.6;transformed.x+=sin(uT*2.1+wp.x*.6+wp.z*.35)*.22*k*uW;transformed.z+=cos(uT*1.7+wp.z*.5)*.13*k*uW;vec2 dd=wp.xz-uP.xz;float l=length(dd);transformed.xz+=dd/max(l,.1)*smoothstep(1.6,.2,l)*k*1.3;`)};
  const im=new T.InstancedMesh(bladeG,m,list.length),M=new T.Matrix4(),Q=new T.Quaternion(),U=V(0,1,0),a=C(c1),b=C(c2),t=C(0);list.forEach(([x,z,s,y=0],i)=>{im.setMatrixAt(i,M.compose(V(x,y,z),Q.setFromAxisAngle(U,0),V(s,s,s)));im.setColorAt(i,t.copy(a).lerp(b,Math.random()))});im.receiveShadow=true;im.frustumCulled=false;return im};
/* 水面 */
G.water=(geo,c1='#2D9CBB',c2='#9BE4E8')=>{const m=new T.ShaderMaterial({transparent:true,uniforms:{t:G.time,a:{value:C(c1)},b:{value:C(c2)}},vertexShader:'varying vec3 w;varying vec3 v;uniform float t;void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=sin(p.x*1.1+t*1.6)*.05+cos(p.z*1.4+t*1.2)*.05;w=p.xyz;v=cameraPosition-p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`varying vec3 w,v;uniform float t;uniform vec3 a,b;vec2 h(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5);}float vo(vec2 p){vec2 i=floor(p),f=fract(p);float d=1.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 g=vec2(x,y),o=h(i+g);o=.5+.4*sin(t*1.1+6.28*o);d=min(d,length(g+o-f));}return d;}
void main(){float c=vo(w.xz*.75),e=vo(w.xz*1.7+3.);float f=pow(1.-max(dot(normalize(v),vec3(0,1,0)),0.),2.);vec3 o=mix(a,b,f*.7+.18*c);o+=smoothstep(.66,1.,c)*.2+smoothstep(.76,1.,e)*.07;gl_FragColor=vec4(o,.93);
#include <colorspace_fragment>
}`});return new T.Mesh(geo,m)};
/* 飄落的花瓣（整個在顯示卡上算） */
G.petals=(n=110,c='#FFC1D6',fall=1)=>{const p=[],r=[];for(let i=0;i<n;i++){p.push(rnd(0,34),rnd(0,16),rnd(0,34));r.push(rnd(0,6.28),rnd(.6,1.4))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('r',new T.Float32BufferAttribute(r,2));
  const m=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:G.time,o:{value:V()},c:{value:C(c)},f:{value:fall},px:{value:1}},vertexShader:'attribute vec2 r;uniform float t,f,px;uniform vec3 o;varying float a;void main(){vec3 p=position;p.y=mod(p.y-t*f*r.y,16.);p.x+=t*.8*r.y+sin(t*r.y+r.x)*1.1;p.z+=cos(t*.7*r.y+r.x)*.9;p.xz=mod(p.xz-o.xz,34.)-17.+o.xz;p.z-=5.;vec4 q=viewMatrix*vec4(p,1.);a=r.x+t*2.*r.y;gl_PointSize=px*150./-q.z*r.y;gl_Position=projectionMatrix*q;}',fragmentShader:'uniform vec3 c;varying float a;void main(){vec2 p=gl_PointCoord-.5;float s=sin(a),k=cos(a);p=mat2(k,-s,s,k)*p;p.x*=1.5+.9*abs(sin(a*.7));if(length(p)>.45)discard;gl_FragColor=vec4(c*(.86+p.y*.5),.95);\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;return m};

/* 粒子池：灰塵、彩屑、鹽、火花 */
const NP=260,pg=new T.InstancedMesh(new T.IcosahedronGeometry(.16,0),new T.MeshStandardMaterial({roughness:.6}),NP),PS=[];pg.frustumCulled=false;pg.castShadow=false;for(let i=0;i<NP;i++){PS.push({l:0,p:V(),v:V(),s:1,m:1,g:20});pg.setColorAt(i,C('#fff'))}
let pi=0;const pM=new T.Matrix4(),pQ=new T.Quaternion(),pE=new T.Euler(),pc=C('#fff');
G.puff=(x,y,z,{n=10,c=['#fff'],sp=4,up=1,g=18,l=.7,s=1}={})=>{for(let i=0;i<n;i++){const q=PS[pi=(pi+1)%NP],a=Math.random()*6.283,r=Math.sqrt(Math.random())*sp;q.p.set(x,y,z);q.v.set(Math.cos(a)*r,rnd(.3,1)*sp*up,Math.sin(a)*r);q.l=q.m=l*rnd(.6,1.2);q.g=g;q.s=s*rnd(.5,1.3);pg.setColorAt(pi,pc.set(c[Math.random()*c.length|0]))}pg.instanceColor.needsUpdate=true};
G.burst=(x,y,z,n=26,sp=7)=>G.puff(x,y,z,{n,sp,c:['#F48FB4','#FFFFFF','#F2C14E','#B7DB5A','#E0588A'],up:1.5,l:1.1,s:1.1});
G.dust=(x,y,z,n=5)=>G.puff(x,y+.1,z,{n,sp:2.2,c:['#E9D8B4','#FFF4DC'],g:3,l:.45,s:1,up:.5});
G.fx=dt=>{for(let i=0;i<NP;i++){const q=PS[i];if(q.l>0){q.l-=dt;q.v.y-=q.g*dt;q.p.addScaledVector(q.v,dt);const s=Math.max(0,q.l/q.m)*q.s;pE.set(q.l*9,q.l*7,0);pM.compose(q.p,pQ.setFromEuler(pE),V(s,s,s))}else pM.makeScale(0,0,0);pg.setMatrixAt(i,pM)}pg.instanceMatrix.needsUpdate=true};

/* 補間動畫 */
let an=[];G.anim=(d,f,end)=>an.push({t:0,d,f,end});G.wait=(d,f)=>G.anim(d,()=>{},f);G.clear=()=>an=[];
G.anims=dt=>{const a=an;an=[];const k=[];for(const n of a){n.t+=dt;const q=Math.min(1,n.t/n.d);n.f(q);if(q<1)k.push(n);else n.end&&n.end()}an=k.concat(an)};

/* ---------- 小青梅 ---------- */
const SKIN=['#93C82B','#C9CF3C','#F0B53C','#D8703A','#A5304F','#6E1C3F'].map(C),smooth=orb(1,40);
const wrinkle=(()=>{const g=orb(1,56),a=g.attributes.position,v=V();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const t=Math.atan2(v.x,v.z);v.multiplyScalar(1-.075*Math.abs(Math.sin(t*6+Math.sin(v.y*5)*1.4))*(1-v.y*v.y*.55)*(Math.abs(t)<.85?.12:1));a.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g})();
const onF=(m,yaw,pit,r)=>{m.position.set(r*Math.sin(yaw)*Math.cos(pit),r*Math.sin(pit),r*Math.cos(yaw)*Math.cos(pit));m.lookAt(m.position.clone().multiplyScalar(2))};G.onF=onF;
const HATS=[G.bake(g=>{add(g,G.petal(.42,.1),'#FFC83A',-.66,.66,.42,m=>m.lookAt(-2.2,1.9,1.5));add(g,orb(.12,12),'#FFF3C0',-.73,.73,.47)},0),G.bake(g=>{add(g,new T.ConeGeometry(1.28,.62,36),'#E3BD74',0,1.12,-.05);for(let i=1;i<5;i++)add(g,new T.TorusGeometry(1.28*i/5,.018,5,36),'#A87A3A',0,1.43-.62*i/5,-.05,m=>m.rotation.x=Math.PI/2);add(g,cyl(1.29,1.29,.05,36),'#B98A45',0,.82,-.05)},0),G.bake(g=>{add(g,cyl(.6,.52,.34,24),'#F2C14E',0,1.05,0);for(let i=0;i<6;i++){const a=i/6*6.283;add(g,new T.ConeGeometry(.15,.38,8),'#F2C14E',Math.sin(a)*.52,1.37,Math.cos(a)*.52);add(g,orb(.08,8),'#E0588A',Math.sin(a)*.61,1.06,Math.cos(a)*.61)}},0)];
/* 主角＝梅子元氣館門口的公仔：尖頭青梅臉、一朵紅梅花、白花瓣裙、胸前綠葉、膚色手腳 */
const eyeG=G.bake(g=>{add(g,orb(.15,18),'#17110F',0,0,0,m=>m.scale.set(.92,1.3,.5));add(g,orb(.048,10),'#FFFFFF',.035,.07,.07)},0);
// 梅子頭：上面收成一個小尖角，頂端偏黃、下巴偏綠
const headG=(()=>{const g=orb(1,56),a=g.attributes.position,col=[],v=V(),hi=C('#FFF27A'),lo=C('#8FE060'),t=C(0);for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const y=v.y,k=clamp((y-.5)/.5,0,1);t.copy(lo).lerp(hi,clamp(y*.55+.5,0,1));col.push(t.r,t.g,t.b);const s=1-.03*k*k;v.x*=s;v.z*=s;v.y+=.15*k**6+.03*k*k;a.setXYZ(i,v.x,v.y,v.z)}g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();return g})();
const PEACH='#FFC4A6',rboxL=()=>new T.BoxGeometry(.03,.46,.02);
// 花瓣裙：五片圓瓣，裙襬一高一低
const dressG=()=>{const g=new T.CylinderGeometry(.36,.78,.62,60,8,true),a=g.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),h=.5-y/.62,an=Math.atan2(x,z),p=Math.abs(Math.cos(an*2.5)),r=1+(.2*p-.06)*h*h;a.setXYZ(i,x*r,y-(.17*Math.sqrt(p)-.04)*h*h,z*r)}g.computeVertexNormals();return g};
const leafG=()=>{const g=orb(.3,18),a=g.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);a.setX(i,a.getX(i)*(1-.5*clamp(-y/.3,0,1)))}g.computeVertexNormals();return g};
function makeHero(){const g=new T.Group(),b=new T.Group(),t=new T.Group(),skin=rim(new T.MeshPhysicalMaterial({color:'#A9D936',vertexColors:true,roughness:.36,sheen:.7,sheenRoughness:.4,sheenColor:C('#FFF8C8'),clearcoat:.5,clearcoatRoughness:.25,envMapIntensity:.56}),.45);
  b.add(shade(new T.Mesh(headG,skin)));
  const eyes=[-1,1].map(s=>{const e=new T.Group();e.add(new T.Mesh(eyeG,VC));onF(e,s*.44,.03,.965);b.add(e);return e});
  b.add(new T.Mesh(G.bake(q=>{
    for(const s of[-1,1]){add(q,new T.CircleGeometry(.15,24),'#FF8A86',0,0,0,m=>{onF(m,s*.72,-.2,1.012);m.scale.set(1.15,.5,1)});add(q,new T.TorusGeometry(.17,.016,6,16,1.5),'#17110F',0,0,0,m=>{onF(m,s*.46,.1,1.0);m.rotateZ(s>0?.35:1.29)})}
    add(q,new T.TorusGeometry(.07,.013,6,12,1.7),'#3A2A16',0,0,0,m=>{onF(m,0,-.03,1.004);m.rotateZ(.72)});
    add(q,new T.CircleGeometry(.185,28,Math.PI,Math.PI),'#17110F',0,0,0,m=>{onF(m,0,-.17,1.03);m.scale.y=1.08});add(q,new T.CircleGeometry(.15,28,Math.PI,Math.PI),'#FFE2B0',0,0,0,m=>{onF(m,0,-.19,1.036);m.scale.y=1.02})},0),VC));
  const flower=shade(new T.Mesh(G.bake(q=>{for(let i=0;i<5;i++){const a=i*1.2566;add(q,orb(.2,14),'#D8232F',Math.sin(a)*.22,Math.cos(a)*.22,0,m=>m.scale.z=.42)}add(q,orb(.105,12),'#FFC62E',0,0,.09)},0),VC));flower.position.set(-.7,.68,.42);flower.lookAt(-2.3,1.9,1.6);b.add(flower);
  const leaf=new T.Group();b.add(leaf);const hat=shade(new T.Mesh(HATS[0],VC));b.add(hat);
  // 身體
  t.add(shade(new T.Mesh(G.bake(q=>{add(q,orb(.42,20),PEACH,0,.6,0,m=>m.scale.set(1.05,.8,.9));add(q,dressG(),'#FFFDF6',0,.78,0)},0),new T.MeshStandardMaterial({vertexColors:true,roughness:.5,side:T.DoubleSide,envMapIntensity:.5}))));
  t.add(shade(new T.Mesh(G.bake(q=>{add(q,leafG(),'#17A04A',.3,.84,.5,m=>{m.scale.set(.72,1.05,.2);m.rotation.set(-.5,.5,.42)});add(q,rboxL(),'#C9F5C0',.31,.85,.56,m=>m.rotation.set(-.5,.5,.42))},0),VC)));
  const LG=G.bake(q=>{add(q,orb(.29,18),PEACH,0,.06,0,m=>m.scale.set(1,1.15,1));add(q,orb(.25,16),PEACH,0,-.14,.08,m=>m.scale.set(1,.68,1.25))},0),feet=[-1,1].map(s=>{const f=shade(new T.Mesh(LG,VC));f.position.set(s*.27,.3,.04);g.add(f);return f});
  const AG=G.bake(q=>{add(q,new T.CapsuleGeometry(.125,.46,6,14),PEACH,0,-.32,0);add(q,orb(.185,16),PEACH,0,-.7,0)},0),hands=[-1,1].map(s=>{const f=shade(new T.Mesh(AG,VC));f.position.set(s*.36,.98,.04);t.add(f);return f});
  const gun=shade(new T.Mesh(new T.BoxGeometry(.1,.1,.1),VC));gun.position.set(.78,.98,.55);gun.scale.setScalar(.85);t.add(gun);
  b.position.y=1.86;g.add(b,t);g.scale.setScalar(.66);
  const sh=new T.Mesh(new T.CircleGeometry(1,24).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#000',transparent:true,opacity:.24,depthWrite:false}));sh.renderOrder=1;
  // 跟門口公仔一樣一直是青綠色；撿到 10、20、30 朵梅花換金梅花、斗笠、王冠
  g.u={b,t,gun,flower,hatM:hat,kick:0,feet,hands,eyes,leaf,skin,sh,day(){},hat(n){const i=n>=NF?2:n>=20?1:n>=10?0:-1;hat.visible=i>=0;if(i>=0)hat.geometry=HATS[i]}};return g}
const hero=G.hero=makeHero(),P=G.P=V(0,0,13),vel=G.vel=V();
const H=G.H={vy:0,air:false,airT:0,stun:0,inv:0,dash:0,dcd:0,combo:0,hp:5,max:5,face:0,buf:0,coy:0,ph:0,sq:0,blink:2,shake:0,stop:0};
G.kick=n=>{if(!G.calm)H.shake=Math.max(H.shake,n)};G.freeze=t=>{H.stop=Math.max(H.stop,t)};
G.spawn=(x,z,y=0)=>{P.set(x,y,z);vel.set(0,0,0);Object.assign(H,{vy:0,air:false,stun:0,dash:0,combo:0,inv:1})};
G.knock=(x,z,p=8,up=7)=>{const dx=P.x-x,dz=P.z-z,d=Math.hypot(dx,dz)||1;vel.x=dx/d*p;vel.z=dz/d*p;H.vy=up;H.air=true;H.airT=0;H.stun=.35;H.dash=0};
G.hurt=(x,z,why)=>{const L=G.L;if(H.inv>0||H.dash>0||L.over||!L.arena)return false;if(G.gun.shield){G.gun.shield=0;H.inv=1.5;G.sfx.good();G.kick(.3);G.knock(x,z);G.puff(P.x,P.y+1,P.z,{n:18,c:['#FFC2D6','#fff'],sp:6});G.toast('Q梅護盾幫你擋了一下！',1500);G.uiBtn();return true}H.hp--;H.inv=1.5;H.combo=0;if(H.hp>0)G.sfx.hurt();G.buzz(70);G.kick(.5);G.freeze(.08);G.knock(x,z);G.puff(P.x,P.y+1,P.z,{n:12,c:['#FF6B6B','#fff'],sp:5});if(why)G.toast(why);L.hits=(L.hits||0)+1;G.hud();if(H.hp<=0)G.lose(why);return true};
G.bounce=(v=9.5)=>{H.vy=v;H.air=true;H.airT=0;H.dcd=0};
G.hop=()=>{if(G.L.still)return void(G.L.toss&&G.L.toss());H.buf=.14};
G.doDash=()=>{if(G.mode!=='walk'||G.L.still||H.dcd>0||H.stun>0||G.L.over)return;let x=G.in.x,z=G.in.z,l=Math.hypot(x,z);if(l<.2){x=Math.sin(hero.rotation.y);z=Math.cos(hero.rotation.y);l=1}H.dash=.2;H.dcd=.75*(G.dashK||1);vel.x=x/l*19;vel.z=z/l*19;H.vy=Math.max(H.vy,1.5);G.sfx.dash();G.dust(P.x,P.y,P.z,9)};
G.in={x:0,z:0};
G.heroStep=dt=>{const L=G.L,I=G.in;let ix=0,iz=0;if(G.mode==='walk'&&!(L.over&&L.arena)&&!L.still){ix=I.x;iz=I.z}
  H.stun-=dt;H.inv-=dt;H.dash-=dt;H.dcd-=dt;const sp0=7.4*(L.speed||1)*(G.spK||1);if(H.dash<=0&&H.stun<=0){const k=Math.min(1,dt*(H.air?7:L.ice?3:14));vel.x+=(ix*sp0-vel.x)*k;vel.z+=(iz*sp0-vel.z)*k}
  if(L.wind){P.x+=L.wind.x*dt;P.z+=L.wind.z*dt}
  P.x+=vel.x*dt;P.z+=vel.z*dt;L.bound&&L.bound(P);const fl=L.floor(P.x,P.z,P.y);if(H.dash<=0)H.vy-=(H.vy>0?26:33)*dt;else H.vy=Math.max(H.vy-8*dt,0);P.y+=H.vy*dt;H.airT+=dt;H.coy-=dt;H.buf-=dt;
  if(P.y<=fl&&H.vy<=0&&P.y>fl-1.1){P.y=fl;const was=H.air&&H.airT>.16;H.air=false;H.vy=0;H.coy=.1;if(was){H.sq=1;G.sfx.thud();G.dust(P.x,P.y,P.z,6);const n=H.combo;L.land&&L.land(n);if(!H.air&&!L.keep)H.combo=0}}else if(P.y>fl+.06&&!H.air){H.air=true;H.airT=0}
  if(H.buf>0&&H.coy>0&&G.mode==='walk'&&!L.over){H.vy=10.8;H.air=true;H.airT=0;H.coy=H.buf=0;G.sfx.hop();H.sq=-.9;G.dust(P.x,P.y,P.z,4)}
  if(P.y<-3.5){L.fell&&L.fell()}
  const u=hero.u,sp=Math.hypot(vel.x,vel.z);if(sp>.6&&H.stun<=0)H.face=Math.atan2(vel.x,vel.z);if(G.aimT>0)H.face=G.aimA;if(G.mode!=='walk'&&!H.air)H.face=0;u.kick*=Math.exp(-14*dt);u.gun.position.z=.55-u.kick*.3;let df=(H.face-hero.rotation.y)%6.2832;if(df>Math.PI)df-=6.2832;if(df<-Math.PI)df+=6.2832;hero.rotation.y+=df*Math.min(1,dt*14);
  H.ph+=dt*(4+sp*1.9);H.sq*=Math.exp(-9*dt);const run=H.air?0:Math.min(1,sp/4),q=H.ph,bob=Math.abs(Math.sin(q))*.17*run,br=run<.1?Math.sin(q*.7)*.022:0,da=H.dash>0?1:0;u.b.position.y=1.86+bob;u.t.position.y=bob*.75;u.t.rotation.set(run*.12+da*.3,0,Math.sin(q)*.07*run);u.b.scale.set(1+H.sq*.2-br-da*.12,1-H.sq*.28+br-da*.1,1+H.sq*.2-br+da*.35);u.b.rotation.x=run*.17+da*.35+(H.air?clamp(-H.vy*.018,-.25,.25):0);u.b.rotation.z=Math.sin(q)*.08*run;
  u.feet.forEach((f,i)=>{const a=q+(i?Math.PI:0);f.position.z=.04+Math.sin(a)*.36*run;f.position.y=.3+Math.max(0,Math.cos(a))*.24*run+(H.air?.1:0)});
  // 手：跑步前後擺，跳起來舉高，拿著道具時往前伸；站著不動就跟門口公仔一樣一手揮高、一手靠嘴邊
  u.gun.visible=!!L.gun&&G.mode!=='title';u.hands.forEach((h,i)=>{const s=i?1:-1;let x=Math.sin(q+(i?0:Math.PI))*.9*run,z=s*(.55-.1*run);if(H.air){x=-.3;z=s*1.95}else if(run<.1){if(i){x=-.1;z=2.2+Math.sin(q*1.6)*.16}else{x=-1.95;z=.12}}if(i&&u.gun.visible){x=-1.5;z=.42}const k=1-Math.exp(-14*dt);h.rotation.x+=(x-h.rotation.x)*k;h.rotation.z+=(z-h.rotation.z)*k});
  H.blink-=dt;if(H.blink<0)H.blink=rnd(1.8,4.5);const bl=H.inv>1.1&&L.arena?.25:H.blink<.1?.12:1;u.eyes.forEach(e=>e.scale.y=bl);hero.visible=!(H.inv>0&&L.arena&&!L.over&&L.hits&&(H.inv*12|0)%2);hero.position.copy(P);const gy=fl>-50?fl:-99;u.sh.position.set(P.x,gy+.045,P.z);u.sh.scale.setScalar(clamp(.72-(P.y-gy)*.06,.25,.8));if(da&&Math.random()<.7)G.puff(P.x,P.y+.7,P.z,{n:1,c:['#FFF1B8','#FFFFFF'],sp:.8,g:0,l:.35,s:1.3});G.push.value.copy(P)};

/* ---------- 敵人 ---------- */
const fuzz=(c1,c2,n=26)=>G.bake(g=>{add(g,orb(.8,18),c1,0,.75,0,m=>m.scale.y=.92);for(let i=0;i<n;i++){const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.4;add(g,orb(.2,8),i%3?c1:c2,Math.cos(a)*r*.76,.75+y*.7,Math.sin(a)*r*.76)}for(const s of[-1,1]){add(g,orb(.2,12),'#FFFFFF',s*.28,.95,.72);add(g,orb(.1,10),'#1E0B18',s*.25,.93,.88);add(g,box(.34,.08,.1),'#2A3A2E',s*.3,1.2,.78,m=>m.rotation.z=s*.42)}add(g,box(.36,.1,.08),'#1E0B18',0,.56,.86)},.15);
const MOB={mold:fuzz('#6FA08A','#C5E0C8'),dark:fuzz('#5B4B7A','#B59BD6'),bug:G.bake(g=>{add(g,orb(.5,16),'#4A3A52',0,.7,0,m=>m.scale.set(1,.85,1.25));add(g,orb(.34,14),'#D0406F',0,.8,.6);for(const s of[-1,1]){add(g,orb(.14,10),'#FFFFFF',s*.16,.9,.86);add(g,orb(.07,8),'#1E0B18',s*.15,.9,.98);add(g,orb(.4,12),'#DDF1F7',s*.52,1.15,-.1,m=>{m.scale.set(1.2,.1,.6);m.rotation.z=s*.45})}},0)};
G.MOB=MOB;const hard0=G.hard;G.mobs=[];G.mob=(k,x,z,o={})=>{const m=shade(new T.Mesh(MOB[k],VC));m.position.set(x,k==='bug'?.7:0,z);const s=o.s||1;m.scale.setScalar(.01);G.L.scene.add(m);const e={k,m,s,sp:o.sp||G.hard(1.7,2.3,2.9),t:rnd(0,6),r:.62*s,born:.5,ai:o.ai||'chase',hp:{mold:hard0(2,3,4),dark:hard0(2,2,3),bug:hard0(1,2,2)}[k],...o};e.m=m;G.mobs.push(e);G.puff(x,.6,z,{n:8,c:k==='mold'?['#A9CDB4']:['#B59BD6'],sp:2.5,g:4});return e};
G.killMob=(e,by='')=>{const p=e.m.position;e.dead=true;G.puff(p.x,p.y+.7,p.z,{n:18,c:e.k==='mold'?['#6FA08A','#C5E0C8','#fff']:['#5B4B7A','#D0406F','#fff'],sp:5.5,up:1.2});G.L.scene.remove(e.m);G.L.onKill&&G.L.onKill(e,by)};
G.stepMobs=dt=>{for(const e of G.mobs){if(e.dead)continue;const p=e.m.position;e.t+=dt;e.born-=dt;const gs=clamp(1-e.born*2,.01,1)*e.s;const w=Math.sin(e.t*7)*.08;e.m.scale.set(gs*(1+w),gs*(1-w),gs*(1+w));if(e.born>0)continue;const T0=e.target?e.target():P;if(!T0)continue;const dx=T0.x-p.x,dz=T0.z-p.z,d=Math.hypot(dx,dz)||.01;
    if(e.slow>0){e.slow-=dt;if(Math.random()<dt*6)G.spark(p.x,p.y+1,p.z,{n:1,c:['#BFEFFF','#fff'],sp:1,g:-1,l:.5})}if(e.ai!=='still'&&!G.L.over){const es=e.sp*(e.slow>0?.4:1);p.x+=dx/d*es*dt;p.z+=dz/d*es*dt;let a=Math.atan2(dx,dz)-e.m.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));e.m.rotation.y+=a*Math.min(1,dt*7)}
    p.y=e.k==='bug'?1+Math.sin(e.t*4)*.25:Math.abs(Math.sin(e.t*4.5))*.22;for(const f of G.mobs)if(f!==e&&!f.dead){const q=f.m.position,ex=p.x-q.x,ez=p.z-q.z,l=Math.hypot(ex,ez)||.01,o=e.r+f.r-l;if(o>0){p.x+=ex/l*o*.5;p.z+=ez/l*o*.5}}
    if(e.reach&&d<.8){e.reach(e);continue}const hx=P.x-p.x,hz=P.z-p.z,hd=Math.hypot(hx,hz);if(hd<e.r+.75){const hy=P.y-p.y;if(H.dash>0){G.sfx.stomp(4);G.freeze(.05);G.killMob(e,'dash')}else if(H.vy<0&&hy>.45*e.s&&hy<2.1*e.s){H.combo++;G.sfx.stomp(H.combo);G.freeze(.05);G.kick(.12);G.bounce(9);G.killMob(e,'stomp');if(H.combo>1)G.pop(`${H.combo} 連踩`,p.x,p.y+1.6,p.z)}else if(hy<1.3*e.s)G.hurt(p.x,p.z,e.why||'被黴菌黏到了！跳起來踩它')}}G.mobs=G.mobs.filter(e=>!e.dead)};

/* ---------- 共用模型 ---------- */
const leafy=(g,x,y,z,r,c)=>add(g,new T.IcosahedronGeometry(r,2),c,x,y,z,m=>{const a=m.geometry.attributes.position,v=V();for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);v.multiplyScalar(1+.12*Math.sin(v.x*5+x)*Math.sin(v.y*6+y)*Math.sin(v.z*5+z));a.setXYZ(i,v.x,v.y,v.z);v.normalize();m.geometry.attributes.normal.setXYZ(i,v.x,v.y,v.z)}});
const trunk=g=>{add(g,cyl(.17,.36,1.5,9),'#6E4630',0,.75,0,m=>m.rotation.z=.08);add(g,cyl(.1,.18,1.3,8),'#6E4630',.42,1.85,0,m=>m.rotation.z=-.65);add(g,cyl(.1,.18,1.3,8),'#7A4F36',-.45,1.8,.1,m=>m.rotation.z=.7);add(g,cyl(.08,.15,1.2,8),'#6E4630',0,2,.3,m=>m.rotation.x=.4)};
G.TREE=G.bake(g=>{trunk(g);for(const[x,y,z,r,c]of[[0,3.05,0,1.2,'#5C9A2B'],[-1,2.55,.1,.92,'#6FB037'],[1.05,2.6,0,.95,'#549126'],[.1,2.5,.9,.85,'#7DBB40'],[-.4,3.5,-.4,.8,'#6AA834'],[.55,3.4,.45,.7,'#86C24A']])leafy(g,x,y,z,r,c);for(const[x,y,z]of[[-.7,3.4,1],[.6,3,1.25],[1.6,2.6,.7],[-1.5,2.4,.85],[.1,2.1,1.6],[-.3,2.9,1.35],[1.1,3.5,.8]])add(g,orb(.2,12),'#D8E86A',x,y,z)},.45);
G.BLOOM=[['#FFFFFF','#FFEFF5','#FFE3EC'],['#F58FB5','#FFB3CC','#EE76A4']].map(cs=>G.bake(g=>{trunk(g);[[0,3.05,0,1.2],[-1,2.55,.1,.92],[1.05,2.6,0,.95],[.1,2.5,.9,.85],[-.4,3.5,-.4,.8],[.55,3.4,.45,.7]].forEach(([x,y,z,r],i)=>leafy(g,x,y,z,r,cs[i%3]))},.35));
G.PLUM=G.bake(g=>{add(g,orb(1,26),'#FFFFFF');add(g,cyl(.05,.08,.3,8),'#6B4A2B',0,1.08);add(g,orb(.3,12),'#5FAE2E',.3,1.18,0,m=>m.scale.set(1.1,.16,.6))},0);
// 熟度顏色：0 青 → 1 黃 → 2 過熟
const RIPE=['#8FCB2E','#B8D43A','#F2C53D','#F0A03A','#8A5230','#4B3024'].map(C);G.ripeC=k=>{const q=clamp(k,0,.9999)*5,i=q|0;return C(0).copy(RIPE[i]).lerp(RIPE[i+1],q-i)};
G.plum=(c='#8FCB2E',r=1)=>{const m=shade(new T.Mesh(G.PLUM,new T.MeshPhysicalMaterial({vertexColors:true,color:c,roughness:.38,sheen:.8,sheenColor:C('#FFF6CC'),sheenRoughness:.4,envMapIntensity:0.56})));m.scale.setScalar(r);return m};
G.SALT=G.bake(g=>{add(g,cyl(.4,.52,.85,14),'#FFFFFF',0,.43);add(g,cyl(.2,.4,.22,14),'#E3EDF2',0,.95);add(g,cyl(.24,.24,.07,14),'#D0406F',0,.9);add(g,box(.55,.32,.06),'#3E8FC0',0,.45,.48)},.1);
const CH=G.bake(g=>{add(g,G.rbox(2.6,1.2,1.7,.1),'#8E3E28',0,.6);for(const x of[-.85,.85])add(g,G.rbox(.32,1.26,1.8,.05),'#F0C05A',x,.61);add(g,G.rbox(2.7,.18,1.82,.05),'#F0C05A',0,1.14)},.35),LD=G.bake(g=>{add(g,new T.CylinderGeometry(.85,.85,2.6,26,1,false,0,Math.PI),'#A84B30',0,0,.85,m=>m.rotation.z=Math.PI/2);for(const x of[-.85,.85])add(g,new T.CylinderGeometry(.9,.9,.32,26,1,false,0,Math.PI),'#F0C05A',x,0,.85,m=>m.rotation.z=Math.PI/2);add(g,G.rbox(.52,.58,.18,.08),'#FFE2A0',0,.02,1.75)},0);
G.chest=()=>{const g=new T.Group(),l=new T.Group();g.add(shade(new T.Mesh(CH,VC)));l.add(shade(new T.Mesh(LD,VC)));l.position.set(0,1.2,-.85);g.add(l);g.u={lid:l};return g};

/* 會滾的東西 */
const ax=V();G.ball=(sc,x,z,r,o={})=>{const m=G.plum(o.c||'#8FCB2E',r);m.position.set(x,o.y??r,z);sc.add(m);return{m,r,v:V(),vy:0,...o}};
G.roll=(list,dt,bound)=>{for(const b of list){if(b.off)continue;const p=b.m.position;b.vy-=26*dt;p.y+=b.vy*dt;if(p.y<b.r){p.y=b.r;b.vy=b.vy<-3?-b.vy*.45:0}const dx=p.x-P.x,dz=p.z-P.z,d=Math.hypot(dx,dz)||.01,hit=b.r+.72;
  if(d<hit&&P.y<b.r*1.5&&p.y-b.r<1.5){const nx=dx/d,nz=dz/d,s=Math.max(3.2,vel.x*nx+vel.z*nz)*(b.push||1.35);p.x=P.x+nx*hit;p.z=P.z+nz*hit;if(b.v.x*nx+b.v.z*nz<s*.6)G.sfx.thud();b.v.x=nx*s+vel.x*.2;b.v.z=nz*s+vel.z*.2}
  for(const c of list)if(c!==b&&!c.off){const q=c.m.position,ex=p.x-q.x,ez=p.z-q.z,e=Math.hypot(ex,ez)||.01,o=b.r+c.r-e;if(o>0){p.x+=ex/e*o*.5;p.z+=ez/e*o*.5;q.x-=ex/e*o*.5;q.z-=ez/e*o*.5}}
  bound(b,p);const f=Math.exp(-1.5*dt);b.v.x*=f;b.v.z*=f;p.x+=b.v.x*dt;p.z+=b.v.z*dt;const s=Math.hypot(b.v.x,b.v.z);if(s>.05){ax.set(b.v.z/s,0,-b.v.x/s);b.m.rotateOnWorldAxis(ax,s*dt/b.r)}}};

/* ---------- 換場景與鏡頭 ---------- */
const cam=G.cam=new T.PerspectiveCamera(48,1,.6,260),cp=V(0,6,22),cl=V(0,2,0),want=V(),wl=V();let ox=0,oy=0,snap=true;G.W=G.HH=1;G.sx=G.sy=0;G.focus=null;G.mode='title';
G.enter=l=>{G.L=l;G.mobs=[];l.scene.add(hero,hero.u.sh,pg);G.clear();G.gunReset();snap=true;for(const q of PS)q.l=0};G.snap=()=>snap=true;
G.camera=dt=>{const L=G.L,m=G.mode,wide=G.sx>0,W=G.W,Hh=G.HH,rW=G.rW||W,rH=G.rH||Hh,uw=(rW-Math.max(0,G.sx-(G.xr||0)))/rW,uh=(rH-G.sy-(m==='title'?0:W>Hh?26:70))/rH,tan=Math.tan(cam.fov*Math.PI/360);let w=L.W,h=L.H,dir=L.dir;
  if(m==='title'){wl.set(P.x,P.y+1.7,P.z);w=5.6;h=6.2;const t=G.time.value;dir=V(G.calm?0:Math.sin(t*.35)*.35,.14,1).normalize()}else if(G.focus){const f=G.focus;wl.set(f[0],1.5,f[1]-(f[2]||0));w=6.6;h=5.4;dir=V(0,L.arena?.5:.24,1).normalize()}
  else if(L.cam)L.cam(wl,P,vel);else if(L.arena)wl.set(L.look.x+(P.x-L.look.x)*L.follow,L.look.y,L.look.z+(P.z-L.look.z)*L.follow);else wl.set(P.x+vel.x*.12,P.y*.55+1.2,P.z-1.6+vel.z*.1);
  const d=Math.max(h/(2*tan*uh),w/(2*tan*rW/rH*uw))*Hh/rH;want.copy(wl).addScaledVector(dir,d);const k=snap?1:1-Math.exp(-dt*(G.focus||m==='title'?4:6.5));snap=false;cp.lerp(want,k);cl.lerp(wl,k);const tx=Math.max(G.sx,G.xr||0)/2,ty=(G.xb||0)/2+(m==='title'?0:G.sy?(G.sy-60)/2:L.arena?(W>Hh?-Hh*.03:Hh*(L.off??.05)):-20);ox+=(tx-ox)*k;oy+=(ty-oy)*k;cam.position.copy(cp);cam.lookAt(cl);H.shake*=Math.exp(-6*dt);if(H.shake>.01){cam.position.x+=rnd(-1,1)*H.shake*.6;cam.position.y+=rnd(-1,1)*H.shake*.6}
  cam.setViewOffset(W,Hh,ox,oy,W,Hh);const s=L.scene.sun,sd=L.scene.sd;s.target.position.set(P.x,0,P.z-3);s.position.set(P.x+sd.x*32,sd.y*32,P.z-3+sd.z*32)};
G.tick=dt=>{G.time.value+=dt;if(H.stop>0){H.stop-=dt;G.fx(dt);G.camera(dt);return}G.anims(dt);G.heroStep(dt);G.L.upd(dt);G.stepMobs(dt);G.stepGun(dt);G.fx(dt);G.camera(dt);G.after&&G.after(dt)};
})();
