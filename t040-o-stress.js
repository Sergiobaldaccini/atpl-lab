/* 040-03-06 Stress model, stressors, accumulation, coping.
   Stress = the response (non-specific) of the body to demands; arises when PERCEIVED demand exceeds PERCEIVED
   ability (subjective cognitive evaluation). Same situation: exciting for one, threatening for another; arousal
   rises in both. Eustress vs distress (cannot cope / extreme or prolonged). Stress can come from imagination or
   anticipation (exam next week), not only from a real danger. Stressors: environmental/physical (noise,
   vibration, heat/cold, humidity, acceleration, radiation), physiological (hunger, thirst, fatigue, sleep loss),
   psychological/cognitive (fear of failure, competitive pressure, lack of information, discrimination),
   domestic/life (death of spouse = highest, divorce, job loss, debt), organisational. Stressors accumulate
   (home + work). Successful completion of a stressful task -> less stress next time in similar situations.
   Coping: action coping (change the situation; short-term, in flight), cognitive coping (re-appraise; when the
   situation cannot be changed, reduces emotional/physiological impact), symptom-directed (relaxation, fitness,
   long-term). In flight: briefings, prioritise, use ALL available resources. Long term: fitness, social
   support, professional help, workload/time management; address professional AND personal stressors.
   Stress Exposure Training: short-term method, works if part of continuous training. */
{
const U=ATPL.U;
const SRC=[['noise','Noise / vibration','env',2],['heat','Heat, humidity','env',2],['sleep','Sleep loss, hunger','phys',3],['exam','Check ride next week','psy',3],['comp','Competitive pressure','psy',2],['home','Divorce at home','dom',4],['spouse','Death of a spouse','dom',6]];
const CAT={env:'environmental',phys:'physiological',psy:'psychological',dom:'domestic / life'};
ATPL.add({id:'ov-stress',subj:'040',sub:'040-03-06',n:2,
 title:'Stress: demand vs ability, stressors, coping',
 short:'Perceived demand vs perceived ability, stressor types, accumulation, eustress/distress, coping strategies',
 weight:'~35%',
 expl:'Stress is a <b>balance</b> in your head: on one side what the situation <b>demands</b>, on the other what you think you <b>can do</b>. Both are <b>perceived</b>, so the same approach can thrill one pilot and frighten another. Each source of stress (a <b>stressor</b>) adds weight, and they <b>add up</b>: trouble at home comes into the cockpit with you. Some stress helps (<b>eustress</b>); when you cannot cope it becomes <b>distress</b>. You fight it by changing the situation (action coping), changing how you see it (cognitive coping) or calming the body (relaxation, fitness).',
 traps:[
  {q:'Stress depends on the subjective evaluation of the situation and of one\'s own ability to cope: perceived demand vs perceived ability.',
   a:'Not the objective situation, not self-confidence alone.',
   show:s=>s.balance()},
  {q:'Stressors accumulate: domestic stress adds to cockpit stress. The most serious non-professional stressor is the death of a spouse/partner.',
   a:'Different sources (checkride, work, home) add up to the overall level.',
   show:s=>s.stack()},
  {q:'Environmental (physical) stressors: noise, vibration, heat/cold, humidity, acceleration, radiation. Physiological: hunger, thirst, fatigue, sleep loss. Psychological: fear of failure, competitive pressure, lack of information. Divorce, moving house, job loss = domestic/life.',
   a:'A cabin heater failure in winter is environmental; crew conflict is NOT environmental.',
   show:s=>s.only(['noise','heat'])},
  {q:'Stress can be created by imagination or anticipation (anxiety about a test next week); a similar past experience can also trigger it.',
   a:'It is not only "real, imminent danger".',
   show:s=>s.only(['exam'])},
  {q:'Successfully completing a stressful task lowers the stress (raises confidence) the next time in a SIMILAR situation.',
   a:'Not "in any other stressful situation".',
   show:s=>s.exp()},
  {q:'Coping: action coping (change the situation) is the in-flight short-term tool; cognitive coping reduces the emotional and physiological impact when the situation cannot be changed; relaxation/fitness work on symptoms long-term.',
   a:'In flight: briefings, prioritise, use ALL available resources (crew, ATC, automation). Stress Exposure Training is a short-term method that works when part of continuous training.',
   show:s=>s.cope()}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="os-f"></div><div class="opts" id="os-o"></div><div class="ctls" id="os-c"></div><p class="say" id="os-say"></p>`;
  const f=root.querySelector('#os-f'),o=root.querySelector('#os-o'),c=root.querySelector('#os-c'),say=root.querySelector('#os-say');
  const on=new Set(['exam']);let msg='',cope=0;
  function draw(){
   const dem=[...on].reduce((t,k)=>t+SRC.find(x=>x[0]===k)[3],0)+sD.get()/10;
   const abil=sB.get()/10+cope;
   const tilt=Math.max(-20,Math.min(20,(abil-dem)*2.5));
   const cx=180,cy=60;let s=`<path d="M${cx} ${cy} l-14 70 h28 z" style="fill:var(--mute)"/>`;
   s+=`<g transform="rotate(${tilt.toFixed(1)} ${cx} ${cy})"><line x1="${cx-130}" y1="${cy}" x2="${cx+130}" y2="${cy}" style="stroke:var(--ink);stroke-width:4"/>`;
   const pan=(x,v,col,lab)=>{const h=Math.min(60,v*5);return`<line x1="${x}" y1="${cy}" x2="${x}" y2="${cy+24}" style="stroke:var(--mute)"/><rect x="${x-40}" y="${cy+24}" width="80" height="6" rx="3" style="fill:var(--mute)"/><rect x="${x-30}" y="${cy+24-h}" width="60" height="${h}" rx="4" style="fill:${col};opacity:.8"/><text x="${x}" y="${cy+46}" text-anchor="middle" class="lbl2">${lab}</text>`};
   s+=pan(cx-100,dem,'var(--bad)','perceived demand')+pan(cx+100,abil,'var(--good)','perceived ability')+'</g>';
   const d=dem-abil,st=d>2?'DISTRESS':d>-1?'stress (aroused)':d>-4?'eustress / challenge':'too little: bored';
   s+=`<text x="${cx}" y="160" text-anchor="middle" class="lbl" style="fill:${d>2?'var(--bad)':d>-4?'var(--ink)':'var(--cold)'}">${st}</text>`;
   f.innerHTML=`<svg viewBox="0 0 360 170">${s}</svg>`;
   bs.forEach(b=>b.className=on.has(b.dataset.k)?'ok':'');
   const list=[...on].map(k=>{const x=SRC.find(z=>z[0]===k);return x[1]+' ('+CAT[x[2]]+')'}).join(', ');
   say.innerHTML=msg||('Active stressors: '+(list||'none')+'. They add up on the demand side.');
  }
  o.innerHTML=SRC.map(([k,t])=>`<button type="button" data-k="${k}" style="font-size:15px">${t}</button>`).join('');
  const bs=[...o.querySelectorAll('button')];
  bs.forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.k;on.has(k)?on.delete(k):on.add(k);msg='';draw()}));
  const sD=U.slider(c,{label:'Task demand (weather, failure)',min:0,max:100,val:40,fmt:v=>Math.round(v)+' %',on:()=>{msg='';draw()}});
  const sB=U.slider(c,{label:'Perceived own ability',min:0,max:100,val:70,fmt:v=>Math.round(v)+' %',on:()=>{msg='';draw()}});
  draw();
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';cope=0;gen++};
  const to=(sl,v,ms)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)})};
  return{
   balance(){clr();on.clear();sD.set(60,false);sB.set(90,false);msg='Pilot A: same approach, high perceived ability: a challenge (eustress).';draw();L(()=>{sB.set(30,false);msg='Pilot B: identical situation, low perceived ability: distress. Arousal rises in BOTH.';draw()},2600)},
   stack(){clr();on.clear();sD.set(40,false);sB.set(70,false);draw();['noise','exam','home','spouse'].forEach((k,i)=>L(()=>{on.add(k);msg=i===3?'Death of a spouse: the heaviest life stressor. All sources add up.':'';draw()},700*(i+1)))},
   only(ks){clr();on.clear();ks.forEach(k=>on.add(k));sD.set(30,false);sB.set(70,false);msg=ks.includes('exam')?'Nothing is happening yet: the check ride is next week. Anticipation alone creates stress (psychological).':'Noise, vibration, heat, humidity: <b>environmental</b> stressors of the cockpit.';draw()},
   exp(){clr();on.clear();sD.set(70,false);sB.set(40,false);msg='First time: demand > ability.';draw();L(()=>{to(sB,75,1500);msg='Task completed successfully: next time, in a SIMILAR situation, perceived ability is higher, less stress.'},2200)},
   cope(){clr();on.clear();on.add('exam');sD.set(80,false);sB.set(45,false);msg='Overloaded in flight.';draw();
    L(()=>{to(sD,55,1200);msg='<b>Action coping</b>: change the situation (brief, prioritise, delegate, use all resources): demand drops.'},1600);
    L(()=>{cope=2;msg='<b>Cognitive coping</b>: re-appraise what cannot be changed: emotional and physiological impact falls.';draw()},3600)}
  };
 }
});
}
