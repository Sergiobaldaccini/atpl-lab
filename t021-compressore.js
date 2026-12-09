/* 021-11-02 · Axial compressor stage: rotor and stator, pressure ratio per stage, annulus. Indicative values. */
{
const U=ATPL.U;
const sm=u=>u*u*(3-2*u);
ATPL.add({id:'compressore-assiale',subj:'021',sub:'021-11-02',n:2,
 title:'Axial compressor stage',
 short:'What rotor and stator do to pressure, temperature and velocity; stage ratio; converging annulus',
 weight:'~12%',
 expl:'One <b>stage = a row of rotor blades followed by a row of stator vanes</b>. The <b>rotor</b> is driven by the turbine and puts energy into the air: velocity, pressure and temperature all go up. The <b>stator</b> is fixed: its divergent passages slow the air down and turn that velocity into pressure, so pressure and temperature rise while velocity falls. The air leaves each stage at about the same speed it came in, ready for the next rotor. Each stage only adds about 1.1–1.4 : 1, so many stages are needed, and the annulus gets smaller towards the rear to keep axial velocity constant as the air gets denser.',
 traps:[
  {q:'One compressor stage = rotor followed by stator.',
   a:'Not stator–rotor, not rotor–rotor–stator. Inlet guide vanes (IGV) are in front of the first stage but are not part of a stage. (In a <b>turbine</b> stage it is the other way round: nozzle guide vanes, then rotor.)',
   show:s=>s.pos(.08,.30)},
  {q:'Rotor: pressure ↑ and velocity ↑ (and temperature ↑).',
   a:'The rotor is the only part that adds energy to the air. Its passages are divergent (relative velocity falls), but the <b>absolute</b> velocity rises because part of the compressor work becomes kinetic energy. <span class="no">Trap:</span> “the rotors increase static pressure only”, or “the gas expands between the blades”.',
   show:s=>s.pos(.03,.15)},
  {q:'Stator: pressure ↑, temperature ↑, velocity ↓.',
   a:'The stator turns kinetic energy into pressure energy. <span class="no">Trap:</span> “stators increase the velocity”, “mechanical energy from the stators” (stators are fixed and add no energy), or “temperature decreases”.',
   show:s=>s.pos(.18,.31)},
  {q:'Air speed does not fall much through an axial compressor.',
   a:'Every rotor converts work into kinetic energy again, so the sawtooth of velocity stays around the same average. Watch the velocity curve.',
   show:s=>s.pos(0,1,5000)},
  {q:'Typical stage pressure ratio: about 1.1 to 1.4 : 1 (often quoted 1.3 : 1).',
   a:'Overall pressure ratio is mainly set by the <b>number of stages</b>. Multiply, don’t add: 20 stages at 20% each = 1.2<sup>20</sup> ≈ <b>38 : 1</b>. <span class="no">Trap:</span> 40 : 1 or 24 : 1 (adding instead of multiplying).',
   show:s=>s.calc(20,20)},
  {q:'The annulus converges from front to rear to keep axial velocity approximately constant.',
   a:'As pressure rises the air becomes denser and needs less area. Blades get shorter towards the HP stages for the same reason. <span class="no">Trap:</span> “diverges”, or “converges to increase axial velocity”.',
   show:s=>s.pos(0,1,3000)},
  {q:'A compressor needs more stages than the turbine that drives it.',
   a:'A turbine stage works with a falling pressure (favourable gradient) and can extract much more power than a compressor stage can absorb against a rising pressure. <span class="no">Trap:</span> “the compressor consumes more power than the turbine” or “turbine speed is much higher”.',
   show:null},
  {q:'More stages = higher pressure ratio, but more weight, complexity and stall risk.',
   a:'Long high-pressure-ratio compressors are the ones that need bleed valves and variable stators to avoid stall at low RPM (see the stall topic).',
   show:s=>s.calc(10,30)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="c-f" viewBox="0 0 360 150" role="img" aria-label="Three axial compressor stages"></svg></div>
  <div class="ctls" id="c-c1"></div>
  <div class="kv" id="c-kv"></div>
  <p class="say" id="c-say"></p>
  <div class="graph" style="height:270px"><svg id="c-g"></svg></div>
  <div class="card"><h3>Overall pressure ratio</h3><div class="big" id="c-big"></div><p class="formula" id="c-form"></p><p class="legend" id="c-wrong"></p><div class="ctls" id="c-c2"></div></div>`;
  const f=root.querySelector('#c-f'),g=root.querySelector('#c-g'),kv=root.querySelector('#c-kv'),say=root.querySelector('#c-say');
  const ROWS=[['R1','Rotor 1'],['S1','Stator 1'],['R2','Rotor 2'],['S2','Stator 2'],['R3','Rotor 3'],['S3','Stator 3']];
  let X=.08;
  // profili: valori a fine di ogni fila
  const K={x:[0],V:[150],p:[100],T:[15]};
  ROWS.forEach((r,i)=>{const rot=r[0][0]==='R';K.x.push((i+1)/6);const lp=K.p[K.p.length-1],lt=K.T[K.T.length-1];
   K.V.push(rot?215:150);K.p.push(lp*(rot?1.15:1.13));K.T.push(lt+(rot?18:8))});
  const at=(arr,x)=>{let i=0;while(i<K.x.length-2&&x>K.x[i+1])i++;const u=Math.max(0,Math.min(1,(x-K.x[i])/(K.x[i+1]-K.x[i])));return arr[i]+(arr[i+1]-arr[i])*sm(u)};
  const xs=x=>30+300*x,hh=x=>52-16*x;
  function drawF(){let s='';
   s+=`<path d="M${xs(0)} ${75-hh(0)} L${xs(1)} ${75-hh(1)} M${xs(0)} ${75+hh(0)} L${xs(1)} ${75+hh(1)}" style="stroke:var(--ink);stroke-width:2"/>`;
   s+=`<rect x="${xs(0)}" y="66" width="300" height="18" style="fill:var(--mute);opacity:.35"/>`;
   ROWS.forEach((r,i)=>{const x0=(i+.15)/6,x1=(i+.85)/6,xc=(i+.5)/6,rot=r[0][0]==='R',col=rot?'--hot':'--cold';
    for(let k=0;k<5;k++){const yy=75-hh(xc)+6+k*((2*hh(xc)-12)/4);if(Math.abs(yy-75)<11)continue;
     s+=`<path d="M${xs(x0)} ${yy+(rot?5:-5)} Q${xs(xc)} ${yy} ${xs(x1)} ${yy+(rot?-5:5)}" style="fill:none;stroke:var(${col});stroke-width:3;stroke-linecap:round"/>`}
    s+=`<text class="lbl" x="${xs(xc)}" y="${75-hh(xc)-6}" text-anchor="middle">${r[0]}</text>`});
   s+=`<text class="lbl2" x="${xs(0)}" y="146">front (LP)</text><text class="lbl2" x="${xs(1)}" y="146" text-anchor="end">rear (HP)</text><text class="lbl2" x="${xs(.5)}" y="146" text-anchor="middle">annulus converges →</text>`;
   s+=`<g id="c-mk"><line y1="14" y2="132" style="stroke:var(--ink);stroke-width:2.2;stroke-dasharray:4 3"/></g>`;
   f.innerHTML=s}
  function drawG(){const W=g.clientWidth,H=g.clientHeight;if(!W)return;const L=10,R=W-10,ph=(H-16)/3,sx=x=>L+(R-L)*x;let s='';
   ROWS.forEach((r,i)=>{if(r[0][0]==='R')s+=`<rect x="${sx(i/6)}" y="4" width="${sx((i+1)/6)-sx(i/6)}" height="${H-8}" style="fill:var(--hot);opacity:.07"/>`});
   [['V','Absolute velocity (m/s)','--ip',120,230],['p','Static pressure (kPa)','--cold',90,K.p[6]*1.05],['T','Static temperature (°C)','--hot',0,K.T[6]+10]].forEach(([k,n,c,mn,mx],j)=>{
    const y0=8+j*ph,sy=v=>y0+ph-10-(ph-30)*(v-mn)/(mx-mn);let d='';for(let i=0;i<=120;i++){const x=i/120;d+=`${i?'L':'M'}${sx(x).toFixed(1)} ${sy(at(K[k],x)).toFixed(1)}`}
    s+=`<text class="lbl2" x="${L+2}" y="${y0+12}">${n}</text><path d="${d}" style="fill:none;stroke:var(${c});stroke-width:2.6"/><circle cx="${sx(X)}" cy="${sy(at(K[k],X))}" r="5" style="fill:var(${c});stroke:var(--bg);stroke-width:2"/>`});
   s+=`<line x1="${sx(X)}" x2="${sx(X)}" y1="4" y2="${H-4}" style="stroke:var(--ink);stroke-width:1.4;stroke-dasharray:4 4"/>`;g.innerHTML=s}
  function upd(){const mk=f.querySelector('#c-mk');if(mk)mk.setAttribute('transform',`translate(${xs(X)} 0)`);
   const i=Math.min(5,Math.floor(X*6)),r=ROWS[i],rot=r[0][0]==='R';
   kv.innerHTML=`<div><small>Velocity</small><b>${Math.round(at(K.V,X))}<i>m/s</i></b></div><div><small>Pressure</small><b>${Math.round(at(K.p,X))}<i>kPa</i></b></div><div><small>Temperature</small><b>${Math.round(at(K.T,X))}<i>°C</i></b></div>`;
   say.innerHTML=rot?`<b>${r[1]}</b> (rotating, driven by the turbine): adds energy. Velocity ↑, pressure ↑, temperature ↑.`:`<b>${r[1]}</b> (fixed, divergent passages): turns velocity into pressure. Velocity ↓, pressure ↑, temperature ↑.`;
   drawG()}
  const pos=U.slider(root.querySelector('#c-c1'),{label:'Position through 3 stages (drag)',min:0,max:999,val:X*1000,fmt:v=>ROWS[Math.min(5,Math.floor(v/1000*6))][1],on:v=>{X=v/1000;upd()}});
  drawF();U.observe(g,upd);
  const big=root.querySelector('#c-big'),form=root.querySelector('#c-form'),wr=root.querySelector('#c-wrong');let N=20,P=20;
  function calc(){const pr=(1+P/100)**N;big.textContent=U.fmtN(pr,pr<10?2:1)+' : 1';
   form.innerHTML=`(1 + ${P/100})<sup>${N}</sup> = ${U.fmtN(1+P/100,2)}<sup>${N}</sup>`;
   wr.innerHTML=`<span class="no">Wrong way:</span> adding ${N} × ${P}% = ${N*P}% → ${U.fmtN(1+N*P/100,1)} : 1. Pressure ratios multiply.`}
  const c2=root.querySelector('#c-c2');
  const sN=U.slider(c2,{label:'Number of stages',min:1,max:20,val:N,on:v=>{N=v;calc()}});
  const sP=U.slider(c2,{label:'Pressure rise per stage',min:10,max:40,val:P,fmt:v=>v+'% (ratio '+U.fmtN(1+v/100,2)+')',on:v=>{P=v;calc()}});
  calc();
  return{
   pos(a,b,ms=1800){pos.set(a*1000);U.later(()=>pos.to(Math.min(999,b*1000),ms),400)},
   calc(n,p){sN.to(n,900);sP.to(p,900);U.later(()=>big.scrollIntoView({behavior:'smooth',block:'center'}),300)}
  };
 }
});
}
