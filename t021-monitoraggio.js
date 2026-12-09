/* 021-11-04 · Power setting and engine monitoring. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'monitoraggio',subj:'021',sub:'021-11-04',n:2,
 title:'Power setting and engine monitoring',
 short:'N1 or EPR for thrust, torque for turboprops, engine indications, vibration, trending, exceedances, flight idle vs ground idle',
 weight:'~12%',
 expl:'Thrust cannot be measured directly, so the crew sets it with a parameter that follows it closely: <b>N1</b> (fan speed, % RPM) or <b>EPR</b> (turbine exit pressure ÷ compressor inlet pressure) on a turbofan, <b>torque</b> on a turboprop (torque × RPM = power). Other gauges watch the engine’s health: N2, EGT, fuel flow, oil pressure, temperature and quantity, vibration, chip and filter-bypass cautions. <b>Engine trending</b> records these values over many flights to spot slow deterioration early and plan maintenance. Every limit exceedance must be written in the technical log.',
 traps:[
  {q:'Turbofan thrust is set and monitored with N1 or EPR.',
   a:'N1 = rotational speed of the LP spool (fan, LP compressor, LP turbine), usually in % RPM. <span class="no">Trap:</span> “N1 or N2”, “N1 or fuel flow”, “ratio between fan speed and second spool speed”.',
   show:s=>s.thrust()},
  {q:'Turboprop power is set and monitored with torque (proportional to power at constant RPM).',
   a:'<span class="no">Trap:</span> “the helix (propeller) speed”, “EPR” or “fuel flow / fuel pressure”.',
   show:s=>s.tp()},
  {q:'Engine monitoring indications: oil temperature, oil pressure, fuel flow, chip detector caution, fuel filter bypass.',
   a:'Hydraulic pressure and outside air temperature are not engine-monitoring indications.',
   show:null},
  {q:'Vibration sensors indicate imbalance of one or both spools.',
   a:'Typical causes: blade damage (FOD, bird strike), ice on the fan, bearing problems. <span class="no">Trap:</span> “bearing problems only” or “tip clearance below minimum”.',
   show:s=>s.vib()},
  {q:'Engine trending: analyse parameters over time to predict engine life, detect anomalies and plan maintenance.',
   a:'Not a one-off test, a fleet comparison of aircraft performance or a non-destructive inspection.',
   show:s=>s.trend()},
  {q:'Any exceedance of an engine limit (EGT, EPR, N1, N2...) must be recorded in the technical log, however brief.',
   a:'<span class="no">Trap:</span> “only EGT”, “only overspeed”, “not if less than 2 minutes”, “inform the engineers at the end of the day”. A continued EGT exceedance can cause structural damage (creep, deformation) in the turbine.',
   show:s=>s.exceed()},
  {q:'Flight (approach) idle is higher than ground idle so the engine can accelerate quickly for a go-around.',
   a:'Large engines need time to spool up: from a low RPM it takes several seconds to reach go-around thrust. Before shutdown the engine runs at ground idle for a short time to let the core cool down.',
   show:s=>s.spool()}
 ],
 build(root){
  root.innerHTML=`<div class="panel" id="mo-p"></div>
  <p class="say" id="mo-say"></p>
  <div class="ctls" id="mo-c"></div>
  <div class="card"><h3>Spool-up: go-around from idle</h3><div class="spark" style="height:130px"><svg id="mo-s"></svg></div><p class="say" id="mo-ss"></p><div class="ctls" id="mo-sc"></div></div>
  <div class="card"><h3>Engine trending: EGT margin over time</h3><div class="spark" style="height:130px"><svg id="mo-t"></svg></div><p class="say" id="mo-ts"></p><div class="ctls" id="mo-tc"></div></div>`;
  const P=root.querySelector('#mo-p'),say=root.querySelector('#mo-say');
  let TYPE='fan',tl=70,fault='none',vib=.4,exc=false;
  const g1=U.gauge(P,{label:'N1 % (thrust)',min:0,max:110,red:104,fmt:v=>v.toFixed(1)}),g2=U.gauge(P,{label:'EPR',min:.9,max:1.7,fmt:v=>v.toFixed(2)}),g3=U.gauge(P,{label:'EGT °C',min:200,max:1000,red:950}),
   g4=U.gauge(P,{label:'N2 %',min:0,max:110,red:105,fmt:v=>v.toFixed(1)}),g5=U.gauge(P,{label:'Fuel flow kg/h',min:0,max:6000}),g6=U.gauge(P,{label:'Vibration (units)',min:0,max:5,red:4,fmt:v=>v.toFixed(1)});
  const lab=[...P.querySelectorAll('.g-l')];
  function upd(){const x=tl/100;let n1=22+80*x,epr=1+.6*x**1.3,egt=420+470*x**1.4,n2=60+42*x**.7,ff=300+5200*x**1.6;
   if(TYPE==='tp'){lab[0].textContent='Torque % (power)';lab[1].textContent='Np RPM';n1=8+92*x;epr=1;}else{lab[0].textContent='N1 % (thrust)';lab[1].textContent='EPR'}
   if(fault==='exceed'){egt=Math.max(egt,975)}
   g1.set(n1);if(TYPE==='tp'){g2.set(1.3)}else g2.set(epr);g3.set(egt);g4.set(n2);g5.set(ff);g6.set(fault==='vib'?4.6:vib+.6*x);
   say.innerHTML=fault==='vib'?'<span class="no">High vibration</span> on the N1 spool: imbalance (e.g. fan blade damage or ice). Reduce thrust as the checklist says and monitor.':
    fault==='exceed'?'<span class="no">EGT over the limit.</span> Reduce thrust and <b>record the exceedance in the technical log</b>, however brief. Maintenance decides on inspection.':
    TYPE==='tp'?'Turboprop: power is set with <b>torque</b>; propeller RPM is held by the governor.':`Thrust set with <b>N1</b> (or EPR on some engines): ${n1.toFixed(1)}% N1, EPR ${epr.toFixed(2)}.`}
  const c=root.querySelector('#mo-c');
  const sTy=U.seg(c,{label:'Engine',opts:[['fan','Turbofan'],['tp','Turboprop']],val:TYPE,on:v=>{TYPE=v;upd()}});
  const sTl=U.slider(c,{label:'Thrust / power lever',min:0,max:100,val:tl,fmt:v=>Math.round(v)+'%',on:v=>{tl=v;upd()}});
  const sF=U.seg(c,{label:'Event',opts:[['none','None'],['vib','Fan imbalance'],['exceed','EGT exceedance']],val:fault,on:v=>{fault=v;upd()}});
  upd();
  /* spool up */
  const ss=root.querySelector('#mo-s'),sst=root.querySelector('#mo-ss');let idle='flight',tt=-1,hist=[];
  function sdraw(){const W=ss.clientWidth,H=ss.clientHeight;if(!W)return;const sx=t=>30+(W-40)*t/10,sy=v=>H-12-(H-24)*v/100;
   const curve=st=>{let d='',n=st;for(let i=0;i<=100;i++){const t=i/10;const k=st<40?.33:.6;n=100-(100-st)*Math.exp(-k*Math.max(0,t-(st<40?1:.3)));d+=`${i?'L':'M'}${sx(t).toFixed(1)} ${sy(n).toFixed(1)}`}return d};
   let s=`<line x1="30" x2="${W-10}" y1="${sy(95)}" y2="${sy(95)}" style="stroke:var(--mute);stroke-dasharray:4 4"/><text class="lbl2" x="${W-12}" y="${sy(95)-4}" text-anchor="end">go-around thrust</text>`;
   s+=`<path d="${curve(25)}" style="fill:none;stroke:var(--bad);stroke-width:${idle==='ground'?3:1.4};opacity:${idle==='ground'?1:.5}"/><path d="${curve(45)}" style="fill:none;stroke:var(--good);stroke-width:${idle==='flight'?3:1.4};opacity:${idle==='flight'?1:.5}"/>`;
   s+=`<text class="lbl2" x="34" y="${sy(25)+14}">ground idle start</text><text class="lbl2" x="34" y="${sy(45)-6}">flight idle start</text>`;
   for(let i=0;i<=10;i+=2)s+=`<text class="lbl2" x="${sx(i)}" y="${H}" text-anchor="middle">${i}s</text>`;
   ss.innerHTML=s;sst.innerHTML=idle==='flight'?'From <b>flight (approach) idle</b> the engine reaches go-around thrust in about 5 s.':'From <b>ground idle</b> it would take about 8–9 s: too slow for a go-around. That is why flight idle is higher.'}
  const sI=U.seg(root.querySelector('#mo-sc'),{label:'Starting from',opts:[['flight','Flight idle'],['ground','Ground idle']],val:idle,on:v=>{idle=v;sdraw()}});
  U.observe(ss,sdraw);
  /* trend */
  const ts=root.querySelector('#mo-t'),tst=root.querySelector('#mo-ts');let cyc=0;
  const margin=c=>{let m=80-c*.012;if(c>2400)m-=18;return m};
  function tdraw(){const W=ts.clientWidth,H=ts.clientHeight;if(!W)return;const sx=c=>30+(W-40)*c/4000,sy=m=>H-14-(H-24)*m/90;let d='';
   for(let c=0;c<=cyc;c+=50){d+=`${c?'L':'M'}${sx(c).toFixed(1)} ${sy(margin(c)).toFixed(1)}`}
   ts.innerHTML=`<line x1="30" x2="${W-10}" y1="${sy(20)}" y2="${sy(20)}" style="stroke:var(--bad);stroke-dasharray:4 4"/><text class="lbl2" x="${W-12}" y="${sy(20)-4}" text-anchor="end">plan removal</text><path d="${d}" style="fill:none;stroke:var(--hot);stroke-width:2.6"/><text class="lbl2" x="32" y="12">EGT margin °C</text><text class="lbl2" x="${W-12}" y="${H-2}" text-anchor="end">flight cycles → ${cyc}</text>`;
   tst.innerHTML=cyc<2400?'Slow, normal deterioration: the trend lets maintenance <b>predict</b> when the engine will need work.':'<span class="no">Step change</span> in the trend: an anomaly (e.g. damage) detected early, before any limit is reached.'}
  const tc=root.querySelector('#mo-tc');const bt=document.createElement('button');bt.type='button';bt.className='btn';bt.textContent='Fly 400 more cycles';tc.appendChild(bt);
  bt.addEventListener('click',()=>{cyc=Math.min(4000,cyc+400);tdraw()});
  const br=document.createElement('button');br.type='button';br.className='btn';br.textContent='Reset';tc.appendChild(br);br.addEventListener('click',()=>{cyc=0;tdraw()});
  U.observe(ts,tdraw);
  const sc=el=>U.later(()=>el.scrollIntoView({behavior:'smooth',block:'center'}),300);
  return{
   thrust(){sF.set('none');sTy.set('fan');sTl.set(20);U.later(()=>sTl.to(95,2000),400)},
   tp(){sF.set('none');sTy.set('tp');sTl.set(20);U.later(()=>sTl.to(90,2000),400)},
   vib(){sTy.set('fan');sTl.set(80);sF.set('vib')},
   exceed(){sTy.set('fan');sTl.set(98);sF.set('exceed')},
   trend(){cyc=0;tdraw();[1,2,3,4,5,6,7,8].forEach(i=>U.later(()=>{cyc=i*400;tdraw()},i*500));sc(ts)},
   spool(){sI.set('ground');U.later(()=>sI.set('flight'),2500);sc(ss)}
  };
 }
});
}
