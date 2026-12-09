/* 021-06-03 \u00b7 Vapour-cycle cooling (closed refrigerant loop: compressor, condenser, expansion valve, evaporator)
   and piston-aircraft heating (exhaust shroud heat exchanger, CO risk). Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'pn-vapour',subj:'021',sub:'021-06-03',n:5,
 title:'Vapour cycle cooling and piston-aircraft heating',
 short:'Closed refrigerant (freon) loop: compressor, condenser, expansion valve, evaporator; exhaust-shroud cabin heater and carbon monoxide',
 weight:'~5%',
 expl:'A <b>vapour cycle</b> system works like a home fridge. A <b>refrigerant</b> (a freon-type fluid) circulates in a <b>closed loop</b>. The <b>compressor</b> squeezes the vapour, making it hot; in the <b>condenser</b> outside air (ram air or a fan) takes that heat away and the vapour turns liquid. The liquid passes an <b>expansion valve</b>, its pressure drops, and in the <b>evaporator</b> it boils, taking heat from the cabin air blown across it. Used mainly on smaller and piston aircraft. Those aircraft heat the cabin with a <b>shroud around the exhaust</b>: outside air is warmed by the hot pipe and ducted to the cabin; a crack in the exhaust can let <b>carbon monoxide</b> in.',
 traps:[
  {q:'A typical refrigerant in a vapour cycle system is freon (a fluorocarbon), not water, helium or nitrogen.',
   a:'It must boil at low temperature at a convenient pressure: that is why a refrigerant is used.',
   show:s=>s.vc()},
  {q:'Heat is absorbed from the cabin air in the evaporator (the liquid boils) and rejected outside in the condenser (the vapour condenses).',
   a:'<span class="no">Trap:</span> swapping the two. The condenser is the hot one, cooled by ram air or a fan.',
   show:s=>s.vc()},
  {q:'The refrigerant loop is closed: no bleed air is needed. It only needs power for the compressor and outside air for the condenser.',
   a:'That is why it suits piston aircraft, which have no bleed air.',
   show:s=>s.vc()},
  {q:'Piston aircraft cabin heat usually comes from the exhaust: a heat exchanger (shroud/muff) around the exhaust pipe heats outside air.',
   a:'Not from bleed air or the turbocharger compressor. Open the cabin heat valve and watch the warm air.',
   show:s=>s.heat()},
  {q:'A crack in the exhaust inside the shroud lets carbon monoxide into the cabin with the heat: close the cabin heat, open fresh air.',
   a:'CO is colourless and odourless; a CO detector warns the crew.',
   show:s=>s.co()}
 ],
 build(root){
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  root.innerHTML=`<div class="fig eng"><svg id="vc-f" viewBox="0 0 360 220" role="img" aria-label="Vapour cycle or exhaust heater"></svg></div>
  <div class="kv" id="vc-k"></div><p class="say" id="vc-say"></p><div class="ctls" id="vc-c"></div>`;
  const f=root.querySelector('#vc-f'),k=root.querySelector('#vc-k'),say=root.querySelector('#vc-say');
  let view='vc',comp=true,heat=60,crack=false,ph=0,cab=30,co=0;
  function step(dt){
   if(view==='vc'){const eq=comp?18:30;cab+=(eq-cab)*dt*.4;co=Math.max(0,co-dt*5)}
   else{const eq=5+heat/100*20;cab+=(eq-cab)*dt*.4;co=crack&&heat>0?Math.min(100,co+dt*heat/8):Math.max(0,co-dt*8)}}
  function draw(){
   const o=(ph*(comp?28:0))%16;let s='';
   if(view==='vc'){
    // loop: compressor bottom-left, condenser top-left (outside), expansion valve top-right, evaporator bottom-right (cabin)
    s+=`<rect x="4" y="4" width="160" height="212" rx="10" style="fill:var(--hot);fill-opacity:.05;stroke:var(--line)"/><text class="lbl2" x="10" y="18">outside / ram air</text><rect x="196" y="4" width="160" height="212" rx="10" style="fill:var(--cold);fill-opacity:.05;stroke:var(--line)"/><text class="lbl2" x="202" y="18">cabin air</text>`;
    const seg=[['M80 170 V60','var(--hot)'],['M80 60 H280','#e08a2c'],['M280 60 V170','var(--cold)'],['M280 170 H80','var(--ip)']];
    seg.forEach(([d,c])=>s+=`<path d="${d}" style="fill:none;stroke:${c};stroke-width:6;stroke-dasharray:10 6;stroke-dashoffset:${-o}"/>`);
    s+=`<circle cx="80" cy="170" r="20" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl" x="80" y="175" text-anchor="middle">C</text><text class="lbl2" x="80" y="205" text-anchor="middle">compressor ${comp?'ON':'OFF'}</text>`;
    s+=`<rect x="50" y="40" width="60" height="40" rx="4" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="80" y="64" text-anchor="middle">condenser</text>`;
    if(comp)s+=`<text class="lbl" x="20" y="100" style="fill:var(--hot)">heat out \u2196</text>`;
    s+=`<path d="M270 40 l20 0 l-20 20 l20 0z" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="300" y="44">expansion</text><text class="lbl2" x="300" y="56">valve</text>`;
    s+=`<rect x="250" y="150" width="60" height="40" rx="4" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="280" y="174" text-anchor="middle">evaporator</text>`;
    if(comp)s+=`<text class="lbl" x="212" y="130" style="fill:var(--cold)">heat in from cabin \u2198</text>`;
    s+=`<text class="lbl2" x="86" y="120">hot vapour</text><text class="lbl2" x="180" y="54" text-anchor="middle">liquid (high P)</text><text class="lbl2" x="274" y="120" text-anchor="end">cold liquid (low P)</text><text class="lbl2" x="180" y="186" text-anchor="middle">vapour (low P)</text>`;
   }else{
    // exhaust shroud heater
    s+=`<rect x="10" y="30" width="80" height="60" rx="8" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl" x="50" y="64" text-anchor="middle">ENGINE</text>`;
    s+=`<path d="M90 70 H340" style="stroke:var(--hot);stroke-width:12"/><text class="lbl2" x="300" y="92">exhaust</text>`;
    s+=`<rect x="140" y="56" width="110" height="28" rx="10" style="fill:none;stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="195" y="50" text-anchor="middle">shroud (muff)</text>`;
    if(crack)s+=`<path d="M190 64 l6 6 l-4 4 l6 6" style="fill:none;stroke:var(--bad);stroke-width:3"/>`;
    s+=`<path d="M120 20 H150 V56" style="fill:none;stroke:var(--cold);stroke-width:4"/><text class="lbl2" x="100" y="16">ram air in</text>`;
    const hv=heat/100;s+=`<path d="M230 84 V150 H330" style="fill:none;stroke:${hv?'#e08a2c':'var(--line)'};stroke-width:${2+hv*5};stroke-dasharray:9 6;stroke-dashoffset:${-(ph*25*hv)%15}"/>`;
    s+=`<rect x="220" y="110" width="20" height="14" style="fill:${hv?'var(--good)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="246" y="121">cabin heat valve ${heat}%</text>`;
    s+=`<rect x="250" y="150" width="100" height="56" rx="10" style="fill:var(--cold);fill-opacity:.1;stroke:var(--ink)"/><text class="lbl" x="300" y="176" text-anchor="middle">cabin</text>`;
    if(co>20)s+=`<rect x="20" y="160" width="190" height="26" rx="6" style="fill:var(--bad)"/><text class="lbl" x="115" y="178" text-anchor="middle" style="fill:#fff">CO DETECTOR ALERT</text>`;
   }
   f.innerHTML=s;
   k.innerHTML=`<div><small>Cabin temp</small><b>${cab.toFixed(1)}<i>\u00b0C</i></b></div><div><small>${view==='vc'?'Outside air':'Outside air'}</small><b>${view==='vc'?32:0}<i>\u00b0C</i></b></div><div><small>${view==='vc'?'Bleed air used':'CO level'}</small><b class="${co>20?'dn':''}">${view==='vc'?'none':Math.round(co)}</b></div>`;
   say.innerHTML=view==='vc'?(comp?'Compressor running: refrigerant boils in the <b>evaporator</b> (takes heat from cabin air) and condenses in the <b>condenser</b> (gives heat to outside air). Closed loop, no bleed air.':'Compressor off: the refrigerant stops circulating, no cooling.')
    :(co>20?'<span class="no">Carbon monoxide!</span> The cracked exhaust leaks into the shroud air. Cabin heat OFF, fresh air vents OPEN, land as soon as possible.':heat?'Outside air flows round the hot exhaust pipe inside the shroud and is ducted to the cabin.':'Cabin heat valve closed: the warm shroud air is dumped overboard.');}
  const c=root.querySelector('#vc-c');
  const sV=U.seg(c,{label:'System',opts:[['vc','Vapour cycle (cooling)'],['ex','Exhaust heater (piston)']],val:'vc',on:v=>{view=v;cab=v==='vc'?30:5}});
  const sC=U.seg(c,{label:'Vapour cycle compressor',opts:[['1','On'],['0','Off']],val:'1',on:v=>{comp=v==='1'}});
  const sH=U.slider(c,{label:'Cabin heat valve',min:0,max:100,step:10,val:heat,fmt:v=>v+' %',on:v=>{heat=v}});
  const sK=U.seg(c,{label:'Exhaust condition',opts:[['0','Sound'],['1','Cracked']],val:'0',on:v=>{crack=v==='1'}});
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  return{
   vc(){clr();sV.set('vc');sC.set('0');L(()=>sC.set('1'),900)},
   heat(){clr();sV.set('ex');sK.set('0');sH.set(0);L(()=>sH.to(80,1200),700)},
   co(){clr();sV.set('ex');sK.set('0');sH.set(80);L(()=>sK.set('1'),800);L(()=>sH.to(0,1200),6000)}
  };
 }
});
}
