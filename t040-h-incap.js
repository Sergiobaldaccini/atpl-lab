/* 040-02-03 Incapacitation, fume events, lifestyle. Incapacitation: obvious (sudden) vs subtle/insidious (gradual,
   pilot may not notice, colleague may miss it -> most dangerous); most frequent in-flight cause: acute
   gastrointestinal upset; in a multi-crew aircraft the other pilot FIRST takes control, then incapacitation
   procedure, declare emergency, land at nearest suitable aerodrome. Fume event: contaminants (engine oil, hydraulic
   fluid, de-icing fluid) entering the bleed air used for air conditioning; symptoms mainly irritation of eyes, nose
   and airways, possibly gastrointestinal upset. Hazardous materials: hydraulic fluid irritates eyes/skin; mercury is
   toxic and corrodes aluminium; burning insulation/furnishings give toxic smoke.
   Lifestyle: BMI = kg/m2; >= 25 overweight, >= 30 obese; obesity -> hypertension, type 2 diabetes, coronary disease,
   sleep apnoea, arthritis/back pain. Type 2 diabetes: adulthood, risk obesity/genes/inactivity; may continue to
   fly with restrictions depending on control. CHD risks: hypertension, smoking, high cholesterol, obesity, age,
   diabetes, inactivity. Heat: sweating + vasodilation. Hypoglycaemia: regular balanced meals. Anaemia: mostly iron
   deficiency (also malaria), dizziness/fatigue. Back pain: use lumbar support, keep fit, lose weight. */
{
const U=ATPL.U;
ATPL.add({id:'hh-incap',subj:'040',sub:'040-02-03',n:7,
 title:'Incapacitation, fume events and lifestyle',
 short:'Insidious incapacitation is the most dangerous; first take control; fumes come with the bleed air; BMI 30 = obese',
 weight:'~18%',
 expl:'A pilot can become unable to fly suddenly (fainting, heart attack) or <b>slowly and quietly</b> (hypoxia, low blood sugar, a creeping illness). The <b>slow, insidious</b> kind is the most dangerous because nobody notices, sometimes not even the pilot. The most common cause is a <b>stomach upset</b>. The other pilot\u2019s first job is always to <b>fly the aircraft</b>. Long-term health matters too: a <b>body mass index (BMI) of 30</b> or more is obesity, which brings high blood pressure, type 2 diabetes, heart disease and sleep apnoea.',
 traps:[
  {q:'Insidious (subtle, gradual) incapacitation is the most dangerous: it may go unnoticed by the other pilot. Ask a question twice without a proper answer: suspect incapacitation.',
   a:'The most frequent in-flight cause is acute gastrointestinal upset, not heart disease.',
   show:s=>s.inc('slow')},
  {q:'If the other pilot becomes incapacitated: FIRST take control and fly the aircraft; then the crew incapacitation procedure, declare an emergency, land at the nearest suitable aerodrome.',
   a:'Calling the cabin crew or informing ATC comes after control is secured.',
   show:s=>s.inc('fast')},
  {q:'A fume event: oil, hydraulic fluid or de-icing fluid gets into the bleed air that feeds the air conditioning. Typical symptoms: irritated eyes, nose and airways, sometimes stomach upset.',
   a:'Hydraulic fluid irritates eyes and skin; mercury is toxic and corrodes aluminium; burning insulation and furnishings release toxic smoke.',
   show:s=>s.fume()},
  {q:'BMI = mass (kg) \u00f7 height\u00b2 (m). 25 or more = overweight, 30 or more = obese. Obesity: high blood pressure, type 2 diabetes, coronary disease, sleep apnoea, joint and back problems.',
   a:'Type 2 diabetes: risk factors obesity, genes, lack of exercise; it usually appears in adults. A diabetic pilot may be able to keep flying with restrictions.',
   show:s=>s.bmi(1.78,100)},
  {q:'Coronary heart disease risk factors: high blood pressure, smoking, high cholesterol, obesity, diabetes, age, lack of exercise. Regular exercise lowers the risk.',
   a:'In the heat the body cools by sweating and widening skin vessels (vasodilation). Avoid low blood sugar with regular, balanced meals.',
   show:s=>s.bmi(1.78,72)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ic-f" viewBox="0 0 360 210" role="img" aria-label="Health and incapacitation"></svg></div>
  <div class="kv" id="ic-k"></div><p class="say" id="ic-say"></p><div class="ctls" id="ic-c"></div>`;
  const f=root.querySelector('#ic-f'),k=root.querySelector('#ic-k'),say=root.querySelector('#ic-say'),c=root.querySelector('#ic-c');
  let msg='',t=0,kind='',fm=0;
  function draw(dt){t+=dt;const m=mode.get();let s='';
   if(m==='bmi'){const h=sHt.get(),w=sW.get(),b=w/(h*h);const x0=20,x1=340,sx=v=>x0+(x1-x0)*(Math.min(40,Math.max(15,v))-15)/25;
    [[15,18.5,'var(--cold)','under'],[18.5,25,'var(--good)','normal'],[25,30,'#f2b630','over'],[30,40,'var(--bad)','obese']].forEach(z=>{s+=`<rect x="${sx(z[0])}" y="30" width="${sx(z[1])-sx(z[0])}" height="22" style="fill:${z[2]};opacity:.75"/><text x="${(sx(z[0])+sx(z[1]))/2}" y="68" text-anchor="middle" class="lbl2">${z[3]}</text>`});
    [18.5,25,30].forEach(v=>s+=`<text x="${sx(v)}" y="24" text-anchor="middle" class="lbl2">${v}</text>`);
    s+=`<path d="M${sx(b)} 56 l-7 12 h14 Z" style="fill:var(--ink)"/>`;
    const RK=[['High blood pressure',27],['Type 2 diabetes',30],['Coronary disease',30],['Sleep apnoea',30],['Back / joint pain',28]];
    RK.forEach((r,i)=>{const on=b>=r[1],x=10+(i%2)*175,y=90+Math.floor(i/2)*36;s+=`<rect x="${x}" y="${y}" width="165" height="30" rx="8" style="fill:${on?'var(--bad)':'var(--card)'};stroke:var(--line)"/><text x="${x+82}" y="${y+19}" text-anchor="middle" style="font:600 12px Barlow;fill:${on?'#fff':'var(--mute)'}">${r[0]}</text>`});
    k.innerHTML=`<div><small>BMI</small><b class="${b>=30?'dn':''}">${b.toFixed(1)}</b></div><div><small>Class</small><b>${b<18.5?'under':b<25?'normal':b<30?'overweight':'obese'}</b></div><div><small>Height</small><b>${h.toFixed(2)}<i>m</i></b></div>`;
    say.innerHTML=msg||'BMI = kg \u00f7 m\u00b2. Red chips = risks that rise with obesity.'}
   else if(m==='inc'){const T=Math.min(t,12);const perf=kind==='fast'?(T<3?1:0):kind==='slow'?Math.max(0,1-T/11):1;
    s+=`<text x="20" y="24" class="lbl">Pilot performance</text><rect x="20" y="34" width="320" height="18" rx="9" style="fill:var(--line)"/><rect x="20" y="34" width="${320*perf}" height="18" rx="9" style="fill:${perf>0.6?'var(--good)':perf>0.3?'#f2b630':'var(--bad)'}"/>`;
    const det=kind==='fast'?T>=3:kind==='slow'?T>=9:false;
    s+=`<circle cx="90" cy="130" r="26" style="fill:var(--card);stroke:var(--ink)"/><text x="90" y="135" text-anchor="middle" class="lbl">PF</text><circle cx="270" cy="130" r="26" style="fill:${det?'var(--hot)':'var(--card)'};stroke:var(--ink)"/><text x="270" y="135" text-anchor="middle" style="font:600 12px Barlow;fill:${det?'#fff':'var(--ink)'}">PM</text>`;
    s+=`<text x="180" y="190" text-anchor="middle" class="lbl">${!kind?'Choose a type':det?'Detected: PM takes control first':kind==='slow'?'Still flying\u2026 nobody notices yet':'Normal'}</text>`;
    if(kind==='slow'&&T>2&&T<9)s+=`<text x="180" y="100" text-anchor="middle" class="lbl2">slow answers, small errors, no call-outs</text>`;
    k.innerHTML=`<div><small>Type</small><b>${kind||'\u2014'}</b></div><div><small>Performance</small><b class="${perf<0.4?'dn':''}">${Math.round(perf*100)}<i>%</i></b></div><div><small>Detected</small><b class="${det?'up':'dn'}">${det?'yes':'no'}</b></div>`;
    say.innerHTML=msg||'Sudden: obvious at once. Insidious: performance drifts down for minutes before anyone reacts.'}
   else{fm=Math.min(1,fm+dt*.3);const x=40+260*((t*.3)%1);
    s+=`<rect x="20" y="40" width="90" height="60" rx="10" style="fill:var(--card);stroke:var(--ink)"/><text x="65" y="66" text-anchor="middle" class="lbl">Engine</text><text x="65" y="82" text-anchor="middle" class="lbl2">compressor</text>`;
    s+=`<circle cx="95" cy="92" r="6" style="fill:#8a5a00"/><text x="95" y="118" text-anchor="middle" style="font:700 10.5px Barlow;fill:var(--hot)">oil seal leak</text>`;
    s+=`<path d="M110 70 H200" style="stroke:var(--hot);stroke-width:8;fill:none"/><rect x="200" y="48" width="56" height="44" rx="8" style="fill:var(--cold);opacity:.8"/><text x="228" y="74" text-anchor="middle" style="font:700 11px Barlow;fill:#fff">PACK</text><path d="M256 70 H330 V140" style="stroke:var(--cold);stroke-width:8;fill:none"/>`;
    s+=`<rect x="190" y="140" width="160" height="56" rx="10" style="fill:var(--card);stroke:var(--ink)"/><text x="270" y="162" text-anchor="middle" class="lbl">Cabin / cockpit</text><text x="270" y="182" text-anchor="middle" class="lbl2">${fm>0.5?'smell, haze, irritated eyes/nose':'normal air'}</text>`;
    for(let i=0;i<4;i++){const xx=110+((t*60+i*55)%220);const yy=xx<256?70:xx<330?70:70+(xx-330)*3;s+=`<circle cx="${Math.min(330,xx)}" cy="${Math.min(140,yy)}" r="4" style="fill:#8a5a00;opacity:${fm}"/>`}
    k.innerHTML=`<div><small>Source</small><b>bleed air</b></div><div><small>Contaminant</small><b>oil / hydr.</b></div><div><small>Symptoms</small><b style="font-size:15px">irritation</b></div>`;
    say.innerHTML=msg||'Oil or hydraulic fluid mists into the bleed air, passes the pack and reaches the cabin.'}
   f.innerHTML=s}
  const mode=U.seg(c,{label:'Show',opts:[['bmi','BMI & risks'],['inc','Incapacitation'],['fume','Fume event']],val:'bmi',on:()=>{msg='';t=0;fm=0}});
  const sHt=U.slider(c,{label:'Height',min:1.5,max:2.0,step:0.01,val:1.78,fmt:v=>v.toFixed(2)+' m'});
  const sW=U.slider(c,{label:'Mass',min:45,max:140,step:1,val:75,fmt:v=>v+' kg'});
  const ty=U.seg(c,{label:'Incapacitation type',opts:[['fast','Sudden'],['slow','Insidious']],val:'fast',on:v=>{mode.set('inc',false);kind=v;t=0;msg=''}});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++};
  return{
   inc(v){clr();ty.set(v,false);mode.set('inc',false);kind=v;t=0;if(v==='fast')L(()=>msg='Sudden: obvious. PM: take control, then procedure, emergency, land at nearest suitable aerodrome.',3200)},
   fume(){clr();mode.set('fume',false);t=0;fm=0},
   bmi(h,w){clr();mode.set('bmi',false);sHt.set(h);const g=gen;U.tween(sW.get(),w,1800,x=>{if(g===gen)sW.set(Math.round(x))});if(w<80)msg='Normal BMI: keep it with exercise and a balanced diet.'}
  };
 }
});
}
