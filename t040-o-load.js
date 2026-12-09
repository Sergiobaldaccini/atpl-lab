/* 040-03-06 Workload over a flight: overload vs underload, vigilance, fatigue.
   Overload (demand > capacity): tunnel vision, concentrating on one task and ignoring others, task shedding
   (forgetting to monitor fuel during an emergency), less communication, sharp degradation of manual flying,
   forgetting memory items. Example: go-around + long ATC message -> PM diverted from monitoring.
   Remedies: anticipate/prepare decisions, prioritise and drop low-priority tasks, divide tasks among the crew,
   use all resources. Underload: long cruise, monotony -> hypovigilance, missed ATC calls, errors in routine
   procedures, poor landing in perfect weather at a familiar field. Factors: monotony, lack of stimulation,
   tiredness/sleep debt, constant noise, low lighting. Countermeasures: SOPs, crew communication, rehearse
   abnormal procedures, fly manually if SOPs allow, cockpit lighting UP, isometric exercises.
   Fatigue: acute (short-term) from sudden high workload / one short night: reduced concentration and vigilance,
   slower reactions, more errors, irritability, unnoticed micro-sleeps; recovered by rest. Chronic (long-term)
   from prolonged lack of sleep / inadequate recovery: constant lethargy, inability to sleep, general fall in
   performance, health problems. Fatigue lowers tolerance to hypoxia. FRMS = data-driven, science-based continuous
   monitoring and management of fatigue risk; operator still within flight-time rules. */
{
const U=ATPL.U;
const PH=[['Pre-flight',45],['Take-off',75],['Climb',55],['Cruise',12],['Descent',55],['Approach',80],['Landing',85]];
ATPL.add({id:'ov-load',subj:'040',sub:'040-03-06',n:4,
 title:'Workload: overload, underload, vigilance and fatigue',
 short:'Demand vs capacity along a flight, symptoms and remedies, acute vs chronic fatigue, FRMS',
 weight:'~30%',
 expl:'Your mental <b>capacity</b> is limited. When the demand goes <b>above</b> it (approach, failure, go-around with a long ATC call) you are in <b>overload</b>: you fixate on one thing and drop others, talk less, fly worse. When the demand falls <b>far below</b> it (long night cruise) you are in <b>underload</b>: vigilance drops and you miss calls or skip steps in routine items. <b>Fatigue</b> lowers the capacity line itself: one bad night gives <b>acute</b> fatigue, weeks without proper recovery give <b>chronic</b> fatigue.',
 traps:[
  {q:'Overload symptoms: concentrating on one task and ignoring other information (tunnel vision), forgetting to monitor fuel or memory items in an emergency, sharp degradation in manual flying, fewer opportunities to communicate.',
   a:'Inadequate system knowledge is NOT overload (it is a knowledge problem).',
   show:s=>s.over()},
  {q:'Underload is most likely on long flights (cruise): repeatedly missing ATC calls, errors in routine procedures, an unexpectedly poor landing at a familiar field in perfect weather.',
   a:'Hypovigilance factors: monotony, lack of stimulation, tiredness/sleep debt, constant noise, low lighting.',
   show:s=>s.under()},
  {q:'Against hypovigilance: strict SOPs, crew communication, rehearse abnormal procedures, fly manually if SOPs allow, cockpit lighting UP (not dimmed), isometric exercises.',
   a:'"Playing" with the autopilot or a big meal are NOT countermeasures.',
   show:s=>s.counter()},
  {q:'Against overload: anticipate and prepare decisions, prioritise, drop low-priority tasks, divide tasks among the crew, use all resources.',
   a:'Go-around + long ATC message: the PM\'s attention can be diverted from monitoring the aircraft state.',
   show:s=>s.fix()},
  {q:'Acute (short-term) fatigue: sudden high workload or one short night; reduced vigilance, slower reactions, more errors, irritability, unnoticed micro-sleeps. Chronic fatigue: prolonged lack of sleep/inadequate recovery; constant lethargy, inability to sleep, general fall in performance, health problems.',
   a:'Fatigue lowers capacity (and tolerance to hypoxia). FRMS = data-driven, science-based continuous monitoring of fatigue risk.',
   show:s=>s.fat()}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="ol-f"></div><div class="ctls" id="ol-c"></div><p class="say" id="ol-say"></p>`;
  const f=root.querySelector('#ol-f'),c=root.querySelector('#ol-c'),say=root.querySelector('#ol-say');
  let msg='',extra=0,cut=0,boost=0;
  function draw(){
   const i=+sP.get(),fat=sF.get(),cap=92-fat*0.35,X=k=>34+k*48,Y=v=>160-v*1.3;
   const dem=PH.map(([n,v],k)=>Math.max(0,Math.min(110,v+(k===5?extra-cut:0))));
   let s=`<rect x="20" y="${Y(110)}" width="320" height="${Y(cap)-Y(110)}" style="fill:var(--bad);opacity:.10"/><rect x="20" y="${Y(25)}" width="320" height="${Y(0)-Y(25)}" style="fill:var(--cold);opacity:.12"/>`;
   s+=`<line x1="20" y1="${Y(cap)}" x2="340" y2="${Y(cap)}" style="stroke:var(--bad);stroke-width:2;stroke-dasharray:6 4"/><text x="338" y="${Y(cap)-5}" text-anchor="end" class="lbl2">capacity</text><text x="338" y="${Y(4)}" text-anchor="end" class="lbl2">underload zone</text>`;
   let d='';dem.forEach((v,k)=>d+=(k?'L':'M')+X(k)+' '+Y(v).toFixed(1));
   s+=`<path d="${d}" style="fill:none;stroke:var(--ip);stroke-width:3"/>`;
   dem.forEach((v,k)=>{s+=`<circle cx="${X(k)}" cy="${Y(v)}" r="${k===i?8:4}" style="fill:${v>cap?'var(--bad)':v<25?'var(--cold)':'var(--ip)'};stroke:#fff;stroke-width:${k===i?2:0}"/><text x="${X(k)}" y="178" text-anchor="middle" style="font:500 9.5px Barlow,sans-serif;fill:${k===i?'var(--ink)':'var(--mute)'}">${PH[k][0]}</text>`});
   s+=`<text x="22" y="14" class="lbl2">task demand along the flight</text>`;
   f.innerHTML=`<svg viewBox="0 0 350 184">${s}</svg>`;
   const v=dem[i]+(i===3?boost:0);
   const st=v>cap?'<b>OVERLOAD</b>: tunnel vision, tasks shed (monitoring, memory items), less communication, manual flying degrades.':v<25?'<b>UNDERLOAD</b>: hypovigilance, missed ATC calls, slips in routine procedures.':'Demand within capacity: good performance.';
   say.innerHTML=msg||(PH[i][0]+': '+st+(fat>30?' Fatigue has lowered your capacity line.':''));
  }
  const sP=U.slider(c,{label:'Flight phase',min:0,max:6,val:3,fmt:v=>PH[Math.round(v)][0],on:()=>{msg='';draw()}});
  const sF=U.slider(c,{label:'Fatigue',min:0,max:100,val:0,fmt:v=>Math.round(v)+' %',on:()=>{msg='';draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';extra=0;cut=0;boost=0};
  return{
   over(){clr();sF.set(0,false);sP.set(5,false);draw();L(()=>{extra=30;msg='Approach + engine failure + long ATC re-clearance: demand above capacity. Fixation on one task, fuel and other items stop being monitored.';draw()},1200)},
   under(){clr();sF.set(20,false);sP.set(3,false);msg='Night cruise over the ocean: demand far below capacity. Monotony + low light + sleep debt = hypovigilance: ATC calls missed.';draw()},
   counter(){clr();sF.set(20,false);sP.set(3,false);draw();L(()=>{boost=15;msg='SOPs strictly, talk to the crew, rehearse an abnormal procedure, lights up, isometric exercises: stimulation brings you back out of the underload zone.';draw()},1200)},
   fix(){clr();sF.set(0,false);sP.set(5,false);extra=30;draw();L(()=>{cut=25;msg='Anticipate, prioritise, drop low-priority tasks, divide work between PF and PM, use automation and ATC: demand back under capacity.';draw()},1800)},
   fat(){clr();sP.set(6,false);sF.set(0,false);draw();L(()=>{sF.set(60,false);msg='Fatigue lowers the capacity line: the same landing workload now becomes overload. Acute = one bad night (rest fixes it); chronic = weeks of poor recovery.';draw()},1500)}
  };
 }
});
}
