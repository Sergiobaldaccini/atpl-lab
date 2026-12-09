/* 040-03-04 Conflict and conflict resolution; communication techniques.
   Disagreement/differences of opinion are normal and can be helpful. Intrapersonal (inside oneself, e.g. co-pilot unsure
   whether to speak up) vs interpersonal (between people). Escalation: tension/verbal dispute -> entrenched positions,
   verbal aggression -> hostile threats -> may or may not involve violence. Effect: distraction from flying, reduced
   cooperation, may persist after it ends. Resolution: recognise early signs, active listening, metacommunication,
   verbalise mutual expectations, search for common agreement, express own viewpoint, all parties involved,
   arbitration if needed; deal with it at an appropriate time and keep flying. Not: defence, self-justification,
   counter-arguments, giving up your view. Techniques: inquiry (ask to clarify), advocacy (state your view and reason),
   active listening, feedback, metacommunication (communication about communication), arbitration (third party). */
{
const U=ATPL.U;
const LAD=['Difference of opinion','Tension','Entrenched positions','Verbal aggression','Hostile threats','(may) Violence'];
const TECH=[['inq','Inquiry'],['adv','Advocacy'],['al','Active listening'],['fb','Feedback'],['meta','Metacommunication'],['arb','Arbitration']];
const CASES=[['Unsure whether the hold is left or right-handed, the pilot asks ATC.','inq'],
 ['"I trust you, but I think we should take 30 min more fuel: it gives us more options."','adv'],
 ['After landing the FO says: "Good flight, but your non-standard call-outs confused me at one point."','fb'],
 ['"Can we talk about how we are talking to each other? I think we keep misunderstanding."','meta'],
 ['Asking everyone for ideas and doubts, listening and reflecting back what was said.','al'],
 ['A third person (e.g. the chief pilot) is brought in to settle the dispute.','arb']];
ATPL.add({id:'cm-conflict',subj:'040',sub:'040-03-04',n:3,
 title:'Conflict, escalation and communication techniques',
 short:'Intra vs interpersonal conflict, escalation ladder, resolution by active listening and metacommunication; inquiry vs advocacy',
 weight:'~15%',
 expl:'Disagreeing is normal and often <b>useful</b>: a second opinion catches errors. The danger is <b>escalation</b>: from a difference of opinion to tension, fixed positions, verbal aggression, threats and maybe violence. Even a small conflict <b>distracts</b> both pilots from flying, and can linger after it ends. You climb back down by <b>listening actively</b>, talking about <b>how</b> you communicate (metacommunication), saying what each expects and looking for common ground. A conflict inside one person (should I speak up?) is <b>intrapersonal</b>; between people it is <b>interpersonal</b>.',
 traps:[
  {q:'Escalation: tension or verbal dispute grows into hostile threats and may or may not involve violence.',
   a:'Its effect in flight: distraction from the main task and poorer cooperation; crew may still think about it afterwards.',
   show:s=>s.esc()},
  {q:'Best way to solve a conflict: active listening and metacommunication; verbalise expectations, look for common agreement, state your own view, involve all parties.',
   a:'Not defence, self-justification or counter-arguments; not giving up your own view; not staying indifferent.',
   show:s=>s.resolve()},
  {q:'Intrapersonal = inside yourself (co-pilot unsure whether to challenge a respected captain). Interpersonal = between two people.',
   a:'If you feel treated unfairly: point out the problem, keep doing your job, clarify it later at a suitable time.',
   show:s=>s.intra()},
  {q:'Inquiry = asking to clarify; Advocacy = stating your view with the reason; Feedback = telling someone how their action came across.',
   a:'A student asking ATC to repeat or clarify a call uses inquiry. Soliciting everyone\'s ideas and doubts = active listening.',
   show:s=>s.tech(1)},
  {q:'Metacommunication = communication about communication, to find sources of misunderstanding and conflict.',
   a:'It is not body language and not radio/phone communication.',
   show:s=>s.tech(3)}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="cf-f"></div><p class="say" id="cf-say"></p><div class="ctls" id="cf-c"></div><div class="card" id="cf-card"></div><div class="opts" id="cf-o"></div>`;
  const f=root.querySelector('#cf-f'),say=root.querySelector('#cf-say'),c=root.querySelector('#cf-c'),card=root.querySelector('#cf-card'),o=root.querySelector('#cf-o');
  let msg='',ci=0,kind='inter';
  function draw(){const L=Math.round(sE.get());let s='';
   LAD.forEach((t,i)=>{const y=168-i*28,x=20+i*22,on=i<=L;
    s+=`<rect x="${x}" y="${y}" width="150" height="22" rx="5" style="fill:${on?(i>=3?'var(--bad)':i>=1?'#e0a020':'var(--good)'):'var(--card)'};opacity:${on?1:.7}"/><text x="${x+8}" y="${y+15}" style="font:600 12px Barlow;fill:${on?'#fff':'var(--mute)'}">${i+1}. ${t}</text>`});
   const dist=Math.max(0,(L-1))*20;
   s+=`<text x="350" y="150" text-anchor="end" class="lbl">Attention on flying</text><rect x="268" y="160" width="82" height="12" rx="6" style="fill:var(--line)"/><rect x="268" y="160" width="${(82*(100-dist)/100).toFixed(1)}" height="12" rx="6" style="fill:${dist>30?'var(--bad)':'var(--good)'}"/><text x="350" y="188" text-anchor="end" class="lbl2">${100-dist} %</text>`;
   s+=`<text x="10" y="14" class="lbl2">${kind==='intra'?'intrapersonal (inside one pilot)':'interpersonal (between pilots)'}</text>`;
   f.innerHTML=`<svg viewBox="0 0 360 200">${s}</svg>`;
   card.innerHTML=`<small style="color:var(--mute)">Which technique? (${ci+1}/${CASES.length})</small><p style="margin:6px 0 0">${CASES[ci][0]}</p>`;
   say.innerHTML=msg||'Move the escalation slider, or choose a response and watch where the conflict goes.'}
  const sE=U.slider(c,{label:'Escalation stage',min:0,max:5,step:.01,val:0,fmt:v=>String(Math.round(v)+1),on:()=>{msg='';draw()}});
  const gR=U.seg(c,{label:'Response',opts:[['c','Counter-argue / defend'],['g','Give up own view'],['l','Active listening + metacomm.']],val:'l',on:v=>respond(v)});
  o.innerHTML=TECH.map(([k,t])=>`<button type="button" data-k="${k}" style="font-size:16px">${t}</button>`).join('')+`<button type="button" data-k="next" style="font-size:16px;grid-column:1/-1">Next case \u203a</button>`;
  const bs=[...o.querySelectorAll('button')],mark=()=>bs.forEach(x=>x.className='');
  bs.forEach(x=>x.addEventListener('click',()=>{const k=x.dataset.k;mark();if(k==='next'){ci=(ci+1)%CASES.length;msg='';draw();return}
   const ok=k===CASES[ci][1];x.className=ok?'ok':'ko';if(!ok)bs.find(y=>y.dataset.k===CASES[ci][1]).className='ok';msg=ok?'Correct.':'It is <b>'+TECH.find(z=>z[0]===CASES[ci][1])[1]+'</b>.';draw()}));
  draw();
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';kind='inter';mark();gen++};
  const to=(v,ms,done)=>{const G=gen;U.tween(sE.get(),v,ms,x=>{if(G===gen)sE.set(x)},()=>{if(G===gen&&done)done()})};
  function respond(v){clr();const st=Math.max(2,Math.round(sE.get()));sE.set(st,false);draw();
   if(v==='c')to(5,2000,()=>{msg='Defending and counter-arguing: positions harden, the conflict escalates and attention on flying collapses.';draw()});
   else if(v==='g')to(0,1500,()=>{msg='Giving up your view ends the dispute but loses the safety input: the problem is not solved.';draw()});
   else to(0,2000,()=>{msg='Active listening + metacommunication, stating expectations, finding common ground: de-escalation with the issue solved.';draw()})}
  return{
   esc(){clr();sE.set(0,false);draw();to(5,3500,()=>{msg='From a difference of opinion to threats: violence may or may not follow. Attention on flying is gone.';draw()})},
   resolve(){sE.set(4,false);gR.set('l')},
   intra(){clr();sE.set(1,false);kind='intra';msg='The co-pilot thinks the respected captain made a mistake but hesitates to say it: an <b>intrapersonal</b> conflict.';draw();L(()=>{kind='inter';sE.set(2,false);msg='Every time the co-pilot speaks, an argument starts: <b>interpersonal</b> conflict.';draw()},3000)},
   tech(i){clr();ci=i;bs.find(y=>y.dataset.k===CASES[i][1]).className='ok';msg='This is <b>'+TECH.find(z=>z[0]===CASES[i][1])[1]+'</b>.';draw()}
  };
 }
});
}
