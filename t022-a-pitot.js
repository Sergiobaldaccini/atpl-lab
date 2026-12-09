/* 022-02-01 \u00b7 Pitot-static: Pt = Ps + Pd; pitot on a mast outside the boundary layer; static ports cross-coupled,
   pitots independent; position error ~ IAS/Mach and AoA; alternate static in an unpressurised cabin reads LOW
   pressure (suction) -> ALT and ASI over-read, VSI momentary climb; blocked static -> ALT frozen. Indicative. */
{
const U=ATPL.U;
ATPL.add({id:'a-pitot',subj:'022',sub:'022-02-01',n:1,
 title:'Pitot-static system and its errors',
 short:'Total = static + dynamic; static ports coupled, pitots independent; position error varies with speed and AoA; alternate static in the cabin: ALT and ASI over-read, VSI shows a brief climb',
 weight:'~15%',
 expl:'The <b>pitot tube</b> faces the airflow and senses <b>total pressure</b> (Pt): the still-air <b>static pressure</b> (Ps) plus the <b>dynamic pressure</b> of the motion (Pd): <b>Pt = Ps + Pd</b>. It sits on a mast, <b>outside the boundary layer</b>. <b>Static ports</b> are flush holes on the fuselage side; ports on the left and right are <b>coupled</b> so sideslip errors cancel, while each pitot feeds its own system. The air around the aircraft is disturbed, so the static ports never see exactly ambient pressure: this <b>position (pressure) error</b> changes with <b>speed (IAS/Mach) and angle of attack</b>, and the ADC corrects it. The altimeter and VSI use static only; the ASI uses pitot and static.',
 traps:[
  {q:'Pt = Ps + Pd. The open-ended tube facing the airflow senses TOTAL pressure; a combined pressure head supplies total and static pressure. The pitot is on a mast to be outside the boundary layer.',
   a:'<span class="no">Trap:</span> \u201cpitot senses dynamic pressure\u201d, \u201cmast for maintenance access\u201d. The ASI measures Pt \u2212 Ps = Pd.',
   show:s=>s.spd()},
  {q:'Position (static pressure) error: caused by disturbed airflow around the static ports. It varies with IAS/Mach and angle of attack (not with the altimeter setting). An uncompensated altimeter differs more from a compensated one as speed increases.',
   a:'Large transports: static ports cross-coupled (left + right), pitot tubes independent.',
   show:s=>s.pos()},
  {q:'Alternate static source inside the cabin of an UNPRESSURISED aircraft: cabin pressure is LOWER than ambient (suction of the airflow). Altimeter over-reads, ASI over-reads, VSI shows a momentary climb.',
   a:'<span class="no">Trap:</span> \u201caltimeter under-reads\u201d, \u201cVSI shows a descent\u201d. Use it when the static ports are blocked.',
   show:s=>s.alt()},
  {q:'Static source blocked: the altimeter freezes at the altitude of the blockage (correct only if you stay at that altitude), VSI shows zero, the ASI reads wrong as altitude changes.',
   a:'Ice on pitot, static ports and AoA vane affects airspeed, altitude, AoA (and TAT); not attitude, which is gyro/inertial.',
   show:s=>s.blk()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pt-f" viewBox="0 0 360 190" role="img" aria-label="Pitot static system"></svg></div>
  <div class="kv" id="pt-k"></div><p class="say" id="pt-say"></p><div class="ctls" id="pt-c"></div>`;
  const f=root.querySelector('#pt-f'),k=root.querySelector('#pt-k'),say=root.querySelector('#pt-say');
  let ias=200,alt=5000,src='norm',corr=true,blkAlt=null,ph=0,vsiT=0,lastPs=null,vsiShow=0;
  const psOf=h=>1013.25*Math.pow(1-6.8756e-6*h,5.2559);const hOf=p=>(1-Math.pow(p/1013.25,1/5.2559))/6.8756e-6;
  function sens(){const ps=psOf(alt),pd=.5*1.225*Math.pow(ias*.5144,2)/100*Math.pow(ps/1013.25,0);// hPa (EAS-ish)
   let s=ps;if(!corr)s-=pd*.04; if(src==='cab')s-=pd*.03+.8; if(src==='blk')s=psOf(blkAlt);
   return{ps,pd,pt:ps+pd,sps:s}}
  function draw(dt){ph+=dt;const r=sens();const iAlt=hOf(r.sps),iAs=Math.sqrt(Math.max(0,(r.pt-r.sps))*100*2/1.225)/.5144;
   if(lastPs!=null){const v=(iAlt-lastPs)/Math.max(dt,.001)*60;vsiShow+=(v-vsiShow)*Math.min(1,dt*2)}lastPs=iAlt;
   let s=`<path d="M20 110 Q40 80 120 80 H300 Q340 85 345 110 Q340 135 300 140 H120 Q40 140 20 110Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/>`;
   s+=`<path d="M60 80 V50 H20" style="fill:none;stroke:var(--ink);stroke-width:4"/><text class="lbl" x="20" y="42">pitot (Pt)</text><text class="lbl2" x="66" y="66">mast</text>`;
   for(let i=0;i<5;i++){const x=(ph*80+i*40)%200;s+=`<path d="M${-10+x/3} 50 h-8" style="stroke:var(--cold);stroke-width:2"/>`}
   s+=`<circle cx="170" cy="${src==='blk'?110:110}" r="6" style="fill:${src==='blk'?'var(--bad)':'var(--pt)'}"/><text class="lbl" x="150" y="160">static port (Ps)${src==='blk'?' BLOCKED':''}</text>`;
   s+=`<rect x="220" y="94" width="40" height="30" rx="4" style="fill:${src==='cab'?'var(--hot)':'var(--bg)'};stroke:var(--ink)"/><text class="lbl2" x="240" y="90" text-anchor="middle">alternate</text><text class="lbl2" x="240" y="113" text-anchor="middle">${src==='cab'?'OPEN':'shut'}</text>`;
   s+=`<path d="M60 80 V100 H130" style="fill:none;stroke:var(--hot);stroke-width:2"/><path d="M176 110 H215" style="fill:none;stroke:var(--pt);stroke-width:2"/><text class="lbl2" x="70" y="96">Pt</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>ASI</small><b>${Math.round(iAs)}<i>kt</i></b></div><div><small>Altimeter</small><b>${U.fmtN(Math.round(iAlt/10)*10)}<i>ft</i></b></div><div><small>VSI</small><b>${Math.abs(vsiShow)<30?0:Math.round(vsiShow/10)*10}<i>fpm</i></b></div>`;
   const eAlt=iAlt-alt,eAs=iAs-ias;
   say.innerHTML=src==='cab'?`Alternate static in the cabin: lower pressure than outside, so the altimeter <b>over-reads by ${Math.round(eAlt)} ft</b> and the ASI <b>over-reads by ${Math.round(eAs)} kt</b>.`:
    src==='blk'?`Static blocked at ${U.fmtN(blkAlt)} ft: the altimeter stays frozen. True altitude now ${U.fmtN(alt)} ft.`:
    !corr?`No position-error correction: static reads ${Math.abs(eAlt).toFixed(0)} ft off; the error grows with speed (and AoA).`:
    `Pt = Ps + Pd = ${r.ps.toFixed(0)} + ${r.pd.toFixed(1)} hPa. ASI shows Pt \u2212 Ps; altimeter and VSI use Ps only.`}
  const c=root.querySelector('#pt-c');
  const sI=U.slider(c,{label:'True airspeed (approx. IAS)',min:60,max:350,val:ias,fmt:v=>v+' kt',on:v=>{ias=v}});
  const sA=U.slider(c,{label:'True altitude',min:0,max:12000,step:100,val:alt,fmt:v=>U.fmtN(v)+' ft',on:v=>{alt=v}});
  const sS=U.seg(c,{label:'Static source',opts:[['norm','Normal ports'],['cab','Alternate (cabin)'],['blk','Ports blocked']],val:'norm',on:v=>{src=v;if(v==='blk')blkAlt=alt}});
  const sC=U.seg(c,{label:'Position-error correction (ADC)',opts:[['1','On'],['0','Off']],val:'1',on:v=>{corr=v==='1'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();sS.set('norm');sC.set('1');sA.set(5000);sI.set(200)};
  return{
   spd(){base();sI.set(80);L(()=>sI.to(320,2500),500)},
   pos(){base();sC.set('0');sI.set(100);L(()=>sI.to(340,2500),600)},
   alt(){base();sI.set(150);L(()=>sS.set('cab'),1200)},
   blk(){base();L(()=>sS.set('blk'),800);L(()=>sA.to(6500,2500),1500)}
  };
 }
});
}
