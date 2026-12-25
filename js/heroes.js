// O'yindagi 5 qahramon: tayyor 3D modellar (CC0, mint.gg), riders papkasida. Snoubord harakatiga shu yerda bog'lanadi
const HERO=[
  {id:'samuray',n:'Samuray',c:'#b3221c',b:['#1c1a1f','#b3221c'],scarf:'#e8b33a',say:'Qilichi uyda, taxtasi oyog‘ida'},
  {id:'qiz',n:'Neon qiz',c:'#0f9a94',b:['#5a3fa0','#38d6cc'],scarf:'#7a4fd0',hat:'oy',say:'O‘yinni chala tashlab, toqqa chiqdi'},
  {id:'robot',n:'Po‘lat robot',c:'#53708a',b:['#ff8a2b','#39434d'],scarf:'#ff6a2b',hat:'sich',say:'Zanglamaydi, faqat tezlashadi'},
  {id:'android',n:'Android',c:'#2f6fd6',b:['#f2f5fa','#2f6fd6'],scarf:'#2f6fd6',hat:'ayiq',say:'Sovuqni sezmaydi'},
  {id:'askar',n:'Askar',c:'#4d6b2c',b:['#4d6b2c','#e8d9a0'],scarf:'#d8492f',say:'Buyruq bitta: pastga!'},
];
// O'zimiz yasagan 11 qahramon (heroes.bin). Hozir o'yinda chiqmaydi, qaytarish uchun saqlangan
const HERO_OLD=[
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
let HD=null,RD=null; // shapkalar va chavandozlar
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';i.onload=()=>ok(i);i.onerror=no;i.src=u});
async function loadHeroes(){ if(RD)return; const get=(u,k)=>fetch('riders/'+u).then(r=>{if(!r.ok)throw Error(u);return r[k]()}); const [ix,hx,hb]=await Promise.all([get('index.json','json'),get('hats.json','json'),get('hats.bin','arrayBuffer')]); const R={ix}; await Promise.all(HERO.map(async o=>{const [b,d,n]=await Promise.all([get(o.id+'.bin','arrayBuffer'),loadImg('riders/'+o.id+'.webp'),loadImg('riders/'+o.id+'n.webp')]);R[o.id]={b,d,n}})); HD={ix:hx,bin:hb,geo:{}}; RD=R }
function buildHeroes(){
const {T,V,col,MAT,merge,shape,ball,plain}=M3, LIN=Float32Array.from({length:256},(_,i)=>{const c=i/255;return c<.04045?c/12.92:((c+.055)/1.055)**2.4});
const part=(id,p)=>{ const key=id+p; if(HD.geo[key])return HD.geo[key]; const e=HD.ix[id].p[p]; if(!e)return null; const [o,a,b,d,n,m]=e,B=HD.bin,g=new T.BufferGeometry(),q=new Int16Array(B,o,n*3),c=new Uint8Array(B,b,n*3),P=new Float32Array(n*3),C=new Float32Array(n*3); for(let i=0;i<n*3;i++){P[i]=q[i]/20000;C[i]=LIN[c[i]]} g.setAttribute('position',new T.BufferAttribute(P,3)); g.setAttribute('normal',new T.BufferAttribute(new Int8Array(B,a,n*3),3,true)); g.setAttribute('color',new T.BufferAttribute(C,3)); g.setIndex(new T.BufferAttribute(new Uint16Array(B,d,m),1)); return HD.geo[key]=g };
const mesh=(g,m)=>{const k=new T.Mesh(g,MAT[m]);k.castShadow=true;return k};
const HR=.13,HY=.12;
const NN=9,RS=7;
function strand(H,[x,y,z,len,r0,r1],c,on,parent){ const g=new T.BufferGeometry(),P=new Float32Array(NN*RS*3),N=new Float32Array(NN*RS*3),C=new Float32Array(NN*RS*3),I=[],k=col(c); for(let i=0;i<NN;i++)for(let j=0;j<RS;j++)k.clone().multiplyScalar(j%2?.8:1.02).toArray(C,(i*RS+j)*3); for(let i=0;i<NN-1;i++)for(let j=0;j<RS;j++){const a=i*RS+j,b=i*RS+(j+1)%RS;I.push(a,b,a+RS,b,b+RS,a+RS)}
  g.setAttribute('position',new T.BufferAttribute(P,3)); g.setAttribute('normal',new T.BufferAttribute(N,3)); g.setAttribute('color',new T.BufferAttribute(C,3)); g.setIndex(I); const m=new T.Mesh(g,H.sm); m.frustumCulled=false; m.castShadow=true; H.free.add(m);
  return {m,on,at:V(x,y,z),seg:len/(NN-1),r0,r1,p:Array.from({length:NN},()=>V()),q:Array.from({length:NN},()=>V()),cold:1,ph:x*30+z*50} }
const t1=V(),t2=V(),t3=V(),hc=V();
function flutter(H,s,dt,floor){ if(!H.str.length||dt<=0)return; const v=Math.max(0,s.v||0),t=H.t; hc.set(0,HY,0); H.head2.localToWorld(hc); hc.applyMatrix4(H.inv); dt=Math.min(dt,.034);
  for(const S of H.str){ const P=S.p,Q=S.q; t1.copy(S.at); S.on.localToWorld(t1); t1.applyMatrix4(H.inv); if(S.cold||P[0].distanceToSquared(t1)>9){S.cold=0;P.forEach((p,i)=>{p.copy(t1);p.z+=i*S.seg*.6;p.y-=i*S.seg*.8;Q[i].copy(p)})} const dx=t1.x-P[0].x,dy=t1.y-P[0].y,dz=t1.z-P[0].z; P[0].copy(t1); Q[0].copy(t1);
    for(let i=1;i<NN;i++){ const p=P[i],q=Q[i],k=i/NN; t2.copy(p).sub(q).multiplyScalar(.93); q.copy(p); const w=Math.sin(t*13+S.ph-i*1.1)*(1+v*.24)*k; p.add(t2); p.x+=(w-(s.vx||0)*1.1)*dt*dt*7; p.y+=(-11+Math.sin(t*17+S.ph*2-i*1.3)*v*.2*k-(s.vy||0)*.5)*dt*dt; p.z+=(2+v*1.45)*dt*dt; }
    for(let n=0;n<2;n++)for(let i=1;i<NN;i++){ const p=P[i]; t2.copy(p).sub(P[i-1]); const l=t2.length()||1; p.copy(P[i-1]).addScaledVector(t2,S.seg/l); t3.copy(p).sub(hc); const d=t3.length(); if(d<HR+S.r0*.5)p.copy(hc).addScaledVector(t3,(HR+S.r0*.5)/(d||1)); if(p.y<floor+.06)p.y=floor+.06 }
    for(let i=1;i<NN-1;i++){t2.copy(P[i-1]).add(P[i+1]).multiplyScalar(.5);P[i].lerp(t2,.34)}
    const A=S.m.geometry.attributes.position.array,B=S.m.geometry.attributes.normal.array; for(let i=0;i<NN;i++){ const a=P[Math.max(0,i-1)],b=P[Math.min(NN-1,i+1)]; t1.copy(b).sub(a).normalize(); t2.set(0,1,0); if(Math.abs(t1.y)>.9)t2.set(1,0,0); t2.cross(t1).normalize(); t3.copy(t1).cross(t2); const f=i/(NN-1),r=mix(S.r0,S.r1,f)*(i===NN-1?.35:1)*(1+.08*Math.sin(i*2.6));
      for(let j=0;j<RS;j++){const an=j/RS*2*PI,c=Math.cos(an),e=Math.sin(an),o=(i*RS+j)*3; B[o]=t2.x*c+t3.x*e;B[o+1]=t2.y*c+t3.y*e;B[o+2]=t2.z*c+t3.z*e; A[o]=P[i].x+B[o]*r;A[o+1]=P[i].y+B[o+1]*r;A[o+2]=P[i].z+B[o+2]*r} }
    S.m.geometry.attributes.position.needsUpdate=S.m.geometry.attributes.normal.needsUpdate=true } }

const deckOf=b=>shape(new T.BoxGeometry(.3,.028,1.62,8,1,56),v=>{const k=Math.abs(v.z)/.81,w=k>.8?Math.sqrt(Math.max(0,1-((k-.8)/.2)**2)):1;v.x*=w*(.9+.1*Math.min(1,k*1.3));v.y+=.045+(k>.76?((k-.76)/.24)**1.7*.14:0)},(k,x,y,z)=>{const s=z+x*1.2+.05*Math.sin(z*14);k.copy(col(Math.abs(s)<.17?b[1]:Math.abs(s)<.225?'#ffffff':Math.abs(z)>.6?b[1]:b[0]));if(y<.03)k.multiplyScalar(.6)});
// model: geometriya va material bir marta yasaladi, suyaklar har bir chavandozda alohida
const made={}; const make=id=>{ if(made[id])return made[id]; const e=RD.ix[id],R=RD[id],o=e.o,g=new T.BufferGeometry(),A=(k,C,q,n,norm)=>g.setAttribute(k,new T.BufferAttribute(new C(R.b,o[q][0],o[q][1]),n,norm)),P=new Float32Array(new Int16Array(R.b,o.p[0],o.p[1])).map(v=>v/15000); g.setAttribute('position',new T.BufferAttribute(P,3)); A('normal',Int8Array,'n',3,true);A('uv',Uint16Array,'u',2,true);A('skinIndex',Uint8Array,'j',4,false);A('skinWeight',Uint8Array,'w',4,true);A('0',Uint8Array,'w',4,true);g.deleteAttribute('0'); g.setIndex(new T.BufferAttribute(new Uint16Array(R.b,o.i[0],o.i[1]),1));
  const tx=(im,s)=>{const t=new T.Texture(im);t.flipY=false;t.anisotropy=4;if(s)t.encoding=T.sRGBEncoding;t.needsUpdate=true;return t}, shiny={robot:['#8a94a0',60],android:['#c8d4e8',110],samuray:['#4a3a34',34]}[id]||['#24262c',18]; const m=M3.rider(new T.MeshPhongMaterial({map:tx(R.d,1),normalMap:tx(R.n),specular:M3.col(shiny[0]),shininess:shiny[1],skinning:true}));
  const B=e.b,ix=Object.fromEntries(B.map((b,i)=>[b[0],i])),at=n=>V(...B[ix[n]][2]),len=(a,b)=>at(a).distanceTo(at(b)),S=1.78/e.h; return made[id]={g,m,B,ix,at,S,head:e.head,la:len('LeftUpperArm','LeftLowerArm')*S,lb:len('LeftLowerArm','LeftHand')*S,ta:len('LeftUpperLeg','LeftLowerLeg')*S,tb:len('LeftLowerLeg','LeftFoot')*S,foot:at('LeftFoot').y*S} };
const RY=new T.Quaternion().setFromAxisAngle(V(0,1,0),PI/2), DN=V(0,-1,0), q1=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),IDQ=new T.Quaternion(),w1=V(),w2=V(),w3=V(),mA=new T.Matrix4();
function hero(i){ const o=HERO[i],id=o.id,D=make(id),S=D.S,H={i,t:i*1.7,o,frame:new T.Group(),inv:new T.Matrix4(),root:new T.Group(),flip:new T.Group(),inner:new T.Group(),hips:new T.Group(),torso:new T.Group(),head:new T.Group(),free:new T.Group(),str:[]};
  H.frame.matrixAutoUpdate=false; H.frame.add(H.root,H.free); H.root.add(H.flip); H.flip.position.y=.9; H.flip.add(H.inner); H.inner.position.y=-.9; H.board=new T.Group(); H.board.add(mesh(deckOf(o.b),'gloss')); const st=[]; for(const s of [-1,1]){const z=s*.27,a=s*-.16;for(const x of [-.035,.075])st.push([new T.TorusGeometry(.066,.016,8,16,PI).scale(1,1.25,2.2),'#1b1e25',[x,.075,z],[0,PI/2+a,0]]);st.push([new T.BoxGeometry(.24,.02,.15),'#1b1e25',[.01,.068,z],[0,a,0]])} H.board.add(mesh(merge(st),'cloth')); H.inner.add(H.board);
  // hisob uchun yashirin bo'g'inlar; haqiqiy suyaklar shulardan oladi
  H.hips.add(H.torso); H.torso.position.y=.08; H.torso.add(H.head); H.inner.add(H.hips); const L=(a,b)=>({u:new T.Object3D(),l:new T.Object3D(),la:a,lb:b}); H.arms=[L(.27,.25),L(.27,.25)]; H.legs=[L(.41,.4),L(.41,.4)]; H.hand=[V(.2,.8,-.5),V(.15,.8,.5)];
  const bones=D.B.map(b=>{const n=new T.Bone();n.name=b[0];return n}); D.B.forEach((b,k)=>{const p=b[1]<0?[0,0,0]:D.B[b[1]][2];bones[k].position.set((b[2][0]-p[0]),(b[2][1]-p[1]),(b[2][2]-p[2]));if(b[1]>=0)bones[b[1]].add(bones[k])}); const sm=new T.SkinnedMesh(D.g,D.m); sm.frustumCulled=false; sm.castShadow=true; sm.receiveShadow=true; const inv=D.B.map(b=>new T.Matrix4().makeTranslation(-b[2][0],-b[2][1],-b[2][2])); sm.add(bones[0]); sm.bind(new T.Skeleton(bones,inv),new T.Matrix4()); sm.scale.setScalar(S); sm.quaternion.copy(RY); H.inner.add(sm); H.sk=sm; const Bn=n=>bones[D.ix[n]]; H.b={hips:Bn('Hips'),spine:Bn('Spine'),chest:Bn('Chest'),neck:Bn('Neck'),head:Bn('Head'),arm:['Left','Right'].map(s=>[Bn(s+'UpperArm'),Bn(s+'LowerArm'),Bn(s+'Hand')]),leg:['Left','Right'].map(s=>[Bn(s+'UpperLeg'),Bn(s+'LowerLeg'),Bn(s+'Foot')])}; H.D=D;
  const rest=(a,b)=>D.at(b).sub(D.at(a)).normalize().applyQuaternion(RY); H.rest={arm:['Left','Right'].map(s=>[rest(s+'UpperArm',s+'LowerArm'),rest(s+'LowerArm',s+'Hand')]),leg:['Left','Right'].map(s=>[rest(s+'UpperLeg',s+'LowerLeg'),rest(s+'LowerLeg',s+'Foot')])}; H.rl={arm:[0,1].map(()=>({u:new T.Object3D(),l:new T.Object3D(),la:D.la,lb:D.lb})),leg:[0,1].map(()=>({u:new T.Object3D(),l:new T.Object3D(),la:D.ta,lb:D.tb}))};
  // bosh ustidagi narsalar: chiroq, shapka. mo: bosh suyagi ichida, oldi +x
  const hb=D.at('Head'),[lo,hi]=D.head,top=hi[1]-hb.y,front=Math.min(hi[2],.13)-hb.z; H.top=new T.Group(); H.top.quaternion.setFromAxisAngle(V(0,1,0),-PI/2); H.b.head.add(H.top); H.head2=H.top; H.lamp=new T.Group(); const ly=top-.075; H.lamp.add(mesh(merge([[ball(.03,12,8),'#1b1e25',[front,ly,0],[0,0,0],[.8,.8,1.15]]]),'cloth')); H.bulb=new T.Mesh(merge([[new T.CylinderGeometry(.021,.021,.012,16),'#fff6d8',[front+.025,ly,0],[0,0,PI/2]]]),MAT.shine); H.lamp.add(H.bulb); H.top.add(H.lamp); H.deep=0;
  H.glow=new T.Sprite(new T.SpriteMaterial({map:M3.dotTex,color:'#fff0c4',transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending,fog:false})); H.glow.scale.setScalar(.7); H.glow.position.set(front+.06,ly,0); H.lamp.add(H.glow);
  H.hat=new T.Group(); if(o.hat){const h=mesh(part(o.hat,'hat'),'cloth'),w=Math.max(.11,(hi[0]-lo[0])/2+.012)/.215,c=(lo[2]+hi[2])/2-hb.z;H.hs=w;h.scale.setScalar(w);h.position.set(clamp(c,-.03,.03),top-.40*w,0);H.hat.add(h);H.deep=.02} H.top.add(H.hat);
  if(id==='askar')H.top.add(mesh(merge([[ball(.085,18,12),'#12161d',[front-.035,ly-.05,0],[0,0,0],[.62,.42,1.05]],[ball(.078,18,12),'#e8842a',[front-.022,ly-.05,0],[0,0,0],[.60,.34,.98]]]),'gloss')); // qor ko'zoynagi
  H.neck=new T.Group(); H.neck.position.set(0,id==='qiz'?-.045:-.01,0); H.b.neck.add(H.neck); H.neck.quaternion.copy(H.top.quaternion); const nr=.085; H.neck.add(mesh(merge([[new T.TorusGeometry(nr,.034,10,22).rotateX(PI/2),o.scarf,[.01,.02,0],[0,0,.12],[1.05,1.25,1.15]]]),'cloth')); H.sm=MAT.cloth; H.str=[[-.09,.02,.05,.85,.042,.04],[-.09,.0,-.04,.66,.042,.04]].map(q=>strand(H,q,o.scarf,H.neck));
  H.blob=new T.Mesh(new T.CircleGeometry(.6,18).rotateX(-PI/2),plain({color:'#33456e',transparent:true,opacity:.22,depthWrite:false})); H.blob.scale.z=1.5; H.frame.add(H.blob); H.rig=rig; return H }
// pose() hisoblagan holatni model suyaklariga o'tkazish
const setG=(b,Q,P)=>{ b.quaternion.copy(P).invert().multiply(Q) };
function rig(H,low,shoOld){ const D=H.D,S=D.S,b=H.b,ank=.07+D.foot*.93,T0=D.ta+D.tb,hy=ank+T0*mix(.955,.60,low); q1.copy(H.hips.quaternion).multiply(RY); b.hips.quaternion.copy(IDQ).copy(RY).invert().multiply(q1); const hipQ=b.hips.quaternion.clone(); // sm ichida: umumiy = RY * mahalliy
  b.hips.position.set(-.02/S,hy/S,(-.03-low*.07)/S); q2.copy(H.torso.quaternion); const tor=RY.clone().invert().multiply(q2).multiply(RY),half=IDQ.clone().slerp(tor,.55),rest=IDQ.clone().slerp(tor,.45); b.spine.quaternion.copy(half); b.chest.quaternion.copy(rest); const hd=RY.clone().invert().multiply(H.head.quaternion).multiply(RY); b.neck.quaternion.copy(IDQ).slerp(hd,.4); b.head.quaternion.copy(IDQ).slerp(hd,.6);
  H.sk.updateMatrix(); const M={}; const glob=(n,p)=>{n.updateMatrix();return M[n.name]=new T.Matrix4().multiplyMatrices(p,n.matrix)}; const root=H.sk.matrix,mh=glob(b.hips,root),ms=glob(b.spine,mh),mc=glob(b.chest,ms); const gq=m=>{m.decompose(w3,q3,mA_s);return q3.clone()},qh=gq(mh),qc=gq(mc);
  for(const j of [0,1]){ const g=j?1:-1; // oyoq
    w1.copy(b.leg[j][0].position).applyMatrix4(mh); w2.set(-.045,ank,g*.27); M3.ik(H.rl.leg[j],w1,w2,w3.set(1,.1,g*.35)); limb2(b.leg[j],H.rl.leg[j],H.rest.leg[j],qh); q2.setFromAxisAngle(V(0,1,0),g*-.16).multiply(RY); const gl=lastQ.clone(); setG(b.leg[j][2],q2,gl);
    // qo'l
    w1.copy(b.arm[j][0].position).applyMatrix4(mc); w2.subVectors(H.hand[j],shoOld[j]).multiplyScalar((D.la+D.lb)/.52).add(w1); M3.ik(H.rl.arm[j],w1,w2,w3.set(-.7,-.6,g*.25)); limb2(b.arm[j],H.rl.arm[j],H.rest.arm[j],qc); b.arm[j][2].quaternion.identity() } }
const mA_s=V(),lastQ=new T.Quaternion();
function limb2(bn,L,R,pq){ q1.setFromUnitVectors(R[0],DN); q2.copy(L.u.quaternion).multiply(q1).multiply(RY); setG(bn[0],q2,pq); const u=q2.clone(); q1.setFromUnitVectors(R[1],DN); q2.copy(L.l.quaternion).multiply(q1).multiply(RY); setG(bn[1],q2,u); lastQ.copy(q2) }
M3.hero=hero; M3.flutter=flutter; M3.hatOf=(i,k=1)=>{const g=new T.Group(),h=mesh(part(HERO[i].hat,'hat'),'cloth');h.position.y=-.33;g.add(h);return g};
}
