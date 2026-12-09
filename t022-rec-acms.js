/* 022-14-03 Maintenance and monitoring: aircraft sensors -> DFDAU (digital flight data acquisition unit) -> FDR
   (mandatory, crash-protected) and -> ACMS (DMU data management unit). ACMS outputs: QAR (quick access recorder,
   removable media for maintenance/FDM), cockpit printer, ACARS/ATSU datalink sent automatically without crew
   notification, wireless download after landing. FDM programme (ORO.AOC.130): data analysed on the ground,
   de-identified, to find adverse safety trends and tailor training; not real-time crew alerts, not automatic reports
   to the authority, not individual pilot rating. Redundancy = duplication/triplication of critical systems. */
{
const U=ATPL.U;
ATPL.add({id:'rec-acms',subj:'022',sub:'022-14-03',n:1,
 title:'ACMS, QAR and flight data monitoring (FDM)',
 short:'DFDAU feeds FDR and ACMS; ACMS outputs QAR, printer, ACARS without crew notification; FDM finds safety trends, anonymously',
 weight:'~20%',
 expl:'All the sensor signals go first to the <b>Digital Flight Data Acquisition Unit (DFDAU)</b>. It sends the mandatory parameters to the <b>FDR</b> (for accidents) and a richer data set to the <b>Aeroplane Condition Monitoring System (ACMS)</b>. The ACMS watches engines and systems for maintenance and sends its reports <b>by itself</b>: over <b>ACARS datalink</b> without telling the crew, by <b>wireless</b> download after landing, on the cockpit <b>printer</b>, or onto a <b>Quick Access Recorder (QAR)</b> whose media is easy to remove. The airline\u2019s <b>Flight Data Monitoring (FDM)</b> programme analyses these data on the ground, <b>de-identified</b>, to spot safety trends and improve training.',
 traps:[
  {q:'Input data of the ACMS comes from the DFDAU (the same unit that feeds the FDR).',
   a:'Not from the CVR or the FDR itself.',
   show:s=>s.flow('in')},
  {q:'ACMS reports reach maintenance automatically, without pilot action: datalink (ACARS/ATSU) in flight without crew notification, wireless after landing, the printer, or the QAR.',
   a:'<span class="no">Not</span> by the pilot on the radio, and not by downloading the crash-protected FDR.',
   show:s=>s.flow('out')},
  {q:'QAR = the ACMS recorder that gives quick access to the data for maintenance and FDM. The FDR is crash-protected and is not used for routine analysis.',
   a:'Components of an ACMS: aircraft input data, a data management unit, a recording unit, outputs (printer, ACARS).',
   show:s=>s.flow('qar')},
  {q:'FDM programme: collects and analyses flight data to identify adverse safety trends and tailor training. Data is de-identified (anonymous), not used to rate individual pilots.',
   a:'<span class="no">Not</span> real-time alerts to the crew, not automatic reports to the authority, not automatic checklists.',
   show:s=>s.flow('fdm')},
  {q:'The FDR and the ACMS together can be used for accident analysis and trouble-shooting.',
   a:'Redundancy (a different idea): duplication or triplication of critical systems, so one failure does not lose the function.',
   show:s=>s.flow('all')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ac-f" viewBox="0 0 360 300" role="img" aria-label="Data flow"></svg></div>
  <div class="kv" id="ac-k"></div><p class="say" id="ac-say"></p><div class="ctls" id="ac-c"></div>`;
  const f=root.querySelector('#ac-f'),k=root.querySelector('#ac-k'),say=root.querySelector('#ac-say');
  let mode='all',gnd=false,t=0,msg='';
  const B={sens:[10,20,90,40,'Sensors / systems'],dfd:[135,20,90,40,'DFDAU'],fdr:[260,20,90,40,'FDR'],acms:[135,100,90,40,'ACMS (DMU)'],qar:[10,180,90,36,'QAR'],prn:[110,180,70,36,'Printer'],acars:[190,180,70,36,'ACARS'],wifi:[270,180,80,36,'Wireless'],gnd:[100,250,170,40,'Ground: maintenance + FDM']};
  const E=[['sens','dfd','in'],['dfd','fdr','in'],['dfd','acms','in'],['acms','qar','qar'],['acms','prn','out'],['acms','acars','out'],['acms','wifi','out'],['qar','gnd','qar'],['acars','gnd','out'],['wifi','gnd','out']];
  const ctr=b=>[B[b][0]+B[b][2]/2,B[b][1]+B[b][3]/2];
  function act(e){if(mode==='all')return true;if(mode==='fdm')return e[1]==='gnd'||e[2]==='qar';if(mode==='out')return e[2]==='out';return e[2]===mode||(mode==='qar'&&e[2]==='in'&&e[1]!=='fdr')}
  function on(b){if(b==='wifi')return gnd;if(b==='acars')return !gnd||true;return true}
  function draw(dt){t+=dt;let s='';
   E.forEach(e=>{const[a,b]=e,[x1,y1]=ctr(a),[x2,y2]=ctr(b),A=act(e)&&!(b==='wifi'&&!gnd)&&!(a==='wifi'&&!gnd);
    s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${A?'var(--cold)':'var(--line)'};stroke-width:${A?3:1.5}"/>`;
    if(A){const p=(t*.6)%1;s+=`<circle cx="${x1+(x2-x1)*p}" cy="${y1+(y2-y1)*p}" r="4" style="fill:var(--cold)"/>`}});
   Object.entries(B).forEach(([id,[x,y,w,h,n]])=>{const orange=id==='fdr',hi=(mode==='fdm'&&id==='gnd')||(mode==='in'&&id==='dfd')||(mode==='qar'&&id==='qar')||(mode==='out'&&id==='acars');
    const dim=id==='wifi'&&!gnd;
    s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" style="fill:${orange?'#ff7a1a':hi?'var(--good)':'var(--card)'};stroke:var(--ink);stroke-width:${hi?3:1.5};opacity:${dim?.4:1}"/><text x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" style="font:700 ${w<80?10:11}px Barlow;fill:${orange?'#1b1b1b':hi?'#fff':'var(--ink)'}">${n}</text>`});
   s+=`<text x="305" y="76" text-anchor="middle" class="lbl2">crash-protected,</text><text x="305" y="89" text-anchor="middle" class="lbl2">for investigators</text>`;
   s+=`<text x="305" y="106" text-anchor="middle" class="lbl2">${gnd?'on ground: wireless too':'in flight: datalink'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Aircraft</small><b style="font-size:16px">${gnd?'landed':'in flight'}</b></div><div><small>Crew action</small><b>none</b></div><div><small>FDM data</small><b style="font-size:16px">anonymous</b></div>`;
   say.innerHTML=msg||'Tap a view below. Blue lines carry data.'}
  const c=root.querySelector('#ac-c');
  const sM=U.seg(c,{label:'View',opts:[['all','All'],['in','Inputs'],['out','Reports'],['qar','QAR'],['fdm','FDM']],val:'all',on:v=>{mode=v;msg=''}});
  const sG=U.seg(c,{label:'Aircraft',opts:[['air','In flight'],['gnd','Landed']],val:'air',on:v=>{gnd=v==='gnd'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const M={in:'Sensors \u2192 DFDAU \u2192 FDR (mandatory) and ACMS. The ACMS gets its data from the DFDAU.',
   out:'ACMS reports go out automatically: ACARS datalink in flight (the crew is not notified), printer, and wireless after landing.',
   qar:'QAR: a recorder on the ACMS side with removable media: quick access to the data. The FDR is left alone for investigations.',
   fdm:'On the ground the FDM team analyses de-identified data: adverse trends \u2192 better training and procedures. No real-time crew alerts.',
   all:'FDR + ACMS data together: accident analysis and trouble-shooting.'};
  return{
   flow(m){clr();sG.set('air');sM.set(m);msg=M[m];if(m==='out')L(()=>{sG.set('gnd');msg='Landed: the wireless link downloads the data too, again with no crew action.'},3500)}
  };
 }
});
}
