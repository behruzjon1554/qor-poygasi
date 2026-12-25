// 3D modellar: odam, archa, qoya, muz, tog' yonbag'ri, osmon
let M3; // buildModels() to'ldiradi
function buildModels(renderer){
const T=THREE, V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), col=c=>new T.Color(c).convertSRGBToLinear();

/* --- umumiy shader sozlamalari --- */
const U={bend:{value:new T.Vector2(0,.0012)},uD:{value:0},uG:{value:new T.Vector4(-9e3,-9e3,-9e3,-9e3)},uI:{value:new T.Vector4(-9e3,-9e3,-9e3,-9e3)},uN:{value:0},uL:{value:[0,1,2].map(()=>new T.Vector4(0,0,0,0))}},bend=U.bend;
const LAMP=`uniform float uN;uniform vec4 uL[3];varying vec3 vWP;
vec3 lamp(vec3 c){vec3 s=vec3(0.);if(uN>.02)for(int i=0;i<3;i++){vec3 v=vWP-uL[i].xyz;float f=-v.z;float r=length(vec2(v.x,(v.y+f*.07)*1.25));float k=smoothstep(1.,.0,r/(1.5+max(f,0.)*.42))*smoothstep(-1.5,3.,f)/(1.+f*f*.0016);s+=c*vec3(1.,.88,.66)*k*uL[i].w*.62;}return s;}\n`;
// o: {roll: yer bilan birga to'lqinlanadi, key}
const VERT=(s,o,depth)=>{ s.uniforms.bend=U.bend; s.uniforms.uD=U.uD; s.uniforms.uG=U.uG; if(!depth){s.uniforms.uN=U.uN;s.uniforms.uL=U.uL}
  s.vertexShader='uniform vec2 bend;varying vec3 vWP;\n'+(o.roll?ROLLGL+'\n'+(o.cz?'attribute float cz;\n':''):'')+(o.det?'varying vec3 vOP,vON;\n':'')+s.vertexShader.replace('#include <project_vertex>',`
  vec4 wP=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  wP=instanceMatrix*wP;
  #endif
  wP=modelMatrix*wP;
  ${o.roll?`float dd=uD-wP.z;wP.y+=roll(${o.cz?'uD-(modelMatrix*vec4(0.,0.,cz,1.)).z':'dd'},wP.x);
  ${depth||o.flat?'':'{float e=.6;vNormal=normalize(vNormal+(viewMatrix*vec4(-(roll(dd,wP.x+e)-roll(dd,wP.x-e))/(2.*e),0.,(roll(dd+e,wP.x)-roll(dd-e,wP.x))/(2.*e),0.)).xyz);}'}`:''}
  ${o.det?'vOP=position;vON=normal;':''}vWP=wP.xyz;
  vec4 mvPosition=${o.pt?'modelViewMatrix*vec4(transformed,1.)':'viewMatrix*wP'};
  ${depth?'':'{float bd=max(0.,-mvPosition.z-9.);mvPosition.x+=bd*bd*bend.x;mvPosition.y-=bd*bd*bend.y;}'}
  gl_Position=projectionMatrix*mvPosition;
  ${o.cz?'{float cd=uD-(modelMatrix*vec4(0.,0.,cz,1.)).z;if((cd>uG.x-3.&&cd<uG.y+3.)||(cd>uG.z-3.&&cd<uG.w+3.))gl_Position=vec4(2.,2.,2.,0.);}':''}`).replace('#include <worldpos_vertex>','vec4 worldPosition=wP;') };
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
  s.fragmentShader='uniform sampler2D dn,dt;uniform vec4 TK;uniform mat3 normalMatrix;varying vec3 vOP,vON;\n'+s.fragmentShader.replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>\n{${TRI}normal=normalize(normal+normalMatrix*tq*TK.y);float ts=texture2D(dt,tp.zy*.7).r*tw.x+texture2D(dt,tp.xz*.7).r*tw.y+texture2D(dt,tp.xy*.7).r*tw.z;diffuseColor.rgb*=1.+(ts-.42)*TK.z;}`);
  LIT(s,`{float rm=1.-max(0.,dot(normalize(normal),normalize(vViewPosition)));rm*=rm*rm;outgoingLight+=(ambientLightColor*.5+.05)*rm*TK.w*diffuseColor.rgb*2.;${extra}}`) }; m.customProgramCacheKey=()=>'d'+extra.length+JSON.stringify(o); return m };
const snowMat=(m,o)=>{ m.onBeforeCompile=s=>{ VERT(s,o); s.uniforms.dt={value:dirtT}; s.uniforms.uI=U.uI;
  s.fragmentShader=(o.roll?'uniform float uD;uniform vec4 uG;':'')+'uniform vec4 uI;uniform sampler2D dt;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\nfloat rim=0.,iceK=0.;${o.roll?`{float d=uD-vWP.z,x=vWP.x;
   vec4 L=vec4(uG.x+.8*sin(x*.8+uG.x)+.4*sin(x*2.1+uG.x*2.),uG.y+.8*sin(x*.7+uG.y)+.4*sin(x*1.9+uG.y*2.),uG.z+.8*sin(x*.8+uG.z)+.4*sin(x*2.1+uG.z*2.),uG.w+.8*sin(x*.7+uG.w)+.4*sin(x*1.9+uG.w*2.));
   if((d>L.x&&d<L.y)||(d>L.z&&d<L.w))discard; rim=max(smoothstep(1.5,.0,min(abs(d-L.x),abs(d-L.y))),smoothstep(1.5,.0,min(abs(d-L.z),abs(d-L.w))));
   float w=(texture2D(dt,vUv*.33).r-.42)*22.;iceK=max(smoothstep(0.,3.,d-uI.x+w*.4)*smoothstep(0.,3.,uI.y-d+w*.4),smoothstep(0.,3.,d-uI.z+w*.4)*smoothstep(0.,3.,uI.w-d+w*.4))*smoothstep(8.6,7.,abs(x)+w*.25);}`:''}
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.62,.80)*(.75+.6*texture2D(dt,vUv*.9).r),iceK*.85);`).replace('#include <normal_fragment_maps>',`
   float nr=clamp(1.-(vViewPosition.z-4.)/34.,0.,1.);vec3 mN=texture2D(normalMap,vUv).xyz*2.-1.;vec3 mF=texture2D(normalMap,vUv.yx*5.).xyz*2.-1.;vec3 mL=texture2D(normalMap,vUv*vec2(.31,.25)+.3).xyz*2.-1.;mN.xy=(mN.xy*.5+mF.xy*.26*nr+mL.xy*.85)*(1.-iceK*.8);normal=perturbNormal2Arb(-vViewPosition,normal,mN,faceDirection);
   diffuseColor.rgb*=.93+.16*texture2D(dt,vUv*.5).r;`).replace('#include <specularmap_fragment>','float specularStrength=1.+iceK*5.;');
  LIT(s,`{vec2 g=vUv*95.;vec2 id=floor(g);float e=hs(id),f=length(fract(g)-.5);float tw=pow(max(0.,sin(e*90.+vViewPosition.x*2.2+vViewPosition.z*1.7)),18.);outgoingLight+=directLight.color*step(.90,e)*smoothstep(.42,.1,f)*tw*nr*1.5;outgoingLight+=vec3(.30,.52,.95)*rim*uN*.55;}`) }; m.customProgramCacheKey=()=>'s'+JSON.stringify(o); return m };
const cv=tex(256,256,(c,w,h)=>{ // archa shoxi: ignabarglar va ustidagi qor
  const r=rng(8);c.lineCap='round'; const twig=(x,y,a,l,d)=>{c.strokeStyle='#3b2c1e';c.lineWidth=d?2:5;c.beginPath();c.moveTo(x,y);const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l;c.lineTo(X,Y);c.stroke();const n=l/2.1|0;for(let i=2;i<n;i++){const k=i/n,px=mix(x,X,k),py=mix(y,Y,k);for(const s of [-1,1]){const q=a+s*(.75+r()*.35),L=(d?13:15)*(1.05-k*.5)*(.8+r()*.4),g=30+r()*46;c.strokeStyle=`rgb(${g*.42|0},${g+16|0},${g*.62|0})`;c.lineWidth=2.1;c.beginPath();c.moveTo(px,py);c.lineTo(px+Math.cos(q)*L,py+Math.sin(q)*L);c.stroke()}}
    for(let i=1;i<n;i+=1.5){const k=i/n;if(r()<.3)continue;const g=222+r()*33;c.fillStyle=`rgba(${g-10|0},${g-3|0},${Math.min(255,g+8)|0},.93)`;c.beginPath();c.ellipse(mix(x,X,k)+(r()-.5)*7,mix(y,Y,k)+(r()-.5)*7,3+r()*5,2+r()*3.4,r()*3,0,7);c.fill()}};
  for(let i=8;i>=0;i--){const y=h-12-i*24;for(const s of [-1,1])twig(w/2,y,-PI/2+s*(1.02-i*.035),(112-i*9.5)*(.86+r()*.2),1)} twig(w/2,h,-PI/2,h-12,0)},{anisotropy:4});
const R1={roll:1},RC={roll:1,cz:1};
const ph=o=>new T.MeshPhongMaterial({vertexColors:true,...o}), snowO={normalMap:snowN,normalScale:new T.Vector2(1,1),specular:col('#5f739a'),shininess:24}, bodyO={side:T.DoubleSide,specular:'#14171d',shininess:16}, iceO={specular:'#9fc4e6',shininess:80};
const MAT={ // yer bilan birga harakatlanadiganlar
  snow:snowMat(ph(snowO),R1), body:detail(ph(bodyO),[.42,.85,.95,.35],'',RC), ice:detail(ph(iceO),[.34,.6,.35,1.0],'outgoingLight+=diffuseColor.rgb*ambientLightColor*.3;',RC),
  tree:bent(new T.MeshLambertMaterial({map:cv,alphaTest:.42,side:T.DoubleSide,vertexColors:true}),{...RC,flat:1}), glow:bent(new T.MeshBasicMaterial({vertexColors:true}),{...RC,flat:1,raw:1}),
  // o'z holicha turadiganlar
  solid:detail(ph(bodyO),[.42,.85,.95,.35]), wall:detail(ph({...bodyO,specular:'#33506e'}),[.16,1.1,.7,.5]),
  cloth:detail(ph({specular:'#1a1e26',shininess:18}),[2.4,.30,.26,.55]), gloss:bent(ph({specular:'#c8d4e8',shininess:120,side:T.DoubleSide})), skin:bent(ph({specular:'#2a1a14',shininess:24})), shine:bent(new T.MeshBasicMaterial({vertexColors:true}),{raw:1}),
};
const plain=(o,k={raw:1})=>bent(new T.MeshBasicMaterial(o),k);
const dep=(o,k)=>{const m=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,...o});m.onBeforeCompile=s=>VERT(s,k,true);m.customProgramCacheKey=()=>'z'+JSON.stringify(k)+!!o.map;m.isMeshBasicMaterial=true;return m}; // isMesh…: three.js shunda viewMatrix'ni yuboradi
const DEPTH={body:dep({},RC),ice:dep({},RC),tree:dep({map:cv,alphaTest:.42,side:T.DoubleSide},RC)};

/* --- archa: qavat-qavat, qor bosgan shoxlar --- */
const wood=col('#4a3626'), snowC=col('#f4f8ff'), snowS=col('#cfdcf2'), dark=col('#122f22'), leaf=col('#2a5a3c');
function spruce(seed,h,R,load){ const r=rng(seed),P=[],Nn=[],U=[],C=[],I=[],k=new T.Color(),tiers=Math.max(6,Math.round(h*1.75)),x=V(),d=V(),sd=V(),up=V();
  for(let t=0;t<tiers;t++){ const f=t/(tiers-1),y=mix(h*.12,h*.95,f**.9),L=R*1.16*(1-f)**.8+.16,n=Math.round(mix(10,5,f)),off=r()*7;
    for(let i=0;i<n;i++){ const a=off+(i+(r()-.5)*.55)/n*2*PI,l=L*(.8+r()*.42),dr=mix(-.36,.5,f**1.6)-r()*.16,w=l*(.44+r()*.1),o=P.length/3,sh=clamp(.62+load*.5+(r()-.5)*.22-(1-f)*.08,0,1.12);
      d.set(Math.cos(a),0,Math.sin(a)); sd.set(-d.z,(r()-.5)*.35,d.x).normalize();
      for(let q=0;q<4;q++){ const v=q/3,s=v*l,yy=y+s*dr-(v*v)*l*.24+.05; for(const e of [-1,0,1]){ x.copy(d).multiplyScalar(s).addScaledVector(sd,e*w).setY(yy+sd.y*e*w-Math.abs(e)*w*.34); P.push(x.x,x.y,x.z); up.copy(d).multiplyScalar(.75).addScaledVector(sd,e*.35).setY(.8).normalize(); Nn.push(up.x,up.y,up.z); U.push((e+1)/2,v); const c=sh*mix(.42,1,v); C.push(c,c,c) } }
      for(let q=0;q<3;q++)for(let e=0;e<2;e++){ const p=o+q*3+e; I.push(p,p+1,p+3,p+1,p+4,p+3) } } }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(new Float32Array(P),3)); g.setAttribute('normal',new T.BufferAttribute(new Float32Array(Nn),3)); g.setAttribute('color',new T.BufferAttribute(new Float32Array(C),3)); g.setAttribute('uv',new T.BufferAttribute(new Float32Array(U),2)); g.setIndex(I); g.needUV=true;
  const core=shape(new T.ConeGeometry(R*.42,h*.8,9,6),v=>{v.y+=h*.52;const q=1+(noise(v.x*5+seed,v.y*3,v.z*5))*.5;v.x*=q;v.z*=q},(c,a,b,e,nx,ny)=>c.copy(dark).multiplyScalar(.55+.4*r()));
  g.solid=merge([[core],[cyl(.05,h*.03+.05,h*.9,8),'#4a3626',[0,h*.42,0]],[lathe([[.8*R,-.02],[.6*R,.12],[.3*R,.24],[0,.28]],12),'#eef4ff']]); return g }
function juniper(seed,h,R){ const r=rng(seed),g=shape(new T.IcosahedronGeometry(1,3),v=>{const n=1+fbm(v.x*2.2+seed,v.y*2.2,v.z*2.2)*.75;const k=(v.y+1)/2;v.multiplyScalar(n);v.x*=R*(1.15-k*.7);v.z*=R*(1.15-k*.7);v.y=v.y*h*.5+h*.56},(k,x,y,z,nx,ny)=>k.copy(dark).lerp(leaf,clamp(.4+r()*.7,0,1)).lerp(snowC,clamp(ny*1.5-.25+(r()-.5)*.5,0,1)));
  return merge([[g],[cyl(.09,.17,h*.4,7),'#5a4230',[0,h*.16,0]]]) }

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
    H.hand[j].lerp(tgt,1-Math.exp(-dt*(s.flip||f?20:12))); pol.set(-.7,-.6,g*.25); ik(H.arms[j],sho,H.hand[j],pol) }
}

/* ================= TOG' YONBAG'RI ================= */
const HALF=WIDE+.6;
const SIDE={ // yo'l chetidan e metr narida balandlik; s: chap -1, o'ng 1
  ridge:(e,s)=>.35*Math.exp(-((e-.9)**2)*2)-.42*Math.max(0,e-1.2)**1.28, rocky:e=>.9*(1-Math.exp(-e/1.6))+e*.36, face:(e,s)=>s<0?.5*(1-Math.exp(-e))+e*1.05:.3*Math.exp(-((e-.9)**2)*2)-.5*Math.max(0,e-1.2)**1.15,
  cwm:e=>.6*(1-Math.exp(-e/2))+e*.05+Math.max(0,e-12)**1.25*.62, icefall:e=>1.1*(1-Math.exp(-e/1.2))+e*.24, camp:e=>.5*(1-Math.exp(-e/2))+e*.1, forest:e=>1.0*(1-Math.exp(-e/1.8))+e*.17, village:e=>.5*(1-Math.exp(-e/2))+e*.07 };
const ROUGH={ridge:.7,rocky:1.5,face:.7,cwm:.6,icefall:1.3,camp:.8,forest:.7,village:.35};
const per=(x,z,f)=>{ // z bo'yicha 60 m da takrorlanadigan shovqin
  const a=z/CHUNK*2*PI; return fbm(x*.09*f+7,Math.cos(a)*1.5*f+5,Math.sin(a)*1.5*f)};
const height=(k,x,z)=>{const e=Math.abs(x)-HALF; if(e<=0){const q=z/CHUNK*2*PI;return noise(x*.16+7,Math.cos(q)*1.3+5,Math.sin(q)*1.3)*.2*smooth(clamp(-e/2.2,0,1))+.55*smooth(clamp((Math.abs(x)-HALF+2.6)/2.6,0,1));} return .55*Math.exp(-e/2)+SIDE[k](e,Math.sign(x))+per(x,z,1.6)*ROUGH[k]*2.2*Math.min(1,e/6)};
const GROUND={ridge:['#ffffff','#e6eefa'],rocky:['#ffffff','#dfe7f2'],face:['#e3f1fb','#a9d2ea'],cwm:['#ffffff','#e4eefb'],icefall:['#eaf5fd','#a6d3ea'],camp:['#fbf9f6','#cfc9c2'],forest:['#ffffff','#e6edf9'],village:['#ffffff','#e6edf9']};
const XS=(()=>{const a=[];for(const x of [6.6,HALF,8.3,9,10,11.4,13.4,16,19,23,28,35,45,62,85])a.push(x);return [...a.map(x=>-x).reverse(),-5.4,-4.2,-3,-1.8,-.6,.6,1.8,3,4.2,5.4,...a]})();
const decoTrees=[spruce(21,6.2,1.5,.5),spruce(22,7.6,1.7,.65),spruce(23,5.2,1.35,.8),spruce(24,8.6,1.8,.45),juniper(5,3.6,1.3),juniper(9,2.8,1.35)];
const decoRocks=[rockGeo(11,1.5,1.5,1.3,.45,2),rockGeo(12,1.2,2.4,1.2,.5,2),rockGeo(15,2.1,1.3,1.6,.4,2)], decoIce=[seracGeo(21,2.2,3.6,2),seracGeo(22,2.6,2.6,2.4),seracGeo(25,1.6,4.8,1.6)];
const tent=c=>{const g=shape(new T.SphereGeometry(1.5,16,8,0,2*PI,0,PI/2),v=>{v.x*=1.25;v.y*=.82},(k,x,y,z)=>k.copy(col(c)).multiplyScalar(Math.abs(Math.abs(x*.8)-Math.abs(z))<.09?.55:.85+.15*noise(x*3,y*3,z*3)));return merge([[g],[new T.CircleGeometry(.5,14),'#2a2320',[0,.42,1.44],[-.28,0,0],[1,1,1]]])};
const TENTS=['#e8a21a','#d9501e','#e8b61c','#2f6fb0'].map(tent);
const HOUSE=merge([[box(5,2.7,4.4),'#7a4a2c',[0,1.35,0]],...Array.from({length:8},(_,i)=>[box(5.06,.05,4.46),'#5d3620',[0,.3+i*.32,0]]),[box(5.3,.7,4.7),'#777068',[0,.2,0]],[new T.CylinderGeometry(2.86,2.86,4.4,3).rotateX(-PI/2),'#7a4a2c',[0,3.05,0],[0,0,0],[.87,.72,1]],
  ...[-1,1].map(s=>[shape(new T.BoxGeometry(3.6,.42,5.6,8,2,8),v=>{v.y+=fbm(v.x*.8,s*4,v.z*.8)*.1;if(Math.abs(v.x)>1.6||Math.abs(v.z)>2.6)v.y-=.08},k=>k.copy(snowC)),0,[s*1.5,3.55,0],[0,0,-s*.62]]),[box(.7,1.9,.7),'#6d6862',[1.3,4.5,-.9]],[box(.86,.22,.86),'#f4f8ff',[1.3,5.5,-.9]],[box(1,1.9,.1),'#3f2415',[0,1.0,2.24]],[box(5.6,.12,1.2),'#5d3620',[0,.5,2.7]]]);
const WINDOWS=merge([[-1.6,1.5,2.23,0],[1.6,1.5,2.23,0],[2.53,1.5,-.8,PI/2],[2.53,1.5,.9,PI/2],[-2.53,1.5,0,PI/2],[0,3.45,2.24,0]].map(([x,y,z,r])=>[box(.85,.85,.05),'#ffca6b',[x,y,z],[0,r,0]]));
const a1c=new T.Color();
// a turidan b turiga o'tadigan 60 m bo'lak. Mahalliy z: 0 dan -60 gacha
function chunk(a,b,seed,first){ const r=rng(seed),nz=24,nx=XS.length,P=new Float32Array((nz+1)*nx*3),C=new Float32Array((nz+1)*nx*3),U=new Float32Array((nz+1)*nx*2),I=[],k=new T.Color(),ca=GROUND[a].map(col),cb=GROUND[b].map(col);
  const Hh=(x,z)=>a===b?height(a,x,z):mix(height(a,x,z),height(b,x,z),smooth(clamp(-z/CHUNK,0,1))); let q=0;
  for(let j=0;j<=nz;j++)for(let i=0;i<nx;i++,q++){ const x=XS[i],z=-CHUNK*j/nz,f=a===b?0:-z/CHUNK,n=clamp(per(x*1.7,z,3)*1.6+.3+(Math.abs(x)>HALF?.12:-.15),0,1); P.set([x,Hh(x,z),z],q*3); k.copy(ca[0]).lerp(ca[1],n); if(f)k.lerp(a1c.copy(cb[0]).lerp(cb[1],n),f); k.toArray(C,q*3); U.set([x/5,-z/5],q*2) }
  for(let j=0;j<nz;j++)for(let i=0;i<nx-1;i++){const p=j*nx+i;I.push(p,p+1,p+nx,p+1,p+nx+1,p+nx)}
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.BufferAttribute(P,3)); g.setAttribute('color',new T.BufferAttribute(C,3)); g.setAttribute('uv',new T.BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals();
  // chetlardagi normallar tekis ulansin
  const nn=g.attributes.normal; if(a===b)for(let i=0;i<nx;i++){const e=nz*nx+i;v0.set(nn.getX(i)+nn.getX(e),nn.getY(i)+nn.getY(e),nn.getZ(i)+nn.getZ(e)).normalize();nn.setXYZ(i,v0.x,v0.y,v0.z);nn.setXYZ(e,v0.x,v0.y,v0.z)}
  const solid=[],ice=[],glow=[],green=[],free=[],ok=(x,z,d)=>free.every(f=>Math.hypot(f[0]-x,f[1]-z)>f[2]+d)&&(free.push([x,z,d]),true);
  const scatter=(n,min,max,pow,size,fn)=>{min+=2.8;max+=3;for(let i=0,c=0;i<n*5&&c<n;i++){const s=r()<.5?-1:1,x=s*(min+r()**pow*(max-min)),z=-1.5-r()*(CHUNK-3);if(!ok(x,z,size))continue;c++;fn(x,Hh(x,z),z,s)}};
  const put=(L,g,x,y,z,ry,s,rx=0)=>L.push([g,0,[x,y,z],[rx,ry,0],s,z]);
  const rocks=(n,s0,s1,min=6.6,max=30)=>scatter(n,min,max,1.5,1.6,(x,y,z)=>put(solid,decoRocks[r()*3|0],x,y-.3,z,r()*7,s0+r()*(s1-s0)));
  const trees=(n,min=7.4,max=46)=>scatter(n,min,max,1.35,1.5,(x,y,z)=>{const g=decoTrees[r()*6|0],ry=r()*7,q=.75+r()*.65;if(g.solid){put(green,g,x,y-.15,z,ry,q);put(solid,g.solid,x,y-.15,z,ry,q)}else put(solid,g,x,y-.15,z,ry,q)});
  const kd=r()<.5&&a!==b?a:b;
  if(kd==='ridge')rocks(9,.35,.9,6,12); if(kd==='rocky'){rocks(20,.6,2.3);if(first===2)trees(3,14)} if(kd==='face'){scatter(9,6.4,20,1.4,1.8,(x,y,z,s)=>s<0&&put(ice,decoIce[r()*3|0],x,y-.5,z,r()*7,.5+r()*.7));rocks(3,.4,1)} if(kd==='cwm'){scatter(5,8,24,1.3,2.4,(x,y,z)=>put(ice,decoIce[r()*3|0],x,y-.6,z,r()*7,.5+r()*.8));rocks(6,.6,2.6,16,40)}
  if(kd==='icefall')scatter(26,6.6,30,1.4,1.7,(x,y,z)=>put(ice,decoIce[r()*3|0],x,y-.5,z,r()*7,.6+r()*1.15));
  if(kd==='camp'){scatter(7,8.5,20,1.2,2.6,(x,y,z)=>put(solid,TENTS[r()*4|0],x,y-.12,z,r()*7,.9+r()*.3));rocks(20,.3,1.1,6.4,36)}
  if(kd==='forest'){trees(34);rocks(5,.4,1.1)}
  if(kd==='village'){scatter(4,13,24,1,5,(x,y,z,s)=>{const ry=s*-(PI/2-.45)+(r()-.5)*.4;put(solid,HOUSE,x,y-.5,z,ry,1);put(glow,WINDOWS,x,y-.5,z,ry,1)});trees(15)}
  const parts=[[g,'snow'],[solid.length&&merge(solid),'body'],[ice.length&&merge(ice),'ice'],[glow.length&&merge(glow),'glow'],[green.length&&merge(green),'tree']]; return Object.fromEntries(parts.map(([g,m])=>[m,g||null])) }


/* --- cho'qqi bayroqlari (Everestda haqiqatan bor) va marra --- */
const flagLine=(()=>{const p=[],c=['#1f5fc0','#f1f3f6','#c8201a','#1f8a4a','#e8b61c']; for(const s of [-1,1]){p.push([cyl(.04,.05,2.9,8),'#6b5a48',[s*5.4,1.45,0]]); for(const e of [-1,1]){let l=null;for(let i=0;i<=14;i++){const k=i/14,x=s*(5.4+k*3.2),y=mix(2.85,.35,k)-Math.sin(k*PI)*.25,z=e*k*4.2;if(l)p.push([box(.3,.24,.012),c[i%5],[(x+l[0])/2,(y+l[1])/2-.13,(z+l[2])/2],[.25*Math.sin(i),Math.atan2(-(z-l[2]),x-l[0]),0]]);l=[x,y,z]}}} return merge(p)})();
const finishGeo=merge([...[-1,1].flatMap(s=>[[cyl(.16,.2,5.6,10),'#4a3626',[s*8.4,2.6,0]],[rockGeo(5,.9,.9,.9,.5,2),0,[s*8.4,0,0]]]),[new T.CylinderGeometry(.14,.14,17.4,10).rotateZ(PI/2),'#4a3626',[0,5.2,0]],...Array.from({length:21},(_,i)=>[new T.ConeGeometry(.34,.8,3).rotateX(PI),['#e23b2e','#ffc526','#2f7fe0','#f4f6fa','#23a35a'][i%5],[-8+i*.8,4.72,0],[0,0,0],[1,1,.12]])]);

const backdrop=()=>{ const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,fog:false,uniforms:{a:{value:null},b:{value:null},k:{value:0},f:{value:0},h:{value:new T.Color()},r:{value:new T.Vector4(0,0,1,1)}},vertexShader:'varying vec2 u;uniform vec4 r;void main(){u=uv*r.zw+r.xy;gl_Position=vec4(position.xy,1.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D a,b;uniform float k,f;uniform vec3 h;void main(){vec3 c=texture2D(a,u).rgb;if(k>0.)c=mix(c,texture2D(b,u).rgb,k);c=mix(c,h,f*(1.-.35*smoothstep(.5,1.,u.y)));gl_FragColor=vec4(c,1.);}'}),q=new T.Mesh(new T.PlaneGeometry(2,2),m); q.frustumCulled=false; q.renderOrder=-10; return q };

const dotTex=tex(64,64,c=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffffcc');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64)});
const puffTex=tex(128,128,(c,w)=>{const r=rng(3);for(let i=0;i<46;i++){const a=r()*7,d=r()**.7*36,x=64+Math.cos(a)*d,y=64+Math.sin(a)*d,s=12+r()*18,g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,'#ffffff40');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,w,w)}});
M3={T,V,col,U,bend,bent,plain,merge,MAT,DEPTH,pose,chunk,height,per,fbm,flagLine,finishGeo,backdrop,rockGeo,shape,lathe,box,cyl,ball,limb,tint,tex,dotTex,puffTex,noise,shadows:true};
}
