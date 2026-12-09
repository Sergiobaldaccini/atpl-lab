/* 022-01-04 (+022-01-10) \u00b7 Fuel flow: mass vs volumetric flowmeter, location between FCU and nozzles, units kg/h lb/h,
   fuel used = integral of flow over time, aircraft clock as time reference. Indicative numbers. */
{
const U=ATPL.U;
ATPL.add({id:'i-flow',subj:'022',sub:'022-01-04',n:4,
 title:'Fuel flow and fuel used',
 short:'Fuel flow = mass (kg/h, lb/h) or volume per hour; the mass flowmeter sits between FCU and nozzles; fuel used = flow INTEGRATED over time',
 weight:'~10%',
 expl:'<b>Fuel flow</b> (FF) is how fast fuel goes to the engine: <b>mass per hour</b> (kg/h, lb/h) or volume per hour (L/h). A <b>volumetric</b> meter counts litres; a <b>mass</b> flowmeter also accounts for the fuel <b>density</b>, so it gives kilograms whatever the temperature. On jets it sits <b>after the fuel control unit</b>, just before the spray nozzles, so it measures exactly what is burnt. The computer then adds up (<b>integrates</b>) the flow over <b>time</b>: that is the <b>fuel used</b>, and fuel remaining = initial fuel \u2212 fuel used. Time comes from the aircraft clock.',
 traps:[
  {q:'Fuel flow units: mass per hour (kg/h, lb/h) or volume per hour. Not kg/m\u00b3 (that is a density) and not N/h.',
   a:'\u201cFF\u201d on the engine display = fuel flow.',
   show:s=>s.lever()},
  {q:'Mass flowmeter vs volumetric: it takes the fuel DENSITY into account. On turbine engines it is located between the fuel control unit and the spray nozzles.',
   a:'<span class="no">Trap:</span> \u201cat the HP pump inlet/outlet\u201d, \u201cat the FCU\u201d. Warm the fuel: the volumetric meter reads more litres per hour, the mass meter does not change.',
   show:s=>s.dens()},
  {q:'Total fuel consumed = fuel flow INTEGRATED with respect to time (the area under the flow curve). Integrating a flow gives a volume or a mass.',
   a:'<span class="no">Trap:</span> \u201cdifferentiating the flow\u201d, \u201cintegrating over an hour\u201d, \u201cdistance divided by fuel\u201d.',
   show:s=>s.run()},
  {q:'Aircraft clock (022-01-10): provides an accurate, UTC-synchronised time reference to several systems: FDR/CVR recordings, ACARS messages, FMS, navigation displays, maintenance records.',
   a:'Its purpose is time-stamping and timing, not passenger comfort or radio reception.',
   show:s=>s.run()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ff-f" viewBox="0 0 360 200" role="img" aria-label="Fuel flow meter and fuel used"></svg></div>
  <div class="kv" id="ff-k"></div><p class="say" id="ff-say"></p><div class="ctls" id="ff-c"></div>`;
  const f=root.querySelector('#ff-f'),k=root.querySelector('#ff-k'),say=root.querySelector('#ff-say');
  let thr=60,T=15,typ='mass',run=false,t=0,used=0,hist=[],ph=0;const F0=8000;
  const FF=()=>600+thr*30; // kg/h
  const d=()=>.80*(1-.001*(T-15));
  function draw(dt){ph+=dt;if(run){const h=dt*.5;t+=h;used+=FF()*h;hist.push([t,FF()]);if(t>=2.5)run=false}
   let s='';const box=(x,w,txt,col)=>`<rect x="${x}" y="14" width="${w}" height="30" rx="6" style="fill:${col||'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="${x+w/2}" y="33" text-anchor="middle">${txt}</text>`;
   s+=box(4,44,'tank')+box(62,52,'pumps')+box(128,50,'FCU')+box(192,74,'FF meter','var(--bg)')+box(280,76,'nozzles');
   [48,114,178,266].forEach(x=>{s+=`<path d="M${x} 29 h14" style="stroke:var(--cold);stroke-width:3"/>`});
   s+=`<rect x="190" y="12" width="78" height="34" rx="7" style="fill:none;stroke:var(--hot);stroke-width:2"/>`;
   const gx=40,gy=70,gw=300,gh=100,fx=v=>gx+gw*v/2.5,fy=v=>gy+gh-gh*v/4000;
   s+=`<path d="M${gx} ${gy} V${gy+gh} H${gx+gw}" style="fill:none;stroke:var(--mute)"/><text class="lbl2" x="${gx}" y="${gy-4}">fuel flow (kg/h)</text><text class="lbl2" x="${gx+gw}" y="${gy+gh+16}" text-anchor="end">time (h)</text>`;
   [0,1,2].forEach(h=>s+=`<text class="lbl2" x="${fx(h)}" y="${gy+gh+16}" text-anchor="middle">${h}</text>`);
   if(hist.length>1){let z=`M${fx(hist[0][0])} ${fy(0)}`;hist.forEach(([a,b])=>z+=` L${fx(a).toFixed(1)} ${fy(b).toFixed(1)}`);z+=` L${fx(hist[hist.length-1][0]).toFixed(1)} ${fy(0)} Z`;
    s+=`<path d="${z}" style="fill:var(--hot);opacity:.3;stroke:var(--hot)"/><text class="lbl" x="${fx(t/2)}" y="${gy+gh-8}" text-anchor="middle">area = fuel used</text>`}
   f.innerHTML=s;
   const ff=FF(),shown=typ==='mass'?U.fmtN(ff):U.fmtN(ff/d());
   k.innerHTML=`<div><small>FF (${typ==='mass'?'mass':'volume'})</small><b>${shown}<i>${typ==='mass'?'kg/h':'L/h'}</i></b></div><div><small>Fuel used</small><b>${U.fmtN(used)}<i>kg</i></b></div><div><small>Remaining</small><b>${U.fmtN(F0-used)}<i>kg</i></b></div>`;
   say.innerHTML=run||t>0?`After ${t.toFixed(1)} h: fuel used = \u222b FF dt = <b>${U.fmtN(used)} kg</b> (the shaded area). Remaining = ${U.fmtN(F0)} \u2212 ${U.fmtN(used)} = <b>${U.fmtN(F0-used)} kg</b>.`:
    typ==='vol'?`Volumetric meter: ${U.fmtN(ff/d())} L/h at ${T} \u00b0C. The same mass flow gives more litres when the fuel is warm (lower density).`:
    `Mass flowmeter between the FCU and the nozzles: it measures exactly what is burnt, <b>${U.fmtN(ff)} kg/h</b> = ${U.fmtN(ff*2.2046)} lb/h.`}
  const c=root.querySelector('#ff-c');
  const sL=U.slider(c,{label:'Thrust lever',min:0,max:100,val:thr,fmt:v=>v+' %',on:v=>{thr=v}});
  const sY=U.seg(c,{label:'Flowmeter type',opts:[['mass','Mass (kg/h)'],['vol','Volumetric (L/h)']],val:'mass',on:v=>{typ=v}});
  const sT=U.slider(c,{label:'Fuel temperature',min:-30,max:45,val:15,fmt:v=>v+' \u00b0C',on:v=>{T=v}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Fly 2.5 h (fast)</button><button type="button" class="btn">Reset totaliser</button>';c.appendChild(bt);
  const [bR,bZ]=bt.querySelectorAll('button');
  bR.addEventListener('click',()=>{t=0;used=0;hist=[];run=true});bZ.addEventListener('click',()=>{t=0;used=0;hist=[];run=false});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];bZ.click()};
  return{
   lever(){clr();sY.set('mass');sL.set(20);L(()=>sL.to(95,2000),500)},
   dens(){clr();sL.set(60);sT.set(15);sY.set('vol');L(()=>sT.to(45,2000),800);L(()=>sY.set('mass'),3500)},
   run(){clr();sY.set('mass');sL.set(80);bR.click();L(()=>sL.to(30,1500),2000)}
  };
 }
});
}
