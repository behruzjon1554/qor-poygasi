// O'n bitta qahramon: haykallari heroes.bin faylida, soch-soqol va kiyim shu yerda jonlanadi
const HERO=[
  {id:'sich',n:'Sichqonvoy',c:'#e0672f',b:['#ffc526','#e0672f'],say:'Tishi pishloqda, ko‘zi pastda'},
  {id:'oy',n:'Oy bola',c:'#6a5ad0',b:['#d9d4ff','#5a4ccc'],say:'Oydan tushgan, tunda yarqiraydi'},
  {id:'rap',n:'Rapunzel',c:'#b3224a',b:['#ffd0dd','#b3224a'],say:'Sochi taxtasidan uzun'},
  {id:'asal',n:'Asalcha',c:'#d98a0c',b:['#ffc526','#3a2418'],say:'Qanoti bor, lekin taxtada uchadi'},
  {id:'afandi',n:'Afandi',c:'#1f7d5e',b:['#8a5a34','#e8b33a'],say:'Eshagi yo‘q, taxtasi bor'},
  {id:'alp',n:'Alpomish',c:'#a8241c',b:['#2b2f3d','#b3271e'],say:'Jar ustidan bir sakrab o‘tadi'},
  {id:'zumrad',n:'Zumrad',c:'#0f8a66',b:['#c42a63','#ffd45e'],say:'Qirq kokili shamolda'},
  {id:'qorbobo',n:'Qorbobo',c:'#2457bd',b:['#f4f7fd','#2457bd'],say:'Sovg‘alari yo‘lda sochilgan'},
  {id:'malika',n:'Qor malikasi',c:'#3f9fcb',b:['#c9f0ff','#58b6de'],say:'Orqasidan muz uchqunlari uchadi'},
  {id:'ayiq',n:'Ayiqpolvon',c:'#8a5a34',b:['#d8492f','#f3d9b0'],say:'Yiqilsa koptokdek dumalaydi'},
  {id:'temir',n:'Temirvoy',c:'#54788d',b:['#ff8a2b','#5c7f95'],say:'Batareyasi sovuqdan qo‘rqmaydi'},
];
let HD=null; // yuklangan haykallar
async function loadHeroes(){ if(HD)return; const [ix,bin]=await Promise.all([fetch('heroes.json').then(r=>r.json()),fetch('heroes.bin').then(r=>r.arrayBuffer())]); HD={ix,bin,geo:{}} }
function buildHeroes(){
const {T,V,col,MAT,merge,shape,ball,plain}=M3, LIN=Float32Array.from({length:256},(_,i)=>{const c=i/255;return c<.04045?c/12.92:((c+.055)/1.055)**2.4});
const part=(id,p)=>{ const key=id+p; if(HD.geo[key])return HD.geo[key]; const e=HD.ix[id].p[p]; if(!e)return null; const [o,a,b,d,n,m]=e,B=HD.bin,g=new T.BufferGeometry(),q=new Int16Array(B,o,n*3),c=new Uint8Array(B,b,n*3),P=new Float32Array(n*3),C=new Float32Array(n*3); for(let i=0;i<n*3;i++){P[i]=q[i]/20000;C[i]=LIN[c[i]]} g.setAttribute('position',new T.BufferAttribute(P,3)); g.setAttribute('normal',new T.BufferAttribute(new Int8Array(B,a,n*3),3,true)); g.setAttribute('color',new T.BufferAttribute(C,3)); g.setIndex(new T.BufferAttribute(new Uint16Array(B,d,m),1)); return HD.geo[key]=g };
const mesh=(g,m)=>{const k=new T.Mesh(g,MAT[m]);k.castShadow=true;return k};
const HR=.2,HY=.22;
const STR={
  rap:{c:'#e2a936',L:[[-.17,.16,0,1.9,.072,.030],[-.15,.14,.07,1.75,.050,.018],[-.15,.14,-.07,1.75,.050,.018]]}, zumrad:{c:'#1b1412',L:[-.15,-.095,-.032,.032,.095,.15].map(z=>[-.15+Math.abs(z)*.5,.12,z,.95,.022,.013])}, malika:{c:'#dcebf6',L:[[-.17,.14,0,1.0,.07,.02],[-.14,.13,.1,.9,.055,.016],[-.14,.13,-.1,.9,.055,.016]]},
  qorbobo:{c:'#f7faff',L:[[.135,-.05,0,.5,.062,.02],[.12,-.02,.06,.4,.048,.014],[.12,-.02,-.06,.4,.048,.014]]}, afandi:{c:'#efece6',L:[[.14,.0,0,.36,.034,.008],[.135,.015,.03,.28,.026,.008],[.135,.015,-.03,.28,.026,.008]]},
  alp:{c:'#e8b33a',body:1,L:[[-.17,-.02,.10,.8,.04,.045],[-.17,-.02,.03,.65,.04,.045]]}, sich:{c:'#d9a0a4',body:1,L:[[-.15,-.1,0,.9,.022,.010]]}, oy:{c:'#d9d4ff',body:1,L:[[-.1,.43,.05,.85,.045,.042],[-.1,.43,-.05,.66,.045,.042]]}, asal:{c:'#1f8f8a',body:1,L:[[-.12,.40,.05,.85,.045,.042],[-.12,.40,-.05,.66,.045,.042]]},
  ayiq:{c:'#ffd45e',body:1,L:[[-.13,.42,.06,.9,.05,.046],[-.13,.42,-.05,.7,.05,.046]]}, temir:{c:'#ff8a2b',body:1,L:[[-.12,.43,.05,.95,.05,.046],[-.12,.43,-.05,.75,.05,.046]]},
};
const NN=9,RS=7;
function strand(H,[x,y,z,len,r0,r1],c,on,parent){ const g=new T.BufferGeometry(),P=new Float32Array(NN*RS*3),N=new Float32Array(NN*RS*3),C=new Float32Array(NN*RS*3),I=[],k=col(c); for(let i=0;i<NN;i++)for(let j=0;j<RS;j++)k.clone().multiplyScalar(j%2?.8:1.02).toArray(C,(i*RS+j)*3); for(let i=0;i<NN-1;i++)for(let j=0;j<RS;j++){const a=i*RS+j,b=i*RS+(j+1)%RS;I.push(a,b,a+RS,b,b+RS,a+RS)}
  g.setAttribute('position',new T.BufferAttribute(P,3)); g.setAttribute('normal',new T.BufferAttribute(N,3)); g.setAttribute('color',new T.BufferAttribute(C,3)); g.setIndex(I); const m=new T.Mesh(g,H.sm); m.frustumCulled=false; m.castShadow=true; H.free.add(m);
  return {m,on,at:V(x,y,z),seg:len/(NN-1),r0,r1,p:Array.from({length:NN},()=>V()),q:Array.from({length:NN},()=>V()),cold:1,ph:x*30+z*50} }
const t1=V(),t2=V(),t3=V(),hc=V();
function flutter(H,s,dt,floor){ if(!H.str.length||dt<=0)return; const v=Math.max(0,s.v||0),t=H.t; hc.set(0,HY,0); H.head.localToWorld(hc); hc.applyMatrix4(H.inv); dt=Math.min(dt,.034);
  for(const S of H.str){ const P=S.p,Q=S.q; t1.copy(S.at); S.on.localToWorld(t1); t1.applyMatrix4(H.inv); if(S.cold||P[0].distanceToSquared(t1)>9){S.cold=0;P.forEach((p,i)=>{p.copy(t1);p.z+=i*S.seg*.6;p.y-=i*S.seg*.8;Q[i].copy(p)})} const dx=t1.x-P[0].x,dy=t1.y-P[0].y,dz=t1.z-P[0].z; P[0].copy(t1); Q[0].copy(t1);
    for(let i=1;i<NN;i++){ const p=P[i],q=Q[i],k=i/NN; t2.copy(p).sub(q).multiplyScalar(.93); q.copy(p); const w=Math.sin(t*13+S.ph-i*1.1)*(1+v*.24)*k; p.add(t2); p.x+=(w-(s.vx||0)*1.1)*dt*dt*7; p.y+=(-11+Math.sin(t*17+S.ph*2-i*1.3)*v*.2*k-(s.vy||0)*.5)*dt*dt; p.z+=(2+v*1.45)*dt*dt; }
    for(let n=0;n<2;n++)for(let i=1;i<NN;i++){ const p=P[i]; t2.copy(p).sub(P[i-1]); const l=t2.length()||1; p.copy(P[i-1]).addScaledVector(t2,S.seg/l); t3.copy(p).sub(hc); const d=t3.length(); if(d<HR+S.r0*.5)p.copy(hc).addScaledVector(t3,(HR+S.r0*.5)/(d||1)); if(p.y<floor+.06)p.y=floor+.06 }
    for(let i=1;i<NN-1;i++){t2.copy(P[i-1]).add(P[i+1]).multiplyScalar(.5);P[i].lerp(t2,.34)}
    const A=S.m.geometry.attributes.position.array,B=S.m.geometry.attributes.normal.array; for(let i=0;i<NN;i++){ const a=P[Math.max(0,i-1)],b=P[Math.min(NN-1,i+1)]; t1.copy(b).sub(a).normalize(); t2.set(0,1,0); if(Math.abs(t1.y)>.9)t2.set(1,0,0); t2.cross(t1).normalize(); t3.copy(t1).cross(t2); const f=i/(NN-1),r=mix(S.r0,S.r1,f)*(i===NN-1?.35:1)*(1+.08*Math.sin(i*2.6));
      for(let j=0;j<RS;j++){const an=j/RS*2*PI,c=Math.cos(an),e=Math.sin(an),o=(i*RS+j)*3; B[o]=t2.x*c+t3.x*e;B[o+1]=t2.y*c+t3.y*e;B[o+2]=t2.z*c+t3.z*e; A[o]=P[i].x+B[o]*r;A[o+1]=P[i].y+B[o+1]*r;A[o+2]=P[i].z+B[o+2]*r} }
    S.m.geometry.attributes.position.needsUpdate=S.m.geometry.attributes.normal.needsUpdate=true } }

const eyeCache={}; const eyes=id=>{ if(eyeCache[id])return eyeCache[id]; const [x,y,z,r,c]=HD.ix[id].eyes,p=[]; for(const s of [-1,1])for(const [f,cl,dx,dy,dz] of [[1,'#ffffff',0,0,0],[.72,c,.60,0,-.03],[.42,'#0b0d12',.80,0,-.05],[.14,'#ffffff',1.09,.24,.10]])p.push([ball(r*f,20,14),cl,[x+dx*r,y+dy*r,s*z+dz*r*(dz===.10?1:s)],[0,0,0],[dx?.62:1,1,1]]); return eyeCache[id]=merge(p) };
const deckOf=b=>shape(new T.BoxGeometry(.3,.028,1.62,8,1,56),v=>{const k=Math.abs(v.z)/.81,w=k>.8?Math.sqrt(Math.max(0,1-((k-.8)/.2)**2)):1;v.x*=w*(.9+.1*Math.min(1,k*1.3));v.y+=.045+(k>.76?((k-.76)/.24)**1.7*.14:0)},(k,x,y,z)=>{const s=z+x*1.2+.05*Math.sin(z*14);k.copy(col(Math.abs(s)<.17?b[1]:Math.abs(s)<.225?'#ffffff':Math.abs(z)>.6?b[1]:b[0]));if(y<.03)k.multiplyScalar(.6)});
function hero(i){ const o=HERO[i],id=o.id,H={i,t:i*1.7,o,frame:new T.Group(),inv:new T.Matrix4(),root:new T.Group(),flip:new T.Group(),inner:new T.Group(),hips:new T.Group(),torso:new T.Group(),head:new T.Group(),free:new T.Group(),str:[]},robot=id==='temir',k=robot?'gloss':'cloth';
  H.frame.matrixAutoUpdate=false; H.frame.add(H.root,H.free); H.root.add(H.flip); H.flip.position.y=.9; H.flip.add(H.inner); H.inner.position.y=-.9;
  H.board=new T.Group(); H.board.add(mesh(deckOf(o.b),'gloss')); for(const s of [-1,1]){const b=mesh(part(id,'boot'),k);b.position.set(0,-.005,s*.27);b.rotation.y=s*-.16;H.board.add(b)} H.inner.add(H.board);
  H.hips.add(mesh(part(id,'hips'),k)); H.torso.position.y=.08; H.hips.add(H.torso); H.inner.add(H.hips); H.torso.add(mesh(part(id,'torso'),k));
  H.head.position.y=.45; H.torso.add(H.head); H.head.add(mesh(part(id,'head'),robot?'gloss':'skin')); if(HD.ix[id].eyes){const e=mesh(eyes(id),'gloss');e.castShadow=false;H.head.add(e)} if(part(id,'glow')){const e=mesh(part(id,'glow'),'shine');e.castShadow=false;H.head.add(e)}
  if(part(id,'ears')){H.ears=new T.Group();H.ears.position.set(-.02,.34,0);H.ears.add(mesh(part(id,'ears'),'skin'));H.head.add(H.ears)}
  H.hat=new T.Group(); H.hat.add(mesh(part(id,'hat'),robot||id==='malika'?'gloss':'cloth')); H.head.add(H.hat);
  // boshdagi tasmali chiroq: bosh kiyim uchsa ham qoladi
  H.deep={sich:.06,oy:.06,rap:.06,ayiq:.06,asal:.045,afandi:.05,alp:.055,qorbobo:.06,temir:.035,zumrad:.02,malika:.0}[id]; const y=.325; H.head.add(mesh(merge([[new T.TorusGeometry(robot?.19:.168,.010,8,30).rotateX(PI/2),'#1b1e25',[0,y,0],[0,0,-.05]]]),'cloth')); H.lamp=new T.Group(); H.lamp.add(mesh(merge([[ball(.035,12,8),'#1b1e25',[.175,y-.005,0],[0,0,0],[.8,.8,1.15]]]),'cloth')); const lit=new T.Mesh(merge([[new T.CylinderGeometry(.024,.024,.012,16),'#fff6d8',[.203,y-.005,0],[0,0,PI/2]]]),MAT.shine); H.lamp.add(lit); H.bulb=lit; H.head.add(H.lamp);
  H.glow=new T.Sprite(new T.SpriteMaterial({map:M3.dotTex,color:'#fff0c4',transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending,fog:false})); H.glow.scale.setScalar(.8); H.glow.position.set(.24,y,0); H.lamp.add(H.glow);
  const limbs=(u,l,la,lb,s)=>{const q={u:mesh(part(id,u),k),l:mesh(part(id,l),k),la,lb};if(s>0){q.u.scale.z=-1;q.l.scale.z=-1}return q}; H.arms=[limbs('au','al',.27,.25,1),limbs('au','al',.27,.25,-1)]; H.legs=[limbs('lu','ll',.41,.4,-1),limbs('lu','ll',.41,.4,1)]; for(const l of [...H.arms,...H.legs])H.inner.add(l.u,l.l); H.hand=[V(.2,.8,-.5),V(.15,.8,.5)];
  H.sm=MAT.cloth; const S=STR[id]; if(S)H.str=S.L.map(q=>strand(H,q,S.c,S.body?H.torso:H.head));
  if(id==='oy'){H.halo=new T.Sprite(new T.SpriteMaterial({map:M3.dotTex,color:'#ffe9a0',transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));H.halo.scale.setScalar(2.2);H.halo.position.y=HY;H.head.add(H.halo)}
  H.blob=new T.Mesh(new T.CircleGeometry(.6,18).rotateX(-PI/2),plain({color:'#33456e',transparent:true,opacity:.22,depthWrite:false})); H.blob.scale.z=1.5; H.frame.add(H.blob);
  return H }
M3.hero=hero; M3.flutter=flutter; M3.hatOf=i=>mesh(part(HERO[i].id,'hat'),HERO[i].id==='temir'||HERO[i].id==='malika'?'gloss':'cloth');
}
