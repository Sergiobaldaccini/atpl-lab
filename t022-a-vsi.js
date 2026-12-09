/* 022-02-05 \u00b7 VSI: capsule fed directly with static, case fed through a calibrated leak (metering unit);
   differential pressure ~ rate of change of static pressure; lag; log (non-linear) scale; IVSI dashpot/accelerometer
   (no lag, over-reacts in turbulence); blockages: static -> returns to zero, pitot -> no effect, alternate static
   in an unpressurised cabin -> brief climb then zero. Indicative model (time constant ~5 s). */
{
const U=ATPL.U;
ATPL.add({id:'a-vsi',subj:'022',sub:'022-02-05',n:1,
 title:'Vertical speed indicator (VSI) and IVSI',
 short:'Capsule fed with static, case through a calibrated leak; measures the RATE of change of static pressure; lag; static blocked -> zero; IVSI over-reacts in turbulence',
 weight:'~15%',
 expl:'The <b>vertical speed indicator (VSI)</b> uses <b>static pressure only</b>. Static goes straight into a <b>capsule</b>, and into the sealed <b>case</b> through a tiny <b>calibrated leak (metering unit)</b>. When you climb, static pressure falls: the capsule follows at once, but the case is slow to empty through the leak, so the case is at higher pressure than the capsule and the capsule is squeezed. That pressure <b>difference</b> is proportional to the <b>rate</b> of climb or descent. Because the leak needs a few seconds to settle, the VSI <b>lags</b>. The <b>instantaneous VSI (IVSI)</b> adds a small <b>accelerometer (dashpot)</b> that pumps air into the capsule as soon as a vertical acceleration starts.',
 traps:[
  {q:'Working principle: compare the static pressure NOW (in the capsule) with the static pressure a few seconds AGO (in the case, delayed by the calibrated leak). It measures the rate of change of STATIC pressure. Total/dynamic pressure is not used.',
   a:'<span class="no">Trap:</span> \u201ccompares total and static\u201d, \u201cdynamic pressure\u201d. A blocked pitot has NO effect on the VSI.',
   show:s=>s.princ()},
  {q:'Lag: when you start a descent the needle takes a few seconds to show it, because of the calibrated leak (metering unit). The IVSI removes this with an accelerometer (dashpot piston) that changes the pressure in the capsule at once.',
   a:'VSI errors: lag (time), instrument, position, and blockage of the static source. The scale is non-linear (logarithmic): small rates are spread out and read more accurately than large ones.',
   show:s=>s.lag()},
  {q:'IVSI in turbulence: the accelerometer reacts to every bump, so the IVSI OVER-reacts. Ignore the small fluctuations and use the average. It can also give erroneous readings when rolling into or out of steep turns (above about 40\u00b0 of bank).',
   a:'<span class="no">Trap:</span> \u201cthe IVSI lags in turbulence\u201d, \u201cuses GPS\u201d or \u201cuses the IRS\u201d (the classic IVSI is a pneumatic instrument with its own accelerometer).',
   show:s=>s.turb()},
  {q:'Static ports blocked (ice, insects): the static pressure stops changing, the case and capsule equalise and the needle returns to ZERO and stays there, climbing or descending. Blocked on the ground: you only notice in the climb.',
   a:'Dual system with the left ports blocked: only the left VSI goes to zero. Alternate static in an unpressurised cabin (lower pressure): the VSI jumps briefly to a climb, then back to zero.',
   show:s=>s.blk()},
  {q:'Units: 1 m/s = 196.85 ft/min (ft/min \u00f7 196.85 = m/s). 800 ft/min \u2248 4.1 m/s, 470 ft/min \u2248 2.4 m/s, 650 ft/min \u2248 3.3 m/s.',
   a:'Quick check: 1000 ft/min \u2248 5 m/s.',
   show:s=>s.unit()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="vs-f" viewBox="0 0 360 200" role="img" aria-label="Vertical speed indicator"></svg></div>
  <div class="kv" id="vs-k"></div><p class="say" id="vs-say"></p><div class="ctls" id="vs-c"></div>`;
  const f=root.querySelector('#vs-f'),k=root.querySelector('#vs-k'),say=root.querySelector('#vs-say');
  const TAU=5;
  let vsT=0,vsCmd=0,h=5000,hs=5000,hc=5000,mode='norm',type='vsi',turb=false,ind=0,blkH=null,alt0=0,altJ=0,ph=0,acc=0,lastV=0,gust=0;
  function draw(dt){ph+=dt;
   const prev=vsT;vsT+=(vsCmd-vsT)*Math.min(1,dt*1.2);
   if(turb){gust+=((Math.random()-.5)*2600-gust)*Math.min(1,dt*6)}else gust*=Math.max(0,1-dt*4);
   const vReal=vsT+gust;h+=vReal/60*dt;
   acc=(vReal-lastV)/Math.max(dt,.001);lastV=vReal;
   altJ+=(alt0-altJ)*Math.min(1,dt*3);
   hs=mode==='blk'?blkH:h+altJ;                       // static 'altitude' seen by the instrument
   hc+=(hs-hc)*Math.min(1,dt/TAU);                     // case follows through the leak
   let v=(hs-hc)/TAU*60;                               // differential -> rate
   if(type==='ivsi'&&mode!=='blk'){v+=(vReal-v)*.85+acc*.9;} // dashpot: instant response + overreaction to accelerations
   ind+=(v-ind)*Math.min(1,dt*8);
   let s='';
   // mechanism
   s+=`<rect x="8" y="34" width="160" height="130" rx="12" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="14" y="28">sealed case (pressure = Pcase)</text>`;
   s+=`<path d="M0 150 H40 V120" style="fill:none;stroke:${mode==='blk'?'var(--bad)':'var(--pt)'};stroke-width:4"/><text class="lbl" x="6" y="182">static${mode==='blk'?' BLOCKED':mode==='alt'?' (alternate)':''}</text>`;
   const d=Math.max(-1,Math.min(1,(hs-hc)/60));const sq=10-d*6;
   s+=`<path d="M40 120 C40 ${100-sq} 100 ${100-sq} 100 100 C100 ${100+sq} 40 ${100+sq} 40 80" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="48" y="72">capsule = Ps now</text>`;
   s+=`<path d="M40 150 H120 V140" style="fill:none;stroke:var(--pt);stroke-width:2;stroke-dasharray:3 3"/><rect x="112" y="128" width="16" height="12" rx="2" style="fill:var(--hot)"/><text class="lbl2" x="96" y="124">calibrated leak</text>`;
   if(type==='ivsi'){const y=60+Math.max(-14,Math.min(14,-acc/40));s+=`<rect x="128" y="46" width="22" height="44" rx="3" style="fill:none;stroke:var(--ip);stroke-width:2"/><rect x="130" y="${y}" width="18" height="10" style="fill:var(--ip)"/><text class="lbl2" x="122" y="42" style="fill:var(--ip)">dashpot</text>`}
   s+=`<path d="M100 100 L150 100" style="stroke:var(--mute);stroke-width:2"/>`;
   // dial: 0 at 9 o'clock, climb up (clockwise), log-like scale to 6000
   const cx=268,cy=100,R=76;const ang=v=>{const a=Math.sign(v)*165*Math.log(1+Math.min(6000,Math.abs(v))/500)/Math.log(13);return(180+a)};
   s+=`<circle cx="${cx}" cy="${cy}" r="${R+8}" style="fill:var(--panel)"/>`;
   [0,500,1000,2000,4000,6000].forEach(t=>[1,-1].forEach(sg=>{if(!t&&sg<0)return;const a=ang(sg*t)*Math.PI/180;const x1=cx+(R-4)*Math.cos(a),y1=cy+(R-4)*Math.sin(a);
     const x2=cx+(R-14)*Math.cos(a),y2=cy+(R-14)*Math.sin(a);s+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" style="stroke:#dfe6ec;stroke-width:2"/>`;
     const xt=cx+(R-26)*Math.cos(a),yt=cy+(R-26)*Math.sin(a)+4;s+=`<text x="${xt.toFixed(1)}" y="${yt.toFixed(1)}" text-anchor="middle" style="font:600 11px Barlow;fill:#dfe6ec">${t?(t/1000):0}</text>`}));
   s+=`<text x="${cx-30}" y="${cy-14}" style="font:600 10px Barlow;fill:#9aa6b3">UP</text><text x="${cx-30}" y="${cy+22}" style="font:600 10px Barlow;fill:#9aa6b3">DN</text><text x="${cx+6}" y="${cy+40}" style="font:500 9px Barlow;fill:#9aa6b3">x1000 ft/min</text>`;
   const an=ang(ind)*Math.PI/180;s+=`<path d="M${cx} ${cy} L${(cx+(R-8)*Math.cos(an)).toFixed(1)} ${(cy+(R-8)*Math.sin(an)).toFixed(1)}" style="stroke:#fff;stroke-width:4;stroke-linecap:round"/><circle cx="${cx}" cy="${cy}" r="5" fill="#fff"/>`;
   f.innerHTML=s;
   const r10=v=>Math.abs(v)<20?0:Math.round(v/10)*10;
   k.innerHTML=`<div><small>True V/S</small><b>${r10(vReal)}<i>fpm</i></b></div><div><small>${type==='ivsi'?'IVSI':'VSI'} shows</small><b>${r10(ind)}<i>fpm</i></b></div><div><small>Shown in m/s</small><b>${(ind/196.85).toFixed(1)}<i>m/s</i></b></div>`;
   say.innerHTML=mode==='blk'?`Static blocked: Ps in the capsule is frozen, the case equalises through the leak, the needle goes to <b>zero</b> whatever the aircraft does.`:
    mode==='pit'?`Pitot blocked: the VSI does not use total pressure, it <b>works normally</b>.`:
    turb&&type==='ivsi'?`Turbulence: the dashpot reacts to every bump, the IVSI <b>over-reacts</b>. Use the average.`:
    turb?`Turbulence: the plain VSI smooths the bumps (lag).`:
    Math.abs(vReal-ind)>150?`Rate changing: the ${type==='ivsi'?'IVSI follows at once (accelerometer)':'VSI <b>lags</b>: the case needs seconds to follow through the leak'}.`:
    `Pcase \u2212 Pcapsule \u221d rate of change of static pressure: ${r10(ind)} ft/min = ${(ind/196.85).toFixed(1)} m/s.`}
  const c=root.querySelector('#vs-c');
  const sV=U.slider(c,{label:'Aircraft vertical speed (commanded)',min:-3000,max:3000,step:50,val:0,fmt:v=>(v>0?'+':'')+v+' ft/min',on:v=>{vsCmd=v}});
  const sT=U.seg(c,{label:'Instrument',opts:[['vsi','VSI (metering unit)'],['ivsi','IVSI (+ dashpot)']],val:'vsi',on:v=>{type=v}});
  const sM=U.seg(c,{label:'Pitot-static',opts:[['norm','Normal'],['blk','Static blocked'],['pit','Pitot blocked'],['alt','Alt. static (cabin)']],val:'norm',on:v=>{if(v==='blk')blkH=hs;alt0=v==='alt'?60:0;mode=v}});
  const sB=U.seg(c,{label:'Air',opts:[['0','Smooth'],['1','Turbulence']],val:'0',on:v=>{turb=v==='1'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();sM.set('norm');sB.set('0');sT.set('vsi');sV.set(0)};
  return{
   princ(){base();L(()=>sV.set(1500),400);L(()=>sM.set('pit'),4500)},
   lag(){base();L(()=>sV.set(-1500),400);L(()=>{sT.set('ivsi');sV.set(0)},6000);L(()=>sV.set(-1500),7500)},
   turb(){base();sT.set('ivsi');L(()=>sB.set('1'),400);L(()=>sT.set('vsi'),5000)},
   blk(){base();sV.set(1500);L(()=>sM.set('blk'),3000)},
   unit(){base();L(()=>sV.set(800),300)}
  };
 }
});
}
