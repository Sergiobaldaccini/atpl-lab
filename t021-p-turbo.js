/* 021-10 · Turbocharging/supercharging, MAP, power vs altitude, density altitude. Indicative values. */
{
const U=ATPL.U;
const amb=h=>29.92*Math.pow(1-h/145442,5.2559);
ATPL.add({id:'p-turbo',subj:'021',sub:'021-10',n:6,
 title:'Turbocharger, MAP and altitude',
 short:'Waste gate, critical altitude, altitude- vs ground-boosted, overboost, manifold pressure, power vs altitude, humidity, density altitude',
 weight:'~12%',
 expl:'A normally aspirated engine loses power as it climbs because the air gets <b>less dense</b>. A <b>turbocharger</b> uses the exhaust gas to spin a <b>turbine</b>, which drives a <b>centrifugal compressor</b> on the same shaft that pushes more air into the cylinders. The <b>waste gate</b>, in the exhaust, lets part of the gas bypass the turbine: the more it <b>closes</b>, the faster the turbo spins and the higher the boost. As you climb it closes progressively; when it is <b>fully closed</b> you are at the <b>critical altitude</b>, and above that power falls again. Boost is read on the <b>manifold pressure (MAP)</b> gauge: absolute pressure in the intake behind the throttle.',
 traps:[
  {q:'Turbocharger: exhaust-driven radial turbine + centrifugal compressor on a common shaft. It compresses air only.',
   a:'Air enters the compressor at the eye of the impeller and leaves at the periphery. A supercharger instead is driven mechanically by the engine. <span class="no">Trap:</span> “driven via a reduction gear”, “axial compressor”, “separate shafts”.',
   show:s=>s.alt(0,8000)},
  {q:'Waste gate is in the EXHAUST (turbine side). Fully CLOSED = maximum turbo RPM and boost.',
   a:'It closes progressively as altitude increases; fully closed = critical altitude. <span class="no">Trap:</span> “in the compressor”, “fully open = full speed”, “diverts exhaust gas to the compressor”.',
   show:s=>s.alt(0,20000)},
  {q:'Altitude-boosted turbo: compensates for the loss of MAP with altitude (sea-level MAP up to critical altitude). It gives no extra take-off power.',
   a:'A ground-boosted turbo gives more than sea-level MAP, so more power for take-off and at altitude (it is not switched off after take-off). At sea level a ground-regulated supercharger gives more power than an altitude-regulated one.',
   show:s=>s.type('gb')},
  {q:'Main purpose of a turbocharger: maintain power as altitude increases (power less affected by altitude), by increasing the mass of air into the cylinders.',
   a:'<span class="no">Trap:</span> “increase power with altitude above the sea-level value” (altitude-boosted), “no danger of detonation”, “better propulsive efficiency”.',
   show:s=>s.type('ab')},
  {q:'Waste gate seized in the cruise position + descent at full throttle: MAP may exceed the maximum (overboost).',
   a:'The gate cannot open as the air gets denser, so boost keeps rising.',
   show:s=>s.seize()},
  {q:'Manifold pressure = absolute pressure in the intake behind the throttle. Engine stopped: it reads ambient (about 29.9 inHg at sea level).',
   a:'If it always shows ambient while running, the gauge line probably leaks. Fixed-pitch engines are monitored with RPM; constant speed props with MAP and RPM. Normally aspirated at a fixed throttle: MAP decreases as you climb.',
   show:s=>s.type('na')},
  {q:'Normally aspirated: power falls with altitude (density). At constant MAP and RPM, power increases slightly with altitude.',
   a:'Colder air behind the throttle is denser for the same MAP, and exhaust back pressure is lower. High humidity reduces power (humid air is less dense); piston engines suffer from it more than turbines. Best power: cold, dry air at high pressure.',
   show:s=>s.type('na')},
  {q:'Density altitude = pressure altitude + 120 ft per °C of ISA deviation.',
   a:'Example: PA 4500 ft, OAT +16 °C: ISA there is +6 °C, deviation +10 → 4500 + 1200 = <b>5700 ft</b>. With −16 °C: deviation −22 → 4500 − 2640 = <b>1860 ft</b>.',
   show:s=>s.da(4500,16)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tu-f" viewBox="0 0 360 170" role="img" aria-label="Turbocharger"></svg></div>
  <div class="panel" id="tu-p"></div><p class="say" id="tu-say"></p><div class="ctls" id="tu-c"></div>
  <div class="card"><h3>Density altitude</h3><div class="kv" id="tu-dk"></div><div class="ctls" id="tu-dc"></div></div>`;
  const f=root.querySelector('#tu-f'),P=root.querySelector('#tu-p'),say=root.querySelector('#tu-say');
  const gM=U.gauge(P,{label:'MAP inHg',min:10,max:45,red:40,fmt:v=>v.toFixed(1)}),gW=U.gauge(P,{label:'Waste gate % open',min:0,max:100}),gPw=U.gauge(P,{label:'Power %',min:0,max:130});
  let T='ab',h=0,seized=false,segPos=0,ph=0;
  const CRIT={ab:16000,gb:12000},TGT={ab:29.5,gb:38};
  function state(){const a=amb(h);if(T==='na'){const map=a-1;return{map,wg:null,pw:100*map/28.9,turbo:0}}
   let map,wg;if(seized){const ratio=TGT[T]/amb(segPos);map=a*ratio;wg=Math.max(0,100*(1-segPos/CRIT[T]))}else if(h<=CRIT[T]){map=TGT[T];wg=100*(1-h/CRIT[T])}else{map=TGT[T]*a/amb(CRIT[T]);wg=0}
   return{map,wg,pw:100*map/28.9,turbo:100-wg}}
  function draw(){const s0=state();let s='';
   s+=`<rect x="20" y="60" width="90" height="60" rx="8" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl" x="65" y="95" text-anchor="middle">engine</text>`;
   if(T!=='na'){s+=`<path d="M110 105 H200" style="stroke:var(--hot);stroke-width:5"/><text class="lbl2" x="150" y="125" text-anchor="middle">exhaust</text>`;
    s+=`<g transform="rotate(${ph} 220 105)"><circle cx="220" cy="105" r="20" style="fill:var(--bg);stroke:var(--hot);stroke-width:3"/><line x1="200" y1="105" x2="240" y2="105" style="stroke:var(--hot);stroke-width:3"/><line x1="220" y1="85" x2="220" y2="125" style="stroke:var(--hot);stroke-width:3"/></g><text class="lbl2" x="250" y="132">turbine</text>`;
    s+=`<g transform="rotate(${-ph} 220 45)"><circle cx="220" cy="45" r="20" style="fill:var(--bg);stroke:var(--cold);stroke-width:3"/><line x1="200" y1="45" x2="240" y2="45" style="stroke:var(--cold);stroke-width:3"/><line x1="220" y1="25" x2="220" y2="65" style="stroke:var(--cold);stroke-width:3"/></g><line x1="220" y1="65" x2="220" y2="85" style="stroke:var(--ink);stroke-width:4"/><text class="lbl2" x="250" y="18">compressor</text>`;
    s+=`<path d="M340 45 H240 M200 45 H110" style="stroke:var(--cold);stroke-width:5"/><text class="lbl2" x="340" y="38" text-anchor="end">air in</text><text class="lbl2" x="150" y="38" text-anchor="middle">boosted air → intake</text>`;
    const o=(s0.wg||0)/100;s+=`<path d="M180 105 V150 H300 V105" style="fill:none;stroke:var(--hot);stroke-width:${1+4*o};opacity:${.25+.75*o}"/><rect x="230" y="141" width="24" height="18" style="fill:${seized?'var(--bad)':'var(--bg)'};stroke:var(--ink)"/><line x1="232" y1="150" x2="${252}" y2="${150-10*o}" style="stroke:var(--ink);stroke-width:3"/><text class="lbl2" x="176" y="166" text-anchor="end">waste gate ${Math.round(s0.wg)}% open</text><path d="M240 105 H340" style="stroke:var(--hot);stroke-width:4"/>`}
   else s+=`<path d="M340 45 H110" style="stroke:var(--cold);stroke-width:5"/><text class="lbl2" x="200" y="38">air in (no boost)</text><path d="M110 105 H340" style="stroke:var(--hot);stroke-width:4"/>`;
   f.innerHTML=s;gM.set(s0.map);gW.set(s0.wg==null?0:s0.wg);gPw.set(s0.pw);
   const crit=CRIT[T];say.innerHTML=T==='na'?`Normally aspirated: MAP at full throttle ≈ ambient (${U.fmtN(amb(h),1)} inHg here) and falls as you climb.`:seized?(s0.map>40?'<span class="no">OVERBOOST:</span> waste gate seized nearly closed; descending into denser air, MAP rises past the limit. Reduce throttle.':'Waste gate seized: watch MAP as you descend.'):h<crit?`Waste gate closing as you climb (${Math.round(s0.wg)}% open). MAP held at ${U.fmtN(TGT[T],1)} inHg up to the critical altitude (${U.fmtN(crit)} ft).`:`Above the critical altitude (${U.fmtN(crit)} ft): waste gate fully closed, MAP and power now fall.`;
  }
  const c=root.querySelector('#tu-c');
  const sT=U.seg(c,{label:'Engine',opts:[['na','Normally aspirated'],['ab','Altitude-boosted turbo'],['gb','Ground-boosted turbo']],val:T,on:v=>{T=v;seized=false;sSz.set('0',false)}});
  const sH=U.slider(c,{label:'Altitude (full throttle)',min:0,max:25000,step:500,val:h,fmt:v=>U.fmtN(v)+' ft',on:v=>{h=v}});
  const sSz=U.seg(c,{label:'Waste gate',opts:[['0','Normal'],['1','Seized at current position']],val:'0',on:v=>{seized=v==='1';segPos=h}});
  U.loop(dt=>{const st=state();ph=(ph+dt*(30+6*(st.turbo||0)))%360;draw()});
  const dk=root.querySelector('#tu-dk'),dc=root.querySelector('#tu-dc');let pa=4500,oat=16;
  function da(){const isa=15-2*pa/1000,dev=oat-isa,d=pa+120*dev;dk.innerHTML=`<div><small>ISA at this PA</small><b>${U.fmtN(isa,0)}<i>°C</i></b></div><div><small>ISA deviation</small><b>${dev>0?'+':''}${U.fmtN(dev,0)}<i>°C</i></b></div><div><small>Density altitude</small><b>${U.fmtN(d)}<i>ft</i></b></div>`}
  const sPa=U.slider(dc,{label:'Pressure altitude',min:0,max:12000,step:100,val:pa,fmt:v=>U.fmtN(v)+' ft',on:v=>{pa=v;da()}});
  const sOat=U.slider(dc,{label:'OAT',min:-30,max:40,val:oat,fmt:v=>v+' °C',on:v=>{oat=v;da()}});da();
  return{
   alt(a,b){sT.set('ab');sH.set(a);U.later(()=>sH.to(b,3000),400)},
   type(t){sT.set(t);sH.set(0);U.later(()=>sH.to(22000,4000),400)},
   seize(){sT.set('ab');sH.set(16000);U.later(()=>{sSz.set('1');sH.to(2000,4000)},800)},
   da(p,o){sPa.set(p);sOat.set(o);U.later(()=>dk.scrollIntoView({behavior:'smooth',block:'center'}),300)}
  };
 }
});
}
