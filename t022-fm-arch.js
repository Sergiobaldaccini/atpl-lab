/* 022-11-01/03 \u00b7 FMS architecture and position: inputs (IRS, GPS, DME/DME, VOR/DME, LOC radios autotuned, ADC data, fuel, crew via CDU)
   -> FMC (navigation + performance databases) -> outputs (EFIS ND/PFD, AP/FD, autothrust, radio tuning).
   FMS position = Kalman-filter blend of the sensors (not NDB/ADF, not ACARS/SATCOM). Without GPS it drifts gradually (IRS drift
   corrected by DME/DME where available) and RAIM/RNP APCH capability is lost. Dual FMS: DUAL (master/slave, cross-talk bus),
   INDEPENDENT (cross-talk lost: each CDU only talks to its on-side FMC), SINGLE (one FMC failed: the other does everything). */
{
const U=ATPL.U;
ATPL.add({id:'fm-arch',subj:'022',sub:'022-11-01',n:1,
 title:'FMS: inputs, position blending, dual architecture',
 short:'IRS + GPS + DME/VOR/LOC blended (Kalman) into the FMS position; GPS loss = slow drift + no RAIM; dual, independent, single modes',
 weight:'~35%',
 expl:'The <b>FMS</b> is a computer (<b>FMC</b>) plus a keyboard-screen (<b>CDU/MCDU</b>) plus two <b>databases</b>. It takes data from the <b>IRS</b>, <b>GPS</b>, the radio receivers it tunes by itself (<b>DME</b>, VOR, LOC) and the <b>ADC</b> (TAS, altitude), and blends them with a <b>Kalman filter</b> into one best estimate: the <b>FMS position</b>. From that it computes the 4-D trajectory (lateral, vertical, speed, time) and sends commands to the <b>autopilot/FD and autothrust</b> and pictures to the <b>ND</b>. With two FMCs, one is <b>master</b> and the other <b>slave</b>, kept equal through a <b>cross-talk bus</b>.',
 traps:[
  {q:'Position update sources: GPS, IRS, DME (DME/DME), VOR/DME and LOC. NOT NDB/ADF, NOT ACARS or SATCOM, NOT glide slope, NOT LORAN-C. The displayed position is the FMS position (a blend), not \u201cIRS 1\u201d.',
   a:'Kalman filtering is done in the navigation computer (FMS), not in the DME, VOR or EFIS.',
   show:s=>s.sensors()},
  {q:'Loss of all GPS: the FMS position may deviate GRADUALLY (IRS drift, partly corrected by DME/DME), and GPS integrity monitoring (RAIM) and RNP APCH capability are lost.',
   a:'It does not jump at once. A VOR/DME approach flown on raw VOR/DME data can still be flown with a \u201cposition downgrade\u201d.',
   show:s=>s.gpsLoss()},
  {q:'Autotuning: the FMS tunes the radio navigation aids (not COM frequencies) choosing the best stations for geometry and signal strength, so the computed position is the best available.',
   a:'Typical FMS functions: position, lateral and vertical flight plan, guidance, performance/fuel predictions, radio tuning. NOT TCAS advisories, NOT terrain warnings, NOT checklists.',
   show:s=>s.autotune()},
  {q:'Dual FMS: DUAL mode = one FMC master, one slave, synchronised by the cross-talk bus; a route typed on either MCDU appears on both. Cross-talk problem \u2192 INDEPENDENT mode: each CDU talks only to its on-side FMC. One FMC failed \u2192 SINGLE mode: the other takes over.',
   a:'If one MCDU fails in dual mode, the other MCDU can still program both FMCs. The master FMC drives AP, FD and autothrust.',
   show:s=>s.dual()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fa-f" viewBox="0 0 360 240" role="img" aria-label="FMS inputs, position error and dual architecture"></svg></div>
  <div class="kv" id="fa-k"></div><p class="say" id="fa-say"></p><div class="ctls" id="fa-c"></div>`;
  const f=root.querySelector('#fa-f'),k=root.querySelector('#fa-k'),say=root.querySelector('#fa-say');
  const S={gps:true,irs:true,dme:true,vor:true,loc:false,ndb:false};
  let err=0.05,mode='dual',msg='',tt=0,tune=0;
  const target=()=>S.gps?0.05:S.dme?0.25:S.vor?0.8:S.irs?2.5:9;
  function draw(dt){tt+=dt;const tg=target();err+=(tg-err)*Math.min(1,dt*(tg>err?0.25:1.2));
   let s='';
   const ins=[['gps','GPS'],['irs','IRS'],['dme','DME/DME'],['vor','VOR/DME'],['loc','LOC'],['ndb','NDB']];
   ins.forEach(([id,n],i)=>{const y=12+i*24,on=S[id],used=on&&id!=='ndb';
    s+=`<rect x="4" y="${y}" width="74" height="20" rx="5" style="fill:${used?'var(--cold)':'var(--card)'};stroke:var(--line)"/><text x="41" y="${y+14}" text-anchor="middle" style="font:600 11px Barlow;fill:${used?'#fff':'var(--mute)'}">${n}${id==='ndb'?' \u2717':''}</text>`;
    s+=`<path d="M78 ${y+10} L120 70" style="fill:none;stroke:${used?'var(--cold)':'var(--line)'};stroke-width:${used?2:1}"/>`});
   s+=`<text class="lbl2" x="4" y="164">ADC: TAS, altitude \u00b7 fuel \u00b7 crew via CDU</text>`;
   // FMC boxes
   const fmc=(x,lab,st)=>`<rect x="${x}" y="46" width="70" height="50" rx="8" style="fill:${st==='fail'?'var(--bad)':'#0a0e13'}"/><text x="${x+35}" y="66" text-anchor="middle" style="font:700 13px 'Barlow Condensed';fill:#fff">${lab}</text><text x="${x+35}" y="84" text-anchor="middle" style="font:600 10px Barlow;fill:#9aa6b3">${st}</text>`;
   const st1=mode==='single'?'fail':mode==='dual'?'master':'own side',st2=mode==='dual'?'slave':mode==='single'?'does all':'own side';
   s+=fmc(120,'FMC 1',st1)+fmc(200,'FMC 2',st2);
   s+=`<line x1="190" y1="60" x2="200" y2="60" style="stroke:${mode==='dual'?'var(--good)':'var(--bad)'};stroke-width:3;stroke-dasharray:${mode==='dual'?'none':'3 3'}"/><text class="lbl2" x="150" y="40">cross-talk bus ${mode==='dual'?'OK':mode==='independent'?'LOST':'-'}</text>`;
   s+=`<path d="M270 70 L290 70" style="stroke:var(--mute);stroke-width:2"/><text class="lbl2" x="292" y="56">AP/FD</text><text class="lbl2" x="292" y="70">A/THR</text><text class="lbl2" x="292" y="84">ND/PFD</text><text class="lbl2" x="292" y="98">nav radios</text>`;
   if(S.dme||S.vor){const a=tt*1.5+tune;s+=`<text class="lbl2" x="126" y="114">autotune: best geometry + signal</text><circle cx="${200+30*Math.cos(a)}" cy="${128+6*Math.sin(a)}" r="3" style="fill:var(--hot)"/>`}
   // position error circle vs RNP
   const cx=210,cy=196,sc=12;
   s+=`<circle cx="${cx}" cy="${cy}" r="${1*sc}" style="fill:none;stroke:var(--good);stroke-width:2;stroke-dasharray:4 3"/><text class="lbl2" x="${cx+16}" y="${cy-8}">RNP 1</text>`;
   s+=`<circle cx="${cx}" cy="${cy}" r="${Math.min(40,Math.max(2,err*sc))}" style="fill:var(--hot);opacity:.25;stroke:var(--hot)"/><circle cx="${cx}" cy="${cy}" r="2.5" style="fill:var(--ink)"/>`;
   s+=`<text class="lbl2" x="${cx-60}" y="${cy+42}">estimated position error</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Pos. error</small><b>${err.toFixed(2)}<i>NM</i></b></div><div><small>RAIM</small><b>${S.gps?'OK':'lost'}</b></div><div><small>FMS mode</small><b>${mode==='independent'?'indep.':mode}</b></div>`;
   say.innerHTML=msg||(S.gps?'GPS + IRS + DME blended: error well inside RNP 1.':'No GPS: the error <b>grows slowly</b> towards what DME/VOR/IRS allow.');
  }
  const c=root.querySelector('#fa-c');
  const sens=U.seg(c,{label:'Toggle a sensor',opts:[['gps','GPS'],['irs','IRS'],['dme','DME'],['vor','VOR'],['loc','LOC'],['ndb','NDB']],val:'',on:v=>{S[v]=!S[v];msg=v==='ndb'?'NDB is <b>not</b> an FMS position input: nothing changes.':''}});
  const sM=U.seg(c,{label:'Dual FMS mode',opts:[['dual','Dual'],['independent','Independent'],['single','Single (FMC1 fail)']],val:'dual',on:v=>{mode=v;msg=({dual:'Master/slave, cross-talk OK: a route typed on either MCDU appears on both.',independent:'Cross-talk lost: each MCDU talks only to its <b>on-side</b> FMC.',single:'FMC1 failed: FMC2 does everything; revert to other sources if needed.'})[v]}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const reset=()=>{Object.assign(S,{gps:true,irs:true,dme:true,vor:true,loc:false,ndb:false});err=0.05;sM.set('dual',false);mode='dual'};
  return{
   sensors(){clr();reset();S.loc=true;msg='Inputs used: GPS, IRS, DME, VOR/DME, LOC. NDB is ignored.';L(()=>{S.ndb=true;msg='NDB switched on: <b>no effect</b> on the FMS position.'},2500)},
   gpsLoss(){clr();reset();L(()=>{S.gps=false;msg='GPS lost: error grows <b>gradually</b>; RAIM lost.'},800);L(()=>{S.dme=false;S.vor=false;msg='Out of DME range too: only IRS \u2014 drift keeps growing.'},6000)},
   autotune(){clr();reset();tune+=2;msg='The FMS autotunes DME/VOR stations with the best geometry and signal.'},
   dual(){clr();reset();sM.set('dual');L(()=>sM.set('independent'),2800);L(()=>sM.set('single'),5600)}
  };
 }
});
}
