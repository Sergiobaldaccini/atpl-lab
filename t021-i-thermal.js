/* 021-07-01 \u00b7 Anti-icing vs de-icing, thermal (bleed-air) anti-ice of wing leading edges/slats and engine intakes:
   piccolo tube, switch on before entering icing, thrust penalty, where ice forms, tail protection only on some types. */
{
const U=ATPL.U;
ATPL.add({id:'i-thermal',subj:'021',sub:'021-07-01',n:1,
 title:'Anti-ice vs de-ice, and hot-air (bleed) anti-ice',
 short:'Prevent vs remove; hot bleed air in the wing leading edge/slats and the engine intake cowl; switch on before icing; thrust penalty; tail only on some types',
 weight:'~40%',
 expl:'<b>Anti-icing</b> means stopping ice from forming at all; <b>de-icing</b> means letting a little ice build up and then breaking it off. Ice collects on the <b>frontal areas</b>: leading edges, engine intakes, probes, windscreens. On jets, the wing leading edges (usually the <b>slats</b>, partly or fully) and the <b>engine intake lips</b> are kept warm with <b>hot bleed air</b> from the compressor. Inside the leading edge a <b>piccolo tube</b> (a pipe full of small holes) sprays the hot air onto the inner skin, and the air is then dumped overboard. Because it is a prevention system, it must be <b>on before</b> entering icing. Taking bleed air costs engine power: <b>maximum thrust is reduced</b>.',
 traps:[
  {q:'Anti-icing prevents ice from forming; de-icing removes ice that has already formed.',
   a:'So anti-ice is switched ON before entering known icing conditions (within the certified limits), not after ice is seen. Try switching it on late: there is ice to melt first.',
   show:s=>s.late()},
  {q:'Large jets: wing leading edges and engine intakes are protected with hot bleed air (thermal anti-icing).',
   a:'<span class="no">Trap:</span> boots, glycol fluid, electric mats, hot oil or hydraulic fluid. Engine intake cowls are fed with HP-compressor bleed air through their own valve.',
   show:s=>s.on()},
  {q:'Hot-air wing anti-ice keeps the wing clean, so aerodynamics are not degraded, but it reduces maximum thrust (and raises fuel flow/EGT).',
   a:'Watch the thrust bar when you switch it on.',
   show:s=>s.on()},
  {q:'Wing anti-ice protects the leading edge and the slats, partly or completely. Not the trailing-edge flaps, not the whole upper or lower surface.',
   a:'Ice forms where the air hits: the frontal (stagnation) areas.',
   show:s=>s.off()},
  {q:'Tail ice protection: fitted on some aeroplanes only; it is not mandatory and many large jets have none.',
   a:'<span class="no">Trap:</span> \u201calways mandatory\u201d, \u201cprotected by ram air\u201d, \u201cheated by hydraulic fluid\u201d. Rubber boots on tails do exist (turboprops).',
   show:null},
  {q:'Icing in flight can be noticed by changes in how the aircraft feels and responds (handling, control response, buffet) and by visual cues.',
   a:'Ice detectors themselves sense a vibration-frequency change or a pressure change: see the ice detection topic.',
   show:s=>s.off()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="it-f" viewBox="0 0 360 200" role="img" aria-label="Wing leading edge with piccolo tube"></svg></div>
  <div class="kv" id="it-k"></div><p class="say" id="it-say"></p><div class="ctls" id="it-c"></div>`;
  const f=root.querySelector('#it-f'),k=root.querySelector('#it-k'),say=root.querySelector('#it-say');
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  let icing=false,ai=false,ice=0,skin=-10,ph=0,lateMsg=false;
  function step(dt){
   const tgt=ai?45:(icing?-8:-10);skin+=(tgt-skin)*Math.min(1,dt*.7);
   if(icing&&skin<0)ice=Math.min(1,ice+dt*.06);
   if(skin>0)ice=Math.max(0,ice-dt*.12*(skin/20))}
  function draw(){
   const o=(ph*30)%14;let s='';
   // airflow
   if(icing)for(let i=0;i<7;i++){const y=50+i*18,x=(ph*90+i*40)%140;s+=`<circle cx="${x}" cy="${y}" r="2" style="fill:var(--cold)"/>`}
   s+=`<text class="lbl2" x="6" y="20">${icing?'supercooled droplets':'clear air'} \u2192</text>`;
   // leading edge profile
   s+=`<path d="M350 70 H190 Q140 70 140 105 Q140 140 190 140 H350" style="fill:var(--card);stroke:${skin>20?'var(--hot)':'var(--ink)'};stroke-width:3"/>`;
   // ice on the nose
   if(ice>0){const t=4+ice*22;s+=`<path d="M200 70 Q140 ${70-ice*4} ${140-t} 105 Q140 ${140+ice*4} 200 140 L200 136 Q146 136 144 105 Q146 74 200 74Z" style="fill:#bfe6ff;stroke:var(--cold)"/>`}
   // piccolo tube
   s+=`<circle cx="175" cy="105" r="10" style="fill:${ai?'var(--hot)':'var(--card)'};stroke:var(--ink)"/>`;
   if(ai)for(let a=-60;a<=60;a+=30){const r=a*Math.PI/180;s+=`<line x1="${175-12*Math.cos(r)}" y1="${105+12*Math.sin(r)}" x2="${175-26*Math.cos(r)}" y2="${105+26*Math.sin(r)}" style="stroke:var(--hot);stroke-width:2;stroke-dasharray:4 3;stroke-dashoffset:${-o}"/>`}
   s+=`<text class="lbl2" x="190" y="96">piccolo tube</text><text class="lbl2" x="190" y="122">(hot bleed air)</text>`;
   if(ai)s+=`<path d="M300 140 V175 H340" style="fill:none;stroke:var(--hot);stroke-width:3;stroke-dasharray:6 4;stroke-dashoffset:${-o}"/><text class="lbl2" x="250" y="190">exhaust overboard</text>`;
   s+=`<text class="lbl2" x="250" y="62">slat / leading edge</text>`;
   f.innerHTML=s;
   const thr=ai?95:100;
   k.innerHTML=`<div><small>Leading-edge skin</small><b class="${skin>0?'up':''}">${Math.round(skin)}<i>\u00b0C</i></b></div><div><small>Ice on nose</small><b class="${ice>.05?'dn':''}">${Math.round(ice*100)}<i>%</i></b></div><div><small>Max thrust</small><b class="${ai?'dn':''}">${thr}<i>%</i></b></div>`;
   let m;
   if(lateMsg&&ice>.05)m='Switched on <b>late</b>: anti-ice is designed to <b>prevent</b>; it now has to melt the ice already formed. That is why it goes ON before entering icing.';
   else if(ai&&icing)m='Anti-ice ON: the skin is above 0 \u00b0C, the droplets run back and evaporate, <b>no ice forms</b>. The bleed air taken costs some <b>maximum thrust</b>.';
   else if(ai)m='Anti-ice ON in clear air: no ice to prevent, but thrust is still reduced by the bleed extraction.';
   else if(icing)m='Anti-ice OFF in icing: ice builds up on the <b>frontal area</b> (leading edge), spoiling the airflow.';
   else m='Clear air, anti-ice off.';
   say.innerHTML=m}
  const c=root.querySelector('#it-c');
  const sI=U.seg(c,{label:'Conditions',opts:[['0','Clear air'],['1','Icing (visible moisture, cold)']],val:'0',on:v=>{icing=v==='1'}});
  const sA=U.seg(c,{label:'Wing & engine anti-ice',opts:[['0','Off'],['1','On']],val:'0',on:v=>{ai=v==='1'}});
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  const base=()=>{clr();sI.set('0');sA.set('0');ice=0;skin=-10;lateMsg=false};
  return{
   late(){base();L(()=>sI.set('1'),400);L(()=>{lateMsg=true;sA.set('1')},8000)},
   on(){base();L(()=>sA.set('1'),400);L(()=>sI.set('1'),2500)},
   off(){base();L(()=>sI.set('1'),400)}
  };
 }
});
}
