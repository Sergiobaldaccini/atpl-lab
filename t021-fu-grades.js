/* 021-08 \u00b7 Fuel grades: AVGAS colours, MOGAS, Jet A / Jet A-1 / Jet B freeze and flash points,
   density and temperature, FSII additive (ice crystals from water vs wax). Indicative values. */
{
const U=ATPL.U;
const FU={
 ll:{n:'AVGAS 100LL',col:'#2f7fe0',fz:-58,fl:-40,d:.72,kind:'avgas',note:'Blue. Low-lead AVGAS for piston engines.'},
 a100:{n:'AVGAS 100',col:'#2fae55',fz:-58,fl:-40,d:.72,kind:'avgas',note:'Green. High-lead AVGAS for piston engines.'},
 mog:{n:'MOGAS',col:'#d9b84c',fz:-60,fl:-43,d:.74,kind:'avgas',note:'Car petrol: more volatile than AVGAS, so a higher risk of vapour lock and carburettor icing.'},
 ja:{n:'Jet A',col:'#e3cf8c',fz:-40,fl:38,d:.80,kind:'jet',note:'Kerosene, used mainly in the USA. Same as Jet A-1 but warmer freezing point.'},
 ja1:{n:'Jet A-1',col:'#e8d79a',fz:-47,fl:38,d:.80,kind:'jet',note:'Kerosene: the standard civil jet fuel worldwide. Clear to straw coloured.'},
 jb:{n:'Jet B',col:'#dccb95',fz:-50,fl:-20,d:.76,kind:'jet',note:'Wide-cut (naphtha + kerosene): best in extreme cold, but far more volatile (fire risk).'}};
ATPL.add({id:'fu-grades',subj:'021',sub:'021-08',n:1,
 title:'Fuel grades: AVGAS, Jet A, Jet A-1, Jet B',
 short:'Colours of AVGAS, freezing (waxing) and flash points of jet fuels, density 0.8 kg/l, what additives do and don\u2019t do',
 weight:'~25%',
 expl:'Piston engines burn <b>AVGAS</b> (petrol), identified by colour: <b>100LL blue</b>, 100 green. Turbines burn <b>kerosene</b>: <b>Jet A-1</b> (the world standard) and Jet A (USA) only differ in how cold they can get before <b>wax crystals</b> form (the <b>freezing point</b>): \u221247 \u00b0C for A-1, \u221240 \u00b0C for A. <b>Jet B</b> is a <b>wide-cut</b> mix of kerosene and petrol: it stays liquid even colder, but it gives off ignitable vapour at much lower temperatures (low <b>flash point</b>). Kerosene weighs about <b>0.8 kg per litre</b>, less when warm. Additives such as <b>FSII</b> stop the water in the fuel forming ice crystals; they do not lower the wax point.',
 traps:[
  {q:'Freezing (waxing) points: Jet A about \u221240 \u00b0C, Jet A-1 \u221247 \u00b0C, Jet B about \u221250 \u00b0C (some textbooks write \u221260 \u00b0C). From warmest to coldest: Jet A, Jet A-1, Jet B.',
   a:'So Jet A freezes at a <b>higher</b> temperature than Jet B, and Jet B is the fuel for extremely cold operations. Set \u221245 \u00b0C and switch fuel: only Jet A waxes.',
   show:s=>s.cycle(['ja','ja1','jb'],-45)},
  {q:'Flash point: Jet A and Jet A-1 at least +38 \u00b0C; Jet B, being wide-cut, far lower (around \u221220 \u00b0C). Jet A\u2019s flash point is therefore higher than Jet B\u2019s.',
   a:'At 0 \u00b0C the vapour above Jet B (and above any AVGAS) can be ignited, the vapour above Jet A-1 cannot. That is why kerosene is the safer fuel.',
   show:s=>s.cycle(['ja1','jb','ll'],0)},
  {q:'Jet A-1 in numbers: freezing point \u221247 \u00b0C, minimum flash point +38 \u00b0C, density at 15 \u00b0C 775\u2013840 kg/m\u00b3 (specific gravity about 0.8, i.e. 0.8 kg/l).',
   a:'The SI unit of density is <b>kg/m\u00b3</b>. <span class="no">Trap:</span> 0.72 is AVGAS, 1.0 is water, \u221260 \u00b0C is not A-1.',
   show:s=>s.set('ja1',15,10000)},
  {q:'AVGAS colours: 100LL blue, 100 green (old grade 80 red). AVGAS is for reciprocating (piston) engines, never for turbines.',
   a:'Jet fuel is clear to straw coloured. MOGAS (car petrol) is more volatile: higher risk of vapour lock and carburettor icing.',
   show:s=>s.cycle(['ll','a100','mog'],15)},
  {q:'Additives in turbine fuel (FSII, fuel system icing inhibitor) prevent the water dissolved in the fuel from forming ice crystals. They do not change the freezing (waxing) point of the fuel itself.',
   a:'<span class="no">Trap:</span> \u201cadditives prevent waxing\u201d, \u201craise the flash point\u201d. Others: anti-static, anti-oxidant, biocide. Watch: FSII clears the ice at \u221220 \u00b0C, but at \u221250 \u00b0C the wax is still there.',
   show:s=>s.fsii()},
  {q:'Mass = volume \u00d7 density. The same 10 000 litres weigh more when the fuel is cold (denser) and less when it is warm.',
   a:'This is why a gauge that only measures volume is not enough for planning: fuel is planned in kg.',
   show:s=>s.dens()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fg-f" viewBox="0 0 360 210" role="img" aria-label="Fuel sample and thermometer"></svg></div>
  <div class="kv" id="fg-k"></div><p class="say" id="fg-say"></p><div class="ctls" id="fg-c"></div>`;
  const f=root.querySelector('#fg-f'),k=root.querySelector('#fg-k'),say=root.querySelector('#fg-say');
  let F='ja1',T=15,V=10000,fsii=false,water=true,ph=0;
  const ty=t=>190-(t+70)/130*170;
  function draw(){const fu=FU[F];let s='';
   const wax=T<=fu.fz,ign=T>=fu.fl,ice=fu.kind==='jet'&&T<0&&water&&!fsii;
   s+=`<rect x="30" y="40" width="160" height="150" rx="10" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
   s+=`<rect x="32" y="90" width="156" height="98" rx="8" style="fill:${fu.col};opacity:.85"/>`;
   for(let i=0;i<5;i++){const x=50+i*30,y=82-((ph*20+i*9)%30);s+=`<path d="M${x} ${y} q5 -6 0 -12" style="fill:none;stroke:${ign?'var(--hot)':'var(--mute)'};stroke-width:2;opacity:.8"/>`}
   if(ign)s+=`<path d="M110 70 q-14 -14 0 -34 q14 20 0 34Z" style="fill:var(--hot)"/>`;
   if(wax)for(let i=0;i<22;i++){const x=40+(i*37)%140,y=100+(i*23)%80;s+=`<path d="M${x-4} ${y}h8M${x} ${y-4}v8" style="stroke:#fff;stroke-width:2.2"/>`}
   if(ice)for(let i=0;i<9;i++){const x=48+(i*53)%130,y=120+(i*29)%60;s+=`<rect x="${x}" y="${y}" width="6" height="6" transform="rotate(45 ${x+3} ${y+3})" style="fill:#7cc8ff;stroke:#1d6fa8"/>`}
   s+=`<text class="lbl" x="110" y="30" text-anchor="middle">${fu.n}</text>`;
   s+=`<rect x="262" y="18" width="16" height="174" rx="8" style="fill:var(--card);stroke:var(--ink)"/><rect x="265" y="${ty(T)}" width="10" height="${190-ty(T)}" rx="5" style="fill:var(--bad)"/>`;
   [[fu.fl,'flash '+fu.fl+'\u00b0','var(--hot)'],[fu.fz,'freeze '+fu.fz+'\u00b0','var(--cold)']].forEach(([t,l,c])=>{s+=`<line x1="236" x2="290" y1="${ty(t)}" y2="${ty(t)}" style="stroke:${c};stroke-width:2.5"/><text class="lbl2" x="294" y="${ty(t)+4}" style="fill:${c}">${l}</text>`});
   s+=`<text class="lbl" x="232" y="${ty(T)+4}" text-anchor="end">${T}\u00b0C</text>`;
   f.innerHTML=s;
   const d=fu.d-0.00072*(T-15),m=V*d;
   k.innerHTML=`<div><small>Density at ${T}\u00b0C</small><b>${d.toFixed(3)}<i>kg/l</i></b></div><div><small>Mass</small><b>${U.fmtN(m)}<i>kg</i></b></div><div><small>State</small><b class="${wax||ice?'dn':''}">${wax?'wax':ice?'ice xtals':'liquid'}</b></div>`;
   let msg=`<b>${fu.n}</b>: ${fu.note} `;
   msg+=wax?`Below its freezing point (${fu.fz} \u00b0C): <span class="no">wax crystals</span> can block filters. `:'';
   msg+=ice?'Water in the fuel is freezing into <span class="no">ice crystals</span> (no FSII). ':'';
   msg+=ign?`Above its flash point (${fu.fl} \u00b0C): the vapour can be <b>ignited</b> by a flame.`:`Below its flash point (${fu.fl} \u00b0C): the vapour is too lean to ignite.`;
   say.innerHTML=msg}
  const c=root.querySelector('#fg-c');
  const sF=U.seg(c,{label:'Fuel',opts:Object.entries(FU).map(([k2,v])=>[k2,v.n]),val:F,on:v=>{F=v}});
  const sT=U.slider(c,{label:'Fuel temperature',min:-70,max:60,step:1,val:T,fmt:v=>v+' \u00b0C',on:v=>{T=v}});
  const sV=U.slider(c,{label:'Volume loaded',min:1000,max:20000,step:500,val:V,fmt:v=>U.fmtN(v)+' l',on:v=>{V=v}});
  const sA=U.seg(c,{label:'Additive FSII (anti-icing)',opts:[['0','Without'],['1','With FSII']],val:'0',on:v=>{fsii=v==='1'}});
  U.loop(dt=>{ph+=dt;draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   set(fu,t,v){clr();sF.set(fu);sT.set(t);if(v)sV.set(v)},
   cycle(list,t){clr();sA.set('1');sT.set(t);list.forEach((x,i)=>L(()=>sF.set(x),i*2600))},
   fsii(){clr();sF.set('ja1');sA.set('0');sT.set(-20);L(()=>sA.set('1'),2500);L(()=>sT.to(-52,1500),5000)},
   dens(){clr();sF.set('ja1');sA.set('1');sV.set(10000);sT.set(-20);L(()=>sT.to(40,3000),1200)}
  };
 }
});
}
