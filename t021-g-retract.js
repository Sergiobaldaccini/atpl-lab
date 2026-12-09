/* 021-04 · Gear retraction/extension: hydraulic actuation, uplocks, overcentre downlock, squat switch and
   anti-retract latch, position lights, aural warning, VLO/VLE, in-flight wheel braking, gravity free fall
   and nitrogen blowdown. Generic jet, indicative speeds. */
{
const U=ATPL.U;
const VLO=270,VLE=320;
ATPL.add({id:'g-retract',subj:'021',sub:'021-04',n:2,
 title:'Retraction, locks, lights and emergency extension',
 short:'Hydraulic gear, uplock and overcentre downlock, squat switch and anti-retract latch, red/green lights, gear warning horn, VLO/VLE, wheel braking on retraction, gravity free fall, nitrogen blowdown',
 weight:'~20%',
 expl:'On a transport aeroplane the gear is moved by <b>hydraulic actuators</b> (an active system powered by the engine-driven pumps). When up, each leg hangs on an <b>uplock</b> hook. When down, the folding <b>side stay</b> is pushed just past straight (<b>overcentre</b>) and a lock holds it: the weight of the aircraft then pushes it <i>further</i> into lock, so it cannot fold. A <b>squat (weight-on-wheels) switch</b> drives a latch that <b>blocks the gear lever</b> on the ground. Three lights: <b>green</b> = down and locked, <b>red</b> = in transit or not where the lever says, <b>none</b> = up and locked. If hydraulics fail, the <b>uplocks are released mechanically</b> and the gear <b>free-falls</b> under its own weight and the airflow, locking down by itself.',
 traps:[
  {q:'Squat switch + anti-retract latch: the gear lever cannot be moved UP while weight is on the wheels.',
   a:'An override exists (for maintenance or a failed switch), so it can be overridden, but only deliberately. Try UP on the ground.',
   show:s=>s.ground()},
  {q:'Red light = at least one gear in transit or not locked / not agreeing with the lever. Green = down and locked. No light = up and locked.',
   a:'Three reds just after selecting DOWN are normal: gear in transit; they turn green when locked.',
   show:s=>s.cycle()},
  {q:'Overcentre mechanism = the downlock: the side stay goes past its straight line, so load tightens the lock.',
   a:'<span class="no">Trap:</span> “centres the nose wheel”, “limits steering angle”. Watch the side stay joint lock as the gear comes down, even without hydraulics.',
   show:s=>s.freefall()},
  {q:'Gravity free fall: the UPLOCKS are released mechanically (handle/cable or electrically); gear falls by weight and airflow and locks with springs.',
   a:'Not the selector valve, not the actuators. Doors usually stay open. Nitrogen-bottle blowdown (light aircraft, helicopters): one shot only, gas sent to the actuators.',
   show:s=>s.freefall()},
  {q:'VLO = max speed to operate (extend/retract) the gear. VLE = max speed with the gear extended (locked down). VLO ≤ VLE.',
   a:'Above VLO the doors and actuators could be damaged in transit.',
   show:s=>s.speed()},
  {q:'Aural gear warning: gear not down and locked with thrust at idle at low altitude / flaps in landing position.',
   a:'It warns of landing with the gear up. On the ground, trying to select UP is blocked by the latch (no horn needed).',
   show:s=>s.horn()},
  {q:'Main wheels are braked automatically as the gear retracts: the spinning wheels stop before entering the wheel well.',
   a:'Spinning tyres could damage the well and its equipment (and give gyroscopic loads). Nose wheels are stopped by snubbers in the well.',
   show:s=>s.cycle()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="gr-f" viewBox="0 0 360 230" role="img" aria-label="Gear leg, side stay and lights"></svg></div>
  <div class="kv" id="gr-k"></div><p class="say" id="gr-say"></p><div class="ctls" id="gr-c"></div>`;
  const f=root.querySelector('#gr-f'),k=root.querySelector('#gr-k'),say=root.querySelector('#gr-say');
  let lever='DN',gnd=true,ias=150,hyd=true,pos=1,upl=false,dnl=true,ff=false,thr='TO',flaps=false,wheel=0,blocked=false,ph=0,horn=false,msg='';
  function step(dt){
   const tgt=lever==='UP'?0:1;
   if(gnd){pos=1;dnl=true;upl=false;wheel=0}
   else if(ff){if(upl){upl=false}if(!upl){pos=Math.min(1,pos+dt*.32);if(pos>=1)dnl=true}}
   else if(hyd){if(tgt===0&&pos>0){dnl=false;pos=Math.max(0,pos-dt*.25);if(pos===0)upl=true}
     if(tgt===1&&pos<1){upl=false;pos=Math.min(1,pos+dt*.25);if(pos===1)dnl=true}}
   // wheel spin after take-off decays; braked on retraction
   if(!gnd){wheel=Math.max(0,wheel-dt*(lever==='UP'&&pos<1?2.2:.08))}
   horn=!gnd&&!(pos===1&&dnl)&&(thr==='IDLE'||flaps);
   ph+=dt*wheel*6}
  function draw(){
   // pivot at top, leg angle: down=90° (vertical), up=0 (horizontal into well)
   const px=120,py=40,L=120,a=(pos*90)*Math.PI/180;
   const fx=px+L*Math.cos(a),fy=py+L*Math.sin(a);
   let s=`<rect x="10" y="18" width="300" height="22" rx="4" style="fill:var(--card);stroke:var(--mute)"/><text class="lbl2" x="16" y="33">wheel well</text>`;
   // uplock hook
   s+=`<path d="M${px+L+6} 40 v10 h-8" style="fill:none;stroke:${upl?'var(--good)':'var(--mute)'};stroke-width:4"/><text class="lbl2" x="250" y="98">uplock ${upl?'LOCKED':ff?'RELEASED':'open'}</text>`;
   // side stay: anchor at (px+90, py); joint to leg at 60% of leg
   const ax=px+90,ay=py,jx=px+.6*L*Math.cos(a),jy=py+.6*L*Math.sin(a);
   const d=Math.hypot(jx-ax,jy-ay),l1=46,l2=Math.max(10,d-l1+.1);const ang=Math.atan2(jy-ay,jx-ax);
   const bend=(1-pos)*1.1-(pos>=1&&dnl?.06:0);// overcentre when locked
   const mx=ax+l1*Math.cos(ang-bend),my=ay+l1*Math.sin(ang-bend);
   s+=`<polyline points="${ax},${ay} ${mx},${my} ${jx},${jy}" style="fill:none;stroke:var(--pt);stroke-width:6;stroke-linejoin:round"/><circle cx="${mx}" cy="${my}" r="6" style="fill:${dnl&&pos>=1?'var(--good)':'var(--bg)'};stroke:var(--pt);stroke-width:2"/>`;
   s+=`<text class="lbl2" x="${mx+10}" y="${my+4}">side stay</text><text class="lbl2" x="24" y="218" style="fill:${dnl&&pos>=1?'var(--good)':'var(--mute)'}">side stay ${dnl&&pos>=1?'overcentre: DOWNLOCKED':'folded / unlocked'}</text>`;
   // actuator
   s+=`<line x1="${px-50}" y1="${py}" x2="${px+.35*L*Math.cos(a)}" y2="${py+.35*L*Math.sin(a)}" style="stroke:${hyd&&!ff?'var(--hot)':'var(--mute)'};stroke-width:7;stroke-linecap:round"/><text class="lbl2" x="${px-60}" y="${py+22}" text-anchor="middle">actuator</text>`;
   // leg + wheel
   s+=`<line x1="${px}" y1="${py}" x2="${fx}" y2="${fy}" style="stroke:var(--ink);stroke-width:10;stroke-linecap:round"/><circle cx="${px}" cy="${py}" r="6" style="fill:var(--mute)"/>`;
   s+=`<g transform="translate(${fx} ${fy})"><circle r="26" style="fill:var(--ink);opacity:.85"/><g transform="rotate(${ph*57})"><line x1="-16" y1="0" x2="16" y2="0" style="stroke:var(--card);stroke-width:4"/></g></g>`;
   if(gnd)s+=`<line x1="20" x2="340" y1="${fy+26}" y2="${fy+26}" style="stroke:var(--mute);stroke-width:2"/><text class="lbl2" x="24" y="${fy+40}">weight on wheels: squat switch compressed</text>`;
   // lights
   const light=pos===1&&dnl?'g':pos===0&&upl&&lever==='UP'?'o':'r';
   for(let i=0;i<3;i++){const cx=262+i*30;s+=`<circle cx="${cx}" cy="116" r="11" style="fill:${light==='g'?'#1fbf55':light==='r'?'#e0322a':'var(--card)'};stroke:var(--ink)"/>`}
   s+=`<text class="lbl2" x="292" y="144" text-anchor="middle">gear lights</text>`;
   s+=`<rect x="262" y="160" width="60" height="44" rx="8" style="fill:var(--card);stroke:var(--ink)"/><rect x="${lever==='UP'?270:270}" y="${lever==='UP'?164:188}" width="44" height="12" rx="6" style="fill:var(--ink)"/><text class="lbl2" x="292" y="218" text-anchor="middle">lever ${lever}${blocked?' (latched)':''}</text>`;
   if(horn)s+=`<text class="lbl" x="250" y="96" style="fill:var(--bad)">🔊 GEAR WARNING</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Gear</small><b style="font-size:17px">${pos===1&&dnl?'DOWN':pos===0&&upl?'UP':'TRANSIT'}</b></div><div><small>IAS</small><b class="${(ias>VLO&&pos>0&&pos<1)||(ias>VLE&&pos>0)?'dn':''}">${ias}<i>kt</i></b></div><div><small>Wheel spin</small><b>${Math.round(wheel*100)}<i>%</i></b></div>`;
   const over=!gnd&&pos>0&&pos<1&&ias>VLO?`<span class="no">Above VLO (${VLO} kt) with the gear in transit!</span> `:!gnd&&pos>0&&ias>VLE?`<span class="no">Above VLE (${VLE} kt) with the gear down!</span> `:'';
   say.innerHTML=over+(msg||(horn?'Gear not down and locked with thrust at idle / landing flaps: <b>aural warning</b>.'
    :ff&&pos<1?'Free fall: uplock released mechanically, gear falling by its own weight and airflow.'
    :ff?'Free fall complete: side stay went overcentre and locked: <b>three greens</b> without hydraulics.'
    :lever==='UP'&&pos>0&&pos<1&&wheel>.05?'Retracting: the main wheels are <b>braked</b> so they stop spinning before entering the well.'
    :pos>0&&pos<1?'Gear in transit: <b>red lights</b>.':pos===0?'Up and locked on the uplocks: lights out.':'Down and locked: three greens.'))}
  const c=root.querySelector('#gr-c');
  const sG=U.seg(c,{label:'Phase',opts:[['1','On ground'],['0','Airborne']],val:'1',on:v=>{gnd=v==='1';if(!gnd&&pos===1)wheel=1;msg='';if(gnd){sLv.set('DN',false);lever='DN';ff=false}}});
  const sLv=U.seg(c,{label:'Gear lever',opts:[['UP','UP'],['DN','DOWN']],val:'DN',on:v=>{if(v==='UP'&&gnd){blocked=true;sLv.set('DN',false);msg='<span class="no">Lever blocked</span>: squat switch says weight on wheels, the <b>anti-retract latch</b> stops the lever going UP.';U.later(()=>{blocked=false;msg=''},3500);return}lever=v;msg='';if(v==='DN'&&!hyd)msg='Hydraulics lost: selecting DOWN does nothing. Use the <b>emergency extension</b>.'}});
  const sH=U.seg(c,{label:'Hydraulics',opts:[['1','Normal'],['0','Failed']],val:'1',on:v=>{hyd=v==='1'}});
  const sI=U.slider(c,{label:'Indicated airspeed',min:120,max:340,step:5,val:ias,fmt:v=>v+' kt',on:v=>{ias=v}});
  const sT=U.seg(c,{label:'Thrust / flaps',opts:[['TO','Climb thrust, flaps up'],['IDLE','Thrust idle'],['FL','Landing flaps']],val:'TO',on:v=>{thr=v==='IDLE'?'IDLE':'TO';flaps=v==='FL'}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn red">Emergency extension (release uplocks)</button>';c.appendChild(bt);
  const efall=()=>{if(gnd)return;ff=true;msg='';};bt.firstChild.addEventListener('click',efall);
  U.loop(dt=>{step(dt);draw()});
  const air=()=>{sH.set('1');ff=false;sT.set('TO');sI.set(180);sG.set('0');wheel=1};
  return{
   ground(){sG.set('1');sH.set('1');U.later(()=>sLv.set('UP'),800)},
   cycle(){sG.set('1');air();U.later(()=>sLv.set('UP'),900);U.later(()=>sLv.set('DN'),7500)},
   freefall(){sG.set('1');air();sLv.set('UP');pos=0;upl=true;dnl=false;wheel=0;U.later(()=>sH.set('0'),800);U.later(()=>sLv.set('DN'),1500);U.later(efall,3200)},
   speed(){sG.set('1');air();sI.set(250);U.later(()=>sLv.set('UP'),600);U.later(()=>sI.to(300,1500),900)},
   horn(){sG.set('1');air();sLv.set('UP');pos=0;upl=true;dnl=false;wheel=0;U.later(()=>sT.set('IDLE'),1200);U.later(()=>sLv.set('DN'),4000)}
  };
 }
});
}
