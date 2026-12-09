/* 040-03-01 Attention and vigilance. Selective attention (one source at a time, needed because the central decision
   maker and working memory are limited) vs divided attention (switching rapidly between tasks; works if one task is
   an automated motor programme, e.g. flying while making a radio call; two tasks needing the same resource, e.g.
   reading + listening, interfere). Cocktail-party effect: relevant info (own callsign) picked up unintentionally.
   Arousal vs performance: inverted U (Yerkes-Dodson): too low = hypovigilance, too high = stress/narrowing.
   Hypovigilance: monotony, low workload, automation, fatigue; can occur at any moment, also when hand-flying (delayed);
   signs: staring at instruments without reading them, muscular heaviness, reduced perception, missed call-outs.
   Countermeasures: conversation, light activity/stretching, alternate activity and rest, active monitoring. */
{
const U=ATPL.U;
ATPL.add({id:'ip-attn',subj:'040',sub:'040-03-01',n:2,
 title:'Attention, arousal and vigilance',
 short:'Selective vs divided attention; inverted-U arousal curve; hypovigilance in quiet cruise and how to fight it',
 weight:'~30%',
 expl:'Your mind can consciously handle only <b>one thing at a time</b>. <b>Selective attention</b> picks one source; <b>divided attention</b> switches quickly between several, and works only if one task runs on autopilot in your head (like holding level while talking on the radio). How well you perform depends on <b>arousal</b>: too little and you drift into <b>hypovigilance</b> (staring at the panel without reading it), too much and stress narrows your attention. Best is the middle of the curve. Quiet, automated cruise is where hypovigilance creeps in.',
 traps:[
  {q:'Performance vs arousal is an inverted U: low arousal = hypovigilance, high arousal = stress and narrowed attention. Very high motivation raises arousal too and can hurt performance.',
   a:'Monitoring the instruments in cruise is a state of vigilance that needs a certain level of arousal; the attention is then drawn by the abnormal gauge.',
   show:s=>s.arousal()},
  {q:'Hypovigilance: monotony, low workload, automation, fatigue. Signs: staring at the instruments for minutes without reading them, muscular heaviness, reduced perception, missed call-outs.',
   a:'It can happen at any moment of the flight, also when hand-flying a light aircraft (just later).',
   show:s=>s.cruise(0)},
  {q:'Against hypovigilance: talk to each other, light physical activity (stretching), alternate periods of activity and rest, actively follow the flight and the radio.',
   a:'<span class="no">Not</span> a big meal, not dimming the lights, not drugs.',
   show:s=>s.cruise(1)},
  {q:'Selective attention = one source at a time (fixating on airspeed and missing the glideslope). Divided attention = switching between tasks; possible when one is an automated skill.',
   a:'Reading and listening attentively at the same time do not work; flying straight and level while talking does.',
   show:s=>s.div()},
  {q:'Cocktail-party effect: an attention mechanism that picks up relevant information (your own callsign) without you trying to listen.',
   a:'It belongs to attention, not to communication or cohesion.',
   show:s=>s.cock()}
 ],
 build(root){
  root.innerHTML=`<div class="graph" id="at-g" style="height:240px"></div>
  <div class="kv" id="at-k"></div><p class="say" id="at-say"></p><div class="ctls" id="at-c"></div>`;
  const g=root.querySelector('#at-g'),k=root.querySelector('#at-k'),say=root.querySelector('#at-say'),c=root.querySelector('#at-c');
  let msg='',cv=0,txt='';
  const perf=a=>Math.exp(-Math.pow((a-55)/26,2));
  function draw(){const W=g.clientWidth||340,H=g.clientHeight||240,x0=30,x1=W-12,y0=H-30,y1=16;
   const ar0=sA.get(),T=sT.get(),act=cv;const decay=Math.max(0,T*(act?0.15:0.55));const ar=Math.max(0,ar0-decay);
   const sx=a=>x0+(x1-x0)*a/100,sy=p=>y0-(y0-y1)*p;
   let s=`<rect x="${sx(0)}" y="${y1}" width="${sx(30)-sx(0)}" height="${y0-y1}" style="fill:var(--cold);opacity:.08"/><rect x="${sx(80)}" y="${y1}" width="${sx(100)-sx(80)}" height="${y0-y1}" style="fill:var(--bad);opacity:.08"/>`;
   s+=`<text x="${sx(15)}" y="${y1+14}" text-anchor="middle" class="lbl2">hypovigilance</text><text x="${sx(90)}" y="${y1+14}" text-anchor="middle" class="lbl2">stress</text><text x="${sx(55)}" y="${y1+14}" text-anchor="middle" class="lbl2" style="fill:var(--good)">optimum</text>`;
   let d='';for(let a=0;a<=100;a+=2)d+=(a?'L':'M')+sx(a).toFixed(1)+' '+sy(perf(a)).toFixed(1);
   s+=`<path d="${d}" style="fill:none;stroke:var(--hot);stroke-width:2.5"/><circle cx="${sx(ar)}" cy="${sy(perf(ar))}" r="7" style="fill:var(--ink)"/>`;
   s+=`<text x="${(x0+x1)/2}" y="${H-8}" text-anchor="middle" class="lbl2">arousal \u2192</text><text x="12" y="${(y0+y1)/2}" class="lbl2" transform="rotate(-90 12 ${(y0+y1)/2})" text-anchor="middle">performance</text>`;
   if(txt)s+=`<text x="${x1}" y="${y1+56}" text-anchor="end" style="font:700 12px Barlow;fill:var(--hot)">${txt}</text>`;
   g.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
   const p=perf(ar);
   k.innerHTML=`<div><small>Arousal</small><b>${Math.round(ar)}</b></div><div><small>Performance</small><b class="${p<0.5?'dn':''}">${Math.round(p*100)}<i>%</i></b></div><div><small>State</small><b style="font-size:16px">${ar<30?'hypovigilant':ar>80?'stressed':'alert'}</b></div>`;
   say.innerHTML=msg||(T&&!act?'Monotonous cruise: arousal slowly drains away.':'Move arousal and watch performance.')}
  const sA=U.slider(c,{label:'Arousal (workload, stress, motivation)',min:0,max:100,val:55,on:draw});
  const sT=U.slider(c,{label:'Minutes of quiet automated cruise',min:0,max:60,step:5,val:0,fmt:v=>v+' min',on:draw});
  const cs=U.seg(c,{label:'Countermeasures',opts:[['0','None'],['1','Talk, stretch, rest in turns']],val:'0',on:v=>{cv=+v;draw()}});
  U.observe(g,draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';txt='';gen++};
  const to=(sl,v,ms,done)=>{const G=gen;U.tween(sl.get(),v,ms,x=>{if(G===gen)sl.set(Math.round(x))},()=>{if(G===gen&&done)done()})};
  return{
   arousal(){clr();sT.set(0);cs.set('0');sA.set(10);msg='Low arousal: poor performance.';draw();L(()=>to(sA,55,1500,()=>{msg='Middle of the curve: best performance.';draw();L(()=>to(sA,95,1500,()=>{msg='Over-aroused (stress, over-motivation): performance falls again.';draw()}),1200)}),1200)},
   cruise(cm){clr();sA.set(55);cs.set(String(cm));sT.set(0);draw();to(sT,60,3500,()=>{msg=cm?'With conversation, stretching and rest in turns, arousal stays near the optimum.':'After an hour of quiet cruise: hypovigilant, eyes on the panel, nothing read.';draw()})},
   div(){clr();sT.set(0);cs.set('0');sA.set(55);txt='speed \u2714  glideslope \u2718';msg='Selective attention on airspeed: the glideslope deviation goes unnoticed.';draw();L(()=>{txt='fly (automatic) + radio call (conscious)';msg='Divided attention works when one task is an automated motor programme.';draw()},3000)},
   cock(){clr();sT.set(0);cs.set('0');sA.set(40);txt='\u201c\u2026G-ABCD\u2026\u201d \u2190 own callsign!';msg='Busy cockpit noise, yet your own callsign jumps out: cocktail-party effect.';draw()}
  };
 }
});
}
