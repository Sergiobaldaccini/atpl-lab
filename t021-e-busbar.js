/* 021-09-04 \u00b7 Bus bars: distribution point, consumers in parallel (switching one off lowers the bus current, voltage
   unchanged), hot battery bus (direct to battery, cannot be switched off), load shedding (manual/automatic) when the
   generating capacity is too small, typical AC vs DC consumers. Indicative kVA values. */
{
const U=ATPL.U;
const LD=[
 {id:'gal',n:'Galley ovens',kva:42,ess:0},
 {id:'ife',n:'Cabin / IFE',kva:14,ess:0},
 {id:'hyd',n:'Electric hyd. pumps',kva:26,ess:0},
 {id:'fuel',n:'Fuel boost pumps',kva:8,ess:1},
 {id:'ws',n:'Windshield heat',kva:10,ess:0},
 {id:'av',n:'Avionics (via TRU)',kva:8,ess:1}];
ATPL.add({id:'e-busbar',subj:'021',sub:'021-09-04',n:2,
 title:'Bus bars, hot battery bus and load shedding',
 short:'A bus bar distributes power to consumers connected in parallel; switching one off lowers the bus current, not the voltage; hot bus = straight on the battery; load shedding = dropping non-essential loads when generation is short',
 weight:'~25%',
 expl:'A <b>bus bar</b> is a thick conductor that works like a <b>power strip</b>: one source feeds it and many consumers plug into it <b>in parallel</b>. Every consumer sees the same <b>voltage</b>; the bus <b>current</b> is the sum of what they all draw. So switching a consumer off makes the bus current <b>smaller</b> and leaves the voltage alone. Buses are named after what feeds them or what they feed (AC BUS 1, DC ESS, GALLEY bus\u2026). The <b>hot battery bus</b> is wired <b>directly to the battery</b>: no pilot switch can disconnect it, so it keeps a few vital items alive. When the generators cannot carry the load (for example one generator left), <b>load shedding</b> switches off <b>non-essential</b> loads (galley first), automatically or by the crew.',
 traps:[
  {q:'Consumers on a bus bar are in parallel: isolating one of them decreases the bus bar current; the bus voltage does not change.',
   a:'<span class="no">Trap:</span> \u201cincreases the current\u201d, \u201cdecreases/increases the voltage\u201d. Watch the current fall and the voltage stay at 115 V as loads switch off.',
   show:s=>s.offOne()},
  {q:'A bus bar is a distribution point that connects the consumers to the power supply. It does not generate, convert (that is a TRU or inverter) or regulate power.',
   a:'<span class="no">Trap:</span> \u201cgenerates and distributes\u201d, \u201cconverts AC to DC\u201d, \u201cpermits operating two switches together\u201d, \u201cDC only\u201d.',
   show:s=>s.offOne()},
  {q:'Load shedding: reducing the electrical load by switching off non-essential equipment (galley, cabin) manually or automatically when the generating capacity is not enough, e.g. after a generator or alternator failure, so the remaining one is not overloaded.',
   a:'<span class="no">Trap:</span> \u201cincreasing generator output\u201d, \u201cstarting an extra generator\u201d, \u201cload sharing\u201d (that is two generators splitting the load). Essential loads are never shed.',
   show:s=>s.shed()},
  {q:'Hot (direct) battery bus: connected directly to the battery, always powered, cannot be disconnected by the pilot.',
   a:'<span class="no">Trap:</span> \u201cautomatically connected to the battery when the generators fail\u201d (it is always connected), \u201cprovides AC\u201d.',
   show:s=>s.hot()},
  {q:'Big loads (galley, electric hydraulic pumps, fuel boost pumps, windshield heat at 115 V AC, battery charging via TRUs) are AC. The DC side feeds avionics essentials, emergency and battery buses.',
   a:'AC at 115/200 V, 400 Hz carries large power with light wiring; DC is what the battery can back up.',
   show:s=>s.offOne()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="bb-f" viewBox="0 0 360 250" role="img" aria-label="Bus bar with consumers"></svg></div>
  <div class="kv" id="bb-k"></div><p class="say" id="bb-say"></p><div class="ctls" id="bb-c"></div>`;
  const f=root.querySelector('#bb-f'),k=root.querySelector('#bb-k'),say=root.querySelector('#bb-say');
  const on={};LD.forEach(l=>on[l.id]=true);let gens=2,auto=true,ph=0,hot=0,msgx='';
  const CAP=90;
  function eff(){const shed={};let tot=LD.reduce((a,l)=>a+(on[l.id]?l.kva:0),0);
   if(gens&&auto&&tot>gens*CAP){for(const l of LD){if(!l.ess&&on[l.id]&&tot>gens*CAP){shed[l.id]=1;tot-=l.kva}}}
   return{shed,tot}}
  function draw(dt){ph+=dt;const e=eff();let s='';
   const over=gens>0&&e.tot>gens*CAP,dead=gens===0;
   // generators
   for(let i=0;i<2;i++){const live=i<gens;s+=`<rect x="${70+i*150}" y="8" width="70" height="28" rx="5" style="fill:${live?'var(--hot)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="${105+i*150}" y="26" text-anchor="middle" style="fill:${live?'#fff':'var(--mute)'};font-weight:600">${live?'GEN '+(i+1):'GEN '+(i+1)+' OFF'}</text>`;
    if(live)s+=`<path d="M${105+i*150} 36 V62" style="stroke:var(--hot);stroke-width:4;stroke-dasharray:7 5;stroke-dashoffset:${-ph*28}"/>`}
   // bus bar
   s+=`<rect x="14" y="62" width="332" height="14" rx="3" style="fill:${dead?'var(--card)':over?'var(--bad)':'var(--pt)'};stroke:var(--ink)"/><text class="lbl2" x="180" y="73" text-anchor="middle" style="fill:${dead?'var(--mute)':'#fff'};font-weight:600">AC BUS BAR \u00b7 ${dead?'dead':'115 V'}</text>`;
   LD.forEach((l,i)=>{const x=34+i*58,act=on[l.id]&&!e.shed[l.id]&&!dead;
    s+=`<path d="M${x} 76 V${act?150:130}" style="stroke:${act?'var(--hot)':'var(--line)'};stroke-width:${act?3:2};${act?`stroke-dasharray:6 5;stroke-dashoffset:${-ph*20}`:''}"/>`;
    s+=`<path d="M${x} 130 L${act?x:x+12} ${act?150:142}" style="stroke:var(--ink);stroke-width:2.5"/><circle cx="${x}" cy="130" r="2.5" style="fill:var(--ink)"/>`;
    s+=`<rect x="${x-26}" y="150" width="52" height="40" rx="5" style="fill:${act?'var(--card)':'var(--bg)'};stroke:${e.shed[l.id]?'var(--bad)':'var(--ink)'};stroke-width:${e.shed[l.id]?2.5:1}"/>`;
    const w=l.n.split(' ');const a=w.slice(0,Math.ceil(w.length/2)).join(' '),b=w.slice(Math.ceil(w.length/2)).join(' ');
    s+=`<text class="lbl2" x="${x}" y="164" text-anchor="middle" style="font-size:9px">${a}</text><text class="lbl2" x="${x}" y="175" text-anchor="middle" style="font-size:9px">${b}</text><text class="lbl2" x="${x}" y="186" text-anchor="middle" style="font-size:9px;fill:${e.shed[l.id]?'var(--bad)':'var(--mute)'}">${e.shed[l.id]?'SHED':act?l.kva+' kVA':'off'}</text>`;
    if(l.ess)s+=`<text class="lbl2" x="${x}" y="122" text-anchor="middle" style="font-size:8px;fill:var(--good)">ESS</text>`});
   // hot battery bus
   const hl=hot>0;
   s+=`<rect x="14" y="204" width="80" height="34" rx="5" style="fill:var(--cold);stroke:var(--ink)"/><text class="lbl2" x="54" y="225" text-anchor="middle" style="fill:#fff;font-weight:600">BATTERY</text>`;
   s+=`<path d="M94 221 H150" style="stroke:var(--cold);stroke-width:4;stroke-dasharray:7 5;stroke-dashoffset:${-ph*20}"/>`;
   s+=`<rect x="150" y="204" width="110" height="34" rx="5" style="fill:var(--cold);stroke:${hl?'var(--hot)':'var(--ink)'};stroke-width:${hl?3:1}"/><text class="lbl2" x="205" y="219" text-anchor="middle" style="fill:#fff;font-weight:600">HOT BAT BUS</text><text class="lbl2" x="205" y="231" text-anchor="middle" style="fill:#fff;font-size:9px">no switch in between</text>`;
   s+=`<text class="lbl2" x="268" y="216" style="font-size:9px">fire bottles, clock,</text><text class="lbl2" x="268" y="228" style="font-size:9px">fuel/fire valves\u2026</text>`;
   f.innerHTML=s;
   const I=dead?0:e.tot*1000/(3*115);
   k.innerHTML=`<div><small>Bus voltage</small><b>${dead?0:115}<i>V</i></b></div><div><small>Bus current</small><b>${Math.round(I)}<i>A/ph</i></b></div><div><small>Load / cap. kVA</small><b class="${over?'dn':''}">${e.tot}<i>/${gens*CAP}</i></b></div>`;
   let m=msgx;
   if(!m){if(over)m='<span class="no">Overload</span>: one generator cannot carry all this. Turn automatic load shedding on, or shed the galley by hand.';
    else if(Object.keys(e.shed).length)m='<b>Load shedding</b>: with one generator the non-essential loads were dropped automatically (galley first). Essential loads (ESS) keep running.';
    else m='All consumers are <b>in parallel</b> on the bus: each one sees 115 V; the bus current is the sum of their currents.'}
   say.innerHTML=m}
  const c=root.querySelector('#bb-c');
  const sG=U.seg(c,{label:'Generators on line',opts:[['2','Two'],['1','One (other failed)']],val:'2',on:v=>{gens=+v}});
  const sA=U.seg(c,{label:'Automatic load shedding',opts:[['1','On'],['0','Off']],val:'1',on:v=>{auto=v==='1'}});
  const sw=document.createElement('div');sw.className='ctl';sw.innerHTML='<label><span>Consumer switches</span></label><div class="seg" style="flex-wrap:wrap">'+LD.map(l=>`<button type="button" data-id="${l.id}">${l.n}</button>`).join('')+'</div>';c.appendChild(sw);
  const bts=[...sw.querySelectorAll('button')];const paint=()=>bts.forEach(b=>b.setAttribute('aria-pressed',String(on[b.dataset.id])));
  bts.forEach(b=>b.addEventListener('click',()=>{on[b.dataset.id]=!on[b.dataset.id];paint()}));paint();
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msgx='';hot=0};
  const reset=()=>{clr();LD.forEach(l=>on[l.id]=true);paint();sG.set('2');sA.set('1')};
  return{
   offOne(){reset();L(()=>{on.gal=false;paint()},1200);L(()=>{on.ife=false;paint()},2600);L(()=>{on.ws=false;paint()},4000)},
   shed(){reset();sA.set('0');L(()=>sG.set('1'),1200);L(()=>sA.set('1'),4200)},
   hot(){reset();L(()=>sG.set('1'),600);L(()=>{gens=0;sG.set('1',false);hot=1;msgx='Even with every generator off and every switch open, the <b>hot battery bus</b> stays live: it is wired straight to the battery.'},2000);L(()=>{gens=0},2100)}
  };
 }
});
}
