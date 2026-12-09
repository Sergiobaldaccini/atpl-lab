/* 021-10 · Piston lubrication (wet/dry sump), oil indications, viscosity, cooling and cowl flaps. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'p-olio',subj:'021',sub:'021-10',n:9,
 title:'Lubrication and cooling',
 short:'Wet vs dry sump, oil functions, oil pressure and temperature faults, viscosity and grades, cowl flaps and CHT',
 weight:'~12%',
 expl:'Engine oil mainly <b>lubricates</b> (less friction and wear), and also <b>cools</b>, <b>cleans</b>, protects against corrosion, seals and works the propeller pitch. In a <b>wet sump</b> system the oil lives in the sump at the bottom of the engine and a pressure pump sends it round. In a <b>dry sump</b> system <b>scavenge pumps</b> (bigger than the pressure pump, to keep the sump dry) return it to an <b>external tank</b>, often through a cooler. Air-cooled engines use finned cylinders and ram air; <b>cowl flaps</b> regulate the airflow to control <b>cylinder head temperature (CHT)</b>.',
 traps:[
  {q:'Wet sump: oil stored in the bottom of the engine, no separate tank, a pressure pump (no scavenge pump).',
   a:'Dry sump: external tank, scavenge pump(s) with a larger capacity than the pressure pump, oil quantity set by the external tank, easier temperature control. <span class="no">Trap:</span> “wet sump has an external reservoir”, “temperature control is more difficult in a dry sump”.',
   show:s=>s.sump('wet')},
  {q:'Higher than normal oil pressure: cold oil (high viscosity) or a pressure relief valve stuck closed.',
   a:'In very cold weather slightly high pressure after start is acceptable if it then decreases.',
   show:s=>s.fault('cold')},
  {q:'Low oil pressure: relief valve not sealing, oil leak, low quantity, very hot (thin) oil. A gradual leak gives low/fluctuating pressure and high temperature.',
   a:'The oil pressure gauge reads the pressure downstream of the pressure pump. During start-up, a low oil pressure indication is the most important oil indication to watch.',
   show:s=>s.fault('leak')},
  {q:'Viscosity = resistance to flow; it depends on the oil temperature.',
   a:'Higher SAE number (e.g. 120 vs 80) = thicker oil. Multigrade oils (e.g. 15W-50) behave like a thin oil when cold and a thicker oil when hot, so they are better at low temperature.',
   show:s=>s.visc()},
  {q:'Cowl flaps regulate the airflow around the engine to control engine temperature (CHT). Open = more cooling.',
   a:'Opened for take-off, climb and ground running; closed in descent to avoid shock cooling. CHT is the primary indication for an air-cooled engine; oil temperature for an oil-cooled one.',
   show:s=>s.cowl()},
  {q:'Internal cooling depends especially on the circulation of lubricating oil (and a rich mixture).',
   a:'The oil carries heat from pistons and bearings to the cooler. A clogged oil cooler: oil temperature rises.',
   show:s=>s.fault('cooler')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="po-f" viewBox="0 0 360 170" role="img" aria-label="Oil system"></svg></div>
  <div class="panel" id="po-p"></div><p class="say" id="po-say"></p><div class="ctls" id="po-c"></div>
  <div class="card"><h3>Viscosity vs temperature</h3><div class="spark" style="height:140px"><svg id="po-v"></svg></div><p class="legend">Log scale, lower = thinner. <span style="color:var(--cold)">SAE 80</span> \u00B7 <span style="color:var(--ip)">SAE 100</span> \u00B7 <span style="color:var(--hot)">SAE 120</span> \u00B7 <span style="color:var(--good)">multigrade 15W-50</span>: thinner than the others when cold, similar when hot.</p></div>`;
  const f=root.querySelector('#po-f'),P=root.querySelector('#po-p'),say=root.querySelector('#po-say');
  const gP=U.gauge(P,{label:'Oil press. psi',min:0,max:120,red:100}),gT=U.gauge(P,{label:'Oil temp °C',min:0,max:140,red:118}),gC=U.gauge(P,{label:'CHT °C',min:50,max:280,red:245});
  let S='dry',F='none',cowl='closed',pw=75,t=0,st={p:60,T:80,c:190},ph=0;
  const MSG={none:'Normal indications.',cold:'<b>Cold oil:</b> thick, so pressure is high; it decreases as the oil warms up.',relief:'<b>Relief valve stuck closed:</b> high oil pressure.',seat:'<b>Relief valve not sealing:</b> oil bypasses back to the inlet, low pressure.',leak:'<b>Gradual oil leak:</b> pressure low and fluctuating, temperature high (less oil to carry the heat).',cooler:'<b>Oil cooler clogged:</b> oil temperature rises.'};
  function step(dt){t+=dt;const tg={p:60,T:80,c:150+pw*.9-(cowl==='open'?35:0)};
   if(F==='cold'){tg.p=60+40*Math.exp(-t/6);tg.T=80-55*Math.exp(-t/7)}
   if(F==='relief')tg.p=98;if(F==='seat')tg.p=25;if(F==='leak'){tg.p=Math.max(12,55-t*2)+5*Math.sin(t*6);tg.T=80+Math.min(35,t*2)}
   if(F==='cooler')tg.T=112;for(const k in st)st[k]+=(tg[k]-st[k])*Math.min(1,dt*1.5);gP.set(st.p);gT.set(st.T);gC.set(st.c)}
  function draw(){let s=`<rect x="110" y="20" width="140" height="90" rx="10" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl" x="180" y="40" text-anchor="middle">engine</text>`;
   if(S==='wet'){s+=`<path d="M118 110 Q180 150 242 110" style="fill:#c9a227;opacity:.7"/><text class="lbl2" x="180" y="160" text-anchor="middle">oil in the sump (no tank)</text><rect x="150" y="80" width="26" height="20" rx="4" style="fill:var(--bg);stroke:var(--ink)"/><text class="lbl2" x="163" y="76" text-anchor="middle">P pump</text>`}
   else{s+=`<rect x="20" y="40" width="60" height="80" rx="8" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/><rect x="22" y="70" width="56" height="48" style="fill:#c9a227;opacity:.7"/><text class="lbl2" x="50" y="34" text-anchor="middle">external tank</text>`;
    s+=`<path d="M80 60 H110" style="stroke:#c9a227;stroke-width:4"/><path d="M180 110 V140 H50 V120" style="fill:none;stroke:#c9a227;stroke-width:4"/><rect x="150" y="130" width="30" height="20" rx="4" style="fill:var(--bg);stroke:var(--ink)"/><text class="lbl2" x="165" y="164" text-anchor="middle">scavenge (bigger)</text><rect x="86" y="50" width="22" height="20" rx="4" style="fill:var(--bg);stroke:var(--ink)"/><text class="lbl2" x="97" y="46" text-anchor="middle">P</text>`;
    s+=`<rect x="270" y="40" width="70" height="30" rx="5" style="fill:${F==='cooler'?'var(--bad)':'var(--bg)'};stroke:var(--ink);opacity:${F==='cooler'?.7:1}"/><text class="lbl2" x="305" y="60" text-anchor="middle">oil cooler</text><path d="M250 55 H270" style="stroke:#c9a227;stroke-width:4"/>`}
   const op=cowl==='open';s+=`<path d="M250 100 l${op?40:22} ${op?22:6}" style="stroke:var(--ink);stroke-width:4"/><text class="lbl2" x="262" y="${op?140:120}">cowl flap ${op?'open':'closed'}</text>`;
   for(let i=0;i<5;i++){const x=(ph*80+i*70)%340;s+=`<path d="M${x} 12 l12 0" style="stroke:var(--cold);stroke-width:2;opacity:.6"/>`}
   f.innerHTML=s}
  const c=root.querySelector('#po-c');
  const sS=U.seg(c,{label:'System',opts:[['wet','Wet sump'],['dry','Dry sump']],val:S,on:v=>{S=v}});
  const sF=U.seg(c,{label:'Situation',opts:[['none','Normal'],['cold','Cold oil'],['relief','Relief valve stuck closed'],['seat','Relief valve not sealing'],['leak','Gradual leak'],['cooler','Cooler clogged']],val:F,on:v=>{F=v;t=0;if(v==='cold'){st.p=100;st.T=25}say.innerHTML=MSG[v]}});
  const sP=U.slider(c,{label:'Power',min:30,max:100,val:pw,fmt:v=>v+'%',on:v=>{pw=v}});
  const sC=U.seg(c,{label:'Cowl flaps',opts:[['closed','Closed'],['open','Open']],val:cowl,on:v=>{cowl=v}});
  say.innerHTML=MSG.none;
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  const vs=root.querySelector('#po-v');
  function vdraw(){const W=vs.clientWidth,H=vs.clientHeight;if(!W)return;const sx=T=>30+(W-40)*(T+20)/140,sy=v=>H-14-(H-26)*(Math.log10(v)+.3)/2.5;
   const line=(fn,col)=>{let d='';for(let T=-20;T<=120;T+=4)d+=`${T===-20?'M':'L'}${sx(T).toFixed(1)} ${sy(fn(T)).toFixed(1)}`;return`<path d="${d}" style="fill:none;stroke:var(${col});stroke-width:2.4"/>`};
   const mono=g=>T=>(g/40)*Math.exp(-(T-100)/32);
   vs.innerHTML=line(mono(80),'--cold')+line(mono(100),'--ip')+line(mono(120),'--hot')+line(T=>2.2*Math.exp(-(T-100)/55),'--good')+`<text class="lbl2" x="${W-10}" y="${H-2}" text-anchor="end">oil temperature \u2192</text><text class="lbl2" x="32" y="12">viscosity (thicker \u2191)</text>`}
  U.observe(vs,vdraw);
  return{sump(x){sS.set(x);U.later(()=>sS.set(x==='wet'?'dry':'wet'),2500)},fault(x){sF.set(x)},visc(){U.later(()=>vs.scrollIntoView({behavior:'smooth',block:'center'}),300)},cowl(){sF.set('none');sP.set(100);sC.set('closed');U.later(()=>sC.set('open'),2000)}};
 }
});
}
