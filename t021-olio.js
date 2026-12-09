/* 021-11-03 · Lubrication system and accessory gearbox. Indicative values. */
{
const U=ATPL.U;
const PATH=[[40,40],[110,40],[180,40],[250,40],[320,40],[320,110],[250,110],[180,110],[110,110],[40,110],[40,40]];
ATPL.add({id:'olio',subj:'021',sub:'021-11-03',n:1,
 title:'Lubrication system and accessory gearbox',
 short:'Oil circuit, filter bypass, fuel-oil heat exchanger, chip detectors, labyrinth seals, gearbox drives and shear neck',
 weight:'~22%',
 expl:'Oil goes round a loop: from the (vented) <b>tank</b>, a <b>pressure pump</b> pushes it through a <b>filter</b> and the <b>fuel-oil heat exchanger</b> (which cools the oil and warms the fuel) to jets that spray the bearings. <b>Scavenge pumps</b> collect it back past <b>magnetic chip detectors</b> to the tank. Bearings are sealed with <b>labyrinth seals</b>: not airtight, they let the parts move and use air pressure to keep the oil in. The <b>accessory gearbox</b> is driven by the HP shaft and powers the pumps and the generator.',
 traps:[
  {q:'Filter clogged: a bypass valve opens on differential pressure, so the bearings still get oil.',
   a:'The oil is then unfiltered, but lubrication continues. <span class="no">Trap:</span> “the scavenge pumps take over”, “a back-up oil system”, “fuel is mixed in”.',
   show:s=>s.fault('filter')},
  {q:'Fuel-oil heat exchanger: cools the oil and heats the fuel.',
   a:'A heat exchanger that stops working gives <b>high oil temperature</b> at constant power. Fuel is heated mainly to prevent ice crystals blocking the LP fuel filter; fuel heaters sit in the LP fuel system and use engine oil. <span class="no">Trap:</span> “cools both”, “oil is heated by fuel”.',
   show:s=>s.fault('cooler')},
  {q:'Heat exchanger leak (downstream of the HP fuel pump): oil quantity RISES, oil pressure FALLS.',
   a:'Fuel at high pressure leaks into the oil: more liquid in the tank, but diluted, thinner oil gives lower pressure. One fault explains both indications.',
   show:s=>s.fault('leak')},
  {q:'Chip detectors / magnetic plugs collect ferrous particles and warn of impending failure.',
   a:'They show bearing or gear wear early, without removing the filters. They do not replace the filter and are not a fine filter.',
   show:s=>s.fault('chip')},
  {q:'“ENG OIL PRESS” warning: low oil pressure, usually with high oil temperature.',
   a:'Less oil flow means less cooling. Oil pressure is the most important oil indication during engine start.',
   show:s=>s.fault('lowp')},
  {q:'Very cold weather: slightly high oil pressure just after start is acceptable if it then decreases.',
   a:'Cold oil is thicker. It is not a reason to shut down or change the oil.',
   show:s=>s.fault('cold')},
  {q:'The oil tank is vented to prevent excessive pressure; labyrinth seals are not completely tight and allow movement.',
   a:'<span class="no">Trap:</span> labyrinth seals “completely tight”. Running at ground idle before shutdown lets the core cool down, so oil in the hot turbine bearings does not cook.',
   show:null},
  {q:'Accessory (external) gearbox: driven by the HP shaft through an internal gearbox and radial drive shaft; lubricated by the engine oil system.',
   a:'It drives HP fuel pump, oil pumps, hydraulic pumps and the generator (through its constant speed drive / IDG), and the starter drives the engine through it. Where fitted, a second <b>supplemental gearbox</b> is driven by the <b>LP shaft</b> and runs at <b>low speed</b>. <span class="no">Trap:</span> “driven by bleed air”, “the fan shaft”, “its own lubrication system”, “the free power turbine”.',
   show:s=>s.gear()},
  {q:'Shear neck: protects the engine if a gearbox-driven accessory seizes.',
   a:'The weak point in the drive shears, so the jammed accessory does not stop or damage the engine.',
   show:s=>s.shear()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ol-f" viewBox="0 0 360 160" role="img" aria-label="Oil system loop"></svg></div>
  <div class="panel" id="ol-p"></div>
  <p class="say" id="ol-say"></p>
  <div class="ctls" id="ol-c"></div>
  <div class="card"><h3>Accessory gearbox</h3><div class="fig"><svg id="ol-g" viewBox="0 0 360 170" aria-label="Accessory gearbox"></svg></div><p class="say" id="ol-gs"></p><div class="ctls" id="ol-gc"></div></div>`;
  const f=root.querySelector('#ol-f'),P=root.querySelector('#ol-p'),say=root.querySelector('#ol-say');
  const gP=U.gauge(P,{label:'Oil press. psi',min:0,max:100,red:90}),gT=U.gauge(P,{label:'Oil temp °C',min:0,max:180,red:155}),gQ=U.gauge(P,{label:'Oil qty qt',min:0,max:30,red:26,fmt:v=>v.toFixed(1)});
  let F='none',t=0,st={p:50,T:90,q:18},chip=false,byp=false;
  const dots=Array.from({length:26},(_,i)=>({u:i/26}));
  const NODES=[[40,40,'Tank'],[110,40,'Pump'],[180,40,'Filter'],[250,40,'Fuel-oil HX'],[320,75,'Bearings'],[250,110,'Scavenge'],[150,110,'Chip det.']];
  const MSG={none:'Normal: pressure, temperature and quantity steady.',
   filter:'<b>Filter clogged:</b> differential pressure opens the <b>bypass valve</b>. Oil still reaches the bearings (unfiltered). Filter bypass caution on.',
   cooler:'<b>Heat exchanger not cooling:</b> oil temperature climbs at constant power.',
   leak:'<b>Heat exchanger leak:</b> high-pressure fuel enters the oil. Quantity rises, pressure falls (diluted oil).',
   chip:'<b>Chip detector:</b> metal (ferrous) particles found. Early warning of bearing or gear wear.',
   lowp:'<b>ENG OIL PRESS:</b> low pressure and, with less flow, rising temperature.',
   cold:'<b>Cold start:</b> thick oil, pressure slightly high, then decreasing as it warms up. Acceptable.'};
  function step(dt){t+=dt;const tg={p:50,T:90,q:18};
   if(F==='cooler'){tg.T=150}
   if(F==='leak'){tg.q=18+Math.min(8,t*.5);tg.p=50-Math.min(25,t*1.6);tg.T=82}
   if(F==='lowp'){tg.p=12;tg.T=145;tg.q=Math.max(6,18-t*.4)}
   if(F==='cold'){tg.p=50+40*Math.exp(-t/5);tg.T=90-60*Math.exp(-t/6)}
   for(const k in st)st[k]+=(tg[k]-st[k])*Math.min(1,dt*1.2);
   if(F==='leak')st.q=tg.q;chip=F==='chip';byp=F==='filter'}
  function draw(){let s=`<path d="M40 40 H320 V110 H40Z" style="fill:none;stroke:var(--line);stroke-width:8;stroke-linejoin:round"/>`;
   NODES.forEach(([x,y,n],i)=>{const hot=(i===2&&byp)||(i===6&&chip)||(i===3&&(F==='cooler'||F==='leak'));
    s+=`<rect x="${x-22}" y="${y-13}" width="44" height="26" rx="6" style="fill:var(--bg);stroke:${hot?'var(--bad)':'var(--ink)'};stroke-width:${hot?3:1.6}"/><text class="lbl2" x="${x}" y="${i<4?y-18:y+28}" text-anchor="middle">${n}</text>`});
   if(byp)s+=`<path d="M158 40 Q180 10 202 40" style="fill:none;stroke:var(--bad);stroke-width:3;stroke-dasharray:4 3"/><text class="lbl2" x="180" y="9" text-anchor="middle" style="fill:var(--bad)">bypass valve open</text>`;
   if(F==='leak')s+=`<path d="M250 60 v-22" style="stroke:var(--ip);stroke-width:3"/><text class="lbl2" x="256" y="70" style="fill:var(--ip)">fuel in</text>`;

   const L=[[40,40],[320,40],[320,110],[40,110],[40,40]],seg=[280,70,280,70],tot=700;
   dots.forEach(d=>{let u=d.u*tot,i=0;while(u>seg[i]){u-=seg[i];i++}const a=L[i],b=L[i+1],k=u/seg[i],x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k;
    s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3" style="fill:${F==='leak'&&i>0?'var(--ip)':'#c9a227'}"/>`});
   s+=`<text class="lbl2" x="40" y="150">gold = oil \u00B7 tank is vented${F==='leak'?' · purple = fuel mixed in':''}</text>`;f.innerHTML=s;
   gP.set(st.p);gT.set(st.T);gQ.set(st.q)}
  const c=root.querySelector('#ol-c');
  const sF=U.seg(c,{label:'Situation',opts:[['none','Normal'],['filter','Filter clogged'],['cooler','HX not cooling'],['leak','HX fuel leak'],['chip','Chip detected'],['lowp','Low oil pressure'],['cold','Cold start']],val:F,on:v=>{F=v;t=0;if(v==='cold'){st.p=90;st.T=30}if(v!=='leak'&&v!=='lowp')st.q=18;say.innerHTML=MSG[v]}});
  say.innerHTML=MSG.none;
  U.loop(dt=>{step(dt);dots.forEach(d=>{d.u=(d.u+dt*.07*(F==='lowp'?.3:1))%1});draw()});
  /* gearbox */
  const g=root.querySelector('#ol-g'),gs=root.querySelector('#ol-gs');let shear=false,ph=0;
  const ACC=['Fuel pump','Oil pumps','Hyd. pump','IDG','Starter'];
  function gdraw(){let s=`<rect x="10" y="20" width="340" height="34" rx="8" style="fill:var(--card);stroke:var(--mute)"/><rect x="20" y="32" width="320" height="10" style="fill:var(--hot);opacity:.7"/><text class="lbl2" x="16" y="15">HP shaft (N2) inside the engine</text>`;
   s+=`<circle cx="120" cy="37" r="9" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:3 2" transform="rotate(${ph} 120 37)"/><text class="lbl2" x="134" y="70">internal gearbox → radial drive shaft</text>`;
   s+=`<line x1="120" y1="46" x2="120" y2="110" style="stroke:var(--ink);stroke-width:4"/>`;
   s+=`<rect x="20" y="110" width="330" height="22" rx="6" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="24" y="125">accessory gearbox (oil-lubricated by engine system)</text>`;
   ACC.forEach((a,i)=>{const x=40+i*64,jam=shear&&i===2;s+=(jam?`<path d="M${x-8} 132 l16 5 M${x-8} 137 l16 -5" style="stroke:var(--bad);stroke-width:3"/>`:'')+`<rect x="${x-26}" y="138" width="56" height="26" rx="5" style="fill:${jam?'var(--bad)':'var(--bg)'};stroke:var(--ink);opacity:${jam?.8:1}"/><text class="lbl2" x="${x+2}" y="155" text-anchor="middle">${a}</text>`});
   g.innerHTML=s}
  const sG=U.seg(root.querySelector('#ol-gc'),{opts:[['ok','Normal'],['jam','Hydraulic pump seizes']],val:'ok',on:v=>{shear=v==='jam';gs.innerHTML=shear?'The seized pump would stop the whole gearbox and harm the engine: the <b>shear neck</b> on its drive breaks instead. The engine keeps running; only that accessory is lost.':'The HP shaft drives the gearbox through an internal gearbox and a radial drive shaft. The gearbox is lubricated by the engine oil system. A supplemental gearbox, where fitted, is driven by the LP shaft at low speed.'}});
  sG.set('ok');
  U.loop(dt=>{ph=(ph+dt*200)%360;gdraw()});
  return{fault(x){sF.set(x)},gear(){sG.set('ok');U.later(()=>g.scrollIntoView({behavior:'smooth',block:'center'}),300)},shear(){sG.set('jam');U.later(()=>g.scrollIntoView({behavior:'smooth',block:'center'}),300)}};
 }
});
}
