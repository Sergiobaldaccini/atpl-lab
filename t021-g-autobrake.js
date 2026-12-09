/* 021-04 · Auto-brake: deceleration-rate modes, activation (thrust idle + wheel spin-up), disarm by pilot action,
   reverse thrust effect at constant deceleration, RTO mode (max pressure above ~90 kt), needs anti-skid.
   Generic jet (Boeing-like logic), indicative values. */
{
const U=ATPL.U;
const MODES={OFF:0,'1':1.2,'2':1.5,'3':2.2,MAX:4.3,RTO:9};// m/s² target (RTO = max pressure)
ATPL.add({id:'g-autobrake',subj:'021',sub:'021-04',n:5,
 title:'Auto-brake: landing modes and RTO',
 short:'Selected deceleration rate kept constant, starts with thrust idle and wheel spin-up, disarmed by pilot action (pedals, thrust levers), reversers save the brakes not the distance, RTO = max braking above ~90 kt, needs anti-skid',
 weight:'~18%',
 expl:'The auto-brake is a <b>deceleration controller</b>. For landing you <b>arm</b> a level (1, 2, 3, MAX): after touchdown, with <b>thrust levers at idle</b> and the <b>main wheels spun up</b>, it applies whatever brake pressure gives that <b>constant deceleration</b>. If the reversers or drag already slow you, it simply uses <b>less brake</b>: the stopping distance on a dry runway stays the same, but the brakes stay cooler. It keeps braking <b>to a full stop</b> unless the pilot <b>disarms</b> it: pressing the brake pedals, advancing the thrust levers or switching it off. In <b>RTO</b> mode, before take-off, it applies <b>maximum brake pressure</b> if the thrust levers are closed <b>above about 90 kt</b>. It works through the anti-skid: <b>no anti-skid, no auto-brake</b>.',
 traps:[
  {q:'Landing auto-brake starts when the thrust levers are at idle AND the main wheels spin up (weight on wheels).',
   a:'Not on flap selection, not on reverse selection, not in the air.',
   show:s=>s.land('2',false)},
  {q:'Constant deceleration: on a dry runway, using reverse thrust does NOT shorten the stopping distance with the auto-brake; it reduces brake use, wear and temperature.',
   a:'Compare the two results: same distance, much less brake energy. On a slippery runway, where the brakes cannot reach the target, reversers do help.',
   show:s=>s.rev()},
  {q:'The auto-brake is disarmed by pilot action: brake pedal application, thrust levers advanced, or switching it off. Otherwise it brakes to a full stop.',
   a:'<span class="no">Trap:</span> “it stops by itself below a low speed”, “when reversers are selected”, “after a preset time”.',
   show:s=>s.pedal()},
  {q:'RTO mode: thrust levers closed above the RTO threshold (about 90 kt) → maximum brake pressure, to a full stop. Below the threshold: no automatic braking, the pilot brakes manually.',
   a:'It is not a constant deceleration mode. Try a reject at 95 kt and at 80 kt.',
   show:s=>s.rto(95)},
  {q:'Auto-brake needs a serviceable anti-skid. With anti-skid inoperative, the auto-brake is inoperative too.',
   a:'The auto-brake cannot replace the anti-skid’s slip control.',
   show:s=>s.noAS()},
  {q:'You cannot select a landing distance: you select a deceleration rate. MAX does not mean “maximum friction regardless”: it is still a target rate, limited by runway friction.',
   a:'Higher level → shorter distance and hotter brakes.',
   show:s=>s.land('MAX',false)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ab-f" viewBox="0 0 360 90" role="img" aria-label="Runway roll"></svg></div>
  <div class="graph" style="height:150px"><svg id="ab-g"></svg></div><div class="kv" id="ab-k"></div><p class="say" id="ab-say"></p><div class="ctls" id="ab-c"></div>`;
  const f=root.querySelector('#ab-f'),g=root.querySelector('#ab-g'),k=root.querySelector('#ab-k'),say=root.querySelector('#ab-say');
  let phase='land',mode='2',rw='dry',rev=false,as=true,V=0,dist=0,E=0,t=0,run=false,state='',armed=true,ped=false,thrIdle=true,abortKt=95,hist=[],res=[],msg='';
  const muLim=()=>rw==='dry'?5.5:2.0;
  function start(){V=phase==='land'?70:abortKt/1.944;dist=0;E=0;t=0;hist=[];run=true;ped=false;thrIdle=true;msg='';
   armed=mode!=='OFF'&&as&&((phase==='land'&&mode!=='RTO')||(phase==='rto'&&mode==='RTO'));
   state=!as&&mode!=='OFF'?'inop':!armed?'off':phase==='rto'&&V*1.944<90?'below':'active'}
  function step(dt){if(!run)return;
   const drag=.0002*V*V+.3,revD=rev?Math.min(2.2,.03*V):0;
   let brakeD=0;
   if(state==='active'){const tgt=MODES[mode];brakeD=mode==='RTO'?muLim():Math.max(0,Math.min(muLim(),tgt-drag-revD))}
   else if(ped||state==='below'||state==='off'||state==='inop'){brakeD=Math.min(muLim()*(as?1:.75),2.5)}
   const a=drag+revD+brakeD;V=Math.max(0,V-a*dt);dist+=V*dt;E+=brakeD*V*dt;t+=dt;
   hist.push([t,a,brakeD]);
   if(V<=.5){run=false;res.push(`${phase==='land'?'Landing':'RTO'} ${state==='active'||state==='disarmed'?'AB '+mode:'manual'}${rev?' + REV':''} (${rw}): <b>${U.fmtN(dist)} m</b>, brake energy ${Math.round(E)}`);if(res.length>3)res.shift()}}
  function draw(){
   const x=20+Math.min(320,dist/2200*320);let s=`<rect x="10" y="50" width="340" height="26" rx="3" style="fill:var(--card)"/><line x1="10" x2="350" y1="63" y2="63" style="stroke:var(--mute);stroke-dasharray:10 8"/>`;
   s+=`<g transform="translate(${x} 44)"><path d="M-18 0 L18 0 L26 4 L18 8 L-18 8Z" style="fill:var(--ink)"/><path d="M-4 0 L-10 -12 L2 -12 L6 0Z" style="fill:var(--ink)"/></g>`;
   if(rev&&run)s+=`<text class="lbl2" x="${x-30}" y="30" style="fill:var(--cold)">◀ reverse</text>`;
   s+=`<text class="lbl2" x="14" y="88">0</text><text class="lbl2" x="346" y="88" text-anchor="end">2200 m</text>`;
   f.innerHTML=s;
   const W=g.clientWidth,H=g.clientHeight;if(W){const tm=Math.max(20,t);const sx=x=>36+(W-46)*x/tm,sy=a=>H-20-(H-34)*a/6;let a1='',a2='';hist.forEach(([tt,a,b],i)=>{a1+=`${i?'L':'M'}${sx(tt).toFixed(1)} ${sy(a).toFixed(1)}`;a2+=`${i?'L':'M'}${sx(tt).toFixed(1)} ${sy(b).toFixed(1)}`});
    g.innerHTML=`<line x1="36" y1="${H-20}" x2="${W-8}" y2="${H-20}" style="stroke:var(--mute)"/><text class="lbl2" x="40" y="14">deceleration (m/s²)</text><path d="${a1}" style="fill:none;stroke:var(--ink);stroke-width:2.4"/><path d="${a2}" style="fill:none;stroke:var(--hot);stroke-width:2"/><text class="lbl2" x="${W-10}" y="28" text-anchor="end" style="fill:var(--ink)">total</text><text class="lbl2" x="${W-10}" y="42" text-anchor="end" style="fill:var(--hot)">from the brakes</text>`}
   k.innerHTML=`<div><small>Speed</small><b>${Math.round(V*1.944)}<i>kt</i></b></div><div><small>Distance</small><b>${U.fmtN(dist)}<i>m</i></b></div><div><small>Auto-brake</small><b style="font-size:16px" class="${state==='active'?'up':'dn'}">${{active:'ACTIVE',off:'OFF',inop:'INOP',below:'NOT APPLIED',disarmed:'DISARMED'}[state]||'—'}</b></div>`;
   say.innerHTML=(msg||(state==='inop'?'<span class="no">Anti-skid inoperative → auto-brake inoperative.</span> Manual braking only, carefully.'
    :state==='below'?`Reject below the RTO threshold (90 kt): the auto-brake does <b>not</b> apply; the pilot brakes manually.`
    :state==='active'&&mode==='RTO'?'RTO: thrust levers closed above 90 kt → <b>maximum brake pressure</b> to a full stop.'
    :state==='active'?`Holding the selected deceleration (${MODES[mode]} m/s²)${rev?': reversers are doing part of it, so the brakes do <b>less</b>':''}.`
    :state==='disarmed'?'Auto-brake <b>disarmed</b> by pilot action: the pilot now brakes manually.':'Choose a mode and run.'))+(res.length?'<br>'+res.join('<br>'):'')}
  const c=root.querySelector('#ab-c');
  const sPh=U.seg(c,{label:'Phase',opts:[['land','Landing'],['rto','Rejected take-off']],val:phase,on:v=>{phase=v;if(v==='rto')sMo.set('RTO',false),mode='RTO';else if(mode==='RTO'){sMo.set('2',false);mode='2'}}});
  const sMo=U.seg(c,{label:'Auto-brake selector',opts:[['OFF','OFF'],['1','1'],['2','2'],['3','3'],['MAX','MAX'],['RTO','RTO']],val:mode,on:v=>{mode=v}});
  const sR=U.seg(c,{label:'Runway',opts:[['dry','Dry'],['wet','Wet / contaminated']],val:rw,on:v=>{rw=v}});
  const sRv=U.seg(c,{label:'Reverse thrust',opts:[['0','No'],['1','Yes']],val:'0',on:v=>{rev=v==='1'}});
  const sAs=U.seg(c,{label:'Anti-skid',opts:[['1','Serviceable'],['0','Inoperative']],val:'1',on:v=>{as=v==='1'}});
  const sK=U.slider(c,{label:'RTO: speed when thrust levers are closed',min:60,max:150,step:5,val:abortKt,fmt:v=>v+' kt',on:v=>{abortKt=v}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn red">Touchdown / reject now</button><button type="button" class="btn">Press brake pedals</button><button type="button" class="btn">Clear</button>';c.appendChild(bt);
  const pedal=()=>{if(!run)return;ped=true;if(state==='active'){state='disarmed'}};
  bt.children[0].addEventListener('click',start);bt.children[1].addEventListener('click',pedal);bt.children[2].addEventListener('click',()=>{res=[]});
  U.loop(dt=>{for(let i=0;i<6;i++)step(dt);draw()});U.observe(g,draw);
  const base=(ph,m)=>{sPh.set(ph);sMo.set(m);sR.set('dry');sRv.set('0');sAs.set('1');res=[]};
  return{
   land(m,r){base('land',m);sRv.set(r?'1':'0');U.later(start,400)},
   rev(){base('land','2');U.later(start,300);U.later(()=>{sRv.set('1');start()},9000)},
   pedal(){base('land','2');U.later(start,300);U.later(pedal,2500)},
   rto(kt){base('rto','RTO');sK.set(kt);U.later(start,300);U.later(()=>{sK.set(80);start()},6000)},
   noAS(){base('land','2');sAs.set('0');U.later(start,400)}
  };
 }
});
}
