/* 021-11-01 · Topic 2 — Gas path, Brayton cycle, convergent/divergent ducts.
   Model: turbojet in flight (~170 m/s), compressor efficiency 0.87, turbine 0.90,
   ~5% combustor pressure loss, primary flame zone ~2200 K. Indicative values. */
{
const U=ATPL.U;
const ZONES=[[0,.14,'Air intake','Intake'],[.14,.42,'Compressor','Compressor'],[.42,.62,'Combustion chamber','Combustion'],[.62,.78,'Turbine','Turbine'],[.78,1,'Exhaust nozzle','Nozzle']];
const ST=[[0,'1'],[.14,'2'],[.42,'3'],[.62,'4'],[.78,'5'],[1,'9']];
const sm=u=>u*u*(3-2*u);

ATPL.add({id:'percorso-gas',subj:'021',sub:'021-11-01',n:2,
 title:'Gas path and the Brayton cycle',
 short:'Pressure, temperature and velocity from intake to nozzle; convergent and divergent ducts',
 weight:'~20%',
 expl:'A turbine engine does the same four things as a piston engine (induction, compression, combustion, exhaust), but <b>all at the same time and continuously</b>, each in a different part of the engine. The compressor raises pressure and temperature. Combustion raises the temperature a lot at <b>almost constant pressure</b>. The turbine takes energy out of the gas, so pressure and temperature drop, and uses it to drive the compressor. The nozzle turns the remaining pressure into velocity: that is the jet.',
 traps:[
  {q:'All four phases happen at the same time, in different parts of the engine: a continuous cycle.',
   a:'In a piston engine the phases take turns in the same cylinder (intermittent cycle). In a gas turbine induction, compression, combustion and exhaust are always active together, each in its own component. <span class="no">Trap:</span> “intermittent” or “at different times, in the same location”.',
   show:s=>s.sweep()},
  {q:'Theoretically, combustion takes place at constant pressure (Brayton cycle).',
   a:'In the combustion chamber the temperature rises enormously but the pressure stays almost the same (in reality it drops a few %), while the gas volume increases. <span class="no">Trap:</span> “at constant volume”: that is the Otto cycle of the piston engine.',
   show:s=>s.pos(.52)},
  {q:'The highest gas temperature is reached within the combustion chamber.',
   a:'In the flame (primary) zone the gas exceeds 1900 °C. Then dilution air cools it before the turbine. The limit that is monitored, though, is the turbine inlet temperature (TIT), because the turbine blades are the part that suffers most. <span class="no">Trap:</span> picking the turbine entrance, or the entry to the exhaust, as the hottest point.',
   show:s=>s.pos(.47)},
  {q:'As the gas passes through the turbine, pressure drops, and temperature drops too.',
   a:'The turbine extracts energy from the gas to drive the compressor, so pressure and temperature fall. <span class="no">Trap:</span> “pressure rises”, “temperature increases” or “remains constant”.',
   show:s=>s.pos(.7)},
  {q:'Subsonic convergent duct: velocity ↑, pressure ↓, temperature ↓.',
   a:'The passage narrows, the air speeds up and “spends” static pressure and static temperature to do it. Watch the duct simulator below. <span class="no">Trap:</span> temperature increasing together with velocity.',
   show:s=>s.duct('conv')},
  {q:'Subsonic divergent duct: velocity ↓, pressure ↑, temperature ↑. That is why the intake is divergent.',
   a:'Slowing the air down recovers pressure (ram recovery) before the compressor. <span class="no">Trap:</span> “the divergent intake increases the airflow speed” or “increases the density of air”.',
   show:s=>s.duct('div')},
  {q:'Higher compression ratio = higher thermal efficiency.',
   a:'Watch the efficiency bar while the pressure ratio rises from 5 to 40. <span class="no">Trap:</span> “increased compression ratio leads to a decrease of thermal efficiency”.',
   show:s=>s.pr(5,40)},
  {q:'The propelling jet comes from the expansion of hot gases: potential energy (pressure) → kinetic energy (velocity).',
   a:'In the nozzle the pressure falls to ambient and the velocity rises. <span class="no">Trap:</span> “compression of hot gases”, or “converted into mechanical work” (that is the turbine’s job).',
   show:s=>s.pos(.93)},
  {q:'Engine stations: between 3 and 4 is the combustion chamber.',
   a:'Typical numbering: 1 intake entry, 2 compressor entry, 3 compressor exit, 4 turbine entry, 5 turbine exit, 9 nozzle exit. Twin spool engines add intermediate stations (e.g. 2.5 between the LP and HP compressors).',
   show:s=>s.pos(.52)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="g-eng" viewBox="0 0 360 156" role="img" aria-label="Engine cross-section with stations"></svg></div>
  <div class="ctls" id="g-c1"></div>
  <div class="kv" id="g-kv"></div>
  <p class="say" id="g-say"></p>
  <div class="graph"><svg id="g-gr" aria-label="Pressure, temperature and velocity along the engine"></svg></div>
  <div class="ctls" id="g-c2"></div>
  <div class="card"><h3>Ideal thermal efficiency</h3><div class="bar"><span><span>1 − 1 / (pressure ratio)<sup>0.286</sup></span><b id="g-etv"></b></span><div><s id="g-eta" style="background:var(--good)"></s></div></div></div>
  <div class="card"><h3>Convergent or divergent duct (subsonic flow)</h3>
   <div class="fig"><svg id="g-d" viewBox="0 0 360 120" aria-label="Duct"></svg></div>
   <div class="kv" id="g-dkv"></div><div class="ctls" id="g-dc"></div>
   <p class="legend">Valid for subsonic flow, as in the exam. In supersonic flow the effects are reversed. Total temperature does not change: only static temperature does.</p></div>`;
  const eng=root.querySelector('#g-eng'),gr=root.querySelector('#g-gr'),kv=root.querySelector('#g-kv'),say=root.querySelector('#g-say');
  let X=.3,PR=25,TIT=1200+273,K=null;
  const xs=x=>15+330*x;
  function keys(){
   const T2=291,p2=105,T3=T2*(1+(PR**.2857-1)/.87),p3=p2*PR,dTt=(T3-T2)*1005/1150,T5=TIT-dTt,T5s=Math.max(150,TIT-dTt/.9),
    p4=.95*p3,p5=Math.max(112,p4*(T5s/TIT)**4.03),T9=T5*(101.3/p5)**.248,v9=Math.sqrt(Math.max(0,2*1150*(T5-T9))+250*250);
   K={x:[0,.14,.42,.47,.55,.62,.78,1],p:[101.3,p2,p3,p3*.98,p3*.965,p4,p5,101.3],T:[288,T2,T3,2200,TIT+(2200-TIT)*.35,TIT,T5,T9],v:[170,150,130,25,45,110,250,v9]};
  }
  const at=(arr,x)=>{const xx=K.x;let i=0;while(i<xx.length-2&&x>xx[i+1])i++;const u=Math.max(0,Math.min(1,(x-xx[i])/(xx[i+1]-xx[i])));return arr[i]+(arr[i+1]-arr[i])*sm(u)};
  const hh=x=>x<.14?30+8*(x/.14):x<.42?38-16*((x-.14)/.28):x<.62?30:x<.78?24+10*((x-.62)/.16):34-12*((x-.78)/.22);
  function drawEng(){
   let top='',bot='',botF='';for(let i=0;i<=60;i++){const x=i/60;top+=`${i?'L':'M'}${xs(x).toFixed(1)} ${(70-hh(x)).toFixed(1)}`;bot=`L${xs(x).toFixed(1)} ${(70+hh(x)).toFixed(1)}`+bot;botF+=`${i?'L':'M'}${xs(x).toFixed(1)} ${(70+hh(x)).toFixed(1)}`}
   let s=`<defs><linearGradient id="g-gp" x1="0" x2="1"><stop offset="0" style="stop-color:var(--cold)"/><stop offset=".40" style="stop-color:var(--cold)"/><stop offset=".47" stop-color="#ffb347"/><stop offset=".62" style="stop-color:var(--hot)"/><stop offset="1" style="stop-color:var(--hot);stop-opacity:.6"/></linearGradient></defs>`;
   s+=`<path d="${top}${bot}Z" fill="url(#g-gp)" opacity=".28"/><path d="${top}" style="fill:none;stroke:var(--ink);stroke-width:1.6"/><path d="${botF}" style="fill:none;stroke:var(--ink);stroke-width:1.6"/>`;
   for(let i=0;i<9;i++){const x=.16+i*.03;s+=`<line x1="${xs(x)}" y1="${70-hh(x)+3}" x2="${xs(x)}" y2="${70+hh(x)-3}" style="stroke:var(--cold);stroke-width:2.2"/>`}
   for(let i=0;i<4;i++){const x=.65+i*.035;s+=`<line x1="${xs(x)}" y1="${70-hh(x)+3}" x2="${xs(x)}" y2="${70+hh(x)-3}" style="stroke:var(--hot);stroke-width:2.2"/>`}
   s+=`<path d="M${xs(.45)} 70 q${xs(.5)-xs(.45)} -18 ${xs(.58)-xs(.45)} 0 q${-(xs(.58)-xs(.5))} 18 ${-(xs(.58)-xs(.45))} 0" fill="#ff9a3c" opacity=".85"/>`;
   s+=`<rect x="${xs(.13)}" y="66" width="${xs(.8)-xs(.13)}" height="8" rx="3" style="fill:var(--mute);opacity:.55"/>`;
   ZONES.forEach(([a,b,,n])=>{s+=`<text class="lbl2" x="${xs((a+b)/2)}" y="16" text-anchor="middle">${n}</text>`});
   ST.forEach(([x,n])=>{s+=`<line x1="${xs(x)}" y1="112" x2="${xs(x)}" y2="122" style="stroke:var(--mute);stroke-width:1.5"/><circle cx="${xs(x)}" cy="134" r="10" style="fill:var(--bg);stroke:var(--mute);stroke-width:1.5"/><text class="lbl" x="${xs(x)}" y="138.5" text-anchor="middle">${n}</text>`});
   s+=`<g id="g-mk"><line y1="24" y2="118" style="stroke:var(--ink);stroke-width:2.5"/><circle cy="24" r="5" style="fill:var(--ink)"/></g>`;
   eng.innerHTML=s;
  }
  function zone(x){return ZONES.find(z=>x<=z[1])||ZONES[4]}
  function drawGraph(){
   const W=gr.clientWidth,H=gr.clientHeight;if(!W)return;
   const L=10,R=W-10,ph=(H-20)/3,sx=x=>L+(R-L)*x;
   let s='';
   ZONES.forEach(([a,b],i)=>{if(i%2)s+=`<rect x="${sx(a)}" y="6" width="${sx(b)-sx(a)}" height="${H-12}" style="fill:var(--line);opacity:.45"/>`});
   [['p','Static pressure (kPa)','--cold'],['T','Static temperature (°C)','--hot'],['v','Velocity (m/s)','--ip']].forEach(([k,n,c],j)=>{
    const y0=10+j*ph,arr=K[k];let mx=0,mn=1e9;for(let i=0;i<=100;i++){const v=at(arr,i/100);mx=Math.max(mx,v);mn=Math.min(mn,v)}
    if(k!=='T')mn=0;else mn=Math.min(mn,250);
    const sy=v=>y0+ph-12-(ph-34)*(v-mn)/(mx-mn||1);
    let d='';for(let i=0;i<=120;i++){const x=i/120;d+=`${i?'L':'M'}${sx(x).toFixed(1)} ${sy(at(arr,x)).toFixed(1)}`}
    const disp=v=>k==='T'?Math.round(v-273):Math.round(v);
    s+=`<text class="lbl2" x="${L+2}" y="${y0+13}">${n}</text><path d="${d}" style="fill:none;stroke:var(${c});stroke-width:2.6;stroke-linejoin:round"/>`;
    const vm=at(arr,X);s+=`<circle cx="${sx(X)}" cy="${sy(vm)}" r="5" style="fill:var(${c});stroke:var(--bg);stroke-width:2"/>`;
    const tx=Math.min(R-4,Math.max(L+40,sx(X)));s+=`<text class="lbl" x="${tx}" y="${Math.max(y0+28,sy(vm)-9)}" text-anchor="${sx(X)>W*.7?'end':'middle'}">${U.fmtN(disp(vm))}</text>`;
   });
   s+=`<line x1="${sx(X)}" y1="6" x2="${sx(X)}" y2="${H-6}" style="stroke:var(--ink);stroke-width:1.5;stroke-dasharray:4 4"/>`;
   gr.innerHTML=s;
  }
  function trend(z){const a=Math.max(z[0],.001),b=Math.min(z[1],.999);
   const f=(k,th)=>{const va=at(K[k],a),vb=at(K[k],b),d=(vb-va)/va;return Math.abs(d)<th?'≈ constant':d>0?'↑':'↓'};
   if(z[2]==='Combustion chamber')return`pressure ≈ constant (drops slightly), temperature ↑↑, velocity first ↓ then ↑`;
   return`pressure ${f('p',.02)}, temperature ${f('T',.005)}, velocity ${f('v',.05)}`}
  function upd(){
   const mk=eng.querySelector('#g-mk');if(mk)mk.setAttribute('transform',`translate(${xs(X)} 0)`);
   const z=zone(X),p=at(K.p,X),T=at(K.T,X),v=at(K.v,X);
   kv.innerHTML=`<div><small>Pressure</small><b>${U.fmtN(p)}<i>kPa</i></b></div><div><small>Temperature</small><b>${U.fmtN(T-273)}<i>°C</i></b></div><div><small>Velocity</small><b>${U.fmtN(v)}<i>m/s</i></b></div>`;
   say.innerHTML=`<b>${z[2]}</b>. Through this section: ${trend(z)}.`;
   drawGraph();
   const eta=1-PR**-.2857;root.querySelector('#g-eta').style.width=(eta*100)+'%';root.querySelector('#g-etv').textContent=Math.round(eta*100)+'%';
  }
  const c1=root.querySelector('#g-c1'),c2=root.querySelector('#g-c2');
  const pos=U.slider(c1,{label:'Position along the engine (drag)',min:0,max:1000,val:300,fmt:v=>zone(v/1000)[2],on:v=>{X=v/1000;upd()}});
  const prS=U.slider(c2,{label:'Pressure ratio',min:5,max:40,step:.5,val:25,fmt:v=>U.fmtN(v,1)+' : 1',on:v=>{PR=v;keys();upd()}});
  U.slider(c2,{label:'Turbine inlet temperature (TIT)',min:900,max:1450,step:10,val:1200,fmt:v=>v+' °C',on:v=>{TIT=v+273;keys();upd()}});
  keys();drawEng();
  U.observe(gr,upd);

  const dsv=root.querySelector('#g-d'),dkv=root.querySelector('#g-dkv'),dc=root.querySelector('#g-dc');
  let DM='conv',V1=120;const dots=Array.from({length:22},()=>({x:Math.random(),y:Math.random()*2-1}));
  const hA=x=>{const a=DM==='conv'?44:28,b=DM==='conv'?28:44;return a+(b-a)*sm(x)};
  function dDraw(){
   let top='',bot='';for(let i=0;i<=40;i++){const x=i/40,X1=40+280*x;top+=`${i?'L':'M'}${X1} ${60-hA(x)}`;bot+=`${i?'L':'M'}${X1} ${60+hA(x)}`}
   dsv.innerHTML=`<path d="${top}" style="fill:none;stroke:var(--ink);stroke-width:2.5"/><path d="${bot}" style="fill:none;stroke:var(--ink);stroke-width:2.5"/><g id="g-dd"></g><text class="lbl2" x="40" y="116">inlet</text><text class="lbl2" x="320" y="116" text-anchor="end">outlet</text>`;
   const r=DM==='conv'?44/28:28/44,V2=V1*r,p1=101.3,p2=p1+.5*1.2*(V1*V1-V2*V2)/1000,T1=15,T2=T1+(V1*V1-V2*V2)/2010;
   dkv.innerHTML=`<div><small>Velocity</small><b>${U.arrow(V1,V2,.5)} ${Math.round(V2)}<i>m/s</i></b><small>from ${Math.round(V1)}</small></div><div><small>Static pressure</small><b>${U.arrow(p1,p2,.05)} ${U.fmtN(p2,1)}<i>kPa</i></b><small>from ${U.fmtN(p1,1)}</small></div><div><small>Static temperature</small><b>${U.arrow(T1,T2,.05)} ${U.fmtN(T2,1)}<i>°C</i></b><small>from ${T1}.0</small></div>`;
  }
  const dSeg=U.seg(dc,{opts:[['conv','Convergent'],['div','Divergent']],val:DM,on:v=>{DM=v;dDraw()}});
  const vS=U.slider(dc,{label:'Inlet velocity',min:50,max:190,val:V1,fmt:v=>v+' m/s',on:v=>{V1=v;dDraw()}});
  dDraw();
  U.loop(dt=>{const g=dsv.querySelector('#g-dd');if(!g)return;let s='';const A1=DM==='conv'?44:28;
   dots.forEach(d=>{const v=V1*A1/hA(d.x);d.x+=dt*v/600;if(d.x>1){d.x-=1;d.y=Math.random()*2-1}
    s+=`<circle cx="${(40+280*d.x).toFixed(1)}" cy="${(60+d.y*(hA(d.x)-6)).toFixed(1)}" r="3.2" style="fill:var(--cold)"/>`});g.innerHTML=s});

  return{
   pos(x){pos.to(x*1000,1200)},
   sweep(){pos.set(0);U.later(()=>pos.to(1000,5000),300)},
   pr(a,b){prS.set(a);U.later(()=>prS.to(b,2600),400)},
   duct(m){dSeg.set(m);vS.to(DM==='conv'?110:170,900);U.later(()=>dsv.scrollIntoView({behavior:'smooth',block:'center'}),350)}
  };
 }
});
}
