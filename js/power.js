/* 好玩的部分：招式三選一、傷害數字、連擊和梅花狂熱、金梅子、梅幣、完美閃避、開場演出 */
(()=>{
const{T,V,$,add,bake,orb,cyl,box,rbox,rnd,clamp,lerp,ease,shuf,P,vel,H,sfx,shade,VC,anim,wait,hard}=G;
const el=(id,cls='')=>{const e=document.createElement('div');e.id=id;e.className=cls;e.hidden=true;$('#app').insertBefore(e,$('#wipe'));return e};

/* ---------- 把 3D 造型拍成小圖示 ---------- */
let is=null,ic=null,irt=null;const icons={};
G.icon=(key,geo,mt=VC)=>{if(icons[key])return icons[key];const N=168;try{if(!is){is=new T.Scene();is.environment=G.envOf('noon');const d=new T.DirectionalLight('#FFF6E0',3);d.position.set(2,4,5);is.add(d,new T.HemisphereLight('#fff','#C9A0B8',.9));ic=new T.PerspectiveCamera(30,1,.1,50);irt=new T.WebGLRenderTarget(N,N,{samples:4})}
  const m=new T.Mesh(geo,mt);geo.computeBoundingSphere();const b=geo.boundingSphere,r=b.radius;m.position.copy(b.center).negate();const g=new T.Group();g.add(m);g.rotation.set(.28,-.42,0);is.add(g);ic.position.set(0,0,r*3.75);ic.lookAt(0,0,0);
  const R=G.R,cc=new T.Color(),ca=R.getClearAlpha();R.getClearColor(cc);R.setRenderTarget(irt);R.setClearColor(0,0);R.clear();R.render(is,ic);const px=new Uint8Array(N*N*4);R.readRenderTargetPixels(irt,0,0,N,N,px);R.setRenderTarget(null);R.setClearColor(cc,ca);is.remove(g);
  const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N);for(let y=0;y<N;y++)for(let i=0;i<N;i++){const s=((N-1-y)*N+i)*4,d=(y*N+i)*4,a=px[s+3]/255;for(let k=0;k<3;k++)im.data[d+k]=255*Math.pow(clamp(px[s+k]/255/(a||1),0,1),1/2.1);im.data[d+3]=px[s+3]}x.putImageData(im,0,0);return icons[key]=c.toDataURL()}catch(e){console.warn(e);return icons[key]='img/logo.webp'}};

/* ---------- 招式：每關選三次，兩級封頂 ---------- */
const M={
  bounce:bake(g=>{for(const[x,y,r]of[[-.55,-.3,.3],[.05,.35,.36],[.62,-.2,.44]])add(g,orb(r,16),'#C98A3E',x,y,0,m=>m.scale.z=.8);for(let i=0;i<9;i++)add(g,orb(.055,8),'#FFE08A',-.75+i*.19,-.62+Math.abs(Math.sin(i*.75))*.35,.3)},0),
  twin:bake(g=>{for(const s of[-1,1]){add(g,orb(.46,18),s<0?'#5B4B7A':'#FFFFFF',s*.5,0,0,m=>m.scale.y=.9);add(g,new T.TorusGeometry(.48,.06,8,26),'#F0C05A',s*.5,0,0,m=>m.rotation.x=Math.PI/2);for(const k of[-1,1])add(g,orb(.09,10),s<0?'#8FE3FF':'#3A1A35',s*.5+k*.16,.1,.4)}},0),
  crit:bake(g=>{add(g,G.petal(.85,.2),'#FF7FAE');add(g,orb(.24,14),'#FFD36B',0,0,.14);add(g,new T.TorusGeometry(1.02,.06,8,40),'#FFE08A')},0),
  ice:bake(g=>{add(g,rbox(1.1,1.1,1.1,.16),'#BFEBFA',0,0,0);add(g,orb(.4,16),'#8FCB2E',0,-.05,.42);for(const s of[-1,1])add(g,new T.OctahedronGeometry(.2,0),'#FFFFFF',s*.62,.62,.3)},0),
  slow:bake(g=>{for(let i=0;i<5;i++){const a=i*1.257;add(g,new T.ConeGeometry(.3,1,10),i%2?'#FFB02E':'#FF6A1E',Math.cos(a)*.35,0,Math.sin(a)*.35)}add(g,new T.ConeGeometry(.3,1.1,10),'#FFF0B0',0,.05,.2);add(g,new T.TorusGeometry(.8,.09,8,34),'#4A4550',0,-.5,0,m=>m.rotation.x=Math.PI/2)},0)};
const item=id=>()=>G.item(id).geometry;
// n＝名字，d＝效果，f＝跟哪個商品有關（只寫有依據的特色），c＝卡片顏色
const PW=G.PW={
  seed:{n:'無籽快射',d:['射得更快','射速再加倍'],f:'無籽Q梅，籽先去好了',c:'#F0709A',g:item('qmei')},
  shiso:{n:'紫蘇護身',d:['紫蘇葉繞著你打敵人','葉子變多、轉更快'],f:'無籽Q梅，多了紫蘇香',c:'#9A5BC0',g:item('shiso')},
  tea:{n:'綠茶疾風',d:['跑更快，衝刺更多次','再快一點'],f:'綠茶無籽Q梅，綠茶香',c:'#5FA53A',g:item('tea')},
  grill:{n:'燒梅爆裂',d:['打中就爆開，範圍攻擊','爆炸範圍更大'],f:'燒烤梅，台日一起研發',c:'#E4602E',g:item('grill')},
  soup:{n:'酸梅湯元氣',d:['多一顆心，再補滿','再多一顆心，補滿'],f:'酸梅湯，熟成 500 天',c:'#B0402E',g:item('soup')},
  bag:{n:'花漾吸吸袋',d:['吸道具，梅幣加倍','梅幣三倍'],f:'花漾袋，送禮提了就走',c:'#2F78C8',g:item('bag')},
  bounce:{n:'彈跳梅籽',d:['打中後彈到下一個','可以彈兩次'],c:'#B9812E',g:()=>M.bounce},
  twin:{n:'夥伴加速',d:['小夥伴出手快一倍','再快一倍'],c:'#5B5B9A',g:()=>M.twin},
  crit:{n:'梅花暴擊',d:['常常打出兩倍傷害','暴擊機率更高'],c:'#D9408A',g:()=>M.crit},
  ice:{n:'冰鎮梅子',d:['打中會讓敵人變慢','慢更久'],c:'#2D93CC',g:()=>M.ice},
  slow:{n:'小火慢烤',d:['梅子熟得慢一點','再慢一點'],c:'#E4602E',g:()=>M.slow},
  guard:{n:'Q梅護盾',d:['幫你擋一次失誤','再擋一次'],f:'無籽Q梅，籽先去好了',c:'#F0709A',g:item('qmei')}};
G.pw={};const recalc=()=>{const w=G.pw,f=G.fever>0;G.rateK=[1,.68,.5][w.seed||0]*(f?.75:1);G.spK=(1+.17*(w.tea||0))*(f?1.18:1);G.dashK=[1,.55,.4][w.tea||0];G.critK=[.08,.3,.5][w.crit||0];G.palK=[1,.5,.25][w.twin||0]};
const pool=()=>{const L=G.L;let a=L.tap?['slow','guard','soup','ice','bag']:['seed','shiso','tea','grill','soup','bag','bounce','twin','crit','ice'];if(L.tap)a=a.filter(k=>k!=='ice'||!G.pw.ice);if(H.max>=8)a=a.filter(k=>k!=='soup');if(!L.sup&&!L.boss)a=a.filter(k=>k!=='bag'||L.tap);return a.filter(k=>(G.pw[k]||0)<2)};
const pick=el('pick'),pks=el('pks');let stage=0,busy=false;
const take=k=>{const w=G.pw,p=PW[k];w[k]=(w[k]||0)+1;if(k==='soup'){H.max++;H.hp=H.max}if(k==='guard')G.gun.shield=1;recalc();orbits();pks.hidden=false;pks.innerHTML=Object.keys(w).map(q=>`<i style="--c:${PW[q].c}"><img src="${G.icon(q,PW[q].g())}" alt="${PW[q].n}">${w[q]>1?'<b>2</b>':''}</i>`).join('');G.hud();sfx.yay();G.ring(P.x,P.y,P.z,p.c,5);G.spark(P.x,P.y+1,P.z,{n:44,c:[p.c,'#fff','#FFE08A'],sp:8,g:1,l:1,s:1.4});G.flashK=.14;G.kick(.25)};
G.choose=()=>{const c=shuf(pool()).slice(0,3);if(!c.length)return;busy=true;G.pause(true);G.relax&&G.relax();const all=Object.keys(PW);sfx.tone([392,523,659],.07,'triangle',.12);
  pick.innerHTML=`<h2>選一招梅子神功<small>遊戲暫停中，慢慢選</small></h2><div class="pcs">${c.map((k,i)=>{const p=PW[k],l=G.pw[k]||0;return`<button class="pc roll" data-k="${k}" style="--c:${p.c};--i:${i}"><span class="pi"><img src="${G.icon(k,p.g())}" alt=""></span><b>${p.n}${l?' 2':''}</b><span class="pd">${p.d[l]}</span>${p.f?`<small>${p.f}</small>`:''}</button>`}).join('')}</div>`;pick.hidden=false;
  // 轉盤：圖示先快速換，一張一張停下來
  const bs=[...pick.querySelectorAll('.pc')];let ok=false;bs.forEach((b,i)=>{const im=b.querySelector('img'),fin=im.src;let n=0;const t=setInterval(()=>{if(n++>4+i*3){clearInterval(t);im.src=fin;b.classList.remove('roll');sfx.tone(523+i*131,0,'triangle',.12);if(i===bs.length-1)ok=true}else{const q=all[Math.random()*all.length|0];im.src=G.icon(q,PW[q].g());sfx.tick()}},70)});
  const go=b=>{if(!ok||!busy)return;ok=false;b.classList.add('got');bs.forEach(q=>q!==b&&q.classList.add('out'));take(b.dataset.k);const L=G.L;setTimeout(()=>{pick.hidden=true;/* 魔王關連選兩次：直接接下一張 */const t=L.picks||[0,.34,.68];if(!L.over&&stage<t.length&&L.count()/L.total>=t[stage]){stage++;busy=false;G.pause(false);return G.choose()}G.bang('準備','','',650);setTimeout(()=>{if(G.L!==L)return;H.inv=Math.max(H.inv,.8);G.pause(false);busy=false},700)},420)};bs.forEach(b=>b.onclick=()=>go(b));G.pickKey=n=>bs[n]&&go(bs[n])};
G.choosing=()=>busy;
// 暫停：遊戲、光效、配樂一起停
G.pause=on=>{G.hold=on;$('#app').classList.toggle('paused',on);G.duck&&G.duck(on)};
addEventListener('keydown',e=>{if(busy&&/^[123]$/.test(e.key)){e.stopImmediatePropagation();G.pickKey(+e.key-1)}},true);

/* 紫蘇葉繞著轉 */
const LEAF=bake(g=>{add(g,orb(.4,14),'#8E4FA8',0,0,0,m=>m.scale.set(.75,.14,1.25));add(g,box(.05,.1,.95),'#D9A8EE',0,.03,0);for(const s of[-1,1])for(const z of[-.2,.1])add(g,box(.3,.07,.04),'#C58ADF',s*.14,.04,z,m=>m.rotation.y=s*.6)},0),LM=new T.MeshStandardMaterial({vertexColors:true,emissive:'#9A4FD0',emissiveIntensity:.55,roughness:.5});
const og=new T.Group();let oa=0;const orbits=()=>{og.clear();const n=[0,3,5][G.pw.shiso||0];for(let i=0;i<n;i++){const m=new T.Mesh(LEAF,LM);m.cd=0;og.add(m)}};
const stepOrb=dt=>{const n=og.children.length;if(!n)return;const L=G.L;og.visible=!L.still;if(L.still)return;oa+=dt*(3+n*.35);const ts=L.over?[]:G.targets();og.children.forEach((m,i)=>{const a=oa+i/n*6.283;m.position.set(P.x+Math.cos(a)*2.15,P.y+.95+Math.sin(oa*2+i)*.12,P.z+Math.sin(a)*2.15);m.rotation.set(0,-a,.5);m.cd-=dt;if(Math.random()<dt*7)G.spark(m.position.x,m.position.y,m.position.z,{n:1,c:['#C58ADF','#F0D0FF'],sp:.4,g:0,l:.35});if(m.cd<=0)for(const t of ts){const p=t.p;if(Math.hypot(p.x-m.position.x,p.z-m.position.z)<t.r+.35&&Math.abs(p.y+(t.oy||0)-m.position.y)<t.r+.9){m.cd=.4;t.hit(1,'seed',{v:V(Math.cos(a)*14,0,Math.sin(a)*14)});num(p.x,p.y+(t.oy||0)+.5,p.z,1);G.spark(m.position.x,m.position.y,m.position.z,{n:7,c:['#C58ADF','#fff'],sp:4,l:.4});break}}})};

/* ---------- 傷害數字 ---------- */
const nums=[...Array(18)].map(()=>{const e=document.createElement('b');e.className='num';$('#pops').append(e);return e});let ni=0;const pv=V();
const num=(x,y,z,d,cr)=>{pv.set(x+rnd(-.35,.35),y+rnd(0,.4),z).project(G.cam);if(pv.z>1)return;const e=nums[ni=(ni+1)%18];e.textContent=cr?`暴擊 ${d*rnd(92,118)|0}`:d*rnd(82,118)|0;e.style.left=(pv.x+1)/2*G.W+'px';e.style.top=(1-pv.y)/2*G.HH+'px';e.className='num';void e.offsetWidth;e.className='num on'+(cr?' cr':'')};
G.onHit=(t,p,d,cr,s,ts)=>{if(G.L.arena&&s.k!=='water')num(p.x,p.y+.5,p.z,d,cr);if(cr){G.freeze(.025);G.kick(.12);G.spark(p.x,p.y,p.z,{n:12,c:['#FFE08A','#FF7FAE','#fff'],sp:7,l:.5,s:1.3})}combo.t=Math.max(combo.t,1.6);const w=G.pw;if(!G.L.arena)return;
  if(w.ice)for(const e of G.mobs)if(e.m.position===t.p)e.slow=1.6*w.ice+.6;
  if(w.grill&&!s.ex){const r=1.7+w.grill*.7;G.ring(p.x,p.y-.4,p.z,'#FF8A2E',r);G.spark(p.x,p.y,p.z,{n:10,c:['#FF7A2E','#FFD36B'],sp:6,l:.35,s:1.4});for(const q of ts)if(q.p!==t.p&&!q.off&&Math.hypot(q.p.x-p.x,q.p.z-p.z)<r+q.r&&Math.abs(q.p.y-p.y)<3)q.hit(w.grill*.6,s.k==='water'?'water':'seed',{v:V(q.p.x-p.x,0,q.p.z-p.z).normalize().multiplyScalar(12)})}
  if(w.bounce&&(s.bn||0)<w.bounce){let b=null,bd=7.5;for(const q of ts){if(q.p===t.p||q.off)continue;const l=q.p.distanceTo(p);if(l<bd&&l>.4){bd=l;b=q}}if(b)G.shotAt(p,b,s.k,s.d,(s.bn||0)+1)}};

/* ---------- 連擊與梅花狂熱 ---------- */
const cb=el('combo'),fv=el('fev');const combo=G.combo={n:0,t:0,best:0};G.fever=0;let ls=0,lastL=null,shown=-1;const FN=()=>hard(10,12,14);
const RANK=[[4,'不錯喔'],[8,'好厲害'],[12,'太強了'],[20,'梅子神手']];
const bang=el('bang');let bt;G.bang=(big,small='',k='',ms=1500)=>{bang.className=k;bang.innerHTML=`<div>${small?`<small>${small}</small>`:''}<b>${big}</b></div>`;bang.hidden=false;clearTimeout(bt);bt=setTimeout(()=>bang.hidden=true,ms)};
const drawC=()=>{cb.hidden=combo.n<3&&G.fever<=0;if(cb.hidden)return;const r=[...RANK].reverse().find(q=>combo.n>=q[0]);if(shown!==combo.n){shown=combo.n;cb.innerHTML=`<b>${combo.n}</b><span>連擊<small>${G.fever>0?'分數兩倍':r?r[1]:'　'}</small></span><i></i>`;cb.classList.remove('hit');void cb.offsetWidth;cb.classList.add('hit')}cb.lastChild.style.transform=`scaleX(${G.fever>0?G.fever/7:clamp(combo.n/FN(),0,1)})`;cb.style.opacity=G.fever>0||combo.t>.9?1:.35+combo.t*.7};
const startF=()=>{G.fever=7;recalc();fv.hidden=false;G.bang('梅花狂熱','分數兩倍，火力全開','fever',1300);sfx.yay();sfx.boom();G.flashK=.22;G.kick(.4);G.buzz([30,30,60]);for(let i=0;i<3;i++)wait(i*.15,()=>G.ring(P.x,P.y+.2,P.z,['#FF8FC0','#FFE08A','#fff'][i],8));G.spark(P.x,P.y+1,P.z,{n:70,c:['#FF8FC0','#FFE08A','#fff'],sp:12,g:1,l:1.1,s:1.5});coinsFrom(P.x,P.y+1.5,P.z,4)};
const stopF=()=>{G.fever=0;combo.n=0;fv.hidden=true;recalc()};
const stepC=dt=>{const L=G.L;if(!L.arena||L.bonus){cb.hidden=true;return}if(!L.over){const ds=L.score-ls;if(ds>0){combo.n++;combo.t=L.tap?7:hard(4.2,3.4,2.9);combo.best=Math.max(combo.best,combo.n);if(G.fever>0)L.score+=ds;else if(combo.n>=FN())startF();if(combo.n%5===0&&G.fever<=0)coinsFrom(P.x,P.y+2,P.z,1)}ls=L.score;combo.t-=dt;if(G.fever>0){G.fever-=dt;if(Math.random()<dt*26)G.spark(P.x+rnd(-.6,.6),P.y+rnd(.2,1.8),P.z+rnd(-.6,.6),{n:1,c:['#FF8FC0','#FFE08A','#8FE3FF','#C9A6FF'],sp:.8,g:-2,l:.8,s:1.4});if(G.fever<=0)stopF()}else if(combo.t<0&&combo.n)combo.n=0}else if(G.fever>0)stopF();drawC()};
const hurt0=G.hurt;G.hurt=(x,z,w)=>{if(G.fever>0&&H.inv<=0&&H.dash<=0&&!G.L.over&&G.L.arena){/* 狂熱中擋一次，直接結束狂熱 */stopF();H.inv=1.3;sfx.good();G.knock(x,z,6,5);G.toast('狂熱幫你擋了一下！',1300);return true}const r=hurt0(x,z,w);if(r&&!busy)combo.n=0;return r};

/* ---------- 梅幣 ---------- */
const COIN=bake(g=>{add(g,cyl(.3,.3,.1,22),'#F6B93B',0,0,0,m=>m.rotation.x=Math.PI/2);add(g,new T.TorusGeometry(.29,.045,8,24),'#FFE08A');for(const z of[-.06,.06])add(g,G.petal(.17,.03),'#D0406F',0,0,z)},0);G.COIN=COIN;
const NC=44,cm=new T.InstancedMesh(COIN,new T.MeshStandardMaterial({vertexColors:true,emissive:'#C77A10',emissiveIntensity:.45,metalness:.25,roughness:.3}),NC),cs=[...Array(NC)].map(()=>({on:0,p:V(),v:V(),t:0,y:0})),cM=new T.Matrix4(),cQ=new T.Quaternion(),cE=new T.Euler(),c1=V(1,1,1);cm.frustumCulled=false;let sfT=0,cN=0;
const coinsFrom=G.coins=(x,y,z,n)=>{const k=[1,2,3][G.pw.bag||0];for(let i=0;i<Math.min(n*k,30);i++){const c=cs.find(q=>!q.on);if(!c){G.S.coin++;continue}c.on=1;c.t=0;c.p.set(x,y,z);c.y=Math.max(P.y,0)+.35;const a=rnd(0,6.28),r=rnd(1.5,4);c.v.set(Math.cos(a)*r,rnd(5,8.5),Math.sin(a)*r);c.d=.45+i*.035}};
const stepCoin=dt=>{sfT-=dt;for(let i=0;i<NC;i++){const c=cs[i];if(c.on){c.t+=dt;if(c.t<c.d){c.v.y-=22*dt;c.p.addScaledVector(c.v,dt);if(c.p.y<c.y&&c.v.y<0){c.p.y=c.y;c.v.y*=-.5}}else{const s=Math.min(1,(c.t-c.d)*3.2);c.p.lerp(pv.set(P.x,P.y+1,P.z),1-Math.exp(-dt*(3+s*16)));if(c.p.distanceTo(pv)<.7||c.t>3){c.on=0;G.S.coin++;if(sfT<0){sfx.coin(cN++);sfT=.05}G.spark(pv.x,pv.y,pv.z,{n:3,c:['#FFE08A','#fff'],sp:2.5,l:.35});coinHud()}}cE.set(0,G.time.value*6+i,0);cM.compose(c.p,cQ.setFromEuler(cE),c1)}else cM.makeScale(0,0,0);cm.setMatrixAt(i,cM)}cm.instanceMatrix.needsUpdate=true};
const coinHud=G.coinHud=()=>{for(const e of document.querySelectorAll('.cn')){e.textContent=G.S.coin;const b=e.parentNode;b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump')}};

/* ---------- 金梅子：會飛的寶物，射牠掉梅幣 ---------- */
const gw=G.group(()=>{}),GP=shade(new T.Mesh(G.PLUM,new T.MeshStandardMaterial({vertexColors:true,color:'#FFC83A',emissive:'#E08A10',emissiveIntensity:.55,metalness:.4,roughness:.25})));GP.scale.setScalar(.7);gw.add(GP,G.glow('#FFE08A',4.4,.75));const gwg=new T.CircleGeometry(.62,14).scale(1,.62,1).translate(.6,0,0),gwm=new T.MeshBasicMaterial({color:'#FFFDF0',side:T.DoubleSide,transparent:true,opacity:.92}),wn=[0,1].map(i=>{const q=new T.Group();q.add(new T.Mesh(gwg,gwm));q.position.set(i?-.45:.45,.35,-.2);gw.add(q);return q});
let gd=null,gT=9;const gpos=()=>gw.position;
const goldGo=()=>{gd={t:0,hp:hard(6,9,12),a:rnd(0,6.28)};gw.visible=true;gw.scale.setScalar(1);G.toast('金梅子來了！快射牠',1700);sfx.tone([784,988,1175,1568],.07,'sine',.14)};
const goldEnd=()=>{gd=null;gw.visible=false;gT=hard(26,24,22)};
G.goldT=a=>{if(gd&&gw.visible)a.push({p:gw.position,oy:0,r:.95,pen:-3,far:15,hit(d){if(!gd)return;gd.hp-=d;gd.q=1;const p=gw.position;coinsFrom(p.x,p.y,p.z,1);sfx.coin(gd.hp|0);if(gd.hp<=0){coinsFrom(p.x,p.y,p.z,hard(12,10,10));G.burst(p.x,p.y,p.z,40,9);G.firework(p.x,p.y+.5,p.z,1.1);G.ring(p.x,p.y,p.z,'#FFE08A',6);G.L.score+=300;G.pop('抓到金梅子！',p.x,p.y+1,p.z);sfx.yay();G.kick(.4);G.freeze(.06);goldEnd()}}})};
const stepGold=dt=>{const L=G.L;if(!L.arena||!L.gun||L.bonus||L.still||L.over){if(gd)goldEnd();gw.visible=false;return}if(!gd){gT-=dt;if(gT<0)goldGo();return}gd.t+=dt;gd.q=(gd.q||0)*Math.exp(-9*dt);const a=gd.a+gd.t*1.15,cx=L.cam?0:L.look.x,cz=L.cam?P.z-5:L.look.z-.6,R=L.cam?2.6:4.4,o=gd.t<.8?(1-gd.t/.8)*9:gd.t>9?(gd.t-9)*9:0;gw.position.set(cx+Math.cos(a)*R,(L.cam?P.y:0)+2.1+Math.sin(gd.t*3.4)*.5+o,cz+Math.sin(a)*R*.62);gw.scale.setScalar(1+gd.q*.35);GP.rotation.y+=dt*4;wn.forEach((q,i)=>q.rotation.y=(i?Math.PI:0)+(i?-1:1)*Math.sin(gd.t*26)*.8);if(Math.random()<dt*24)G.spark(gw.position.x,gw.position.y,gw.position.z,{n:1,c:['#FFE08A','#fff'],sp:.7,g:2,l:.7,s:1.2});if(gd.t>10.2){goldEnd();G.toast('金梅子飛走了，下次再抓',1200)}};

/* ---------- 完美閃避：快被打到的瞬間衝刺，時間變慢 ---------- */
let slow=0;const dash0=G.doDash;G.doDash=()=>{const d0=H.dash;dash0();const L=G.L;if(H.dash<=0||d0>0||!L.arena||L.over)return;let near=false;for(const f of G.foeN())if(!f.dead&&f.m.position.distanceTo(P)<3)near=true;for(const e of G.mobs)if(!e.dead&&e.born<=0&&e.ai!=='still'&&e.m.position.distanceTo(P)<2.1*e.s+.5)near=true;for(const w of L.waves||[])if(Math.abs(Math.hypot(P.x-w.x,P.z-w.z)-w.r)<1.3)near=true;if(near&&slow<=0){slow=.55;L.score+=50;H.inv=Math.max(H.inv,.5);H.dcd=.15;G.pop('完美閃避！',P.x,P.y+2.4,P.z);sfx.tone([1175,1568],.05,'sine',.12,.4);G.flashK=.1;G.ring(P.x,P.y,P.z,'#8FE3FF',4)}};

/* ---------- 開場演出 ---------- */
let intro=0,idur=1,boss=false;const NM=['第一關','第二關','第三關','第四關','第五關'];
G.introOn=()=>intro>0;
const startI=()=>{const L=G.L,i=CFG.SPOTS.findIndex(s=>G.LV[s.id]&&s.id===G.curId);boss=!!L.boss;idur=intro=boss?2.7:1.65;if(boss){G.bang('黴菌大王','小心，魔王來了','boss',2600);sfx.boom();setTimeout(()=>sfx.boom(),500);G.buzz([80,60,80])}else if(i>=0){G.bang(CFG.SPOTS[i].name,NM[i],'lv',1600);sfx.tone([392,523,784],.1,'triangle',.13)}else intro=0};
const cam0=G.camera;G.camera=dt=>{cam0(dt);if(intro>0&&!G.calm){const k=1-intro/idur,e=k<.5?4*k*k*k:1-(-2*k+2)**3/2,c=G.cam,L=G.L;if(boss){const a=Math.min(1,Math.max(0,(k-.62)/.38)),q=a*a*(3-2*a),t=pv.set(0,2.2,-3),x=V(Math.sin(k*2.2-1)*4.5,2.4,4.6);c.position.lerpVectors(x,c.position.clone(),q);t.lerp(V(L.look.x,L.look.y,L.look.z),q);c.lookAt(t)}else{const f=1-e,p=c.position,o=V(P.x,P.y+1,P.z),v=p.clone().sub(o);const len=v.length();v.applyAxisAngle(V(0,1,0),f*.7);v.y*=1-f*.35;v.setLength(len);p.copy(o).add(v);c.lookAt(V(P.x,P.y+1.2,P.z).lerp(V(L.look.x,L.look.y,L.look.z),e*.6))}}};

/* ---------- 每一格都跑 ---------- */
const enter1=G.enter;G.enter=l=>{enter1(l);l.scene.add(cm,og,gw);gw.visible=false;gd=null;gT=hard(13,12,11);G.pw={};stage=0;busy=false;G.pause(false);pick.hidden=true;combo.n=combo.t=combo.best=0;ls=0;shown=-1;slow=0;intro=0;G.fever=0;fv.hidden=cb.hidden=pks.hidden=true;pks.innerHTML='';bang.hidden=true;for(const c of cs)c.on=0;recalc();orbits();lastL=l;if(l.arena&&!l.bonus)l.wantI=1};
const tick0=G.tick;G.tick=dt=>{const L=G.L;if(L.wantI&&G.mode==='walk'){L.wantI=0;startI()}
  if(intro>0){intro-=dt;const x=G.in.x,z=G.in.z;G.in.x=G.in.z=0;G.time.value+=dt;G.anims(dt);G.heroStep(dt);G.fx(dt);G.camera(dt);G.in.x=x;G.in.z=z;G.after&&G.after(dt);return}
  if(slow>0){slow-=dt;dt*=.32}tick0(dt);if(H.stop>0){stepCoin(dt);return}stepOrb(dt);stepCoin(dt);stepGold(dt);stepC(dt);
  if(L.arena&&!L.bonus&&!L.over&&!L.still&&!busy&&G.mode==='walk'&&!H.air){const t=L.picks||[0,.34,.68];if(stage<t.length&&L.t>.25&&L.count()/L.total>=t[stage]){stage++;G.choose()}}};
const kill1=G.killMob;G.killMob=(e,by)=>{if(e.dead)return;const p=e.m.position.clone();kill1(e,by);if(by&&by!=='ult'&&G.L.arena)coinsFrom(p.x,p.y+.8,p.z,1)};
G.skipIntro=()=>{if(intro>.35)intro=.35};
})();
