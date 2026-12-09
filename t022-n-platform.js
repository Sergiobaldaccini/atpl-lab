/* 022-05-01 \u00b7 Stable platform INS vs strapdown IRS. INS (older): mechanical (rate-integrating) gyros and accelerometers
   on ONE gimballed platform, kept level and aligned (true north / wander azimuth) by gyros + torque motors, so the
   accelerometers measure along N-S, E-W (and vertical); at least 2 accelerometers (N, E). IRS (modern): ring laser /
   fibre optic gyros and 3 accelerometers fixed to the airframe (body axes: longitudinal, lateral, normal); the computer
   keeps a "mathematical platform". Strapdown: shorter alignment, more reliable (no moving gimbals). Indicative. */
{
const U=ATPL.U;const D=Math.PI/180;
ATPL.add({id:'n-platform',subj:'022',sub:'022-05-01',n:3,
 title:'Stable platform (INS) vs strapdown (IRS)',
 short:'INS: mechanical gyros and accelerometers on a gimballed platform kept level and pointing north; IRS: laser gyros and accelerometers strapped to the airframe, maths does the levelling',
 weight:'~13%',
 expl:'An <b>INS</b> (the older design) puts its gyros and accelerometers on a <b>stable platform</b> held in gimbals. Gyros and torque motors keep the platform <b>level and pointing to true north</b> whatever the aircraft does, so the accelerometers directly measure north\u2013south, east\u2013west and vertical acceleration. An <b>IRS</b> (modern, <b>strapdown</b>) bolts <b>three laser gyros and three accelerometers</b> to the airframe, along the aircraft\u2019s own axes. The computer uses the gyro rates to work out the attitude and turns body accelerations into north/east/vertical: a <b>mathematical platform</b>. No gimbals, so it is more reliable and aligns faster.',
 traps:[
  {q:'Stabilised platform (INS): gyros AND accelerometers on the same platform, which is always kept level (and servo-controlled in azimuth). Accelerations are measured along north\u2013south, east\u2013west and vertical, free from the aircraft axes.',
   a:'Minimum for horizontal navigation: 2 accelerometers (N and E). Main long-term error: gyro imperfections (bearing friction, mass imbalance).',
   show:s=>s.inst()},
  {q:'Strapdown (IRS): gyros AND accelerometers fixed to the airframe; accelerations measured along the aircraft body axes (longitudinal, lateral, normal). Needs 3 laser gyros and 3 accelerometers.',
   a:'<span class="no">Trap:</span> \u201conly the gyros are strapped down\u201d. The \u201cplatform\u201d of an IRS exists only in the computer.',
   show:s=>s.irs()},
  {q:'By convention the INS is the older gimballed system with mechanical gyros (often a stand-alone computer); the IRS is the modern strapdown system with ring laser or fibre-optic gyros. Compared with a platform, strapdown aligns faster and is more reliable over time.',
   a:'The IRS sends its data (position, groundspeed, true and magnetic heading, attitude) to the FMS and displays; route changes are made in the FMS (MCDU), not in the IRS.',
   show:s=>s.cmp()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pl-f" viewBox="0 0 360 210" role="img" aria-label="Platform vs strapdown"></svg></div>
  <div class="kv" id="pl-k"></div><p class="say" id="pl-say"></p><div class="ctls" id="pl-c"></div>`;
  const f=root.querySelector('#pl-f'),k=root.querySelector('#pl-k'),say=root.querySelector('#pl-say');
  let type='ins',pitch=0,bank=0,ph=0,msg='';
  function draw(dt){ph+=dt;
   let s='';const cx=120,cy=110;
   // aircraft outline rotated by bank (front view)
   s+=`<g transform="rotate(${bank} ${cx} ${cy})"><path d="M${cx-110} ${cy+6} H${cx+110}" style="stroke:var(--mute);stroke-width:6;stroke-linecap:round"/><ellipse cx="${cx}" cy="${cy}" rx="34" ry="30" style="fill:var(--card);stroke:var(--mute);stroke-width:3"/><path d="M${cx} ${cy-30} v-26" style="stroke:var(--mute);stroke-width:5"/>`;
   if(type==='irs'){s+=`<rect x="${cx-22}" y="${cy-12}" width="44" height="24" rx="4" style="fill:var(--ip)"/><path d="M${cx} ${cy} h30 M${cx} ${cy} v-28" style="stroke:var(--hot);stroke-width:3"/><text class="lbl2" x="${cx+32}" y="${cy+4}">lat</text><text class="lbl2" x="${cx+4}" y="${cy-30}">normal</text>`}
   s+=`</g>`;
   if(type==='ins'){
    s+=`<g transform="rotate(${bank} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="27" style="fill:none;stroke:var(--line);stroke-width:3"/></g><circle cx="${cx}" cy="${cy}" r="21" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:3 3"/>`;
    s+=`<rect x="${cx-18}" y="${cy-5}" width="36" height="10" rx="2" style="fill:var(--ip)"/><path d="M${cx} ${cy} h28 M${cx} ${cy} v-26" style="stroke:var(--good);stroke-width:3"/><text class="lbl2" x="${cx+30}" y="${cy+4}">E</text><text class="lbl2" x="${cx+4}" y="${cy-28}">up</text>`}
   s+=`<text class="lbl" x="10" y="200">${type==='ins'?'gimballed platform stays level':'sensors bank with the aircraft'}</text>`;
   // right panel: what is measured
   const bx=238;
   s+=`<text class="lbl2" x="${bx}" y="18">accelerometers along</text>`;
   const rows=type==='ins'?['north\u2013south','east\u2013west','vertical']:['longitudinal','lateral','normal'];
   rows.forEach((r,i)=>{s+=`<rect x="${bx}" y="${28+i*30}" width="116" height="24" rx="6" style="fill:var(--bg);stroke:${type==='ins'?'var(--good)':'var(--hot)'};stroke-width:2"/><text class="lbl" x="${bx+8}" y="${44+i*30}">${r}</text>`});
   s+=`<text class="lbl2" x="${bx}" y="134">gyros</text><text class="lbl" x="${bx}" y="152">${type==='ins'?'mechanical gyros':'3 ring laser'}</text><text class="lbl" x="${bx}" y="168">${type==='ins'?'on gimbals':'fixed to airframe'}</text>`;
   s+=`<text class="lbl2" x="${bx}" y="190">${type==='ins'?'platform = real':'platform = maths'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>System</small><b>${type==='ins'?'INS':'IRS'}</b></div><div><small>Alignment</small><b>${type==='ins'?'longer':'shorter'}</b></div><div><small>Moving parts</small><b>${type==='ins'?'gimbals':'none'}</b></div>`;
   say.innerHTML=msg||(type==='ins'?`Aircraft banked ${Math.abs(bank)}\u00b0: the gimbals let the platform stay level and pointing north \u2014 the accelerometers keep measuring N/E/vertical.`:`Aircraft banked ${Math.abs(bank)}\u00b0: the sensors bank too. The computer uses the laser-gyro rates to convert body-axis accelerations into north/east/vertical.`)}
  const c=root.querySelector('#pl-c');
  const sT=U.seg(c,{label:'System',opts:[['ins','INS (stable platform)'],['irs','IRS (strapdown)']],val:'ins',on:v=>{type=v}});
  const sB=U.slider(c,{label:'Aircraft bank',min:-45,max:45,val:0,fmt:v=>Math.abs(v)+'\u00b0 '+(v<0?'L':v>0?'R':''),on:v=>{bank=v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sT.set('ins');sB.set(0)};
  return{
   inst(){base();L(()=>sB.to(35,1500),300);L(()=>sB.to(-30,1800),2200)},
   irs(){base();sT.set('irs');L(()=>sB.to(35,1500),300);L(()=>sB.to(-30,1800),2200)},
   cmp(){base();sB.set(25);L(()=>sT.set('irs'),2500)}
  };
 }
});
}
