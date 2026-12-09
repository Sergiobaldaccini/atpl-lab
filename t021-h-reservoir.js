/* 021-03-02 · Reservoir, standpipe, pressurisation vs cavitation, filters, indications and warnings,
   external vs internal leak signatures. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'h-reservoir',subj:'021',sub:'021-03-02',n:4,
 title:'Reservoir, standpipe, leaks and cockpit indications',
 short:'Pressurised reservoir against pump cavitation, standpipe reserve for the emergency pump, level at power-up, filters, pressure/quantity/temperature, external vs internal leak',
 weight:'~14%',
 expl:'The <b>reservoir</b> stores the fluid and gives room for expansion. At altitude the outside pressure is low, so the tank is <b>pressurised</b> (bleed air or system pressure via a “bootstrap” piston): this pushes fluid into the pump inlet and stops <b>cavitation</b> (vapour bubbles and foaming at the inlet). The normal pump draws through a <b>standpipe</b> that sticks up inside the tank; the <b>emergency pump</b> draws from the very bottom. If a leak empties the tank down to the top of the standpipe, the normal pump runs dry but a <b>reserve</b> is still there for the emergency pump. In the cockpit you watch <b>pressure, quantity and temperature</b>; warnings are <b>low pressure</b>, <b>low quantity</b> and <b>pump overheat</b>.',
 traps:[
  {q:'The reservoir is pressurised to prevent pump cavitation (and foaming) at altitude.',
   a:'<span class="no">Trap:</span> “to increase system output pressure”, “to keep pressure if the pump fails”, “vapour locking”. Climb with pressurisation off and watch the pump inlet.',
   show:s=>s.alt()},
  {q:'Standpipe: the normal (engine) pump takes fluid from the top of the standpipe, the emergency pump from the bottom: a leak cannot drain the emergency reserve.',
   a:'It does not filter air bubbles and does not feed only the emergency system in normal operation.',
   show:s=>s.leak('ext')},
  {q:'When the system is powered up the reservoir level drops slightly.',
   a:'Fluid moves out to fill the accumulators and the pressure side of actuators. When pressure is released, it comes back.',
   show:s=>s.powerUp()},
  {q:'External leak: quantity keeps going down; then pressure falls. Internal leak (worn valve or actuator seals): quantity stays, temperature rises, pressure low or irregular.',
   a:'Fluid squeezed through a small internal gap turns its energy into heat. Quantity going down → leak; don’t refill in flight, isolate the system per checklist.',
   show:s=>s.leak('int')},
  {q:'Low pressure warning: the first sign that the pump output pressure is insufficient (pump failure, engine out, fluid loss).',
   a:'Usual alerts: master caution + amber light for the affected system + loss of its pressure reading. There is no “high pressure” warning light; the relief valve handles that.',
   show:s=>s.pumpFail()},
  {q:'Filters are fitted in both the pressure and return lines. A pop-out (differential pressure) indicator warns that the filter is clogging and close to bypass.',
   a:'Once the bypass opens, unfiltered fluid flows. Overheat sensors are usually at the pumps (case drain line).',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="rs-f" viewBox="0 0 360 230" role="img" aria-label="Reservoir with standpipe and pumps"></svg></div>
  <div class="panel" id="rs-p"></div><p class="say" id="rs-say"></p><div class="ctls" id="rs-c"></div>`;
  const f=root.querySelector('#rs-f'),pn=root.querySelector('#rs-p'),say=root.querySelector('#rs-say');
  const gP=U.gauge(pn,{label:'Pressure psi',min:0,max:4000,fmt:v=>Math.round(v/10)*10});
  const gQ=U.gauge(pn,{label:'Quantity %',min:0,max:100});
  const gT=U.gauge(pn,{label:'Temp °C',min:0,max:120,red:95});
  let alt=0,press=true,on=false,leak='none',pump=true,Q=90,T=45,P=0,inP=0,cav=false,emer=false,ang=0;
  const SP=30;// standpipe top level (%)
  function step(dt){
   const amb=14.7*Math.pow(1-alt*6.8756e-6,5.2559);// psi
   inP=(press?amb+45:amb)+Q/100*1.5;// pump inlet absolute psi (indicative)
   cav=on&&pump&&inP<6.5;
   const tgtSys=on?12:0;// % of fluid out in accumulators/lines
   if(!step.out)step.out=0;step.out+=(tgtSys-step.out)*Math.min(1,dt*1.2);
   if(leak==='ext'&&step.normal&&P>500)Q-=dt*3.2;
   Q=Math.max(0,Math.min(100,Q));
   const lvl=Q-step.out;
   const feed=lvl>SP;
   const normal=on&&pump&&feed;
   let tgtP=normal?(cav?1400+Math.random()*900:3000):emer&&lvl>2?3000:0;
   if(leak==='int'&&tgtP>0)tgtP=Math.min(tgtP,2350+Math.random()*350);
   P+=(tgtP-P)*Math.min(1,dt*3);
   const tgtT=on?(leak==='int'?105:cav?75:50):30;T+=(tgtT-T)*dt*.18;
   step.lvl=lvl;step.normal=normal;step.feed=feed}
  function draw(){
   const lvl=step.lvl??Q;let s='';
   const tx=40,ty=30,tw=130,th=150;
   s+=`<rect x="${tx}" y="${ty}" width="${tw}" height="${th}" rx="8" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="${tx}" y="${ty-8}">reservoir${press?' (pressurised)':''}</text>`;
   const ly=ty+th-th*lvl/100;s+=`<rect x="${tx+2}" y="${ly}" width="${tw-4}" height="${ty+th-ly-2}" style="fill:var(--hot);opacity:.4"/>`;
   if(cav)for(let i=0;i<8;i++){s+=`<circle cx="${tx+20+((i*37+ang)%90)}" cy="${ty+th-10-((i*23+ang*1.3)%40)}" r="2.5" style="fill:#fff;opacity:.8"/>`}
   if(press)s+=`<text class="lbl2" x="${tx+tw/2}" y="${ty+16}" text-anchor="middle">↓ air/bootstrap pressure ↓</text>`;
   // standpipe
   const spy=ty+th-th*SP/100;s+=`<rect x="${tx+80}" y="${spy}" width="10" height="${ty+th-spy}" style="fill:none;stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="${tx+tw+6}" y="${spy+4}">standpipe top</text><line x1="${tx+tw}" x2="${tx+tw+4}" y1="${spy}" y2="${spy}" style="stroke:var(--ink)"/>`;
   // lines to pumps
   const nOK=step.normal,eOK=emer&&lvl>2;
   s+=`<path d="M${tx+85} ${ty+th} V210 H230" style="fill:none;stroke:${nOK?'var(--hot)':'var(--mute)'};stroke-width:4"/><path d="M${tx+20} ${ty+th} V196 H230" style="fill:none;stroke:${eOK?'var(--hot)':'var(--mute)'};stroke-width:4"/>`;
   s+=`<circle cx="245" cy="210" r="14" style="fill:${nOK?(cav?'var(--bad)':'var(--good)'):'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="265" y="214">engine pump${cav?' CAVITATING':''}</text>`;
   s+=`<circle cx="245" cy="180" r="12" style="fill:${eOK?'var(--good)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="262" y="184">emergency pump</text>`;
   s+=`<text class="lbl2" x="200" y="60">altitude ${U.fmtN(alt)} ft</text><text class="lbl2" x="200" y="76">pump inlet ≈ ${U.fmtN(inP,1)} psia</text>`;
   if(leak==='ext')s+=`<text class="lbl2" x="200" y="100" style="fill:var(--bad)">external leak</text><circle cx="${340}" cy="${110+((ang*2)%40)}" r="3" style="fill:var(--hot)"/>`;
   if(leak==='int')s+=`<text class="lbl2" x="200" y="100" style="fill:var(--bad)">internal leak (seal)</text>`;
   f.innerHTML=s;
   gP.set(P);gQ.set(Q);gT.set(T);
   const lowP=on&&P<1500,lowQ=Q<35,hot=T>95;
   say.innerHTML=(lowP||lowQ||hot?`<span class="no">${['MASTER CAUTION',lowP&&'HYD LO PRESS',lowQ&&'HYD LO QTY',hot&&'PUMP OVHT'].filter(Boolean).join(' · ')}</span><br>`:'')+
    (cav?'Pump inlet pressure too low: vapour bubbles form at the inlet (<b>cavitation</b>), output pressure erratic. Pressurise the reservoir!'
    :!on?'System off. Note the reservoir level, then power it up.'
    :leak==='ext'&&!step.feed?`Level is down to the top of the standpipe: the engine pump runs dry, but <b>${Math.round(SP)}%</b> is kept for the emergency pump.${emer?'':' Start the emergency pump.'}`
    :leak==='ext'?'External leak: <b>quantity falling</b>, pressure still normal for now.'
    :leak==='int'?'Internal leak: quantity steady, <b>temperature rising</b>, pressure low and irregular.'
    :!pump?'Pump lost: <b>low pressure</b> warning first; quantity and temperature normal.'
    :'Normal: 3000 psi. When you powered up, the level dropped a little as fluid went into accumulators and lines.')}
  const c=root.querySelector('#rs-c');
  const sOn=U.seg(c,{label:'System',opts:[['0','Off'],['1','Powered']],val:'0',on:v=>{on=v==='1'}});
  const sA=U.slider(c,{label:'Altitude',min:0,max:41000,step:1000,val:alt,fmt:v=>U.fmtN(v)+' ft',on:v=>{alt=v}});
  const sPr=U.seg(c,{label:'Reservoir pressurisation',opts:[['1','On'],['0','Off']],val:'1',on:v=>{press=v==='1'}});
  const sL=U.seg(c,{label:'Leak',opts:[['none','None'],['ext','External'],['int','Internal']],val:'none',on:v=>{leak=v}});
  const sPu=U.seg(c,{label:'Engine pump',opts:[['1','Working'],['0','Failed']],val:'1',on:v=>{pump=v==='1'}});
  const sE=U.seg(c,{label:'Emergency pump',opts:[['0','Off'],['1','On']],val:'0',on:v=>{emer=v==='1'}});
  U.loop(dt=>{step(dt);ang=(ang+dt*40)%360;draw()});
  const base=()=>{sL.set('none');sPu.set('1');sE.set('0');sPr.set('1');sA.set(0);Q=90;T=45;sOn.set('1')};
  return{
   alt(){base();U.later(()=>sPr.set('0'),600);U.later(()=>sA.to(39000,3000),1200);U.later(()=>sPr.set('1'),6500)},
   leak(t){base();U.later(()=>sL.set(t),800);if(t==='ext')U.later(()=>sE.set('1'),20000)},
   powerUp(){base();sOn.set('0');P=0;U.later(()=>sOn.set('1'),1800)},
   pumpFail(){base();U.later(()=>sPu.set('0'),1000)}
  };
 }
});
}
