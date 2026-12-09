/* 022-12-01/02 \u00b7 Flight warning system (FWS): alert levels per CS-25.1322 (warning red = immediate awareness +
   immediate action; caution amber = immediate awareness + subsequent action; advisory = awareness, action may be
   needed, not red; green = safe operation). Master WARNING/CAUTION lights in each pilot's primary field of view,
   aural attention-getters, EFIS (ECAM/EICAS message) vs non-EFIS central warning panel (CWP) annunciators.
   Acknowledge = press master light: light off + aural silenced, the message stays until the fault clears.
   Special-alert priority (typical): stall > windshear > GPWS > TCAS. Behaviour typical, details type-dependent. */
{
const U=ATPL.U;
const EV={
 fire:{lvl:'W',txt:'ENG 1 FIRE',cwp:'ENG FIRE'},
 ovs:{lvl:'W',txt:'OVERSPEED',cwp:'OVSPD'},
 hyd:{lvl:'C',txt:'HYD SYS B LO PR',cwp:'HYD LO PR'},
 gen:{lvl:'C',txt:'GEN 2 OFF',cwp:'GEN OFF'},
 brk:{lvl:'C',txt:'BRAKE TEMP HI',cwp:'BRK TEMP'},
 adv:{lvl:'A',txt:'FUEL IMBALANCE',cwp:'FUEL IMBAL'}};
const COL={W:'#ff4a3d',C:'#f2b630',A:'#e9eef3'};
ATPL.add({id:'al-fws',subj:'022',sub:'022-12-02',n:1,
 title:'Flight warning system: warning, caution, advisory',
 short:'Red warning = act now, amber caution = know now and act later, advisory = awareness; master lights, aural, ECAM/EICAS vs central warning panel',
 weight:'~30%',
 expl:'The <b>flight warning system (FWS)</b> collects failures and limit exceedances from all the aircraft systems, sorts them by urgency and tells the crew. It does <b>not</b> fix anything itself and does not talk to ATC. <b>Warning</b> (red): you must know <b>now</b> and act <b>now</b> (engine fire, overspeed). <b>Caution</b> (amber): you must know now, the action can follow. <b>Advisory</b>: just be aware. The red or amber <b>master light</b> in front of each pilot plus a sound grab your attention; the <b>message</b> (ECAM/EICAS screen, or a lit caption on the <b>central warning panel</b> without EFIS) tells you <b>what</b> failed.',
 traps:[
  {q:'Definitions (CS-25): warning = immediate crew awareness AND immediate action; caution = immediate awareness, subsequent action; advisory = crew awareness, subsequent action MAY be required.',
   a:'Colours: red = warning, amber/yellow = caution, green = safe operation; advisories are never red (typically white/cyan, preferably not amber). The operator cannot choose any colour.',
   show:s=>s.trio()},
  {q:'Pilot doing paperwork, not looking at the panel: a caution must still catch the eye \u2014 an amber master light in each pilot\u2019s primary field of view plus an aural alert.',
   a:'<span class="no">Trap:</span> \u201camber on the ECAM with no aural\u201d or \u201coverhead panel / pedestal\u201d. Master WARNING/CAUTION lights sit on the glareshield in each pilot\u2019s primary field of view.',
   show:s=>s.ev('hyd')},
  {q:'Without EFIS, the master caution only says \u201csomething is wrong\u201d. The crew finds WHAT from the lit annunciator on the central warning panel (CWP).',
   a:'With EFIS the message appears on ECAM (Airbus) or EICAS (Boeing), not on the PFD or ND.',
   show:s=>s.cwp()},
  {q:'Sequence after a master warning: acknowledge (press the light) \u2192 the aural is silenced \u2192 then carry out the procedure. Pressing the light does not clear the failure: the message stays.',
   a:'Warnings have the highest priority and their aural takes priority over a caution\u2019s. Typical master warnings: engine fire, overspeed. Brake overheat is usually a caution.',
   show:s=>s.ack()},
  {q:'Special alerts have a fixed priority so that only one voice speaks: stall > windshear > GPWS > TCAS (typical). The stall aural is unique, not the master-warning chime.',
   a:'When a higher one is active, lower ones are inhibited or queued (e.g. TCAS RAs inhibited during GPWS/windshear alerts).',
   show:s=>s.prio()},
  {q:'With engine parameters the flight warning computer triggers an alert when a threshold is exceeded (and can launch the related procedure display). It does not predict trends or shut the engine down.',
   a:'FWS = draws attention, identifies the failure, prioritises. It does not test systems as its purpose, nor take corrective action, nor send messages to ATC.',
   show:s=>s.ev('ovs')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fw-f" viewBox="0 0 360 236" role="img" aria-label="Flight warning system"></svg></div>
  <p class="say" id="fw-say"></p><div class="ctls" id="fw-c"></div>`;
  const f=root.querySelector('#fw-f'),say=root.querySelector('#fw-say');
  let on={},ack={},disp='efis',sp=null,ph=0,msg='';
  function lv(){const a=Object.keys(on);const w=a.some(k=>EV[k].lvl==='W'&&!ack[k]),c=a.some(k=>EV[k].lvl==='C'&&!ack[k]);return{w,c}}
  function draw(dt){ph+=dt;const {w,c}=lv();const bl=Math.sin(ph*9)>0;
   let s=`<rect x="0" y="0" width="360" height="236" rx="10" style="fill:#0a0e13"/>`;
   s+=`<rect x="6" y="6" width="348" height="40" rx="6" style="fill:#1b222b"/><text x="180" y="20" text-anchor="middle" style="font:500 10px Barlow;fill:#8a96a3">GLARESHIELD (primary field of view)</text>`;
   [[14,'CAPT'],[262,'F/O']].forEach(([x,n])=>{
    s+=`<rect x="${x}" y="24" width="40" height="18" rx="3" style="fill:${w&&bl?'#ff4a3d':'#3a1416'}"/><text x="${x+20}" y="31" text-anchor="middle" style="font:700 6.5px Barlow;fill:${w&&bl?'#fff':'#8b4a4a'}">MASTER</text><text x="${x+20}" y="39" text-anchor="middle" style="font:700 6.5px Barlow;fill:${w&&bl?'#fff':'#8b4a4a'}">WARNING</text>`;
    s+=`<rect x="${x+44}" y="24" width="40" height="18" rx="3" style="fill:${c?'#f2b630':'#3a3014'}"/><text x="${x+64}" y="31" text-anchor="middle" style="font:700 6.5px Barlow;fill:${c?'#000':'#80703a'}">MASTER</text><text x="${x+64}" y="39" text-anchor="middle" style="font:700 6.5px Barlow;fill:${c?'#000':'#80703a'}">CAUTION</text>`});
   const aur=sp?sp:w?'continuous repetitive chime':c?'single chime':'\u2014';
   s+=`<text x="180" y="62" text-anchor="middle" style="font:600 12px Barlow;fill:${aur==='\u2014'?'#6b7682':'#ffd21f'}">${aur}</text>`;
   if(disp==='efis'){
    s+=`<rect x="70" y="72" width="220" height="156" rx="6" style="fill:#000;stroke:#39424d"/><text x="180" y="86" text-anchor="middle" style="font:500 10px Barlow;fill:#8a96a3">ECAM / EICAS message area</text>`;
    const a=Object.keys(on).sort((x,y)=>'WCA'.indexOf(EV[x].lvl)-'WCA'.indexOf(EV[y].lvl));
    a.forEach((k,i)=>{s+=`<text x="84" y="${108+i*20}" style="font:700 14px 'Barlow Condensed';fill:${COL[EV[k].lvl]}">${EV[k].txt}</text><text x="276" y="${108+i*20}" text-anchor="end" style="font:500 10px Barlow;fill:#6b7682">${EV[k].lvl==='W'?'warning':EV[k].lvl==='C'?'caution':'advisory'}</text>`});
    if(!a.length)s+=`<text x="180" y="150" text-anchor="middle" style="font:500 12px Barlow;fill:#43d27a">no alerts</text>`;
   }else{
    s+=`<text x="180" y="86" text-anchor="middle" style="font:500 10px Barlow;fill:#8a96a3">CENTRAL WARNING PANEL (annunciators)</text>`;
    Object.keys(EV).forEach((k,i)=>{const x=36+(i%3)*98,y=96+Math.floor(i/3)*44,l=on[k],cl=COL[EV[k].lvl];
     s+=`<rect x="${x}" y="${y}" width="90" height="34" rx="3" style="fill:${l?cl:'#1b222b'};stroke:#39424d"/><text x="${x+45}" y="${y+21}" text-anchor="middle" style="font:700 12px 'Barlow Condensed';fill:${l?'#000':'#4f5a66'}">${EV[k].cwp}</text>`});
    s+=`<text x="180" y="200" text-anchor="middle" style="font:500 11px Barlow;fill:#8a96a3">red = warning \u00b7 amber = caution \u00b7 white/blue = advisory</text>`;
   }
   f.innerHTML=s;
   say.innerHTML=msg||'Toggle failures below and see which master light, sound and message appear.'}
  const c=root.querySelector('#fw-c');
  U.seg(c,{label:'Flight deck',opts:[['efis','EFIS (ECAM/EICAS)'],['cwp','No EFIS (warning panel)']],val:'efis',on:v=>{disp=v}}).el.id='fw-disp';
  const dSeg=c.lastChild;
  const evd=document.createElement('div');evd.className='ctl';evd.innerHTML='<label><span>Failures (tap to toggle)</span></label><div class="seg">'+Object.keys(EV).map(k=>`<button type="button" data-k="${k}">${EV[k].txt}</button>`).join('')+'</div>';c.appendChild(evd);
  const paint=()=>evd.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(!!on[b.dataset.k])));
  evd.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.k;if(on[k]){delete on[k];delete ack[k]}else{on[k]=1;delete ack[k]}msg='';paint()}));
  const bd=document.createElement('div');bd.className='seg';bd.innerHTML='<button type="button" class="btn red">Press MASTER light</button><button type="button" class="btn">Clear all</button>';c.appendChild(bd);
  const [bA,bC]=bd.querySelectorAll('button');
  const press=()=>{Object.keys(on).forEach(k=>ack[k]=1);msg='Acknowledged: master light OFF, aural silenced \u2014 but the <b>message stays</b> until the failure is gone. Now do the procedure.'};
  bA.addEventListener('click',press);bC.addEventListener('click',()=>{on={};ack={};sp=null;msg='';paint()});
  const setDisp=v=>{disp=v;dSeg.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)))};
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';sp=null};
  const base=d=>{clr();on={};ack={};setDisp(d||'efis');paint()};
  return{
   trio(){base();L(()=>{on.adv=1;paint();msg='Advisory: awareness only \u2014 no master light, no sound, white message.'},200);L(()=>{on.gen=1;paint();msg='Caution: AMBER master caution + single chime \u2014 know now, act later.'},2200);L(()=>{on.fire=1;paint();msg='Warning: RED flashing master warning + continuous chime \u2014 act immediately.'},4400)},
   ev(k){base();L(()=>{on[k]=1;paint();msg=EV[k].lvl==='W'?'<b>'+EV[k].txt+'</b> is a WARNING: red master light in front of both pilots + continuous aural.':'<b>'+EV[k].txt+'</b>: amber master caution in each pilot\u2019s primary field of view + aural \u2014 noticed even while looking down.'},200)},
   cwp(){base('cwp');L(()=>{on.hyd=1;paint();msg='No EFIS: master caution comes on; the lit <b>HYD LO PR</b> caption on the central warning panel tells you what failed.'},200)},
   ack(){base();L(()=>{on.fire=1;paint();msg='Master warning: first acknowledge it\u2026'},200);L(press,2600)},
   prio(){base();L(()=>{sp='\u201cSTALL\u201d + stick shaker (windshear, GPWS, TCAS waiting)';msg='Stall, windshear, terrain and traffic at the same time: only the highest priority speaks \u2014 <b>stall &gt; windshear &gt; GPWS &gt; TCAS</b>.'},200);L(()=>{sp='\u201cWINDSHEAR\u201d (GPWS, TCAS waiting)';msg='Stall cleared: next in line is windshear.'},3600);L(()=>{sp='\u201cPULL UP\u201d (TCAS waiting)';msg='Then GPWS; TCAS comes last.'},6400)}
  };
 }
});
}
