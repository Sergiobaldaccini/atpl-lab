/* 022-02-08 \u00b7 Air data computer: inputs Pt, Ps, TAT (+AoA) -> transducers -> digital -> corrections (position,
   compressibility, temperature) -> outputs (pressure/baro altitude, VS, CAS, Mach, TAS, SAT, AoA) -> users
   (PFD/EFIS, AFCS/FD, FMS, transponder, GPWS, IRS, FDR, pressurisation). Failure propagation; ADIRU: ADR can be
   switched back on in flight, IR cannot be realigned in flight; airspeed disagree. Logic simplified. */
{
const U=ATPL.U;
ATPL.add({id:'a-adc',subj:'022',sub:'022-02-08',n:5,
 title:'Air data computer (ADC) and ADIRU',
 short:'Inputs Pt, Ps, TAT (and AoA); outputs altitude, V/S, CAS, Mach, TAS, SAT; users PFD, autopilot, FMS, transponder, GPWS, IRS; fail an input and see what is lost',
 weight:'~20%',
 expl:'The <b>air data computer (ADC)</b> takes the raw air data: <b>total pressure</b> (pitot), <b>static pressure</b> and <b>total air temperature</b> (TAT probe), often also <b>angle of attack</b>. <b>Pressure transducers</b> turn them into electrical/digital signals; the computer applies <b>position, compressibility and temperature corrections</b> and sends <b>altitude, vertical speed, CAS, Mach, TAS and SAT</b> to the displays and to every system that needs them. Pipes stop at the ADC: after it, everything is wires. In an <b>ADIRU</b> the ADC part is called the <b>ADR</b> and shares a box with the inertial reference (<b>IR</b>).',
 traps:[
  {q:'ADC inputs: static pressure, total pressure, TAT (+ AoA on many types). Outputs: pressure (and baro-corrected) altitude, vertical speed, CAS, Mach, TAS, SAT (and TAT, AoA). To get TAS it needs Ps, Pt AND temperature.',
   a:'<span class="no">Trap:</span> ground speed, track, heading, attitude, true altitude and radio altitude are NOT ADC outputs (IRS/GNSS/radio altimeter). Fuel flow is not an input.',
   show:s=>s.io()},
  {q:'Users of ADC data: PFD/EFIS (via the symbol generator), autopilot/flight director, autothrottle, FMS, transponder (Mode C/S altitude), GPWS/EGPWS, IRS (baro altitude for the vertical channel, TAS for wind), FDR, pressurisation, stall warning / flight envelope protection.',
   a:'<span class="no">Trap:</span> the magnetic compass, the DG, the RPM indicator, the CVR and the GPS do not use ADC data.',
   show:s=>s.users()},
  {q:'Fail one input and see what is lost: pitot \u2192 CAS, Mach, TAS. Static \u2192 everything pressure-based (altitude, V/S, CAS, Mach, TAS). TAT \u2192 SAT and TAS (Mach still good). AoA vane damaged \u2192 AoA-based functions (stall warning, protections, ADC corrections). Whole ADC lost \u2192 ASI, altimeter and V/S on that side; attitude still good (IRS). Altitude backup at FL200: GPS.',
   a:'The standby instruments are fed directly by the pitot-static pipes, so they still work when an ADC fails.',
   show:s=>s.fail()},
  {q:'ADIRU switched off by mistake in flight: the ADR (air data) part can be switched back on and works again. The IR part CANNOT be realigned in flight (it needs to be stationary), so navigation from that IR is lost for the rest of the flight.',
   a:'Airspeed disagree: a comparator detects the difference and shows a message on the PFD. Cross-check ground speed from the IRS/GNSS; a few knots between sides is normal.',
   show:s=>s.adiru()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ad-f" viewBox="0 0 360 300" role="img" aria-label="Air data computer block diagram"></svg></div>
  <div class="kv" id="ad-k"></div><p class="say" id="ad-say"></p><div class="ctls" id="ad-c"></div>`;
  const f=root.querySelector('#ad-f'),k=root.querySelector('#ad-k'),say=root.querySelector('#ad-say');
  let fail='none',adr=true,ir=true,irLost=false,hl='',ph=0;
  const IN=[['pt','Pitot Pt'],['ps','Static Ps'],['tat','TAT probe'],['aoa','AoA vane']];
  const OUT=[['alt','Altitude',['ps']],['vs','V/S',['ps']],['cas','CAS',['pt','ps']],['mach','Mach',['pt','ps']],['tas','TAS',['pt','ps','tat']],['sat','SAT',['pt','ps','tat']],['aoa','AoA',['aoa']]];
  const USERS=[['PFD / EFIS',['alt','vs','cas','mach','tas','aoa']],['Autopilot / FD',['alt','vs','cas','mach']],['FMS',['alt','cas','mach','tas','sat']],['Transponder',['alt']],['GPWS',['alt','vs','cas']],['IRS',['alt','tas']],['Stall warn. / prot.',['aoa','cas','mach']]];
  function draw(dt){ph+=dt;
   const dead=new Set(fail==='adc'||!adr?['pt','ps','tat','aoa']:fail==='none'?[]:[fail]);
   const okO=o=>!o[2].some(x=>dead.has(x));
   let s='';const y0=24,dy=40;
   s+=`<text class="lbl2" x="4" y="12">INPUTS (pipes)</text><text class="lbl2" x="128" y="12">ADC (wires out)</text><text class="lbl2" x="270" y="12">USERS</text>`;
   IN.forEach(([id,n],i)=>{const y=y0+i*dy*1.6,bad=dead.has(id)&&fail!=='adc'&&adr;
    s+=`<rect x="4" y="${y}" width="84" height="30" rx="6" style="fill:${bad?'var(--bad)':'var(--card)'};stroke:var(--ink)"/><text class="lbl" x="46" y="${y+19}" text-anchor="middle" style="${bad?'fill:#fff':''}">${n}</text>`;
    s+=`<path d="M88 ${y+15} H124" style="stroke:${bad?'var(--bad)':'var(--pt)'};stroke-width:3;${bad?'stroke-dasharray:4 3':''}"/>`});
   const adcBad=fail==='adc'||!adr;
   s+=`<rect x="124" y="20" width="76" height="270" rx="10" style="fill:${adcBad?'rgba(209,36,47,.15)':'var(--bg)'};stroke:var(--ink);stroke-width:2"/><text class="lbl" x="162" y="40" text-anchor="middle">${adr?'ADC':'ADR OFF'}</text><text class="lbl2" x="162" y="54" text-anchor="middle">transducers</text><text class="lbl2" x="162" y="66" text-anchor="middle">A/D + corrections</text>`;
   OUT.forEach((o,i)=>{const y=78+i*30,ok=okO(o),h=hl&&USERS.find(u=>u[0]===hl)?.[1].includes(o[0]);
    s+=`<rect x="132" y="${y}" width="60" height="22" rx="4" style="fill:${ok?(h?'var(--good)':'var(--card)'):'var(--bad)'}"/><text class="lbl" x="162" y="${y+15}" text-anchor="middle" style="${ok&&!h?'':'fill:#fff'}">${o[1]}${ok?'':' \u2715'}</text>`});
   USERS.forEach((u,i)=>{const y=24+i*38,lost=u[1].filter(x=>!okO(OUT.find(o=>o[0]===x))).length,irB=u[0]==='IRS'&&!ir;
    const col=irB?'var(--bad)':lost===u[1].length?'var(--bad)':lost?'var(--hot)':'var(--good)';
    s+=`<path d="M200 ${155} C230 155 230 ${y+14} 258 ${y+14}" style="fill:none;stroke:${col};stroke-width:${hl===u[0]?3:1.5};opacity:.8"/>`;
    s+=`<rect x="258" y="${y}" width="98" height="28" rx="6" style="fill:var(--card);stroke:${col};stroke-width:2"/><text class="lbl" x="307" y="${y+18}" text-anchor="middle" style="font-size:11px">${u[0]}</text>`});
   f.innerHTML=s;
   const nOk=OUT.filter(okO).length;
   k.innerHTML=`<div><small>Outputs OK</small><b>${nOk}/7</b></div><div><small>Attitude (IR)</small><b style="color:${ir?'var(--good)':'var(--bad)'}">${ir?'OK':'LOST'}</b></div><div><small>Standby inst.</small><b style="color:${fail==='pt'||fail==='ps'?'var(--hot)':'var(--good)'}">${fail==='pt'||fail==='ps'?'affected':'OK'}</b></div>`;
   say.innerHTML=hl?`<b>${hl}</b> uses: ${USERS.find(u=>u[0]===hl)[1].map(x=>OUT.find(o=>o[0]===x)[1]).join(', ')}.`:
    !ir?(irLost?`IR switched off in flight: it <b>cannot be realigned</b> while moving. Navigation and attitude from this IR are lost for the rest of the flight.`:'IR off.'):
    !adr?`ADR switched off: all air data from this unit lost \u2014 switch it back <b>ON</b> and it works again.`:
    fail==='pt'?`Pitot lost: CAS, Mach, TAS and SAT invalid; altitude and V/S (static only) still good.`:
    fail==='ps'?`Static lost: every pressure-based output is invalid. Standby instruments share the problem if they use the same port.`:
    fail==='tat'?`TAT lost: no SAT, no TAS. Mach and CAS are still good (they need only Pt and Ps).`:
    fail==='aoa'?`AoA vane damaged: AoA, stall warning / envelope protection and the AoA-based position corrections are affected.`:
    fail==='adc'?`ADC failed: ASI, altimeter and V/S on this side are lost; attitude and heading (IRS) still good. Use the other ADC or the standby instruments.`:
    `Ps + Pt + TAT in \u2192 altitude, V/S, CAS, Mach, TAS, SAT out. Tap \u201cHighlight user\u201d to see who uses what.`}
  const c=root.querySelector('#ad-c');
  const sF=U.seg(c,{label:'Failure',opts:[['none','None'],['pt','Pitot'],['ps','Static'],['tat','TAT'],['aoa','AoA vane'],['adc','Whole ADC']],val:'none',on:v=>{fail=v;hl=''}});
  const sA=U.seg(c,{label:'ADIRU switches (in flight)',opts:[['on','ADR + IR on'],['adr','ADR off'],['ir','IR off']],val:'on',on:v=>{if(v==='ir')irLost=true;adr=v!=='adr';ir=!irLost&&v!=='ir'?true:v==='ir'?false:!irLost;hl=''}});
  const sH=U.seg(c,{label:'Highlight user',opts:[['','None'],...USERS.map(u=>[u[0],u[0]])],val:'',on:v=>{hl=v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();irLost=false;ir=true;sA.set('on');sF.set('none');sH.set('')};
  return{
   io(){base();L(()=>sF.set('tat'),800);L(()=>sF.set('none'),3500)},
   users(){base();USERS.forEach((u,i)=>L(()=>sH.set(u[0]),300+i*1300));L(()=>sH.set(''),300+USERS.length*1300)},
   fail(){base();['pt','ps','tat','aoa','adc'].forEach((x,i)=>L(()=>sF.set(x),300+i*2200));L(()=>sF.set('none'),11500)},
   adiru(){base();L(()=>sA.set('adr'),500);L(()=>sA.set('on'),3000);L(()=>sA.set('ir'),5000);L(()=>sA.set('on'),7500)}
  };
 }
});
}
