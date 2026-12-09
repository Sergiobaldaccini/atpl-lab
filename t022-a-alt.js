/* 022-02-04 \u00b7 Pressure altimeter: evacuated capsules in a static-fed case (aneroid barometer), subscale reference,
   ~27 ft/hPa, pressure altitude = reading with 1013.25, temperature error (~4% per 10 degC), lag in climb/descent,
   sensitive (2+ capsules, vibrator) vs servo altimeter (electromagnetic pick-off). Indicative model. */
{
const U=ATPL.U;
ATPL.add({id:'a-alt',subj:'022',sub:'022-02-04',n:4,
 title:'Altimeter: subscale, temperature error, lag',
 short:'Evacuated capsules in a static case; turning the subscale UP raises the reading (~27 ft/hPa); cold air: aircraft LOWER than indicated; lag: under-reads in a climb',
 weight:'~45%',
 expl:'An altimeter is an <b>aneroid barometer</b>: inside a sealed case fed with <b>static pressure</b> sit one or more <b>evacuated capsules</b>. As the aircraft climbs, static pressure falls, the capsules expand and gears turn the pointers. The scale is the <b>ISA</b> pressure-height relation, so it shows the altitude in standard atmosphere above the pressure set on the <b>subscale</b>: QNH gives altitude, 1013.25 gives <b>pressure altitude</b>. Near sea level 1 hPa \u2248 27 ft. When the air is <b>colder than ISA</b>, pressure falls faster with height: the aircraft is <b>lower than indicated</b>. Capsules and linkages also <b>lag</b> behind fast climbs and descents.',
 traps:[
  {q:'The capsules are evacuated (very low pressure inside); the case receives static pressure. The altimeter indicates the ISA altitude corresponding to the difference between static pressure and the reference set by the pilot. With 1013.25 set it shows pressure altitude.',
   a:'<span class="no">Trap:</span> \u201ccapsule fed with static\u201d, \u201cPt \u2212 Ps\u201d, \u201ctrue altitude\u201d. Pressure altitude = reading with 1013.25 set, whatever the QNH or OAT.',
   show:s=>s.std()},
  {q:'Increasing the subscale setting increases the indicated altitude (about 27 ft per hPa). Forgetting to change 1020 to 1018 hPa: the altimeter reads 2 \u00d7 27 \u2248 60 ft too high on landing.',
   a:'Higher setting = higher reading. Pressure from high to low: look out below.',
   show:s=>s.sub()},
  {q:'Air colder than ISA: the altimeter over-reads, the aircraft is LOWER than indicated (circling a summit at its elevation on a very cold day, the altimeter shows more than the summit). Warmer than ISA: aircraft higher than indicated. Cold-temperature corrections apply to DA/MDA and step-down fixes.',
   a:'Rule of thumb: about 4% of the height above the station per 10 \u00b0C of ISA deviation.',
   show:s=>s.cold()},
  {q:'Lag: the altimeter under-reads in a climb and over-reads in a descent. Sensitive altimeter: two or more capsules plus a vibrator to reduce friction in the linkages. Servo altimeter: an electromagnetic pick-off senses tiny capsule movements: more accurate, much less lag.',
   a:'Position error is caused by airflow at the static ports and varies mainly with IAS/Mach; a blocked static source freezes the reading.',
   show:s=>s.lag()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="al-f" viewBox="0 0 360 200" role="img" aria-label="Altimeter"></svg></div>
  <div class="kv" id="al-k"></div><p class="say" id="al-say"></p><div class="ctls" id="al-c"></div>`;
  const f=root.querySelector('#al-f'),k=root.querySelector('#al-k'),say=root.querySelector('#al-say');
  let TA=3000,qnh=1013,set=1013,dev=0,vs=0,ind=null,ph=0;
  const indQnh=()=>TA/(1+.004*dev);
  const target=()=>indQnh()+(set-qnh)*27;
  function draw(dt){ph+=dt;if(vs){TA=Math.max(0,Math.min(20000,TA+vs*dt*.3));sT.set(Math.round(TA/10)*10,false)}
   const tg=target();if(ind==null)ind=tg;ind+=(tg-ind)*Math.min(1,dt*(vs?3:6));
   const PA=indQnh()+(1013.25-qnh)*27;let s='';
   const q=Math.min(1,ind/20000),h=24-q*14;
   s+=`<rect x="14" y="30" width="150" height="150" rx="12" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="20" y="24">sealed case \u2190 static</text><path d="M0 105 H14" style="stroke:var(--pt);stroke-width:4"/>`;
   [70,120].forEach(y=>s+=`<path d="M40 ${y} Q90 ${y-24+h} 140 ${y} Q90 ${y+24-h} 40 ${y}Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/>`);
   s+=`<text class="lbl2" x="90" y="98" text-anchor="middle">evacuated capsules</text>`;
   const cx=262,cy=100,a1=(ind/1000)*36,a2=(ind/10000)*36;
   s+=`<circle cx="${cx}" cy="${cy}" r="72" style="fill:var(--panel)"/>`;for(let i=0;i<10;i++){const a=i*36*Math.PI/180;s+=`<text x="${cx+58*Math.sin(a)}" y="${cy-58*Math.cos(a)+4}" text-anchor="middle" style="font:600 12px Barlow;fill:#dfe6ec">${i}</text>`}
   s+=`<path d="M${cx} ${cy} L${cx+50*Math.sin(a1*Math.PI/180)} ${cy-50*Math.cos(a1*Math.PI/180)}" style="stroke:#fff;stroke-width:3"/><path d="M${cx} ${cy} L${cx+30*Math.sin(a2*Math.PI/180)} ${cy-30*Math.cos(a2*Math.PI/180)}" style="stroke:#fff;stroke-width:6"/>`;
   s+=`<rect x="${cx-26}" y="${cy+24}" width="52" height="18" rx="3" style="fill:#000"/><text x="${cx}" y="${cy+37}" text-anchor="middle" style="font:600 12px Barlow;fill:#43d27a">${set} hPa</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Indicated</small><b>${U.fmtN(Math.round(ind/10)*10)}<i>ft</i></b></div><div><small>True alt.</small><b>${U.fmtN(Math.round(TA))}<i>ft</i></b></div><div><small>Press. alt.</small><b>${U.fmtN(Math.round(PA/10)*10)}<i>ft</i></b></div>`;
   const err=ind-TA;
   say.innerHTML=vs?`${vs>0?'Climbing':'Descending'}: the capsules and linkages lag, the altimeter <b>${vs>0?'under':'over'}-reads</b> by ${Math.abs(Math.round(err))} ft.`:
    Math.abs(dev)>2?`ISA ${dev>0?'+':''}${dev} \u00b0C: indicated ${U.fmtN(Math.round(ind))} ft, true ${U.fmtN(Math.round(TA))} ft: the aircraft is <b>${err>0?'LOWER':'HIGHER'}</b> than indicated by ${Math.abs(Math.round(err))} ft.`:
    set!==qnh?`Subscale ${set} vs QNH ${qnh}: ${set>qnh?'higher':'lower'} setting \u2192 reading ${set>qnh?'too high':'too low'} by about ${Math.abs(set-qnh)*27} ft.`:
    `QNH set, ISA temperature: indicated = true altitude. Pressure altitude (1013.25 set) = ${U.fmtN(Math.round(PA))} ft.`}
  const c=root.querySelector('#al-c');
  const sT=U.slider(c,{label:'True altitude (above MSL)',min:0,max:20000,step:10,val:TA,fmt:v=>U.fmtN(v)+' ft',on:v=>{TA=v}});
  const sQ=U.slider(c,{label:'Actual QNH',min:980,max:1040,val:qnh,fmt:v=>v+' hPa',on:v=>{qnh=v}});
  const sS=U.slider(c,{label:'Subscale set by pilot',min:980,max:1040,val:set,fmt:v=>v+' hPa',on:v=>{set=v}});
  const sD=U.slider(c,{label:'Temperature vs ISA',min:-30,max:30,val:0,fmt:v=>'ISA '+(v>0?'+':'')+v+' \u00b0C',on:v=>{dev=v}});
  const sV=U.seg(c,{label:'Vertical speed',opts:[['0','Level'],['4000','Fast climb'],['-4000','Fast descent']],val:'0',on:v=>{vs=+v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();sV.set('0');sD.set(0);sQ.set(1013);sS.set(1013);sT.set(3000)};
  return{
   std(){base();sQ.set(1031);sS.set(1031);sT.set(17000);L(()=>sS.set(1013),1500)},
   sub(){base();sQ.set(1018);sS.set(1020);sT.set(332)},
   cold(){base();sT.set(9000);L(()=>sD.to(-25,2000),600)},
   lag(){base();sT.set(5000);L(()=>sV.set('4000'),600);L(()=>sV.set('0'),4000)}
  };
 }
});
}
