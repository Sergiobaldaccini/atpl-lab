/* 021-10 · Four-stroke cycle, geometry, power, diesel vs petrol. Indicative values. */
{
const U=ATPL.U;
const STK=['Induction','Compression','Power','Exhaust'];
ATPL.add({id:'p-ciclo',subj:'021',sub:'021-10',n:1,
 title:'Four-stroke cycle and engine basics',
 short:'Strokes and valves, crankshaft and camshaft, compression ratio, swept volume, power = torque × RPM, diesel vs petrol',
 weight:'~9%',
 expl:'A piston engine does its four phases one after the other in the same cylinder, so the cycle is <b>intermittent</b> (Otto cycle, combustion ideally at <b>constant volume</b>). Two crankshaft turns make one cycle: <b>induction</b> (inlet valve open, piston going down sucks mixture in: ambient pressure is higher than cylinder pressure), <b>compression</b>, <b>power</b> (spark, burning gas pushes the piston), <b>exhaust</b>. Connecting rods and <b>crankshaft</b> turn the piston’s straight-line motion into rotation; the <b>camshaft</b> opens the valves and turns at <b>half</b> crankshaft speed.',
 traps:[
  {q:'Piston engine: intermittent cycle, theoretical combustion at constant VOLUME.',
   a:'Opposite of the gas turbine (continuous, constant pressure). <span class="no">Trap:</span> “all steps happen at the same time in different parts of the engine”.',
   show:s=>s.run()},
  {q:'Camshaft speed = half crankshaft speed.',
   a:'Each valve opens once per cycle, and a cycle takes two crankshaft revolutions.',
   show:s=>s.run()},
  {q:'Compression ratio = total cylinder volume (piston at BDC) ÷ clearance volume (piston at TDC).',
   a:'It is a ratio of volumes. <span class="no">Trap:</span> clearance ÷ swept, total ÷ swept, swept ÷ clearance, a ratio of pressures or weights.',
   show:s=>s.cr()},
  {q:'Swept volume = piston area × stroke; engine displacement = swept volume × number of cylinders.',
   a:'<span class="no">Trap:</span> “volume above the piston at TDC” (that is the clearance volume) or “during a full cycle”.',
   show:s=>s.cr()},
  {q:'Power = torque × RPM. Torque = turning moment, measured at the propeller reduction gearbox; brake horsepower is measured with a friction brake.',
   a:'Piston engines convert only about 30% of the fuel energy into work (thermal efficiency). SFC = mass of fuel per unit power per unit time (e.g. kg/h per hp).',
   show:s=>s.pow()},
  {q:'Diesel vs petrol: diesel has a much higher compression ratio, so higher thermal efficiency; power is set by fuel flow only (no mixture control).',
   a:'Diesel is compression ignition (no spark); it produces some soot because the atomised droplets do not burn completely. Petrol engines have a lower compression ratio and spark ignition.',
   show:s=>s.diesel()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pc-f" viewBox="0 0 360 230" role="img" aria-label="Cylinder, piston and crankshaft"></svg></div>
  <div class="kv" id="pc-k"></div><p class="say" id="pc-say"></p><div class="ctls" id="pc-c"></div>
  <div class="card"><h3>Power, torque and RPM</h3><div class="kv" id="pc-pk"></div><div class="ctls" id="pc-pc"></div></div>`;
  const f=root.querySelector('#pc-f'),k=root.querySelector('#pc-k'),say=root.querySelector('#pc-say');
  let ang=0,run=true,bore=10,stroke=10,cr=8,DSL=false;
  function draw(){const a=ang%720,st=Math.floor(a/180),th=a*Math.PI/180,R=34,L=80,cx=150,cy=180;
   const y=cy-(R*Math.cos(th)+Math.sqrt(L*L-(R*Math.sin(th))**2)),top=cy-R-L-36,px=cx+R*Math.sin(th),py=cy-R*Math.cos(th);
   const fill=st===0?'var(--cold)':st===1?'var(--ip)':st===2?'#ff8a2a':'var(--mute)';
   let s=`<rect x="${cx-40}" y="${top}" width="80" height="${cy-R-top+6}" style="fill:none;stroke:var(--ink);stroke-width:3"/>`;
   s+=`<rect x="${cx-38}" y="${top+2}" width="76" height="${y-top-14}" style="fill:${fill};opacity:.45"/>`;
   s+=`<rect x="${cx-38}" y="${y-14}" width="76" height="26" rx="3" style="fill:var(--ink)"/><line x1="${cx}" y1="${y}" x2="${px}" y2="${py}" style="stroke:var(--ink);stroke-width:7;stroke-linecap:round"/>`;
   s+=`<circle cx="${cx}" cy="${cy}" r="${R+8}" style="fill:none;stroke:var(--mute);stroke-dasharray:4 4"/><circle cx="${px}" cy="${py}" r="6" style="fill:var(--hot)"/><circle cx="${cx}" cy="${cy}" r="5" style="fill:var(--ink)"/>`;
   const inl=st===0,exh=st===3;s+=`<line x1="${cx-22}" y1="${top-14}" x2="${cx-22}" y2="${top+(inl?8:0)}" style="stroke:var(--cold);stroke-width:6"/><line x1="${cx+22}" y1="${top-14}" x2="${cx+22}" y2="${top+(exh?8:0)}" style="stroke:var(--hot);stroke-width:6"/>`;
   s+=`<text class="lbl2" x="${cx-24}" y="${top-18}" text-anchor="end">inlet</text><text class="lbl2" x="${cx+24}" y="${top-18}">exhaust</text>`;
   if(st===2&&a%180<30)s+=`<circle cx="${cx}" cy="${top+6}" r="9" fill="#ffd27a"/>`;s+=`<text class="lbl2" x="${cx}" y="${top+18}" text-anchor="middle">${DSL?'injector':'spark plug'}</text>`;
   const cam=(a/2)%360;s+=`<g transform="rotate(${cam} 290 60)"><ellipse cx="290" cy="60" rx="22" ry="14" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><line x1="290" y1="60" x2="312" y2="60" style="stroke:var(--hot);stroke-width:3"/></g><text class="lbl2" x="290" y="96" text-anchor="middle">camshaft (½ speed)</text>`;
   s+=`<g transform="rotate(${a%360} 290 170)"><circle cx="290" cy="170" r="22" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><line x1="290" y1="170" x2="290" y2="148" style="stroke:var(--hot);stroke-width:3"/></g><text class="lbl2" x="290" y="206" text-anchor="middle">crankshaft</text>`;
   s+=`<text class="lbl" x="16" y="24">${STK[st]}</text><text class="lbl2" x="16" y="40">crank ${Math.round(a)}° of 720°</text>`;
   f.innerHTML=s;
   say.innerHTML=[`<b>Induction:</b> inlet valve open, piston going down: ambient pressure pushes the mixture into the lower pressure in the cylinder.`,`<b>Compression:</b> both valves closed, piston rising.`,`<b>Power:</b> ${DSL?'fuel injected into very hot compressed air ignites by itself (compression ignition)':'spark just before TDC'}; burning gas pushes the piston down. Ideally combustion is at constant volume.`,`<b>Exhaust:</b> exhaust valve open, piston pushes burnt gas out.`][st]}
  function geo(){const area=Math.PI*(bore/2)**2,sw=area*stroke,cl=sw/(cr-1);
   k.innerHTML=`<div><small>Swept volume</small><b>${U.fmtN(sw/1000,2)}<i>L</i></b></div><div><small>Clearance volume</small><b>${U.fmtN(cl/1000,3)}<i>L</i></b></div><div><small>CR = (swept+clear.)/clear.</small><b>${U.fmtN(cr,1)}<i>:1</i></b></div>`}
  const c=root.querySelector('#pc-c');
  const sR=U.seg(c,{label:'Engine',opts:[['run','Running'],['slow','Slow motion']],val:'run'});
  const sCr=U.slider(c,{label:'Compression ratio',min:6,max:22,step:.5,val:cr,fmt:v=>U.fmtN(v,1)+' : 1'+(v>13?' (diesel range)':' (petrol range)'),on:v=>{cr=v;DSL=v>13;geo()}});
  U.slider(c,{label:'Bore',min:8,max:14,step:.5,val:bore,fmt:v=>U.fmtN(v,1)+' cm',on:v=>{bore=v;geo()}});
  U.slider(c,{label:'Stroke',min:8,max:14,step:.5,val:stroke,fmt:v=>U.fmtN(v,1)+' cm',on:v=>{stroke=v;geo()}});
  geo();
  U.loop(dt=>{ang=(ang+dt*(sR.get()==='run'?360:60))%720;draw()});
  const pk=root.querySelector('#pc-pk');let tq=600,rpm=2400;
  function pw(){const kw=tq*rpm*2*Math.PI/60/1000;pk.innerHTML=`<div><small>Torque</small><b>${tq}<i>Nm</i></b></div><div><small>RPM</small><b>${rpm}</b></div><div><small>Power</small><b>${U.fmtN(kw)}<i>kW</i></b><small>${U.fmtN(kw*1.341)} hp</small></div>`}
  const pc=root.querySelector('#pc-pc');
  const sT=U.slider(pc,{label:'Torque',min:100,max:1200,step:10,val:tq,fmt:v=>v+' Nm',on:v=>{tq=v;pw()}});
  const sRp=U.slider(pc,{label:'RPM',min:800,max:2800,step:50,val:rpm,on:v=>{rpm=v;pw()}});pw();
  return{run(){sR.set('slow')},cr(){sCr.set(7);U.later(()=>sCr.to(9,1500),400)},pow(){sRp.set(1200);U.later(()=>sRp.to(2700,2000),400);U.later(()=>pk.scrollIntoView({behavior:'smooth',block:'center'}),300)},diesel(){sCr.set(8);U.later(()=>sCr.to(18,2000),400)}};
 }
});
}
