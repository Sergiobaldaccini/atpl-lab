/* 021-11-01 · Scheda 3 — Spinta, effetto ram, consumo specifico (SFC), autonomia specifica.
   F = m(Vj - V0) + A(pj - p0). Effetto ram sulla portata: m = m0 (1 + 0,2 M^2)^2,5 (densità totale all'ingresso). A = 0,25 m^2. */
{
const U=ATPL.U;
const KT=.5144,LBF=4.44822;
ATPL.add({id:'spinta',subj:'021',sub:'021-11-01',n:3,
 title:'Thrust, ram effect and fuel consumption',
 short:'Thrust formula, static thrust, airspeed and mass flow, SFC and specific range',
 weight:'~15%',
 expl:'The engine produces thrust because it <b>accelerates a mass of air rearwards</b>: the aeroplane gets the opposite force (reaction, Newton’s third law). The jet does not “push against the outside air”. Thrust is <b>F = ṁ (Vj − V0) + A (pj − p0)</b>: the first term comes from accelerating the air mass flow, the second from the extra pressure at the nozzle exit, which exists only when the nozzle is choked. Specific fuel consumption (SFC) tells you how much fuel per hour is needed for each unit of thrust, or of shaft power for a turboprop.',
 traps:[
  {q:'Principle of propulsion: accelerate air or gas to obtain a reaction force.',
   a:'<span class="no">Trap:</span> “a high velocity jet pushing against the outside air”, “pressurising air” or “heating up air”. On a test stand, at zero speed, the engine produces plenty of thrust with no air behind it to “push against”.',
   show:s=>s.set({m:100,vj:600,v0:0,dp:0})},
  {q:'Formula: ṁ(Vj − V0) = thrust from accelerating the air mass flow; A(pj − p0) = pressure thrust at the exhaust.',
   a:'The two terms are <b>not</b> “hot section and cold section”, “core and fan” or “propeller and exhaust”. In the simulator raise the nozzle exit pressure: the pressure thrust bar appears.',
   show:s=>s.set({m:100,vj:550,v0:120,dp:40})},
  {q:'Unchoked nozzle: T = ṁ (Vj − V0).',
   a:'If the exit pressure equals ambient, the pressure term is zero. <span class="no">Trap:</span> the sign, “m(Vv − Vj)” or “m(Vv + Vj)”.',
   show:s=>s.set({dp:0,v0:150})},
  {q:'Static thrust (aeroplane not moving): F = ṁ · Vj (+ pressure term), mechanical power = 0.',
   a:'With V0 = 0 there is no ram drag. Propulsive power is thrust × speed, so at zero speed it is zero. Static thrust does depend on outside air temperature: cold, dense air means more mass flow. <span class="no">Trap:</span> “independent of the outside air temperature” or “obtained by pressure of the exhaust gas on the ambient air”.',
   show:s=>s.set({v0:0,dp:0})},
  {q:'As airspeed increases: inlet mass flow increases (ram effect), specific thrust decreases.',
   a:'Specific thrust = thrust / mass flow ≈ (Vj − V0). As V0 grows the velocity difference shrinks. Watch ṁ rise and specific thrust fall as TAS increases. <span class="no">Trap:</span> “increases; increases”.',
   show:s=>s.sweepV()},
  {q:'Ram air increases the efficiency of the engine.',
   a:'In flight the air arrives already compressed by the forward speed (pressure recovery in the intake), so the compressor does less work per kg of air. Propulsive efficiency also improves with speed (see the “propulsive efficiency” box). <span class="no">Trap:</span> “lower efficiency with increasing aeroplane speed”.',
   show:s=>s.sweepV()},
  {q:'Jet SFC = mass of fuel per hour / thrust. Example: 0.8 lb/(lb·h) × 8000 lb = 6400 lb/h.',
   a:'Fuel flow = SFC × thrust. <span class="no">Trap:</span> “per mile” or “divided by speed”.',
   show:s=>s.sfc('jet',.8,8000)},
  {q:'Turboprop and turboshaft SFC = fuel per hour per unit of shaft power.',
   a:'For example kg/(kW·h) or lb/(shp·h). <span class="no">Trap:</span> “kg per unit of shaft power” without the hour, “kg per hour” alone, “per NM”.',
   show:s=>s.sfc('shaft',.55,1500)},
  {q:'Specific range = nautical air miles flown per unit mass of fuel.',
   a:'It is TAS / fuel flow. <span class="no">Trap:</span> “fuel flow divided by TAS” (the inverse) or “NAM divided by SFC”.',
   show:s=>s.sfc('jet',.6,5000,450)},
  {q:'Total (overall) efficiency: chemical power in the fuel → propulsive power (thrust × speed).',
   a:'It is thermal efficiency (fuel → jet kinetic energy) times propulsive efficiency (jet energy → thrust × speed). <span class="no">Trap:</span> picking only one of the two halves.',
   show:s=>s.set({v0:230,vj:500,m:120,dp:0})}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="s-f" viewBox="0 0 360 150" role="img" aria-label="Engine with incoming air and exhaust jet"></svg></div>
  <div class="card" style="margin-top:10px"><div class="formula" id="s-form"></div><div class="bars" id="s-bars"></div></div>
  <div class="kv" id="s-kv"></div>
  <div class="ctls" id="s-c"></div>
  <div class="card" id="s-sfc"><h3>Specific fuel consumption (SFC) and specific range</h3><div class="kv" id="s-skv"></div><div class="ctls" id="s-sc"></div></div>`;
  const fig=root.querySelector('#s-f'),bars=root.querySelector('#s-bars'),form=root.querySelector('#s-form'),kv=root.querySelector('#s-kv');
  let m0=100,vj=600,v0kt=0,dp=0,ram=true,m=100,F=0;
  function calc(){const V0=v0kt*KT,M=V0/340;m=ram?m0*(1+.2*M*M)**2.5:m0;
   const Fm=m*(vj-V0),Fp=.25*dp*1000;F=Fm+Fp;
   form.innerHTML=`F = ${U.fmtN(m)} × (${U.fmtN(vj)} − ${U.fmtN(V0)}) + 0,25 × ${U.fmtN(dp*1000)} = <span style="color:var(--hot)">${U.fmtN(F/1000,1)} kN</span>`;
   const rows=[['Gross thrust ṁ·Vj',m*vj,'--hot'],['Ram drag ṁ·V0',m*V0,'--cold'],['Pressure thrust A(pj − p0)',Fp,'--ip'],['Net thrust F',F,'--ink']];
   const mx=Math.max(...rows.map(r=>Math.abs(r[1])),1);
   bars.innerHTML=rows.map(([n,v,c])=>`<div class="bar"><span><span>${n}</span><b>${U.fmtN(v/1000,1)} kN</b></span><div><s style="width:${Math.max(0,v)/mx*100}%;background:var(${c})"></s></div></div>`).join('');
   const sp=F/m,etap=V0>0?2/(1+vj/V0):0;
   kv.innerHTML=`<div><small>Mass flow ṁ</small><b>${U.fmtN(m)}<i>kg/s</i></b></div><div><small>Specific thrust F/ṁ</small><b>${U.fmtN(sp)}<i>N·s/kg</i></b></div><div><small>Propulsive power F·V0</small><b>${U.fmtN(Math.max(0,F)*V0/1e6,1)}<i>MW</i></b></div><div><small>Propulsive efficiency</small><b>${V0>0?Math.round(etap*100)+'<i>%</i>':'0<i>%</i>'}</b></div><div><small>Net thrust</small><b>${U.fmtN(F/LBF)}<i>lb</i></b></div><div><small>Airspeed V0</small><b>${U.fmtN(V0)}<i>m/s</i></b></div>`;
   if(vj<=V0)form.innerHTML+=`<br><span class="no">Vj ≤ V0: the engine no longer accelerates the air, no thrust.</span>`;
  }
  const c=root.querySelector('#s-c');
  const sM=U.slider(c,{label:'Static mass flow ṁ₀',min:20,max:300,val:m0,fmt:v=>v+' kg/s',on:v=>{m0=v;calc()}});
  const sVj=U.slider(c,{label:'Jet velocity Vj',min:200,max:900,step:10,val:vj,fmt:v=>v+' m/s',on:v=>{vj=v;calc()}});
  const sV0=U.slider(c,{label:'Aeroplane speed V0 (TAS)',min:0,max:500,step:5,val:v0kt,fmt:v=>v+' kt',on:v=>{v0kt=v;calc()}});
  const sDp=U.slider(c,{label:'Nozzle exit pressure pj − p0 (0 = unchoked)',min:0,max:80,val:dp,fmt:v=>v+' kPa',on:v=>{dp=v;calc()}});
  const sRam=U.seg(c,{label:'Ram effect on mass flow',opts:[['1','On (real)'],['0','Off (for comparison)']],val:'1',on:v=>{ram=v==='1';calc()}});
  calc();
  /* disegno animato */
  const parts=Array.from({length:34},()=>({x:Math.random(),y:Math.random()*2-1}));
  U.loop(dt=>{
   const V0=v0kt*KT,vin=Math.max(V0,70),Fv=Math.max(0,F);
   let s=`<path d="M118 42 L250 50 L262 60 L262 90 L250 100 L118 108 Q104 75 118 42Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><line x1="128" y1="56" x2="128" y2="94" style="stroke:var(--cold);stroke-width:4"/><rect x="170" y="62" width="40" height="26" rx="7" fill="#ff9a3c" opacity=".8"/>`;
   if(dp>0)s+=`<ellipse cx="268" cy="75" rx="${6+dp/8}" ry="${14+dp/6}" style="fill:var(--ip);opacity:.35"/><text class="lbl" x="268" y="122" text-anchor="middle">pj &gt; p0</text>`;
   parts.forEach(p=>{const pre=p.x<.4;const sp=pre?vin:vj;p.x+=dt*sp/900*(pre?1:1);if(p.x>1){p.x=0;p.y=Math.random()*2-1}
    const X=p.x<.4?4+p.x/.4*110:262+(p.x-.4)/.6*94,Y=75+p.y*(p.x<.4?28:14+ (p.x-.4)*20);
    s+=`<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="2.6" style="fill:var(${p.x<.4?'--cold':'--hot'})"/>`});
   const L=Math.min(110,Fv/1000*1.1);
   s+=`<line x1="190" y1="24" x2="${190-L}" y2="24" style="stroke:var(--ink);stroke-width:4"/><path d="M${184-L} 24 l10 -7 v14z" style="fill:var(--ink)"/><text class="lbl" x="196" y="28">thrust</text>`;
   s+=`<text class="lbl2" x="6" y="140">air: ${Math.round(V0)} m/s</text><text class="lbl2" x="354" y="140" text-anchor="end">jet: ${vj} m/s</text>`;
   fig.innerHTML=s;
  });
  /* SFC */
  const skv=root.querySelector('#s-skv'),sc=root.querySelector('#s-sc');
  let mode='jet',sfc=.8,thr=8000,tas=450;
  const sMode=U.seg(sc,{label:'Engine type',opts:[['jet','Jet (turbojet/turbofan)'],['shaft','Turboprop / turboshaft']],val:'jet',on:v=>{mode=v;relabel();scalc()}});
  const sS=U.slider(sc,{label:'SFC',min:.3,max:1.2,step:.05,val:sfc,fmt:v=>U.fmtN(v,2)+(mode==='jet'?' lb/(lb·h)':' lb/(shp·h)'),on:v=>{sfc=v;scalc()}});
  const sT=U.slider(sc,{label:'Thrust',min:500,max:40000,step:500,val:thr,fmt:v=>U.fmtN(v)+(mode==='jet'?' lb':' shp'),on:v=>{thr=v;scalc()}});
  const sTas=U.slider(sc,{label:'Cruise TAS',min:150,max:520,step:5,val:tas,fmt:v=>v+' kt',on:v=>{tas=v;scalc()}});
  function relabel(){sT.el.querySelector('label span').textContent=mode==='jet'?'Thrust':'Shaft power';sS.set(sS.get(),false);sT.set(sT.get(),false)}
  function scalc(){const ff=sfc*thr,ffkg=ff/2.2046,sr=tas/ffkg;
   skv.innerHTML=`<div><small>Fuel flow = SFC × ${mode==='jet'?'thrust':'power'}</small><b>${U.fmtN(ff)}<i>lb/h</i></b><small>${U.fmtN(ffkg)} kg/h</small></div><div><small>Specific range = TAS / FF</small><b>${U.fmtN(sr*1000,1)}<i>NAM/t</i></b><small>${U.fmtN(sr,3)} NAM per kg</small></div><div><small>SFC units</small><b style="font-size:16px;white-space:normal">${mode==='jet'?'mass/h per unit of thrust':'mass/h per unit of shaft power'}</b></div>`}
  relabel();scalc();
  return{
   set(o){if(o.m!=null)sM.to(o.m,900);if(o.vj!=null)sVj.to(o.vj,900);if(o.v0!=null)sV0.to(o.v0,900);if(o.dp!=null)sDp.to(o.dp,900);sRam.set('1')},
   sweepV(){sDp.set(0);sV0.set(0);sVj.set(600);sM.set(100);U.later(()=>sV0.to(480,4000),400)},
   sfc(md,s,t,v){sMode.set(md);sS.set(s);sT.set(t);if(v)sTas.set(v);U.later(()=>root.querySelector('#s-sfc').scrollIntoView({behavior:'smooth',block:'center'}),300)}
  };
 }
});
}
