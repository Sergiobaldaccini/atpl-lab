/* 040-03-03 Decision-making process. Decision = conscious choice between options to reach a goal.
   Steps: detection -> perception (diagnosis) -> decision -> action -> feedback/review. FAA DECIDE model:
   Detect, Estimate, Choose, Identify, Do, Evaluate (a loop: decisions stay valid only for a limited time).
   Time pressure: satisfice (good-enough option) instead of optimise. Risk = probability x severity.
   Choice depends on: objective, risks of each option, crew capability, time constraints (not hierarchy/relationships).
   Scenario (original): electrical failure, battery for ~30 min, alternate 20 min, destination 30 min. */
{
const U=ATPL.U;
const ST=[['D','Detect','Notice that something has changed and needs a response.'],
 ['E','Estimate','Estimate the need to react: how serious, how much time.'],
 ['C','Choose','Choose a desirable outcome (the goal).'],
 ['I','Identify','Identify the actions that achieve that outcome.'],
 ['D','Do','Do the necessary action.'],
 ['E','Evaluate','Evaluate the effect of the action, then go round again.']];
ATPL.add({id:'dm-decide',subj:'040',sub:'040-03-03',n:1,
 title:'The decision-making loop (DECIDE) and risk',
 short:'Detect-Estimate-Choose-Identify-Do-Evaluate, review your decision, satisfice under time pressure, risk = probability x severity',
 weight:'~50%',
 expl:'Deciding means <b>choosing between options</b> to reach a goal, consciously. The cycle is: notice the problem, understand it, choose, act, then <b>check the result</b>. The DECIDE model spells it: <b>D</b>etect, <b>E</b>stimate, <b>C</b>hoose, <b>I</b>dentify, <b>D</b>o, <b>E</b>valuate. A decision is valid only for a while: things change, so you go round the loop again. With little time you take the first <b>good-enough</b> option (satisfice); with time you compare all of them. Each option is judged by its <b>risk = probability x severity</b>.',
 traps:[
  {q:'DECIDE = Detect, Estimate, Choose, Identify, Do, Evaluate. Not Cross-check, not Communication, not Error, not Illness, not Diet.',
   a:'The first D is Detect (realise a condition needs a reaction); the last E is Evaluate (monitor the effect and correct if needed).',
   show:s=>s.cycle()},
  {q:'Order of the process: detection, perception, decision, action, feedback. Decisions stay valid only for a limited time and must be reviewed.',
   a:'A decision is not irreversible, not automatic for experts, and not always as fast as possible: take the time you need and have.',
   show:s=>s.review()},
  {q:'Battery for 30 min, alternate 20 min, destination 30 min: continuing is bad decision-making (no margin, checklist not done, decision never reviewed).',
   a:'The errors are in risk assessment, option evaluation and review, not just bad luck.',
   show:s=>s.batt()},
  {q:'Under strong time pressure: satisfice (quick, good-enough decision). With time: optimise (compare all options).',
   a:'Do not wait for all the information when there is no time; do not choose just to minimise workload.',
   show:s=>s.time()},
  {q:'Risk assessment uses two factors: probability and severity.',
   a:'The choice then depends on the objective, the risks of each option, crew capability and time. Not on rank or friendship.',
   show:s=>s.risk()}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="dd-f"></div><div class="kv" id="dd-k"></div><p class="say" id="dd-say"></p><div class="ctls" id="dd-c"></div>`;
  const f=root.querySelector('#dd-f'),k=root.querySelector('#dd-k'),say=root.querySelector('#dd-say'),c=root.querySelector('#dd-c');
  let step=0,msg='',opt=-1;
  function draw(){
   const P=sP.get(),S=sS.get(),R=P*S,T=sT.get();
   const cx=110,cy=112,r=78;let s='';
   s+=`<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:none;stroke:var(--line);stroke-width:2"/>`;
   ST.forEach((st,i)=>{const a=-Math.PI/2+i*Math.PI/3,x=cx+r*Math.cos(a),y=cy+r*Math.sin(a),on=i===step;
    s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="21" style="fill:${on?'var(--hot)':'var(--card)'};stroke:var(--line)"/><text x="${x.toFixed(1)}" y="${(y+6).toFixed(1)}" text-anchor="middle" style="font:700 18px 'Barlow Condensed',sans-serif;fill:${on?'#fff':'var(--ink)'}">${st[0]}</text>`});
   const a1=-Math.PI/2+5.5*Math.PI/3;s+=`<text x="${cx}" y="${cy-4}" text-anchor="middle" class="lbl">${ST[step][1]}</text><text x="${cx}" y="${cy+12}" text-anchor="middle" class="lbl2">step ${step+1} of 6</text>`;
   
   // risk matrix
   const mx=228,my=30,cs=24;
   for(let p=1;p<=5;p++)for(let q=1;q<=5;q++){const v=p*q,col=v>12?'var(--bad)':v>4?'#e0a020':'var(--good)';
    s+=`<rect x="${mx+(q-1)*cs}" y="${my+(5-p)*cs}" width="${cs-2}" height="${cs-2}" rx="3" style="fill:${col};opacity:${p===P&&q===S?1:.28}"/>`}
   s+=`<circle cx="${mx+(S-.5)*cs-1}" cy="${my+(5.5-P)*cs-1}" r="6" style="fill:var(--ink)"/>`;
   s+=`<text x="${mx+60}" y="${my-8}" text-anchor="middle" class="lbl">Risk matrix</text><text x="${mx+60}" y="${my+5*cs+14}" text-anchor="middle" class="lbl2">severity \u2192</text><text x="${mx-6}" y="${my+60}" class="lbl2" text-anchor="middle" transform="rotate(-90 ${mx-6} ${my+60})">probability \u2192</text>`;
   // scenario bars
   const by=228,bx=12,sc=6.4;
   s+=`<text x="${bx}" y="${by}" class="lbl">Scenario: battery only after double generator failure</text>`;
   const rows=[['Battery endurance',30,'var(--cold)'],['To alternate',20,opt===0?'var(--good)':'var(--mute)'],['To destination',30,opt===1?'var(--bad)':'var(--mute)']];
   rows.forEach((rw,i)=>{const y=by+14+i*30;s+=`<text x="${bx}" y="${y+12}" class="lbl2">${rw[0]}</text><rect x="${bx+108}" y="${y}" width="${rw[1]*sc}" height="16" rx="4" style="fill:${rw[2]}"/><text x="${bx+112+rw[1]*sc}" y="${y+12}" class="lbl2">${rw[1]} min</text>`});
   s+=`<line x1="${bx+108+30*sc}" y1="${by+8}" x2="${bx+108+30*sc}" y2="${by+104}" style="stroke:var(--bad);stroke-dasharray:4 3"/>`;
   if(opt>=0)s+=`<text x="${bx}" y="${by+120}" class="lbl" style="fill:${opt?'var(--bad)':'var(--good)'}">${opt?'Margin 0 min: no reserve if anything changes':'Margin about 10 min: the safer option'}</text>`;
   f.innerHTML=`<svg viewBox="0 0 360 356">${s}</svg>`;
   k.innerHTML=`<div><small>Risk P x S</small><b class="${R>12?'dn':R>4?'':'up'}">${R}</b></div><div><small>Time available</small><b>${T}<i>min</i></b></div><div><small>Strategy</small><b>${T<3?'satisfice':'optimise'}</b></div>`;
   say.innerHTML=msg||ST[step][2];
  }
  const sg=U.seg(c,{label:'DECIDE step',opts:ST.map((x,i)=>[String(i),x[0]+(i>3?'\u2009':'')]),val:'0',on:v=>{step=+v;msg='';draw()}});
  const sT=U.slider(c,{label:'Time available to decide',min:1,max:30,val:15,fmt:v=>v+' min',on:()=>{msg='';draw()}});
  const sP=U.slider(c,{label:'Probability that it goes wrong',min:1,max:5,val:2,on:()=>{msg='';draw()}});
  const sS=U.slider(c,{label:'Severity if it goes wrong',min:1,max:5,val:2,on:()=>{msg='';draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';opt=-1};
  return{
   cycle(){clr();for(let i=0;i<6;i++)L(()=>{sg.set(String(i),false);step=i;msg='<b>'+ST[i][1]+'</b>: '+ST[i][2];draw()},i*900)},
   review(){clr();sg.set('5',false);step=5;msg='<b>Evaluate</b>: the situation has changed, so the old decision may no longer be valid...';draw();L(()=>{sg.set('0',false);step=0;msg='...back to <b>Detect</b>. Decisions are valid only for a limited time.';draw()},2200)},
   batt(){clr();sP.set(4,false);sS.set(5,false);sT.set(10,false);opt=1;msg='Continuing to destination uses the whole battery: <b>risk 20</b>, no margin, decision never reviewed.';draw();L(()=>{opt=0;sP.set(2,false);draw();say.innerHTML='Divert to the alternate (and shed non-essential loads): margin left, much lower risk.'},2800)},
   time(){clr();sT.set(25,false);msg='Plenty of time: <b>optimise</b>, compare all options.';draw();L(()=>{sT.set(2,false);msg='Very little time: <b>satisfice</b>, take the first option that is good enough.';draw()},2200)},
   risk(){clr();sP.set(1,false);sS.set(5,false);msg='Unlikely but catastrophic: still needs attention.';draw();L(()=>{sP.set(5,false);msg='Likely and catastrophic: <b>unacceptable</b>. Risk = probability x severity.';draw()},2200)}
  };
 }
});
}
