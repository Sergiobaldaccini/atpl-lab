/* 021-11-03 · Thrust reversers and turboprop propeller ranges (alpha, beta, feather). Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'reverse',subj:'021',sub:'021-11-03',n:3,
 title:'Thrust reversers and propeller ranges',
 short:'Fan (cold) and hot stream reversers, reverser alerts, speed limits; alpha range, beta range, feather',
 weight:'~11%',
 expl:'A jet reverser turns the gas flow forwards to help braking. On high-bypass engines usually <b>only the fan (cold) flow is reversed</b>: a translating cowl moves back, blocker doors close the bypass duct and <b>cascade vanes</b> send the air forwards. Older and low-bypass engines reverse the hot stream with <b>clamshell</b> or <b>bucket (target) doors</b>. On a turboprop the same job is done by the propeller: in the <b>alpha range</b> (flight idle to max power) the governor (CSU) controls blade angle; in the <b>beta range</b> (below flight idle down to max reverse) the power lever sets blade angle directly, down to negative (reverse) pitch.',
 traps:[
  {q:'High-bypass engines usually reverse only the cold (fan) stream.',
   a:'It saves cost and mass, at the expense of some available reverse thrust. <span class="no">Trap:</span> “reverse the direction of rotation of the fan”, “stop the fan”, “both hot and cold stream”.',
   show:s=>s.type('cold')},
  {q:'Hot stream → clamshell or bucket (target) doors; cold stream → cascade vanes (with blocker doors).',
   a:'Clamshell doors change the direction of the exhaust gas stream; they do not stop it or diffuse it.',
   show:s=>s.type('hot')},
  {q:'Reverser alert: doors unlocked with the lever stowed, OR doors still stowed with the lever in reverse.',
   a:'Any disagreement between lever and door position. Doors locked with lever stowed, or doors deployed with lever deployed, are normal.',
   show:s=>s.alert()},
  {q:'Reverse is most effective at high speed; at low speed it is cancelled to avoid re-ingestion of hot gas and FOD.',
   a:'At low speed the reversed flow can be sucked back into the intake (overheat, compressor stall) and throw debris. Reverse may be used for an aborted take-off too.',
   show:s=>s.roll()},
  {q:'Turboprop alpha range = power lever positions from flight idle to maximum power (governed by the CSU).',
   a:'<span class="no">Trap:</span> “propeller lever positions” or “flight idle to maximum reverse”.',
   show:s=>s.lever(60)},
  {q:'Beta range = power lever positions from (just below) flight idle to maximum reverse: blade angle controlled directly by the lever.',
   a:'Used on the ground: from flight fine pitch through ground fine (about zero thrust, lots of drag) down to reverse pitch (negative thrust). The beta check on run-up moves the lever through this range.',
   show:s=>s.lever(-60)},
  {q:'Feathered: blade edge-on to the airflow (about 90°), at the coarse end of the range.',
   a:'Used after an engine failure to minimise drag and stop windmilling. <span class="no">Trap:</span> “middle of the beta range” or “reverse”.',
   show:s=>s.feather()}
 ],
 build(root){
  root.innerHTML=`<div class="card" style="margin-top:0"><h3>Jet thrust reverser</h3><div class="fig"><svg id="rv-j" viewBox="0 0 360 150" aria-label="Reverser"></svg></div><div class="kv" id="rv-k"></div><p class="say" id="rv-say"></p><div class="ctls" id="rv-c"></div></div>
  <div class="card"><h3>Turboprop power lever ranges</h3><div class="fig"><svg id="rv-p" viewBox="0 0 360 170" aria-label="Propeller blade angle"></svg></div><div class="kv" id="rv-pk"></div><p class="say" id="rv-ps"></p><div class="ctls" id="rv-pc"></div></div>`;
  const j=root.querySelector('#rv-j'),k=root.querySelector('#rv-k'),say=root.querySelector('#rv-say');
  let T='cold',lever='stow',doors=0,fault='none',spd=120,ph=0;
  function jdraw(){const d=doors;let s=`<path d="M30 30 L250 34 M30 120 L250 116" style="stroke:var(--ink);stroke-width:2"/><rect x="60" y="58" width="220" height="34" rx="10" style="fill:var(--card);stroke:var(--ink)"/><line x1="44" y1="30" x2="44" y2="120" style="stroke:var(--cold);stroke-width:5"/>`;
   if(T==='cold'){s+=`<rect x="${150+40*d}" y="22" width="70" height="14" style="fill:var(--mute)"/><rect x="${150+40*d}" y="114" width="70" height="14" style="fill:var(--mute)"/>`;
    if(d>.1){s+=`<line x1="150" y1="34" x2="${150+28*d}" y2="56" style="stroke:var(--ink);stroke-width:3"/><line x1="150" y1="116" x2="${150+28*d}" y2="94" style="stroke:var(--ink);stroke-width:3"/>`;
     for(let i=0;i<3;i++)s+=`<path d="M${155+i*10} 28 l-6 -10" style="stroke:var(--cold);stroke-width:2.5;opacity:${d}"/><path d="M${155+i*10} 122 l-6 10" style="stroke:var(--cold);stroke-width:2.5;opacity:${d}"/>`;
     s+=`<text class="lbl2" x="150" y="12">cascade vanes ↖</text>`}}
   else{const a=d*55;s+=`<path d="M280 62 L${280+40*Math.cos(a*Math.PI/180)} ${62-40*Math.sin(a*Math.PI/180)*.0+ -30*d}" style="stroke:var(--ink);stroke-width:4"/><path d="M280 88 L${280+40*Math.cos(a*Math.PI/180)} ${88+30*d}" style="stroke:var(--ink);stroke-width:4"/>`;
    if(d>.6)s+=`<path d="M300 40 l-20 -14 M300 110 l-20 14" style="stroke:var(--hot);stroke-width:3"/><text class="lbl2" x="240" y="146">clamshell / bucket doors</text>`}
   const fwd=d<.5;s+=`<path d="M${T==='cold'?260:290} ${T==='cold'?27:75} h${fwd?40:0}" style="stroke:var(--${T==='cold'?'cold':'hot'});stroke-width:4;opacity:${1-d}"/>`;
   j.innerHTML=s}
  function logic(){const unlocked=doors>.02,dep=doors>.98,alert=(lever==='stow'&&unlocked)||(lever==='rev'&&!unlocked&&fault==='stuck');
   const eff=lever==='rev'&&dep?Math.min(1,(spd/140)**2):0,reing=lever==='rev'&&dep&&spd<60;
   k.innerHTML=`<div><small>Doors</small><b style="font-size:18px">${dep?'deployed':unlocked?'in transit / unlocked':'stowed, locked'}</b></div><div><small>Reverser alert</small><b class="${alert?'dn':''}" style="font-size:18px">${alert?'REV ALERT':'none'}</b></div><div><small>Reverse thrust</small><b>${Math.round(eff*100)}<i>%</i></b></div>`;
   say.innerHTML=alert?(lever==='stow'?'<span class="no">Doors unlocked with the lever stowed</span> → alert (risk of in-flight deployment).':'<span class="no">Lever in reverse but doors still stowed</span> → alert.'):reing?'<span class="no">Below about 60 kt:</span> reverse effect small, risk of hot gas re-ingestion and FOD. Cancel reverse.':lever==='rev'&&dep?`Reverse working. Braking effect is greatest at high speed (${spd} kt).`:'Normal.'}
  const c=root.querySelector('#rv-c');
  const sT=U.seg(c,{label:'Type',opts:[['cold','Cold stream (fan)'],['hot','Hot stream']],val:T,on:v=>{T=v}});
  const sL=U.seg(c,{label:'Reverse lever',opts:[['stow','Stowed'],['rev','Reverse']],val:lever,on:v=>{lever=v}});
  const sF=U.seg(c,{label:'Fault',opts:[['none','None'],['unlock','Doors unlock in flight'],['stuck','Doors stuck stowed']],val:fault,on:v=>{fault=v}});
  const sS=U.slider(c,{label:'Ground speed on landing roll',min:20,max:150,step:5,val:spd,fmt:v=>v+' kt',on:v=>{spd=v}});
  U.loop(dt=>{const tgt=fault==='unlock'?.12:lever==='rev'&&fault!=='stuck'?1:0;doors+=Math.sign(tgt-doors)*Math.min(Math.abs(tgt-doors),dt*.8);jdraw();logic()});
  /* propeller */
  const p=root.querySelector('#rv-p'),pk=root.querySelector('#rv-pk'),ps=root.querySelector('#rv-ps');let PL=50,fe=false;
  function pdraw(){let beta,range,ctrl,thr;
   if(fe){beta=88;range='Feathered';ctrl='feather selected';thr='≈ 0, minimum drag'}
   else if(PL>=0){beta=18+22*PL/100;range='Alpha range';ctrl='CSU governor (constant speed)';thr='positive'}
   else{beta=18+38*PL/100;range='Beta range';ctrl='power lever directly';thr=beta>8?'small positive':beta>-2?'≈ zero (ground fine)':'negative (reverse)'}
   const cx=180,cy=86;let s=`<line x1="20" y1="${cy}" x2="340" y2="${cy}" style="stroke:var(--mute);stroke-dasharray:4 4"/><text class="lbl2" x="20" y="${cy-6}">plane of rotation</text><path d="M330 30 v110" style="stroke:var(--cold);stroke-width:2"/><text class="lbl2" x="290" y="24">airflow ↓</text>`;
   s+=`<g transform="rotate(${-beta} ${cx} ${cy})"><path d="M${cx-70} ${cy} Q${cx-20} ${cy-16} ${cx+70} ${cy} Q${cx-20} ${cy-4} ${cx-70} ${cy}Z" style="fill:var(--ink)"/></g>`;
   s+=`<rect x="20" y="146" width="320" height="10" rx="5" style="fill:var(--line)"/>`;
   [['max rev',-100],['ground idle',-40],['flight idle',0],['max',100]].forEach(([n,v])=>{const x=20+320*(v+100)/200;s+=`<line x1="${x}" y1="142" x2="${x}" y2="160" style="stroke:var(--ink)"/><text class="lbl2" x="${x}" y="138" text-anchor="${v===-100?'start':v===100?'end':'middle'}">${n}</text>`});
   s+=`<rect x="20" y="146" width="160" height="10" rx="5" style="fill:var(--ip);opacity:.5"/><rect x="180" y="146" width="160" height="10" rx="5" style="fill:var(--good);opacity:.5"/><circle cx="${20+320*(PL+100)/200}" cy="151" r="8" style="fill:var(--hot)"/>`;
   p.innerHTML=s;
   pk.innerHTML=`<div><small>Range</small><b style="font-size:18px">${range}</b></div><div><small>Blade angle</small><b>${beta.toFixed(0)}<i>°</i></b></div><div><small>Thrust</small><b style="font-size:16px;white-space:normal">${thr}</b></div>`;
   ps.innerHTML=`Blade angle set by: <b>${ctrl}</b>.`}
  const pc=root.querySelector('#rv-pc');
  const sP=U.slider(pc,{label:'Power lever (purple = beta, green = alpha)',min:-100,max:100,val:PL,fmt:v=>v<0?'beta':'alpha',on:v=>{PL=v;fe=false;sFe.set('0',false);pdraw()}});
  const sFe=U.seg(pc,{label:'Condition lever',opts:[['0','Normal'],['1','Feather']],val:'0',on:v=>{fe=v==='1';pdraw()}});
  pdraw();
  const sc=el=>U.later(()=>el.scrollIntoView({behavior:'smooth',block:'center'}),300);
  return{
   type(t){sT.set(t);sF.set('none');sL.set('stow');U.later(()=>sL.set('rev'),900)},
   alert(){sF.set('unlock');sL.set('stow');U.later(()=>{sF.set('stuck');sL.set('rev')},4000)},
   roll(){sF.set('none');sL.set('rev');sS.set(140);U.later(()=>sS.to(40,4000),1200)},
   lever(v){sFe.set('0');sP.to(v,1500);sc(p)},
   feather(){sP.set(40);U.later(()=>sFe.set('1'),800);sc(p)}
  };
 }
});
}
