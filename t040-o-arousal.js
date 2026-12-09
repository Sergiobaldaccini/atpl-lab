/* 040-03-06 Arousal and performance (Yerkes-Dodson inverted U).
   Arousal = degree of activation of the CNS, preparedness of mind and body for action. Performance vs arousal =
   inverted U: under-arousal -> boredom, inattention, hypovigilance; optimum -> best performance; over-arousal ->
   narrowing of attention (tunnel vision/fixation), faster but less accurate responses, panic, loss of control.
   The optimum is LOWER for complex/difficult tasks and higher for simple tasks. Moderate stress can improve
   performance (eustress). Beyond the optimum ("break point" region) performance drops. Model: Gaussian in arousal,
   centre 50 (simple 62, complex 40), width shrinks for complex tasks. Indicative only. */
{
const U=ATPL.U;
ATPL.add({id:'ov-arousal',subj:'040',sub:'040-03-06',n:1,
 title:'Arousal and performance: the inverted U',
 short:'Under-arousal, optimum, over-arousal, task difficulty, tunnel vision and speed vs accuracy',
 weight:'~20%',
 expl:'<b>Arousal</b> is how "switched on" your brain and body are, ready for action. Too little and you get bored, your attention wanders and you miss things (<b>under-arousal</b>). Too much and you narrow your attention onto one thing, react fast but sloppily, and can end up in panic (<b>over-arousal</b>). In between is the <b>optimum</b>, where performance is best. The curve looks like an upside-down U. For a <b>difficult</b> task the best point is at <b>lower</b> arousal than for an easy task.',
 traps:[
  {q:'The relationship between arousal and flying performance is approximately an inverted U; best performance at OPTIMUM arousal (not lowest, not maximum).',
   a:'Insufficient AND excessive arousal both weaken performance. "Arousal always reduces performance" is wrong.',
   show:s=>s.sweep()},
  {q:'Under-arousal: boredom, lack of attention. Over-arousal: panic, loss of control. Optimum: best performance.',
   a:'High arousal in a complex task narrows the span of attention (tunnel vision, fixation): expected when stress is HIGH.',
   show:s=>s.go(92,'cx')},
  {q:'High arousal leads to faster but less accurate responses.',
   a:'Speed goes up, accuracy goes down: the speed-accuracy trade-off.',
   show:s=>s.go(85,'simple')},
  {q:'The optimum arousal is lower for complex tasks than for simple ones.',
   a:'Start a difficult task within the optimum range, not "over-aroused to push through".',
   show:s=>s.task()},
  {q:'A moderate level of stress can improve performance (eustress). Low anxiety is normal and may help.',
   a:'Stress is not purely negative: none at all means under-arousal.',
   show:s=>s.go(50,'simple')}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="oa-f"></div><div class="ctls" id="oa-c"></div><p class="say" id="oa-say"></p>`;
  const f=root.querySelector('#oa-f'),c=root.querySelector('#oa-c'),say=root.querySelector('#oa-say');
  let msg='';
  const P=(a,t)=>{const m=t==='cx'?38:62,w=t==='cx'?22:28;return Math.exp(-(((a-m)/w)**2)/2)};
  function draw(){
   const a=sA.get(),t=sK.get(),X=v=>30+v*3,Y=p=>170-p*140;
   let s=`<line x1="30" y1="170" x2="335" y2="170" style="stroke:var(--mute)"/><line x1="30" y1="20" x2="30" y2="170" style="stroke:var(--mute)"/>`;
   s+=`<text x="335" y="186" text-anchor="end" class="lbl2">arousal \u2192</text><text x="34" y="16" class="lbl2">performance</text>`;
   s+=`<rect x="30" y="20" width="${X(25)-30}" height="150" style="fill:var(--cold);opacity:.12"/><rect x="${X(78)}" y="20" width="${335-X(78)}" height="150" style="fill:var(--bad);opacity:.12"/>`;
   ['simple','cx'].forEach(k=>{let d='';for(let v=0;v<=100;v+=2)d+=(v?'L':'M')+X(v).toFixed(1)+' '+Y(P(v,k)).toFixed(1);
    s+=`<path d="${d}" style="fill:none;stroke:${k===t?'var(--hot)':'var(--line)'};stroke-width:${k===t?3:2}"/>`});
   s+=`<text x="${X(62)}" y="${Y(1)-6}" text-anchor="middle" class="lbl2">simple</text><text x="${X(38)}" y="${Y(1)-6}" text-anchor="middle" class="lbl2">complex</text>`;
   const p=P(a,t);s+=`<circle cx="${X(a)}" cy="${Y(p)}" r="7" style="fill:var(--ip);stroke:#fff;stroke-width:2"/>`;
   s+=`<text x="${X(12)}" y="160" text-anchor="middle" class="lbl2">bored</text><text x="${X(90)}" y="160" text-anchor="middle" class="lbl2">panic</text>`;
   /* attention cone */
   const span=Math.max(8,70-Math.max(0,a-45)*1.2);
   s+=`<g transform="translate(300 60)"><path d="M0 0 L${-span*0.5} ${-span*0.35} A${span*0.6} ${span*0.6} 0 0 0 ${-span*0.5} ${span*0.35} Z" style="fill:var(--ip);opacity:.35"/><circle r="4" style="fill:var(--ink)"/></g><text x="300" y="${60+Math.max(18,span*0.4+12)}" text-anchor="middle" class="lbl2">attention</text>`;
   f.innerHTML=`<svg viewBox="0 0 345 192">${s}</svg>`;
   const sp=Math.round(40+a*0.6),acc=Math.round(100*Math.min(1,p*1.05)*(a>70?1-(a-70)/80:1));
   const zone=a<25?'<b>Under-arousal</b>: boredom, low vigilance, missed calls.':a>78?'<b>Over-arousal</b>: attention narrows (tunnel vision), fast but inaccurate, risk of panic.':p>0.85?'<b>Optimum</b>: best performance for this task.':'Moving away from the optimum: performance falls.';
   say.innerHTML=msg||zone+` Reaction speed ${sp} %, accuracy ${acc} %.`;
  }
  const sA=U.slider(c,{label:'Arousal',min:0,max:100,val:30,fmt:v=>Math.round(v)+' %',on:()=>{msg='';draw()}});
  const sK=U.seg(c,{label:'Task',opts:[['simple','Simple task'],['cx','Complex task']],val:'simple',on:()=>{msg='';draw()}});
  draw();
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++};
  const to=(v,ms,done)=>{const g=gen;U.tween(sA.get(),v,ms,x=>{if(g===gen)sA.set(x)},()=>{if(g===gen&&done)done()})};
  return{
   sweep(){clr();sK.set('simple',false);sA.set(0);to(100,4000)},
   go(v,k){clr();sK.set(k,false);to(v,1500)},
   task(){clr();sK.set('simple',false);sA.set(62);L(()=>{sK.set('cx',false);msg='Same arousal (62 %), complex task: already past its optimum (~38 %). Difficult task = lower optimum.';draw()},1800)}
  };
 }
});
}
