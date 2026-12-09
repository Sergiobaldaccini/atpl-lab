/* 021-11-01 · Scheda 4 — Rapporto di diluizione (bypass ratio, BPR).
   BPR = portata in massa di bypass / portata in massa nel nucleo (= compressore HP).
   Quota di spinta del fan (statica, indicativa) ~ BPR / (BPR + 1,2). */
{
const U=ATPL.U;
const f2=v=>{const r=Math.round(v*100)/100;return U.fmtN(r,Number.isInteger(r)?0:2)};
ATPL.add({id:'bypass',subj:'021',sub:'021-11-01',n:4,
 title:'Bypass ratio',
 short:'Definition and calculation from inlet, bypass and HP compressor flow; fan thrust share; why it saves fuel',
 weight:'~28%',
 expl:'The fan draws in all the air. Part of it enters the <b>core</b>: it goes through the HP compressor, burns and drives the turbines. This is the “hot” or primary air. The rest flows around the core in the outer duct: this is the <b>bypass</b> air, “cold” or secondary. <b>BPR = bypass mass flow ÷ core mass flow.</b> If you are given the total inlet flow, subtract the core first. A higher BPR means a lot of air pushed gently instead of a little air pushed hard: less fuel and less noise.',
 traps:[
  {q:'BPR = bypass ÷ core (cold air ÷ hot air). Not inlet ÷ core.',
   a:'Example: inlet 220 kg/s, HP compressor 20 kg/s → bypass = 200 → BPR = 200/20 = <b>10</b>, not 11. <span class="no">Trap:</span> dividing the total inlet flow by the HP compressor flow (gives 11), or “hot/cold” the wrong way round.',
   show:s=>s.set(20,200,'in')},
  {q:'Given inlet + HP compressor flow: subtract first, then divide.',
   a:'Inlet 1000, HP 111 → bypass 889 → 889/111 = <b>8.01</b>. <span class="no">Trap:</span> 1000/111 = 9.01.',
   show:s=>s.set(111,889,'in')},
  {q:'Given inlet + bypass flow: the core is the difference.',
   a:'Inlet 1000, bypass 889 → core 111 → 889/111 = <b>8.01</b>. Inlet 500, bypass 250 → core 250 → BPR <b>1</b>. <span class="no">Trap:</span> 1000/889 = 1.12 or 500/250 = 2.',
   show:s=>s.set(250,250,'by')},
  {q:'If inlet flow equals HP compressor flow, BPR = 0.',
   a:'Inlet 220, HP 220: all the air goes through the core, there is no bypass. It is a pure turbojet. <span class="no">Trap:</span> answering 1.',
   show:s=>s.set(220,0,'in')},
  {q:'BPR is a ratio of mass flows (kg/s), not volumes.',
   a:'Statements like “can be determined from the inlet air volume flow” or “ratio of the volume of air through the inlet to that through the HP compressor” are wrong. “Can be determined from the inlet air mass flow and the HP compressor mass flow” is correct. <span class="no">Trap:</span> also “inlet to exhaust”, “intake pressure to turbine pressure”, “speed of combusted air to speed of bypass air”.',
   show:null},
  {q:'High BPR: at take-off the fan produces the greater part of the thrust.',
   a:'With BPR around 5–10 the fan gives roughly 80–90% of the thrust. The core is mainly there to drive the fan. <span class="no">Trap:</span> “the lesser part” or “half”.',
   show:s=>s.set(50,500,'by')},
  {q:'Bypass air lowers SFC through a lower average exhaust velocity and a higher mass flow.',
   a:'For the same thrust it is better to accelerate a lot of air a little than a little air a lot: less kinetic energy is wasted in the jet, so less fuel (higher propulsive efficiency). <span class="no">Trap:</span> “increase in the mean jet temperature” or “increase in average exhaust gas velocity”.',
   show:s=>s.sweep()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="b-f" viewBox="0 0 360 170" role="img" aria-label="Turbofan with bypass air and core air"></svg></div>
  <div class="kv" id="b-kv"></div>
  <div class="card"><small class="legend">Bypass ratio (BPR)</small><div class="big" id="b-big"></div><div id="b-ways"></div></div>
  <div class="ctls" id="b-c"></div>
  <div class="bars" id="b-bars"></div>
  <div class="card" id="b-ex"><h3>Practise the calculation</h3><p id="b-q" class="ta"></p><div class="opts" id="b-o"></div><p class="say" id="b-sol" hidden></p><button type="button" class="btn" id="b-new">New exercise</button></div>`;
  const fig=root.querySelector('#b-f'),kv=root.querySelector('#b-kv'),big=root.querySelector('#b-big'),ways=root.querySelector('#b-ways'),bars=root.querySelector('#b-bars');
  let core=50,byp=250,hl='by';
  function calc(){const inl=core+byp,b=byp/core;
   kv.innerHTML=`<div${hl==='in'?' style="outline:2px solid var(--hot)"':''}><small>Total inlet</small><b>${U.fmtN(inl)}<i>kg/s</i></b></div><div${hl==='by'?' style="outline:2px solid var(--hot)"':''}><small>Bypass (cold)</small><b style="color:var(--cold)">${U.fmtN(byp)}<i>kg/s</i></b></div><div style="outline:2px solid var(--hot)"><small>Core = HP compr.</small><b style="color:var(--hot)">${U.fmtN(core)}<i>kg/s</i></b></div>`;
   big.textContent=f2(b)+' : 1';
   ways.innerHTML=`<p class="formula">BPR = bypass ÷ core = ${U.fmtN(byp)} ÷ ${U.fmtN(core)} = ${f2(b)}</p>
    <p class="legend">Given <b>inlet and HP</b>: (${U.fmtN(inl)} − ${U.fmtN(core)}) ÷ ${U.fmtN(core)} = ${f2(b)} &nbsp;·&nbsp; <span class="no">not</span> ${U.fmtN(inl)} ÷ ${U.fmtN(core)} = ${f2(inl/core)}</p>
    <p class="legend">Given <b>inlet and bypass</b>: ${U.fmtN(byp)} ÷ (${U.fmtN(inl)} − ${U.fmtN(byp)}) = ${f2(b)} &nbsp;·&nbsp; <span class="no">not</span> ${U.fmtN(inl)} ÷ ${U.fmtN(byp)} = ${byp?f2(inl/byp):'∞'}</p>`;
   const share=b/(b+1.2),Fst=100000,vm=Fst/inl,Vc=240,mc=inl*.45,vjc=Vc+25000/mc,etap=2/(1+vjc/Vc);
   bars.innerHTML=[[`Fan share of take-off thrust (indicative)`,share,'--cold',Math.round(share*100)+'%'],[`Average jet velocity for 100 kN static thrust`,Math.min(1,vm/1700),'--hot',U.fmtN(vm)+' m/s'],[`Cruise propulsive efficiency (indicative)`,etap,'--good',Math.round(etap*100)+'%']]
    .map(([n,v,c,t])=>`<div class="bar"><span><span>${n}</span><b>${t}</b></span><div><s style="width:${Math.max(0,Math.min(1,v))*100}%;background:var(${c})"></s></div></div>`).join('');
  }
  const c=root.querySelector('#b-c');
  const sC=U.slider(c,{label:'Core mass flow = HP compressor flow',min:10,max:300,val:core,fmt:v=>v+' kg/s',on:v=>{core=Math.round(v);calc()}});
  const sB=U.slider(c,{label:'Bypass mass flow',min:0,max:1000,val:byp,fmt:v=>v+' kg/s',on:v=>{byp=Math.round(v);calc()}});
  calc();
  const parts=Array.from({length:130},()=>({x:Math.random(),y:Math.random(),c:Math.random()}));
  U.loop(dt=>{const inl=core+byp,fr=byp/inl,N=Math.round(20+110*Math.min(1,inl/900));
   let s=`<path d="M40 14 L300 24 M40 156 L300 146" style="stroke:var(--ink);stroke-width:2.2;fill:none"/><path d="M96 58 L330 66 L352 76 L352 94 L330 104 L96 112" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><line x1="54" y1="18" x2="54" y2="152" style="stroke:var(--cold);stroke-width:6;stroke-linecap:round"/>`;
   s+=`<rect x="200" y="72" width="40" height="26" rx="8" fill="#ff9a3c" opacity=".75"/><text class="lbl2" x="170" y="51" text-anchor="middle">bypass</text><text class="lbl2" x="150" y="88">core</text>`;
   parts.forEach((p,i)=>{if(i>=N)return;p.x+=dt*.33;if(p.x>1){p.x=0;p.y=Math.random();p.c=Math.random()}
    const isB=p.c<fr,X=20+p.x*330;let Y,col;
    if(p.x<.2){Y=20+p.y*130;col='--cold'}
    else if(isB){if(X>300)return;Y=p.y<.5?24+p.y*2*26:118+(p.y-.5)*2*26;col='--cold'}
    else{Y=72+p.y*26;col=X>205?'--hot':'--cold'}
    s+=`<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="2.6" style="fill:var(${col})"/>`});
   fig.innerHTML=s});
  /* esercizio */
  const q=root.querySelector('#b-q'),o=root.querySelector('#b-o'),sol=root.querySelector('#b-sol');
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  function ex(){
   const cr=pick([20,25,40,50,60,80,100,111,125,150,200,250]),b=pick([1,2,3,4,5,6,7,8,9,10,11,12,7.75,8.75,.5].filter(x=>cr*x<=1000)),by=Math.round(cr*b*100)/100,inl=Math.round((cr+by)*100)/100;
   const form=pick(['in','by','inby']);
   const txt=form==='in'?`inlet ${U.fmtN(inl,2).replace(/,00$/,'')} kg/s and HP compressor ${U.fmtN(cr)} kg/s`:form==='by'? `bypass ${U.fmtN(by,2).replace(/,00$/,'')} kg/s and HP compressor ${U.fmtN(cr)} kg/s`:`inlet ${U.fmtN(inl,2).replace(/,00$/,'')} kg/s and bypass ${U.fmtN(by,2).replace(/,00$/,'')} kg/s`;
   const wrong=form==='in'?inl/cr:form==='by'?(cr+by)/cr:inl/by;
   let set=[b,wrong,b+1,Math.max(.25,b-1),b*2,cr/by].map(v=>Math.round(v*100)/100);
   set=[...new Set(set)].filter(v=>v>0).slice(0,4);
   set.sort(()=>Math.random()-.5);
   q.innerHTML=`Turbofan with <b>${txt}</b>. What is the bypass ratio?`;
   o.innerHTML=set.map(v=>`<button type="button" data-v="${v}">${f2(v)}</button>`).join('');sol.hidden=true;
   o.querySelectorAll('button').forEach(btn=>btn.addEventListener('click',()=>{
    const ok=Math.abs(+btn.dataset.v-b)<.001;
    o.querySelectorAll('button').forEach(x=>{if(Math.abs(+x.dataset.v-b)<.001)x.classList.add('ok');else if(x===btn)x.classList.add('ko');x.disabled=true});
    sol.hidden=false;
    sol.innerHTML=(ok?'<b>Correct.</b> ':'<span class="no">Wrong.</span> ')+`Core = ${U.fmtN(cr)} kg/s, bypass = ${f2(by)} kg/s → BPR = ${f2(by)} ÷ ${U.fmtN(cr)} = <b>${f2(b)}</b>.`+(form!=='by'?` The ${f2(wrong)} is the trap: ${form==='in'?'inlet \u00F7 HP without subtracting':'inlet \u00F7 bypass'}.`:'');
    sC.set(Math.min(300,cr),false);sB.set(Math.min(1000,by),false);core=cr;byp=by;hl=form==='inby'?'in':form;calc()}))}
  root.querySelector('#b-new').addEventListener('click',ex);ex();
  return{
   set(cr,by,h){hl=h;sC.to(cr,900);sB.to(by,900)},
   sweep(){sC.set(150);sB.set(0);U.later(()=>{sC.to(60,3000);sB.to(700,3000)},400)}
  };
 }
});
}
