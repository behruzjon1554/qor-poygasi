// Telefonlarni ulash: xona kodi, to'g'ridan-to'g'ri aloqa (WebRTC) va jonli ovoz
const PRE='qorpoyga1-', ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const net={state:'off',code:'',peer:null,con:new Map(),them:new Map(),mine:{},jt:0,seen:new Set(),on:()=>{},
  busy(){return this.state!=='off'},
  create(name){ this.code=Array.from({length:4},()=>ABC[Math.random()*ABC.length|0]).join(''); this.boss=true; this.start_(name,PRE+this.code) },
  join(code,name){ this.code=code.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,4); this.boss=false; this.start_(name) },
  start_(name,id){ this.close_(); if(window.claude){this.set('demo');return} if(!window.Peer||!window.RTCPeerConnection){this.set('none');return} this.set('wait'); this.jt=Date.now(); this.mine={on:1,jt:this.jt,n:name,st:'lobby'}; const o={debug:0,...(window.PEER_OPTS||{})},p=this.peer=id?new Peer(id,o):new Peer(o);
    p.on('open',()=>{ if(p!==this.peer)return; if(this.boss)this.set('on'); else if(!this.con.size)this.dial(PRE+this.code) }); p.on('connection',c=>this.take(c));
    p.on('call',c=>{ const q=c.peer; if(!this.con.has(q)){c.close();return} c.answer(); c.on('stream',s=>voice.play(q,s)); c.on('close',()=>voice.drop(q,c)); voice.inn[q]=c });
    p.on('disconnected',()=>{ if(p===this.peer&&!p.destroyed)setTimeout(()=>{try{p===this.peer&&p.disconnected&&!p.destroyed&&p.reconnect()}catch{}},1500) });
    p.on('error',e=>{ if(p!==this.peer)return; const t=e.type; if(t==='unavailable-id'){this.create(name)} else if(t==='peer-unavailable'){ if(this.state!=='on')this.set('miss') } else if(['network','server-error','socket-error','browser-incompatible','ssl-unavailable'].includes(t)&&this.state==='wait')this.set('fail') });
    clearInterval(this.beat); this.beat=setInterval(()=>this.tick(),1000) },
  dial(id){ if(!this.peer||this.peer.destroyed||id===this.peer.id||this.con.get(id)?.open)return; this.take(this.peer.connect(id,{serialization:'json',reliable:false})) },
  take(c){ const id=c.peer; c.on('open',()=>{ const old=this.con.get(id); if(!old&&(this.con.size>=MAXP-1||!this.them.has(id)&&new Set([...this.con.keys(),...(this.locked?this.them.keys():[])]).size>=MAXP-1)||this.boss&&!old&&this.locked&&!this.them.has(id)){ try{c.send({t:'full',why:this.locked?1:0})}catch{} setTimeout(()=>c.close(),600); return }
      if(old&&old!==c)try{old.close()}catch{} this.con.set(id,c); c.at=Date.now(); if(this.boss)c.send({t:'ids',ids:[...this.con.keys()].filter(k=>k!==id)}); this.push(c); if(this.state!=='on')this.set('on'); voice.call(id); this.on() });
    c.on('data',m=>{ if(!m||typeof m!=='object')return; c.at=Date.now(); if(m.t==='full'){this.set(m.why?'late':'full');return} if(m.t==='ids'&&Array.isArray(m.ids)){m.ids.slice(0,2).forEach(k=>typeof k==='string'&&this.dial(k));return}
      if(m.t==='p'&&m.p&&typeof m.p==='object'&&this.con.get(id)===c){ const q=this.them.get(id); if(q&&m.s<=q.s&&m.p.jt===q.p.jt)return; this.them.set(id,{s:m.s,p:m.p,at:performance.now()}); this.hear(id,m.p) } });
    const gone=()=>{ if(this.con.get(id)!==c)return; this.con.delete(id); voice.drop(id); this.on() }; c.on('close',gone); c.on('error',gone) },
  tick(){ const now=Date.now(); for(const [id,c] of this.con){ if(now-c.at>9000){try{c.close()}catch{} this.con.delete(id);voice.drop(id);this.on()} else this.push(c) }
    // uzilib qolsa, qayta ulanadi
    if(this.state==='on'&&!this.boss)for(const [id,q] of this.them)if(!this.con.has(id)&&q.p.on===1&&(id===PRE+this.code||this.peer.id>id)&&now-(q.try||0)>3000){q.try=now;this.dial(id)}
    if(this.state==='wait'&&now-this.jt>14000)this.set('fail') },
  push(c){ if(c.open)try{c.send({t:'p',s:this.n=(this.n||0)+1,p:this.mine})}catch{} },
  put(o){ if(!this.busy())return; for(const k in o)if(o[k]===null)delete this.mine[k]; else this.mine[k]=o[k]; for(const c of this.con.values())if(!c.dataChannel||c.dataChannel.bufferedAmount<20000)this.push(c) },
  set(s){this.state=s;this.on()},
  close_(){ clearInterval(this.beat); voice.dropAll(); const p=this.peer; this.peer=null; this.con.clear(); this.them.clear(); this.locked=false; if(p)try{p.destroy()}catch{} },
  leave(){ if(this.peer){this.put({on:0});const p=this.peer;this.peer=null;setTimeout(()=>{try{p.destroy()}catch{}},250)} clearInterval(this.beat); voice.dropAll(); this.con.clear(); this.them.clear(); this.locked=false; this.state='off'; this.on() },
  list(){ if(this.state!=='on')return []; const L=[{id:this.peer?.id,p:this.mine,me:true}]; for(const [id,q] of this.them)if(q.p.on===1&&this.con.has(id))L.push({id,p:q.p,at:q.at}); return L.sort((a,b)=>a.p.jt-b.p.jt||(a.id<b.id?-1:1)) },
  get(id){ const q=this.them.get(id); return q&&this.con.has(id)?q:null }, get me(){return this.peer?.id}, isHost(){return !!this.list()[0]?.me},
  clean(n){ return (typeof n==='string'?n.replace(/[^\p{L}\p{N} '‘’._-]/gu,'').trim().slice(0,12):'') },
  hear(id,p){ const r=p.race; if(r&&typeof r==='object'&&!this.seen.has(r.id)&&Array.isArray(r.ps)&&Array.isArray(r.h)&&MAPS[r.map|0]){ this.seen.add(r.id); if(r.ps.includes(this.me))this.start?.(r) } voice.talk[id]=p.tk?performance.now():voice.talk[id]||-1e9; this.on(true) },
  begin(map,heroes){ const ps=this.list().map(q=>q.id).slice(0,MAXP),r={id:Math.random()*1e9|0,seed:Math.random()*1e9|0,map,ps,h:heroes.slice(0,ps.length)}; this.seen.add(r.id); this.put({race:r}); this.start?.(r) },
};

/* ---------- ovoz: gaplashish va baqiriqni sezish ---------- */
const voice={state:'off',level:0,norm:.045,loud:false,said:0,talk:{},inn:{},out:{},el:{},
  async toggle(){ if(this.state==='on'){this.stop();return} if(this.state==='ask')return; snd.init(); if(!navigator.mediaDevices?.getUserMedia){this.state='no';return} this.state='ask';
    try{ this.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}}) }catch{ this.state='no';return }
    this.state='on'; store.set('qor-mik','1'); snd.mic=true; snd.level(); try{const c=snd.ctx,a=this.an=c.createAnalyser();a.fftSize=1024;this.src=c.createMediaStreamSource(this.st);this.src.connect(a);this.buf=new Float32Array(1024)}catch{this.an=null}
    this.st.getAudioTracks()[0].onended=()=>this.stop(); for(const id of net.con.keys())this.call(id); this.wake() },
  stop(){ this.st?.getTracks().forEach(t=>t.stop()); try{this.src?.disconnect()}catch{} for(const k in this.out)try{this.out[k].close()}catch{} this.out={}; this.st=null; this.an=null; this.state='off'; this.level=0; this.loud=false; store.set('qor-mik','0'); snd.mic=false; snd.level(); net.put({tk:null}) },
  call(id){ if(this.state!=='on'||!net.peer)return; try{this.out[id]?.close()}catch{} const c=net.peer.call(id,this.st); if(c){this.out[id]=c;c.on('error',()=>{})} },
  play(id,s){ let e=this.el[id]; if(!e){e=this.el[id]=document.createElement('audio');e.autoplay=true;e.setAttribute('playsinline','');e.style.display='none';document.body.append(e)} e.srcObject=s; e.play().catch(()=>{this.stuck=true}) },
  wake(){ for(const k in this.el)this.el[k].play().catch(()=>{}) }, // brauzer to'xtatib qo'ysa, birinchi bosishda davom etadi
  drop(id,c){ if(c&&this.inn[id]!==c)return; const e=this.el[id]; if(e){e.srcObject=null;e.remove();delete this.el[id]} if(!c){try{this.inn[id]?.close()}catch{} try{this.out[id]?.close()}catch{} delete this.out[id]} delete this.inn[id] },
  dropAll(){ for(const k of new Set([...Object.keys(this.el),...Object.keys(this.out),...Object.keys(this.inn)]))this.drop(k) },
  // har kadrda: ovoz balandligi. Baqiriq: odatdagi gapdan ancha baland va kamida 0.3 soniya
  tick(dt){ this.loud=false; if(this.state==='on'&&this.an){ const b=this.buf; this.an.getFloatTimeDomainData(b); let s=0; for(let i=0;i<b.length;i++)s+=b[i]*b[i]; const r=Math.sqrt(s/b.length); this.level=r>this.level?r:mix(this.level,r,1-Math.exp(-dt*9)); const speak=this.level>.018; if(speak)this.said=performance.now();
      const need=Math.max(.15,this.norm*2.7); if(this.level>need)this.hot=(this.hot||0)+dt; else { this.hot=Math.max(0,(this.hot||0)-dt*2); if(speak)this.norm=clamp(mix(this.norm,this.level,1-Math.exp(-dt*.35)),.03,.16) } if(this.hot>.3){this.hot=0;this.loud=true}
      const tk=performance.now()-this.said<350; if(tk!==this.tk){this.tk=tk;net.put({tk:tk?1:null})} }
    const now=performance.now(); let o=false; for(const k in this.talk)if(now-this.talk[k]<1400&&net.get(k)?.p.tk)o=true; snd.hush(o) },
};
