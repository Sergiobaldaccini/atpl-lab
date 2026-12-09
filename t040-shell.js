/* 040-01-01 Human factors basics: SHELL model (Edwards/Hawkins): central Liveware (the pilot) and its interfaces with
   Software (procedures, checklists, manuals, symbology, computer programs), Hardware (controls, displays, seats,
   instruments), Environment (weather, terrain, noise, temperature, air quality, also the organisational/political
   environment), Liveware (other crew, ATC, cabin crew). Errors happen at mismatched interfaces. Applies to all pilots
   (VFR/IFR, single and multi crew). Competence = knowledge + skills + attitudes; ICAO/EASA core competencies.
   "Iron law": HF cost at design is paid once, compensation in training is paid every day. Murphy's law. */
{
const U=ATPL.U;
const IF={S:['Software','procedures, checklists, manuals, charts, computer programs'],H:['Hardware','controls, displays, instruments, seats, switches'],E:['Environment','weather, terrain, noise, heat, air quality'],L:['Liveware','other crew, ATC, cabin crew']};
const SC=[['chk','Using a checklist','S'],['idx','Illogical index in the ops manual','S'],['proc','Unaware of the windshear go-around procedure','S'],['alt3','Misreading a three-pointer altimeter','H'],['seat','Controls out of reach from the seat','H'],['fat','Heat, noise and turbulence in the cockpit','E'],['rb','Wrong read-back not noticed by the other pilot','L']];
ATPL.add({id:'hf-shell',subj:'040',sub:'040-01-01',n:1,
 title:'SHELL model and pilot competencies',
 short:'Liveware in the centre; errors at the L-S, L-H, L-E, L-L interfaces; competence = knowledge, skills, attitudes; the iron law of design',
 weight:'~30%',
 expl:'The <b>SHELL model</b> puts the human, the <b>Liveware (L)</b>, in the centre and looks at how well he fits with four things around him: <b>Software (S)</b> = procedures, checklists, manuals, symbols, programs; <b>Hardware (H)</b> = the physical cockpit, controls and displays; <b>Environment (E)</b> = weather, noise, heat, and the wider operating conditions; and other <b>Liveware (L)</b> = the other pilot, cabin crew, ATC. Errors grow where an edge does not match. The model is a tool to find and remove sources of error, for every kind of pilot.',
 traps:[
  {q:'S = Software (procedures, checklists, manuals, symbology), NOT safety or security. The five letters: Software, Hardware, Environment, Liveware, Liveware. The human (Liveware) is always in the centre.',
   a:'Using a checklist = L\u2013S. Illogical index in a manual = L\u2013S. Not knowing a procedure = L\u2013S.',
   show:s=>s.pick('chk')},
  {q:'Misreading a three-pointer altimeter, or a control that is hard to reach, is an L\u2013H mismatch (the physical design of the cockpit).',
   a:'Seats, controls, displays and their layout = Hardware.',
   show:s=>s.pick('alt3')},
  {q:'L\u2013L = between people: crew communication, read-backs, leadership and teamwork. L\u2013E = weather, noise, temperature, air quality.',
   a:'The SHELL model applies to VFR and IFR pilots, single and multi crew alike.',
   show:s=>s.pick('rb')},
  {q:'Competence = knowledge + skills + attitudes (to perform a task to the prescribed standard). Core competencies include communication, application of procedures, situation awareness, leadership and teamwork, workload management, problem solving and decision making, flight path management (manual and automatic).',
   a:'<span class="no">Not</span> core competencies: \u201csynergy\u201d, \u201ccaptaincy\u201d, \u201cinterpersonal relationships\u201d, \u201ctechnical knowledge\u201d (knowledge is in the KSA definition).',
   show:s=>s.pick('seat')},
  {q:'\u201cIron law\u201d of human factors: designing for the human costs money once; compensating for a bad design with training costs money every day. Murphy\u2019s law: anything that can go wrong, will go wrong.',
   a:'Training never fully compensates for poor design.',
   show:s=>s.pick('fat')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="sh-f" viewBox="0 0 360 260" role="img" aria-label="SHELL model"></svg></div>
  <p class="say" id="sh-say"></p><div class="ctls" id="sh-c"></div>`;
  const f=root.querySelector('#sh-f'),say=root.querySelector('#sh-say');
  let sel='chk',t=0;
  const POS={L:[130,85],S:[130,10],H:[20,85],E:[240,85],L2:[130,160]};
  function tile(k,lab,on,sub){const[x,y]=POS[k];return`<rect x="${x}" y="${y}" width="100" height="66" rx="10" style="fill:${on?'var(--hot)':k==='L'?'var(--ip)':'var(--card)'};stroke:var(--ink);stroke-width:${on?3:1.5}"/><text x="${x+50}" y="${y+34}" text-anchor="middle" style="font:700 26px Barlow;fill:${on||k==='L'?'#fff':'var(--ink)'}">${lab}</text><text x="${x+50}" y="${y+54}" text-anchor="middle" style="font:600 10px Barlow;fill:${on||k==='L'?'#fff':'var(--mute)'}">${sub}</text>`}
  function draw(dt){t+=dt;const sc=SC.find(x=>x[0]===sel),k=sc[2];const kk=k==='L'?'L2':k;let s='';
   const[cx,cy]=[180,118],[x,y]=POS[kk];const tx=x+50,ty=y+33;const pul=3+Math.sin(t*5)*1.5;
   s+=`<line x1="${cx}" y1="${cy}" x2="${tx}" y2="${ty}" style="stroke:var(--hot);stroke-width:${pul}"/>`;
   s+=tile('S','S',k==='S','Software')+tile('H','H',k==='H','Hardware')+tile('E','E',k==='E','Environment')+tile('L2','L',k==='L','other people')+tile('L','L',false,'the pilot');
   s+=`<text x="180" y="248" text-anchor="middle" class="lbl">interface: L \u2013 ${k}</text>`;
   f.innerHTML=s;
   say.innerHTML=`<b>${sc[1]}</b> \u2192 interface between the pilot and <b>${IF[k][0]}</b> (${IF[k][1]}).`}
  const c=root.querySelector('#sh-c');
  const sS=U.seg(c,{label:'Situation',opts:SC.map(x=>[x[0],x[1]]),val:sel,on:v=>{sel=v}});
  sS.el.querySelector('.seg').style.flexWrap='wrap';
  U.loop(draw);
  return{pick(v){sS.set(v)}};
 }
});
}
