/* 040-03-05 Hazardous attitudes and self-discipline (classifier).
   Anti-authority ("don't tell me"), impulsivity ("do something quickly"), invulnerability ("won't happen to me"),
   macho ("I can do it", overestimates self), resignation ("what's the use": avoids decisions/responsibility; lowers
   own self-confidence and makes others anticipate less), complacency (unjustified self-confidence, relaxed vigilance).
   Self-discipline: strictly following SOPs to avoid omissions/mistakes; "unable, not ready" when ATC asks for
   immediate take-off before the checks are done. Schedule pressure -> continuing below minima. */
{
const U=ATPL.U;
const CAT=[['anti','Anti-authority'],['impul','Impulsivity'],['invul','Invulnerability'],['macho','Macho'],['resig','Resignation'],['compl','Complacency'],['disc','Self-discipline']];
const ANT={anti:'Follow the rules: they are usually right.',impul:'Not so fast: think first.',invul:'It could happen to me.',macho:'Taking chances is foolish.',resig:'I am not helpless: I can make a difference.',compl:'Stay vigilant: routine is when things slip.',disc:'Keep doing exactly this.'};
const C=[
 ['Debriefed on missed speeds and no crew concept, the pilot answers: "I am an excellent pilot, I can do that safely."','macho'],
 ['"Accidents only happen to others."','invul'],
 ['A pilot avoids making difficult choices and leaves every decision to the other pilot.','resig'],
 ['"These call-outs are pointless, I will skip them."','anti'],
 ['A warning appears: the pilot instantly switches things off without diagnosing.','impul'],
 ['After 10 000 uneventful hours on the route, the cross-checks are skipped because "nothing ever happens here".','compl'],
 ['Before-take-off checks not finished; ATC: "cleared for immediate take-off". Reply: "Unable, not ready."','disc']];
ATPL.add({id:'bh-attit',subj:'040',sub:'040-03-05',n:2,
 title:'Hazardous attitudes and self-discipline',
 short:'Anti-authority, impulsivity, invulnerability, macho, resignation, complacency, and what self-discipline looks like',
 weight:'~25%',
 expl:'Some attitudes are known to be <b>dangerous</b> in the cockpit: <b>anti-authority</b> (rules are not for me), <b>impulsivity</b> (act now, think later), <b>invulnerability</b> (it won\'t happen to me), <b>macho</b> (I am better than everyone and must prove it), <b>resignation</b> (nothing I do matters, so I avoid deciding) and <b>complacency</b> (too relaxed, unjustified self-confidence). Each has an antidote phrase. The opposite of all of them is <b>self-discipline</b>: doing the SOP properly, even when someone pushes you to cut corners.',
 traps:[
  {q:'The hazardous attitudes: anti-authority, impulsivity, invulnerability, macho, resignation, complacency. (Shyness, co-operative, irascibility are NOT on the list.)',
   a:'"I am excellent, I can do it" after a debrief = macho. "It only happens to others" = invulnerability.',
   show:s=>s.card(0)},
  {q:'Resignation = tendency to avoid difficult decisions and responsibility ("what\'s the use"). Dangerous because it lowers the affected pilot\'s self-confidence and the other pilot ends up anticipating less.',
   a:'A pilot who avoids errors by avoiding responsibility is "resigned".',
   show:s=>s.card(2)},
  {q:'Complacency = unjustified self-confidence; vigilance relaxes in routine situations.',
   a:'Not "agreement between the crew" and not fear of flying.',
   show:s=>s.card(5)},
  {q:'"Unable, not ready for departure" to an immediate take-off clearance with checks unfinished = self-discipline (not anti-authority).',
   a:'Self-discipline for safety = strictly following SOPs to avoid omissions and mistakes.',
   show:s=>s.card(6)},
  {q:'Anti-authority = resents being told what to do, sees rules and SOPs as unnecessary. Impulsivity = feels the need to do something, anything, immediately.',
   a:'Schedule pressure (continuing below minima to land on time) is an external pressure, and landing safely afterwards does not make it right.',
   show:s=>s.card(3)}
 ],
 build(root){
  root.innerHTML=`<div class="card" id="ba-card"></div><div class="opts" id="ba-o"></div><p class="say" id="ba-say"></p>`;
  const card=root.querySelector('#ba-card'),o=root.querySelector('#ba-o'),say=root.querySelector('#ba-say');
  let ci=0,msg='';
  function draw(){card.innerHTML=`<small style="color:var(--mute)">Case ${ci+1} of ${C.length}: which attitude?</small><p style="margin:6px 0 0">${C[ci][0]}</p>`;
   say.innerHTML=msg||'Pick the attitude. The answer shows the antidote phrase.'}
  o.innerHTML=CAT.map(([k,t])=>`<button type="button" data-k="${k}" style="font-size:16px">${t}</button>`).join('')+`<button type="button" data-k="next" style="font-size:16px">Next case \u203a</button>`;
  const bs=[...o.querySelectorAll('button')],mark=()=>bs.forEach(x=>x.className='');
  const res=k=>{const r=C[ci][1],nm=CAT.find(z=>z[0]===r)[1];return(k===r?'Correct: ':'It is ')+'<b>'+nm+'</b>. Antidote: "'+ANT[r]+'"'};
  bs.forEach(x=>x.addEventListener('click',()=>{const k=x.dataset.k;mark();if(k==='next'){ci=(ci+1)%C.length;msg='';draw();return}
   const ok=k===C[ci][1];x.className=ok?'ok':'ko';if(!ok)bs.find(y=>y.dataset.k===C[ci][1]).className='ok';msg=res(k);draw()}));
  draw();
  return{card(i){mark();ci=i;bs.find(y=>y.dataset.k===C[i][1]).className='ok';msg=res(C[i][1]);draw()}};
 }
});
}
