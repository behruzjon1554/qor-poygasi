// Tog' yuzasi, qoya, muz, daraxt, uy, gavda holati
let M3;
function buildModels(renderer){
const T=THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), col=c=>new T.Color(c).convertSRGBToLinear();
/* --- umumiy shader sozlamalari --- */
const U={uN:{value:0},uR:{value:9e9},uL:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,0))},uF:{value:new T.Vector3(0,0,-1)}};
const LAMP=`uniform float uN;uniform vec4 uL[3];uniform vec3 uF;varying vec3 vWP;
vec3 lamp(vec3 c){vec3 s=vec3(0.);if(uN>.02)for(int i=0;i<3;i++){vec3 v=vWP-uL[i].xyz;float f=dot(v,uF);float r=length(v-uF*f);float k=smoothstep(1.,.0,r/(1.7+max(f,0.)*.46))*smoothstep(-1.5,3.,f)/(1.+f*f*.0014);s+=c*vec3(1.,.88,.66)*k*uL[i].w*.8;}return s;}\n`;
const VERT=(s,o)=>{ s.uniforms.uN=U.uN;s.uniforms.uL=U.uL;s.uniforms.uF=U.uF;
  s.vertexShader='varying vec3 vWP;\n'+(o.gnd?'attribute vec2 aM;varying vec2 vM;\n':'')+(o.det?'varying vec3 vOP,vON;\n':'')+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 q=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  q=instanceMatrix*q;
  #endif
  vWP=(modelMatrix*q).xyz;}
  ${o.gnd?'vM=aM;':''}${o.det?'vOP=position;vON=normal;':''}`) };
// uzoqda yer sekin so'nib, orqadagi manzaraga qo'shiladi
const FADE='float hz(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}\n', FADEC='';
const LIT=(s,extra='')=>{ s.fragmentShader=LAMP+s.fragmentShader.replace('#include <envmap_fragment>',`#include <envmap_fragment>\noutgoingLight+=lamp(diffuseColor.rgb);${extra}`) };
const bent=(m,o={})=>{ m.onBeforeCompile=s=>{VERT(s,o);if(!o.raw)LIT(s)}; m.customProgramCacheKey=()=>'b'+JSON.stringify(o); return m };

/* --- shovqin (noise) --- */
const h3=(x,y,z)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647-1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const noise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=smooth(x-i),v=smooth(y-j),w=smooth(z-k),L=mix;
  return L(L(L(h3(i,j,k),h3(i+1,j,k),u),L(h3(i,j+1,k),h3(i+1,j+1,k),u),v),L(L(h3(i,j,k+1),h3(i+1,j,k+1),u),L(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w)*2-1};
const fbm=(x,y,z)=>noise(x,y,z)*.55+noise(x*2.1,y*2.1,z*2.1)*.28+noise(x*4.3,y*4.3,z*4.3)*.17;

/* --- geometriya yig'ish: rang bo'lsa bo'yaydi, bo'lmasa o'z rangi qoladi --- */
const q0=new T.Quaternion(),e0=new T.Euler(),v0=V(),n3=new T.Matrix3();
const mat=(p=[0,0,0],r=[0,0,0],s=1)=>new T.Matrix4().compose(V(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),Array.isArray(s)?V(...s):V(s,s,s));
function merge(parts){ let nv=0,ni=0; for(const [g] of parts){const c=g.attributes.position.count;nv+=c;ni+=g.index?g.index.count:c}
  const P=new Float32Array(nv*3),N=new Float32Array(nv*3),K=new Float32Array(nv*3),I=new Uint32Array(ni),Z=parts.some(p=>p[5]!==undefined)?new Float32Array(nv):null,W=parts[0][0].attributes.uv&&parts[0][0].needUV?new Float32Array(nv*2):null; let o=0,q=0;
  for(const [g,c,p,r,s,cz] of parts){ const m=p instanceof T.Matrix4?p:mat(p,r,s),a=g.attributes,n=a.position.count; n3.getNormalMatrix(m); const k=c&&col(c);
    for(let i=0;i<n;i++){ v0.fromBufferAttribute(a.position,i).applyMatrix4(m).toArray(P,(o+i)*3); v0.fromBufferAttribute(a.normal,i).applyMatrix3(n3).normalize().toArray(N,(o+i)*3); if(k)k.toArray(K,(o+i)*3); else for(let j=0;j<3;j++)K[(o+i)*3+j]=a.color.array[i*3+j] }
    if(g.index)for(let i=0;i<g.index.count;i++)I[q++]=g.index.array[i]+o; else for(let i=0;i<n;i++)I[q++]=o+i; if(Z)Z.fill(cz===undefined?(p&&p[2]||0):cz,o,o+n); if(W)W.set(a.uv.array.subarray(0,n*2),o*2); o+=n }
  const out=new T.BufferGeometry(); out.setAttribute('position',new T.BufferAttribute(P,3)); out.setAttribute('normal',new T.BufferAttribute(N,3)); out.setAttribute('color',new T.BufferAttribute(K,3)); out.setIndex(new T.BufferAttribute(I,1)); if(Z)out.setAttribute('cz',new T.BufferAttribute(Z,1)); if(W){out.setAttribute('uv',new T.BufferAttribute(W,2));out.needUV=true} out.computeBoundingSphere(); return out }
// har nuqtani siljitib, normalga qarab bo'yash
function shape(g,move,paint,flat){ if(flat&&g.index)g=g.toNonIndexed(); else if(!g.index)g=weld(g); const p=g.attributes.position; for(let i=0;i<p.count;i++){v0.fromBufferAttribute(p,i);move(v0);p.setXYZ(i,v0.x,v0.y,v0.z)}
  g.computeVertexNormals(); const n=g.attributes.normal,c=new Float32Array(p.count*3),k=new T.Color(); for(let i=0;i<p.count;i++){paint(k,p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i));k.toArray(c,i*3)} g.setAttribute('color',new T.BufferAttribute(c,3)); return g }
function weld(g){ const p=g.attributes.position,map=new Map(),P=[],I=[]; for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*1e4)).join();let j=map.get(k);if(j===undefined){j=P.length/3;map.set(k,j);P.push(p.getX(i),p.getY(i),p.getZ(i))}I.push(j)} const o=new T.BufferGeometry();o.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3));o.setIndex(I);return o}
const box=(w,h,d)=>new T.BoxGeometry(w,h,d), cyl=(a,b,h,s=10)=>new T.CylinderGeometry(a,b,h,s), ball=(r,w=14,h=10)=>new T.SphereGeometry(r,w,h);
function lathe(prof,seg=16,sx=1,sz=1){ const g=new T.LatheGeometry(prof.map(([r,y])=>new T.Vector2(Math.max(r,.0004),y)),seg); g.scale(sx,1,sz); g.computeVertexNormals();
  const p=g.attributes.position,n=g.attributes.normal; let d=0; for(let i=0;i<p.count;i++)d+=p.getX(i)*n.getX(i)+p.getZ(i)*n.getZ(i); if(d<0){const a=g.index.array;for(let i=0;i<a.length;i+=3){const t=a[i];a[i]=a[i+1];a[i+1]=t}g.computeVertexNormals()}
  for(let j=0,m=prof.length;j<m;j++){const a=j,b=seg*m+j;v0.set(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize();n.setXYZ(a,v0.x,v0.y,v0.z);n.setXYZ(b,v0.x,v0.y,v0.z)} return g }

/* --- materiallar --- */
const tex=(w,h,f,o={})=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;f(cv.getContext('2d'),w,h);const t=new T.CanvasTexture(cv);Object.assign(t,o);return t};
const N=256,hgt=new Float32Array(N*N); for(let y=0;y<N;y++)for(let x=0;x<N;x++){ // takrorlanadigan qor yuzasi
  let s=0,a=.5; for(const f of [4,9,21,48]){const u=x/N*f,v=y/N*f,i=Math.floor(u),j=Math.floor(v),fu=smooth(u-i),fv=smooth(v-j),H=(p,q)=>h3((p%f+f)%f,(q%f+f)%f,f);s+=a*mix(mix(H(i,j),H(i+1,j),fu),mix(H(i,j+1),H(i+1,j+1),fu),fv);a*=.62} hgt[y*N+x]=s+.10*Math.sin((x/N*7+Math.sin(y/N*2*PI)*.35)*2*PI) }
const snowN=tex(N,N,c=>{const im=c.createImageData(N,N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=(a,b)=>hgt[((b+N)%N)*N+(a+N)%N],dx=(g(x+1,y)-g(x-1,y))*5,dy=(g(x,y+1)-g(x,y-1))*5,l=Math.hypot(dx,dy,1),i=(y*N+x)*4;im.data[i]=127-dx/l*127;im.data[i+1]=127+dy/l*127;im.data[i+2]=127+127/l;im.data[i+3]=255}c.putImageData(im,0,0)},{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,anisotropy:Math.min(8,renderer.capabilities.getMaxAnisotropy())});
const dirtT=tex(N,N,c=>{const im=c.createImageData(N,N);for(let i=0;i<N*N;i++){const v=hgt[i]*150+(h3(i%N,i/N|0,4)-.5)*46;im.data.set([v,v,v,255],i*4)}c.putImageData(im,0,0)},{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping});
// yuzaga mayda relyef: uch tomondan qoplanadigan naqsh. k: [zichlik, chuqurlik, rang farqi, chet yorug'ligi]
const TRI=`vec3 tn=normalize(vON);vec3 tw=pow(abs(tn),vec3(4.));tw/=tw.x+tw.y+tw.z;vec3 tp=vOP*TK.x;vec2 ta=texture2D(dn,tp.zy).xy*2.-1.,tb=texture2D(dn,tp.xz).xy*2.-1.,tc=texture2D(dn,tp.xy).xy*2.-1.;vec3 tq=vec3(0.,ta.y,ta.x)*tw.x+vec3(tb.x,0.,tb.y)*tw.y+vec3(tc.xy,0.)*tw.z;`;
const detail=(m,k,extra='',o={})=>{ o={...o,det:1}; m.onBeforeCompile=s=>{ VERT(s,o); s.uniforms.dn={value:snowN}; s.uniforms.dt={value:dirtT}; s.uniforms.TK={value:new T.Vector4(...k)};
  s.fragmentShader='uniform sampler2D dn,dt;uniform vec4 TK;uniform mat3 normalMatrix;varying vec3 vOP,vON;\n'+(o.far?FADE:'')+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\n${o.far?FADEC:''}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{${TRI}normal=normalize(normal+normalMatrix*tq*TK.y);float ts=texture2D(dt,tp.zy*.7).r*tw.x+texture2D(dt,tp.xz*.7).r*tw.y+texture2D(dt,tp.xy*.7).r*tw.z;diffuseColor.rgb*=1.+(ts-.42)*TK.z;}`);
  LIT(s,`{float rm=1.-max(0.,dot(normalize(normal),normalize(vViewPosition)));rm*=rm*rm;outgoingLight+=(ambientLightColor*.5+.05)*rm*TK.w*diffuseColor.rgb*2.;${extra}}`) }; m.customProgramCacheKey=()=>'d'+extra.length+JSON.stringify(o); return m };
// yer: qor, qordan chiqqan qoya, muz. uv = (x,d)/5, vM = (qoya, muz)
const ground=m=>{ m.onBeforeCompile=s=>{ VERT(s,{gnd:1}); s.uniforms.uR=U.uR; s.uniforms.dt={value:dirtT}; s.uniforms.dn={value:snowN};
  s.fragmentShader='float hz(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}uniform float uR;uniform sampler2D dt,dn;varying vec2 vM;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   {float R=length(vUv)*5.-uR;if(vViewPosition.z>900.&&R/1100.+.12>hz(gl_FragCoord.xy))discard;}
   float t0=texture2D(dt,vUv*.17).r,t1=texture2D(dt,vUv*.71+.3).r,t2=texture2D(dt,vUv*2.7).r,t3=texture2D(dt,vUv*.021+.4).r,n0=t0*.42+t1*.26+t2*.10+t3*.22-.42;
   float rk=smoothstep(.44,.58,vM.x+n0*1.7),iceK=smoothstep(.4,.62,vM.y+n0*1.3)*(1.-rk);
   vec3 rc=mix(vec3(.20,.165,.145),vec3(.56,.43,.32),clamp(t1*1.5-.1+n0,0.,1.));rc*=(.5+1.1*t2)*(.72+.65*t0);rc*=.82+.36*sin(vWP.y*1.9+t0*16.+t1*5.);rc=mix(rc,vec3(.7,.75,.83),smoothstep(.60,.72,t1*.5+t2*.6+(vNormal.y)*.12)*.55);
   diffuseColor.rgb*=.86+.20*t0+.14*t3;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.26,.53,.72)*(.7+.7*t1),iceK*.88);diffuseColor.rgb=mix(diffuseColor.rgb,rc,rk);`)
  .replace('#include <normal_fragment_maps>',`float nr=clamp(1.-(vViewPosition.z-4.)/40.,0.,1.),far=clamp(1.-vViewPosition.z/420.,.2,1.),mid=clamp(1.-vViewPosition.z/2600.,0.,1.);vec3 mN=texture2D(dn,vUv*vec2(1.,.55)).xyz*2.-1.;vec3 mF=texture2D(dn,vUv.yx*5.).xyz*2.-1.;vec3 mL=texture2D(dn,vUv*vec2(.31,.22)+.3).xyz*2.-1.;
   vec3 mR=texture2D(dn,vUv*vec2(1.6,1.3)+.1).xyz*2.-1.;vec3 mm=vec3((mN.xy*.62*far+mF.xy*.28*nr+mL.xy*.95*mid+(texture2D(dn,vUv*.043).xy*2.-1.)*.8)*(1.-iceK*.8),1.);mm.xy=mix(mm.xy,mR.xy*2.4*far+mF.xy*1.2*nr+mL.xy*2.0*mid+(texture2D(dn,vUv*.09+.6).xy*2.-1.)*1.6,rk);normal=perturbNormal2Arb(-vViewPosition,normal,normalize(mm),faceDirection);`)
  .replace('#include <specularmap_fragment>','float specularStrength=mix(1.+iceK*5.,.25,rk);');
  LIT(s,`{vec2 g=vUv*95.;vec2 id=floor(g);float e=hz(id),f=length(fract(g)-.5);float tw=pow(max(0.,sin(e*90.+vViewPosition.x*2.2+vViewPosition.z*1.7)),18.);outgoingLight+=directLight.color*step(.90,e)*smoothstep(.42,.1,f)*tw*nr*1.5*(1.-rk);}`) }; m.customProgramCacheKey=()=>'ground'; return m };
const cv=tex(256,256,(c,w,h)=>{ // archa shoxi: ignabarglar va ustidagi qor
  const r=rng(8);c.lineCap='round'; const twig=(x,y,a,l,d)=>{c.strokeStyle='#3b2c1e';c.lineWidth=d?2:5;c.beginPath();c.moveTo(x,y);const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;c.lineTo(X,Y);c.stroke();const n=l/2.1|0;for(let i=2;i<n;i++){const k=i/n,px=mix(x,X,k),py=mix(y,Y,k);for(const s of [-1,1]){const q=a+s*(.75+r()*.35),L=(d?13:15)*(1.05-k*.5)*(.8+r()*.4),g=30+r()*46;c.strokeStyle=`rgb(${g*.42|0},${g+16|0},${g*.62|0})`;c.lineWidth=2.1;c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.cos(q)*L,py+Math.sin(q)*L);c.stroke()}}
    for(let i=1;i<n;i+=1.5){const k=i/n;if(r()<.3)continue;const g=222+r()*33;c.fillStyle=`rgba(${g-10|0},${g-3|0},${Math.min(255,g+8)|0},.93)`;c.beginPath();c.ellipse(mix(x,X,k)+(r()-.5)*7,mix(y,Y,k)+(r()-.5)*7,3+r()*5,2+r()*3.4,r()*3,0,7);c.fill()}};
  for(let i=8;i>=0;i--){const y=h-12-i*24;for(const s of [-1,1])twig(w/2,y,-PI/2+s*(1.02-i*.035),(112-i*9.5)*(.86+r()*.2),1)} twig(w/2,h,-PI/2,h-12,0)},{anisotropy:4});
const ph=o=>new T.MeshPhongMaterial({vertexColors:true,...o}), bodyO={side:T.DoubleSide,specular:'#14171d',shininess:16};
const MAT={ ground:ground(ph({normalMap:snowN,specular:col('#56698f'),shininess:26})),
  rock:detail(ph({...bodyO}),[.42,1.0,1.0,.3],'',{far:1}), ice:detail(ph({specular:'#9fc4e6',shininess:80}),[.34,.6,.35,1.0],'outgoingLight+=diffuseColor.rgb*ambientLightColor*.3;',{far:1}), solid:detail(ph(bodyO),[.42,.85,.95,.35],'',{far:1}),
  tree:bent(new T.MeshLambertMaterial({map:cv,alphaTest:.42,side:T.DoubleSide,vertexColors:true})), glow:bent(new T.MeshBasicMaterial({vertexColors:true}),{raw:1}), wall:detail(ph({...bodyO,specular:'#33506e'}),[.16,1.1,.7,.5]),
  cloth:detail(ph({specular:'#20242c',shininess:22}),[3.2,.16,.14,.6],'outgoingLight+=diffuseColor.rgb*.13;'), gloss:bent(ph({specular:'#c8d4e8',shininess:120,side:T.DoubleSide})), skin:detail(ph({specular:'#3a2a22',shininess:26}),[3.,.02,.03,.8],'outgoingLight+=diffuseColor.rgb*.14;/**/'), shine:bent(new T.MeshBasicMaterial({vertexColors:true}),{raw:1}) };
const rider=m=>{ m.onBeforeCompile=s=>{VERT(s,{});LIT(s,'{float rm=1.-max(0.,dot(normalize(normal),normalize(vViewPosition)));outgoingLight+=diffuseColor.rgb*(.16+rm*rm*rm*.35)*(ambientLightColor+.15);}')}; m.customProgramCacheKey=()=>'rider'; return m };
const plain=(o,k={raw:1})=>bent(new T.MeshBasicMaterial(o),k);
const treeDepth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:cv,alphaTest:.42,side:T.DoubleSide});

const snowC=col('#f4f8ff'), snowS=col('#cfdcf2');
/* --- qoya va muz --- */
const rockA=col('#5a5e66'),rockB=col('#8a8078'),rockC=col('#3d4149');
const rockGeo=(seed,sx,sy,sz,cover=.5,d=3)=>shape(new T.IcosahedronGeometry(1,d),v=>{const n=1+fbm(v.x*1.3+seed,v.y*1.3,v.z*1.3+seed)*.7-Math.abs(noise(v.x*1.9+seed,v.y*2.6,v.z*1.9))*.42+Math.abs(noise(v.x*4+seed,v.y*4,v.z*4))*.12;v.multiplyScalar(n);v.set(v.x*sx,Math.max(-.05,(v.y*.62+.42)*sy),v.z*sz)},
  (k,x,y,z,nx,ny)=>{const s=fbm(x*2+seed,y*5,z*2);k.copy(rockA).lerp(s>0?rockB:rockC,Math.min(1,Math.abs(s)*1.7));k.lerp(snowC,smooth(clamp((ny-cover+fbm(x*3,y*3,z*3)*.35)*4,0,1)))});
const iceD=col('#2f7fb0'),iceM=col('#8cc9e6'),iceL=col('#eaf6ff');
const seracGeo=(seed,w,h,d)=>shape(new T.BoxGeometry(1,1,1,5,8,5),v=>{const y=v.y+.5,t=1-.38*y;v.set(v.x*w*t+(noise(seed,y*2,0))*.5*y,y*h,v.z*d*t+noise(seed,0,y*2)*.4*y);const n=fbm(v.x*1.1+seed,v.y*.9,v.z*1.1)*.5;v.x+=n;v.z+=fbm(v.z*1.2,v.y+seed,v.x)*.45;v.y+=y>.9?n*.8:0;const g=Math.abs(noise(v.x*2.6+seed,v.y*.5,v.z*2.6))*.34;v.x-=Math.sign(v.x)*g*w*.5;v.z-=Math.sign(v.z)*g*d*.5},
  (k,x,y,z,nx,ny)=>{const c=fbm(x*1.4,y*2.6+seed,z*1.4);k.copy(iceM).lerp(iceD,clamp(.45-y/h*.5+c*.7,0,1)).lerp(iceL,clamp(ny*1.9+y/h*.4-.2+noise(x*3,y*5,z*3)*.25,0,1))});
/* ================= ODAM ================= */
const DOWN=V(0,-1,0);
const limb=(r0,r1,L,folds=0,seg=12)=>{const p=[]; for(let i=0;i<4;i++){const a=i/4*PI/2;p.push([Math.cos(a)*0+Math.sin(a)*r0,Math.cos(a)*r0])} const n=14; for(let i=0;i<=n;i++){const k=i/n;p.push([mix(r0,r1,k)*(1+folds*Math.sin(k*PI*7)*Math.sin(k*PI)),-L*k])} for(let i=1;i<=4;i++){const a=i/4*PI/2;p.push([Math.cos(a)*r1,-L-Math.sin(a)*r1])} return lathe(p,seg)};
const tint=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
const a1=V(),a2=V(),a3=V(),a4=V(),m4=new T.Matrix4();
function ik(L,from,to,pole){ const {u,l,la,lb}=L; a1.subVectors(to,from); const len=clamp(a1.length(),.05,la+lb-.004); a1.normalize(); const pr=(la*la+len*len-lb*lb)/(2*len),h=Math.sqrt(Math.max(0,la*la-pr*pr)); a2.copy(pole).addScaledVector(a1,-pole.dot(a1)).normalize();
  a3.copy(from).addScaledVector(a1,pr).addScaledVector(a2,h); u.position.copy(from); u.quaternion.setFromUnitVectors(DOWN,a4.subVectors(a3,from).normalize()); l.position.copy(a3); a4.copy(from).addScaledVector(a1,len).sub(a3).normalize(); l.quaternion.setFromUnitVectors(DOWN,a4) }

/* Holatga qarab tanani qo'yish. s: {x,y,lean,duck,air,flip,spin,wob,fall,win,v,shield,mag,inv,turbo} */
const hipL=V(),sho=V(),tgt=V(),pol=V();
function pose(H,s,z,dt){ H.t+=dt; const t=H.t,k=1-Math.exp(-dt*13),E=(n,to,sp=k)=>H[n]=mix(H[n]===undefined?to:H[n],to,sp);
  H.root.position.set(s.x,s.y,z); H.root.rotation.set(E('sl',s.fall?(s.slope||0)*.6:(s.slope||0),1-Math.exp(-dt*9)),0,E('ti',s.bank||0,1-Math.exp(-dt*9))); {const u=Math.max(0,s.y-(s.gy||0));H.blob.position.set(s.x+u*.1,.07+(s.gy||0),z);H.blob.scale.set(1/(1+u*.3),1,1.5/(1+u*.3));H.blob.visible=!M3.shadows&&!s.pit}
  const f=s.fall,w=s.wob||0,air=s.y-(s.gy||0)>.06&&!f; let low=.0,yaw=0,roll=0,pitch=0,fx=0,lift=0,bendF=.32,tw=.5,hy=.86;
  if(s.duck>0&&!f)low=1; else if(air)low=.5; else low=.18+.05*Math.sin(t*2.3)+clamp(Math.abs(s.lean)*.42,0,.45)+(s.squash||0);
  if(s.win)low=0;
  roll=clamp(-s.lean*.52,-.7,.7)-w*.85; yaw=clamp(-s.lean*.26,-.5,.5)+(Math.abs(w)>.05?Math.sin(t*9)*.2*Math.abs(w)+w*.35:0);
  if(s.skid>0)yaw+=Math.sin(s.skid*7)*.9*s.skid; if(s.win)yaw=1.45;
  let hard=false;
  if(f){ const q=clamp(f.t/.75,0,1),e=1-(1-q)**2,rs=smooth(clamp(f.rise||0,0,1)),kick=f.t>.75?(f.up||0)*.3+Math.sin(t*22)*.05*(f.pulse||0):0; hard=true;
    if(f.k===0){pitch=-(2*PI+1.42)*e;lift=Math.sin(q*PI)*1.1} else if(f.k===1){pitch=-1.42*e;yaw=f.dir*2.6*(1-Math.exp(-f.t*1.8))} else if(f.k===2){pitch=1.4*e;yaw=f.dir*2.1*(1-Math.exp(-f.t*1.6))} else {pitch=-(4*PI+1.42)*(1-(1-clamp(f.t/1.1,0,1))**2);lift=Math.sin(clamp(f.t/1.1,0,1)*PI)*.7}
    const sg=pitch<0?-1:1,base=(f.k===0||f.k===3)&&e>=1?-1.42:pitch; pitch=(e>=1||f.k===1||f.k===2)?mix(base+(-sg)*kick,0,rs):pitch; if(f.t>1.15&&f.k===3)pitch=mix(-1.42+kick,0,rs); lift+=(.0-.70*Math.min(1,Math.abs(pitch)>PI?1:Math.abs(pitch)/1.42))*(q>=1||f.k===1||f.k===2?1:q); low=mix(.35,.9,rs*(1-rs)*4); roll=0; yaw*=1-rs }
  else if(s.flip){ pitch=s.flip.dir*2*PI*smooth(clamp(s.flip.t/s.flip.dur,0,1)); low=.95; hard=true }
  else if(air&&s.spin)yaw+=s.spin;
  H.flip.position.y=.9+lift; if(hard||s.spin){H.flip.rotation.set(pitch,yaw,roll);H.yaw=yaw;H.roll=roll}else H.flip.rotation.set(E('pit',air?.14:0),E('yaw',yaw),E('roll',roll));
  low=E('low',low,1-Math.exp(-dt*17)); hy=mix(.88,.50,low)+.012*Math.sin(t*11)*clamp(s.v/20,0,1); H.board.rotation.x=0;
  H.hips.position.set(-.05-low*.07,hy,.02); H.hips.rotation.set(0,.22,0); bendF=mix(.16,1.0,low); H.torso.rotation.set(.05,mix(.55,.4,low),-bendF); H.head.rotation.set(0,.72,bendF*.72+.04);
  if(s.win)H.torso.rotation.z=.04;
  H.inner.updateMatrix(); H.hips.updateMatrix(); H.torso.updateMatrix(); m4.multiplyMatrices(H.hips.matrix,H.torso.matrix);
  for(const j of [0,1]){ const g=j?1:-1; hipL.set(0,-.05,g*.095).applyMatrix4(H.hips.matrix); tgt.set(-.045,.42,g*.27); pol.set(1,.1,g*.35); ik(H.legs[j],hipL,tgt.set(-.04,.37,g*.27).lerp(hipL,0),pol);
    sho.set(-.01,.35,g*.2).applyMatrix4(m4);
    // qo'l qayerda bo'lishi
    const sw=Math.sin(t*2.1+j*2)*.035; if(f&&f.t<.9)tgt.set(sho.x+.25*Math.sin(t*15+j*2),sho.y+.3*Math.cos(t*13+j),sho.z+g*.32); else if(f)tgt.set(sho.x+.28,sho.y-.12+.06*Math.sin(t*16+j*3)*(f.pulse||0),sho.z+g*.2);
    else if(s.win)tgt.set(sho.x+.05,sho.y+.40+.06*Math.sin(t*11+j),sho.z+g*.34); else if(Math.abs(w)>.05)tgt.set(sho.x+.12+.28*Math.cos(t*15+j*PI),sho.y+.1+.32*Math.sin(t*15+j*PI),sho.z+g*.3);
    else if(s.flip||(air&&s.spin))tgt.set(.13,j?.42:.2,j?.1:-.36); else if(air)tgt.set(sho.x+.06,sho.y+.06,sho.z+g*.47); else if(s.duck>0)tgt.set(sho.x+.16,sho.y-.24,sho.z+g*.2);
    else tgt.set(sho.x+.13,sho.y-.22+sw-g*s.lean*.05,sho.z+g*(.36+.03*Math.sin(t*3+j)));
    H.hand[j].lerp(tgt,1-Math.exp(-dt*(s.flip||f?20:12))); if(H.rig)(H.so||(H.so=[V(),V()]))[j].copy(sho); else {pol.set(-.7,-.6,g*.25); ik(H.arms[j],sho,H.hand[j],pol)} }
  if(H.rig)H.rig(H,low,H.so);
}

const tent=c=>{const g=shape(new T.SphereGeometry(1.5,16,8,0,2*PI,0,PI/2),v=>{v.x*=1.25;v.y*=.82},(k,x,y,z)=>k.copy(col(c)).multiplyScalar(Math.abs(Math.abs(x*.8)-Math.abs(z))<.09?.55:.85+.15*noise(x*3,y*3,z*3)));return merge([[g],[new T.CircleGeometry(.5,14),'#2a2320',[0,.42,1.44],[-.28,0,0],[1,1,1]]])};
const TENTS=['#e8a21a','#d9501e','#e8b61c','#2f6fb0'].map(tent);
const HOUSE=merge([[box(5,2.7,4.4),'#7a4a2c',[0,1.35,0]],...Array.from({length:8},(_,i)=>[box(5.06,.05,4.46),'#5d3620',[0,.3+i*.32,0]]),[box(5.3,.7,4.7),'#777068',[0,.2,0]],[new T.CylinderGeometry(2.86,2.86,4.4,3).rotateX(-PI/2),'#7a4a2c',[0,3.05,0],[0,0,0],[.87,.72,1]],
  ...[-1,1].map(s=>[shape(new T.BoxGeometry(3.6,.42,5.6,8,2,8),v=>{v.y+=fbm(v.x*.8,s*4,v.z*.8)*.1;if(Math.abs(v.x)>1.6||Math.abs(v.z)>2.6)v.y-=.08},k=>k.copy(snowC)),0,[s*1.5,3.55,0],[0,0,-s*.62]]),[box(.7,1.9,.7),'#6d6862',[1.3,4.5,-.9]],[box(.86,.22,.86),'#f4f8ff',[1.3,5.5,-.9]],[box(1,1.9,.1),'#3f2415',[0,1.0,2.24]],[box(5.6,.12,1.2),'#5d3620',[0,.5,2.7]]]);
const WINDOWS=merge([[-1.6,1.5,2.23,0],[1.6,1.5,2.23,0],[2.53,1.5,-.8,PI/2],[2.53,1.5,.9,PI/2],[-2.53,1.5,0,PI/2],[0,3.45,2.24,0]].map(([x,y,z,r])=>[box(.85,.85,.05),'#ffca6b',[x,y,z],[0,r,0]]));

/* ================= YER: yaqinda mayda, uzoqda yirik to'r ================= */
const N0=26, NG=N0+3, S0=44, NVT=(N0+1)*(N0+1)+4*(N0+1);
const tileIndex=(()=>{const I=[],n=N0+1;for(let j=0;j<N0;j++)for(let i=0;i<N0;i++){const p=j*n+i;if((i+j)&1)I.push(p,p+n,p+1,p+1,p+n,p+n+1);else I.push(p,p+n,p+n+1,p,p+n+1,p+1)} const b=n*n,edge=[k=>k,k=>N0*n+k,k=>k*n,k=>k*n+N0]; edge.forEach((f,e)=>{for(let k=0;k<N0;k++){const a=f(k),c=f(k+1),d=b+e*n+k,g=d+1;I.push(a,c,d,c,g,d,a,d,c,c,d,g)}}); return new T.BufferAttribute(new Uint16Array(I),1)})();
const GRND={ridge:['#f7faff','#dde7f5'],rib:['#f6f9ff','#dbe4f2'],face:['#edf5fc','#c6dcef'],cwm:['#f8faff','#dfe9f7'],icefall:['#ecf5fc','#b4d6eb'],camp:['#f4f3f1','#d5d0c9'],forest:['#fafcff','#e1eaf7'],village:['#fafcff','#e1eaf7']}, GC={}; for(const k in GRND)GC[k]=GRND[k].map(col);
function newTile(){ const g=new T.BufferGeometry(),A=(k,s)=>g.setAttribute(k,new T.BufferAttribute(new Float32Array(NVT*s),s)); A('position',3);A('normal',3);A('color',3);A('uv',2);A('aM',2); g.setIndex(tileIndex); g.boundingSphere=new T.Sphere(V(),1); return g }
const hh=new Float32Array(NG*NG),hr=new Float32Array(NG*NG),hi=new Float32Array(NG*NG),hR=new Float32Array(NG*NG),smp={},tk=new T.Color(),tk2=new T.Color();
// (x0,z0) burchakdan boshlangan size metrli bo'lak; nuqtalar burchakka nisbatan
function fillTile(g,C,x0,z0,size){ const st=size/N0,A=g.attributes,P=A.position.array,N=A.normal.array,K=A.color.array,W=A.uv.array,M=A.aM.array,n=N0+1; let q=0,lo=1e9,hiY=-1e9; for(let j=-1;j<=N0+1;j++)for(let i=-1;i<=N0+1;i++,q++){const o=C.at(x0+i*st,z0+j*st,smp);hh[q]=o.h;hr[q]=o.rock;hi[q]=o.ice;hR[q]=o.r} const y0=hh[NG+1]; let v=0;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++,v++){ q=(j+1)*NG+i+1; const h=hh[q],dx=(hh[q+1]-hh[q-1])/(2*st),dz=(hh[q+NG]-hh[q-NG])/(2*st),l=1/Math.sqrt(dx*dx+dz*dz+1),x=x0+i*st,z=z0+j*st; P[v*3]=i*st;P[v*3+1]=h-y0;P[v*3+2]=j*st;N[v*3]=-dx*l;N[v*3+1]=l;N[v*3+2]=-dz*l; W[v*2]=x/5;W[v*2+1]=z/5; if(h<lo)lo=h;if(h>hiY)hiY=h;
    const s=stageAt(C.m,Math.min(hR[q],C.m.len-1)),nx=C.m.stages[s.i+1],t=nx&&hR[q]>nx.z-160?smooth(clamp((hR[q]-nx.z+160)/160,0,1)):0,cav=((hh[q+1]+hh[q-1]+hh[q+NG]+hh[q-NG])/4-h)/st,m=clamp(.35+f2(x*.03+9,z*.03)*.8+cav*1.2,0,1); tk.copy(GC[s.k][0]).lerp(GC[s.k][1],m); if(t)tk.lerp(tk2.copy(GC[nx.k][0]).lerp(GC[nx.k][1],m),t); tk.multiplyScalar(clamp(1-cav*.9,.66,1.08)); tk.toArray(K,v*3); M[v*2]=clamp(hr[q]*1.5+.44+(l<.72?(.72-l)*2.2:0),-.4,1.3); M[v*2+1]=clamp(hi[q]*2.4+.5,0,1.2) }
  const b=n*n,sk=size*.06+1; [k=>k,k=>N0*n+k,k=>k*n,k=>k*n+N0].forEach((f,e)=>{for(let k=0;k<n;k++){const a=f(k),d=b+e*n+k;for(let c=0;c<3;c++){P[d*3+c]=P[a*3+c]-(c===1?sk:0);N[d*3+c]=N[a*3+c];K[d*3+c]=K[a*3+c]}W[d*2]=W[a*2];W[d*2+1]=W[a*2+1];M[d*2]=M[a*2];M[d*2+1]=M[a*2+1]}}); for(const k in A)A[k].needsUpdate=true; g.boundingSphere.center.set(size/2,(lo+hiY)/2-y0,size/2); g.boundingSphere.radius=Math.hypot(size*.71,(hiY-lo)/2+sk); return y0 }

/* --- cho'qqi bayroqlari (Everestda haqiqatan bor) va marra --- */
const flagLine=(()=>{const p=[],c=['#1f5fc0','#f1f3f6','#c8201a','#1f8a4a','#e8b61c']; for(const s of [-1,1]){p.push([cyl(.04,.05,2.9,8),'#6b5a48',[s*5.4,1.45,0]]); for(const e of [-1,1]){let l=null;for(let i=0;i<=14;i++){const k=i/14,x=s*(5.4+k*3.2),y=mix(2.85,.35,k)-Math.sin(k*PI)*.25,z=e*k*4.2;if(l)p.push([box(.3,.24,.012),c[i%5],[(x+l[0])/2,(y+l[1])/2-.13,(z+l[2])/2],[.25*Math.sin(i),Math.atan2(-(z-l[2]),x-l[0]),0]]);l=[x,y,z]}}} return merge(p)})();
const finishGeo=merge([[cyl(.10,.13,5.6,10),'#4a3626',[0,2.6,0]],...Array.from({length:13},(_,i)=>[new T.ConeGeometry(.34,.8,3).rotateX(PI),['#e23b2e','#ffc526','#2f7fe0','#f4f6fa','#23a35a'][i%5],[1+i*1.6,4.7-Math.sin((i+.6)/13*PI)*.9,0],[0,0,0],[1,1,.12]]),...Array.from({length:22},(_,i)=>[new T.BoxGeometry(1.05,.03,.03),'#e9edf3',[.5+i,5.15-Math.sin((i+.5)/22*PI)*.9,0]])]);

/* --- osmon gumbazi: 360 daraja manzara --- */
const dome=()=>{ const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{a:{value:null},b:{value:null},k:{value:0},f:{value:0},h:{value:new T.Color()}},vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);}',fragmentShader:`precision highp float;varying vec3 v;uniform sampler2D a,b;uniform float k,f;uniform vec3 h;void main(){vec3 d=normalize(v);vec2 u=vec2(atan(d.x,-d.z)/6.2831853+.5,clamp(asin(clamp(d.y,-1.,1.))/2.1642083+.5,.002,.998));vec3 c=texture2D(a,u).rgb;if(k>0.)c=mix(c,texture2D(b,u).rgb,k);c=mix(c,h,f*(1.-.35*smoothstep(.0,.8,d.y)));gl_FragColor=vec4(c,1.);}`}),q=new T.Mesh(new T.SphereGeometry(10,48,24),m); q.frustumCulled=false; q.renderOrder=-10; return q };

const dotTex=tex(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffffcc');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64)});
const puffTex=tex(128,128,(c,w)=>{const r=rng(3);for(let i=0;i<46;i++){const a=r()*7,d=r()**.7*36,x=64+Math.cos(a)*d,y=64+Math.sin(a)*d,s=12+r()*18,g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'#ffffff40');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,w)}});
M3={T,V,col,U,bent,plain,rider,ik,merge,MAT,treeDepth,pose,S0,newTile,fillTile,HOUSE,WINDOWS,fbm,flagLine,finishGeo,dome,rockGeo,seracGeo,shape,lathe,box,cyl,ball,limb,tint,tex,dotTex,puffTex,noise,shadows:true};
}
