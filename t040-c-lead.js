/* 040-03-04 Cockpit authority gradient, leadership and synergy.
   Autocratic (authoritarian) cockpit: steep gradient, captain's excessive authority reduces communication,
   synergy and cohesion; the captain gets overloaded in high stress. Laissez-faire: flat/inverted gradient,
   passive captain makes few decisions, others decide. Self-centred: each does their own thing assuming others know.
   Synergistic (ideal): decisions taken by the captain but prepared with the crew, flexible agreed boundaries;
   1 + 1 > 2. Cohesion = team spirit, helps most in difficulty; too much -> groupthink.
   Status (hierarchical position, recognised by the group) vs role (functions to perform, partly defined by expectations);
   mismatch: experienced ex-captain as FO, new captain not assertive. Commander = designated by the operator.
   Followership = actively support the leader as a good team player (including speaking up).
   Coaction = working in parallel, each on their assigned part; cooperation = joining forces for a common goal. */
{
const U=ATPL.U;
ATPL.add({id:'cm-lead',subj:'040',sub:'040-03-04',n:2,
 title:'Authority gradient, leadership and synergy',
 short:'Autocratic, laissez-faire, self-centred and synergistic cockpits; status vs role; followership; 1 + 1 > 2',
 weight:'~30%',
 expl:'The <b>authority gradient</b> is the difference in "weight" between captain and co-pilot. Too <b>steep</b> (autocratic) and the co-pilot stops talking; too <b>flat</b> (laissez-faire) and nobody leads. In between is the <b>synergistic</b> cockpit: the captain decides, but with the crew\'s input, so the team does better than two people alone (1 + 1 > 2). <b>Status</b> is your rank and recognition, <b>role</b> is the job you do on this flight: trouble starts when a junior captain flies with a very senior co-pilot and nobody asserts the role.',
 traps:[
  {q:'Autocratic cockpit: steep gradient; excessive authority reduces communication, synergy and cohesion; the captain tends to become overloaded.',
   a:'Autocratic = authoritarian. Captain ignores a more experienced co-pilot\'s inputs and corrections = autocratic captain + weak (non-assertive) follower.',
   show:s=>s.set(90,15,'Autocratic')},
  {q:'Laissez-faire: a passive captain makes few suggestions or decisions and lets others decide (wants to please, stays neutral).',
   a:'Self-centred cockpit: each one does their own thing assuming the others know what is going on.',
   show:s=>s.set(15,55,'Laissez-faire')},
  {q:'Synergistic = the ideal: decisions taken by the captain but prepared with the crew; flexible, agreed boundaries; 1 + 1 > 2.',
   a:'Synergy is built from the briefing to the debriefing; it is not automatic and not created by rank alone.',
   show:s=>s.set(60,55,'Synergistic')},
  {q:'Status = hierarchical position and its recognition; role = the functions you must perform. Ex-captain as FO + new captain who does not assert himself = role/status mismatch.',
   a:'The commander is whoever the operator designates for that flight, not the most senior pilot or the left seat.',
   show:s=>s.mismatch()},
  {q:'Followership = actively supporting the leader as a good team player (which includes speaking up), not blind obedience.',
   a:'Coaction = each works in parallel on the assigned part; cooperation = joining forces for a common purpose. Cohesion (team spirit) helps most in difficulty.',
   show:s=>s.set(60,70,'Synergistic')}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="cl-f"></div><div class="kv" id="cl-k"></div><p class="say" id="cl-say"></p><div class="ctls" id="cl-c"></div>`;
  const f=root.querySelector('#cl-f'),k=root.querySelector('#cl-k'),say=root.querySelector('#cl-say'),c=root.querySelector('#cl-c');
  let msg='',stat=false;
  function style(A,B){if(A<30&&B<35)return'Self-centred';if(A<30)return'Laissez-faire';if(A-B>45)return'Autocratic';if(B-A>35)return'Inverted';return'Synergistic'}
  function draw(){const A=sA.get(),B=sB.get(),st=style(A,B);
   const syn=st==='Synergistic'?2.3+(1-Math.abs(A-60-(B-55))/80)*0.3:st==='Autocratic'?1.3:st==='Inverted'?1.4:1.2;
   const com=st==='Synergistic'?'open':st==='Autocratic'?'one-way':st==='Laissez-faire'?'vague':'little';
   let s='';const base=150,h1=20+A*1.0,h2=20+B*1.0;
   s+=`<rect x="40" y="${base-h1}" width="70" height="${h1}" rx="6" style="fill:var(--hot)"/><text x="75" y="${base+16}" text-anchor="middle" class="lbl">Captain</text>`;
   s+=`<rect x="250" y="${base-h2}" width="70" height="${h2}" rx="6" style="fill:var(--cold)"/><text x="285" y="${base+16}" text-anchor="middle" class="lbl">Co-pilot</text>`;
   s+=`<line x1="110" y1="${base-h1}" x2="250" y2="${base-h2}" style="stroke:var(--ink);stroke-width:3;stroke-dasharray:6 4"/>`;
   const col=st==='Synergistic'?'var(--good)':'var(--bad)';
   s+=`<text x="180" y="${Math.min(base-h1,base-h2)-14}" text-anchor="middle" style="font:700 15px 'Barlow Condensed',sans-serif;fill:${col}">${st} ${st==='Inverted'?'(co-pilot takes over)':''}</text>`;
   if(stat)s+=`<text x="75" y="${base-h1+16}" text-anchor="middle" style="font:600 11px Barlow;fill:#fff">ROLE: cmdr</text><text x="285" y="${base-h2+16}" text-anchor="middle" style="font:600 11px Barlow;fill:#fff">STATUS: senior</text>`;
   s+=`<text x="180" y="190" text-anchor="middle" class="lbl2">1 + 1 = ${syn.toFixed(1)}</text>`;
   f.innerHTML=`<svg viewBox="0 0 360 200">${s}</svg>`;
   k.innerHTML=`<div><small>Communication</small><b>${com}</b></div><div><small>Synergy</small><b class="${syn>2?'up':'dn'}">${syn.toFixed(1)}</b></div><div><small>Gradient</small><b>${A-B>45?'steep':Math.abs(A-B)<=45&&A>=30?'moderate':'flat/inv.'}</b></div>`;
   const D={Autocratic:'Captain decides alone; the co-pilot stops offering information. Communication, synergy and cohesion fall; captain overloaded under stress.',
    'Laissez-faire':'Passive captain: few suggestions or decisions, others decide by default.',
    'Self-centred':'Nobody leads and nobody shares: each does their own thing assuming the others know.',
    Inverted:'Weak captain, dominant co-pilot: the co-pilot takes over the commander\'s role.',
    Synergistic:'Captain decides, crew prepares and challenges: the team performs better than the sum of the individuals.'};
   say.innerHTML=msg||D[st]}
  const sA=U.slider(c,{label:'Captain: authority / dominance',min:0,max:100,val:60,on:()=>{msg='';stat=false;draw()}});
  const sB=U.slider(c,{label:'Co-pilot: assertiveness',min:0,max:100,val:55,on:()=>{msg='';stat=false;draw()}});
  draw();
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';stat=false;gen++};
  const to=(sl,v,ms,done)=>{const G=gen;U.tween(sl.get(),v,ms,x=>{if(G===gen)sl.set(Math.round(x))},()=>{if(G===gen&&done)done()})};
  return{
   set(a,b){clr();to(sA,a,1200);to(sB,b,1200)},
   mismatch(){clr();sA.set(20,false);sB.set(85,false);stat=true;msg='New captain (role: commander) with an ex-captain as co-pilot (higher status). The captain does not assert the role: <b>role/status mismatch</b>, the co-pilot continues below minima.';draw();
    L(()=>{to(sA,65,1200);to(sB,60,1200,()=>{stat=true;msg='Captain asserts the role, co-pilot contributes experience: back to synergy.';draw()})},3200)}
  };
 }
});
}
