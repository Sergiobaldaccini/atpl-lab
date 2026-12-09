/* 040-02-01 Respiration and hyperventilation. External respiration = gas exchange in the alveoli; internal = in the
   cells (O2 used, CO2 produced). Diaphragm enlarges the chest. Normal 12-20 breaths/min, tidal volume ~500 ml.
   Breathing rate/depth controlled mainly by CO2 (blood acidity), not O2. Hyperventilation = ventilation above
   metabolic need: CO2 washed out, blood alkaline -> dizziness, tingling, muscle spasms, blurred vision, unconsciousness.
   Causes: anxiety, fear, stress, pain, pressure breathing. Cure: control rate and depth of breathing, talk calmly.
   Model (indicative): PaCO2 = 40 x need / (ventilation/7 L/min); pH ~ 7.40 - 0.008 x (PaCO2 - 40). */
{
const U=ATPL.U;
ATPL.add({id:'hp-resp',subj:'040',sub:'040-02-01',n:2,
 title:'Breathing and hyperventilation',
 short:'CO2 drives breathing; over-breathing washes CO2 out: dizziness, tingling, spasms; cure = slow breathing',
 weight:'~15%',
 expl:'The <b>diaphragm</b> pulls down and the lungs fill. In the <b>alveoli</b> oxygen passes into the blood and CO<sub>2</sub> comes out (external respiration); in the <b>cells</b> oxygen is used and CO<sub>2</sub> made (internal respiration). The brain sets how fast and deep you breathe mainly by the <b>CO<sub>2</sub> level</b> in the blood. If you breathe more than the body needs (stress, fear, pain) you <b>wash out CO<sub>2</sub></b>: the blood turns alkaline, and you get dizziness, tingling, spasms, blurred vision and finally fainting. That is <b>hyperventilation</b>.',
 traps:[
  {q:'Rate and depth of breathing are controlled mainly by CO\u2082 in the blood, not by O\u2082 or nitrogen.',
   a:'Climb a staircase: more CO\u2082 is made, the brain sees it and speeds up breathing to bring acidity back down.',
   show:s=>s.exer()},
  {q:'Hyperventilation = breathing in excess of metabolic need: TOO LITTLE CO\u2082 (not too much O\u2082), blood MORE ALKALINE.',
   a:'Cause: anxiety, fear, stress, pain (or pressure breathing). A near-miss with a racing heart and fast breathing = hyperventilation.',
   show:s=>s.stress()},
  {q:'Symptoms: dizziness, tingling in fingers/lips, muscle spasms, blurred vision, rising heart rate, finally unconsciousness (then normal breathing returns).',
   a:'<span class="no">Not</span> blue lips (cyanosis is hypoxia) and no better vision.',
   show:s=>s.stress(1)},
  {q:'Cure: control the rate and depth of breathing, talk calmly (speaking slows breathing). If at altitude you cannot tell it from hypoxia: oxygen first.',
   a:'Increasing breathing, exercise or the Valsalva manoeuvre do not help.',
   show:s=>s.cure()},
  {q:'Normal values: 12\u201320 breaths per minute (~16), ~500 ml per breath, ~98 % oxygen saturation at sea level.',
   a:'External respiration = alveoli; internal respiration = in the body cells.',
   show:s=>s.rest()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="rs-f" viewBox="0 0 360 210" role="img" aria-label="Lungs and CO2"></svg></div>
  <div class="kv" id="rs-k"></div><p class="say" id="rs-say"></p><div class="ctls" id="rs-c"></div>`;
  const f=root.querySelector('#rs-f'),k=root.querySelector('#rs-k'),say=root.querySelector('#rs-say'),c=root.querySelector('#rs-c');
  let t=0,co2=40,msg='',ph=0;
  function draw(dt){t+=dt;const need=sN.get()==='ex'?2.6:1;let rate=sR.get();
   if(sA.get()==='auto'){const tgt=Math.min(40,14*need);rate+= (tgt-rate)*Math.min(1,dt*1.5);sR.set(Math.round(rate*10)/10,false)}
   const vent=rate*0.5,tgtC=40*need/(vent/7);co2+=(Math.max(12,Math.min(70,tgtC))-co2)*Math.min(1,dt*0.6);
   const pH=7.40-0.008*(co2-40);ph+=dt*rate/60*2*Math.PI;const inf=(1-Math.cos(ph))/2;
   let s='';const lc=co2<32?'var(--bad)':co2>48?'var(--hot)':'var(--good)';
   // lungs
   [-1,1].forEach(sd=>{const cx=110+sd*38;s+=`<ellipse cx="${cx}" cy="95" rx="${30+inf*8}" ry="${55+inf*8}" style="fill:var(--cold);opacity:.25;stroke:var(--cold);stroke-width:2"/>`});
   s+=`<line x1="110" y1="20" x2="110" y2="55" style="stroke:var(--cold);stroke-width:6"/>`;
   const dy=160+inf*12;s+=`<path d="M50 ${dy} Q110 ${dy-24} 170 ${dy}" style="fill:none;stroke:var(--hot);stroke-width:5"/><text x="110" y="${dy+18}" text-anchor="middle" class="lbl2">diaphragm</text>`;
   // alveolus exchange
   s+=`<circle cx="270" cy="70" r="34" style="fill:none;stroke:var(--cold);stroke-width:2"/><text x="270" y="28" text-anchor="middle" class="lbl2">alveolus</text>`;
   s+=`<rect x="210" y="112" width="120" height="16" rx="8" style="fill:var(--bad);opacity:.7"/><text x="270" y="124" text-anchor="middle" style="font:600 10px Barlow;fill:#fff">capillary</text>`;
   for(let i=0;i<3;i++){const p=(t*0.8+i/3)%1;s+=`<circle cx="${250}" cy="${80+p*40}" r="4" style="fill:var(--cold)"/><circle cx="${290}" cy="${120-p*40}" r="${3+Math.min(4,co2/15)}" style="fill:${lc}"/>`}
   s+=`<text x="242" y="72" text-anchor="end" class="lbl2">O\u2082\u2193</text><text x="300" y="72" class="lbl2">CO\u2082\u2191</text>`;
   // CO2 gauge
   s+=`<text x="210" y="160" class="lbl">Blood CO\u2082</text><rect x="210" y="168" width="130" height="14" rx="4" style="fill:var(--line)"/><rect x="${210+130*(32-10)/60}" y="168" width="${130*16/60}" height="14" style="fill:var(--good);opacity:.35"/><circle cx="${210+130*(Math.max(10,Math.min(70,co2))-10)/60}" cy="175" r="7" style="fill:${lc}"/><text x="210" y="198" class="lbl2">low</text><text x="340" y="198" text-anchor="end" class="lbl2">high</text>`;
   const st0=co2<20?'FAINTING':co2<26?'SPASMS':co2<32?'DIZZY, TINGLING':co2>48?'AIR HUNGER':'NORMAL';s+=`<text x="20" y="204" style="font:700 13px Barlow;fill:${co2<32?'var(--bad)':'var(--good)'}">${st0}</text>`;f.innerHTML=s;
   const st=co2<20?'faint':co2<26?'spasms':co2<32?'dizzy':co2>48?'air hunger':'normal';
   k.innerHTML=`<div><small>Breaths/min</small><b>${Math.round(rate)}</b></div><div><small>Blood CO\u2082</small><b class="${co2<32?'dn':''}">${Math.round(co2)}<i>mmHg</i></b></div><div><small>Blood pH</small><b class="${co2<32?'dn':''}">${pH.toFixed(2)}</b></div>`;
   say.innerHTML=msg||(co2<20?'Very low CO\u2082: unconsciousness. Breathing then resets itself.':co2<26?'Muscle spasms, blurred vision, tingling: hyperventilation.':co2<32?'CO\u2082 washed out: dizziness and tingling start.':sA.get()==='auto'?'Brain in control: breathing follows the CO\u2082 level.':'You set the breathing rate by hand.')}
  const sA=U.seg(c,{label:'Breathing control',opts:[['auto','Brain (automatic)'],['man','Me (manual)']],val:'auto'});
  const sN=U.seg(c,{label:'Body demand',opts:[['rest','At rest'],['ex','Exercise']],val:'rest'});
  const sR=U.slider(c,{label:'Breathing rate (manual)',min:6,max:40,val:14,fmt:v=>Math.round(v)+' /min',start:()=>sA.set('man')});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++};
  const to=(v,ms,done)=>{const g=gen;U.tween(sR.get(),v,ms,x=>{if(g===gen)sR.set(x)},()=>{if(g===gen&&done)done()})};
  return{
   rest(){clr();sA.set('auto');sN.set('rest');sR.set(14);co2=40},
   exer(){clr();sA.set('auto');sN.set('rest');sR.set(14);co2=40;L(()=>{sN.set('ex');msg='Exercise: more CO\u2082 made, the brain raises the breathing rate. CO\u2082 stays near normal.'},800)},
   stress(far){clr();sN.set('rest');sA.set('man');sR.set(14);co2=40;msg='Stress or fear: breathing faster than the body needs\u2026';to(far?40:30,1500);if(far)L(()=>{msg='Keep it up: CO\u2082 keeps falling. Spasms, blurred vision, then fainting.'},4000)},
   cure(){clr();sN.set('rest');sA.set('man');sR.set(34);co2=22;msg='Hyperventilating\u2026';L(()=>{msg='Talk calmly and breathe slowly: CO\u2082 builds back up.';to(10,1500)},1800)}
  };
 }
});
}
