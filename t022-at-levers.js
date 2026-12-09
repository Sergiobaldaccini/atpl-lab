/* 022-09-01 \u00b7 Autothrottle with servo-driven moving levers vs autothrust with fixed levers in detents (Airbus-style A/THR:
   levers in CL detent, thrust varied between idle and the lever position; lever = thrust limit; levers above CL = manual,
   A/THR armed; both to IDLE disconnects). States: armed / active / disconnected. Thrust limit from the thrust computer
   (N1 limit adjusted automatically with altitude/temperature). Turbulence: thrust oscillates chasing speed fluctuations. */
{
const U=ATPL.U;
ATPL.add({id:'at-levers',subj:'022',sub:'022-09-01',n:2,
 title:'Thrust levers: moving vs fixed, armed/active/off, limits',
 short:'Servo-driven levers that move vs static levers in detents (lever = limit), A/T ARM and disconnect, thrust limit, turbulence',
 weight:'~40%',
 expl:'There are two designs. In a classic <b>autothrottle</b> a servo motor <b>moves the thrust levers</b>, so the levers always show the thrust; the pilot can override them by hand. In a fly-by-wire <b>autothrust</b> the levers stay <b>still in a detent</b> (e.g. CL) and the computer varies thrust between idle and the thrust that lever position would give: the lever is the <b>upper limit</b>. The system can be <b>armed</b> (ready), <b>active</b> (controlling thrust) or <b>disconnected</b>. It takes mode requests from the crew and targets/limits from the <b>FMC</b>/thrust computer, and the active mode is read on the <b>FMA</b>.',
 traps:[
  {q:'Autothrust with static levers (e.g. fly-by-wire types): the levers do NOT move when the thrust changes. Classic autothrottle: the levers move as the thrust changes.',
   a:'So with static levers there is no direct link between the lever position and the actual thrust while A/THR is active; check the FMA and the N1/EPR gauges.',
   show:s=>s.fixed()},
  {q:'Static-lever system, descent from cruise: the thrust reduces automatically, the levers stay in the CL detent. The pilot does not pull them back.',
   a:'With moving levers the levers themselves travel back to idle.',
   show:s=>s.descent()},
  {q:'Can thrust be set manually? Yes: disconnect or disarm the autothrottle (or simply override/move the levers out of the A/THR range). A/T ARM switch OFF on the MCP turns the autothrottle off.',
   a:'States are ARMED, ACTIVE, DISCONNECTED. SPEED mode shown on the FMA = A/THR active. The A/T is NOT automatically engaged with the autopilot.',
   show:s=>s.manual()},
  {q:'The A/THR never commands more than the current thrust limit (N1/EPR limit computed by the thrust computer/FMC). During a climb the N1 limit is adjusted automatically.',
   a:'It also gives envelope protection: speed reversion when the speed reaches the minimum or maximum (it adds or removes thrust even in other modes). It does not protect against EGT or icing.',
   show:s=>s.limit()},
  {q:'Turbulence: the autothrust may over-compensate, with thrust oscillating up and down as it chases gusts. SOP: keep it engaged unless it reacts inappropriately; in severe turbulence disconnect and use small manual corrections.',
   a:'Answers like \u201capply max thrust\u201d or \u201cexceed engine limits\u201d are wrong: the limit protection still works.',
   show:s=>s.turb()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="al-f" viewBox="0 0 360 230" role="img" aria-label="Thrust lever quadrant and thrust"></svg></div>
  <div class="kv" id="al-k"></div><p class="say" id="al-say"></p><div class="ctls" id="al-c"></div>`;
  const f=root.querySelector('#al-f'),k=root.querySelector('#al-k'),say=root.querySelector('#al-say');
  let type='move',st='active',det='cl',demand=60,lever=60,thrust=60,alt=10000,turb=false,msg='',tt=0,man=false;
  const DET={idle:5,cl:0,mct:95,toga:100};
  const lim=()=>Math.min(100,82+alt/1000*0.35); // indicative CLB N1 limit rising with altitude
  function step(dt){tt+=dt;let d=demand;if(turb)d+=14*Math.sin(tt*2.3)+7*Math.sin(tt*5.1);
   if(type==='move'){
    if(st==='active'&&!man){const tgt=Math.max(5,Math.min(lim(),d));lever+=(tgt-lever)*Math.min(1,dt*2.5)}
    thrust+=(lever-thrust)*Math.min(1,dt*2);
   }else{
    const lp=det==='cl'?lim():DET[det];lever=lp;
    if(st==='active'&&det==='cl'){const tgt=Math.max(5,Math.min(lim(),d));thrust+=(tgt-thrust)*Math.min(1,dt*2)}
    else thrust+=(lp-thrust)*Math.min(1,dt*2);
   }
  }
  function draw(dt){step(dt);let s='';
   // quadrant
   const qx=30,qy=30,qh=170,Y=v=>qy+qh-v/100*qh;
   s+=`<rect x="${qx}" y="${qy}" width="70" height="${qh}" rx="10" style="fill:#0a0e13"/>`;
   if(type==='fix'){let ly=-99;for(const [n,v] of [['TOGA',100],['FLX/MCT',95],['CL',lim()],['IDLE',5]]){const yy=Math.max(ly+12,Y(v)+4);ly=yy;s+=`<line x1="${qx}" y1="${Y(v)}" x2="${qx+70}" y2="${Y(v)}" style="stroke:#5f6b78;stroke-width:2"/><text class="lbl2" x="${qx+74}" y="${yy}">${n}</text>`}}
   else s+=`<text class="lbl2" x="${qx+74}" y="${Y(100)+4}">FWD</text><text class="lbl2" x="${qx+74}" y="${Y(5)+4}">IDLE</text>`;
   s+=`<rect x="${qx+22}" y="${Y(lever)-9}" width="26" height="18" rx="5" style="fill:var(--hot)"/><line x1="${qx+35}" y1="${Y(lever)+9}" x2="${qx+35}" y2="${qy+qh}" style="stroke:var(--hot);stroke-width:5"/>`;
   s+=`<text class="lbl" x="${qx-24}" y="${qy-10}">thrust lever</text>`;
   // thrust gauge bar
   const bx=200;s+=`<text class="lbl" x="${bx-8}" y="${qy-10}">actual thrust</text><rect x="${bx}" y="${qy}" width="40" height="${qh}" rx="6" style="fill:var(--line)"/><rect x="${bx}" y="${Y(thrust)}" width="40" height="${(thrust/100*qh).toFixed(1)}" rx="6" style="fill:var(--good)"/>`;
   s+=`<line x1="${bx-8}" y1="${Y(lim())}" x2="${bx+48}" y2="${Y(lim())}" style="stroke:var(--bad);stroke-width:2;stroke-dasharray:5 3"/><text class="lbl2" x="${bx+50}" y="${Y(lim())+4}">limit</text>`;
   s+=`<line x1="${bx-8}" y1="${Y(Math.min(100,demand))}" x2="${bx+48}" y2="${Y(Math.min(100,demand))}" style="stroke:var(--cold);stroke-width:2"/><text class="lbl2" x="${bx-48}" y="${Y(Math.min(100,demand))+4}">wanted</text>`;
   const fm=st==='off'?'':st==='armed'||(type==='fix'&&det!=='cl')?'A/THR (armed)':'SPEED';
   s+=`<rect x="250" y="${qy+qh-26}" width="106" height="26" style="fill:#0a0e13"/><text x="303" y="${qy+qh-8}" text-anchor="middle" style="font:700 13px 'Barlow Condensed';fill:${fm.includes('armed')?'#7fc8ff':'#43d27a'}">${fm||'(blank) OFF'}</text><text class="lbl2" x="262" y="${qy+qh-32}">FMA</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Lever</small><b>${Math.round(lever)}<i>%</i></b></div><div><small>Thrust</small><b>${Math.round(thrust)}<i>%</i></b></div><div><small>Limit</small><b>${lim().toFixed(1)}<i>%</i></b></div>`;
   say.innerHTML=msg||(type==='move'?(st==='active'?'Servo-driven levers: the <b>lever moves</b> with every thrust change.':'Autothrottle not active: the lever stays where the pilot puts it.'):(det==='cl'&&st==='active'?'Fixed levers in <b>CL</b>: lever still, thrust varies up to the CL limit.':'Lever out of CL: thrust = lever position (manual); A/THR armed or off.'));
  }
  const c=root.querySelector('#al-c');
  const sT=U.seg(c,{label:'Design',opts:[['move','Moving levers (servo)'],['fix','Fixed detents']],val:'move',on:v=>{type=v;msg='';if(v==='fix')det='cl',sD.set('cl',false)}});
  const sS=U.seg(c,{label:'Autothrust state',opts:[['active','Active'],['armed','Armed'],['off','Disconnected']],val:'active',on:v=>{st=v;msg='';man=false}});
  const sD=U.seg(c,{label:'Lever detent (fixed design)',opts:[['idle','IDLE'],['cl','CL'],['mct','MCT'],['toga','TOGA']],val:'cl',on:v=>{det=v;msg='';if(type==='fix'&&v==='idle'&&st!=='off'){st='off';sS.set('off',false);msg='Both levers to IDLE: <b>A/THR disconnected</b>.'}else if(type==='fix'&&v!=='cl'&&st==='active'){st='armed';sS.set('armed',false)}else if(type==='fix'&&v==='cl'&&st==='armed'){st='active';sS.set('active',false)}}});
  const sDm=U.slider(c,{label:'Thrust wanted by SPEED mode',min:5,max:110,val:60,fmt:v=>v+' %',on:v=>{demand=v}});
  const sA=U.slider(c,{label:'Altitude (limit computer)',min:0,max:40000,step:1000,val:alt,fmt:v=>U.fmtN(v)+' ft',on:v=>{alt=v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';turb=false;man=false};
  const base=(t)=>{clr();sT.set(t);sS.set('active');sD.set('cl');sA.set(10000);sDm.set(60)};
  return{
   fixed(){base('move');L(()=>{sDm.to(85,1500);msg='Moving levers: lever and thrust go up together.'},300);L(()=>{sT.set('fix');sDm.set(60);msg='Fixed detents: same thrust change, <b>lever does not move</b> (stays in CL).'},4000);L(()=>sDm.to(85,1500),4300)},
   descent(){base('fix');L(()=>{sDm.to(5,2000);msg='Descent: thrust goes to idle, lever stays in CL.'},400)},
   manual(){base('move');L(()=>{sS.set('off');msg='A/T ARM switch OFF: autothrottle <b>disconnected</b> \u2014 thrust set by hand.'},1200);L(()=>{lever=40},2200)},
   limit(){base('fix');sDm.set(105);msg='SPEED mode wants 105 %: thrust is held at the <b>limit</b>.';L(()=>{sA.to(35000,3000);msg='Climbing: the thrust computer raises the N1 limit automatically.'},2500)},
   turb(){base('move');turb=true;msg='Turbulence: the thrust <b>oscillates</b> chasing the gusts \u2014 over-compensation.'}
  };
 }
});
}
