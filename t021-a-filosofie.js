/* 021-01 · Structural design philosophies (safe life, fail-safe, damage tolerance), redundancy, maintenance methods, certification specs. */
{
const U=ATPL.U;
ATPL.add({id:'a-filosofie',subj:'021',sub:'021-01',n:2,
 title:'Safe life, fail-safe, damage tolerance and maintenance',
 short:'Load paths, life limits, crack growth and inspections, redundancy, hard-time vs on-condition vs condition monitoring, CS-23 and CS-25',
 weight:'~16%',
 expl:'<b>Safe life</b>: one load path, designed to last a fixed number of hours or cycles without failing, then <b>replaced</b> whatever its condition. <b>Fail-safe</b>: <b>more than one load path</b> (redundancy): if one part breaks, the others carry the load for a limited time, until the damage is found and repaired. <b>Damage tolerance</b>: cracks are assumed to exist; the structure can carry its loads with a crack until scheduled <b>inspections</b> find it, before it reaches critical length. Maintenance follows the same ideas: <b>hard time</b> (replace at a fixed time), <b>on-condition</b> (inspect, keep if within limits), <b>condition monitoring</b> (watch data, act when it trends badly).',
 traps:[
  {q:'Safe life: a single load path, used for a limited number of hours or cycles, then removed, no matter its condition.',
   a:'It is a minimum stated life during which no catastrophic failure will occur. <span class="no">Trap:</span> “never fails”, “multiple load paths”, “infinite life”, “requires frequent inspection”.',
   show:s=>s.mode('safe')},
  {q:'Fail-safe: more than one load path (redundancy). If one member fails, the others carry the load for a LIMITED time.',
   a:'<span class="no">Trap:</span> “fail-safe means the structure fails when one component fails”, “the others carry it for an unlimited time”, “one load path is enough if it is strong”.',
   show:s=>s.mode('failsafe',true)},
  {q:'Damage tolerance: the structure keeps enough strength with a certain amount of damage until it is detected at an inspection.',
   a:'Inspection intervals are set so that a crack is found well before it reaches critical length. Safe life is not the preferred philosophy for modern airframes.',
   show:s=>s.mode('damage')},
  {q:'Redundancy = duplication or triplication of critical components or systems, so another can take over if one fails.',
   a:'In structures, redundancy means alternative load paths.',
   show:s=>s.mode('failsafe',true)},
  {q:'Hard-time maintenance: remove the item at a specified number of hours or cycles, whatever its condition.',
   a:'On-condition: periodic inspection/check against limits; the item stays in service if it passes (e.g. landing gear inspected for corrosion, none found, no action). Condition monitoring: no fixed task; data are monitored and action is taken when a limit or trend is reached.',
   show:s=>s.maint('hard')},
  {q:'A Certificate of Release to Service with “next check due at X hours / Y landings” means all scheduled checks are done and valid until those limits.',
   a:'It does not guarantee airworthiness; after long parking, check also any calendar (hard-time) items that may be due.',
   show:s=>s.maint('oncond')},
  {q:'EASA Certification Specifications: CS-25 large aeroplanes; CS-23 normal, utility, aerobatic and commuter aeroplanes; CS-27 small and CS-29 large rotorcraft.',
   a:'<span class="no">Trap:</span> ultralights or helicopters under CS-23, cargo or normal aeroplanes under CS-25.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="af-f" viewBox="0 0 360 190" role="img" aria-label="Load paths"></svg></div>
  <div class="kv" id="af-k"></div><p class="say" id="af-say"></p><div class="ctls" id="af-c"></div>
  <div class="card"><h3>Maintenance methods</h3><div class="fig"><svg id="af-m" viewBox="0 0 360 120"></svg></div><p class="say" id="af-ms"></p><div class="ctls" id="af-mc"></div></div>`;
  const f=root.querySelector('#af-f'),k=root.querySelector('#af-k'),say=root.querySelector('#af-say');
  let M='failsafe',cyc=0,broken=false;
  const LIFE=60000;
  function crack(c){return M==='damage'?Math.min(60,1+.00000002*c*c+.0006*c):0}
  function upd(){let s='';const n=M==='safe'?1:3;const load=100,per=broken&&n>1?load/(n-1):load/n;
   s+=`<rect x="20" y="14" width="320" height="16" rx="3" style="fill:var(--ink)"/><rect x="20" y="150" width="320" height="16" rx="3" style="fill:var(--ink)"/><text class="lbl2" x="24" y="186">load ${load}%</text>`;
   for(let i=0;i<n;i++){const x=n===1?180:90+i*90,bad=broken&&i===1&&n>1,w=n===1?36:20;
    s+=`<rect x="${x-w/2}" y="30" width="${w}" height="120" style="fill:${bad?'var(--bad)':'var(--cold)'};opacity:${bad?.4:.8}"/>`;
    if(bad)s+=`<path d="M${x-14} 86 l10 -6 l4 10 l10 -6" style="stroke:var(--bad);stroke-width:3;fill:none"/>`;
    else s+=`<text class="lbl" x="${x+w/2+4}" y="95">${Math.round(per)}%</text>`}
   if(M==='damage'){const a=crack(cyc);s+=`<path d="M180 30 L180 ${30+a}" style="stroke:var(--bad);stroke-width:3"/><text class="lbl2" x="190" y="${40+a}">crack ${a.toFixed(0)} mm</text>`}
   f.innerHTML=s;
   const used=Math.min(100,cyc/LIFE*100),a=crack(cyc),insp=M==='damage'?Math.floor(cyc/12000)*12000:0;
   k.innerHTML=`<div><small>Cycles flown</small><b>${U.fmtN(cyc)}</b></div><div><small>${M==='safe'?'Life used':M==='damage'?'Crack / critical':'Load per path'}</small><b class="${(M==='safe'&&used>=100)||(M==='damage'&&a>40)?'dn':''}">${M==='safe'?Math.round(used)+'<i>%</i>':M==='damage'?a.toFixed(0)+' / 50<i>mm</i>':Math.round(broken?50:33)+'<i>%</i>'}</b></div><div><small>Action</small><b style="font-size:16px;white-space:normal">${M==='safe'?(used>=100?'REPLACE now':'none yet'):M==='damage'?(a>8&&cyc>=12000?'found at inspection':'inspect every 12 000'):broken?'repair soon (limited time)':'inspect'}</b></div>`;
   say.innerHTML=M==='safe'?'<b>Safe life:</b> one load path. It must never crack during its life, so it is <b>replaced at the life limit</b> regardless of its condition.':M==='failsafe'?(broken?'One member has failed: <b>the others carry the load</b> (higher stress each) for a limited time, until the failure is found and repaired.':'<b>Fail-safe:</b> three load paths share the load. Break one to see the redundancy.'):`<b>Damage tolerance:</b> a crack grows slowly with cycles. Inspections every 12 000 cycles find it while it is still well below the critical length of 50 mm.`}
  const c=root.querySelector('#af-c');
  const sM=U.seg(c,{label:'Design philosophy',opts:[['safe','Safe life'],['failsafe','Fail-safe'],['damage','Damage tolerant']],val:M,on:v=>{M=v;broken=false;cyc=0;sC.set(0,false);upd()}});
  const sC=U.slider(c,{label:'Flight cycles',min:0,max:70000,step:1000,val:0,fmt:v=>U.fmtN(v),on:v=>{cyc=v;upd()}});
  const bb=document.createElement('button');bb.type='button';bb.className='btn red';bb.textContent='Break one member';bb.addEventListener('click',()=>{if(M!=='safe'){broken=true;upd()}else{say.innerHTML='<span class="no">Single load path:</span> if it breaks, there is nothing else to carry the load. That is why safe-life parts are replaced before any crack can appear.'}});c.appendChild(bb);
  upd();
  /* maintenance */
  const ms=root.querySelector('#af-m'),mt=root.querySelector('#af-ms');let MM='hard';
  function mdraw(){let s=`<line x1="20" y1="70" x2="340" y2="70" style="stroke:var(--mute);stroke-width:2"/><text class="lbl2" x="340" y="90" text-anchor="end">time / cycles →</text>`;
   if(MM==='hard'){[110,200,290].forEach(x=>{s+=`<line x1="${x}" y1="40" x2="${x}" y2="70" style="stroke:var(--bad);stroke-width:3"/><text class="lbl2" x="${x}" y="34" text-anchor="middle">replace</text>`})}
   else if(MM==='oncond'){[80,140,200,260,320].forEach((x,i)=>{const fail=i===3;s+=`<circle cx="${x}" cy="70" r="7" style="fill:${fail?'var(--bad)':'var(--good)'}"/><text class="lbl2" x="${x}" y="${fail?52:100}" text-anchor="middle">${fail?'out of limits: replace':'check OK'}</text>`})}
   else{let d='';for(let x=20;x<=340;x+=5){const y=60-((x-20)/320)**2*40;d+=`${x===20?'M':'L'}${x} ${y}`}s+=`<path d="${d}" style="fill:none;stroke:var(--hot);stroke-width:2.4"/><line x1="20" y1="28" x2="340" y2="28" style="stroke:var(--bad);stroke-dasharray:4 4"/><text class="lbl2" x="24" y="24">alert limit</text>`}
   ms.innerHTML=s;mt.innerHTML=MM==='hard'?'<b>Hard time:</b> removed at a specified number of hours or cycles, whatever its condition.':MM==='oncond'?'<b>On-condition:</b> inspected or checked at intervals against a standard; it stays in service while it passes.':'<b>Condition monitoring:</b> no scheduled task; data (failures, trends) are collected and analysed, and action is taken when they reach a limit.'}
  const sMM=U.seg(root.querySelector('#af-mc'),{opts:[['hard','Hard time'],['oncond','On-condition'],['cm','Condition monitoring']],val:MM,on:v=>{MM=v;mdraw()}});mdraw();
  return{
   mode(m,brk){sM.set(m);if(m==='safe'||m==='damage'){U.later(()=>sC.to(m==='safe'?62000:26000,3000),400)}if(brk)U.later(()=>{broken=true;upd()},1200)},
   maint(m){sMM.set(m);U.later(()=>ms.scrollIntoView({behavior:'smooth',block:'center'}),300)}
  };
 }
});
}
