/* 022-04-05 \u00b7 Remote-reading (gyromagnetic / slaved) compass: flux valve -> selsyn/error detector (compares with the
   gyro position) -> amplifier -> torque (precession) motor that precesses the gyro in azimuth -> heading card and
   other users (RMI, ND, autopilot). Gyro: horizontal spin axis kept horizontal by erection, servo-controlled in
   azimuth. Slaving is slow (a few deg/min) so the swinging flux-valve signal in turns is averaged out. Annunciator
   (dot/cross) shows the slaving loop working and is used to synchronise. FREE = gyro only (DG). Indicative values. */
{
const U=ATPL.U;
const n3=v=>String(Math.round(((v%360)+360)%360)).padStart(3,'0');
const df=(a,b)=>((a-b+540)%360)-180;
ATPL.add({id:'g-rrc',subj:'022',sub:'022-04-05',n:5,
 title:'Remote-reading (gyromagnetic) compass',
 short:'Flux valve \u2192 error detector (selsyn) \u2192 amplifier \u2192 torque motor precesses the gyro; slaved vs free; annunciator dot/cross; far smaller turning errors than the DRC',
 weight:'~14%',
 expl:'The <b>remote-reading compass</b> joins a <b>flux valve</b> (magnetic sensor in the wingtip) to a <b>directional gyro</b>. A <b>selsyn / error detector</b> compares the flux-valve heading with where the gyro points. Any difference is <b>amplified</b> and fed to a <b>torque motor</b>, which slowly <b>precesses</b> the gyro in azimuth until they agree. So you get the gyro\u2019s steadiness with the compass\u2019s north reference. The heading can be sent electrically to other instruments. In <b>FREE</b> mode the link is cut and it is just a DG.',
 traps:[
  {q:'Signal chain: flux valve (senses H) \u2192 error detector / selsyn (compares with the gyro) \u2192 amplifier \u2192 torque (precession) motor \u2192 gyro \u2192 heading display. The gyro axis is horizontal, kept horizontal by an erection mechanism and servo-controlled in azimuth.',
   a:'The flux valve feeds the error detector, not the display or the DRC. The selsyn compares flux-valve and gyro heading and the system shows corrected magnetic heading.',
   show:s=>s.chain()},
  {q:'FREE mode: the gyro is no longer slaved and the system works as a plain DG \u2014 the heading comes from the gyro unit and it drifts. SLAVED mode: the flux valve keeps correcting the gyro.',
   a:'FREE is used near the magnetic poles or with a faulty flux valve.',
   show:s=>s.free()},
  {q:'The annunciator (dot/cross or +/\u2022) shows whether the slaving loop is working and is used to synchronise the gyro with the flux valve (with the SYNC knob). When synchronised it flickers gently between the two symbols.',
   a:'It is not for setting variation or compensating deviation.',
   show:s=>s.sync()},
  {q:'Compared with a direct-reading compass: much smaller turning and acceleration errors (the slow slaving averages out the swinging flux-valve signal), less affected by local magnetic disturbance (flux valve in the wingtip), output usable by other systems \u2014 but more complex.',
   a:'It SENSES the magnetic meridian rather than SEEKING it like a free magnet. <span class="no">Trap:</span> \u201clarger turning error\u201d, \u201cno turning error at all\u201d, \u201cmagnifies the Earth\u2019s field\u201d.',
   show:s=>s.turn()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="rc-f" viewBox="0 0 360 215" role="img" aria-label="Remote reading compass"></svg></div>
  <div class="kv" id="rc-k"></div><p class="say" id="rc-say"></p><div class="ctls" id="rc-c"></div>`;
  const f=root.querySelector('#rc-f'),k=root.querySelector('#rc-k'),say=root.querySelector('#rc-say');
  let hdg=60,gyro=60,mode='slave',man='level',turnDir=1,ph=0,sync=0,drc=60,msg='';
  function draw(dt){ph+=dt;
   if(man==='turn')hdg=(hdg+3*turnDir*dt*3+360)%360;
   const swing=man==='turn'?18*Math.sin(ph*1.3):man==='accel'?12:0;
   const flux=(hdg+swing+360)%360;
   drc+=(df(hdg+swing*1.6,drc))*Math.min(1,dt*2);
   gyro=(gyro+(man==='turn'?3*turnDir*dt*3:0)+(mode==='free'?dt*0.4:0)+360)%360;
   const e=df(flux,gyro);
   if(mode==='slave'){const rate=sync>0?40:man==='turn'?0.15:1.2;gyro=(gyro+Math.max(-rate*dt,Math.min(rate*dt,e*dt*0.5*(sync>0?20:1)))+360)%360}
   if(sync>0)sync-=dt;
   let s='';
   const box=(x,y,w,t,on,col)=>`<rect x="${x}" y="${y}" width="${w}" height="34" rx="7" style="fill:var(--bg);stroke:${on?col||'var(--good)':'var(--line)'};stroke-width:${on?2.5:1.5}"/><text class="lbl" x="${x+w/2}" y="${y+21}" text-anchor="middle">${t}</text>`;
   const ar=(x1,y1,x2,y2,on)=>`<path d="M${x1} ${y1} L${x2} ${y2}" style="stroke:${on?'var(--good)':'var(--line)'};stroke-width:3;${on?'stroke-dasharray:6 4;stroke-dashoffset:'+(-ph*20).toFixed(1):''}"/>`;
   const sl=mode==='slave';
   s+=box(8,14,96,'Flux valve',sl,'var(--good)')+box(130,14,108,'Error detector',sl)+box(262,14,90,'Amplifier',sl&&Math.abs(e)>.5);
   s+=ar(104,31,130,31,sl)+ar(238,31,262,31,sl)+ar(307,48,307,76,sl&&Math.abs(e)>.5);
   s+=box(258,76,98,'Torque motor',sl&&Math.abs(e)>.5,'var(--hot)')+box(130,76,108,'Gyro (DG)',true,'var(--ip)')+ar(258,93,238,93,sl&&Math.abs(e)>.5)+ar(184,76,184,48,sl);
   s+=`<text class="lbl2" x="138" y="70">gyro position \u2191</text>`;
   s+=box(130,138,108,'Heading card',true,'var(--ip)')+ar(184,110,184,138,true)+`<text class="lbl2" x="244" y="158">\u2192 RMI, ND, autopilot</text>`;
   // annunciator
   const ann=!sl?'off':Math.abs(e)>4?(e>0?'dot':'cross'):(Math.sin(ph*6)>0?'dot':'cross');
   s+=`<circle cx="40" cy="${155}" r="18" style="fill:#0a0e13"/>`+(ann==='dot'?`<circle cx="40" cy="155" r="5" style="fill:#e9eef3"/>`:ann==='cross'?`<path d="M32 155 h16 M40 147 v16" style="stroke:#e9eef3;stroke-width:3"/>`:'')+`<text class="lbl2" x="8" y="190">annunciator</text>`;
   s+=`<text class="lbl" x="8" y="208" style="fill:${sl?'var(--good)':'var(--hot)'}">${sl?'SLAVED':'FREE (DG mode)'}</text><text class="lbl2" x="130" y="200">flux valve ${n3(flux)} \u00b7 gyro ${n3(gyro)}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Real heading</small><b>${n3(hdg)}<i>\u00b0</i></b></div><div><small>RRC shows</small><b>${n3(gyro)}<i>\u00b0</i></b></div><div><small>Wet compass</small><b>${n3(drc)}<i>\u00b0</i></b></div>`;
   const er=Math.abs(df(gyro,hdg));
   say.innerHTML=msg||(!sl?`FREE: the heading comes from the gyro alone; it drifts (now ${er.toFixed(0)}\u00b0 off).`:man==='turn'?`Turning: the flux valve swings (\u00b1${Math.abs(Math.round(swing))}\u00b0) but the slow slaving averages it out \u2014 the RRC stays within ${er.toFixed(0)}\u00b0, the wet compass is ${Math.abs(df(drc,hdg)).toFixed(0)}\u00b0 off.`:er>3?`Out of sync by ${er.toFixed(0)}\u00b0: the annunciator shows ${ann}; slaving corrects slowly. Press SYNC for a fast alignment.`:'Synchronised: the annunciator flickers between dot and cross \u2014 the slaving loop is working.')}
  const c=root.querySelector('#rc-c');
  const sM=U.seg(c,{label:'Mode',opts:[['slave','Slaved'],['free','Free']],val:'slave',on:v=>{mode=v}});
  const sMa=U.seg(c,{label:'Manoeuvre',opts:[['level','Straight & level'],['turn','Turning'],['accel','Accelerating']],val:'level',on:v=>{man=v}});
  const sH=U.slider(c,{label:'Heading (straight flight)',min:0,max:359,val:hdg,fmt:v=>n3(v)+'\u00b0',on:v=>{hdg=v;drc=v}});
  const b1=document.createElement('button');b1.className='btn';b1.type='button';b1.textContent='Put gyro 30\u00b0 out of sync';b1.onclick=()=>{gyro=(gyro+30)%360};c.appendChild(b1);
  const b2=document.createElement('button');b2.className='btn';b2.type='button';b2.textContent='SYNC knob';b2.onclick=()=>{sync=2};c.appendChild(b2);
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sM.set('slave');sMa.set('level');sH.set(60);gyro=60;drc=60;sync=0};
  return{
   chain(){base();L(()=>{gyro=(gyro+20)%360;msg='Gyro 20\u00b0 off: the error detector sees the difference, the amplifier drives the torque motor, the gyro precesses back.'},300);L(()=>{msg=''},6000)},
   free(){base();L(()=>sM.set('free'),300);L(()=>{sM.set('slave');msg='Back to SLAVED: the flux valve pulls the gyro back to magnetic heading.'},6000);L(()=>{msg=''},9000)},
   sync(){base();L(()=>{gyro=(gyro+30)%360},300);L(()=>{sync=2},3500)},
   turn(){base();L(()=>sMa.set('turn'),300);L(()=>sMa.set('level'),9000)}
  };
 }
});
}
