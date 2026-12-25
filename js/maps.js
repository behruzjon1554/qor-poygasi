// Xaritalar: cho'qqidan pastgacha bosqichlar. k: yer turi, sky: kun payti
const SKY={
  summit:{haze:'#dce9f6',sun:['#fff3dc',.92],amb:['#bcd6ff','#8fa9d6',.56],night:0},
  high:{haze:'#dfeaf6',sun:['#fff3dc',.92],amb:['#bcd6ff','#93acd8',.56],night:0},
  blue:{haze:'#e2ecf6',sun:['#fff1d6',.92],amb:['#c3daff','#9bb2da',.57],night:0},
  gold:{haze:'#f2dcc6',sun:['#ffd9a0',.95],amb:['#b9ccf5','#b79c9c',.52],night:0},
  dusk:{haze:'#e2bfb8',sun:['#ffb27a',.82],amb:['#a9b6ea','#a07f92',.52],night:.3},
  night:{haze:'#3b5788',sun:['#bcd0ff',.34],amb:['#6f8fdd','#3f5390',.40],night:1},
  dawn:{haze:'#e8cbc4',sun:['#ffc896',.84],amb:['#a9bdf0','#a68d9c',.54],night:.1},
};
const MAPS=[
  {id:'everest',name:'Everest',len:13440,end:3440,goal:'Namche qishlog‘i',seed:3,stages:[
    {n:'Everest cho‘qqisi',alt:8849,k:'ridge',sky:'summit',snow:.6,wind:1},
    {n:'Janubiy egar',alt:7906,k:'rocky',sky:'high',snow:.6,wind:.9},
    {n:'Lxotse devori',alt:7300,k:'face',sky:'gold',snow:.6,wind:.5},
    {n:'G‘arbiy sirk',alt:6400,k:'cwm',sky:'dusk',snow:1,wind:.4},
    {n:'Xumbu muzligi',alt:5900,k:'icefall',sky:'night',snow:.7,wind:.2},
    {n:'Bazaviy lager',alt:5364,k:'camp',sky:'dawn',snow:.6,wind:.2},
    {n:'Qarag‘ay o‘rmoni',alt:4000,k:'forest',sky:'blue',snow:1,wind:.1}]},
  {id:'chimyon',name:'Chimyon',len:6960,end:1600,goal:'Chimyon dam olish maskani',seed:8,stages:[
    {n:'Katta Chimyon cho‘qqisi',alt:3309,k:'ridge',sky:'blue',snow:.6,wind:.5},
    {n:'Qoyali yonbag‘ir',alt:2850,k:'rocky',sky:'gold',snow:.8,wind:.3},
    {n:'Archazor',alt:2300,k:'forest',sky:'night',snow:1,wind:.1},
    {n:'Dam olish maskani',alt:1800,k:'village',sky:'dawn',snow:1,wind:.1}]},
  {id:'elbrus',name:'Tungi Elbrus',len:9900,end:2350,goal:'Azau vodiysi',seed:14,stages:[
    {n:'G‘arbiy cho‘qqi',alt:5642,k:'cwm',sky:'night',snow:.7,wind:.8},
    {n:'Elbrus egari',alt:5350,k:'ridge',sky:'night',snow:.7,wind:1},
    {n:'Pastuxov qoyalari',alt:4700,k:'rocky',sky:'dawn',snow:1,wind:.5},
    {n:'Tog‘ boshpanasi',alt:3800,k:'camp',sky:'blue',snow:.6,wind:.3},
    {n:'Azau o‘rmoni',alt:2700,k:'forest',sky:'gold',snow:.9,wind:.1}]},
];
for(const m of MAPS){ const n=m.stages.length,w=Math.floor(m.len/CHUNK/n)*CHUNK; m.stages.forEach((s,i)=>{s.z=i*w; s.i=i}); }
const stageAt=(m,d)=>{let s=m.stages[0]; for(const q of m.stages)if(d>=q.z)s=q; return s};
const altAt=(m,d)=>{const s=stageAt(m,d),n=m.stages[s.i+1],a=n?n.alt:m.end,z=n?n.z:m.len; return Math.round(mix(s.alt,a,clamp((d-s.z)/(z-s.z),0,1)))};

/* Notekis yer. Xuddi shu formula grafikada (GLSL) ham bor, ikkalasi bir xil turishi shart */
const KICK=2.1, KLEN=20, DROP=1.6, OUT=26; // jar oldidagi tepalik va narigi tomon
const rollAt=d=>smooth(clamp((d-25)/90,0,1))*(1.05*Math.sin(d*.041)+.62*Math.sin(d*.089+1.3)+.26*Math.sin(d*.21+.7));
const tiltAt=d=>smooth(clamp((d-25)/90,0,1))*.06*Math.sin(d*.019+2);
const lipA=(x,a)=>.8*Math.sin(x*.8+a)+.4*Math.sin(x*2.1+a*2), lipB=(x,b)=>.8*Math.sin(x*.7+b)+.4*Math.sin(x*1.9+b*2);
const gapY=(d,a,b)=>{ if(d>b+OUT||d<a-KLEN)return 0; if(d<(a+b)/2){const t=clamp((d-a+KLEN)/KLEN,0,1);return KICK*t*t*(2-t)} return -DROP*(1-smooth(clamp((d-b)/OUT,0,1))) };
const ROLLGL=`uniform float uD;uniform vec4 uG;
float rk(float d){float t=clamp((d-25.)/90.,0.,1.);return t*t*(3.-2.*t);}
float gy(float d,vec2 g){if(d>g.y+${OUT}.||d<g.x-${KLEN}.)return 0.;if(d<(g.x+g.y)*.5){float t=clamp((d-g.x+${KLEN}.)/${KLEN}.,0.,1.);return ${KICK}*t*t*(2.-t);}return -${DROP}*(1.-smoothstep(0.,${OUT}.,d-g.y));}
float roll(float d,float x){float k=rk(d);return k*(1.05*sin(d*.041)+.62*sin(d*.089+1.3)+.26*sin(d*.21+.7))+clamp(x,-14.,14.)*k*.06*sin(d*.019+2.)+gy(d,uG.xy)+gy(d,uG.zw);}`;
// tiklik: 0 yotiqroq, 1 juda tik
const steepAt=(m,d)=>{const k=stageAt(m,d).k;return clamp(.42+.42*Math.sin(d*.0061+m.seed)+.2*Math.sin(d*.0137)+(k==='face'?.45:k==='camp'||k==='village'?-.25:0),0,1)*smooth(clamp(d/160,0,1))};

/* Yo'l: bir xil urug' (seed) hamma telefonda bir xil jar, muz va tuman beradi */
class Course{
  constructor(map,seed){ const r=rng(seed); this.m=map; this.gaps=[]; this.ice=[]; this.soft=[]; this.fogs=[];
    let z=250+r()*60; while(z<map.len-300){ const w=mix(15,24,clamp(z/6000,0,1))+r()*3,a=z,b=z+w; this.gaps.push([a,b]); const n=280+r()*230,f=b+OUT+40; if(n>270){ const L=[this.ice,this.soft][r()<.62?0:1],q=f+r()*60,l=26+r()*30; if(q+l<b+n-75)L.push([q,q+l]) } z=b+n }
    for(let f=500+r()*500;f<map.len-500;f+=1700+r()*900)this.fogs.push([f,f+380+r()*260,.72+r()*.28]) }
  gapAt(d,x=0){ for(const g of this.gaps){ if(d<g[0]-2)return null; if(d<g[1]+2&&d>g[0]+lipA(x,g[0])&&d<g[1]+lipB(x,g[1]))return g } return null }
  next(d){ return this.gaps.find(g=>g[1]>d) }
  near(L,d,n=2,back=34){ const out=L.filter(g=>g[1]>d-back).slice(0,n); while(out.length<n)out.push([-9e3,-9e3+1]); return out }
  on(L,d){ return L.some(g=>d>g[0]&&d<g[1]) }
  fog(d){ let v=0; for(const [a,b,k] of this.fogs)v=Math.max(v,k*smooth(clamp((d-a)/110,0,1))*smooth(clamp((b-d)/110,0,1))); return v }
  cross(d,x){ const c=Math.floor(d/CHUNK),e=c*CHUNK,s=stageAt(this.m,Math.max(0,e)),n=this.m.stages[s.i+1],z=e-d; if(n&&e>=0&&e+CHUNK>=n.z)return mix(M3.height(s.k,x,z),M3.height(n.k,x,z),smooth(clamp(-z/CHUNK,0,1))); return M3.height(s.k,x,z) }
  ground(d,x){ let y=this.cross(d,x)+rollAt(d)+clamp(x,-14,14)*tiltAt(d); for(const g of this.gaps){ if(g[0]-KLEN>d)break; if(g[1]+OUT>d)y+=gapY(d,g[0],g[1]) } return y }
}
