/* 022-06-01 \u00b7 Closed-loop control: sensors -> comparator (error) -> computer (control law) -> amplifier -> servo-actuator
   -> control surface, with feedback. Inner loop = stabilisation about the CG (attitude hold, wings level, yaw damping);
   outer loop = guidance of the CG path (ALT, HDG, VOR/LOC, G/S, IAS/Mach, LNAV) feeding the inner loop.
   Gain scheduling: for the same correction the surface deflection decreases as airspeed increases (q = 1/2 rho V^2).
   Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'af-loop',subj:'022',sub:'022-06-01',n:1,
 title:'Autopilot loops: stabilisation vs guidance',
 short:'Sensors, comparator, computer, amplifier, servo-actuator and feedback; inner loop holds attitude, outer loop steers the path; less deflection at high speed',
 weight:'~20%',
 expl:'An autopilot is a <b>closed loop</b>: <b>sensors</b> measure what the aircraft is doing, a <b>comparator</b> subtracts it from what is wanted (the <b>error</b>), the <b>computer</b> turns the error into a surface command with its <b>control law</b>, an <b>amplifier</b> boosts it and a <b>servo-actuator</b> moves the surface. The new attitude is measured again (<b>feedback</b>) until the error is zero. The <b>inner loop</b> only <b>stabilises</b> the aircraft about its centre of gravity (pitch attitude hold, wings level, yaw damper). The <b>outer loop</b> <b>guides</b> the centre of gravity along a path (altitude, heading, VOR/LOC, glide slope, speed, LNAV) by giving targets to the inner loop.',
 traps:[
  {q:'Stabilisation (basic) functions act about the CG: pitch attitude hold, wings level / bank hold, yaw damping. Guidance functions control the PATH of the CG: altitude hold, heading, IAS/Mach, VOR/LOC, glide slope, LNAV/VNAV.',
   a:'<span class="no">Trap:</span> \u201caltitude hold\u201d and \u201cIAS hold\u201d are guidance, not stabilisation. An autopilot must provide at least stabilisation; auto take-off is optional.',
   show:s=>s.outer()},
  {q:'Closed loop: measure the CONTROLLED variable, compute the error against the target, move the controlled variable to cancel the error. A servomechanism is a closed loop where a small input controls a much larger output proportionally.',
   a:'Without feedback it would be an open loop. The inner loop is closed through the computer directly to the actuator.',
   show:s=>s.gust()},
  {q:'With increasing airspeed, the autopilot uses SMALLER surface deflections for the same correction (control law gain scheduled with speed/dynamic pressure).',
   a:'The aircraft responds the same way; only the deflection changes. The ADC speed is therefore an input: false speed data degrades the autopilot.',
   show:s=>s.speed()},
  {q:'Main inputs to the autopilot computer: attitude reference (IRS/AHRS), ADC (altitude, speed, vertical speed), mode control panel, nav receivers (ILS/VOR), FMS. The FMA is an OUTPUT (display), not an input.',
   a:'Elements: sensors, comparators, computers, amplifiers, servo-actuators (+ mode panel and FMA). A 3-axis autopilot has elevator, aileron and rudder channels.',
   show:s=>s.blocks()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="lp-f" viewBox="0 0 360 250" role="img" aria-label="Autopilot control loop"></svg></div>
  <div class="kv" id="lp-k"></div><p class="say" id="lp-say"></p><div class="ctls" id="lp-c"></div>`;
  const f=root.querySelector('#lp-f'),k=root.querySelector('#lp-k'),say=root.querySelector('#lp-say');
  let V=250,mode='pitch',th=2,tgt=2,alt=10000,altT=10000,el=0,msg='',hl='';
  function step(dt){
   if(mode==='alt'){tgt=2+Math.max(-5,Math.min(5,(altT-alt)*0.02))}
   const err=tgt-th, sch=(250/V)**2;
   const elc=Math.max(-12,Math.min(12,err*2.2*sch));
   el+=(elc-el)*Math.min(1,dt*6);
   th+=el*(V/250)**2*0.55*dt;
   alt+=(th-2)*V*0.4*dt;
  }
  function draw(dt){step(dt);
   let s='';
   const B=(x,y,w,t,key)=>`<rect x="${x}" y="${y}" width="${w}" height="26" rx="6" style="fill:var(--bg);stroke:${hl===key?'var(--hot)':'var(--line)'};stroke-width:${hl===key?2.5:1.5}"/><text class="lbl" x="${x+w/2}" y="${y+17}" text-anchor="middle">${t}</text>`;
   // outer loop
   const oc=mode==='alt'?'var(--cold)':'var(--line)';
   s+=`<text class="lbl2" x="6" y="14" style="fill:${mode==='alt'?'var(--cold)':'var(--mute)'}">OUTER LOOP (guidance): altitude \u2192 pitch target</text>`;
   s+=B(6,22,74,'ALT target','tg')+B(96,22,70,'compare','cmp')+B(182,22,80,'pitch target','pt');
   s+=`<path d="M80 35H96M166 35H182" style="stroke:${oc};stroke-width:2;fill:none"/><path d="M222 48V70" style="stroke:${oc};stroke-width:2;fill:none"/>`;
   s+=`<path d="M131 48V54H340V230H300" style="stroke:${oc};stroke-width:1.5;fill:none;stroke-dasharray:4 4"/><text class="lbl2" x="270" y="62" style="fill:${oc}">ADC altitude</text>`;
   // inner loop
   s+=`<text class="lbl2" x="6" y="88" style="fill:var(--hot)">INNER LOOP (stabilisation): pitch attitude</text>`;
   s+=B(6,96,62,'sensor','sen')+B(76,96,62,'compare','cmp2')+B(146,96,62,'computer','cpu')+B(216,96,54,'amplif.','amp')+B(278,96,76,'servo','srv');
   s+=`<path d="M68 109H76M138 109H146M208 109H216M270 109H278" style="stroke:var(--hot);stroke-width:2;fill:none"/><path d="M222 70V96" style="stroke:${mode==='alt'?'var(--cold)':'var(--line)'};stroke-width:2;fill:none"/>`;
   s+=`<text class="lbl2" x="150" y="138">control law: deflection = K(speed) \u00d7 error</text>`;
   // aircraft side view
   const ax=170,ay=196;
   s+=`<line x1="6" y1="${ay}" x2="354" y2="${ay}" style="stroke:var(--line);stroke-dasharray:3 5"/>`;
   s+=`<g transform="rotate(${(-th*3).toFixed(2)} ${ax} ${ay})"><path d="M${ax-70} ${ay}Q${ax-70} ${ay-9} ${ax-50} ${ay-9}H${ax+50}Q${ax+68} ${ay-6} ${ax+72} ${ay}Q${ax+68} ${ay+6} ${ax+50} ${ay+7}H${ax-50}Q${ax-70} ${ay+7} ${ax-70} ${ay}Z" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5"/><path d="M${ax-66} ${ay-6}L${ax-76} ${ay-28}H${ax-62}L${ax-48} ${ay-8}Z" style="fill:var(--ink)"/>
   <g transform="rotate(${(el*3).toFixed(1)} ${ax-68} ${ay})"><path d="M${ax-68} ${ay}h-22" style="stroke:var(--hot);stroke-width:4;stroke-linecap:round"/></g><circle cx="${ax}" cy="${ay}" r="3" style="fill:var(--good)"/></g>`;
   s+=`<text class="lbl2" x="${ax+6}" y="${ay+26}">CG</text><text class="lbl2" x="6" y="244">elevator \u25b6 orange</text>`;
   s+=`<path d="M300 230H${ax+40}" style="fill:none"/>`;
   s+=`<path d="M40 190V122" style="stroke:var(--hot);stroke-width:1.5;fill:none;stroke-dasharray:4 4"/><text class="lbl2" x="44" y="160">feedback</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Pitch / target</small><b>${th.toFixed(1)}<i>/${tgt.toFixed(1)}\u00b0</i></b></div><div><small>Elevator</small><b>${el.toFixed(1)}<i>\u00b0</i></b></div><div><small>Altitude</small><b>${U.fmtN(alt)}<i>ft</i></b></div>`;
   say.innerHTML=msg||(mode==='alt'?'ALT HOLD: the <b>outer loop</b> compares altitude with the target and gives the <b>inner loop</b> a pitch target.':'PITCH HOLD: only the <b>inner loop</b> works \u2014 it holds an attitude, the altitude may drift.')}
  const c=root.querySelector('#lp-c');
  const sM=U.seg(c,{label:'Engaged mode',opts:[['pitch','PITCH hold (inner)'],['alt','ALT hold (outer)']],val:'pitch',on:v=>{mode=v;altT=Math.round(alt/100)*100;if(v==='pitch')tgt=th}});
  const sV=U.slider(c,{label:'Airspeed',min:150,max:350,step:10,val:V,fmt:v=>v+' kt',on:v=>{V=v}});
  const gst=document.createElement('button');gst.className='btn';gst.type='button';gst.textContent='Gust: nose up 4\u00b0';c.appendChild(gst);
  gst.addEventListener('click',()=>{th+=4});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hl=''};
  const base=()=>{clr();th=2;tgt=2;el=0;alt=10000;altT=10000;sM.set('pitch');sV.set(250)};
  return{
   outer(){base();th=2;msg='PITCH hold: a gust leaves a new path \u2014 the inner loop restores attitude, not altitude.';L(()=>{th+=4},400);L(()=>{sM.set('alt');altT=10000;msg='ALT hold engaged: the <b>outer loop</b> (guidance) now brings the CG back to 10 000 ft.'},3500)},
   gust(){base();hl='cmp2';L(()=>{th+=4;msg='Gust: the sensor feeds the new pitch back, the comparator sees an error, the servo moves the elevator until the error is zero.'},300)},
   speed(){base();sV.set(160);L(()=>{th+=4;msg='Slow (160 kt): a big elevator deflection is needed.'},300);L(()=>{base();sV.set(340);hl='cpu';L(()=>{th+=4;msg='Fast (340 kt): same correction with a much SMALLER deflection \u2014 the control law reduces the gain with speed.'},300)},3600)},
   blocks(){base();const seq=['sen','cmp2','cpu','amp','srv'];seq.forEach((x,i)=>L(()=>{hl=x;msg=['Sensors: attitude (IRS/AHRS), ADC, radio nav.','Comparator: target \u2212 measured = error.','Computer: control law turns the error into a deflection command.','Amplifier: boosts the small signal.','Servo-actuator: moves the surface; the result is fed back.'][i]},300+i*1300))}
  };
 }
});
}
