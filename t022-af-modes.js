/* 022-06-02 \u00b7 Autopilot modes: armed -> engaged (capture) -> hold. Climb in V/S with ALT armed: V/S engaged, ALT armed;
   ALT* (capture, rate of climb reduced progressively), ALT (hold). In V/S the autopilot holds the vertical speed with pitch
   and the autothrust holds speed but is limited to climb thrust: an excessive V/S makes the speed decay towards the stall.
   In level change (FLCH/OP CLB) thrust is fixed at climb and pitch holds speed: speed protected, vertical speed results.
   Cruise: AP (pitch/elevator) holds altitude, A/T (thrust) holds speed. Indicative performance numbers. */
{
const U=ATPL.U;
ATPL.add({id:'af-modes',subj:'022',sub:'022-06-02',n:3,
 title:'Modes: armed, capture, hold; V/S vs level change',
 short:'V/S engaged with ALT armed, ALT* capture then ALT hold; too much V/S bleeds the speed; who holds altitude and who holds speed',
 weight:'~15%',
 expl:'A mode is <b>armed</b> when it is waiting for its condition (for example the selected altitude), and <b>engaged</b> when it actually flies the aircraft. Climbing to 6000 ft at 1500 ft/min you have <b>V/S engaged</b> and <b>ALT armed</b>. Near the altitude the mode goes to <b>capture</b> (ALT*, the climb rate is reduced smoothly) and then to <b>hold</b> (ALT). In <b>V/S</b> the autopilot holds the rate with the elevator and the <b>autothrust</b> tries to hold the speed, but it cannot give more than climb thrust: ask for too much V/S and the <b>speed decays</b>. In <b>level change</b> the thrust is fixed and the pitch holds the <b>speed</b>, so the rate is whatever results.',
 traps:[
  {q:'Climb at a chosen rate to a chosen altitude: V/S ENGAGED, ALT ARMED. An armed mode becomes engaged only when its criteria are met (e.g. near the selected altitude).',
   a:'Phases: initial (attitude changed to start the new path), capture (rate of change reduced so the target is reached without overshoot), hold (parameter maintained). \u201cCaptured\u201d = the aircraft has reached the parameter.',
   show:s=>s.arm()},
  {q:'Danger of V/S mode in a prolonged/steep climb: the speed decays towards the stall, because the AP keeps the rate whatever happens to the speed.',
   a:'The pilot must monitor speed. <span class="no">Trap:</span> it is not overspeed or engine overspeed. In level change the speed is protected instead.',
   show:s=>s.decay()},
  {q:'Cruise with AP + A/T: the AUTOPILOT (elevator/pitch) holds the ALTITUDE, the AUTOTHRUST (thrust) holds the SPEED. Modes: ALT HOLD + SPD.',
   a:'In level change/descent idle the roles swap: pitch holds speed, thrust is fixed.',
   show:s=>s.cruise()},
  {q:'New ATC level during a climb: re-set the selected altitude on the MCP/FCU at once and monitor the level-off (level bust risk).',
   a:'V/S = height change per unit TIME (ft/min); FPA = flight path angle, i.e. height change per unit DISTANCE. Both follow a selected trajectory.',
   show:s=>s.reset()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="md-f" viewBox="0 0 360 230" role="img" aria-label="Vertical profile and FMA"></svg></div>
  <div class="kv" id="md-k"></div><p class="say" id="md-say"></p><div class="ctls" id="md-c"></div>`;
  const f=root.querySelector('#md-f'),k=root.querySelector('#md-k'),say=root.querySelector('#md-say');
  let mode='vs',vsSel=1500,selAlt=8000,alt=5000,vs=0,spd=250,phase='',run=false,hist=[],t=0,msg='',cruise=false;
  const MAXVS=()=>Math.max(600,2200-(alt-5000)*0.12); // climb-thrust capability at 250 kt (indicative)
  function step(dt){ if(!run)return; t+=dt;
   const err=selAlt-alt;
   if(cruise){phase='ALT';vs+=(-vs)*dt;}
   else if(phase==='ALT'){vs+=(err*3-vs)*Math.min(1,dt*2)}
   else{
    const capH=Math.abs(vs)/6+80;
    if(Math.abs(err)<capH&&Math.sign(err)===Math.sign(vs||1)){phase='ALT*'}
    if(phase==='ALT*'){const tv=Math.max(-3000,Math.min(3000,err*6));vs+=(tv-vs)*Math.min(1,dt*1.5);if(Math.abs(err)<15)phase='ALT'}
    else if(mode==='vs'){vs+=(vsSel-vs)*Math.min(1,dt*1.5)}
    else{const tv=MAXVS()*(err>0?1:-1.2);vs+=(tv-vs)*Math.min(1,dt*1.5)}
   }
   // speed: A/T SPD in V/S and ALT; thrust limited to CLB
   if(phase==='ALT'||phase==='ALT*'||mode==='vs'){const ex=MAXVS()-vs;spd+=(ex<0?ex*0.0025:Math.min(ex*0.004,(250-spd)*0.8))*dt*2; if(spd>250)spd=250+(spd-250)*0.98}
   else spd+=(250-spd)*dt;
   spd=Math.max(120,spd);
   alt+=vs/60*dt*6; // time compressed x6
   hist.push([t,alt]);if(hist.length>400)hist.shift();
  }
  function draw(dt){step(dt);
   let s='';
   // FMA strip
   const box=(x,w,top,bot,col)=>`<rect x="${x}" y="4" width="${w}" height="40" style="fill:#0a0e13"/><text x="${x+w/2}" y="20" text-anchor="middle" style="font:700 14px 'Barlow Condensed';fill:${col||'#43d27a'}">${top}</text><text x="${x+w/2}" y="38" text-anchor="middle" style="font:600 12px 'Barlow Condensed';fill:#7fc8ff">${bot||''}</text>`;
   const vert=phase||(mode==='vs'?'V/S':'LVL CHG');
   s+=box(4,110,cruise||phase?'SPD':mode==='vs'?'SPD':'N1 (CLB)','')+box(118,120,vert,phase===''?'ALT':'')+box(242,114,'HDG','');
   s+=`<text class="lbl2" x="6" y="58">autothrust \u00b7 vertical (green engaged / blue armed) \u00b7 lateral</text>`;
   // profile graph
   const gx=36,gy=68,gw=310,gh=128,amin=4000,amax=10000;
   const Y=a=>gy+gh-(a-amin)/(amax-amin)*gh;
   s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" style="fill:var(--bg);stroke:var(--line)"/>`;
   for(let a=5000;a<=9000;a+=2000)s+=`<text class="lbl2" x="2" y="${Y(a)+4}">${a/1000}k</text><line x1="${gx}" y1="${Y(a)}" x2="${gx+gw}" y2="${Y(a)}" style="stroke:var(--line)"/>`;
   s+=`<line x1="${gx}" y1="${Y(selAlt)}" x2="${gx+gw}" y2="${Y(selAlt)}" style="stroke:var(--cold);stroke-width:2;stroke-dasharray:6 4"/><text class="lbl" x="${gx+gw-96}" y="${Y(selAlt)-5}" style="fill:var(--cold)">selected ALT</text>`;
   if(hist.length>1){const t0=hist[0][0],tm=Math.max(16,t-t0);s+=`<path d="${hist.map((p,i)=>(i?'L':'M')+(gx+(p[0]-t0)/tm*gw).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')}" style="fill:none;stroke:var(--hot);stroke-width:2.5"/>`}
   // speed tape mini
   const sc=spd<180?'var(--bad)':spd<215?'#d9a400':'var(--good)';
   s+=`<text class="lbl2" x="6" y="216">speed</text><rect x="44" y="206" width="300" height="12" rx="6" style="fill:var(--line)"/><rect x="44" y="206" width="${((spd-120)/140*300).toFixed(1)}" height="12" rx="6" style="fill:${sc}"/><line x1="${44+(160-120)/140*300}" y1="202" x2="${44+(160-120)/140*300}" y2="222" style="stroke:var(--bad);stroke-width:2"/><text class="lbl2" x="${44+(160-120)/140*300+4}" y="200">stall area</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Altitude</small><b>${U.fmtN(alt)}<i>ft</i></b></div><div><small>V/S</small><b>${U.fmtN(vs)}<i>fpm</i></b></div><div><small>Speed</small><b>${Math.round(spd)}<i>kt</i></b></div>`;
   say.innerHTML=msg||(!run?'Choose the mode, rate and altitude, then press Start climb.':phase==='ALT*'?'<b>ALT*</b> capture: the rate is reduced smoothly to level off.':phase==='ALT'?'<b>ALT</b> hold: elevator holds altitude, autothrust holds speed.':mode==='vs'?(spd<215?'V/S: the rate is held but the climb thrust is not enough \u2014 <b>speed is decaying</b>!':'V/S engaged, ALT armed (blue).'):'Level change: climb thrust, pitch holds 250 kt; the V/S is whatever results.')}
  const c=root.querySelector('#md-c');
  const sM=U.seg(c,{label:'Vertical mode',opts:[['vs','V/S'],['lc','Level change']],val:'vs',on:v=>{mode=v;if(phase!=='ALT')phase=''}});
  const sV=U.slider(c,{label:'Selected V/S',min:500,max:4000,step:100,val:vsSel,fmt:v=>v+' fpm',on:v=>{vsSel=v}});
  const sA=U.slider(c,{label:'Selected altitude (MCP)',min:5000,max:9500,step:500,val:selAlt,fmt:v=>U.fmtN(v)+' ft',on:v=>{selAlt=v;if(phase==='ALT'&&!cruise&&Math.abs(v-alt)>100)phase=''}});
  const go=document.createElement('button');go.className='btn';go.type='button';go.textContent='Start climb';c.appendChild(go);
  const reset=()=>{alt=5000;vs=0;spd=250;phase='';hist=[];t=0;cruise=false};
  go.addEventListener('click',()=>{reset();run=true});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=(m,v,a)=>{clr();sM.set(m);sV.set(v);sA.set(a);reset();run=true};
  return{
   arm(){base('vs',1500,7000)},
   decay(){base('vs',3500,9500);L(()=>{msg='V/S 3500 fpm: the autothrust is at climb thrust and still the <b>speed decays</b> towards the stall.'},4500);L(()=>{sM.set('lc');msg='Level change: thrust fixed, pitch holds speed \u2014 the rate drops, the speed recovers.'},8000)},
   cruise(){clr();reset();sA.set(7000);alt=7000;run=true;cruise=true;msg='Cruise: AP holds ALT with the elevator, A/T holds SPD with thrust.'},
   reset(){base('vs',2000,9000);L(()=>{sA.set(7000);msg='ATC: \u201cstop climb 7000\u201d \u2014 new altitude set at once: ALT armed for 7000 and capture starts.'},2500)}
  };
 }
});
}
