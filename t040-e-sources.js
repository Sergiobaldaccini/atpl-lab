/* 040-03-02 Sources of error and error management.
   Internal (in the person): haste, boredom, habits, lack of practice, overconfidence, insufficient care, improper
   technique, cognitive style, personality, motivation/attitudes, emotional state, fatigue, complacency, distraction.
   External: ergonomics (human/workplace interface: arm rest blocking thrust levers, similar adjacent levers, noise,
   restricted view), economics (no extra fuel policy, shortcuts to save fuel), social environment (cabin crew reluctant to
   speak up, inexperienced FO with head of training, strong accent), organisational (rostering, fuel policy).
   Error management strategies: prevention, reduction, detection, recovery, tolerance. Error tolerance = the system
   withstands an error, its consequences do not seriously jeopardise safety. A system where one error affects
   the whole system is vulnerable. If equipment can be operated wrongly, sooner or later it will be. */
{
const U=ATPL.U;
const K=[['int','Internal (person)'],['erg','Ergonomics'],['eco','Economics'],['soc','Social'],['org','Organisational']];
const C=[['The pilot is in a hurry, bored and has not flown for two months.','int'],
 ['Speed brake and flap levers look alike and sit side by side: the wrong one is selected.','erg'],
 ['Company policy: carry no extra fuel, maximise payload.','eco'],
 ['Cabin crew see ice on the wing but do not dare to tell the pilots.','soc'],
 ['Rosters are stretched to the limit during a downturn: tired crews.','org'],
 ['An arm rest gets in the way of smooth thrust lever movement.','erg'],
 ['A shortcut is accepted to save fuel; the aircraft ends up high and unstable.','eco'],
 ['A new co-pilot who barely passed his check flies with the head of training.','soc']];
const S=[['Prevention','design out the chance of the error'],['Reduction','make it less likely'],['Detection','make it visible fast'],['Recovery','easy way back to a safe state'],['Tolerance','system survives the error']];
ATPL.add({id:'er-sources',subj:'040',sub:'040-03-02',n:2,
 title:'Where errors come from and how they are managed',
 short:'Internal vs external sources (ergonomics, economics, social, organisational), error management strategies, error tolerance',
 weight:'~30%',
 expl:'Errors grow from two kinds of soil. <b>Internal</b> sources are inside the pilot: haste, boredom, habits, fatigue, lack of practice, overconfidence, mood. <b>External</b> sources are around them: <b>ergonomics</b> (badly placed or look-alike controls), <b>economics</b> (pressure to save fuel or time), the <b>social</b> environment (people afraid to speak up) and the <b>organisation</b> (rosters, policies). Since errors cannot be eliminated, they are managed in layers: <b>prevent</b>, <b>reduce</b>, <b>detect</b>, <b>recover</b>, and make the system <b>tolerant</b> so one error cannot bring it down.',
 traps:[
  {q:'Internal sources: haste, boredom, habits, lack of practice, overconfidence, insufficient care, improper technique, personality, motivation, emotional state.',
   a:'Personnel selection, sunlight, vibration and outdated maps are not internal.',
   show:s=>s.card(0)},
  {q:'External sources: ergonomics, economics and the social environment (plus organisational factors such as rostering and fuel policy).',
   a:'Ergonomics = human/workplace interface (look-alike levers, arm rest, noise, windscreen view). Cabin crew afraid to speak = social.',
   show:s=>s.card(3)},
  {q:'Error management: prevention, reduction, detection, recovery and tolerance.',
   a:'Methods: reduce error-prone mechanisms, include error in training, improve detection. Not sanctions.',
   show:s=>s.strat(-1)},
  {q:'Error tolerance = the system can sustain an error: its consequences do not seriously jeopardise safety. If one error can affect the whole system, it is vulnerable.',
   a:'Design rule: if equipment can be operated wrongly, sooner or later it will be.',
   show:s=>s.strat(4)}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="es-f"></div><div class="card" id="es-card"></div><div class="opts" id="es-o"></div><p class="say" id="es-say"></p>`;
  const f=root.querySelector('#es-f'),card=root.querySelector('#es-card'),o=root.querySelector('#es-o'),say=root.querySelector('#es-say');
  let ci=0,msg='',hs=-2;
  function draw(){let s='';
   S.forEach((x,i)=>{const y=6+i*34,on=hs===-1||hs===i;s+=`<rect x="10" y="${y}" width="340" height="28" rx="8" style="fill:${on?'var(--pt)':'var(--card)'}"/><text x="20" y="${y+19}" style="font:700 13px Barlow,sans-serif;fill:${on?'#fff':'var(--ink)'}">${i+1}. ${x[0]}</text><text x="340" y="${y+19}" text-anchor="end" style="font:500 12px Barlow,sans-serif;fill:${on?'#fff':'var(--mute)'}">${x[1]}</text>`});
   f.innerHTML=`<svg viewBox="0 0 360 178">${s}</svg>`;
   card.innerHTML=`<small style="color:var(--mute)">Case ${ci+1} of ${C.length}: which source of error?</small><p style="margin:6px 0 0">${C[ci][0]}</p>`;
   say.innerHTML=msg||'Classify the source. The strip above shows the layers of error management.'}
  o.innerHTML=K.map(([k,t])=>`<button type="button" data-k="${k}" style="font-size:16px">${t}</button>`).join('')+`<button type="button" data-k="next" style="font-size:16px">Next case \u203a</button>`;
  const bs=[...o.querySelectorAll('button')],mark=()=>bs.forEach(x=>x.className='');
  bs.forEach(x=>x.addEventListener('click',()=>{const k=x.dataset.k;mark();if(k==='next'){ci=(ci+1)%C.length;msg='';draw();return}
   const ok=k===C[ci][1];x.className=ok?'ok':'ko';if(!ok)bs.find(y=>y.dataset.k===C[ci][1]).className='ok';msg=ok?'Correct.':'It is <b>'+K.find(z=>z[0]===C[ci][1])[1]+'</b>.';draw()}));
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hs=-2;mark()};
  return{
   card(i){clr();ci=i;bs.find(y=>y.dataset.k===C[i][1]).className='ok';msg='This is <b>'+K.find(z=>z[0]===C[i][1])[1]+'</b>.';draw()},
   strat(i){clr();if(i<0){for(let j=0;j<5;j++)L(()=>{hs=j;msg='<b>'+S[j][0]+'</b>: '+S[j][1]+'.';draw()},j*700);L(()=>{hs=-1;msg='All five layers together: errors are expected, so they are caught at several levels.';draw()},3600)}
    else{hs=i;msg='<b>Error tolerance</b>: margins so that an error does not endanger the flight.';draw()}}
  };
 }
});
}
