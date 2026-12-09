/* 021-10 · Float carburettor, carburettor icing and carb heat; fuel system items. Indicative model. */
{
const U=ATPL.U;
const PARTS={float:'<b>Float chamber with needle valve:</b> keeps a constant fuel level. The fuel strainer is upstream of the needle valve.',
 venturi:'<b>Venturi:</b> the air speeds up in the throat and its pressure drops. The difference between this low pressure and the pressure in the float chamber (air inlet pressure) pushes fuel out of the discharge nozzle.',
 throttle:'<b>Throttle valve (butterfly):</b> controls the amount of mixture. Together with the venturi it is where ice is most likely to form.',
 diffuser:'<b>Diffuser (compensating jet):</b> as airflow increases the mixture tends to get richer, so it adds extra <b>air</b> to keep the mixture constant at low and high power.',
 accel:'<b>Accelerator pump:</b> squirts extra fuel when the throttle is opened quickly, so the engine does not hesitate (the air speeds up faster than the fuel).',
 mixture:'<b>Mixture control:</b> varies the fuel supply to the main discharge nozzle. Barometric (altitude) correction keeps the correct fuel/air mass ratio as altitude increases.'};
ATPL.add({id:'p-carburatore',subj:'021',sub:'021-10',n:4,
 title:'Carburettor, icing and carb heat',
 short:'Venturi principle, diffuser, accelerator pump, primer, carb ice conditions, indications with fixed and constant speed props, carb heat effects, fuel injection, vapour lock',
 weight:'~19%',
 expl:'In a float carburettor the air speeds up through a <b>venturi</b>; its pressure drops and the higher pressure on the fuel pushes it out of the discharge nozzle into the airflow. Two things make it very cold inside: the <b>fuel evaporating</b> and the <b>air expanding</b>. The temperature can drop by 20–30 °C, so with humid air ice forms on the venturi and throttle valve even on a warm day (up to about +27 °C or more). <b>Carb heat</b> sends warm air in: it melts the ice, but warm air is <b>less dense</b>, so the mixture gets <b>richer</b> and power drops.',
 traps:[
  {q:'Carb ice is caused by fuel vaporisation and air expansion in the carburettor, not by freezing outside air.',
   a:'It can form at OAT well above +10 °C (up to about +27 °C, even more) if the air is humid. <span class="no">Trap:</span> “only below 0 °C”, “only below +10 °C”, “generally below −10 °C”.',
   show:s=>s.ice(18,80)},
  {q:'First sign of carb ice: fixed pitch propeller → RPM decreases; constant speed propeller → manifold pressure decreases.',
   a:'With a constant speed prop the governor keeps RPM constant, so the loss shows on the MAP gauge. Rough running follows. <span class="no">Trap:</span> “RPM decrease” for a constant speed prop, “MAP increase”.',
   show:s=>s.ice(15,85,'cs')},
  {q:'Carb heat: air density ↓ → mixture RICHER, power ↓. Fixed pitch: RPM drops; constant speed: MAP drops, RPM stays constant.',
   a:'<span class="no">Trap:</span> “the mixture becomes leaner”, “RPM increases”. It is not used for take-off and climb: loss of power and increased risk of detonation.',
   show:s=>s.heat()},
  {q:'If MAP (or RPM) rises shortly after carb heat is turned on, ice was forming.',
   a:'First a further drop and rough running (melting ice goes through the engine), then the gain as the ice clears. Apply full carb heat and leave it on until the ice has gone.',
   show:s=>s.melt()},
  {q:'Fuel injection engines are less prone to induction icing, but impact ice can still block the intake.',
   a:'Ice accretion affects both injected and carburetted engines. Injection systems protect the intake with an alternate (hot) air source.',
   show:null},
  {q:'Accelerator pump = extra fuel during rapid throttle advance. Diffuser (compensating jet) = extra AIR to keep the mixture constant as power increases.',
   a:'<span class="no">Trap:</span> swapping the two. The primer supplies extra fuel for starting; the safest priming is into the cylinder intake ports. Excessive priming: fire risk, flooding, fouled plugs.',
   show:s=>s.part('accel')},
  {q:'Venturi: higher air velocity → lower pressure in the throat, creating the suction that draws fuel through the main jet.',
   a:'<span class="no">Trap:</span> “increase in air velocity causing an increase in pressure”.',
   show:s=>s.part('venturi')},
  {q:'Vapour lock: a fuel vapour bubble blocks the fuel line and interrupts the fuel flow.',
   a:'Hot fuel vaporises before reaching the engine (low fuel pressure light). Auxiliary (boost) pumps are used for take-off, landing, emergencies, suspected vapour lock and engine pump failure. A fuel injection system always needs an engine-driven fuel pump. Check fuel for water before the first flight of the day (overnight condensation).',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pk-f" viewBox="0 0 360 200" role="img" aria-label="Carburettor; tap a part"></svg></div>
  <p class="legend">Tap a part of the carburettor.</p>
  <div class="kv" id="pk-k"></div><p class="say" id="pk-say"></p><div class="ctls" id="pk-c"></div>`;
  const f=root.querySelector('#pk-f'),k=root.querySelector('#pk-k'),say=root.querySelector('#pk-say');
  let oat=15,rh=80,pwr='cruise',prop='fp',heat=false,ice=0,melting=0,ph=0,msg='';
  const drop=()=>pwr==='descent'?30:pwr==='cruise'?22:12;
  const carbT=()=>(heat?oat+45:oat)-drop();
  const rate=()=>{const t=carbT();return t<4&&t>-15&&rh>45?(rh-45)/55*(t<-8?.4:1)*.06:0};
  function draw(){let s='';const fl=pwr==='full'?1:pwr==='cruise'?.6:.3;
   s+=`<path d="M150 10 L150 70 Q170 95 150 120 L150 190 M230 10 L230 70 Q210 95 230 120 L230 190" style="fill:none;stroke:var(--ink);stroke-width:3"/>`;
   s+=`<g data-p="venturi"><rect x="168" y="70" width="44" height="50" fill="transparent"/><text class="lbl2" x="240" y="98">venturi</text></g>`;
   s+=`<g data-p="throttle"><line x1="${190-24*Math.cos(fl*1.2)}" y1="${150-24*Math.sin(fl*1.2)*.0+ -12*(1-fl)}" x2="${190+24*Math.cos(fl*1.2)}" y2="${150+12*(1-fl)}" style="stroke:var(--ink);stroke-width:4"/><rect x="152" y="134" width="76" height="32" fill="transparent"/><text class="lbl2" x="240" y="156">throttle valve</text></g>`;
   s+=`<g data-p="float"><rect x="40" y="80" width="80" height="70" rx="6" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><rect x="42" y="110" width="76" height="38" style="fill:var(--ip);opacity:.35"/><rect x="62" y="100" width="36" height="14" rx="6" style="fill:var(--mute)"/><text class="lbl2" x="80" y="166" text-anchor="middle">float chamber</text></g>`;
   s+=`<path d="M118 135 H175 V96" style="fill:none;stroke:var(--ip);stroke-width:3"/>`;
   s+=`<g data-p="diffuser"><circle cx="128" cy="124" r="7" style="fill:var(--bg);stroke:var(--ink)"/><text class="lbl2" x="20" y="190">diffuser · accelerator pump · mixture: tap below</text></g>`;
   if(ice>.02){const w=10*ice;s+=`<path d="M152 70 Q168 95 152 120 L${152+w} 120 Q${168+w} 95 ${152+w} 70Z" fill="#cfe8ff" stroke="#8fc4f0"/><path d="M228 70 Q212 95 228 120 L${228-w} 120 Q${212-w} 95 ${228-w} 70Z" fill="#cfe8ff" stroke="#8fc4f0"/><circle cx="190" cy="${150-12*(1-fl)}" r="${4+8*ice}" fill="#cfe8ff" stroke="#8fc4f0"/>`}
   for(let i=0;i<8;i++){const y=(ph*120*(0.5+fl)+i*25)%190;const nx=190+(i%3-1)*(y>70&&y<120?8:18);s+=`<circle cx="${nx}" cy="${y}" r="2.4" style="fill:${heat?'var(--hot)':'var(--cold)'}"/>`}
   s+=`<text class="lbl" x="12" y="20">${heat?'CARB HEAT ON':'carb heat off'}</text>`;
   f.innerHTML=s;f.querySelectorAll('[data-p]').forEach(g=>g.onclick=()=>{msg=PARTS[g.dataset.p]})}
  function ind(){const rough=melting>0;const rpmFP=2400*(1-.3*ice)-(heat?110:0)-(rough?60*Math.sin(ph*20):0),map=24*(1-.35*ice)-(heat?1.2:0)-(rough?.4*Math.abs(Math.sin(ph*17)):0);
   k.innerHTML=`<div><small>Temp. in carburettor</small><b class="${carbT()<4?'dn':''}">${Math.round(carbT())}<i>°C</i></b></div><div><small>${prop==='fp'?'RPM (fixed pitch)':'MAP (constant speed)'}</small><b>${prop==='fp'?Math.round(rpmFP/10)*10:U.fmtN(map,1)}<i>${prop==='fp'?'':'inHg'}</i></b></div><div><small>${prop==='fp'?'MAP':'RPM'}</small><b>${prop==='fp'?'—':'2400'}</b></div><div><small>Ice</small><b class="${ice>.15?'dn':''}">${ice<.02?'none':Math.round(ice*100)+'<i>%</i>'}</b></div><div><small>Mixture</small><b style="font-size:18px">${heat?'richer':'normal'}</b></div><div><small>Engine</small><b style="font-size:18px" class="${rough||ice>.4?'dn':''}">${rough?'rough (melting)':ice>.4?'rough':'smooth'}</b></div>`;
   say.innerHTML=msg||(rate()>0?`<span class="no">Icing conditions:</span> OAT ${oat} °C, humidity ${rh}%: inside the carburettor it is ${Math.round(carbT())} °C. Ice is building up${prop==='fp'?': RPM falling.':': MAP falling, RPM held by the governor.'}`:heat?'Carb heat on: warm, less dense air → richer mixture, less power.':'No ice forming at these conditions.')}
  const c=root.querySelector('#pk-c');
  const sO=U.slider(c,{label:'Outside air temperature',min:-15,max:35,val:oat,fmt:v=>v+' °C',on:v=>{oat=v;msg=''}});
  const sH=U.slider(c,{label:'Relative humidity',min:10,max:100,step:5,val:rh,fmt:v=>v+'%',on:v=>{rh=v;msg=''}});
  const sP=U.seg(c,{label:'Power',opts:[['full','Full (take-off)'],['cruise','Cruise (part throttle)'],['descent','Descent (low power)']],val:pwr,on:v=>{pwr=v;msg=''}});
  const sPr=U.seg(c,{label:'Propeller',opts:[['fp','Fixed pitch'],['cs','Constant speed']],val:prop,on:v=>{prop=v;msg=''}});
  const sCh=U.seg(c,{label:'Carb heat',opts:[['0','Off'],['1','On']],val:'0',on:v=>{const was=heat;heat=v==='1';msg='';if(heat&&!was&&ice>.05)melting=2.5}});
  const pb=document.createElement('div');pb.className='seg';pb.innerHTML=['diffuser','accel','mixture'].map(p=>`<button type="button" class="btn" data-p="${p}">${p==='accel'?'Accelerator pump':p==='diffuser'?'Diffuser':'Mixture control'}</button>`).join('');c.appendChild(pb);
  pb.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{msg=PARTS[b.dataset.p]}));
  U.loop(dt=>{ph+=dt;if(heat){ice=Math.max(0,ice-dt*.12);melting=Math.max(0,melting-dt)}else ice=Math.min(1,ice+rate()*dt);draw();ind()});
  return{
   ice(o,h,p){msg='';sCh.set('0');ice=0;sPr.set(p||'fp');sP.set('cruise');sO.to(o,800);sH.to(h,800)},
   heat(){msg='';ice=0;sO.set(25);sH.set(20);sP.set('cruise');sCh.set('0');U.later(()=>sCh.set('1'),1500)},
   melt(){msg='';sCh.set('0');sO.set(12);sH.set(90);sP.set('cruise');ice=.45;U.later(()=>sCh.set('1'),1500)},
   part(p){msg=PARTS[p]}
  };
 }
});
}
