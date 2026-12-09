/* 040-01-03 Threat and Error Management (ICAO Annex 1 / Doc 9683, LOSA). Threats: events beyond the crew's influence
   that increase complexity and must be managed: environmental (weather, terrain, airport features, ATC, other traffic)
   and organisational (operational pressure, scheduling, paperwork, maintenance, ground handling, design/certification
   = latent). Anticipated / unexpected / latent. Errors: crew action or inaction leading to deviation from intentions
   or expectations: aircraft handling (manual flying, automation, systems, ground navigation), procedural (SOPs,
   checklists, callouts, briefings, documentation), communication (crew-crew, crew-ATC, misinterpretation).
   Undesired aircraft state: crew-induced position/speed/attitude/configuration deviation with reduced safety margin
   (too high/fast on approach, unstabilised approach, wrong taxiway, wrong flap). Countermeasures: planning (briefings,
   contingency), execution (monitoring, cross-check), review (evaluate, modify plans); systemic hard (ACAS, GPWS) and
   soft (SOPs, checklists, briefings, training). */
{
const U=ATPL.U;
const C={env:['Threat \u2013 environmental','var(--cold)'],org:['Threat \u2013 organisational','var(--cold)'],hand:['Error \u2013 aircraft handling','var(--hot)'],proc:['Error \u2013 procedural','var(--hot)'],com:['Error \u2013 communication','var(--hot)'],uas:['Undesired aircraft state','var(--bad)']};
const CASES=[
 ['Thunderstorm cell near the destination','env','Weather, terrain, airport features, ATC and traffic are environmental threats: some can be planned for, some arise suddenly; all are managed in real time.'],
 ['Confusing taxiway signs at a busy airport','env','Airport features are environmental threats.'],
 ['Pressure to leave on time after a long delay','org','Operational pressure, rosters, paperwork, maintenance and design issues come from the organisation: often latent.'],
 ['Equipment design flaw that no one has noticed yet','org','A latent threat: it lies dormant in the system until something triggers it.'],
 ['Rough manual flying lets the speed run 15 kt high','hand','Handling: manual control, automation inputs, systems, ground navigation (e.g. wrong taxiway turn).'],
 ['Wrong autopilot mode selected','hand','Automation input = aircraft handling.'],
 ['Checklist item skipped: take-off with no flap','proc','Procedural: checklists, SOPs, callouts, briefings, documentation (wrong mass or fuel figures written down).'],
 ['Descent checklist done from memory','proc','Not following the SOP = procedural. The other pilot should insist on doing it properly, now.'],
 ['Wrong read-back that nobody corrects','com','Communication: crew-ATC or pilot-pilot misunderstanding.'],
 ['Aircraft too high and too fast on final','uas','UAS: a position, speed, attitude or configuration deviation caused by the crew, with reduced safety margins. Act at once to recover.'],
 ['Taxiing on the wrong taxiway','uas','The aeroplane is in the wrong place: an undesired aircraft state (the wrong turn itself was a handling error).']];
ATPL.add({id:'hf-tem',subj:'040',sub:'040-01-03',n:1,
 title:'Threat and Error Management (TEM)',
 short:'Threats (environmental / organisational), errors (handling / procedural / communication), undesired aircraft states, countermeasures',
 weight:'~45%',
 expl:'TEM looks at every flight as a chain. <b>Threats</b> come from outside the crew\u2019s control and make the flight harder: weather, terrain, busy airports (<b>environmental</b>), or time pressure, rosters, paperwork, design issues (<b>organisational</b>). <b>Errors</b> are things the crew does or fails to do: <b>handling</b> (flying, automation, taxiing), <b>procedural</b> (SOPs, checklists, callouts) and <b>communication</b>. A badly managed threat or error can put the aeroplane in an <b>Undesired Aircraft State (UAS)</b>: wrong place, speed, attitude or configuration, with smaller safety margins. Countermeasures catch them at each step.',
 traps:[
  {q:'Two families of threats: ENVIRONMENTAL (weather, terrain, airport, ATC, traffic) and ORGANISATIONAL (operational pressure, scheduling, maintenance, documents, design and certification). Many organisational threats are latent.',
   a:'A volcanic eruption or a contaminated runway = environmental; heavy workload with minimum rest = organisational.',
   show:s=>s.chain(0)},
  {q:'Three types of crew error: aircraft HANDLING, PROCEDURAL, COMMUNICATION.',
   a:'Wrong autopilot mode = handling; missed checklist item = procedural; misheard message = communication. A procedural error means the crew was interacting with a procedure.',
   show:s=>s.chain(1)},
  {q:'Undesired Aircraft State: a crew-induced deviation of position, speed, attitude or configuration that reduces safety margins (e.g. too high and fast on approach, unstabilised approach, wrong taxiway, wrong flap). Recover immediately.',
   a:'<span class="no">Not</span> a UAS: the outcome itself (accident, hard landing with gear collapse), or a threat like predicted windshear.',
   show:s=>s.chain(2)},
  {q:'Countermeasures: PLANNING (briefings, contingency plans: foreseeable threats), EXECUTION (monitoring and cross-checking while it happens: PM spots a wrong heading set), REVIEW (evaluating and changing the plan). Systemic: hard (ACAS, GPWS) and soft (SOPs, checklists).',
   a:'A briefing that covers the expected weather turns the threat into a managed one.',
   show:s=>s.chain(3)},
  {q:'Captain does the checklist from memory (an SOP violation): the first officer speaks up now and insists on reading the checklist, so nothing is missed.',
   a:'Not: stay silent, do it secretly, or wait until after landing.',
   show:s=>s.card(7)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="te-f" viewBox="0 0 360 170" role="img" aria-label="TEM chain"></svg></div>
  <div class="card" style="padding:12px;margin:8px 0"><small id="te-n" style="color:var(--mute)"></small><p id="te-q" style="font-weight:600;margin:4px 0 0"></p></div>
  <p class="say" id="te-say"></p><div class="ctls" id="te-c"></div>`;
  const f=root.querySelector('#te-f'),qq=root.querySelector('#te-q'),nn=root.querySelector('#te-n'),say=root.querySelector('#te-say');
  let i=0,ans=null,cm=-1,t=0,msg='';
  const ST=[['THREAT',20],['ERROR',135],['UAS',250]];
  function draw(dt){t+=dt;let s='';
   ST.forEach(([n,x],k)=>{const on=cm===k||(ans&&((k===0&&/env|org/.test(CASES[i][1]))||(k===1&&/hand|proc|com/.test(CASES[i][1]))||(k===2&&CASES[i][1]==='uas')));
    s+=`<rect x="${x}" y="20" width="90" height="50" rx="8" style="fill:${on?(k===2?'var(--bad)':k===1?'var(--hot)':'var(--cold)'):'var(--card)'};stroke:var(--ink);stroke-width:${on?3:1.5}"/><text x="${x+45}" y="50" text-anchor="middle" style="font:700 14px Barlow;fill:${on?'#fff':'var(--ink)'}">${n}</text>`;
    if(k<2)s+=`<path d="M${x+92} 45 h20 m-6 -5 l6 5 l-6 5" style="fill:none;stroke:var(--mute);stroke-width:2"/>`});
   s+=`<text x="65" y="88" text-anchor="middle" class="lbl2">outside crew control</text><text x="180" y="88" text-anchor="middle" class="lbl2">crew act / omission</text><text x="295" y="88" text-anchor="middle" class="lbl2">reduced margins</text>`;
   const CM=[['Planning',20,'briefings'],['Execution',135,'monitor, cross-check'],['Review',250,'evaluate, modify']];
   CM.forEach(([n,x,d],k)=>{const on=cm===3;s+=`<rect x="${x}" y="108" width="90" height="44" rx="8" style="fill:${on?'var(--good)':'var(--bg)'};stroke:var(--good);stroke-width:2"/><text x="${x+45}" y="126" text-anchor="middle" style="font:700 12px Barlow;fill:${on?'#fff':'var(--ink)'}">${n}</text><text x="${x+45}" y="142" text-anchor="middle" style="font:600 9px Barlow;fill:${on?'#fff':'var(--mute)'}">${d}</text>`});
   s+=`<text x="180" y="166" text-anchor="middle" class="lbl2">countermeasures</text>`;
   f.innerHTML=s;
   nn.textContent=`Case ${i+1} of ${CASES.length} \u2013 classify it`;qq.textContent=CASES[i][0];
   say.innerHTML=msg||(ans?(ans===CASES[i][1]?'<span class="ok">Right</span>: ':'<span class="no">No</span>, it is <b>'+C[CASES[i][1]][0]+'</b>. ')+CASES[i][2]:'Pick the category below.')}
  const c=root.querySelector('#te-c');
  const box=document.createElement('div');box.className='seg';box.style.flexWrap='wrap';
  box.innerHTML=Object.entries(C).map(([k,[n]])=>`<button type="button" class="btn" data-k="${k}">${n}</button>`).join('');c.appendChild(box);
  box.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{ans=b.dataset.k;msg='';cm=-1}));
  const nx=document.createElement('div');nx.className='seg';nx.innerHTML='<button type="button" class="btn">Next case</button>';c.appendChild(nx);
  nx.querySelector('button').addEventListener('click',()=>{i=(i+1)%CASES.length;ans=null;msg='';cm=-1});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';cm=-1;ans=null};
  const DEMO=[0,4,9];
  return{
   chain(k){clr();cm=k;if(k<3){i=DEMO[k];L(()=>{ans=CASES[i][1]},1200)}else{i=0;msg='Planning catches foreseeable threats (briefing the storm); execution catches errors as they happen; review fixes the plan. Hard systemic: ACAS, GPWS. Soft: SOPs, checklists.'}},
   card(n){clr();i=n;L(()=>{ans=CASES[n][1]},1000)}
  };
 }
});
}
