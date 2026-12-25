// Umumiy yordamchilar, qoidalar va ovoz
const $=s=>document.querySelector(s), PI=Math.PI;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,k)=>a+(b-a)*k, smooth=k=>k*k*(3-2*k);
const rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- o'lchamlar ---------- */
const GRAV=20, SEE=170, CHUNK=60, MAXP=3, WIDE=7.2; // WIDE: yo'lning yarim kengligi
const curveAt=d=>.0010*Math.sin(d/310)+.0006*Math.sin(d/137+1);
const headAt=d=>-.31*Math.cos(d/310)-.082*Math.cos(d/137+1);

/* ---------- ovoz ---------- */
const snd={on:store.get('qor-ovoz')!=='0',ctx:null,busy:false,mic:false,duck:false,
  init(){ if(this.ctx){if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});return}
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC)return;
    try{const c=this.ctx=new AC(); this.out=c.createGain(); this.out.connect(c.destination); this.level();
      const b=this.buf=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=b.getChannelData(0); for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      const loop=(type,f,q)=>{const s=c.createBufferSource(),w=c.createBiquadFilter(),g=c.createGain();s.buffer=b;s.loop=true;w.type=type;w.frequency.value=f;w.Q.value=q;g.gain.value=0;s.connect(w);w.connect(g);g.connect(this.out);s.start();return {f:w.frequency,g:g.gain}};
      this.wind=loop('bandpass',500,.6); this.carve=loop('highpass',3200,.4); this.rumble=loop('lowpass',130,.8);
      this.next=c.currentTime+.1; this.step=0; setInterval(()=>this.music(),80);
    }catch{this.ctx=null}},
  level(){ if(this.ctx)this.out.gain.setTargetAtTime(this.on?(this.duck?.16:this.mic?.5:.8):0,this.ctx.currentTime,.12) }, // kimdir gapirsa, o'yin ovozi pasayadi
  hush(v){ if(this.duck!==v){this.duck=v;this.level()} },
  set(v){this.on=v; store.set('qor-ovoz',v?'1':'0'); this.level()},
  after(s){return this.ctx?this.ctx.currentTime+s:0},
  side(pan){const c=this.ctx; if(!c.createStereoPanner||!pan)return this.out; const p=c.createStereoPanner(); p.pan.value=pan; p.connect(this.out); return p},
  tone(f,d=.15,type='triangle',v=.2,pan=0,to=0,at=0){ if(!this.ctx)return; const c=this.ctx,t=Math.max(c.currentTime,at),o=c.createOscillator(),g=c.createGain();
    o.type=type; o.frequency.setValueAtTime(f,t); if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
    g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d); o.connect(g); g.connect(this.side(pan)); o.start(t); o.stop(t+d+.02)},
  hiss(d=.2,f=1500,v=.3,pan=0,at=0,type='bandpass'){ if(!this.ctx)return; const c=this.ctx,t=Math.max(c.currentTime,at),s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();
    s.buffer=this.buf; q.type=type; q.frequency.value=f; g.gain.setValueAtTime(v,t); g.gain.exponentialRampToValueAtTime(.001,t+d); s.connect(q); q.connect(g); g.connect(this.side(pan)); s.start(t,Math.random()); s.stop(t+d+.02)},
  chord(list,step=.08,v=.16,pan=0){list.forEach((f,k)=>this.tone(f,.26,'triangle',v,pan,0,this.after(k*step)))},
  shout(pan=0){[[310,520],[470,790],[620,1040]].forEach(([a,b],k)=>this.tone(a,.5,k?'sawtooth':'square',.07,pan,b)); this.hiss(.4,1100,.25,pan)},
  // har kadrda: shamol, qor shitirlashi, ko'chki gumburi
  air(v,ground,danger){ if(!this.ctx)return; const t=this.ctx.currentTime; this.wind.g.setTargetAtTime(v*.17,t,.15); this.wind.f.setTargetAtTime(330+v*900,t,.2); this.carve.g.setTargetAtTime(ground*v*.045,t,.05); this.rumble.g.setTargetAtTime(danger*1.5,t,.2) },
  music(){ const c=this.ctx; if(!c)return; if(!this.busy||!this.on){this.next=c.currentTime+.05;return}
    const chords=[[57,60,64],[53,57,60],[60,64,67],[55,59,62]], tune=[0,2,1,2,0,2,1,2,2,1,0,1,2,1,2,0];
    while(this.next<c.currentTime+.2){ const s=this.step%64,ch=chords[s>>4],hz=m=>440*2**((m-69)/12),i=s%16;
      if(i%2===0||s>47)this.tone(hz(ch[tune[i]]+12),.3,'sine',.05,0,0,this.next);
      if(i===0)ch.forEach(n=>this.tone(hz(n),1.9,'sine',.035,0,0,this.next));
      if(i%8===0)this.tone(hz(ch[0]-24),.4,'triangle',.15,0,0,this.next),this.tone(110,.16,'sine',.22,0,42,this.next);
      if(i%8===4)this.hiss(.12,1900,.07,0,this.next);
      if(i%2===0)this.hiss(.04,8000,.025,0,this.next,'highpass');
      this.step++; this.next+=.118 }}
};
