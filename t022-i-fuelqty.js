/* 022-01-03 \u00b7 Fuel quantity: float (volume, affected by attitude, acceleration, temperature) vs compensated capacitance
   (dielectric fuel/air, mass, several probes averaged). Temperature: V up, density down, Er down. Failure -> zero.
   Refuel check: mass = litres x SG; 1 kg = 2.2 lb. Indicative numbers. */
{
const U=ATPL.U;
ATPL.add({id:'i-fuelqty',subj:'022',sub:'022-01-03',n:3,
 title:'Fuel gauges: float vs capacitance',
 short:'Capacitance probes sense the dielectric of fuel vs air and, compensated, give MASS; float gives volume and moves with attitude, acceleration and temperature; failure drives the gauge to zero',
 weight:'~21%',
 expl:'What matters to the engine (and the pilot) is the fuel <b>mass</b>: energy and aircraft weight depend on kilograms, not litres. A <b>float gauge</b> is a float on an arm moving a variable resistor: it sees the <b>level</b> at one spot, so it gives a <b>volume</b> and changes with pitch, acceleration and fuel temperature. A <b>capacitance</b> system uses tubes (two plates) standing in the tank: fuel has a higher <b>dielectric constant</b> (about 2) than air (1), so the more fuel between the plates, the higher the capacitance. Many probes are added up and a <b>compensator</b> corrects for density, so the system shows <b>mass</b>, almost unaffected by attitude or temperature.',
 traps:[
  {q:'Capacitance gauge principle: the capacitance depends on the dielectric between the plates (fuel vs air). With density compensation it indicates fuel MASS, the most relevant parameter.',
   a:'<span class="no">Trap:</span> \u201cresistance change\u201d, \u201cplate distance changes\u201d, \u201cpermeability\u201d, \u201conly the density of the liquid\u201d.',
   show:s=>s.fill()},
  {q:'Fuel warms up: volume increases, density decreases, dielectric constant decreases. A compensated capacitance gauge still shows the same mass (e.g. +5% volume \u2192 indicated mass unchanged); a float gauge shows more.',
   a:'Mass does not change with temperature, only volume. Same applies when the OAT falls: the float gauge is affected, the capacitance gauge is not.',
   show:s=>s.temp()},
  {q:'Float gauge: indication varies with pitch angle, accelerations and fuel temperature. During the take-off pitch-up the capacitance system shows no significant change.',
   a:'Large aircraft avoid attitude errors by measuring at several points and averaging. A float with a ratiometer is independent of supply-voltage variations.',
   show:s=>s.pitch()},
  {q:'Capacitance system failure (e.g. open circuit): the gauge goes to zero / empty, not frozen and not to full.',
   a:'Loss of all fuel indications: use the checklist (CB reset is not an automatic action); keep fuel used = initial fuel \u2212 integrated fuel flow as a cross-check.',
   show:s=>s.fail()},
  {q:'After refuelling, compare indicated contents with the expected contents. Uplift in litres \u00d7 specific gravity = kg (e.g. 6000 L \u00d7 0.80 = 4800 kg). 1 kg = 2.2 lb, 1 lb = 0.45 kg.',
   a:'Typical units at the fuel truck: litres, US gallons, kg, lb. If you have much more fuel than planned, redo the performance (mass) calculations.',
   show:s=>s.refuel()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fq-f" viewBox="0 0 360 200" role="img" aria-label="Fuel tank with float and capacitance probes"></svg></div>
  <div class="kv" id="fq-k"></div><p class="say" id="fq-say"></p><div class="ctls" id="fq-c"></div>`;
  const f=root.querySelector('#fq-f'),k=root.querySelector('#fq-k'),say=root.querySelector('#fq-say');
  let M=6000,T=15,pitch=0,acc=false,fail=false,msgx='';const CAP=16000;
  const dens=()=>.80*(1-.001*(T-15));
  function draw(){const d=dens(),V=M/d,fr=V/CAP,eff=pitch+(acc?6:0);let s='';
   const x0=30,x1=330,yb=170,H=120,lvl=yb-H*fr,sl=Math.tan(eff*Math.PI/180)*.75;
   const yAt=x=>lvl-(x-180)*sl;
   s+=`<rect x="${x0}" y="${yb-H}" width="${x1-x0}" height="${H}" rx="8" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/>`;
   const yl=Math.max(yb-H,Math.min(yb,yAt(x0))),yr=Math.max(yb-H,Math.min(yb,yAt(x1)));
   s+=`<path d="M${x0} ${yl} L${x1} ${yr} L${x1} ${yb} L${x0} ${yb} Z" style="fill:var(--cold);opacity:.35"/>`;
   s+=`<text class="lbl2" x="${x0+4}" y="${yb-H-6}">fwd</text><text class="lbl2" x="${x1-4}" y="${yb-H-6}" text-anchor="end">aft${acc?' \u2190 fuel pushed aft':''}</text>`;
   const fx=290,fy=Math.max(yb-H+6,Math.min(yb-6,yAt(fx)));
   s+=`<path d="M250 ${yb-60} L${fx} ${fy}" style="stroke:var(--ink);stroke-width:2"/><ellipse cx="${fx}" cy="${fy}" rx="12" ry="6" style="fill:var(--hot)"/><text class="lbl2" x="250" y="${yb-64}" text-anchor="middle">float arm</text>`;
   [80,140,200].forEach(x=>{s+=`<rect x="${x-5}" y="${yb-H+4}" width="10" height="${H-8}" rx="3" style="fill:none;stroke:${fail?'var(--bad)':'var(--pt)'};stroke-width:2"/>`});
   s+=`<text class="lbl2" x="140" y="${yb+18}" text-anchor="middle">capacitance probes${fail?' (open circuit)':''}</text>`;
   f.innerHTML=s;
   const floatV=Math.max(0,Math.min(1,(yb-fy)/H))*CAP,capM=fail?0:M;
   k.innerHTML=`<div><small>Float gauge</small><b>${U.fmtN(floatV)}<i>L</i></b></div><div><small>Capacitance</small><b class="${fail?'dn':''}">${U.fmtN(capM)}<i>kg</i></b></div><div><small>Density</small><b>${d.toFixed(3)}</b></div>`;
   let m=msgx;if(!m){
    if(fail)m='Capacitance system failed: the indication goes to <span class="no">zero / empty</span>.';
    else if(Math.abs(eff)>1)m=`Attitude/acceleration: the float, at the aft end, sees a ${eff>0?'higher':'lower'} level and reads <b>${U.fmtN(floatV)} L</b>. The probes are averaged: still <b>${U.fmtN(M)} kg</b>.`;
    else if(Math.abs(T-15)>2)m=`Fuel at ${T} \u00b0C: volume ${U.fmtN(V)} L, density ${d.toFixed(3)}, dielectric ${(2.10-.0015*(T-15)).toFixed(3)}. Mass is still <b>${U.fmtN(M)} kg</b>.`;
    else m=`Fuel between the probe plates raises the capacitance (dielectric ~2.1 vs 1.0 for air). ${U.fmtN(V)} L \u00d7 ${d.toFixed(2)} = <b>${U.fmtN(M)} kg</b> = ${U.fmtN(M*2.2046)} lb.`}
   say.innerHTML=m}
  const c=root.querySelector('#fq-c');
  const sM=U.slider(c,{label:'Fuel in tank (mass)',min:0,max:12000,step:100,val:M,fmt:v=>U.fmtN(v)+' kg',on:v=>{M=v;draw()}});
  const sT=U.slider(c,{label:'Fuel temperature',min:-30,max:45,val:15,fmt:v=>v+' \u00b0C',on:v=>{T=v;draw()}});
  const sP=U.slider(c,{label:'Pitch attitude',min:-5,max:15,val:0,fmt:v=>v+'\u00b0',on:v=>{pitch=v;draw()}});
  const sA=U.seg(c,{label:'Acceleration',opts:[['0','None'],['1','Take-off run']],val:'0',on:v=>{acc=v==='1';draw()}});
  const sF=U.seg(c,{label:'Capacitance system',opts:[['0','Normal'],['1','Failed']],val:'0',on:v=>{fail=v==='1';draw()}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Refuel +3000 L (SG 0.80)</button>';c.appendChild(bt);
  bt.querySelector('button').addEventListener('click',()=>{const add=3000*dens(),exp=M+add;sM.set(Math.min(12000,exp));msgx=`Uplift 3000 L \u00d7 ${dens().toFixed(2)} = <b>${U.fmtN(add)} kg</b>. Expected ${U.fmtN(exp)} kg: compare with the gauge before departure.`;U.later(()=>{msgx='';draw()},5000);draw()});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msgx=''};
  const base=()=>{clr();sM.set(6000);sT.set(15);sP.set(0);sA.set('0');sF.set('0')};
  return{
   fill(){base();sM.set(1000);L(()=>sM.to(9000,2500),500)},
   temp(){base();L(()=>sT.to(45,2500),500)},
   pitch(){base();L(()=>sA.set('1'),700);L(()=>sP.to(12,1500),2000)},
   fail(){base();L(()=>sF.set('1'),1200)},
   refuel(){base();L(()=>bt.querySelector('button').click(),800)}
  };
 }
});
}
