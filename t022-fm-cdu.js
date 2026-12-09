/* 022-11-04 \u00b7 CDU/MCDU: display (title, data lines, scratchpad), line select keys, function/mode keys, alphanumeric keys,
   EXEC. Boxes = mandatory entry, dashes = optional. Pre-flight sequence: IDENT -> POS INIT -> RTE (route initialisation, then
   route programming) -> PERF INIT. LEGS page: track, distance, speed/altitude constraint or prediction per waypoint.
   Legs between waypoints are great-circle; overfly symbol = fly directly over the waypoint (no turn anticipation);
   lateral offset = fly the route parallel at a fixed distance. XTK = abeam distance from the desired leg. */
{
const U=ATPL.U;
ATPL.add({id:'fm-cdu',subj:'022',sub:'022-11-04',n:4,
 title:'MCDU: pages, boxes vs dashes, set-up order, legs',
 short:'Scratchpad and line keys, boxes mandatory, IDENT-POS-RTE-PERF order, LEGS page data, great circle, overfly, offset, XTK',
 weight:'~25%',
 expl:'The <b>MCDU</b> is the keyboard and screen of the FMS. Each page has a <b>title</b>, data lines with <b>line select keys</b> on both sides and, at the bottom, the <b>scratchpad</b>: everything you type appears there first, then you press a line key to put it in place. <b>Boxes</b> mark data the FMS must have; <b>dashes</b> mark optional data. Pre-flight the pages are done in order: <b>IDENT</b> (aircraft, engines, database), <b>POS INIT</b>, <b>ROUTE</b>, then <b>PERF INIT</b>.',
 traps:[
  {q:'Typed characters appear in the SCRATCHPAD (white), not directly in the line. Then a line select key moves them to the field.',
   a:'MCDU parts: display, line select keys, function/mode keys, alphanumeric keys (and EXEC). Not a printer, circuit breaker or ACAS button.',
   show:s=>s.type()},
  {q:'Rectangular BOXES = compulsory data, you cannot complete the set-up without them. DASHES = optional data.',
   a:'Standard pre-flight order: IDENT \u2192 POS INIT \u2192 RTE (initialisation, then route programming) \u2192 PERF INIT.',
   show:s=>s.boxes()},
  {q:'LEGS page: for each waypoint it shows track, distance, and speed/altitude constraint or prediction. Not waypoint elevation, not magnetic variation, not lat/long.',
   a:'A leg between two waypoints is a GREAT CIRCLE. For polar navigation follow great circles with LNAV.',
   show:s=>s.legs()},
  {q:'Overfly symbol: the aircraft must pass directly over the waypoint (no turn anticipation / fly-by). Lateral offset: fly the flight plan legs parallel, at a constant left/right distance entered on the CDU.',
   a:'XTK (cross-track) = the abeam distance, left or right, from the desired leg to the aircraft. LNAV + VNAV follow the lateral path and the vertical/speed profile.',
   show:s=>s.overfly()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fc-f" viewBox="0 0 360 250" role="img" aria-label="MCDU page and route map"></svg></div>
  <p class="say" id="fc-say"></p><div class="ctls" id="fc-c"></div>`;
  const f=root.querySelector('#fc-f'),say=root.querySelector('#fc-say');
  let page='init',sp='',filled={orig:false,dest:false,ci:false,crz:false},ov=false,off=0,msg='',tt=0;
  const lines=()=>page==='legs'?[['TUDEP','245\u00b0  42NM','280/FL240'],['RESNO','251\u00b0  67NM','.78/FL350'],['NIBOG','247\u00b0  88NM','.78/FL350']]:
   [['ORIGIN',filled.orig?'LIRF':'\u25af\u25af\u25af\u25af',''],['DEST',filled.dest?'EGLL':'\u25af\u25af\u25af\u25af',''],['COST INDEX',filled.ci?'30':'\u25af\u25af\u25af',''],['CRZ FL',filled.crz?'FL350':'\u25af\u25af\u25af\u25af\u25af',''],['ALTN','-----','']];
  function draw(dt){tt+=dt;let s='';
   s+=`<rect x="4" y="4" width="200" height="200" rx="10" style="fill:#0a0e13"/>`;
   s+=`<text x="104" y="22" text-anchor="middle" style="font:700 13px 'Barlow Condensed';fill:#e9eef3">${page==='legs'?'ACT RTE LEGS':'INIT / RTE'}</text>`;
   lines().forEach(([a,b,cc],i)=>{const y=40+i*30;
    s+=`<rect x="-6" y="${y+4}" width="10" height="14" style="fill:#5f6b78"/><rect x="200" y="${y+4}" width="10" height="14" style="fill:#5f6b78"/>`;
    s+=`<text x="12" y="${y+6}" style="font:500 10px Barlow;fill:#9aa6b3">${a}</text><text x="12" y="${y+20}" style="font:600 13px 'Barlow Condensed';fill:${/\u25af/.test(b)?'#f2b630':b==='-----'?'#e9eef3':'#43d27a'}">${b}${page==='legs'&&i===1&&ov?' \u25b3':''}</text>`;
    if(cc)s+=`<text x="196" y="${y+20}" text-anchor="end" style="font:600 12px 'Barlow Condensed';fill:#7fc8ff">${cc}</text>`});
   s+=`<line x1="10" y1="186" x2="198" y2="186" style="stroke:#3d4a57"/><text x="12" y="200" style="font:600 13px 'Barlow Condensed';fill:#fff">${sp||' '}${Math.floor(tt*2)%2?'_':''}</text><text x="196" y="200" text-anchor="end" style="font:500 9px Barlow;fill:#9aa6b3">scratchpad</text>`;
   // map
   const P=[[230,200],[270,140],[310,90],[340,30]];
   s+=`<path d="M${P.map(p=>p.join(' ')).join('L')}" style="fill:none;stroke:#d63cd6;stroke-width:2.5"/>`;
   if(off)s+=`<path d="M${P.map(p=>(p[0]+off*0.8)+' '+(p[1]+off*0.6)).join('L')}" style="fill:none;stroke:#d63cd6;stroke-width:1.5;stroke-dasharray:5 4"/>`;
   P.forEach((p,i)=>{s+=`<circle cx="${p[0]}" cy="${p[1]}" r="4" style="fill:none;stroke:var(--ink);stroke-width:1.5"/>`});
   // aircraft path near wpt 2 (index 2): fly-by vs overfly
   const w=P[2];s+=ov?`<path d="M${P[1][0]} ${P[1][1]} L${w[0]} ${w[1]} Q${w[0]+26} ${w[1]-6} ${w[0]+14} ${w[1]-40}" style="fill:none;stroke:var(--hot);stroke-width:2"/>`:`<path d="M${P[1][0]} ${P[1][1]} L${w[0]-12} ${w[1]+15} Q${w[0]} ${w[1]} ${w[0]+5} ${w[1]-13}" style="fill:none;stroke:var(--hot);stroke-width:2"/>`;
   s+=`<text class="lbl2" x="${w[0]-82}" y="${w[1]+4}">${ov?'overfly':'fly-by'}</text>`;
   s+=`<text class="lbl2" x="214" y="244">great-circle legs${off?' \u00b7 offset '+off/10+' NM':''}</text>`;
   f.innerHTML=s;
   say.innerHTML=msg||(page==='init'?'Amber boxes are compulsory. Type in the scratchpad, then press a line key.':'LEGS: track, distance, speed/altitude for each waypoint.');
  }
  const c=root.querySelector('#fc-c');
  const sP=U.seg(c,{label:'Page',opts:[['init','INIT/RTE'],['legs','RTE LEGS']],val:'init',on:v=>{page=v;msg=''}});
  const sK=U.seg(c,{label:'Type in scratchpad, then press a line key',opts:[['LIRF','type LIRF'],['EGLL','type EGLL'],['30','type 30'],['FL350','type FL350']],val:'',on:v=>{sp=v;msg='Typed text appears in the <b>scratchpad</b>.'}});
  const sL=U.seg(c,{label:'Line select key (left)',opts:[['orig','1L'],['dest','2L'],['ci','3L'],['crz','4L']],val:'',on:v=>{const need={orig:'LIRF',dest:'EGLL',ci:'30',crz:'FL350'}[v];if(page!=='init'){msg='Go to INIT/RTE first.';return}if(sp===need){filled[v]=true;sp='';msg=Object.values(filled).every(x=>x)?'All boxes filled: set-up can continue. ALTN (dashes) is optional.':'Moved from the scratchpad into the field.'}else msg=sp?'INVALID ENTRY for that line.':'Scratchpad empty.'}});
  const sO=U.seg(c,{label:'RESNO / route options',opts:[['fb','Fly-by'],['ov','Overfly'],['off','Offset 2 NM R']],val:'fb',on:v=>{ov=v==='ov';off=v==='off'?20:0;sP.set('legs',false);page='legs';msg=v==='ov'?'Overfly: the aircraft passes <b>over</b> the waypoint, then turns.':v==='off'?'Lateral offset: same legs, flown parallel 2 NM right.':'Fly-by: the turn starts before the waypoint (turn anticipation).'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const reset=()=>{filled={orig:false,dest:false,ci:false,crz:false};sp='';sP.set('init',false);page='init';ov=false;off=0;sO.set('fb',false)};
  return{
   type(){clr();reset();L(()=>sK.set('LIRF'),600);L(()=>sL.set('orig'),2400)},
   boxes(){clr();reset();const seq=[['LIRF','orig'],['EGLL','dest'],['30','ci'],['FL350','crz']];seq.forEach(([t,l],i)=>{L(()=>sK.set(t),400+i*1500);L(()=>sL.set(l),1100+i*1500)})},
   legs(){clr();reset();sP.set('legs')},
   overfly(){clr();reset();sO.set('fb');L(()=>sO.set('ov'),2200);L(()=>sO.set('off'),4600)}
  };
 }
});
}
