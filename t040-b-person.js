/* 040-03-05 Personality, attitude, behaviour, self-concept.
   Personality: unique, relatively STABLE set of characteristics (heredity + upbringing + life experience); in a
   normal adult hardly changes. Attitudes: learned through experience, tendencies to respond to people/things/situations
   in a certain way; can be changed (training). Behaviour: outward result of personality + attitude, adaptable;
   new habits can form when behaviour changes. Self-concept: how you see yourself, formed by self-evaluation and the
   evaluation of others; changes with new roles (upgrade to captain). An under-confident F/O promoted may
   over-compensate with an outward show of assertiveness/aggression. Preferred traits: stable, sociable, assertive,
   non-impulsive, reliable; both person- AND goal-oriented. Anxious personality -> more stress. */
{
const U=ATPL.U;
ATPL.add({id:'bh-person',subj:'040',sub:'040-03-05',n:1,
 title:'Personality, attitude, behaviour, self-concept',
 short:'Stable core vs learned attitudes vs visible behaviour, self-concept and role change, the ideal pilot profile',
 weight:'~45%',
 expl:'Picture three rings. In the centre is <b>personality</b>: your typical way of being, built from heredity, upbringing and life, and <b>stable</b> in a normal adult. Around it are <b>attitudes</b>: learned likes and dislikes, formed by experience, and they <b>can be changed</b> by training. Outside is <b>behaviour</b>: what others actually see you do. It comes out of personality + attitude, and it is the part you can adapt. <b>Self-concept</b> is how you see yourself; it is built from your own judgement and how others react to you, so a new role (captain) changes it.',
 traps:[
  {q:'Behaviour is the outward result of personality and attitude, and it is adaptable. The way a pilot acts in an emergency is behaviour, and it depends on attitude.',
   a:'Personality = stable core; attitude = learned disposition; behaviour = what you do.',
   show:s=>s.layer('beh')},
  {q:'Personality is shaped by heredity AND upbringing AND experience; in a normal healthy adult the traits are stable.',
   a:'Not "fixed at birth", not "changes with mood", not "easily changed by training".',
   show:s=>s.layer('pers')},
  {q:'Attitudes are formed through experience and can be modified by training (unlike the core personality).',
   a:'They are learned tendencies to respond to people, objects or situations in a particular way.',
   show:s=>s.layer('att')},
  {q:'Self-concept = how you see yourself, formed by self-evaluation and the evaluations of others. A co-pilot upgraded to captain: the self-concept changes with the new role.',
   a:'An under-confident F/O promoted may over-compensate with an outward show of aggression and self-assertiveness.',
   show:s=>s.promote()},
  {q:'Preferred pilot profile: stable, sociable, assertive, non-impulsive, reliable; both person- and goal-oriented.',
   a:'An anxious personality tends to feel more stress; a selfish/egocentric one hurts crew cooperation.',
   show:s=>s.ideal()}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="bp-f"></div><div class="ctls" id="bp-c"></div><p class="say" id="bp-say"></p>`;
  const f=root.querySelector('#bp-f'),c=root.querySelector('#bp-c'),say=root.querySelector('#bp-say');
  let hl='',msg='',role='fo';
  const TXT={pers:'<b>Personality</b>: stable core (heredity + upbringing + experience). Change the slider: it hardly moves.',
   att:'<b>Attitudes</b>: learned from experience. Training CAN change them.',
   beh:'<b>Behaviour</b>: the visible part = personality + attitude. Adaptable to the situation.',
   self:'<b>Self-concept</b>: how you see yourself = your own evaluation + what others reflect back.'};
  function draw(){
   const tr=sT.get(),ex=sE.get();
   const R={pers:40,att:72,beh:104};let s='';
   const col=k=>hl===k?'var(--hot)':'var(--line)';
   [['beh',104,'BEHAVIOUR'],['att',72,'ATTITUDES'],['pers',40,'PERSONALITY']].forEach(([k,r,t])=>{
    s+=`<circle cx="120" cy="120" r="${r}" style="fill:var(--card);stroke:${col(k)};stroke-width:${hl===k?4:2}"/>`;
    s+=`<text x="120" y="${120-r+16}" text-anchor="middle" style="font:700 11px 'Barlow Condensed',sans-serif;fill:${hl===k?'var(--hot)':'var(--ink)'}">${t}</text>`});
   /* mobility bars: how much each layer changed with training/experience */
   const dP=Math.min(6,ex*0.06),dA=Math.min(60,tr*0.5+ex*0.15),dB=Math.min(90,tr*0.8+ex*0.2);
   const bar=(y,lab,v,k)=>`<text x="240" y="${y}" class="lbl2">${lab}</text><rect x="240" y="${y+4}" width="110" height="10" rx="5" style="fill:var(--line)"/><rect x="240" y="${y+4}" width="${(1.1*v).toFixed(1)}" height="10" rx="5" style="fill:${hl===k?'var(--hot)':'var(--ip)'}"/>`;
   s+=`<text x="240" y="30" class="lbl">Change achieved</text>`+bar(52,'personality',dP,'pers')+bar(92,'attitudes',dA,'att')+bar(132,'behaviour',dB,'beh');
   /* self-concept mirror */
   const sc=role==='capt'?(sC.get()<40?'over-compensates':'grows into role'):'co-pilot';
   s+=`<rect x="240" y="166" width="110" height="52" rx="8" style="fill:${hl==='self'?'var(--hot)':'var(--card)'};stroke:var(--line)"/><text x="295" y="186" text-anchor="middle" style="font:600 11px Barlow,sans-serif;fill:${hl==='self'?'#fff':'var(--ink)'}">SELF-CONCEPT</text><text x="295" y="206" text-anchor="middle" style="font:500 11px Barlow,sans-serif;fill:${hl==='self'?'#fff':'var(--mute)'}">${sc}</text>`;
   f.innerHTML=`<svg viewBox="0 0 360 232">${s}</svg>`;
   say.innerHTML=msg||TXT[hl]||'Move training and experience: behaviour moves most, attitudes follow, personality hardly changes.';
  }
  const sT=U.slider(c,{label:'Training (CRM, SOP culture)',min:0,max:100,val:20,fmt:v=>v+' %',on:()=>{msg='';draw()}});
  const sE=U.slider(c,{label:'Years of life experience',min:0,max:100,val:10,fmt:v=>Math.round(v/4)+' y',on:()=>{msg='';draw()}});
  const sR=U.seg(c,{label:'Role',opts:[['fo','First officer'],['capt','Upgraded to captain']],val:'fo',on:v=>{role=v;hl='self';msg='';draw()}});
  const sC=U.slider(c,{label:'Self-confidence before upgrade',min:0,max:100,val:60,fmt:v=>v+' %',on:()=>{msg='';draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  return{
   layer(k){clr();hl=k;sT.set(0,false);sE.set(0,false);draw();L(()=>{sT.set(100,false);sE.set(100,false);msg=TXT[k]+' Full training + experience: behaviour '+(k==='beh'?'changes a lot.':k==='att'?'and attitudes change; personality stays.':'and attitudes change, the core barely moves.');draw()},1500)},
   promote(){clr();hl='self';sC.set(20,false);role='fo';sR.set('fo',false);draw();L(()=>{role='capt';sR.set('capt',false);msg='New role, new self-concept. An under-confident F/O may show an outward display of aggression/assertiveness to cover self-doubt.';draw()},1500)},
   ideal(){clr();hl='pers';msg='Ideal profile: <b>stable, sociable, assertive, non-impulsive, reliable</b>; both person- AND goal-oriented. Anxious = more stress.';draw()}
  };
 }
});
}
