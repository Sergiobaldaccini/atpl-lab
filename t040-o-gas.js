/* 040-03-06 General Adaptation Syndrome (Selye): same biological reaction whatever the stressor (also an
   imaginary threat). Controlled by the autonomic nervous system (sympathetic + hormones).
   1 ALARM: stressor recognised, body prepared for action, fight-or-flight: adrenaline, heart rate and breathing up,
   glucose released, pupils dilate, sweating, dry mouth; resistance briefly below normal.
   2 RESISTANCE: sustained coping, cortisol released, fats converted to sugars to prolong energy; mental coping
   strategies applied.
   3 EXHAUSTION: adaptation energy used up, defences break down: illness, psychosomatic disorders, in extreme
   cases death. Chronic stress = resistance + exhaustion phases -> long-term psychological and physiological
   problems. Psychosomatic: mental/emotional stressors manifested as physical reactions. Curve indicative. */
{
const U=ATPL.U;
ATPL.add({id:'ov-gas',subj:'040',sub:'040-03-06',n:3,
 title:'General Adaptation Syndrome: alarm, resistance, exhaustion',
 short:'Fight or flight, adrenaline vs cortisol, chronic stress, psychosomatic effects',
 weight:'~15%',
 expl:'Whatever the cause, the body answers stress the same way, in three phases (Selye). <b>Alarm</b>: the stressor is spotted and the <b>autonomic nervous system</b> fires the fight-or-flight response: adrenaline, faster heart and breathing, sugar into the blood, wide pupils, sweat, dry mouth. <b>Resistance</b>: if the stress goes on, <b>cortisol</b> keeps the energy coming (fats turned into sugar) and you cope. <b>Exhaustion</b>: if it never stops, the reserves run out and health breaks down. Long-lasting (chronic) stress lives in the last two phases.',
 traps:[
  {q:'GAS phases in order: Alarm - Resistance - Exhaustion.',
   a:'Not "fight or flight / exhaustion / recovery", not "shock / response".',
   show:s=>s.run(3)},
  {q:'Alarm phase: stressor recognised, body prepared for action: adrenaline, increased arousal, heart rate, breathing and glucose; stress resistance briefly drops.',
   a:'Digestion is slowed, not activated. Fight-or-flight is run by the autonomic nervous system.',
   show:s=>s.run(1)},
  {q:'Cortisol is released in the RESISTANCE phase; fats are converted to sugars to prolong the energy supply; mental coping strategies are applied.',
   a:'Adrenaline = alarm. Cortisol = resistance.',
   show:s=>s.run(2)},
  {q:'Chronic stress is associated with the resistance and exhaustion phases and can lead to long-term psychological AND physiological health problems (exhaustion can even be fatal).',
   a:'Psychosomatic = mental/emotional stressors showing up as physical reactions.',
   show:s=>s.run(3)},
  {q:'Sudden bang on final, or instructor pulls the throttle: freeze, then fast reaction = fight-or-flight response (adrenaline). The GAS can be triggered by an imaginary threat too.',
   a:'Exam nerves (pulse and breathing up) are regulated by the autonomic nervous system.',
   show:s=>s.run(1)}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="og-f"></div><div class="ctls" id="og-c"></div><p class="say" id="og-say"></p>`;
  const f=root.querySelector('#og-f'),c=root.querySelector('#og-c'),say=root.querySelector('#og-say');
  let msg='';
  const R=t=>t<8?1-0.25*Math.sin(t/8*Math.PI):t<14?1+0.6*(t-8)/6:t<60?1.6:Math.max(0.2,1.6-(t-60)/12);
  const ph=t=>t<14?1:t<60?2:3;
  function draw(){
   const t=sT.get(),X=v=>30+v*3.8,Y=r=>150-r*70;let s='';
   s+=`<line x1="30" y1="${Y(1)}" x2="335" y2="${Y(1)}" style="stroke:var(--mute);stroke-dasharray:4 4"/><text x="334" y="${Y(1)-4}" text-anchor="end" class="lbl2">normal resistance</text>`;
   [[0,14,'ALARM','var(--hot)'],[14,60,'RESISTANCE','var(--ip)'],[60,80,'EXHAUSTION','var(--bad)']].forEach(([a,b,n,col],i)=>{
    s+=`<rect x="${X(a)}" y="18" width="${X(b)-X(a)}" height="16" style="fill:${col};opacity:${ph(t)===i+1?1:.25}"/><text x="${(X(a)+X(b))/2}" y="30" text-anchor="middle" style="font:700 10px 'Barlow Condensed',sans-serif;fill:#fff">${n}</text>`});
   let d='';for(let v=0;v<=t;v+=0.5)d+=(v?'L':'M')+X(v).toFixed(1)+' '+Y(R(v)).toFixed(1);
   s+=`<path d="${d}" style="fill:none;stroke:var(--ink);stroke-width:3"/><circle cx="${X(t)}" cy="${Y(R(t))}" r="5" style="fill:var(--hot)"/>`;
   s+=`<text x="30" y="166" class="lbl2">stressor starts</text><text x="335" y="166" text-anchor="end" class="lbl2">time (indicative) \u2192</text>`;
   const p=ph(t),hor=p===1?'ADRENALINE':p===2?'CORTISOL':'reserves gone';
   s+=`<rect x="236" y="${Y(1.6)+8}" width="96" height="24" rx="6" style="fill:var(--card);stroke:var(--line)"/><text x="284" y="${Y(1.6)+25}" text-anchor="middle" style="font:600 11px Barlow,sans-serif;fill:var(--ink)">${hor}</text>`;
   f.innerHTML=`<svg viewBox="0 0 345 172">${s}</svg>`;
   const TX={1:'<b>Alarm</b>: stressor recognised, autonomic nervous system, fight or flight. Adrenaline: heart rate and breathing up, glucose released, pupils dilate, sweating, dry mouth. Resistance dips below normal at first.',
    2:'<b>Resistance</b>: the body keeps coping. Cortisol: fats converted to sugars to prolong the energy supply; mental coping strategies at work.',
    3:'<b>Exhaustion</b>: adaptation energy used up. Defences collapse: illness, psychosomatic problems; in extreme cases death. Chronic stress = resistance + exhaustion.'};
   say.innerHTML=msg||TX[p];
  }
  const sT=U.slider(c,{label:'Time since the stressor began',min:0,max:80,val:4,step:0.5,fmt:v=>Math.round(v)+' u',on:()=>{msg='';draw()}});
  draw();
  let gen=0;
  const to=(v,ms)=>{const g=gen;U.tween(sT.get(),v,ms,x=>{if(g===gen)sT.set(x)})};
  return{run(p){gen++;msg='';sT.set(0);to(p===1?7:p===2?40:78,p===3?4500:2000)}};
 }
});
}
