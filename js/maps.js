// Tog'lar: cho'qqi uchidan pastgacha butun tog' ochiq: istalgan tomonga tushsa bo'ladi
const SKY={ // haze: tuman rangi, sun/amb: yorug'lik, night: qorong'ilik
  first:{haze:'#4a6088',sun:['#ffa85a',1.25],amb:['#86a8e4','#4a5a8c',.56],night:.35,sel:.16},
  day:{haze:'#b9d2ec',sun:['#fff3df',.95],amb:['#b9d3ff','#8fa6cf',.52],night:0,sel:.5},
  gold:{haze:'#c8b6b0',sun:['#ffcf8d',1.12],amb:['#9fb8ea','#8d7f94',.46],night:0,sel:.3},
  dusk:{haze:'#6b6a94',sun:['#ff9a62',1.05],amb:['#7f90d4','#5b5380',.46],night:.5,sel:.16},
  night:{haze:'#14284d',sun:['#b9ccff',.36],amb:['#5f7fd0','#2c3f76',.40],night:1,sel:.7},
  dawn:{haze:'#b7a5b8',sun:['#ffbd85',1.05],amb:['#9fb2ea','#8a7796',.48],night:.12,sel:.24},
  blue:{haze:'#c3d8ec',sun:['#fff1d8',.95],amb:['#c0d8ff','#94abd6',.55],night:0,sel:.55},
};
// deg: o'rtacha tiklik
const MAPS=[
  {id:'everest',name:'Everest',end:3440,goal:'Namche qishlog‘i',seed:3,stages:[
    {n:'Everest cho‘qqisi',alt:8849,k:'ridge',sky:'first',deg:27.2,snow:.6,wind:1},
    {n:'Janubiy qirra',alt:8350,k:'rib',sky:'gold',deg:24.8,snow:.6,wind:.9},
    {n:'Lxotse devori',alt:7800,k:'face',sky:'day',deg:33.6,snow:.7,wind:.6},
    {n:'G‘arbiy sirk',alt:6650,k:'cwm',sky:'dusk',deg:14.4,snow:1,wind:.4},
    {n:'Xumbu muzligi',alt:6050,k:'icefall',sky:'night',deg:20.8,snow:.7,wind:.2},
    {n:'Bazaviy lager',alt:5364,k:'camp',sky:'dawn',deg:16.8,snow:.6,wind:.3},
    {n:'Qarag‘ay o‘rmoni',alt:4200,k:'forest',sky:'blue',deg:16.0,snow:1,wind:.1}]},
  {id:'chimyon',name:'Chimyon',end:1600,goal:'Chimyon dam olish maskani',seed:8,stages:[
    {n:'Katta Chimyon cho‘qqisi',alt:3309,k:'ridge',sky:'day',deg:24.0,snow:.6,wind:.7},
    {n:'Qoyali yonbag‘ir',alt:2850,k:'rib',sky:'gold',deg:22.4,snow:.8,wind:.4},
    {n:'Archazor',alt:2350,k:'forest',sky:'night',deg:17.6,snow:1,wind:.1},
    {n:'Dam olish maskani',alt:1900,k:'village',sky:'dawn',deg:12.0,snow:1,wind:.1}]},
  {id:'elbrus',name:'Tungi Elbrus',end:2350,goal:'Azau vodiysi',seed:14,stages:[
    {n:'G‘arbiy cho‘qqi',alt:5642,k:'ridge',sky:'night',deg:24.0,snow:.7,wind:.9},
    {n:'Elbrus egari',alt:5250,k:'face',sky:'first',deg:27.2,snow:.7,wind:.8},
    {n:'Pastuxov qoyalari',alt:4500,k:'rib',sky:'gold',deg:21.6,snow:1,wind:.5},
    {n:'Tog‘ boshpanasi',alt:3750,k:'camp',sky:'day',deg:16.0,snow:.6,wind:.3},
    {n:'Azau o‘rmoni',alt:2850,k:'forest',sky:'dusk',deg:16.0,snow:.9,wind:.1}]},
];
/* shovqin */
const h2=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
const n2=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return mix(mix(h2(i,j),h2(i+1,j),a),mix(h2(i,j+1),h2(i+1,j+1),a),b)*2-1};
const f2=(x,y)=>n2(x,y)*.55+n2(x*2.1+7,y*2.1)*.28+n2(x*4.4,y*4.4+3)*.17, rg=(x,y)=>1-Math.abs(n2(x,y));


// aylana bo'yicha takrorlanadigan shovqin: tog'ni aylanib chiqsa ham ulanish joyi bilinmaydi
const np=(u,per,v)=>{const a0=Math.floor(u),j=Math.floor(v),f=u-a0,g=v-j,a=f*f*(3-2*f),b=g*g*(3-2*g),i=((a0%per)+per)%per,k=(i+1)%per;return mix(mix(h2(i,j),h2(k,j),a),mix(h2(i,j+1),h2(k,j+1),a),b)*2-1};
// bo'yiga cho'zilgan qirralar: to'lqin kengligi balandlikka qarab deyarli o'zgarmaydi
const ang=(u,r,c,v,s)=>{const k=Math.log2(Math.max(r,40)/40),i=Math.floor(k),f=k-i,n=c<<i,a=np(u*n+s,n,v+s*7),b=np(u*n*2+s,n*2,v+s*7);return mix(a,b,f*f*(3-2*f))};
// har bosqich yuzasi: big/mid katta qirralar (m), flute ariqlar, bump do'nglar, rock qoya, ice muz, crev yoriq ulushi
const FACE={ridge:{crag:30,big:52,mid:15,flute:4.2,bump:1.2,rock:.10,ice:-.3,crev:.25},rib:{crag:40,big:58,mid:20,flute:4.6,bump:1.4,rock:.20,ice:-.25,crev:.2},face:{crag:26,big:40,mid:12,flute:4.4,bump:1.1,rock:.03,ice:.02,crev:.35},cwm:{crag:30,big:60,mid:16,flute:2,bump:1.7,rock:-.06,ice:-.05,crev:.85},icefall:{crag:22,big:34,mid:16,flute:2.6,bump:2.5,rock:-.42,ice:.16,crev:.92},camp:{crag:28,big:42,mid:14,flute:1.6,bump:1.8,rock:.10,ice:-.3,crev:.4},forest:{crag:24,big:48,mid:14,flute:1.8,bump:1.7,rock:-.16,ice:-.4,crev:.45},village:{crag:7,big:22,mid:8,flute:1,bump:1.3,rock:-.34,ice:-.5,crev:.4}};
const FK=['crag','big','mid','flute','bump','rock','ice','crev'];

// g'adir-budur qoya: o'tkir qirrali, yemirilgan tosh shakli. 0..1
const crag=(x,y)=>{let s=0,a=.52,w=1; for(let i=0;i<5;i++){let n=1-Math.abs(n2(x,y))*1.25;n=n<0?0:n*n;s+=a*n*w;w=Math.min(1,n*1.55);const t=.8*x-.6*y;y=(.6*x+.8*y)*2.07+5.1;x=t*2.07+17.3;a*=.47} return s};

/* ---------- balandlik jadvali: cho'qqidan uzoqlik (r) bo'yicha ---------- */
const DS=4;
for(const m of MAPS){ let z=0; m.stages.forEach((s,i)=>{const nx=m.stages[i+1];s.i=i;s.z=z;s.drop=s.alt-(nx?nx.alt:m.end);s.L=Math.round(s.drop/Math.tan(s.deg*PI/180));z+=s.L}); m.len=z }
const stageAt=(m,d)=>{let s=m.stages[0]; for(const q of m.stages)if(d>=q.z)s=q; return s};
function buildPath(m){ if(m.A)return m.A; const n=Math.ceil((m.len+9000)/DS),A=m.A=new Float32Array(n),t=d=>{const s=stageAt(m,clamp(d,0,m.len-1)),nx=m.stages[s.i+1],a=Math.tan(s.deg*PI/180),b=nx?Math.tan(nx.deg*PI/180):a;return d>=m.len?.05*Math.exp(-(d-m.len)/300)+.02:nx&&d>nx.z-160?mix(a,b,smooth((d-nx.z+160)/160)):a}; let y=0; const raw=new Float64Array(n); for(let i=0;i<n;i++){raw[i]=y;y+=t(i*DS)*DS*(1+.18*n2(i*DS/130+m.seed,3))} const k=(m.stages[0].alt-m.end)/raw[Math.round(m.len/DS)]; for(let i=0;i<n;i++)A[i]=m.stages[0].alt-raw[i]*k; return A }
const altR=(m,r)=>{const A=buildPath(m),k=Math.min(Math.max(r,0)/DS,A.length-1.01),i=k|0;return A[i]+(A[i+1]-A[i])*(k-i)};

/* ---------- ochiq tog'. x o'ngga, z oldinga(-) ; cho'qqi (0,0) da ---------- */
class Course{
  constructor(map,seed){ this.m=map; this.seed=seed; this.q=map.seed*3.1; this.sd=(seed%9973)|0; buildPath(map); this.S={}; const r=rng(seed); this.fogs=[]; for(let f=900+r()*600;f<map.len-600;f+=2100+r()*1000)this.fogs.push([f,f+420+r()*300,.72+r()*.28]);
    // bosqich sozlamalari r bo'yicha silliq
    this.P=FK.map(k=>{const n=Math.ceil((map.len+400)/20),a=new Float32Array(n);for(let i=0;i<n;i++){const d=i*20,s=stageAt(map,Math.min(d,map.len-1)),nx=map.stages[s.i+1];a[i]=nx&&d>nx.z-160?mix(FACE[s.k][k],FACE[nx.k][k],smooth((d-nx.z+160)/160)):FACE[s.k][k]}return a}) }
  par(k,r){ const a=this.P[k],t=Math.min(r/20,a.length-1.01),i=t|0; return a[i]+(a[i+1]-a[i])*(t-i) }
  // jar va qoyalar: tog' bo'ylab uzilib-uzilib joylashgan, yonidan aylanib o'tsa bo'ladi
  feat(r,u,o){ o.gap=false;o.dy=0;o.depth=0;o.type=0; const R=230,k=Math.floor(r/R); if(k<1||r>this.m.len-120)return o; const rc=(k+.5)*R,n=Math.max(3,Math.floor(2*PI*rc/150)),t=u*n,i=((Math.floor(t)%n)+n)%n,a=h2(i*7+this.sd,k*13+5); if(a<.40)return o; const b=h2(i*3+11,k*17+this.sd),c=h2(i*5+this.sd,k*19+2),hw=.27+.20*b,q=(t-Math.floor(t)-.5)/hw; if(q<=-1||q>=1)return o; const tp=1-q*q,cr=c<this.par(7,rc),across=(t-Math.floor(t))*2*PI*rc/n,s=r-(rc+(b-.5)*90)-2.2*n2(across*.13,k*9+i)-.8*n2(across*.5,k+i*3);
    if(cr){ const W=(13+a*7)*Math.min(1,tp*2.2); o.W=W; o.s=s; if(W<4||s<-20||s>W+26)return o; o.type=1; o.k=k*1000+i; if(s<0){const v=(s+20)/20;o.dy=1.9*v*v*(2-v)*Math.min(1,tp*2)} else if(s<W){const e=Math.min(s,W-s),d=30*Math.min(1,W/11)*smooth(clamp(e/2.4,0,1));o.depth=d;o.dy=mix(1.9,-1.4,s/W)*Math.min(1,tp*2);o.gap=e>.5&&d>4} else o.dy=-1.4*Math.min(1,tp*2)*(1-smooth((s-W)/26)) }
    else { const D=(7+a*9)*Math.min(1,tp*1.7); o.W=0; o.s=s; if(D<2.5||s<-14||s>80)return o; o.type=2; o.k=k*1000+i; o.D=D; if(s<0){const v=(s+14)/14;o.dy=.7*v*v} else o.dy=(.7+D)*0-(s<2.2?mix(-.7,D,s/2.2):D*(1-smooth((s-2.2)/78))) } return o }
  // hammasi: h balandlik, gap yoriq ichida, lip yoriq lab balandligi, rock/ice yuza turi
  at(x,z,o=this.S,full=true){ const r=Math.hypot(x,z),u=Math.atan2(x,-z)/(2*PI)+.5,q=this.q,run=smooth(clamp((r-12)/170,0,1)),far=clamp((this.m.len+500-r)/500,.12,1); o.r=r; let h=altR(this.m,r+n2(x/300+q,z/300)*34*run);
    const big=1-Math.abs(ang(u,r,1,r*.0016,3)),mid=1-Math.abs(ang(u,r,3,r*.0052,9)),fl=1-Math.abs(ang(u,r,12,r*.0075+n2(x/60,z/60)*.35,21)); h+=run*far*((big-.62)*this.par(1,r)+(mid-.6)*this.par(2,r)); const near=clamp((r-5)/40,0,1); h+=near*far*((fl-.6)*this.par(3,r)+(n2(x/23+q,z/23)+n2(x/9.5,z/9.5+q)*.36)*this.par(4,r)+n2(x/2.6,z/2.6)*.05);
    this.feat(r,u,o); const R=crag(x/118+n2(x/70,z/70)*.25+q,z/118+q,near), ft=o.type?.35:1; h+=near*far*(R-.42)*this.par(0,r)*ft; const v=(R-.49)*2.3+f2(x/27+q,z/27)*.62+n2(x/7,z/7)*.20+this.par(5,r)*.9-(o.type===1?.6:0); o.rock=r<30?-1:v; o.ice=o.type===1&&o.depth>1?1:f2(x/33+40,z/33+q)*1.1-.36+this.par(6,r);
    if(v>-.1&&r>=30){ const k=smooth(clamp((v+.1)/.35,0,1)); h+=k*(.35+(1-Math.abs(n2(x/5.2,z/5.2)))*1.5+(1-Math.abs(n2(x/2.1,z/2.1)))*.35) } h+=o.dy; o.lip=h; o.h=h-o.depth; return o }
  h(x,z){ return this.at(x,z,this.S2||(this.S2={})).h }
  fog(d){ let v=0; for(const [a,b,k] of this.fogs)v=Math.max(v,k*smooth(clamp((d-a)/110,0,1))*smooth(clamp((b-d)/110,0,1))); return v }
}
const steepAt=(m,r)=>{const g=(altR(m,r)-altR(m,r+40))/40;return clamp((g-.22)/.6,0,1)};
