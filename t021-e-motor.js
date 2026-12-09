/* 021-09-05 \u00b7 Electric motors: DC series and shunt motors with back EMF. I = (V - Eb)/R, Eb = k\u00b7phi\u00b7w, T = k\u00b7phi\u00b7I.
   Load up -> speed down -> Eb down -> I up -> T up, power drawn up. Seizure: Eb = 0, applied EMF = net EMF, max current
   (series: field current rises too, torque rises). Runaway (series, load lost): speed up, Eb -> applied, I and field
   current down, torque down. Reversal: swap field OR armature, not the supply. Synchronous AC motor: speed set by
   supply frequency. Indicative 28 V model. */
{
const U=ATPL.U;
ATPL.add({id:'e-motor',subj:'021',sub:'021-09-05',n:1,
 title:'Electric motors: back EMF, load, seizure, runaway',
 short:'More load \u2192 slower \u2192 less back EMF \u2192 more current and torque; seized rotor = maximum current; series motor without load runs away; reverse field OR armature; synchronous speed = frequency',
 weight:'~100%',
 expl:'A DC motor is a generator in reverse: current through the rotating <b>armature</b>, sitting in the magnetic field of the <b>field coils</b>, makes a <b>torque</b> proportional to <b>current \u00d7 field strength</b>. As it spins it also generates its own opposing voltage, the <b>back EMF</b>, which grows with speed. The current is whatever the <b>difference</b> (applied \u2212 back EMF) can push through the small winding resistance. So a heavier load slows it, the back EMF drops, <b>more current flows and torque rises</b> to meet the load. In a <b>series</b> motor the field coil carries the same current as the armature; in a <b>shunt</b> motor the field sits across the supply and stays constant. An AC <b>synchronous</b> motor turns at a speed fixed by the <b>supply frequency</b>.',
 traps:[
  {q:'Increasing the load slows the motor: back EMF falls, armature current rises, torque rises, and the power drawn from the supply rises.',
   a:'<span class="no">Trap:</span> \u201ccurrent decreases\u201d or \u201ctorque decreases\u201d. Increase the load and watch I and T go up together.',
   show:s=>s.load()},
  {q:'Rotor seized: no rotation, so no back EMF. The applied EMF equals the net EMF, the current is limited only by the winding resistance: maximum current. In a series motor the field current rises too, so the torque rises (and the windings overheat).',
   a:'<span class="no">Trap:</span> \u201ccurrent decreases because the motor stops\u201d.',
   show:s=>s.seize()},
  {q:'Runaway: a series motor that loses its load speeds up; back EMF approaches the applied EMF, armature current falls, and since the same current flows in the field coil, the field weakens and the torque decreases. The speed can become destructive.',
   a:'Remove the load on the series motor, then try the same on the shunt motor (it settles at a fixed speed).',
   show:s=>s.runaway()},
  {q:'Torque is proportional to armature current and to field strength. Power = torque \u00d7 angular speed, so torque = power / speed = U\u00b7I / \u03c9.',
   a:'<span class="no">Trap:</span> \u201cinversely proportional to field strength\u201d, \u201cT = U \u00d7 I\u201d.',
   show:s=>s.load()},
  {q:'To reverse a DC motor, reverse the polarity of either the field or the armature. Reversing the supply polarity reverses both, so the direction stays the same.',
   a:'Try it: supply reversed \u2192 same direction; field reversed \u2192 opposite direction.',
   show:s=>s.rev()},
  {q:'The speed of a synchronous AC motor is fixed by the supply frequency (rpm = 120 f / poles). Aircraft motors run on 28 V DC or 115 V AC 400 Hz.',
   a:'<span class="no">Trap:</span> \u201cset by voltage or current\u201d, \u201cDC 115 Hz\u201d. Change the frequency: the speed follows; change the load: it does not (until it pulls out of step).',
   show:s=>s.sync()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="mo-f" viewBox="0 0 360 200" role="img" aria-label="Electric motor"></svg></div>
  <div class="kv" id="mo-k"></div><div class="kv" id="mo-k2"></div><p class="say" id="mo-say"></p><div class="ctls" id="mo-c"></div>`;
  const f=root.querySelector('#mo-f'),k=root.querySelector('#mo-k'),k2=root.querySelector('#mo-k2'),say=root.querySelector('#mo-say');
  const V=28,R=.25,ke=28/3000,kt=ke*60/(2*Math.PI),J=.004;
  let typ='series',load=.4,w=600,seized=false,sup=1,fld=1,fr=400,ang=0,I=0,If=0,T=0,Eb=0,pull=false,msg='';
  function step(dt){
   if(typ==='sync'){pull=load>.9;const ws=pull?0:2*Math.PI*120*fr/4/60;w+=(ws-w)*Math.min(1,dt*3);I=pull?30:4+20*load;T=load*1.5;Eb=0;If=0;ang+=w*dt*.004;return}
   // supply reversal reverses armature AND field (series and shunt alike): direction depends on the field switch only
   for(let i=0;i<20;i++){const h=dt/20;
    // series: field flux depends on the same current, so solve I = (V - ke*phi(I)*w)/R (bisection: stable at high speed)
    const PH=x=>typ==='series'?1.6*x/(x+40)+.03:1;let phi;
    if(typ==='series'){let lo=0,hi=V/R;for(let k=0;k<30;k++){const m=(lo+hi)/2;if(m*R+ke*PH(m)*w>V)hi=m;else lo=m}I=lo;phi=PH(I)}else{phi=1;I=Math.max(0,(V-ke*w)/R)}
    Eb=ke*phi*w;if(typ==='series')If=I;else If=1;
    T=kt*phi*I;
    const Tl=load*4+.00004*w;
    if(seized){w=0}else{w=Math.max(0,w+(T-Tl)/J*h*9.55)}
    if(w>9000)w=9000}
   ang+=w*dt*.004*fld}
  function draw(dt){step(dt);let s='';const rpm=typ==='sync'?w*60/(2*Math.PI):w;
   const cx=180,cy=95;
   s+=`<rect x="${cx-95}" y="${cy-55}" width="40" height="110" rx="6" style="fill:${If>.5||typ==='sync'?'var(--bad)':'var(--card)'};opacity:${typ==='sync'?.9:Math.min(1,.3+If/60)}"/><rect x="${cx+55}" y="${cy-55}" width="40" height="110" rx="6" style="fill:${If>.5||typ==='sync'?'var(--cold)':'var(--card)'};opacity:${typ==='sync'?.9:Math.min(1,.3+If/60)}"/>`;
   s+=`<text class="lbl" x="${cx-75}" y="${cy+4}" text-anchor="middle" style="fill:#fff">${sup*fld>0?'N':'S'}</text><text class="lbl" x="${cx+75}" y="${cy+4}" text-anchor="middle" style="fill:#fff">${sup*fld>0?'S':'N'}</text>`;
   s+=`<circle cx="${cx}" cy="${cy}" r="48" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/>`;
   for(let i=0;i<6;i++){const a=ang+i*Math.PI/3;s+=`<path d="M${cx} ${cy} L${cx+44*Math.cos(a)} ${cy+44*Math.sin(a)}" style="stroke:var(--hot);stroke-width:${3+Math.min(6,I/40)}"/>`}
   s+=`<circle cx="${cx}" cy="${cy}" r="8" style="fill:var(--ink)"/>`;
   if(seized)s+=`<text class="lbl" x="${cx}" y="${cy+70}" text-anchor="middle" style="fill:var(--bad)">ROTOR SEIZED</text>`;
   const lab=typ==='series'?'series: field coil in line with armature':typ==='shunt'?'shunt: field coil across the supply':'AC synchronous, 4 poles';
   s+=`<text class="lbl2" x="${cx}" y="20" text-anchor="middle">${lab}</text>`;
   s+=`<text class="lbl" x="${cx}" y="192" text-anchor="middle">${w<1?'stopped':((typ==='sync'?1:fld)>0?'\u21bb clockwise':'\u21ba anticlockwise')}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Speed</small><b class="${rpm>8000&&typ!=='sync'?'dn':''}">${U.fmtN(rpm)}<i>rpm</i></b></div><div><small>Back EMF</small><b>${typ==='sync'?'\u2014':Eb.toFixed(1)+'<i>V</i>'}</b></div><div><small>Armature I</small><b class="${I>80?'dn':''}">${Math.round(I)}<i>A</i></b></div>`;
   k2.innerHTML=`<div><small>Field current</small><b>${typ==='sync'?'\u2014':If.toFixed(1)+'<i>A</i>'}</b></div><div><small>Torque</small><b>${T.toFixed(2)}<i>Nm</i></b></div><div><small>Power in</small><b>${typ==='sync'?'\u2014':Math.round(V*I)+'<i>W</i>'}</b></div>`;
   let m=msg;if(!m){if(typ==='sync')m=pull?'<span class="no">Overloaded</span>: the motor pulled out of step and stalled.':`Synchronous speed = 120 \u00d7 ${fr} / 4 = <b>${U.fmtN(120*fr/4)} rpm</b>, set by the frequency, whatever the load.`;
    else if(seized)m=`Seized: back EMF <b>0</b>, the full ${V} V drives current through ${R} \u03a9: <b>${Math.round(I)} A</b>${typ==='series'?', and the same current in the field coil: torque goes <b>up</b>':''}. Windings overheat.`;
    else if(typ==='series'&&rpm>6000)m='<span class="no">Runaway</span>: back EMF close to the applied 28 V, armature (and field) current very small, torque small, speed still climbing.';
    else m=`Back EMF ${Eb.toFixed(1)} V, so only ${(V-Eb).toFixed(1)} V is left to push current: <b>${Math.round(I)} A</b>, torque ${T.toFixed(2)} Nm.`}
   say.innerHTML=m}
  const c=root.querySelector('#mo-c');
  const sT=U.seg(c,{label:'Motor',opts:[['series','DC series'],['shunt','DC shunt'],['sync','AC synchronous']],val:typ,on:v=>{typ=v;seized=false;sS.set('0',false);w=typ==='sync'?0:500;cf()}});
  const sL=U.slider(c,{label:'Mechanical load',min:0,max:100,step:5,val:40,fmt:v=>v+' %',on:v=>{load=v/100}});
  const sS=U.seg(c,{label:'Rotor',opts:[['0','Free'],['1','Seized']],val:'0',on:v=>{seized=v==='1';if(!seized&&w<1)w=50}});
  const sP=U.seg(c,{label:'Reverse',opts:[['n','Nothing'],['sup','Supply polarity'],['fld','Field only']],val:'n',on:v=>{sup=v==='sup'?-1:1;fld=v==='fld'?-1:1}});
  const fh=document.createElement('div');c.appendChild(fh);
  const sF=U.slider(fh,{label:'Supply frequency (synchronous only)',min:360,max:440,step:10,val:400,fmt:v=>v+' Hz',on:v=>{fr=v}});
  function cf(){fh.style.display=typ==='sync'?'':'none';sP.el.style.display=typ==='sync'?'none':''}
  cf();
  U.loop(dt=>draw(dt));
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=t=>{clr();sT.set(t);sS.set('0');sP.set('n');sL.set(40)};
  return{
   load(){base('shunt');sL.set(10);L(()=>sL.to(90,3000),800)},
   seize(){base('series');L(()=>sS.set('1'),1500);L(()=>sS.set('0'),6500)},
   runaway(){base('series');L(()=>sL.to(0,1500),800);L(()=>{sT.set('shunt');sL.set(40);L(()=>sL.to(0,1500),800)},7000)},
   rev(){base('shunt');L(()=>{sP.set('sup');msg='Supply reversed: armature AND field current both reverse \u2192 <b>same direction</b>.';},2000);L(()=>{sP.set('fld');msg='Field only reversed \u2192 the motor turns the <b>other way</b>.'},5500);L(()=>{msg=''},9000)},
   sync(){base('sync');L(()=>sF.to(360,1500),800);L(()=>sF.to(440,1500),3000);L(()=>sL.to(80,1200),5000)}
  };
 }
});
}
