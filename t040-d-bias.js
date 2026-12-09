/* 040-03-03 Biases, group effects and hazardous attitudes in decision-making.
   Confirmation bias: once a mental model exists, undue weight to confirming info, contradicting info ignored.
   Plan continuation bias / press-on-itis (get-there-itis): continuing the original plan despite cues to change
   (common in approach/landing, VFR into deteriorating weather). Habit/frequency (routine) bias: familiar solution first.
   Group effects: conformity, risky shift (groups take riskier decisions, blame shared), groupthink (extreme
   conformity, false agreement; too much cohesion). External pressure: passengers, schedule, money.
   Hazardous attitudes (FAA): anti-authority, impulsivity, invulnerability, macho, resignation.
   After a decision: actively look for evidence that contradicts it. */
{
const U=ATPL.U;
const CAT=[['conf','Confirmation bias'],['plan','Plan continuation'],['habit','Habit / routine'],['risky','Risky shift'],['gthink','Groupthink'],['press','External pressure'],
 ['macho','Macho'],['invul','Invulnerability'],['impul','Impulsivity'],['resig','Resignation'],['anti','Anti-authority']];
const CARDS=[
 ['The crew decided the vibration came from the left engine. Every later sign that fits is noted; the fire warning on the right side is explained away.','conf'],
 ['VFR in a valley, cloud lowering on the ridges. The pilot keeps going: "it will be clear on the other side".','plan'],
 ['Before even reading the flight plan, the pilot tells the fueller "the usual amount" because he always flies this route.','habit'],
 ['Three pilots discuss a marginal approach. Together they accept a risk none of them would have accepted alone.','risky'],
 ['Nobody wants to break the good mood; everyone agrees, doubts are kept silent and the plan is never challenged.','gthink'],
 ['A passenger offers a bonus if the aircraft lands at destination despite below-minima weather.','press'],
 ['At the debrief, told he did not fly the required speeds: "I am a very good pilot, I do not need that".','macho'],
 ['"Icing accidents happen to other people, not to me."','invul'],
 ['A warning light comes on and the pilot instantly switches things off without diagnosing.','impul'],
 ['"Whatever I do now will not change anything."','resig'],
 ['"These SOP call-outs are pointless, I will skip them."','anti']];
ATPL.add({id:'dm-bias',subj:'040',sub:'040-03-03',n:2,
 title:'Biases, group effects and hazardous attitudes',
 short:'Confirmation bias, plan continuation, habit bias, risky shift, groupthink, pressure and the five hazardous attitudes',
 weight:'~50%',
 expl:'Once you have a picture in your head, you tend to see only what <b>confirms</b> it and to ignore what contradicts it: that is <b>confirmation bias</b>. Its cousin, <b>plan continuation</b> (press-on-itis), keeps you on the original plan even when the weather says otherwise. Habit makes you pick the familiar solution. Groups have their own traps: a group tends to accept <b>more risk</b> than each member alone (risky shift, the blame is shared) and too much harmony leads to <b>groupthink</b>. The cure: after deciding, actively hunt for evidence <b>against</b> your decision.',
 traps:[
  {q:'Confirmation bias = giving undue weight to information that supports the current mental model and ignoring what says the hypothesis is poor.',
   a:'Once a decision is made, monitor carefully the evidence that CONTRADICTS it. Do not ignore it, do not just collect confirmations.',
   show:s=>s.bias(85)},
  {q:'Continuing towards destination in worsening weather instead of diverting = plan continuation bias (press-on-itis); a big factor in approach and landing accidents.',
   a:'Passengers, schedule or money add external pressure; the right answer is always to divert if necessary.',
   show:s=>s.card(1)},
  {q:'A group usually takes a RISKIER decision than its members alone (risky shift), partly because blame is shared.',
   a:'Groupthink = extreme conformity giving false agreement; it comes from too much cohesion and is negative.',
   show:s=>s.card(3)},
  {q:'Habit/frequency bias: choosing the most familiar solution first, even if not the best (ordering the usual fuel before planning).',
   a:'Biases plus group effects (peer pressure) are the main sources of error in decision-making.',
   show:s=>s.card(2)},
  {q:'Hazardous attitudes: Macho = overestimates himself and must prove it; Invulnerability = "it will not happen to me"; Impulsivity, Resignation, Anti-authority.',
   a:'Answering a debrief with "I am a very good pilot" is macho.',
   show:s=>s.card(6)}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="db-f"></div><div class="card" id="db-card"></div><div class="opts" id="db-o"></div><p class="say" id="db-say"></p><div class="ctls" id="db-c"></div>`;
  const f=root.querySelector('#db-f'),card=root.querySelector('#db-card'),o=root.querySelector('#db-o'),say=root.querySelector('#db-say'),c=root.querySelector('#db-c');
  let ci=0,msg='';
  function draw(){
   const b=sB.get()/100,con=sN.get(),pro=4,wCon=con*(1-0.85*b),wPro=pro*(1+0.5*b);
   const tilt=Math.max(-18,Math.min(18,(wCon-wPro)*3));
   const cx=180,cy=70;let s='';
   s+=`<path d="M${cx} ${cy} l-14 60 h28 z" style="fill:var(--mute)"/>`;
   s+=`<g transform="rotate(${tilt.toFixed(1)} ${cx} ${cy})"><line x1="${cx-130}" y1="${cy}" x2="${cx+130}" y2="${cy}" style="stroke:var(--ink);stroke-width:4"/>`;
   const pan=(x,n,w,col,lab)=>{let t=`<line x1="${x}" y1="${cy}" x2="${x}" y2="${cy+22}" style="stroke:var(--mute)"/><rect x="${x-44}" y="${cy+22}" width="88" height="6" rx="3" style="fill:var(--mute)"/>`;
    for(let i=0;i<n;i++)t+=`<rect x="${x-40+(i%5)*17}" y="${cy+6-Math.floor(i/5)*14}" width="14" height="12" rx="2" style="fill:${col};opacity:${(0.35+0.65*w/n/1.5).toFixed(2)}"/>`;
    return t+`<text x="${x}" y="${cy+46}" text-anchor="middle" class="lbl2">${lab}</text>`};
   s+=pan(cx-100,pro,wPro,'var(--good)','confirms: "continue"')+pan(cx+100,con,wCon,'var(--bad)','contradicts: "divert"')+'</g>';
   s+=`<text x="${cx}" y="160" text-anchor="middle" class="lbl">Felt decision: ${wCon>wPro?'DIVERT':'CONTINUE'}</text>`;
   f.innerHTML=`<svg viewBox="0 0 360 170">${s}</svg>`;
   card.innerHTML=`<small style="color:var(--mute)">Case ${ci+1} of ${CARDS.length}: which trap is this?</small><p style="margin:6px 0 0">${CARDS[ci][0]}</p>`;
   say.innerHTML=msg||(b>0.5&&con>pro?'Strong bias: the contradicting evidence is there but weighs almost nothing in the head.':'Move the bias slider and add contradicting evidence; then classify the case.');
  }
  o.innerHTML=CAT.map(([k,t])=>`<button type="button" data-k="${k}" style="font-size:16px">${t}</button>`).join('')+`<button type="button" data-k="next" style="font-size:16px">Next case \u203a</button>`;
  const bs=[...o.querySelectorAll('button')];
  const mark=()=>bs.forEach(x=>x.className='');
  bs.forEach(x=>x.addEventListener('click',()=>{const k=x.dataset.k;if(k==='next'){ci=(ci+1)%CARDS.length;mark();msg='';draw();return}
   mark();const ok=k===CARDS[ci][1];x.className=ok?'ok':'ko';if(!ok)bs.find(y=>y.dataset.k===CARDS[ci][1]).className='ok';
   msg=ok?'Correct.':'It is <b>'+CAT.find(z=>z[0]===CARDS[ci][1])[1]+'</b>.';draw()}));
  const sB=U.slider(c,{label:'Strength of confirmation bias',min:0,max:100,val:20,fmt:v=>v+' %',on:()=>{msg='';draw()}});
  const sN=U.slider(c,{label:'Contradicting cues (weather, fuel, warnings)',min:0,max:10,val:2,on:()=>{msg='';draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';mark()};
  const show=i=>{ci=i;const x=bs.find(y=>y.dataset.k===CARDS[i][1]);x.className='ok';msg='This is <b>'+CAT.find(z=>z[0]===CARDS[i][1])[1]+'</b>.';draw()};
  return{
   bias(v){clr();sB.set(0,false);sN.set(8,false);msg='No bias: 8 cues say divert, the scale tips to DIVERT.';draw();L(()=>{sB.set(v,false);msg='Strong confirmation bias: same 8 cues, but they are discounted: the pilot still feels CONTINUE.';draw()},2400)},
   card(i){clr();show(i)}
  };
 }
});
}
