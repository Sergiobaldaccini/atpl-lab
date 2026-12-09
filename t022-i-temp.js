/* 022-01-02 \u00b7 Temperature sensing: thermocouple (EMF proportional to hot-cold junction difference, K type ~41 uV/degC,
   cold-junction compensation), resistance thermometer (metal RTD, R rises with T, needs power), units C/K/F. Indicative. */
{
const U=ATPL.U;
ATPL.add({id:'i-temp',subj:'022',sub:'022-01-02',n:2,
 title:'Temperature: thermocouple and resistance probe',
 short:'Thermocouple EMF depends on the DIFFERENCE between hot and cold junction (EGT, no power needed); resistance probe: R rises with T; K = C + 273, F = 1.8 C + 32',
 weight:'~10%',
 expl:'A <b>thermocouple</b> is two different metals (e.g. chromel and alumel) joined at a <b>hot junction</b> in the gas and a <b>cold junction</b> at the instrument. It makes a small voltage (millivolts) <b>proportional to the temperature difference</b> between the two junctions, with no power supply. If the cold junction is kept constant (or electronically <b>compensated</b>), the millivoltmeter can be marked directly in \u00b0C: that is how <b>EGT</b> and CHT are measured. A <b>resistance thermometer</b> is a metal wire whose <b>resistance rises</b> with temperature; it needs electrical power and is used for lower temperatures (oil, fuel, air).',
 traps:[
  {q:'Thermocouple: the voltage is directly proportional to the temperature DIFFERENCE between hot and cold junction. Used for exhaust gas temperature (turbojets, and for setting mixture on piston engines with EGT).',
   a:'<span class="no">Trap:</span> \u201cmetal whose resistance increases\u201d, \u201ccapacitor\u201d, \u201cexpansion of metal parts\u201d. Heat the hot junction and watch the mV rise.',
   show:s=>s.heat()},
  {q:'The meter can be graduated directly in temperature only if the COLD junction temperature is kept constant (or compensated).',
   a:'Without compensation, warming the cold junction makes the EGT read LOW although the gas is just as hot.',
   show:s=>s.cold()},
  {q:'Resistance thermometer (metal wire): resistance increases with temperature; it needs a power supply (often a ratiometer, so the reading does not depend on supply voltage). Used for oil, fuel and air temperature.',
   a:'Two different principles: thermocouple = self-generated EMF; resistance probe = powered, resistance changes.',
   show:s=>s.rtd()},
  {q:'Units: K = \u00b0C + 273, \u00b0F = \u00b0C \u00d7 1.8 + 32. So 0 \u00b0C = 273 K, 15 \u00b0C = 288 K = 59 \u00b0F, 20 \u00b0C = 68 \u00b0F.',
   a:'<span class="no">Trap:</span> \u201cC = K + 273\u201d (wrong way round) and \u201c15 \u00b0C = 273 K\u201d.',
   show:s=>s.units()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tp-f" viewBox="0 0 360 190" role="img" aria-label="Temperature sensor"></svg></div>
  <div class="kv" id="tp-k"></div><p class="say" id="tp-say"></p><div class="ctls" id="tp-c"></div>`;
  const f=root.querySelector('#tp-f'),k=root.querySelector('#tp-k'),say=root.querySelector('#tp-say');
  let typ='tc',Th=600,Tc=20,comp=false;
  function draw(){let s='',ind,m;
   if(typ==='tc'){const emf=.041*(Th-Tc);ind=comp?Th:20+(Th-Tc);
    s+=`<rect x="10" y="40" width="110" height="110" rx="10" style="fill:var(--hot);opacity:${.15+Th/1600}"/><text class="lbl2" x="16" y="34">exhaust gas</text>`;
    s+=`<path d="M70 95 H230" style="stroke:#c9a227;stroke-width:4"/><path d="M70 105 H230" style="stroke:var(--cold);stroke-width:4"/><circle cx="70" cy="100" r="8" style="fill:var(--hot);stroke:var(--ink)"/><text class="lbl" x="56" y="132">hot junction</text>`;
    s+=`<text class="lbl2" x="120" y="88">chromel</text><text class="lbl2" x="120" y="122">alumel</text>`;
    s+=`<circle cx="230" cy="100" r="7" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="196" y="140">cold junction ${Math.round(Tc)}\u00b0C</text>`;
    s+=`<rect x="250" y="55" width="100" height="90" rx="10" style="fill:var(--panel)"/><text x="300" y="92" text-anchor="middle" style="font:700 24px 'Barlow Condensed';fill:${comp||Tc===20?'#43d27a':'#f2b630'}">${Math.round(ind)}</text><text x="300" y="112" text-anchor="middle" style="font:500 11px Barlow;fill:#9aa6b3">EGT \u00b0C</text><text x="300" y="132" text-anchor="middle" style="font:500 11px Barlow;fill:#9aa6b3">${emf.toFixed(1)} mV</text>`;
    k.innerHTML=`<div><small>Real gas</small><b>${Math.round(Th)}<i>\u00b0C</i></b></div><div><small>EMF</small><b>${emf.toFixed(1)}<i>mV</i></b></div><div><small>Indicated</small><b class="${Math.abs(ind-Th)>5?'dn':''}">${Math.round(ind)}<i>\u00b0C</i></b></div>`;
    m=Math.abs(ind-Th)>5?`Cold junction at ${Math.round(Tc)} \u00b0C, no compensation: the difference (and the mV) is smaller, so EGT reads <span class="no">${Math.round(Th-ind)} \u00b0C low</span>.`:`No power supply: the junctions themselves make ${emf.toFixed(1)} mV, proportional to <b>hot minus cold</b>.`}
   else{const R=100*(1+.00385*Th);ind=Th;
    s+=`<rect x="20" y="60" width="160" height="70" rx="10" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="26" y="52">oil / fuel / air</text>`;
    let z='M40 95';for(let i=0;i<10;i++)z+=` l7 -12 l7 24 l0 -12`;s+=`<path d="${z}" style="fill:none;stroke:var(--hot);stroke-width:2.5"/><text class="lbl2" x="100" y="124" text-anchor="middle">platinum wire</text>`;
    s+=`<path d="M180 95 H250" style="stroke:var(--ink);stroke-width:2"/><rect x="250" y="55" width="100" height="90" rx="10" style="fill:var(--panel)"/><text x="300" y="92" text-anchor="middle" style="font:700 24px 'Barlow Condensed';fill:#43d27a">${Math.round(Th)}</text><text x="300" y="112" text-anchor="middle" style="font:500 11px Barlow;fill:#9aa6b3">\u00b0C</text><text x="300" y="132" text-anchor="middle" style="font:500 11px Barlow;fill:#9aa6b3">${R.toFixed(0)} \u03a9</text>`;
    s+=`<text class="lbl2" x="190" y="170">28 V supply (ratiometer)</text>`;
    k.innerHTML=`<div><small>Temperature</small><b>${Math.round(Th)}<i>\u00b0C</i></b></div><div><small>Resistance</small><b>${R.toFixed(0)}<i>\u03a9</i></b></div><div><small>Power</small><b>needed</b></div>`;
    m=`Hotter wire \u2192 <b>higher resistance</b> (${R.toFixed(0)} \u03a9). Needs a power supply; suited to oil, fuel and air temperatures.`}
   f.innerHTML=s;
   m+=`<br>${Math.round(Th)} \u00b0C = <b>${Math.round(Th+273)} K</b> = <b>${Math.round(Th*1.8+32)} \u00b0F</b>`;say.innerHTML=m}
  const c=root.querySelector('#tp-c');
  const sT=U.seg(c,{label:'Sensor',opts:[['tc','Thermocouple (EGT)'],['rtd','Resistance probe (oil)']],val:typ,on:v=>{typ=v;draw()}});
  const sH=U.slider(c,{label:'Measured temperature',min:-50,max:1000,step:1,val:Th,fmt:v=>v+' \u00b0C',on:v=>{Th=v;draw()}});
  const sC=U.slider(c,{label:'Cold junction temperature',min:0,max:60,val:20,fmt:v=>v+' \u00b0C',on:v=>{Tc=v;draw()}});
  const sK=U.seg(c,{label:'Cold junction compensation',opts:[['0','None'],['1','Compensated']],val:'0',on:v=>{comp=v==='1';draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=t=>{clr();sT.set(t);sC.set(20);sK.set('0')};
  return{
   heat(){base('tc');sH.set(150);L(()=>sH.to(750,2200),500)},
   cold(){base('tc');sH.set(700);L(()=>sC.to(60,1500),800);L(()=>sK.set('1'),3500)},
   rtd(){base('rtd');sH.set(20);L(()=>sH.to(140,2000),500)},
   units(){base('rtd');sH.set(15);L(()=>sH.set(20),2500);L(()=>sH.set(0),5000)}
  };
 }
});
}
