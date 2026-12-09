/* 040-03-02 Human error types (Reason): unintended = slips (wrong action, attention, e.g. gear instead of flaps; calling
   "3 greens" with gear up) and lapses (omission, memory, e.g. distracted and step forgotten); mistakes = wrong plan
   (rule-based: bad rule or good rule misapplied; knowledge-based: new situation, lack of knowledge); violations =
   deliberate deviation (take-off with tailwind above limit; checklist from memory to save time -> then lapse).
   Skill-based behaviour -> action slips. Habit reversion / environmental capture: acting as on the previous type.
   Active error: front-line operator, human/system interface, immediate effect, quickly detected.
   Latent error: decisions by management/designers/maintenance, dormant, appears under specific conditions
   (cost cuts in training, wrong waypoint in a database, poor window design, excessive rostering).
   Error chain: several links; breaking any link prevents the accident. Errors are inevitable (humans fallible). */
{
const U=ATPL.U;
const T=[['slip','Slip'],['lapse','Lapse'],['rule','Rule-based mistake'],['know','Knowledge-based mistake'],['viol','Violation'],['latent','Latent error']];
const C=[['Asked for "flaps up", the pilot moves the gear lever instead.','slip'],
 ['Distracted by a radio call, the pilot never arms the spoilers: that step is simply forgotten.','lapse'],
 ['Tailwind 12 kt, limit 10 kt: "the runway is long", the crew takes off anyway.','viol'],
 ['A rule that works on dry runways is applied on a contaminated one.','rule'],
 ['Facing a failure never seen before, the crew builds the wrong explanation from incomplete knowledge.','know'],
 ['To save money, management cuts recurrent training. Years later a crew lacks the skill in an emergency.','latent'],
 ['A wrong waypoint sits unnoticed in the navigation database for months.','latent'],
 ['After moving to a new type, the pilot reaches for the switch where it was on the old type (habit).','slip']];
ATPL.add({id:'er-types',subj:'040',sub:'040-03-02',n:1,
 title:'Error types: slips, lapses, mistakes, violations',
 short:'Reason\'s classification, active vs latent errors, error chains, habit reversion',
 weight:'~45%',
 expl:'Ask two questions. Was the <b>plan</b> right? If yes but the action went wrong, it is a <b>slip</b> (did the wrong thing) or a <b>lapse</b> (forgot to do something). If the plan itself was wrong, it is a <b>mistake</b>: rule-based (wrong rule) or knowledge-based (did not know enough). If the rule was broken <b>on purpose</b>, it is a <b>violation</b>. <b>Active</b> errors are made at the sharp end and show at once; <b>latent</b> errors are built into the system (management, design, maintenance) and sleep until the right conditions wake them.',
 traps:[
  {q:'Reason\'s categories: slips, lapses, mistakes and violations.',
   a:'Slip = wrong action (gear instead of flaps, "3 greens" with gear up). Lapse = omission/forgetting after a distraction.',
   show:s=>s.card(0)},
  {q:'Checklist done from memory to save time, item missed: a violation followed by a lapse. Taking off above the tailwind limit: a violation.',
   a:'A violation is deliberate; slips and lapses are unintended, made without conscious awareness.',
   show:s=>s.card(2)},
  {q:'Latent error: lies dormant for a long time, hard to identify, appears only under certain conditions (management cost cuts, poor cockpit design, database error, excessive rostering).',
   a:'Active error: committed by the front-line operator at the human/system interface, immediate effect, quickly detected.',
   show:s=>s.latent()},
  {q:'Skill-based behaviour is associated with action slips. Reverting to the procedures of a previous type = habit reversion / environmental capture.',
   a:'Higher risk when the new type is very similar to the old one.',
   show:s=>s.card(7)},
  {q:'Several small errors in a row (interruption, checklist not completed, pump left off) form an error chain: break any link and the accident does not happen.',
   a:'Current view: humans are fallible, errors are inevitable; design systems and procedures to minimise them. Sanctions are not an error-management method.',
   show:s=>s.chain()}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="et-f"></div><div class="card" id="et-card"></div><div class="opts" id="et-o"></div><p class="say" id="et-say"></p>`;
  const f=root.querySelector('#et-f'),card=root.querySelector('#et-card'),o=root.querySelector('#et-o'),say=root.querySelector('#et-say');
  let ci=0,msg='',hl='',chain=-1;
  function draw(){let s='';
   if(chain>=0){const L=['Interruption','List not done','Pump OFF','Take-off'];
    L.forEach((t,i)=>{const x=10+i*88,br=chain>=1&&i===1;s+=`<rect x="${x}" y="50" width="78" height="44" rx="22" style="fill:none;stroke:${br?'var(--good)':i===3&&chain<1?'var(--bad)':'var(--ink)'};stroke-width:3;${br?'stroke-dasharray:6 6':''}"/><text x="${x+39}" y="76" text-anchor="middle" style="font:600 11px Barlow,sans-serif;fill:var(--ink)">${t}</text>`});
    s+=`<text x="180" y="130" text-anchor="middle" class="lbl" style="fill:${chain>=1?'var(--good)':'var(--bad)'}">${chain>=1?'One link broken (checklist completed): chain stops':'Error chain: each link leads to the next'}</text>`;
    f.innerHTML=`<svg viewBox="0 0 360 150">${s}</svg>`;}
   else{const N=(x,y,w,t,k)=>`<rect x="${x}" y="${y}" width="${w}" height="30" rx="8" style="fill:${hl===k?'var(--hot)':'var(--card)'};stroke:var(--line)"/><text x="${x+w/2}" y="${y+20}" text-anchor="middle" style="font:600 12px Barlow,sans-serif;fill:${hl===k?'#fff':'var(--ink)'}">${t}</text>`;
    const ln=(x1,y1,x2,y2)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:var(--mute)"/>`;
    s+=N(110,4,140,'Deliberate?','q1')+ln(150,34,60,52)+ln(210,34,300,52);
    s+=`<text x="88" y="46" class="lbl2">no</text><text x="262" y="46" class="lbl2">yes</text>`;
    s+=N(10,52,120,'Plan was right?','q2')+N(250,52,100,'VIOLATION','viol');
    s+=ln(40,82,40,104)+ln(100,82,190,104)+`<text x="16" y="98" class="lbl2">yes</text><text x="150" y="96" class="lbl2">no: MISTAKE</text>`;
    s+=N(4,104,64,'SLIP','slip')+N(72,104,70,'LAPSE','lapse')+N(150,104,100,'rule-based','rule')+N(254,104,102,'knowledge-b.','know');
    s+=`<text x="4" y="152" class="lbl2">wrong action</text><text x="76" y="152" class="lbl2">omission</text>`;
    s+=`<rect x="10" y="164" width="340" height="30" rx="8" style="fill:${hl==='latent'?'var(--ip)':'var(--card)'};stroke:var(--line)"/><text x="180" y="184" text-anchor="middle" style="font:600 12px Barlow,sans-serif;fill:${hl==='latent'?'#fff':'var(--ink)'}">ACTIVE: front line, at once  |  LATENT: dormant in system</text>`;
    f.innerHTML=`<svg viewBox="0 0 360 200">${s}</svg>`;}
   card.innerHTML=`<small style="color:var(--mute)">Case ${ci+1} of ${C.length}: which error?</small><p style="margin:6px 0 0">${C[ci][0]}</p>`;
   say.innerHTML=msg||'Classify the case with the tree: deliberate? plan right? wrong action or omission?'}
  o.innerHTML=T.map(([k,t])=>`<button type="button" data-k="${k}" style="font-size:16px">${t}</button>`).join('')+`<button type="button" data-k="next" style="font-size:16px;grid-column:1/-1">Next case \u203a</button>`;
  const bs=[...o.querySelectorAll('button')],mark=()=>bs.forEach(x=>x.className='');
  bs.forEach(x=>x.addEventListener('click',()=>{const k=x.dataset.k;mark();chain=-1;if(k==='next'){ci=(ci+1)%C.length;msg='';hl='';draw();return}
   const ok=k===C[ci][1];x.className=ok?'ok':'ko';if(!ok)bs.find(y=>y.dataset.k===C[ci][1]).className='ok';hl=C[ci][1];msg=ok?'Correct.':'It is a <b>'+T.find(z=>z[0]===C[ci][1])[1]+'</b>.';draw()}));
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hl='';chain=-1;mark()};
  const show=i=>{ci=i;hl=C[i][1];bs.find(y=>y.dataset.k===C[i][1]).className='ok';msg='This is a <b>'+T.find(z=>z[0]===C[i][1])[1]+'</b>.';draw()};
  return{
   card(i){clr();show(i)},
   latent(){clr();show(5);L(()=>{mark();show(6)},2500)},
   chain(){clr();chain=0;msg='Interruption, checklist left unfinished, fuel pump never switched on...';draw();L(()=>{chain=1;msg='Finishing the checklist after the interruption breaks the chain.';draw()},2500)}
  };
 }
});
}
