/* 021-13-01 \u00b7 Oxygen. Crew: gaseous bottle ~1850 psi (quantity read as pressure), pressure reducer to ~70 psi, relief
   valve, overboard discharge disc; diluter-demand regulator: NORMAL = O2 + cabin air on demand, O2 share rises with
   cabin altitude to 100% (~32 000 ft); 100% = pure O2 on demand (smoke/fumes); EMERGENCY = 100% with positive pressure.
   Passengers: chemical generators (12-20 min, cannot be stopped, hot), masks dropped automatically before cabin
   altitude exceeds 15 000 ft (typ. 14 000 ft), flow starts when the mask is pulled, continuous-flow mask with
   reservoir bag; gaseous passenger systems can be regulated/shut off. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'ox-oxygen',subj:'021',sub:'021-13-01',n:1,
 title:'Oxygen: crew diluter-demand and passenger chemical systems',
 short:'Crew: NORMAL mixes O2 with cabin air on demand (more O2 as altitude rises), 100% = pure on demand, EMERGENCY = pure under pressure; passengers: chemical generator, starts when the mask is pulled, 12-20 min, cannot be switched off',
 weight:'~55%',
 expl:'Jets have <b>two separate systems</b>. The <b>crew</b> breathe from <b>gaseous oxygen</b> bottles (about 1850 psi; the gauge shows <b>pressure</b>, which tells the quantity), reduced to about 70 psi for a <b>diluter-demand regulator</b> at each seat. It gives oxygen only when you <b>breathe in</b>. In <b>NORMAL</b> it mixes oxygen with <b>cabin air</b>, adding more oxygen as cabin altitude rises (100% high up). <b>100%</b> gives pure oxygen on demand (smoke, fumes). <b>EMERGENCY</b> gives pure oxygen with <b>positive pressure</b>, pushing it in and clearing smoke from goggles. <b>Passengers</b> use <b>chemical generators</b>: masks drop automatically before the cabin passes <b>15 000 ft</b>; pulling a mask fires the generator, which gives a <b>continuous flow</b> for about <b>12\u201320 minutes</b>, gets <b>hot</b> and <b>cannot be stopped</b>. Oxygen + <b>oil or grease</b> = spontaneous fire.',
 traps:[
  {q:'Diluter-demand regulator in NORMAL: a mixture of oxygen and cabin air, delivered only when the user breathes in. The oxygen share increases as cabin altitude increases, up to 100% at high cabin altitude.',
   a:'<span class="no">Trap:</span> \u201cmixed with ambient/outside air\u201d, \u201cfrom a special diluted-oxygen bottle\u201d, \u201cconstant ratio\u201d, \u201cdemand valve opens when breathing out\u201d.',
   show:s=>s.crew('norm')},
  {q:'100% = pure oxygen on demand (smoke or fumes on the flight deck: never use NORMAL/DILUTE then). EMERGENCY = 100% oxygen with positive pressure (overpressure), e.g. to clear smoke from the mask and goggles.',
   a:'<span class="no">Trap:</span> \u201c100% is always under overpressure\u201d, \u201cEMERGENCY = continuous flow at ambient pressure\u201d, \u201cEMERGENCY is the normal position\u201d.',
   show:s=>s.crew('emer')},
  {q:'Passenger masks drop automatically before the cabin altitude exceeds 15 000 ft (often set at about 14 000 ft) and can also be dropped manually from the flight deck. Oxygen flows only when the passenger pulls the mask towards the face.',
   a:'<span class="no">Trap:</span> \u201cflow starts immediately when the masks drop\u201d, \u201conly above FL200\u201d, \u201cno manual backup\u201d. The reservoir bag fills to show flow and smooths the supply.',
   show:s=>s.pax('chem')},
  {q:'Chemical oxygen generator: about 12 to 20 minutes, cannot be switched off once fired (not even by stowing the mask), gets very hot (heat shield). Lavatories and crew stations have masks too. Not used for the flight crew.',
   a:'<span class="no">Trap:</span> \u201c60\u2013120 minutes\u201d, \u201ccan be switched off\u201d, \u201cno heat\u201d, \u201ccockpit uses chemical generators for low weight\u201d.',
   show:s=>s.pax('chem2')},
  {q:'Chemical vs gaseous passenger oxygen: chemical = lighter, easier maintenance, lower explosion risk, but less capacity and the flow cannot be regulated or stopped. Gaseous = flow can be regulated and shut off, more capacity.',
   a:'Passenger masks are continuous-flow masks diluted with cabin air: not for smoke. Portable bottles are mainly for first aid (and crew mobility); a smoke hood covers the whole head with a continuous O2 flow.',
   show:s=>s.pax('gas')},
  {q:'Oxygen bottle overpressure: a relief valve or burst disc vents the oxygen overboard (green disc missing on the fuselage). Keep oil and grease away: with pressurised oxygen they can ignite spontaneously. Replenish with engines off.',
   a:'<span class="no">Trap:</span> \u201cthe bottle explodes\u201d, \u201cthe masks drop\u201d, \u201cgrease makes toxic gas\u201d.',
   show:s=>s.crew('over')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ox-f" viewBox="0 0 360 230" role="img" aria-label="Oxygen systems"></svg></div>
  <div class="kv" id="ox-k"></div><p class="say" id="ox-say"></p><div class="ctls" id="ox-c"></div>`;
  const f=root.querySelector('#ox-f'),k=root.querySelector('#ox-k'),say=root.querySelector('#ox-say');
  let mode='crew',alt=8000,sel='norm',ph=0,breath=0,over=0,drop=false,pulled=false,gen=0,src='chem',stopped=false,msgx='';
  const o2pct=()=>sel==='norm'?Math.min(100,Math.max(21,21+(alt-8000)/(32000-8000)*79)):100;
  function drawCrew(){let s='';const inh=Math.sin(ph*2.2)>0,flow=sel==='emer'?true:inh,pct=o2pct();
   s+=`<rect x="14" y="40" width="44" height="120" rx="20" style="fill:var(--good);stroke:var(--ink)"/><text class="lbl2" x="36" y="104" text-anchor="middle" style="fill:#fff;font-weight:600">O\u2082</text><text class="lbl2" x="36" y="176" text-anchor="middle">${over?'vented':'1850 psi'}</text>`;
   s+=`<path d="M58 70 H110" style="stroke:var(--good);stroke-width:4"/><rect x="110" y="56" width="56" height="28" rx="5" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="138" y="74" text-anchor="middle" style="font-size:9px">reducer</text><path d="M166 70 H210" style="stroke:var(--good);stroke-width:3"/><text class="lbl2" x="188" y="64" text-anchor="middle" style="font-size:9px">~70 psi</text>`;
   s+=`<path d="M80 70 V20 H130" style="fill:none;stroke:var(--mute);stroke-width:2"/><circle cx="138" cy="20" r="8" style="fill:${over?'var(--card)':'var(--good)'};stroke:var(--ink)"/><text class="lbl2" x="152" y="24" style="font-size:9px">overboard disc ${over?'BLOWN':'green = intact'}</text>`;
   if(over)s+=`<path d="M146 20 H200" style="stroke:var(--good);stroke-width:3;stroke-dasharray:4 4;stroke-dashoffset:${-ph*30}"/>`;
   s+=`<rect x="210" y="40" width="80" height="70" rx="8" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="250" y="56" text-anchor="middle" style="font-weight:600">regulator</text>`;
   s+=`<text class="lbl2" x="250" y="72" text-anchor="middle" style="font-size:9px">${sel==='norm'?'NORMAL (dilute)':sel==='100'?'100%':'EMERGENCY'}</text>`;
   s+=`<path d="M232 84 H268" style="stroke:var(--ink);stroke-width:2"/><path d="M250 84 L${flow?262:250} ${flow?94:98}" style="stroke:${flow?'var(--good)':'var(--ink)'};stroke-width:3"/><text class="lbl2" x="250" y="106" text-anchor="middle" style="font-size:9px">demand valve ${flow?'open':'shut'}</text>`;
   if(sel==='norm')s+=`<path d="M320 60 H292" style="stroke:var(--cold);stroke-width:${flow?3:1.5};stroke-dasharray:5 4;stroke-dashoffset:${-ph*20}"/><text class="lbl2" x="324" y="64" style="font-size:9px">cabin</text><text class="lbl2" x="324" y="75" style="font-size:9px">air in</text>`;
   s+=`<path d="M250 110 V150" style="stroke:${flow?'var(--good)':'var(--line)'};stroke-width:4;${flow?`stroke-dasharray:6 5;stroke-dashoffset:${-ph*30}`:''}"/>`;
   s+=`<path d="M215 150 Q250 140 285 150 L280 185 Q250 200 220 185 Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="250" y="176" text-anchor="middle" style="font-size:9px">${sel==='emer'?'positive pressure':inh?'breathing IN':'breathing out'}</text>`;
   // mix bar
   s+=`<rect x="14" y="200" width="332" height="16" rx="4" style="fill:var(--cold)"/><rect x="14" y="200" width="${332*pct/100}" height="16" rx="4" style="fill:var(--good)"/><text class="lbl2" x="20" y="212" style="fill:#fff;font-weight:600">O\u2082 ${Math.round(pct)}%</text><text class="lbl2" x="340" y="212" text-anchor="end" style="fill:#fff">${pct<100?'cabin air '+Math.round(100-pct)+'%':''}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Cabin altitude</small><b>${U.fmtN(alt)}<i>ft</i></b></div><div><small>O\u2082 in mix</small><b>${Math.round(pct)}<i>%</i></b></div><div><small>Flow</small><b>${sel==='emer'?'pressure':'demand'}</b></div>`;
   say.innerHTML=msgx||(over?'Bottle overpressure (e.g. overheated): the relief/burst disc vents it <b>overboard</b>; the green disc on the fuselage is gone, telling the walk-round crew.':sel==='norm'?`NORMAL: the demand valve opens <b>only when you breathe in</b> and mixes oxygen with <b>cabin air</b>. At ${U.fmtN(alt)} ft cabin: ${Math.round(pct)}% O\u2082. Higher cabin altitude = more oxygen.`:sel==='100'?'100%: pure oxygen, still <b>on demand</b>. Use it with smoke or fumes so you breathe no cabin air.':'EMERGENCY: pure oxygen with <b>positive pressure</b>: it flows even without inhaling and keeps smoke out of the mask and goggles.')}
  function drawPax(){let s='';const autoDrop=alt>=14000;if(autoDrop&&!drop)drop=true;
   s+=`<rect x="30" y="20" width="300" height="40" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="180" y="36" text-anchor="middle" style="font-weight:600">PSU above the seat</text><text class="lbl2" x="140" y="50" text-anchor="middle" style="font-size:9px">${src==='chem'?'chemical generator (NaClO\u2083 + iron)':'gaseous O\u2082 from a central bottle'}</text>`;
   if(src==='chem'){const hot=gen>0&&!stopped;s+=`<rect x="250" y="26" width="70" height="28" rx="10" style="fill:${hot?'var(--hot)':'var(--line)'};stroke:var(--ink)"/><text class="lbl2" x="285" y="44" text-anchor="middle" style="fill:${hot?'#fff':'var(--mute)'};font-size:9px">${hot?'HOT ~'+Math.ceil(gen)+' min':gen<=0&&pulled?'exhausted':'generator'}</text>`}
   if(drop){const y=pulled?150:120;s+=`<path d="M120 60 V${y-20}" style="stroke:var(--ink)"/><path d="M150 60 V${y-30}" style="stroke:var(--good);stroke-width:3;opacity:${(gen>0||src==='gas'&&pulled&&!stopped)?1:.3}"/>`;
    const fl=(src==='chem'?gen>0:pulled&&!stopped)&&pulled;
    s+=`<ellipse cx="150" cy="${y-18}" rx="${fl?16:10}" ry="${fl?12:7}" style="fill:${fl?'var(--good)':'var(--card)'};stroke:var(--ink);opacity:.85"/><text class="lbl2" x="175" y="${y-14}" style="font-size:9px">reservoir bag ${fl?'inflates = flow':'flat'}</text>`;
    s+=`<path d="M120 ${y} Q135 ${y-12} 150 ${y} L146 ${y+16} Q135 ${y+24} 124 ${y+16} Z" style="fill:#f2b630;stroke:var(--ink)"/>`;
    s+=`<text class="lbl2" x="40" y="${y+40}" style="font-size:9px">${pulled?'mask pulled: lanyard fired the generator':'masks dropped: no flow until pulled'}</text>`}
   else s+=`<text class="lbl2" x="180" y="120" text-anchor="middle">masks stowed (doors open automatically at ~14 000 ft cabin)</text>`;
   s+=`<path d="M14 210 H346" style="stroke:var(--line);stroke-width:8"/><rect x="${14+332*14000/40000-2}" y="200" width="4" height="20" style="fill:var(--bad)"/><circle cx="${14+332*alt/40000}" cy="210" r="7" style="fill:var(--cold)"/><text class="lbl2" x="${14+332*15000/40000}" y="196" text-anchor="middle" style="font-size:9px">14\u201315 000 ft</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Cabin altitude</small><b>${U.fmtN(alt)}<i>ft</i></b></div><div><small>Masks</small><b>${drop?'dropped':'stowed'}</b></div><div><small>O\u2082 left</small><b>${src==='chem'?(pulled?Math.max(0,Math.ceil(gen))+'<i>min</i>':'15<i>min</i>'):(stopped?'shut':'bottle')}</b></div>`;
   say.innerHTML=msgx||(!drop?'Cabin altitude below the deployment setting: masks stay stowed (the crew can drop them manually).':!pulled?'Masks presented, but <b>no oxygen flows yet</b>: each passenger must pull the mask towards the face.':src==='chem'?(gen>0?'Generator fired: continuous flow for about 15 min, <b>very hot</b>, and it <b>cannot be stopped</b>, not even by stowing the mask.':'Generator exhausted: by now the aircraft must be below 10 000 ft.'):(stopped?'Gaseous system: the crew has <b>shut the flow off</b>. Possible only with a gaseous source.':'Gaseous system: flow from a central bottle, which can be <b>regulated and shut off</b>.'))}
  function draw(dt){ph+=dt;if(mode==='pax'&&pulled&&src==='chem'&&gen>0)gen=Math.max(0,gen-dt*1.2);mode==='crew'?drawCrew():drawPax()}
  const c=root.querySelector('#ox-c');
  const sM=U.seg(c,{label:'System',opts:[['crew','Crew (gaseous, regulator)'],['pax','Passengers']],val:'crew',on:v=>{mode=v;vis()}});
  const sA=U.slider(c,{label:'Cabin altitude',min:0,max:40000,step:500,val:alt,fmt:v=>U.fmtN(v)+' ft',on:v=>{alt=v;if(v<14000&&!pulled)drop=false}});
  const gc=document.createElement('div'),gp=document.createElement('div');c.appendChild(gc);c.appendChild(gp);
  const sS=U.seg(gc,{label:'Regulator selector',opts:[['norm','NORMAL'],['100','100%'],['emer','EMERGENCY']],val:'norm',on:v=>{sel=v}});
  const sSrc=U.seg(gp,{label:'Passenger source',opts:[['chem','Chemical generators'],['gas','Gaseous bottle']],val:'chem',on:v=>{src=v;pulled=false;gen=0;stopped=false}});
  const bp=document.createElement('div');bp.className='seg';bp.innerHTML='<button type="button" class="btn">Drop masks (flight deck)</button><button type="button" class="btn">Pull mask</button><button type="button" class="btn">Stop flow</button>';gp.appendChild(bp);
  const [bD,bP,bS]=bp.querySelectorAll('button');
  bD.addEventListener('click',()=>{drop=true});
  bP.addEventListener('click',()=>{if(!drop)return;if(!pulled){pulled=true;if(src==='chem')gen=15}});
  bS.addEventListener('click',()=>{if(src==='gas'){stopped=true}else{msgx='<span class="no">Impossible</span>: a fired chemical generator runs until it is exhausted.';U.later(()=>msgx='',3000)}});
  function vis(){gc.style.display=mode==='crew'?'':'none';gp.style.display=mode==='pax'?'':'none'}
  vis();U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msgx='';over=0};
  const paxBase=s=>{clr();sM.set('pax');sSrc.set(s);drop=false;pulled=false;gen=0;stopped=false;sA.set(8000)};
  return{
   crew(x){clr();sM.set('crew');sS.set(x==='emer'?'100':'norm');sA.set(8000);
    if(x==='norm')L(()=>sA.to(34000,3500),700);
    if(x==='emer'){sA.set(12000);L(()=>sS.set('emer'),2500)}
    if(x==='over')L(()=>{over=1},1000)},
   pax(x){paxBase(x==='gas'?'gas':'chem');L(()=>sA.to(16000,2000),500);L(()=>bP.click(),3600);if(x==='chem2')L(()=>bS.click(),5200);if(x==='gas')L(()=>bS.click(),5200)}
  };
 }
});
}
