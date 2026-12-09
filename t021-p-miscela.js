/* 021-10 \u00b7 Mixture: power, EGT, CHT, fuel consumption vs air/fuel ratio; altitude. Indicative curves. */
{
const U=ATPL.U;
const P=r=>Math.max(0,r<12.5?100-1.2*(12.5-r)**2:100-.75*(r-12.5)**2-(r>17?3*(r-17)**2:0));
const E=r=>r<15?760-14*(15-r)**2:760-18*(r-15)**2;
const C=r=>r<14?230-6*(14-r)**2:230-8*(r-14)**2;
const DET=r=>Math.max(0,Math.min(100,100-11*Math.abs(r-15.2)**1.6));
ATPL.add({id:'p-miscela',subj:'021',sub:'021-10',n:2,
 title:'Mixture: power, EGT and economy',
 short:'Air/fuel ratio, stoichiometric, best power, best economy, peak EGT, CHT, leaning with altitude',
 weight:'~16%',
 expl:'Mixture ratio = <b>mass of fuel \u00f7 mass of air</b> going into the cylinders. About <b>1 : 15</b> (air/fuel \u2248 15 : 1) is <b>stoichiometric</b>: all fuel burns with all oxygen, and <b>EGT is highest</b>. Slightly richer (\u2248 12.5 : 1) gives <b>best power</b>; leaner than peak EGT gives <b>best economy</b>. A richer mixture runs cooler (extra fuel absorbs heat), which protects against <b>detonation</b>, so take-off and climb use rich mixtures. As you climb the air gets thinner but the carburettor keeps sending almost the same fuel, so the mixture gets <b>too rich</b>: you must lean it.',
 traps:[
  {q:'Stoichiometric (chemically correct) ratio \u2248 1 : 15 by mass: no fuel left after burning. Maximum EGT is here.',
   a:'<span class="no">Trap:</span> \u201cratio for maximum power\u201d, \u201cbest economy\u201d, or \u201csome fuel left for cooling\u201d. About 9 : 1 air/fuel is a rich mixture.',
   show:s=>s.set(15)},
  {q:'Best power is on the RICH side of stoichiometric (\u2248 12.5 : 1).',
   a:'Take-off and climb use full rich or rich-of-best-power mixtures: lower cylinder temperature and pressure, lower detonation risk, and more power than a lean mixture.',
   show:s=>s.set(12.5)},
  {q:'Best economy is on the LEAN side of peak EGT (a \u201cbest economy rich of peak\u201d setting also exists).',
   a:'The EGT gauge is the instrument that helps the pilot set the correct mixture.',
   show:s=>s.set(16.2)},
  {q:'Leaning towards peak EGT but still rich of it: CHT and EGT may exceed their limits.',
   a:'CHT peaks slightly rich of peak EGT. Watch the temperature curves.',
   show:s=>s.sweep(11,15)},
  {q:'Enriching: fuel/air ratio \u2191, detonation risk \u2193, CHT \u2193. Leaning (e.g. 19 : 1 vs 12 : 1) raises the detonation risk.',
   a:'<span class="no">Trap:</span> \u201crich mixture increases detonation\u201d. Too rich wastes fuel, fouls plugs and makes black exhaust smoke.',
   show:s=>s.sweep(17,11)},
  {q:'Climbing without leaning: air density decreases \u2192 mixture too RICH \u2192 lean (reduce fuel flow) as altitude increases.',
   a:'The mixture control (and the altitude mixture control) adjusts the fuel flow to keep the correct fuel/air ratio. A continuous climb at full rich can foul the spark plugs. <span class="no">Trap:</span> \u201ctoo lean at altitude\u201d, \u201cincrease fuel flow\u201d.',
   show:s=>s.alt()},
  {q:'Moving the mixture lever towards LEAN reduces the fuel entering the cylinders.',
   a:'The mixture control varies the fuel supply to the main discharge nozzle; it does not change the air.',
   show:s=>s.sweep(12,16)}
 ],
 build(root){
  root.innerHTML=`<div class="graph" style="height:300px"><svg id="pm-g" aria-label="Power, EGT and CHT versus mixture"></svg></div>
  <div class="kv" id="pm-k"></div><p class="say" id="pm-say"></p><div class="ctls" id="pm-c"></div>`;
  const g=root.querySelector('#pm-g'),k=root.querySelector('#pm-k'),say=root.querySelector('#pm-say');
  let lever=12.5,alt=0;
  const sig=()=>Math.pow(1-alt/145442,4.2559);
  const act=()=>lever*Math.sqrt(sig());
  function draw(){const W=g.clientWidth,H=g.clientHeight;if(!W)return;const r0=8.5,r1=18.5,sx=r=>30+(W-44)*(r-r0)/(r1-r0);let s='';
   const curve=(fn,mn,mx,top,h,col)=>{let d='';for(let i=0;i<=100;i++){const r=r0+(r1-r0)*i/100;d+=`${i?'L':'M'}${sx(r).toFixed(1)} ${(top+h-(h)*(fn(r)-mn)/(mx-mn)).toFixed(1)}`}return`<path d="${d}" style="fill:none;stroke:var(${col});stroke-width:2.6"/>`};
   const hp=(H-40)/3;
   s+=`<text class="lbl2" x="32" y="14">Power</text>`+curve(r=>P(r)*sig(),20,100,18,hp-10,'--hot');
   s+=`<text class="lbl2" x="32" y="${18+hp+8}">EGT</text>`+curve(E,500,770,22+hp,hp-10,'--ip');
   s+=`<text class="lbl2" x="32" y="${18+2*hp+8}">CHT</text>`+curve(C,60,235,26+2*hp,hp-10,'--cold');
   [[10,'full rich'],[12.5,'best power'],[15,'peak EGT'],[16.3,'best econ.']].forEach(([r,n],i)=>{s+=`<line x1="${sx(r)}" y1="16" x2="${sx(r)}" y2="${H-30}" style="stroke:var(--mute);stroke-dasharray:3 4"/><text class="lbl2" x="${sx(r)}" y="${H-4-(i%2)*13}" text-anchor="middle">${n}</text>`});
   s+=`<text class="lbl2" x="${W-6}" y="12" text-anchor="end">leaner \u2192</text>`;
   const a=act();s+=`<line x1="${sx(a)}" y1="16" x2="${sx(a)}" y2="${H-38}" style="stroke:var(--ink);stroke-width:2.4"/>`;
   g.innerHTML=s;
   const pw=P(a)*sig(),ff=100*(12.5/a)*sig(),sfc=ff/Math.max(1,pw);
   k.innerHTML=`<div><small>Air : fuel</small><b>${U.fmtN(a,1)}<i>: 1</i></b><small>fuel/air 1 : ${U.fmtN(a,1)}</small></div><div><small>Power</small><b>${Math.round(pw)}<i>%</i></b></div><div><small>EGT / CHT</small><b>${Math.round(E(a))} / ${Math.round(C(a))}<i>\u00b0C</i></b></div><div><small>Fuel flow</small><b>${Math.round(ff)}<i>%</i></b></div><div><small>Fuel per unit power</small><b>${U.fmtN(sfc,2)}</b></div><div><small>Detonation risk</small><b class="${DET(a)>70?'dn':''}">${DET(a)>70?'high':DET(a)>35?'medium':'low'}</b></div>`;
   const where=a<11.2?'very rich: cool, safe for take-off, but wasteful':a<13.5?'around <b>best power</b>':a<14.6?'between best power and peak EGT: <b>CHT near its maximum</b>':a<15.6?'<b>stoichiometric: peak EGT</b>':a<17.5?'lean of peak: <b>best economy</b>':'very lean: rough running, power falling fast';
   say.innerHTML=`Mixture ${where}.`+(alt>0&&Math.abs(a-lever)>.3?` <span class="no">At ${U.fmtN(alt)} ft the same lever setting is richer</span> (${U.fmtN(lever,1)} \u2192 ${U.fmtN(a,1)} : 1): lean it.`:'')}
  const c=root.querySelector('#pm-c');
  const sL=U.slider(c,{label:'Mixture lever (sea-level air : fuel)',min:9,max:18.5,step:.1,val:lever,fmt:v=>v<10.5?'full rich':v>17.8?'idle cut-off side':'air : fuel '+U.fmtN(v,1),on:v=>{lever=v;draw()}});
  const sA=U.slider(c,{label:'Altitude (lever not moved)',min:0,max:12000,step:500,val:0,fmt:v=>U.fmtN(v)+' ft',on:v=>{alt=v;draw()}});
  U.observe(g,draw);
  return{set(r){sA.set(0);sL.to(r,1200)},sweep(a,b){sA.set(0);sL.set(a);U.later(()=>sL.to(b,3000),400)},alt(){sL.set(12.5);sA.set(0);U.later(()=>sA.to(10000,3000),400)}};
 }
});
}
