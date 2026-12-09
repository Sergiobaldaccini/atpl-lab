/* 021-11-02 \u00b7 Compressor stall and surge: blade AoA, stage matching at off-design speed, bleed valves, VSV, compressor map.
   Indicative model: AoA = stagger - atan(Ca/U); stage AoA vs speed: front stages overloaded at low N, rear at high N. */
{
const U=ATPL.U;
const STAG=40,STALL=14;
ATPL.add({id:'stallo',subj:'021',sub:'021-11-02',n:3,adv:true,
 title:'Compressor stall and surge',
 short:'Blade angle of attack, low-RPM stall, bleed valves, VIGV/VSV, compressor map and surge margin, symptoms',
 weight:'~19%',
 expl:'Each compressor blade is a small wing. Its angle of attack depends on two speeds: how fast the blade moves (RPM) and how fast the air comes along the engine axis (axial velocity). <b>Too little axial velocity for the RPM = angle of attack too high = the blade stalls.</b> When many blades stall, the compressor can no longer hold the pressure behind it and the flow breaks down or even reverses: that is a <b>surge</b> (bang, EGT up, RPM fluctuating). Long high-pressure-ratio compressors are most at risk at <b>low RPM</b>, so they use bleed valves, variable stator vanes and several spools to keep every stage at a sensible angle of attack.',
 traps:[
  {q:'Compressor stall = angle of attack of the rotor blades too high.',
   a:'It is caused by an axial velocity that is low relative to the rotor speed. <span class="no">Trap:</span> \u201ctoo low angle of attack\u201d, \u201cexcessively high axial velocity\u201d or \u201cinadequate fuel flow\u201d.',
   show:s=>s.tri(250,60,1800)},
  {q:'Compressor RPM too high compared with the inlet air velocity (e.g. during acceleration) \u2192 compressor stall.',
   a:'Blade speed rises, axial velocity lags behind: the relative wind meets the blade at a higher angle. <span class="no">Trap:</span> \u201csupersonic flow at the trailing edges\u201d or \u201cangle of attack too small\u201d.',
   show:s=>s.tri(300,150,1800,'U')},
  {q:'If axial velocity increases more than blade speed, the stall margin increases.',
   a:'More axial velocity = lower angle of attack = further from stall. Likewise, a flow speed that is too high does <b>not</b> reduce the stall margin.',
   show:s=>s.tri(300,150,1800,'Ca',260)},
  {q:'A compressor designed for a high pressure ratio is most likely to stall at LOW RPM, in the front stages.',
   a:'Below design speed the rear stages cannot swallow the air the front stages deliver: axial velocity in the front stages falls and they stall, while the rear stages run at low (even negative) angle of attack. <span class="no">Trap:</span> \u201cat high RPM\u201d, or \u201cno tendency to stall below design speed\u201d.',
   show:s=>s.speed(100,55)},
  {q:'Bleed valves prevent surge at low RPM.',
   a:'Opening an intermediate bleed dumps air overboard: airflow through the <b>front</b> stages increases (lower AoA), airflow through the <b>rear</b> stages decreases. They close at high RPM. <span class="no">Trap:</span> \u201cto control acceleration time\u201d, \u201cto prevent overspeed\u201d or \u201cto reduce load approaching maximum RPM\u201d.',
   show:s=>s.bleed()},
  {q:'Variable inlet guide vanes and variable stator vanes (VIGV/VSV) prevent stall at low RPM and during acceleration/deceleration.',
   a:'They turn the air so it meets the front-stage blades at the right angle. IGVs direct the airflow at the optimal angle onto the first stage. In a high-bypass engine the VSVs are in the HP compressor; the variable bypass valves (VBV) between LP and HP compressor prevent LP compressor (booster) stall at start and low speed. A third spool means each compressor is shorter and better matched, so <b>fewer VSV/VIGV are needed</b>.',
   show:s=>s.vsv()},
  {q:'Compressor map: the unstable region is ABOVE the surge line; the surge margin gets SMALLER as mass flow decreases.',
   a:'Surge margin = distance between the operating point and the surge line. Moving the operating point towards the surge line reduces the margin and increases the risk of stall or surge. <span class="no">Trap:</span> \u201cbelow the surge line\u201d, or \u201cthe margin decreases, resulting in improved efficiency\u201d.',
   show:s=>s.speed(100,60)},
  {q:'Too much fuel too quickly pushes the operating point into surge; the fuel control limits acceleration.',
   a:'During acceleration the pressure behind the compressor rises before RPM can follow. Compressor surge during acceleration is prevented by controlling the fuel flow (acceleration schedule).',
   show:s=>s.accel()},
  {q:'Symptoms of surge: bang(s), RPM fluctuations, rising EGT/ITT/TGT, vibration, falling EPR.',
   a:'Severe stall: TGT rises and vibration increases. Distorted inlet airflow (strong crosswind, heavy turbulence) can cause airflow separation in the intake and lead to compressor stall. <span class="no">Trap:</span> \u201cstall does not occur with well-designed blades\u201d, \u201conly at start-up\u201d, \u201cunlikely with many stages\u201d.',
   show:s=>s.crosswind()},
  {adv:true,q:'Slam acceleration: the operating point leaves the working line and climbs its speed line towards the surge line. The fuel control limits how fast fuel flow may rise.',
   a:'Extra fuel raises turbine entry temperature before N can follow, so the pressure ratio rises at almost the same corrected flow. The <b>acceleration schedule</b> keeps a surge margin; the price is a spool-up of several seconds (certification: about 5 s from 15 % to 95 % thrust). <span class="no">Trap:</span> \u201cthe fuel control limits acceleration to protect the turbine from overspeed\u201d.',
   show:s=>s.slamUp('free')},
  {adv:true,q:'Slam deceleration moves the core compressor operating point AWAY from the surge line; the danger is a weak (lean) flame-out, so there is a deceleration schedule as well.',
   a:'Cutting fuel faster than the airflow can drop leaves too little fuel for the air in the combustor: the flame goes out. The fuel control therefore limits the rate of fuel decrease too.',
   show:s=>s.slamDn('free')}
 ],
 build(root){
  root.innerHTML=`<div class="card" style="margin-top:0"><h3>One blade: angle of attack</h3><div class="fig"><svg id="st-t" viewBox="0 0 360 200" role="img" aria-label="Velocity triangle on a compressor blade"></svg></div><div class="kv" id="st-tk"></div><div class="ctls" id="st-tc"></div></div>
  <div class="card"><h3>Whole compressor: stages and map</h3>
   <div class="bars" id="st-b"></div>
   <div class="fig" style="margin-top:10px"><svg id="st-m" viewBox="0 0 360 230" role="img" aria-label="Compressor map"></svg></div>
   <p class="say" id="st-say"></p>
   <div class="kv" id="st-mk"></div>
   <div class="ctls" id="st-mc"></div></div>`;
  /* --- triangolo di velocit\u00e0 --- */
  const tsv=root.querySelector('#st-t'),tk=root.querySelector('#st-tk');let Ub=300,Ca=210;
  function tri(){const phi=Math.atan2(Ca,Ub)*180/Math.PI,aoa=STAG-phi;
   const cx=190,cy=92,sc=.3,ph=phi*Math.PI/180,c=Math.cos(ph),sn=Math.sin(ph);let s='';
   s+=`<line x1="${cx-120}" y1="${cy}" x2="${cx+150}" y2="${cy}" style="stroke:var(--mute);stroke-dasharray:4 4"/><text class="lbl2" x="${cx-170}" y="${cy+16}">plane of rotation (blade moves \u2192)</text>`;
   s+=`<g transform="rotate(${STAG} ${cx} ${cy})"><path d="M${cx+52} ${cy} Q${cx+10} ${cy-15} ${cx-52} ${cy-2} Q${cx+10} ${cy-4} ${cx+52} ${cy}Z" style="fill:var(--ink)"/></g>`;
   s+=`<line x1="${cx+135*c}" y1="${cy+135*sn}" x2="${cx+62*c}" y2="${cy+62*sn}" style="stroke:var(--cold);stroke-width:3.5"/><path d="M${cx+56*c} ${cy+56*sn} l${(14*c-6*sn).toFixed(1)} ${(14*sn+6*c).toFixed(1)} l${(12*sn).toFixed(1)} ${(-12*c).toFixed(1)}z" style="fill:var(--cold)"/>`;
   s+=`<text class="lbl" x="350" y="196" text-anchor="end" style="fill:var(--cold)">relative wind</text>`;
   s+=`<line x1="22" y1="190" x2="${22+Ub*sc}" y2="190" style="stroke:var(--hot);stroke-width:4"/><text class="lbl2" x="${26}" y="182">U</text>`;
   s+=`<line x1="22" y1="190" x2="22" y2="${190-Ca*sc}" style="stroke:var(--ip);stroke-width:4"/><text class="lbl2" x="28" y="${196-Ca*sc}">Ca</text>`;
   s+=`<text class="lbl" x="12" y="20" style="fill:${aoa>STALL?'var(--bad)':aoa<0?'var(--cold)':'var(--good)'}">AoA ${aoa.toFixed(1)}\u00b0 ${aoa>STALL?'\u2014 STALL':aoa<0?'\u2014 negative (choking)':'\u2014 normal'}</text>`;
   tsv.innerHTML=s;
   const margin=STALL-aoa;
   tk.innerHTML=`<div><small>Angle of attack</small><b class="${aoa>STALL?'dn':''}">${aoa.toFixed(1)}<i>\u00b0</i></b></div><div><small>Stall margin</small><b class="${margin<0?'dn':''}">${margin.toFixed(1)}<i>\u00b0</i></b></div><div><small>Ca / U</small><b>${(Ca/Ub).toFixed(2)}</b></div>`}
  const tc=root.querySelector('#st-tc');
  const sU=U.slider(tc,{label:'Blade speed U (rotor RPM)',min:150,max:400,step:5,val:Ub,fmt:v=>Math.round(v)+' m/s',on:v=>{Ub=v;tri()}});
  const sC=U.slider(tc,{label:'Axial velocity Ca (airflow)',min:40,max:280,step:5,val:Ca,fmt:v=>Math.round(v)+' m/s',on:v=>{Ca=v;tri()}});
  tri();
  /* --- compressore intero --- */
  const bars=root.querySelector('#st-b'),msv=root.querySelector('#st-m'),say=root.querySelector('#st-say'),mk=root.querySelector('#st-mk');
  let N=90,bleed='auto',vsv='on',dist=0,acc=0,surgeT=0,advE=0;
  const NS=10;
  const bleedOpen=()=>bleed==='open'||(bleed==='auto'&&N<75);
  function stageAoA(i){const d=1-N/100,lin=1-2*i/(NS-1);let a=5+26*d*lin;
   if(bleedOpen()&&d>0){if(i<6)a-=9*d*(1-i/6);else a-=4*d}
   if(vsv==='on'&&d>0&&i<4)a-=10*d*(1-i/4);
   a+=dist*(i<3?1:.4)+acc*.5;return a}
  const m=()=>Math.min(1.05,(N/100)**1.5);
  const PRw=x=>1+28*x**1.6;
  const marg=x=>(.08+.22*x)*(vsv==='on'?1+.9*(1-x):1)-dist*.03;
  const PRs=x=>PRw(x)*(1+marg(x))*(bleedOpen()?1.04:1);
  const opPR=()=>PRw(m())*(bleedOpen()?.95:1)*(1+acc*.012);
  function mapDraw(){
   const L=34,R=350,T=12,B=200,sx=x=>L+(R-L)*x/1.1,sy=p=>B-(B-T)*(p-1)/36;let s='';
   s+=`<line x1="${L}" y1="${B}" x2="${R}" y2="${B}" style="stroke:var(--mute)"/><line x1="${L}" y1="${B}" x2="${L}" y2="${T}" style="stroke:var(--mute)"/>`;
   s+=`<text class="lbl2" x="${R}" y="${B+16}" text-anchor="end">mass flow \u2192</text><text class="lbl2" x="${L+4}" y="${B-6}">\u2191 pressure ratio</text>`;
   let sd='',wd='',ud='M'+sx(0)+' '+sy(PRs(0));for(let i=0;i<=60;i++){const x=i/60*1.05;sd+=`${i?'L':'M'}${sx(x).toFixed(1)} ${sy(PRs(x)).toFixed(1)}`;wd+=`${i?'L':'M'}${sx(x).toFixed(1)} ${sy(PRw(x)*(bleedOpen()?.95:1)).toFixed(1)}`}
   for(let i=60;i>=0;i--){const x=i/60*1.05;ud+=`L${sx(x).toFixed(1)} ${sy(PRs(x)).toFixed(1)}`}
   s+=`<path d="${sd}L${sx(1.05)} ${T}L${sx(0)} ${T}Z" style="fill:var(--bad);opacity:.1"/><text class="lbl2" x="${sx(.2)}" y="${T+14}" style="fill:var(--bad)">unstable: above surge line</text>`;
   s+=`<path d="${sd}" style="fill:none;stroke:var(--bad);stroke-width:2.6"/><text class="lbl" x="${sx(.3)}" y="${sy(PRs(.3))-14}" style="fill:var(--bad)">surge line</text>`;
   s+=`<path d="${wd}" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:6 4"/><text class="lbl2" x="${sx(1.05)}" y="${sy(PRw(1.05))+40}" text-anchor="end">working line (dashed)</text>`;
   [.6,.7,.8,.9,1].forEach(n=>{const x=n**1.5,y=PRw(x);s+=`<path d="M${sx(x+.05)} ${sy(y*.9)} L${sx(x)} ${sy(y)} L${sx(x-.04)} ${sy(PRs(x-.04))}" style="fill:none;stroke:var(--mute);stroke-width:1.2"/><text class="lbl2" x="${sx(x+.05)}" y="${sy(y*.9)+12}">${Math.round(n*100)}%</text>`});
   const x=m(),y=opPR(),surge=y>PRs(x);
   s+=`<line x1="${sx(x)}" y1="${sy(y)}" x2="${sx(x)}" y2="${sy(PRs(x))}" style="stroke:var(--hot);stroke-width:2;stroke-dasharray:3 3"/>`;
   s+=`<circle cx="${sx(x)}" cy="${sy(y)}" r="7" style="fill:${surge?'var(--bad)':'var(--hot)'};stroke:var(--bg);stroke-width:2"/>`;
   msv.innerHTML=s;
   const sm=(PRs(x)-y)/y*100;
   if(surge&&!surgeT){surgeT=performance.now()}
   const sg=surgeT&&performance.now()-surgeT<4000;
   mk.innerHTML=`<div><small>Surge margin</small><b class="${sm<5?'dn':''}">${Math.max(0,sm).toFixed(0)}<i>%</i></b></div><div><small>EGT</small><b class="${sg?'dn':''}">${Math.round(560+2.6*(N-60)+(sg?140:0)+acc*6)}<i>\u00b0C</i></b></div><div><small>Bleed valve</small><b style="font-size:18px">${bleedOpen()?'OPEN':'closed'}</b></div>`;
   if(sg)say.innerHTML='<span class="no">SURGE!</span> Loud bang, flow breakdown, EGT rising, vibration, RPM and EPR fluctuating.';
   else if(surgeT&&!sg){surgeT=0}
  }
  function barsDraw(){bars.innerHTML=Array.from({length:NS},(_,i)=>{const a=stageAoA(i),st=a>STALL,neg=a<0;return`<div class="bar"><span><span>Stage ${i+1}${i===0?' (front)':i===NS-1?' (rear)':''}</span><b class="${st?'dn':''}">${a.toFixed(1)}\u00b0 ${st?'STALL':neg?'choking':''}</b></span><div><s style="width:${Math.max(2,Math.min(100,(a+8)/30*100))}%;background:var(${st?'--bad':neg?'--cold':'--good'})"></s></div></div>`}).join('')}
  function sayDef(){if(surgeT)return;const fs=stageAoA(0)>STALL;say.innerHTML=fs?'<b>Front stages stalling</b> at low RPM: rear stages can\u2019t swallow the air, axial velocity in front stages drops.':N>101?'Above design speed the <b>rear</b> stages carry more load.':'All stages within limits.'+(bleedOpen()?' Bleed valve open: more flow through the front stages, less through the rear.':'')}
  function all(){barsDraw();mapDraw();sayDef()}
  const mc=root.querySelector('#st-mc');
  const sN=U.slider(mc,{label:'Compressor speed N (% of design)',min:50,max:105,val:N,fmt:v=>Math.round(v)+'%',on:v=>{N=v;all()}});
  const sB=U.seg(mc,{label:'Bleed valve',opts:[['auto','Auto (open below 75%)'],['closed','Failed closed'],['open','Open']],val:bleed,on:v=>{bleed=v;all()}});
  const sV=U.seg(mc,{label:'Variable stator vanes (VSV)',opts:[['on','Scheduled'],['off','Failed / none']],val:vsv,on:v=>{vsv=v;all()}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn" id="st-acc">Slam acceleration (too much fuel)</button><button type="button" class="btn" id="st-cw">Strong crosswind gust</button>';mc.appendChild(bt);
  bt.querySelector('#st-acc').addEventListener('click',()=>api.accel());bt.querySelector('#st-cw').addEventListener('click',()=>api.crosswind());
  all();
  U.loop(()=>{if(acc>0||dist>0||surgeT)all()});
  const api={
   tri(u,c,ms,which,to){sU.set(u);sC.set(c);if(which==='U')U.later(()=>sU.to(395,ms),400);else if(which==='Ca')U.later(()=>sC.to(to,ms),400);else{sC.set(240);U.later(()=>sC.to(c,ms),400)}},
   speed(a,b){sB.set('closed');sV.set('off');sN.set(a);U.later(()=>sN.to(b,2500),400);U.later(()=>bars.scrollIntoView({behavior:'smooth',block:'start'}),300)},
   bleed(){sV.set('off');sN.set(58);sB.set('closed');U.later(()=>{sB.set('open')},1800);U.later(()=>bars.scrollIntoView({behavior:'smooth',block:'start'}),300)},
   vsv(){sB.set('closed');sN.set(58);sV.set('off');U.later(()=>sV.set('on'),1800);U.later(()=>bars.scrollIntoView({behavior:'smooth',block:'start'}),300)},
   accel(){surgeT=0;sB.set('auto');sV.set('on');if(N>80)sN.set(65);U.tween(0,60,500,v=>{acc=v;all()},()=>U.later(()=>U.tween(60,0,1500,v=>{acc=v;all()}),900));U.later(()=>msv.scrollIntoView({behavior:'smooth',block:'center'}),200)},
   crosswind(){surgeT=0;sV.set('on');sB.set('auto');sN.set(78);U.tween(0,12,500,v=>{dist=v;all()},()=>U.later(()=>U.tween(12,0,1500,v=>{dist=v;all()}),1500));U.later(()=>msv.scrollIntoView({behavior:'smooth',block:'center'}),200)}
  };
  /* ===== ADVANCED MODE =====
     Indicative transport-engine core compressor: overall PR ~29 at 100 % corrected speed (simple-mode map scaled in real units),
     working line PRw, surge line PRw*(1+margin) (margin small at low corrected speed, raised by VSV, bleed lowers the working line).
     Transient: excess fuel ratio e = Wf/Wf_ss(N) - 1 moves the operating point up the speed line (e>0, towards surge)
     or down it (e<0, away from surge). Fuel control limits e (acceleration/deceleration schedule).
     Acceleration time requirement: FAR 33.73 / CS-E 745, 15 % -> 95 % rated thrust in not more than 5 s.
     Lean extinction modelled at e < -0.6 (indicative). Blade tip speeds ~400 m/s (front) / ~330 m/s (rear), indicative. */
  const sty=document.createElement('style');sty.textContent='.sim.adv-on .st-simp{display:none}';root.appendChild(sty);
  msv.parentElement.classList.add('st-simp');
  const av=document.createElement('div');av.className='card adv';
  av.innerHTML=`<h3>Inside the compressor</h3><div class="fig eng"><svg id="sa-x" viewBox="0 0 360 206" role="img" aria-label="Axial compressor cutaway"></svg></div>
   <p class="legend">\u2460 variable inlet guide vanes (VIGV) \u00b7 \u2461 variable stator vanes (VSV) stages 1-3, turned together by a unison ring + actuator \u00b7 \u2462 rotor blades (colour = angle of attack) \u00b7 \u2463 stator vanes \u00b7 \u2464 intermediate bleed valve \u00b7 \u2465 converging annulus: air gets denser, the passage gets smaller to keep axial velocity (Ca) \u00b7 \u2466 to the combustor. Dots = air: their speed is the local axial velocity.</p>
   <div class="kv" id="sa-k"></div><p class="formula" id="sa-f" style="font-size:13.5px"></p>
   <div class="ctls" id="sa-c"></div><div class="graph" id="sa-g"></div><p class="say" id="sa-say">Corrected-speed map: try the slam buttons with and without the fuel schedule.</p><div class="card" id="sa-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const ax=av.querySelector('#sa-x'),ak=av.querySelector('#sa-k'),af=av.querySelector('#sa-f'),ag=av.querySelector('#sa-g'),asay=av.querySelector('#sa-say'),apc=av.querySelector('#sa-pc');
  let gview='map',fctl='sched',tr=null,rot=0,flow=0,hist=[],trail=[],tAcc=0,evt=null;
  const WfSS=n=>Math.pow(n/100,3);
  const xwOf=n=>Math.min(1.05,Math.pow(n/100,1.5));
  const wlF=()=>bleedOpen()?.95:1;
  const opAt=(n,e)=>{const xw=xwOf(n),yw=PRw(xw)*wlF();return{x:xw*(1-.08*e),y:yw*(e>=0?1+.2*e:1+.2*e-.15*e*e)}};
  const smOf=p=>(PRs(p.x)-p.y)/p.y*100;
  const ac=av.querySelector('#sa-c');
  const sG=U.seg(ac,{label:'Graph',opts:[['map','Compressor map'],['time','Time history']],val:'map',on:v=>{gview=v;graph()}});
  const sF=U.seg(ac,{label:'Fuel control',opts:[['sched','Acceleration / deceleration schedule'],['free','No limit (raw fuel)']],val:'sched',on:v=>{fctl=v}});
  const b2=document.createElement('div');b2.className='seg';b2.innerHTML='<button type="button" class="btn" id="sa-up">Slam accel 60\u2192100 %</button><button type="button" class="btn" id="sa-dn">Slam decel 100\u219260 %</button>';ac.appendChild(b2);
  b2.querySelector('#sa-up').addEventListener('click',()=>slam(100));b2.querySelector('#sa-dn').addEventListener('click',()=>slam(60));
  function slam(to){const from=to>80?60:100;evt=null;trail=[];hist=[];sB.set('auto');sV.set('on');sN.set(from);
   tr={to,wf:WfSS(from),t:0,done:false};advE=0;
   asay.innerHTML=to>80?(fctl==='sched'?'Slam acceleration: the fuel control lets fuel flow rise only along the <b>acceleration schedule</b>, so the operating point climbs only a little above the working line.':'Slam acceleration with <b>raw fuel</b>: fuel jumps to the take-off value while N is still low.'):(fctl==='sched'?'Slam deceleration: fuel falls along the <b>deceleration schedule</b>; the flame stays alight.':'Slam deceleration with <b>raw fuel</b>: fuel drops to the idle value at once while N is still high.')}
  function step(dt){if(!tr||tr.done)return;tr.t+=dt;const ss=WfSS(N),dem=WfSS(tr.to);
   let tgt=dem;if(fctl==='sched')tgt=Math.max(ss*.55,Math.min(ss*1.45,dem));
   tr.wf+=(tgt-tr.wf)*Math.min(1,dt/.25);let e=tr.wf/ss-1;
   if(evt==='out'){e=-1}
   advE=e;
   const p=opAt(N,e);
   if(evt!=='out'&&e>0&&p.y>PRs(p.x)){evt='surge';tr.done=true;tr.tS=performance.now();asay.innerHTML='<span class="no">SURGE.</span> The operating point crossed the surge line: flow breaks down, bang, EGT spike, N hangs. This is why the fuel control limits the rate of fuel increase.';return}
   if(evt!=='out'&&e<-.6){evt='out';asay.innerHTML='<span class="no">FLAME-OUT.</span> Fuel fell faster than the airflow: the mixture went below the weak extinction limit. Far from the surge line, but the engine runs down. That is why there is a deceleration schedule too.'}
   const dN=(e>0?18*Math.min(e,1.5):14*e)*dt;N=Math.max(evt==='out'?35:40,Math.min(101,N+dN));sN.set(N,false);barsDraw();mapDraw();sayDef();
   if(evt==='out'&&N<=35.2){tr.done=true}
   if(evt!=='out'&&Math.abs(N-tr.to)<.4&&Math.abs(e)<.02){tr.done=true;advE=0;asay.innerHTML+=` <b>Done in ${tr.t.toFixed(1)} s.</b>`}}
  function stageCol(a){return a>STALL?'#ff5a50':a<0?'#3fc8f4':'#44e07f'}
  function cut(dt){const n=N/100;rot+=dt*n*30;flow+=dt;let s='';
   const c=x=>28+(x-40)*.11,h=x=>176-(x-40)*.09,X=i=>66+i*23;
   s+=`<path d="M40 ${c(40)} L312 ${c(312)} M40 ${h(40)} L312 ${h(312)}" style="stroke:#7c8da3;stroke-width:2.5;fill:none"/><path d="M40 ${h(40)} L312 ${h(312)} L312 200 L40 200Z" style="fill:#1a2536"/>`;
   s+=`<path d="M40 ${c(40)} L312 ${c(312)} L312 6 L40 6Z" style="fill:#141f2f"/>`;
   const ca=[];for(let i=0;i<NS;i++){const a=stageAoA(i)+(advE>0?advE*3*(i<3?1:.5):0),Uu=(400-70*i/(NS-1))*n,C=Uu*Math.tan((STAG-a)*Math.PI/180);ca.push(Math.max(10,C));
    const x=X(i),col=stageCol(a);
    s+=`<rect x="${x}" y="${c(x)+1}" width="7" height="${h(x)-c(x)-2}" rx="2" style="fill:${col};opacity:.85"/><path d="M${x+3.5} ${c(x)+2} V${h(x)-2}" style="stroke:#0a111b;stroke-width:2;stroke-dasharray:3 5;stroke-dashoffset:${(-rot*8%8).toFixed(1)}"/>`;
    const st=i<3;s+=`<rect x="${x+11}" y="${c(x+11)+1}" width="5" height="${h(x+11)-c(x+11)-2}" rx="2" style="fill:${st?(vsv==='on'?'#ffb23f':'#7a5a2a'):'#5d6f88'}"/>`}
   s+=`<rect x="46" y="${c(46)+1}" width="6" height="${h(46)-c(46)-2}" rx="2" style="fill:${vsv==='on'?'#ffb23f':'#7a5a2a'}"/>`;
   s+=`<path d="M46 ${c(46)-6} H${X(2)+16}" style="stroke:#ffb23f;stroke-width:2.5"/><rect x="${X(2)+18}" y="${c(X(2))-12}" width="20" height="9" rx="2" style="fill:#2a2010;stroke:#ffb23f"/>`;
   const bx=X(4)+18,bo=bleedOpen();s+=`<path d="M${bx-6} ${c(bx)} L${bx+(bo?-2:6)} ${c(bx)-(bo?10:0)}" style="stroke:#e27af0;stroke-width:3"/>`;
   if(bo)for(let k=0;k<3;k++){const yy=c(bx)-4-((flow*30+k*8)%22);s+=`<circle cx="${bx+2}" cy="${yy.toFixed(1)}" r="2" style="fill:#e27af0"/>`}
   // air dots: speed = local Ca
   for(let r=0;r<3;r++)for(let k=0;k<9;k++){const x=40+((k*34+r*11)+flowPos[r])%272;const y=c(x)+(h(x)-c(x))*(.22+.28*r);s+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.8" style="fill:#e6edf6;opacity:.75"/>`}
   for(let r=0;r<3;r++)flowPos[r]+=dt*ca[r*3]*.12;
   s+=`<path d="M314 100 H350" style="stroke:#ff8a3d;stroke-width:3"/><path d="M350 100 l-8 -5 v10z" style="fill:#ff8a3d"/>`;
   const L=(t,x,y,f)=>`<text class="lbl" x="${x}" y="${y}" text-anchor="middle" style="fill:${f||'#c9d6e6'}">${t}</text>`;
   s+=L('\u2460',49,20,'#ffb23f')+L('\u2461',X(2)+48,c(X(2))-4,'#ffb23f')+L('\u2462',X(6)+3,194)+L('\u2463',X(7)+14,194)+L('\u2464',bx+14,c(bx)-12,'#e27af0')+L('\u2465',X(9)+4,c(X(9))-4)+L('\u2466',334,92,'#ff8a3d');
   s+=`<text class="lbl2" x="56" y="194" style="fill:#8d9cb2">front</text><text class="lbl2" x="250" y="${h(250)+14}" style="fill:#8d9cb2">rear</text>`;
   ax.innerHTML=s}
  const flowPos=[0,0,0];
  function graph(){const W=ag.clientWidth,H=ag.clientHeight;if(!W)return;const l=40,r=W-10,tp=20,b=H-40;let s='';
   if(gview==='map'){const XM=1.1,xs=x=>l+(r-l)*x/XM,ys=p=>b-(b-tp)*(p-1)/37;
    for(let p=5;p<=35;p+=10)s+=`<path d="M${l} ${ys(p)} H${r}" style="stroke:#1e2b40"/><text class="lbl2" x="${l-5}" y="${ys(p)+4}" text-anchor="end">${p}</text>`;
    for(let f=0;f<=100;f+=25)s+=`<text class="lbl2" x="${xs(f/100)}" y="${b+14}" text-anchor="middle">${f}</text>`;
    let sd='',wd='';for(let i=0;i<=60;i++){const x=.12+i/60*.93;sd+=`${i?'L':'M'}${xs(x).toFixed(1)} ${ys(Math.min(38,PRs(x))).toFixed(1)}`;wd+=`${i?'L':'M'}${xs(x).toFixed(1)} ${ys(PRw(x)*wlF()).toFixed(1)}`}
    s+=`<path d="${sd}L${xs(1.05)} ${tp}L${xs(.12)} ${tp}Z" style="fill:#ff5a50;opacity:.12"/><path d="${sd}" style="fill:none;stroke:#ff5a50;stroke-width:2.6"/><path d="${wd}" style="fill:none;stroke:#e6edf6;stroke-width:2;stroke-dasharray:6 4"/>`;
    [50,60,70,80,90,100].forEach(nn=>{let d='',k=0;for(let e=-1;e<=4;e+=.05){const p=opAt(nn,e);if(e>0&&p.y>PRs(p.x))break;d+=(k++?'L':'M')+xs(p.x).toFixed(1)+' '+ys(p.y).toFixed(1)}const q=opAt(nn,-1);s+=`<path d="${d}" style="fill:none;stroke:#5d6f88;stroke-width:1.3"/><text class="lbl2" x="${Math.min(r-12,xs(q.x)+2)}" y="${ys(q.y)+12}" text-anchor="middle">${nn}</text>`});
    if(trail.length>1)s+=`<path d="${trail.map((p,i)=>(i?'L':'M')+xs(p.x).toFixed(1)+' '+ys(p.y).toFixed(1)).join('')}" style="fill:none;stroke:#e27af0;stroke-width:2.4"/>`;
    const p=opAt(N,advE),ps=PRs(p.x);s+=`<path d="M${xs(p.x)} ${ys(p.y)} V${ys(Math.min(38,ps))}" style="stroke:#ffb23f;stroke-width:2;stroke-dasharray:3 3"/>`;
    s+=`<circle cx="${xs(p.x)}" cy="${ys(p.y)}" r="6.5" style="fill:${evt==='surge'?'#ff5a50':'#fff'};stroke:#e27af0;stroke-width:3"/>`;
    s+=`<text class="lbl2" x="${l}" y="13">PR vs corrected mass flow % \u00b7 grey = speed lines</text>`;
    s+=`<text class="lbl" x="${xs(.2)}" y="${tp+14}" style="fill:#ff8a80">surge line \u2192 unstable above</text><text class="lbl2" x="${r}" y="${b-6}" text-anchor="end">white dashed = working line</text><text class="lbl2" x="${l}" y="${b+28}" style="fill:#e27af0">magenta = last transient \u00b7 amber = margin</text>`}
   else{const n=hist.length,xs=i=>l+(r-l)*(i+120-n)/119,yP=v=>b-(b-tp)*v/110;
    for(let v=0;v<=100;v+=25)s+=`<path d="M${l} ${yP(v)} H${r}" style="stroke:#1e2b40"/><text class="lbl2" x="${l-5}" y="${yP(v)+4}" text-anchor="end">${v}</text>`;
    const pl=(k,c,w)=>{let d='';hist.forEach((h,i)=>{d+=(i?'L':'M')+xs(i).toFixed(1)+' '+Math.max(tp,Math.min(b,yP(h[k]))).toFixed(1)});return`<path d="${d}" style="fill:none;stroke:${c};stroke-width:${w}"/>`};
    if(n>1)s+=pl('wf','#ffb23f',2)+pl('sm','#44e07f',2)+pl('n','#3fc8f4',2.6);
    s+=`<text class="lbl2" x="${l}" y="13">last 12 s (%)</text><text class="lbl2" x="${l}" y="${b+14}" style="fill:#3fc8f4">N</text><text class="lbl2" x="${l+22}" y="${b+14}" style="fill:#ffb23f">fuel flow (% of take-off)</text><text class="lbl2" x="${l}" y="${b+28}" style="fill:#44e07f">surge margin (x2 scale: 50 = 25 %)</text>`}
   ag.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${s}</svg>`}
  function advPaint(){const p=opAt(N,advE),sm=smOf(p),n=N/100;
   const a1=stageAoA(0)+(advE>0?advE*3:0),a10=stageAoA(NS-1)+(advE>0?advE*1.5:0),U1=400*n,C1=U1*Math.tan((STAG-a1)*Math.PI/180);
   const egt=Math.round(560+2.6*(N-60)+(advE>0?120*Math.min(advE,1.5):0)+(evt==='surge'&&tr&&performance.now()-tr.tS<4000?140:0)-(evt==='out'?300:0));
   ak.innerHTML=`<div><small>Stage 1 AoA</small><b class="${a1>STALL?'dn':''}">${a1.toFixed(1)}<i>\u00b0</i></b></div><div><small>Stage 10 AoA</small><b class="${a10>STALL?'dn':''}">${a10.toFixed(1)}<i>\u00b0</i></b></div><div><small>Surge margin</small><b class="${sm<5?'dn':''}">${Math.min(99,Math.max(0,sm)).toFixed(0)}<i>%</i></b></div>`+
    `<div><small>Pressure ratio</small><b>${p.y.toFixed(1)}</b></div><div><small>Fuel / steady</small><b class="${advE>.5?'dn':''}">${(1+advE).toFixed(2)}<i>\u00d7</i></b></div><div><small>EGT</small><b class="${egt>900?'dn':''}">${egt}<i>\u00b0C</i></b></div>`;
   af.innerHTML=`\u03b1\u2081 = \u03b2 \u2212 atan(Ca/U) = ${STAG} \u2212 atan(${Math.round(C1)}/${Math.round(U1)}) = <span style="color:#44e07f">${a1.toFixed(1)}\u00b0</span><br>SM = (PR<sub>surge</sub> \u2212 PR)/PR = (${PRs(p.x).toFixed(1)} \u2212 ${p.y.toFixed(1)})/${p.y.toFixed(1)} = <span style="color:#44e07f">${Math.max(0,sm).toFixed(0)} %</span>`;
   graph()}
  const PC=[
   {q:'N drops from 100 % to 58 % with bleed valve and VSV both failed. Which stages stall first?',o:['Front stages','Rear stages','None'],k:0,run:()=>api.speed(100,58),why:'At low speed the rear stages cannot pass the air the front stages deliver: axial velocity falls in the front stages and their angle of attack rises.'},
   {q:'Low N, the intermediate bleed valve opens. Airflow through the front stages?',o:['Increases','Decreases','No change'],k:0,run:()=>api.bleed(),why:'Air dumped overboard in the middle lets the front stages pass more air: Ca up, angle of attack down. The rear stages get less air.'},
   {q:'Slam acceleration with no fuel limiting. Where does the operating point go on the map?',o:['Up, towards surge','Down, towards choke','Stays on the working line'],k:0,run:()=>{sF.set('free');sG.set('map');slam(100)},why:'Extra fuel heats the turbine entry: the turbine needs a higher pressure ratio before N can follow, so the point climbs its speed line into the surge line.'},
   {q:'With the acceleration schedule, what is the price of staying out of surge?',o:['Slower spool-up','Higher EGT limit','Lower max thrust'],k:0,run:()=>{sF.set('sched');sG.set('time');slam(100)},why:'Fuel may only rise a fixed ratio above steady state, so 60 \u2192 100 % takes a few seconds (certification: 15 % to 95 % thrust within about 5 s).'}];
  let pi=0;
  function card(){const c=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:16px">${x}</button>`).join('')}</div><p class="legend" id="sa-why"></p><button type="button" class="btn" id="sa-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===c.k)x.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    apc.querySelector('#sa-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   apc.querySelector('#sa-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  U.loop(dt=>{if(!root.classList.contains('adv-on'))return;step(dt);cut(dt);if(tr&&!tr.done)trail.push(opAt(N,advE));if(trail.length>400)trail.shift();tAcc+=dt;if(tAcc>.1){tAcc=0;const p=opAt(N,advE);hist.push({n:N,wf:Math.min(110,(tr?tr.wf:WfSS(N))*100),sm:Math.max(0,smOf(p))*2});if(hist.length>120)hist.shift();advPaint()}});
  U.observe(ag,graph);
  Object.assign(api,{
   slamUp(f){sF.set(f);sG.set('map');slam(100);U.later(()=>ag.scrollIntoView({behavior:'smooth',block:'center'}),200)},
   slamDn(f){sF.set(f);sG.set('time');slam(60);U.later(()=>ag.scrollIntoView({behavior:'smooth',block:'center'}),200)},
   mode(on){if(!on){tr=null;advE=0;evt=null;trail=[];sG.set('map',false);gview='map';sF.set('sched',false);fctl='sched';all()}else advPaint();U.observe(ag,graph)}});
  return api;
 }
});
}
