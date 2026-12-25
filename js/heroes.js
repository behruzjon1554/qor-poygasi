// O'nta qahramon. Hammasi o'zimizniki: bosh, kiyim, uchadigan bosh kiyim, hilpiraydigan soch-soqol
const HERO=[
  {id:'sich',n:'Sichqonvoy',c:'#e0672f',j:'#e0672f',a:'#ffd45e',p:'#3f5b8c',g:'#f4f1ea',skin:'#a9a3a6',b:['#ffc526','#e0672f'],say:'Tishi pishloqda, ko‘zi pastda'},
  {id:'oy',n:'Oy bola',c:'#7a6be0',j:'#6a5cd6',a:'#d9d4ff',p:'#2f2b66',g:'#d9d4ff',skin:'#f3e6b8',b:['#d9d4ff','#6a5cd6'],say:'Oydan tushgan, tunda yarqiraydi'},
  {id:'rap',n:'Rapunzel',c:'#a04bb0',j:'#a04bb0',a:'#f3c7e6',p:'#5c3570',g:'#f3c7e6',skin:'#f2c3a0',b:['#f3c7e6','#a04bb0'],say:'Sochi taxtasidan uzun'},
  {id:'afandi',n:'Afandi',c:'#2c8a6b',j:'#2c8a6b',a:'#e8b33a',p:'#6b4a2f',g:'#6b4a2f',skin:'#d9a27a',b:['#8a5a34','#e8b33a'],say:'Eshagi yo‘q, taxtasi bor'},
  {id:'alp',n:'Alpomish',c:'#b3271e',j:'#b3271e',a:'#e8b33a',p:'#2b2f3d',g:'#4a2c1c',skin:'#cf9468',b:['#2b2f3d','#b3271e'],say:'Jar ustidan bir sakrab o‘tadi'},
  {id:'zumrad',n:'Zumrad',c:'#0f9a72',j:'#0f9a72',a:'#ffd45e',p:'#c42a63',g:'#ffd45e',skin:'#edbb95',b:['#c42a63','#ffd45e'],say:'Qirq kokili shamolda'},
  {id:'qorbobo',n:'Qorbobo',c:'#2f62c9',j:'#2f62c9',a:'#f4f7fd',p:'#23478f',g:'#f4f7fd',skin:'#f0b79a',b:['#f4f7fd','#2f62c9'],say:'Sovg‘alari yo‘lda sochilgan'},
  {id:'malika',n:'Qor malikasi',c:'#58b6de',j:'#8fd6f0',a:'#f2fbff',p:'#4b8fbd',g:'#f2fbff',skin:'#f6ddd6',b:['#c9f0ff','#58b6de'],say:'Orqasidan muz uchqunlari uchadi'},
  {id:'ayiq',n:'Ayiqpolvon',c:'#8a5a34',j:'#d8492f',a:'#f3d9b0',p:'#8a5a34',g:'#6f4526',skin:'#8a5a34',b:['#d8492f','#f3d9b0'],say:'Yiqilsa koptokdek dumalaydi'},
  {id:'temir',n:'Temirvoy',c:'#5c7f95',j:'#9fb4c2',a:'#ff8a2b',p:'#5c7f95',g:'#ff8a2b',skin:'#b9cad5',b:['#ff8a2b','#5c7f95'],say:'Batareyasi sovuqdan qo‘rqmaydi'},
];
function buildHeroes(){
const {T,V,col,MAT,plain,merge,shape,lathe,box,cyl,ball,limb,tint,noise}=M3;
const cap=(r,h,k=1.02,from=PI*.5)=>shape(new T.SphereGeometry(r,26,14,0,2*PI,0,from),v=>{v.y*=k;v.y+=h},()=>{});
const paint=(g,f)=>shape(g,()=>{},f), one=c=>{const q=col(c);return k=>k.copy(q)};
const rbox=(w,h,d,r)=>{const g=new T.BoxGeometry(w,h,d,6,6,6);return shape(g,v=>{const x=clamp(v.x,-w/2+r,w/2-r),y=clamp(v.y,-h/2+r,h/2-r),z=clamp(v.z,-d/2+r,d/2-r),a=v.x-x,b=v.y-y,c=v.z-z,l=Math.hypot(a,b,c)||1;v.set(x+a/l*r,y+b/l*r,z+c/l*r)},k=>k.set('#fff'))};
const mesh=(p,m='cloth')=>{const k=new T.Mesh(merge(p),typeof m==='string'?MAT[m]:m);k.castShadow=true;return k};
const HR=.205,HY=.21; // bosh radiusi va markazi (bo'yindan)
const eyes=(iris,o={})=>{const p=[];for(const s of [-1,1]){const z=s*(o.z||.078),y=HY+(o.y||.028),x=(o.x||.158),r=o.r||.056;p.push([ball(r,16,12),o.white||'#ffffff',[x,y,z],[0,s*-.38,0],[.55,1.22,.92]],[ball(r*.62,14,10),iris,[x+.0215,y-.002,z*.93],[0,s*-.3,0],[.42,1.1,.95]],[ball(r*.36,12,8),'#0d0f14',[x+.036,y-.002,z*.9],[0,0,0],[.4,1.1,1]],[ball(r*.15,8,6),'#ffffff',[x+.045,y+.018,z*.9-.008],[0,0,0],[.5,1,1]])}return p};
const brow=(c,t=.2,h=.105,w=.05,r=.013)=>[-1,1].map(s=>[new T.CylinderGeometry(r,r*.7,w*2,8).rotateX(PI/2),c,[.172,HY+h,s*.08],[s*t,s*-.4,0]]);
const mouth=(o=1)=>[[shape(new T.SphereGeometry(.052*o,16,10,0,2*PI,PI*.45,PI*.55),v=>{v.x*=.32;v.y*=.95;v.z*=1.15},k=>k.set('#7a1c22').convertSRGBToLinear()),0,[.176,HY-.078,0],[0,0,-.32]],[ball(.03*o,10,8),'#e8636b',[.178,HY-.112,0],[0,0,0],[.35,.6,1]],[box(.012,.016,.075*o),'#ffffff',[.192,HY-.082,0],[0,0,-.3]]];
const cheeks=c=>[-1,1].map(s=>[ball(.036,10,8),c,[.150,HY-.045,s*.118],[0,s*-.7,0],[.3,.75,1]]);
const headBall=(c,o={})=>[shape(new T.SphereGeometry(HR,30,22),v=>{const y=v.y/HR;v.z*=(y<-.1?1-(-.1-y)*.22:1)*(o.z||.98);v.x*=y<0?1-.05*-y:1;v.y=v.y*(o.y||1.02)+HY},one(c)),0];
const ears=c=>[-1,1].map(s=>[ball(.045,10,8),c,[-.005,HY-.005,s*.2],[0,0,0],[.7,1.15,.5]]), nose=(c,r=.028,y=-.025,x=.2)=>[ball(r,12,9),c,[x,HY+y,0]];
const hair=(c,o={})=>[shape(new T.SphereGeometry(HR*1.07,28,18),v=>{const f=v.x/HR;v.y+=HY+.012;if(f>.15&&v.y<HY+.13+f*.02){v.x=HR*.12;v.z*=.96}if(v.y<HY-.12)v.multiplyScalar(.96);if(o.short&&v.y<HY+.01)v.x=Math.min(v.x,-.06)},(k,x,y,z)=>k.copy(col(c)).multiplyScalar(.82+.28*Math.sin(z*70+y*18)*.5+.1)),0];
// bosh kiyimlar
const knit=(c,d,pom)=>[[shape(cap(HR*1.13,HY+.075,.96,PI*.5),v=>{const a=Math.atan2(v.z,v.x);const q=1+.018*Math.cos(a*26);v.x*=q;v.z*=q},(k,x,y,z)=>k.copy(col(y>HY+.16&&y<HY+.2?d:c))),0],[new T.TorusGeometry(HR*1.10,.032,10,30).rotateX(PI/2),d,[0,HY+.092,0],[0,0,-.07],[1,1.35,1]],[shape(new T.IcosahedronGeometry(.062,2),v=>v.multiplyScalar(1+noise(v.x*60,v.y*60,v.z*60)*.22),one(pom||d)),0,[-.01,HY+.30,0]]];
const HATS={
  sich:()=>knit('#d8492f','#ffd45e'), oy:()=>[...knit('#4d3fb8','#d9d4ff','#fff3b8')], rap:()=>knit('#d95fa8','#fff0fa'), ayiq:()=>knit('#2f7fa8','#f3d9b0'),
  afandi:()=>{const p=[];for(let i=0;i<5;i++)p.push([new T.TorusGeometry(.185-i*.014,.052,10,28).rotateX(PI/2),i%2?'#f7f3e6':'#e9e2cc',[-.005,HY+.115+i*.038,0],[.13*Math.sin(i*2.4),i,.13*Math.cos(i*2.4)]]);p.push([ball(.15,16,10),'#2c8a6b',[0,HY+.235,0],[0,0,0],[1,.72,1]]);return p},
  alp:()=>[[lathe([[.225,.0],[.245,.03],[.24,.10],[.2,.13]],26),'#4a3020',[0,HY+.07,0]],[cyl(.13,.2,.17,20),'#b3271e',[0,HY+.25,0]],[ball(.13,16,8),'#b3271e',[0,HY+.33,0],[0,0,0],[1,.4,1]],[box(.02,.09,.06),'#e8b33a',[.2,HY+.22,0],[0,0,.3]]],
  zumrad:()=>[[shape(new T.CylinderGeometry(.155,.178,.12,4,3),v=>{const m=Math.max(Math.abs(v.x),Math.abs(v.z));v.y+=.06-m*.12},(k,x,y,z)=>k.copy(col(Math.sin(x*46)*Math.sin(z*46)*Math.cos(y*40)>.12?'#f7f3e6':Math.abs(Math.sin(y*46))>.93?'#ffd45e':'#0b3a2e'))),0,[-.02,HY+.225,0],[0,PI/4,.06]]],
  qorbobo:()=>[[new T.TorusGeometry(HR*1.06,.052,12,28).rotateX(PI/2),'#f7faff',[0,HY+.085,0]],[shape(new T.ConeGeometry(.2,.44,20,8),v=>{const k=(v.y+.22)/.44;v.x-=k*k*.16;v.y-=k*k*.09},one('#2f62c9')),0,[0,HY+.31,0]],[ball(.055,12,9),'#f7faff',[-.17,HY+.45,0]]],
  malika:()=>{const p=[[new T.TorusGeometry(.17,.014,8,28).rotateX(PI/2),'#e8fbff',[0,HY+.15,0]]];for(let i=0;i<9;i++){const a=i/9*2*PI,h=.10+(Math.cos(a)>.6?.12:Math.cos(a)>.1?.05:0);p.push([new T.ConeGeometry(.026,h,5),i%2?'#8fe0ff':'#dff7ff',[Math.cos(a)*.17,HY+.155+h/2,Math.sin(a)*.17],[Math.sin(a)*.18,0,-Math.cos(a)*.18]])}return p},
  temir:()=>[[lathe([[.215,0],[.215,.03],[.18,.10],[.09,.145],[.001,.15]],26),'#ff8a2b',[0,HY+.13,0]],[cyl(.009,.012,.17,8),'#39434d',[0,HY+.35,0]],[ball(.032,12,9),'#ff3b30',[0,HY+.45,0]]],
};
// boshlar
const HEADS={
  sich:()=>[headBall('#a9a3a6'),[ball(.105,18,14),'#e6d9d2',[.155,HY-.055,0],[0,0,0],[1.15,.78,1]],nose('#e2647c',.032,-.02,.27),...eyes('#3a2a22',{x:.142,y:.055}),[box(.012,.05,.05),'#ffffff',[.245,HY-.125,0]],...[-1,1].flatMap(s=>[-.12,.06,.24].map(a=>[cyl(.0028,.0018,.19,5),'#40383a',[.2,HY-.045,s*.13],[s*(PI/2+a),0,.2]]))],
  oy:()=>[headBall('#f3e6b8'),...eyes('#5a48c8',{r:.06}),...mouth(.95),...cheeks('#f0b98c'),nose('#ecd690',.02),...ears('#f3e6b8'),[ball(.03,8,6),'#e2cf90',[-.13,HY+.12,.09],[0,0,0],[.5,1,1]],...brow('#c9b26a',-.1,.11,.034,.009)],
  rap:()=>[headBall('#f2c3a0',{z:.95}),hair('#f0c04a'),...eyes('#2f8f5a',{r:.06}),...mouth(.8),...cheeks('#ee9c8c'),nose('#eab08c',.018),...brow('#b9862a',-.12,.108,.036,.008)],
  afandi:()=>[headBall('#d9a27a'),...ears('#d09468'),...eyes('#4a3020',{r:.05}),nose('#d08d66',.046,-.03,.2),...mouth(.8),...cheeks('#d98468'),...brow('#e9e6e0',-.28,.105,.05,.018),...[-1,1].map(s=>[new T.CylinderGeometry(.02,.004,.13,8),'#efece6',[.19,HY-.058,s*.06],[s*(PI/2+.35),0,.1]])],
  alp:()=>[headBall('#cf9468'),hair('#1d1512',{short:1}),...ears('#c58658'),...eyes('#33211a',{r:.047}),nose('#c5865a',.034,-.03,.2),...mouth(.9),...brow('#1d1512',.22,.092,.055,.019),...[-1,1].map(s=>[new T.CylinderGeometry(.018,.003,.12,8),'#1d1512',[.195,HY-.058,s*.055],[s*(PI/2+.5),0,.1]])],
  zumrad:()=>[headBall('#edbb95',{z:.95}),hair('#17110f'),...eyes('#4a2a1a',{r:.06}),...mouth(.78),...cheeks('#e8907c'),nose('#e3a981',.018),...brow('#17110f',-.06,.1,.05,.009),[ball(.02,8,6),'#ffd45e',[0,HY-.07,.2]],[ball(.02,8,6),'#ffd45e',[0,HY-.07,-.2]]],
  qorbobo:()=>[headBall('#f0b79a'),hair('#f4f6fb',{short:1}),...eyes('#2f62c9',{r:.048}),nose('#e8897a',.045,-.022,.205),...cheeks('#ea8f82'),...brow('#f7faff',-.2,.1,.055,.024),...[-1,1].map(s=>[ball(.052,12,8),'#f7faff',[.178,HY-.075,s*.055],[s*.4,0,0],[.6,.6,1.35]]),[ball(.026,8,6),'#a23b3b',[.17,HY-.112,0],[0,0,0],[.6,.6,1.3]]],
  malika:()=>[headBall('#f6ddd6',{z:.94}),hair('#e9f4fb'),...eyes('#39a6dc',{r:.06}),[box(.012,.012,.06),'#c4586e',[.188,HY-.095,0]],[ball(.022,8,6),'#d0687c',[.18,HY-.1,0],[0,0,0],[.5,.7,1.4]],...cheeks('#eab6c4'),nose('#eccabf',.017),...brow('#b8d3e4',.05,.106,.045,.008)],
  ayiq:()=>[headBall('#8a5a34'),[ball(.1,18,14),'#e3c193',[.148,HY-.06,0],[0,0,0],[1,.82,1.1]],nose('#241712',.036,-.022,.25),...eyes('#2a1a10',{x:.146,y:.05,r:.043}),...mouth(.7).map(q=>[q[0],q[1],[q[2][0]+.045,q[2][1]-.028,q[2][2]],q[3],q[4]]),...[-1,1].flatMap(s=>[[ball(.07,14,10),'#7a4d2b',[-.03,HY+.165,s*.15],[0,0,0],[.6,1,1]],[ball(.045,12,8),'#e3c193',[.005,HY+.165,s*.15],[0,0,0],[.5,1,1]]])],
  temir:()=>[[rbox(.36,.34,.37,.075),'#b9cad5',[0,HY,0]],[rbox(.05,.17,.3,.022),'#14202b',[.172,HY+.03,0]],...[-1,1].flatMap(s=>[[cyl(.05,.05,.05,18),'#7d95a4',[0,HY,s*.2],[PI/2,0,0]]]),[box(.02,.045,.2),'#5c7f95',[.182,HY-.115,0]],...[-2,-1,0,1,2].map(i=>[box(.024,.045,.008),'#dfe9ef',[.183,HY-.115,i*.038]])],
};
// soch-soqol: tolalar boshga (yoki tanaga) bog'langan joydan shamolda hilpiraydi
const STR={
  rap:{c:'#efbd42',L:[[-.15,.24,0,1.75,.085,.028],[-.12,.2,.11,1.5,.066,.02],[-.12,.2,-.11,1.5,.066,.02]]}, zumrad:{c:'#17110f',L:[-.17,-.105,-.035,.035,.105,.17].map(z=>[-.13+Math.abs(z)*.5,.13,z,.92,.024,.013])}, malika:{c:'#e4f1fa',L:[[-.16,.2,0,.95,.08,.02],[-.13,.17,.1,.85,.06,.016],[-.13,.17,-.1,.85,.06,.016]]},
  qorbobo:{c:'#f7faff',L:[[.12,.085,0,.62,.085,.02],[.1,.09,.075,.5,.06,.016],[.1,.09,-.075,.5,.06,.016]]}, afandi:{c:'#efece6',L:[[.13,.07,0,.42,.052,.008],[.12,.075,.04,.3,.034,.008],[.12,.075,-.04,.3,.034,.008]]},
  alp:{c:'#e8b33a',body:1,L:[[-.12,.02,.12,.8,.045,.05],[-.12,.02,.05,.65,.045,.05]]}, sich:{c:'#d9a0a4',body:1,L:[[-.13,-.1,0,.8,.024,.012]]}, oy:{c:'#d9d4ff',body:1,L:[[-.1,.43,.05,.8,.05,.045],[-.1,.43,-.05,.62,.05,.045]]},
  ayiq:{c:'#ffd45e',body:1,L:[[-.12,.43,.05,.85,.055,.05],[-.12,.43,-.05,.65,.055,.05]]}, temir:{c:'#ff8a2b',body:1,L:[[-.12,.43,.05,.9,.055,.05],[-.12,.43,-.05,.7,.055,.05]]},
};
const NN=9,RS=7;
function strand(H,[x,y,z,len,r0,r1],c,on,parent){ const g=new T.BufferGeometry(),P=new Float32Array(NN*RS*3),N=new Float32Array(NN*RS*3),C=new Float32Array(NN*RS*3),I=[],k=col(c); for(let i=0;i<NN;i++)for(let j=0;j<RS;j++)k.clone().multiplyScalar(j%2?.8:1.02).toArray(C,(i*RS+j)*3); for(let i=0;i<NN-1;i++)for(let j=0;j<RS;j++){const a=i*RS+j,b=i*RS+(j+1)%RS;I.push(a,b,a+RS,b,b+RS,a+RS)}
  g.setAttribute('position',new T.BufferAttribute(P,3)); g.setAttribute('normal',new T.BufferAttribute(N,3)); g.setAttribute('color',new T.BufferAttribute(C,3)); g.setIndex(I); const m=new T.Mesh(g,H.sm); m.frustumCulled=false; m.castShadow=true; H.free.add(m);
  return {m,on,at:V(x,y,z),seg:len/(NN-1),r0,r1,p:Array.from({length:NN},()=>V()),q:Array.from({length:NN},()=>V()),cold:1,ph:x*30+z*50} }
const t1=V(),t2=V(),t3=V(),hc=V();
function flutter(H,s,dt,floor){ if(!H.str.length||dt<=0)return; const v=Math.max(0,s.v||0),t=H.t; hc.set(0,HY,0); H.head.localToWorld(hc); dt=Math.min(dt,.034);
  for(const S of H.str){ const P=S.p,Q=S.q; t1.copy(S.at); S.on.localToWorld(t1); if(S.cold||P[0].distanceToSquared(t1)>9){S.cold=0;P.forEach((p,i)=>{p.copy(t1);p.z+=i*S.seg*.6;p.y-=i*S.seg*.8;Q[i].copy(p)})} const dx=t1.x-P[0].x,dy=t1.y-P[0].y,dz=t1.z-P[0].z; P[0].copy(t1); Q[0].copy(t1);
    for(let i=1;i<NN;i++){ const p=P[i],q=Q[i],k=i/NN; t2.copy(p).sub(q).multiplyScalar(.93); q.copy(p); const w=Math.sin(t*13+S.ph-i*1.1)*(1+v*.24)*k; p.add(t2); p.x+=(w-(s.vx||0)*1.1)*dt*dt*7; p.y+=(-11+Math.sin(t*17+S.ph*2-i*1.3)*v*.2*k-(s.vy||0)*.5)*dt*dt; p.z+=(2+v*1.45)*dt*dt; }
    for(let n=0;n<2;n++)for(let i=1;i<NN;i++){ const p=P[i]; t2.copy(p).sub(P[i-1]); const l=t2.length()||1; p.copy(P[i-1]).addScaledVector(t2,S.seg/l); t3.copy(p).sub(hc); const d=t3.length(); if(d<HR+S.r0*.5)p.copy(hc).addScaledVector(t3,(HR+S.r0*.5)/(d||1)); if(p.y<floor+.06)p.y=floor+.06 }
    for(let i=1;i<NN-1;i++){t2.copy(P[i-1]).add(P[i+1]).multiplyScalar(.5);P[i].lerp(t2,.34)}
    const A=S.m.geometry.attributes.position.array,B=S.m.geometry.attributes.normal.array; for(let i=0;i<NN;i++){ const a=P[Math.max(0,i-1)],b=P[Math.min(NN-1,i+1)]; t1.copy(b).sub(a).normalize(); t2.set(0,1,0); if(Math.abs(t1.y)>.9)t2.set(1,0,0); t2.cross(t1).normalize(); t3.copy(t1).cross(t2); const f=i/(NN-1),r=mix(S.r0,S.r1,f)*(i===NN-1?.35:1)*(1+.08*Math.sin(i*2.6));
      for(let j=0;j<RS;j++){const an=j/RS*2*PI,c=Math.cos(an),e=Math.sin(an),o=(i*RS+j)*3; B[o]=t2.x*c+t3.x*e;B[o+1]=t2.y*c+t3.y*e;B[o+2]=t2.z*c+t3.z*e; A[o]=P[i].x+B[o]*r;A[o+1]=P[i].y+B[o+1]*r;A[o+2]=P[i].z+B[o+2]*r} }
    S.m.geometry.attributes.position.needsUpdate=S.m.geometry.attributes.normal.needsUpdate=true } }
const skirt=(o,len,wide,f)=>[shape(new T.CylinderGeometry(.175,wide,len,30,8,true),v=>{const k=.5-v.y/len;const a=Math.atan2(v.z,v.x);const q=1+.07*k*Math.sin(a*9);v.x*=q*.95;v.z*=q*1.05},f),0,[0,.03-len/2,0]];
const atlas=(k,x,y,z)=>{const a=Math.atan2(z,x)*3,w=Math.sin(a*2+Math.sin(y*30)*.9),c=w>.55?'#ffd45e':w>.1?'#0f9a72':w>-.4?'#c42a63':'#f7f3e6';k.copy(col(c))};
const stripe=(p,q)=>(k,x,y,z)=>k.copy(col(Math.sin(Math.atan2(z,x)*11)>.1?p:q));
function hero(i){ const o=HERO[i],H={i,t:i*1.7,o,root:new T.Group(),flip:new T.Group(),inner:new T.Group(),hips:new T.Group(),torso:new T.Group(),head:new T.Group(),free:new T.Group(),str:[]};
  const fat=o.id==='ayiq'?1.28:o.id==='qorbobo'?1.2:o.id==='alp'?1.12:1, robot=o.id==='temir', fur=o.id==='ayiq', kitty=robot?'gloss':'cloth';
  H.root.add(H.flip); H.flip.position.y=.9; H.flip.add(H.inner); H.inner.position.y=-.9;
  // taxta: silliq uchli, bezakli
  const deck=shape(new T.BoxGeometry(.3,.028,1.58,8,1,44),v=>{const k=Math.abs(v.z)/.79,w=k>.8?Math.sqrt(Math.max(0,1-((k-.8)/.2)**2)):1;v.x*=w*(.9+.1*Math.min(1,k*1.3));v.y+=.045+(k>.76?((k-.76)/.24)**1.7*.13:0)},(k,x,y,z)=>{const s=z*1.0+x*1.2;k.copy(col(Math.abs(s)<.16?o.b[1]:Math.abs(s)<.22?'#ffffff':Math.abs(z)>.6?o.b[1]:o.b[0]))});
  H.board=new T.Group(); H.board.add(mesh([[deck]],'gloss')); const boot=[]; for(const s of [-1,1]){const z=s*.27,a=s*-.16;
    boot.push([rbox(.3,.05,.13,.02),'#1b1e25',[0,.085,z],[0,a,0]],[rbox(.25,.105,.118,.045),o.g,[.02,.15,z],[0,a,0]],[lathe([[.05,0],[.07,.02],[.072,.17],[.066,.2]],14,1.05,.95),o.g,[-.045,.16,z]],[rbox(.035,.24,.13,.015),'#1b1e25',[-.125,.22,z],[0,a,.14]],[rbox(.075,.03,.13,.012),o.a,[.045,.2,z],[0,a,-.35]],[rbox(.15,.03,.15,.012),o.a,[-.03,.3,z],[0,a,.06]]) }
  H.board.add(mesh(boot)); H.inner.add(H.board);
  H.hips.add(mesh([[lathe([[.03,-.17],[.13,-.13],[.168,-.04],[.172,.05],[.155,.12],[.1,.14]],18,.86*fat,1.02*fat),fur?o.skin:o.p]],kitty)); H.torso.position.y=.08; H.hips.add(H.torso); H.inner.add(H.hips);
  // ustki kiyim
  const puff=(r,y)=>(r+(robot?0:.008*Math.sin(y*62)))*fat, jac=[]; for(let k=0;k<=26;k++){const y=-.14+k*.0235,b=y<.1?mix(.19,.178,(y+.14)/.24):y<.32?mix(.178,.2,smooth((y-.1)/.22)):mix(.2,.09,smooth(clamp((y-.32)/.16,0,1))**1.2);jac.push([puff(b,y),y])}
  const jg=paint(lathe(jac,26,.86,1.08),(k,x,y,z)=>{const a=Math.atan2(z,x); if(o.id==='afandi')k.copy(col(Math.sin(a*11)>.15?'#2c8a6b':Math.sin(a*11)>-.35?'#e8b33a':'#7a2f63')); else if(o.id==='zumrad')atlas(k,x,y,z); else if(o.id==='temir')k.copy(col(Math.abs(y-.2)<.012?'#5c7f95':o.j)); else k.copy(col(y>.27?o.a:o.j)); if(Math.abs(z)<.012&&x>0)k.copy(col('#1b1e25'))});
  const tp=[[jg,0]]; if(['sich','rap','oy'].includes(o.id))tp.push([rbox(.15,.30,.27,.05),tint(o.a,.9),[-.21,.2,0]],[rbox(.06,.13,.19,.025),o.p,[-.3,.13,0]],...[-1,1].map(s=>[box(.02,.32,.035),'#1b1e25',[.155,.2,s*.11],[0,0,-.1]]));
  if(o.id==='qorbobo')tp.push([shape(new T.IcosahedronGeometry(.2,3),v=>{v.y*=1.2;v.multiplyScalar(1+noise(v.x*9,v.y*9,v.z*9)*.12)},one('#c23b2c')),0,[-.3,.2,0]],[new T.TorusGeometry(.06,.02,8,14).rotateX(PI/2),'#ffd45e',[-.29,.43,0]],[lathe([[.218,-.17],[.245,-.14],[.24,-.09],[.215,-.06]],22,.9,1.1),'#f7faff']);
  if(o.id==='alp')tp.push([lathe([[.2,-.05],[.225,-.03],[.225,.03],[.2,.05]],22,.92,1.12),'#e8b33a'],[rbox(.03,.09,.11,.012),'#c9ccd4',[.2,0,0]],...[-1,1].map(s=>[ball(.1,14,10),'#c9ccd4',[0,.36,s*.2],[0,0,0],[1,.7,1]]));
  if(o.id==='temir')tp.push([rbox(.03,.13,.2,.012),'#14202b',[.165,.2,0]],[ball(.022,10,8),'#4df08a',[.178,.22,-.055]],[ball(.022,10,8),'#ffc526',[.178,.22,0]],[ball(.022,10,8),'#ff5a4d',[.178,.22,.055]],[rbox(.13,.26,.24,.03),'#5c7f95',[-.2,.2,0]]);
  if(fur)tp.push([ball(.15,16,12),'#e3c193',[.12,.02,0],[0,0,0],[.75,1,1]]);
  H.torso.add(mesh(tp,kitty)); if(o.id==='zumrad')H.hips.add(mesh([skirt(o,.34,.31,atlas)])); if(o.id==='rap')H.hips.add(mesh([skirt(o,.3,.29,(k,x,y)=>k.copy(col(y<-.1?'#f3c7e6':'#a04bb0')))])); if(o.id==='malika')H.hips.add(mesh([skirt(o,.36,.31,(k,x,y,z)=>k.copy(col('#8fd6f0')).lerp(col('#f2fbff'),clamp(.4-y*2.2+Math.sin(Math.atan2(z,x)*9)*.25,0,1)))])); if(o.id==='afandi')H.hips.add(mesh([skirt(o,.3,.28,(k,x,y,z)=>{const a=Math.sin(Math.atan2(z,x)*11);k.copy(col(a>.15?'#2c8a6b':a>-.35?'#e8b33a':'#7a2f63'))})])); if(o.id==='qorbobo')H.hips.add(mesh([skirt(o,.27,.31,(k,x,y)=>k.copy(col(y<-.09?'#f7faff':'#2f62c9')))]));
  // bosh
  H.head.position.y=.47; H.torso.add(H.head); H.head.add(mesh([...HEADS[o.id]().map(q=>q.length===1?[q[0],0]:q),[lathe([[.1,-.03],[.115,0],[.11,.05],[.08,.075]],18),o.a,[0,-.02,0]]],robot?'gloss':'skin'));
  if(robot){const e=mesh([-1,1].map(s=>[ball(.032,12,9),'#5ff0ff',[.196,HY+.035,s*.07],[0,0,0],[.35,1.25,1]]),'shine');e.castShadow=false;H.head.add(e)}
  if(o.id==='sich'){ H.ears=new T.Group(); H.ears.position.set(-.02,HY+.13,0); H.ears.add(mesh([-1,1].flatMap(s=>[[ball(.145,20,14),'#8f898c',[-.01,.13,s*.19],[s*.35,0,0],[.22,1,.95]],[ball(.115,18,12),'#eeb0b8',[.016,.13,s*.19],[s*.35,0,0],[.16,1,.95]]]),'skin')); H.head.add(H.ears) }
  H.hat=new T.Group(); H.hat.add(mesh(HATS[o.id]().map(q=>q.length===1?[q[0],0]:q),['temir','malika'].includes(o.id)?'gloss':'cloth')); H.head.add(H.hat);
  // tasmali chiroq
  H.lamp=new T.Group(); H.deep={sich:.055,oy:.055,rap:.055,ayiq:.055,afandi:.05,alp:.045,qorbobo:.06,temir:.03}[o.id]||0; H.head.add(mesh([[new T.TorusGeometry(HR*.85,.012,8,30).rotateX(PI/2),'#1b1e25',[0,HY+.122,0],[0,0,-.05]]])); H.lamp.add(mesh([[rbox(.05,.055,.08,.015),'#1b1e25',[HR*.93,HY+.115,0]]],'cloth')); const lit=new T.Mesh(merge([[cyl(.024,.024,.012,16),'#fff6d8',[HR*.93+.03,HY+.115,0],[0,0,PI/2]]]),MAT.shine); H.lamp.add(lit); H.bulb=lit; H.head.add(H.lamp);
  H.glow=new T.Sprite(new T.SpriteMaterial({map:M3.dotTex,color:'#fff0c4',transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending,fog:false})); H.glow.scale.setScalar(.8); H.glow.position.set(HR*.93+.06,HY+.115,0); H.lamp.add(H.glow);
  // qo'l-oyoq
  const jc=fur?o.skin:o.j, sleeve=o.id==='zumrad'?'#c42a63':jc;
  const arm=()=>({u:mesh([[limb(.085*fat,.07,.27,.06),o.id==='ayiq'?o.j:sleeve]],kitty),l:mesh([[limb(.07,.056,.23,.05),fur?o.skin:sleeve],[cyl(.066,.064,.05,14),o.a,[0,-.215,0]],[ball(.066,14,10),o.g,[0,-.285,0],[0,0,0],[.85,1.1,1]],[ball(.028,8,6),o.g,[.055,-.255,-.02],[0,0,.5],[1,1.5,1]]],kitty),la:.27,lb:.25});
  const leg=()=>({u:mesh([[limb(.112*fat,.09,.41,.03),fur?o.skin:o.p]],kitty),l:mesh([[limb(.09,.08,.33,.04),fur?o.skin:o.p],[lathe([[.074,-.34],[.094,-.32],[.092,-.27],[.08,-.24]],14),tint(fur?o.skin:o.p,.72)]],kitty),la:.41,lb:.4});
  H.arms=[arm(),arm()]; H.legs=[leg(),leg()]; for(const l of [...H.arms,...H.legs])H.inner.add(l.u,l.l); H.hand=[V(.2,.8,-.5),V(.15,.8,.5)];
  H.sm=MAT.cloth; const S=STR[o.id]; if(S)H.str=S.L.map(q=>strand(H,q,S.c,S.body?H.torso:H.head));
  if(o.id==='oy'){H.halo=new T.Sprite(new T.SpriteMaterial({map:M3.dotTex,color:'#ffe9a0',transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}));H.halo.scale.setScalar(2.2);H.halo.position.y=HY;H.head.add(H.halo)}
  H.blob=new T.Mesh(new T.CircleGeometry(.6,18).rotateX(-PI/2),plain({color:'#33456e',transparent:true,opacity:.22,depthWrite:false})); H.blob.scale.z=1.5;
  return H }
M3.hero=hero; M3.flutter=flutter; M3.hatOf=i=>mesh(HATS[HERO[i].id]().map(q=>q.length===1?[q[0],0]:q),['temir','malika'].includes(HERO[i].id)?'gloss':'cloth');
}
