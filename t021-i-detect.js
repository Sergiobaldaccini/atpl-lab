/* 021-07-02 \u00b7 Ice detection: vibrating-rod (piezo/magnetostrictive, Rosemount type) resonant-frequency drop,
   pressure-operated (Smiths type) probe whose forward holes block, visual hot-rod; advisory vs primary systems. */
{
const U=ATPL.U;
ATPL.add({id:'i-detect',subj:'021',sub:'021-07-02',n:1,
 title:'Ice detectors: vibrating rod, pressure probe, visual rod',
 short:'Resonant frequency drops as ice adds mass; blocked probe holes drop the pressure; a rod you can see; advisory vs primary detection',
 weight:'~30%',
 expl:'An automatic ice detector needs something that changes when ice sticks to it. In the <b>vibrating-rod</b> type (e.g. Rosemount), a small rod in the airflow is kept vibrating at its <b>resonant frequency</b> by a piezo or magnetostrictive driver; ice adds mass, so the <b>frequency drops</b>. Past a threshold the ICE light comes on and a heater in the probe melts the ice, ready to detect again. In the <b>pressure-operated</b> type (e.g. Smiths), small holes facing the airflow feed ram pressure into the probe; ice <b>blocks the holes</b>, the pressure inside <b>drops</b> compared with the reference, a diaphragm switch triggers the warning and the heater. The simplest is a <b>visual rod</b> sticking out where the crew can see it (lit at night).',
 traps:[
  {q:'Automatic ice detectors work on a change in vibration (resonant) frequency or on a change in air pressure.',
   a:'<span class="no">Trap:</span> sound/noise detection, temperature, voltage, \u201ctactile\u201d. Switch between the two detector types and watch what is measured.',
   show:s=>s.type('vib')},
  {q:'Vibrating-rod (piezoelectric, Rosemount type): ice accretion lowers the rod\u2019s resonant frequency; this switches on an ICE warning light in the cockpit and heats the probe.',
   a:'The crew sees a light, not the ice on the probe. On an advisory system the crew then switches the ice protection on.',
   show:s=>s.type('vib')},
  {q:'Pressure-operated (Smiths type): ice blocks the forward-facing holes, so the pressure (ram/dynamic) inside the probe decreases; the differential pressure trips the warning.',
   a:'<span class="no">Trap:</span> \u201cincrease in static pressure\u201d, \u201cuses the pitot tubes or static ports of the aircraft\u201d.',
   show:s=>s.type('prs')},
  {q:'Visual (hot-rod) detector: a small rod/probe that the crew can see from the flight deck; ice building on it shows icing. It can be heated to clear it.',
   a:'It gives no cockpit light and does not switch anything on.',
   show:s=>s.type('rod')},
  {q:'Advisory system: the crew switches ice protection on from the flight manual criteria (low total temperature + visible moisture); the detector is only a back-up. Primary system: may be relied upon as the sole means of detection and can switch protection on automatically.',
   a:'<span class="no">Trap:</span> \u201cadvisory automatically activates the de-icing\u201d.',
   show:s=>s.adv()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="id-f" viewBox="0 0 360 200" role="img" aria-label="Ice detector"></svg></div>
  <div class="kv" id="id-k"></div><p class="say" id="id-say"></p><div class="ctls" id="id-c"></div>`;
  const f=root.querySelector('#id-f'),k=root.querySelector('#id-k'),say=root.querySelector('#id-say');
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  let typ='vib',rate=.5,ice=0,heatT=0,light=0,ph=0,sys='adv',prot=false;
  const F0=40000,TH=130;
  function step(dt){
   if(heatT>0){heatT-=dt;ice=Math.max(0,ice-dt*.6)}else ice=Math.min(1,ice+dt*rate*.12);
   const trig=typ==='vib'?ice*400>TH:typ==='prs'?ice>.45:false;
   if(trig&&heatT<=0){heatT=3;light=8;if(sys==='pri')prot=true}
   light=Math.max(0,light-dt)}
  function draw(){
   let s='';
   if(rate>0)for(let i=0;i<6;i++){const y=60+i*16,x=(ph*100+i*37)%150;s+=`<circle cx="${x}" cy="${y}" r="2" style="fill:var(--cold)"/>`}
   s+=`<rect x="160" y="170" width="190" height="14" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="255" y="196" text-anchor="middle">fuselage skin</text>`;
   if(typ==='vib'){
    const wob=Math.sin(ph*60)*1.5*(1-ice*.5);
    s+=`<rect x="${210+wob}" y="70" width="12" height="100" rx="5" style="fill:${heatT>0?'var(--hot)':'var(--mute)'}"/>`;
    if(ice>0)s+=`<rect x="${204+wob}" y="70" width="${8+ice*10}" height="70" rx="5" style="fill:#bfe6ff;stroke:var(--cold)"/>`;
    s+=`<text class="lbl2" x="232" y="80">vibrating rod</text><text class="lbl2" x="232" y="94">(piezo driver)</text>`;
   }else if(typ==='prs'){
    s+=`<rect x="190" y="90" width="80" height="26" rx="12" style="fill:${heatT>0?'var(--hot)':'var(--card)'};fill-opacity:${heatT>0?.4:1};stroke:var(--ink)"/><line x1="230" y1="116" x2="230" y2="170" style="stroke:var(--ink);stroke-width:4"/>`;
    for(let i=0;i<3;i++)s+=`<circle cx="194" cy="${97+i*6}" r="2" style="fill:${ice>.45?'var(--cold)':'var(--ink)'}"/>`;
    if(ice>0)s+=`<path d="M194 88 Q${184-ice*14} 103 194 118" style="fill:#bfe6ff;stroke:var(--cold)"/>`;
    s+=`<text class="lbl2" x="200" y="80">forward-facing holes</text><text class="lbl2" x="240" y="140">diaphragm switch</text>`;
   }else{
    s+=`<path d="M215 170 L222 100 L234 100 L240 170Z" style="fill:var(--mute)"/>`;
    if(ice>0)s+=`<path d="M222 100 L${216-ice*10} 140 L222 140Z" style="fill:#bfe6ff;stroke:var(--cold)"/>`;
    s+=`<circle cx="290" cy="40" r="10" style="fill:#ffe9a8;opacity:.7"/><text class="lbl2" x="250" y="66">floodlight / flight-deck view</text>`;
   }
   // cockpit light
   if(typ!=='rod')s+=`<rect x="20" y="10" width="80" height="26" rx="6" style="fill:${light>0?'#f2b630':'var(--card)'};stroke:var(--ink)"/><text class="lbl" x="60" y="28" text-anchor="middle" style="fill:${light>0?'#000':'var(--mute)'}">ICE</text>`;
   s+=`<rect x="20" y="150" width="120" height="22" rx="5" style="fill:${prot?'var(--good)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="80" y="165" text-anchor="middle" style="fill:${prot?'#fff':'var(--mute)'}">ice protection ${prot?'ON':'OFF'}</text>`;
   f.innerHTML=s;
   const fr=Math.round(F0-ice*400);
   k.innerHTML=typ==='vib'?`<div><small>Rod frequency</small><b class="${F0-fr>TH?'dn':''}">${U.fmtN(fr)}<i>Hz</i></b></div><div><small>Drop</small><b>${F0-fr}<i>Hz</i></b></div><div><small>Probe heater</small><b>${heatT>0?'ON':'off'}</b></div>`
    :typ==='prs'?`<div><small>Probe inside pressure</small><b class="${ice>.3?'dn':''}">${Math.round(100-Math.max(0,ice-.2)*140)}<i>% ram</i></b></div><div><small>Holes</small><b>${ice>.45?'blocked':'open'}</b></div><div><small>Probe heater</small><b>${heatT>0?'ON':'off'}</b></div>`
    :`<div><small>Ice on rod</small><b>${Math.round(ice*100)}<i>%</i></b></div><div><small>Cockpit light</small><b>none</b></div><div><small>Read by</small><b>eyes</b></div>`;
   let m=typ==='vib'?(heatT>0?'Frequency dropped past the threshold: <b>ICE light</b> on, probe heater melts the ice, the rod is ready again.':'Ice adds mass to the rod: its resonant frequency <b>falls</b>.')
    :typ==='prs'?(heatT>0?'Holes blocked: pressure inside fell, the diaphragm switch tripped: <b>ICE light</b> and probe heater on.':'Ram air through the small forward holes keeps the probe pressurised; ice starts to close them.')
    :'Nothing electronic: the crew looks at the rod and sees ice building on it.';
   if(sys==='adv'&&light>0)m+=' Advisory system: the crew must now switch the ice protection on.';
   if(sys==='pri'&&prot)m+=' Primary system: protection switched on automatically.';
   say.innerHTML=m}
  const c=root.querySelector('#id-c');
  const sT=U.seg(c,{label:'Detector',opts:[['vib','Vibrating rod'],['prs','Pressure probe'],['rod','Visual rod']],val:'vib',on:v=>{typ=v;ice=0;heatT=0}});
  const sR=U.slider(c,{label:'Icing intensity',min:0,max:1,step:.1,val:rate,fmt:v=>v==0?'none':v<.4?'light':v<.8?'moderate':'severe',on:v=>{rate=v}});
  const sS=U.seg(c,{label:'System certification',opts:[['adv','Advisory'],['pri','Primary']],val:'adv',on:v=>{sys=v;prot=false}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Crew: ice protection ON/OFF</button>';c.appendChild(bt);
  bt.firstChild.addEventListener('click',()=>{prot=!prot});
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  const base=()=>{clr();sS.set('adv');sR.set(.6);prot=false};
  return{
   type(t){base();sT.set(t)},
   adv(){base();sT.set('vib');L(()=>sS.set('pri'),9000)}
  };
 }
});
}
