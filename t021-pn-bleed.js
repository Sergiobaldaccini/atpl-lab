/* 021-06-01 \u00b7 Bleed-air supply: LP/HP compressor ports with check valve and HP valve, PRSOV, precooler,
   isolation (crossbleed) valve, APU bleed, ground cart, users (packs, wing anti-ice, engine start, hydraulic reservoirs),
   duct-leak detection, no-bleed (electric) architecture. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'pn-bleed',subj:'021',sub:'021-06-01',n:1,
 title:'Bleed air: sources, valves and users',
 short:'Air from the engine compressor (LP/HP ports), check valve, PRSOV, precooler, isolation valve, APU and ground cart, who uses it, duct leaks, no-bleed aircraft',
 weight:'~30%',
 expl:'A jet engine\u2019s <b>compressor</b> makes far more pressurised air than the engine strictly needs, so a little is \u201cbled\u201d off. Each engine has a <b>low-pressure (LP/IP) port</b> used most of the time and a <b>high-pressure (HP) port</b> that opens only at low thrust, when the LP port is too weak; a <b>check (non-return) valve</b> stops HP air flowing back into the LP stage. A <b>pressure-regulating shut-off valve</b> then limits the pressure and a <b>precooler</b> (cooled by fan air) limits the temperature. The air goes into a <b>pneumatic manifold</b>: left and right sides are joined by an <b>isolation (crossbleed) valve</b>, normally closed. The <b>APU</b> or a <b>ground cart</b> can feed it on the ground. Users: the <b>air-conditioning packs</b> (which also pressurise), <b>wing and engine anti-ice</b>, <b>engine starting</b> and <b>hydraulic reservoir</b> pressurisation.',
 traps:[
  {q:'Bleed air comes from the engine COMPRESSOR (LP/IP stage normally, HP stage at low thrust). Never from the turbine, the exhaust or the fan by-pass duct.',
   a:'Set thrust to idle and watch the HP valve open; at take-off thrust it closes and the LP port (through its check valve) feeds the duct.',
   show:s=>s.thrust()},
  {q:'Isolation (crossbleed) valve: CLOSED in normal flight with both engine bleeds working, so left and right systems are separate. It OPENS to let one source feed both sides.',
   a:'Switch one engine bleed off: the isolation valve (in AUTO) opens and the other engine feeds both packs and both wings. <span class="no">Trap:</span> \u201cclosed connects the two sides\u201d.',
   show:s=>s.cross()},
  {q:'APU bleed switch: OFF in normal flight. On the ground it feeds the packs and starts the engines.',
   a:'On the ground the cabin can be supplied by the engines, the APU or a ground air cart. A ground cart can also start the engines.',
   show:s=>s.ground()},
  {q:'Lose bleed air and you lose (or reduce) air conditioning/pressurisation and wing anti-ice. Landing gear, flight controls and fuel are not bleed-air users.',
   a:'Hydraulic reservoirs are often pressurised with bleed air, but the pumps are engine-driven or electric, so the gear still works.',
   show:s=>s.lost()},
  {q:'A hot-air leak from a bleed duct is detected by overheat sensing loops along the duct and gives a BLEED DUCT LEAK (wing/body overheat) light.',
   a:'Not the cabin altitude horn or the configuration warning. The cure: close that engine\u2019s bleed and keep the isolation valve closed, so the leaking side is dead.',
   show:s=>s.leak()},
  {q:'No-bleed (electric) aircraft: cabin air comes from electrically driven compressors. Advantages: less fuel burn (longer range), more net thrust available, less maintenance.',
   a:'It still needs heat exchangers, and it does not give a higher ceiling or better de-icing.',
   show:s=>s.electric()},
  {q:'The bleed (duct) pressure gauge reads pressure above outside air (gauge pressure), and is regulated, so it stays roughly constant whatever the thrust above idle.',
   a:'Typical values are a few tens of psi; the PRSOV throttles the flow to hold it.',
   show:s=>s.thrust()},
  {q:'Piston aircraft: the \u201cpneumatic\u201d sources are an engine-driven pump (vacuum or pressure, for gyro instruments and de-icing boots) and, on pressurised types, the turbocharger/supercharger. Cabin heat usually comes from an exhaust heat exchanger.',
   a:'Piston engines have no bleed air in the jet sense. See the vapour-cycle topic for the heater shroud.',
   show:null}
 ],
 build(root){
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  root.innerHTML=`<div class="fig eng"><svg id="bl-f" viewBox="0 0 360 260" role="img" aria-label="Bleed air system schematic"></svg></div>
  <div class="kv" id="bl-k"></div><p class="say" id="bl-say"></p><div class="ctls" id="bl-c"></div>`;
  const f=root.querySelector('#bl-f'),k=root.querySelector('#bl-k'),say=root.querySelector('#bl-say');
  let phase='flight',thr='cruise',bL=true,bR=true,apu=false,cart=false,iso='auto',leak=false,arch='bleed',ph=0;
  function state(){
   const run=phase!=='gnd0';
   const sL=arch==='bleed'&&run&&bL,sR=arch==='bleed'&&run&&bR;
   const ctr=arch==='bleed'&&((apu)||(cart&&phase!=='flight'));
   const isoOpen=iso==='open'||(iso==='auto'&&(!bL||!bR||!run));
   const L=sL||ctr||(isoOpen&&sR),R=sR||(isoOpen&&(sL||ctr));
   return{run,sL,sR,ctr,isoOpen,L,R,hp:thr==='idle'&&run}}
  function draw(){
   const st=state();const on=c=>c?'var(--hot)':'var(--line)';
   const o=(ph*28)%16;const flow=c=>c?`stroke-dasharray:9 7;stroke-dashoffset:${-o}`:'';
   let s='';
   // manifold
   const my=120;
   s+=`<line x1="40" y1="${my}" x2="172" y2="${my}" style="stroke:${on(st.L)};stroke-width:7;${flow(st.L)}"/><line x1="188" y1="${my}" x2="320" y2="${my}" style="stroke:${on(st.R)};stroke-width:7;${flow(st.R)}"/>`;
   // isolation valve
   s+=`<circle cx="180" cy="${my}" r="10" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><line x1="${180-7}" y1="${my}" x2="${180+7}" y2="${my}" transform="rotate(${st.isoOpen?0:90} 180 ${my})" style="stroke:var(--ink);stroke-width:3"/><text class="lbl2" x="180" y="${my-16}" text-anchor="middle">isolation ${st.isoOpen?'OPEN':'CLOSED'}</text>`;
   if(arch==='bleed'){
    // engines
    [[60,'L',st.sL,bL],[300,'R',st.sR,bR]].forEach(([x,n,src,sw])=>{
     const leaking=leak&&n==='L'&&st.L;
     s+=`<rect x="${x-34}" y="200" width="68" height="40" rx="14" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5"/><text class="lbl" x="${x}" y="224" text-anchor="middle">ENG ${n}</text>`;
     // ports
     s+=`<line x1="${x-14}" y1="200" x2="${x-14}" y2="182" style="stroke:${on(src&&!st.hp)};stroke-width:4"/><text class="lbl2" x="${x-16}" y="254" text-anchor="end">LP</text>`;
     s+=`<line x1="${x+14}" y1="200" x2="${x+14}" y2="182" style="stroke:${on(src&&st.hp)};stroke-width:4"/><rect x="${x+9}" y="186" width="10" height="8" style="fill:${st.hp&&st.run?'var(--hot)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="${x+18}" y="254">HP</text>`;
     s+=`<path d="M${x-19} 190 l5 -6 l5 6z" style="fill:var(--ink)"/>`;
     s+=`<line x1="${x-14}" y1="182" x2="${x+14}" y2="182" style="stroke:${on(src)};stroke-width:4"/>`;
     // PRSOV + precooler
     s+=`<line x1="${x}" y1="182" x2="${x}" y2="${my}" style="stroke:${on(src||(st[n]&&false))};stroke-width:5;${flow(src)}"/>`;
     s+=`<circle cx="${x}" cy="168" r="8" style="fill:${sw?'var(--good)':'var(--bad)'};stroke:var(--ink)"/><text class="lbl2" x="${x+(n==='L'?12:-12)}" y="172" text-anchor="${n==='L'?'start':'end'}">PRSOV ${sw?'open':'shut'}</text>`;
     s+=`<rect x="${x-14}" y="138" width="28" height="14" rx="2" style="fill:var(--cold);fill-opacity:.35;stroke:var(--ink)"/><text class="lbl2" x="${x+(n==='L'?18:-18)}" y="149" text-anchor="${n==='L'?'start':'end'}">precooler</text>`;
     if(leaking){s+=`<circle cx="${x+40}" cy="${my}" r="${8+4*Math.sin(ph*6)}" style="fill:var(--bad);opacity:.6"/><text class="lbl" x="${x+40}" y="${my+26}" text-anchor="middle" style="fill:var(--bad)">LEAK</text>`}
    });
    // APU + cart
    s+=`<rect x="148" y="206" width="64" height="30" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="180" y="225" text-anchor="middle">APU ${apu?'bleed ON':'bleed OFF'}</text>`;
    s+=`<path d="M160 206 V160 H140 V${my}" style="fill:none;stroke:${on(apu)};stroke-width:4;${flow(apu)}"/>`;
    if(phase!=='flight'){s+=`<path d="M110 250 V${my}" style="fill:none;stroke:${on(cart)};stroke-width:4;${flow(cart)}"/><text class="lbl2" x="114" y="250">ground cart</text>`}
   }else{
    [[60,'L'],[300,'R']].forEach(([x,n])=>{s+=`<rect x="${x-34}" y="200" width="68" height="40" rx="14" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl" x="${x}" y="218" text-anchor="middle">ENG ${n}</text><text class="lbl2" x="${x}" y="233" text-anchor="middle">generators</text>`;
     s+=`<path d="M${x} 200 V160" style="stroke:var(--ip);stroke-width:3;stroke-dasharray:3 3"/><rect x="${x-24}" y="132" width="48" height="26" rx="6" style="fill:var(--ip);fill-opacity:.25;stroke:var(--ink)"/><text class="lbl2" x="${x}" y="149" text-anchor="middle">el. comp.</text><line x1="${x}" y1="132" x2="${x}" y2="${my}" style="stroke:var(--hot);stroke-width:5;${flow(true)}"/>`});
    s+=`<text class="lbl2" x="180" y="226" text-anchor="middle">no bleed ports:</text><text class="lbl2" x="180" y="240" text-anchor="middle">electric power drives the compressors</text>`;
   }
   // users
   const users=[[40,'wing A/I',st.L],[96,'pack L',st.L],[150,'hyd res',st.L||st.R],[210,'start',st.L||st.R],[264,'pack R',st.R],[320,'wing A/I',st.R]];
   users.forEach(([x,n,ok],i)=>{const el=arch!=='bleed'&&(n==='wing A/I'||n==='start'||n==='hyd res');
    s+=`<line x1="${x}" y1="${my}" x2="${x}" y2="70" style="stroke:${el?'var(--line)':on(ok)};stroke-width:3"/><rect x="${x-26}" y="${i%2?34:48}" width="52" height="22" rx="5" style="fill:${el?'var(--card)':ok?'var(--good)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="${x}" y="${(i%2?34:48)+15}" text-anchor="middle" style="fill:${!el&&ok?'#fff':'var(--mute)'}">${el&&n==='wing A/I'?'elec A/I':n}</text>`});
   if(leak&&st.L&&arch==='bleed')s+=`<rect x="110" y="4" width="140" height="22" rx="5" style="fill:var(--bad)"/><text class="lbl" x="180" y="19" text-anchor="middle" style="fill:#fff">BLEED DUCT LEAK L</text>`;
   f.innerHTML=s;
   const pd=c=>c?(arch==='bleed'?(st.hp?'38':'42'):'\u2014'):'0';
   k.innerHTML=`<div><small>Left duct</small><b>${pd(st.L)}<i>psi</i></b></div><div><small>Right duct</small><b>${pd(st.R)}<i>psi</i></b></div><div><small>Isolation valve</small><b>${st.isoOpen?'OPEN':'CLOSED'}</b></div>`;
   let m;
   if(arch!=='bleed')m='<b>No-bleed</b> design: the engines only make electricity; electric compressors feed the packs, wing ice protection is electric. Less fuel burnt, more net thrust, less maintenance. Heat exchangers are still needed.';
   else if(leak&&st.L)m='<span class="no">Duct leak:</span> overheat loops along the duct detect hot air and the leak light comes on. Close <b>bleed L</b> and keep the <b>isolation valve CLOSED</b>, so the leaking duct is no longer fed.';
   else if(leak&&!st.L)m='Leak isolated: left side dead. Right engine still runs pack R and right wing anti-ice; you lose pack L and <b>left wing anti-ice</b> until landing.';
   else if(!st.L&&!st.R)m='<span class="no">No bleed air:</span> no packs (no air conditioning, no pressurisation inflow) and no wing anti-ice. Gear, flight controls and fuel do not care.';
   else if(phase==='gnd0')m=apu||cart?'Engines off: the <b>APU</b> or a <b>ground cart</b> feeds the manifold through the open isolation valve: packs on the ground and engine start.':'Engines off and no APU/cart bleed: nothing in the ducts.';
   else if(phase==='flight'&&apu)m='APU bleed is normally <b>OFF</b> in flight: both engine bleeds ON, APU bleed OFF.';
   else if(st.isoOpen&&(st.sL!==st.sR))m=`One engine bleed off: the isolation valve opens so the remaining source feeds <b>both</b> sides.`;
   else m=st.hp?'Low thrust: the LP stage pressure is too low, so the <b>HP valve opens</b>; the check valve stops HP air flowing back into the LP stage.':'Normal: each engine feeds its own side from the <b>LP/IP</b> port; HP valve closed; isolation valve <b>closed</b>.';
   say.innerHTML=m}
  const c=root.querySelector('#bl-c');
  const sPh=U.seg(c,{label:'Situation',opts:[['gnd0','Ground, engines off'],['gnd1','Ground, engines running'],['flight','Flight']],val:phase,on:v=>{phase=v}});
  const sT=U.seg(c,{label:'Thrust',opts:[['idle','Idle'],['cruise','Cruise'],['to','Take-off']],val:thr,on:v=>{thr=v}});
  const sL=U.seg(c,{label:'Engine bleed L',opts:[['1','On'],['0','Off']],val:'1',on:v=>{bL=v==='1'}});
  const sR=U.seg(c,{label:'Engine bleed R',opts:[['1','On'],['0','Off']],val:'1',on:v=>{bR=v==='1'}});
  const sA=U.seg(c,{label:'APU bleed',opts:[['1','On'],['0','Off']],val:'0',on:v=>{apu=v==='1'}});
  const sC=U.seg(c,{label:'Ground air cart',opts:[['1','Connected'],['0','None']],val:'0',on:v=>{cart=v==='1'}});
  const sI=U.seg(c,{label:'Isolation valve switch',opts:[['auto','Auto'],['closed','Closed'],['open','Open']],val:'auto',on:v=>{iso=v}});
  const sK=U.seg(c,{label:'Fault',opts:[['0','None'],['1','Left duct leak']],val:'0',on:v=>{leak=v==='1'}});
  const sX=U.seg(c,{label:'Architecture',opts:[['bleed','Bleed air'],['el','No-bleed (electric)']],val:'bleed',on:v=>{arch=v}});
  U.loop(dt=>{ph+=dt;draw()});
  const base=()=>{clr();sX.set('bleed');sK.set('0');sPh.set('flight');sT.set('cruise');sL.set('1');sR.set('1');sA.set('0');sC.set('0');sI.set('auto')};
  return{
   thrust(){base();L(()=>sT.set('idle'),900);L(()=>sT.set('to'),3800)},
   cross(){base();L(()=>sR.set('0'),1000)},
   ground(){base();sPh.set('gnd0');L(()=>sA.set('1'),900);L(()=>{sA.set('0');sC.set('1')},4200)},
   lost(){base();L(()=>sL.set('0'),800);L(()=>sR.set('0'),1800)},
   leak(){base();L(()=>sK.set('1'),800);L(()=>{sL.set('0');sI.set('closed')},4200)},
   electric(){base();L(()=>sX.set('el'),800)}
  };
 }
});
}
