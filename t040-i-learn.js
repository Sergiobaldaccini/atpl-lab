/* 040-03-01 Learning, skills and behaviour levels. Anderson/Fitts skill stages: cognitive (understanding, every step
   conscious) -> associative (practising, fewer errors) -> autonomous (automatic motor programme: once running it
   needs no continuous conscious control, frees mental resources, stored in long-term procedural memory; unused
   skills fade and need retraining). Motor programme errors: action slips and environmental capture (habit takes
   over). Rasmussen SRK: skill-based (routine/handling slips), rule-based (procedures, checklists; wrong rule),
   knowledge-based (new problems, when the rules are inadequate; slow). Learning types: classical conditioning
   (stimulus association), operant conditioning (behaviour shaped by reinforcement; quick trained reactions to
   warnings), cognitive learning/insight (understanding; insight may include trial and error), modelling/imitation
   (instructors' habits copied, slowly re-adapted). Good learning: quality instruction, motivation, feedback,
   reinforcing success. */
{
const U=ATPL.U;
ATPL.add({id:'ip-learn',subj:'040',sub:'040-03-01',n:3,
 title:'Learning, skills and the SRK model',
 short:'Cognitive \u2192 associative \u2192 autonomous; skill, rule and knowledge-based behaviour; operant conditioning for quick reactions',
 weight:'~25%',
 expl:'A new skill starts in the <b>cognitive</b> stage (you think about every step), becomes <b>associative</b> with practice and ends <b>autonomous</b>: a <b>motor programme</b> that runs without conscious control and leaves your mind free. Behaviour can also be sorted by how much thinking it takes (<b>Rasmussen</b>): <b>skill-based</b> (automatic), <b>rule-based</b> (following a procedure or checklist) and <b>knowledge-based</b> (working out a new problem from scratch, slow and tiring). Quick reactions to warnings are trained by repetition with reinforcement: <b>operant conditioning</b>.',
 traps:[
  {q:'Skill stages (Anderson): cognitive \u2192 associative \u2192 autonomous. The more a behaviour is automated, the LESS conscious attention it needs and the MORE mental resources it frees.',
   a:'Example: student watching = cognitive, first officer working through the checklist = associative, relaxed captain = autonomous.',
   show:s=>s.practice()},
  {q:'Motor programmes are stored in long-term (procedural) memory and, once running, need no continuous conscious control, so check their result. Typical errors: action slips and environmental capture (habit takes over).',
   a:'Skills not practised for a long time become less automatic: retraining is needed.',
   show:s=>s.srk(0)},
  {q:'Checklists and SOPs = RULE-based behaviour. Picking the wrong procedure for an alert is a rule-based error. When the rules no longer fit the problem, you shift to KNOWLEDGE-based behaviour.',
   a:'Skill-based errors are routine/handling slips, not knowledge errors.',
   show:s=>s.srk(1)},
  {q:'Operant conditioning = behaviour shaped by reinforcement (reward of a correct result). It trains fast correct reactions to warnings, e.g. stall recovery memory items.',
   a:'Modelling = learning by imitation (habits of instructors are copied and only slowly unlearned). Insight learning may include a trial-and-error phase. Feedback and motivation improve learning.',
   show:s=>s.srk(2)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="le-f" viewBox="0 0 360 230" role="img" aria-label="Skill stages and SRK"></svg></div>
  <div class="kv" id="le-k"></div><p class="say" id="le-say"></p><div class="ctls" id="le-c"></div>`;
  const f=root.querySelector('#le-f'),k=root.querySelector('#le-k'),say=root.querySelector('#le-say'),c=root.querySelector('#le-c');
  let msg='',lv=-1;
  function draw(){const p=sP.get();const att=Math.max(0.1,1-p/100*0.9);const st=p<35?'cognitive':p<75?'associative':'autonomous';
   let s=`<text x="14" y="20" class="lbl">Skill stages</text>`;
   ['Cognitive','Associative','Autonomous'].forEach((n,i)=>{const on=st===n.toLowerCase();s+=`<rect x="${14+i*112}" y="28" width="106" height="30" rx="8" style="fill:${on?'var(--hot)':'var(--card)'};stroke:var(--line)"/><text x="${67+i*112}" y="48" text-anchor="middle" style="font:600 12.5px Barlow;fill:${on?'#fff':'var(--ink)'}">${n}</text>`});
   s+=`<text x="14" y="78" class="lbl2">conscious attention needed</text><rect x="14" y="84" width="330" height="12" rx="6" style="fill:var(--line)"/><rect x="14" y="84" width="${330*att}" height="12" rx="6" style="fill:var(--bad)"/>`;
   s+=`<text x="14" y="112" class="lbl2">spare mental capacity</text><rect x="14" y="118" width="330" height="12" rx="6" style="fill:var(--line)"/><rect x="14" y="118" width="${330*(1-att)}" height="12" rx="6" style="fill:var(--good)"/>`;
   s+=`<text x="14" y="152" class="lbl">Rasmussen: behaviour levels</text>`;
   const SRK=[['Skill','automatic','slips, capture'],['Rule','checklist / SOP','wrong rule'],['Knowledge','new problem','wrong reasoning']];
   SRK.forEach((r,i)=>{const on=lv===i;s+=`<rect x="${14+i*112}" y="160" width="106" height="60" rx="8" style="fill:${on?'var(--ip)':'var(--card)'};stroke:var(--line)"/><text x="${67+i*112}" y="178" text-anchor="middle" style="font:700 12.5px Barlow;fill:${on?'#fff':'var(--ink)'}">${r[0]}</text><text x="${67+i*112}" y="194" text-anchor="middle" style="font:500 10.5px Barlow;fill:${on?'#fff':'var(--mute)'}">${r[1]}</text><text x="${67+i*112}" y="210" text-anchor="middle" style="font:500 10.5px Barlow;fill:${on?'#fff':'var(--mute)'}">error: ${r[2]}</text>`});
   f.innerHTML=s;
   k.innerHTML=`<div><small>Stage</small><b style="font-size:15px">${st}</b></div><div><small>Attention</small><b>${Math.round(att*100)}<i>%</i></b></div><div><small>Spare</small><b class="up">${Math.round((1-att)*100)}<i>%</i></b></div>`;
   say.innerHTML=msg||'Drag the practice slider; tap a level button to see an example.'}
  const sP=U.slider(c,{label:'Practice',min:0,max:100,val:10,fmt:v=>v+' %',on:draw});
  const sl=U.seg(c,{label:'Behaviour level example',opts:[['0','Skill'],['1','Rule'],['2','Knowledge']],val:'',on:v=>{lv=+v;msg=['Holding the attitude while trimming: skill-based. Error type: slip, habit capture.','Running the engine-fire checklist: rule-based.','A failure not in any checklist: knowledge-based, slow and effortful.'][lv];draw()}});
  draw();
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++;lv=-1};
  const to=(v,ms,done)=>{const G=gen;U.tween(sP.get(),v,ms,x=>{if(G===gen)sP.set(Math.round(x))},()=>{if(G===gen&&done)done()})};
  return{
   practice(){clr();sP.set(5);draw();to(100,4000,()=>{msg='Autonomous: the motor programme runs by itself and frees the mind for other tasks.';draw()})},
   srk(i){clr();sP.set(i===0?100:i===1?60:20);sl.set(String(i));if(i===2)msg='Operant conditioning: practise the stall recovery and reinforce the correct result until it becomes an automatic reaction. When no rule fits, you are at the knowledge level.';draw()}
  };
 }
});
}
