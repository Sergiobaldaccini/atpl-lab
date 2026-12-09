/* 021-03-02 · Hydraulic fluids: required properties, mineral vs synthetic (phosphate ester) vs vegetable,
   colours, seal compatibility, no mixing, viscosity vs temperature, health and spill hazards. Indicative. */
{
const U=ATPL.U;
const FL={
 min:{n:'Mineral',col:'#c62828',dye:'red',seal:'synthetic rubber (nitrile)',fire:'flammable (lower flash point)',fp:.45,use:'light aircraft, older types, many helicopters, landing-gear struts'},
 syn:{n:'Synthetic (phosphate ester)',col:'#7b3fbf',dye:'purple',seal:'butyl / ethylene-propylene rubber',fire:'fire-resistant (high flash point)',fp:.9,use:'large transport aeroplanes'},
 veg:{n:'Vegetable (castor based)',col:'#1e63c4',dye:'blue',seal:'natural rubber',fire:'flammable',fp:.35,use:'very old aircraft only'}};
ATPL.add({id:'h-fluids',subj:'021',sub:'021-03-02',n:7,
 title:'Hydraulic fluids: properties, types, never mix',
 short:'Incompressible, thermally stable, anti-corrosive, high flash point, low viscosity; mineral (red) vs synthetic phosphate ester (purple); seal damage with the wrong fluid; irritant and paint stripper',
 weight:'~14%',
 expl:'A good hydraulic fluid must be practically <b>incompressible</b> (to pass force), <b>thermally stable</b>, <b>anti-corrosive</b>, a good <b>lubricant</b>, have a <b>high flash point</b> (hard to set on fire) and a fairly <b>low viscosity</b> that changes little with temperature, so it flows easily and wastes little power. Large transport aeroplanes use <b>synthetic phosphate-ester</b> fluid (dyed <b>purple</b>), which is fire-resistant; light aircraft use <b>mineral</b> fluid (dyed <b>red</b>). Each system is built for <b>one</b> fluid, with seals made for it: the wrong fluid makes the seals swell or break down. <b>Never mix</b> them. Phosphate-ester fluid is an <b>eye and skin irritant</b> and attacks paint, so spills are cleaned at once.',
 traps:[
  {q:'Required properties: thermal stability, anti-corrosive, high flash point, low (and stable) viscosity, incompressible, low volatility.',
   a:'<span class="no">Trap:</span> “high compressibility”, “high volatility”, “low flash point”, “high viscosity for good lubrication”.',
   show:s=>s.props()},
  {q:'Viscosity should be LOW, to minimise power consumption and resistance to flow.',
   a:'Cold makes it thicker: that is why a cold system is sluggish. Drag the temperature down.',
   show:s=>s.cold()},
  {q:'Different hydraulic fluids must not be mixed, and only the fluid the system is certified for may be used.',
   a:'Mineral fluid in a system designed for synthetic (phosphate ester) fluid → <b>seal damage</b> and leaks. <span class="no">Trap:</span> “they can be mixed if the aircraft is certified for both”.',
   show:s=>s.wrong()},
  {q:'Colours: mineral = red, phosphate ester (e.g. Skydrol type) = purple, vegetable = blue.',
   a:'<span class="no">Trap:</span> “mineral fluid is dyed purple”.',
   show:s=>s.pick('min')},
  {q:'Hazards: irritating to skin and eyes. Spills must be cleaned up quickly: phosphate ester attacks paint and finishes, and bare metal then corrodes.',
   a:'Hydraulic fluid is not used in the engine lubrication system.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="hf-f" viewBox="0 0 360 170" role="img" aria-label="Fluid, seal and viscosity"></svg></div>
  <div class="card"><div class="bars" id="hf-b"></div></div><p class="say" id="hf-say"></p><div class="ctls" id="hf-c"></div>`;
  const f=root.querySelector('#hf-f'),b=root.querySelector('#hf-b'),say=root.querySelector('#hf-say');
  let sys='syn',fill='syn',temp=40,dmg=0,ph=0;
  const visc=t=>Math.min(1,.18*Math.exp(-(t-40)/38));// relative
  function draw(){const F=FL[fill],S=FL[sys],bad=fill!==sys;
   if(bad)dmg=Math.min(1,dmg+.004);else dmg=Math.max(0,dmg-.02);
   const v=visc(temp);let s='';
   s+=`<rect x="20" y="40" width="200" height="60" rx="6" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><rect x="22" y="42" width="196" height="56" style="fill:${F.col};opacity:.55"/>`;
   const spd=.9*(1-v);for(let i=0;i<6;i++){const x=22+((ph*spd*200+i*33)%196);s+=`<circle cx="${x}" cy="${70+((i%3)-1)*12}" r="3" style="fill:#fff;opacity:.8"/>`}
   // piston + seal
   const sw=dmg*8;s+=`<rect x="230" y="34" width="20" height="72" style="fill:var(--ink)"/><rect x="${226-sw/2}" y="${40-sw/2}" width="${28+sw}" height="${8+sw}" rx="4" style="fill:${dmg>.5?'var(--bad)':'var(--pt)'}"/><rect x="${226-sw/2}" y="${92-sw/2}" width="${28+sw}" height="${8+sw}" rx="4" style="fill:${dmg>.5?'var(--bad)':'var(--pt)'}"/>`;
   if(dmg>.6)for(let i=0;i<3;i++)s+=`<circle cx="${262+i*8}" cy="${110+((ph*80+i*15)%40)}" r="3" style="fill:${F.col}"/>`;
   s+=`<text class="lbl2" x="20" y="30">fluid in the system: ${F.n} (${F.dye})</text><text class="lbl2" x="226" y="128">seals for: ${S.n.split(' ')[0].toLowerCase()}</text><text class="lbl2" x="20" y="122">flow ${v<.25?'easy':v<.6?'sluggish':'very sluggish'} at ${temp}°C</text>`;
   s+=`<text class="lbl2" x="20" y="150">${F.use}</text>`;
   f.innerHTML=s;
   b.innerHTML=[['Viscosity (want: low)',v,v<.3?'--good':'--bad'],['Flash point (want: high)',F.fp,F.fp>.6?'--good':'--hot'],['Compressibility (want: ~0)',.03,'--good'],['Seal condition',1-dmg,dmg>.5?'--bad':'--good']].map(([t,x,cl])=>`<div class="bar"><span><span>${t}</span><b>${Math.round(x*100)}%</b></span><div><s style="width:${Math.max(2,x*100)}%;background:var(${cl})"></s></div></div>`).join('');
   say.innerHTML=bad?`<span class="no">Wrong fluid</span>: ${F.n.toLowerCase()} fluid in a system with seals for ${S.n.toLowerCase()} fluid → seals swell / soften → <b>leaks and seal failure</b>.`
    :temp<0?'Cold fluid is much more viscous: more power needed, slower movement.'
    :`${F.n} fluid, dyed <b>${F.dye}</b>, ${F.fire}. Seals: ${F.seal}.`}
  const c=root.querySelector('#hf-c');
  const sS=U.seg(c,{label:'System designed for',opts:[['syn','Synthetic (purple)'],['min','Mineral (red)']],val:sys,on:v=>{sys=v}});
  const sF=U.seg(c,{label:'Fluid put in',opts:[['syn','Synthetic'],['min','Mineral'],['veg','Vegetable']],val:fill,on:v=>{fill=v}});
  const sT=U.slider(c,{label:'Fluid temperature',min:-40,max:100,step:5,val:temp,fmt:v=>v+' °C',on:v=>{temp=v}});
  U.loop(dt=>{ph=(ph+dt*.5)%10;draw()});
  return{
   props(){sS.set('syn');sF.set('syn');sT.set(40);U.later(()=>b.scrollIntoView({behavior:'smooth',block:'center'}),200)},
   cold(){sS.set('syn');sF.set('syn');sT.set(60);U.later(()=>sT.to(-40,3000),600)},
   wrong(){sS.set('syn');sF.set('syn');dmg=0;U.later(()=>sF.set('min'),1000)},
   pick(t){sS.set(t);sF.set(t);U.later(()=>sS.set('syn'),2500);U.later(()=>sF.set('syn'),2500)}
  };
 }
});
}
