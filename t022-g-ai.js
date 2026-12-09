/* 022-04-03 \u00b7 Attitude indicator (artificial horizon): free gyro with 2 degrees of freedom, vertical spin axis,
   erection system aligns it with the (apparent) vertical: air-driven = pendulous vanes over 4 exhaust ports;
   electric = torque motors + gravity (mercury) switches. Aircraft symbol fixed to the case; horizon bar/background
   gyro-stabilised. Air-driven acceleration error: false nose-up + right bank (deceleration: nose-down + left bank).
   Air-driven: no electrical power needed (air drawn through by an engine-driven vacuum pump). Indicative values. */
{
const U=ATPL.U;const D=Math.PI/180;
ATPL.add({id:'g-ai',subj:'022',sub:'022-04-03',n:3,
 title:'Attitude indicator and its acceleration errors',
 short:'Two degrees of freedom, vertical spin axis, erection by pendulous vanes or torque motors; accelerate = false nose-up and right bank; air-driven needs no electricity',
 weight:'~24%',
 expl:'The <b>attitude indicator (artificial horizon)</b> holds a gyro whose spin axis is <b>vertical</b>, in two gimbals: <b>two degrees of freedom</b>, so it can show <b>pitch and roll</b>. The little aircraft symbol is fixed to the case; the horizon behind it is held steady by the gyro, so you see the aircraft move against it. Because a gyro wanders, an <b>erection system</b> keeps nudging the spin axis back to the vertical: in an air-driven instrument, four <b>pendulous vanes</b> hang over air exits; in an electric one, <b>gravity switches and torque motors</b>. The erection system cannot tell gravity from acceleration, so speed changes create <b>false pitch and bank</b>.',
 traps:[
  {q:'Gyro: 2 degrees of freedom, spin axis VERTICAL, erection system keeps it aligned with the local vertical. It shows pitch and roll (not yaw, not rate).',
   a:'Pitch lines are usually every 5\u00b0 with long lines every 10\u00b0. The horizon/background is gyro-stabilised; the aircraft symbol is fixed to the case.',
   show:s=>s.basic()},
  {q:'Air-driven horizon, ACCELERATION (take-off roll, adding power in level flight): false NOSE-UP plus a small RIGHT bank. DECELERATION (landing roll): false NOSE-DOWN plus LEFT bank.',
   a:'Cause: the pendulous vanes (erection system) swing with the acceleration and tilt the spin axis toward the apparent vertical. <span class="no">Trap:</span> \u201cno acceleration error\u201d or \u201cthe aircraft symbol is only right in level flight\u201d.',
   show:s=>s.accel()},
  {q:'An air-driven (vacuum) horizon needs NO electrical power: air is drawn through it by an engine-driven vacuum pump and spins the rotor. An electric horizon fails with its power supply (OFF flag) and its rotor runs down.',
   a:'The standby horizon has its own gyro and its own power (often a battery), independent of the main attitude sources.',
   show:s=>s.power()},
  {q:'A mechanical ADI (attitude director indicator) = attitude indicator + flight director command bars (+ glideslope/localiser deviation). A red flag means the instrument has lost power or its data is invalid: do not use it.',
   a:'The ADI does not show airspeed or altitude.',
   show:s=>s.adi()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ai-f" viewBox="0 0 360 215" role="img" aria-label="Attitude indicator"></svg></div>
  <div class="kv" id="ai-k"></div><p class="say" id="ai-say"></p><div class="ctls" id="ai-c"></div>`;
  const f=root.querySelector('#ai-f'),k=root.querySelector('#ai-k'),say=root.querySelector('#ai-say');
  let pitch=0,bank=0,acc=0,drive='air',power=true,vac=true,fd=false,eP=0,eB=0,spin=1,msg='',ph=0;
  function draw(dt){ph+=dt;
   const driven=drive==='air'?vac:power;
   spin+=((driven?1:0)-spin)*dt*(driven?1:0.15);
   if(spin>0.5){ // erection: errors build with acceleration, decay when steady
    if(acc!==0){eP+=acc*dt*1.6;if(drive==='air')eB+=acc*dt*1.2}
    else{eP-=eP*dt*.25;eB-=eB*dt*.25}
    eP=Math.max(-8,Math.min(8,eP));eB=Math.max(-8,Math.min(8,eB))}
   else{eP+=dt*3;eB+=dt*4}
   const iP=pitch+eP,iB=bank+eB;
   const flag=drive==='elec'&&!power;
   let s='';const cx=100,cy=108,R=86;
   s+=`<defs><clipPath id="ai-cl"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>`;
   s+=`<g clip-path="url(#ai-cl)"><g transform="rotate(${(-iB).toFixed(1)} ${cx} ${cy}) translate(0 ${(iP*3).toFixed(1)})"><rect x="${cx-200}" y="${cy-300}" width="400" height="300" style="fill:#2f7fc4"/><rect x="${cx-200}" y="${cy}" width="400" height="300" style="fill:#8a5a2b"/><path d="M${cx-200} ${cy} H${cx+200}" style="stroke:#fff;stroke-width:2"/>`;
   for(let p=-20;p<=20;p+=5){if(!p)continue;const y=cy-p*3,w=p%10?12:26;s+=`<path d="M${cx-w} ${y} H${cx+w}" style="stroke:#fff;stroke-width:1.6"/>`;if(!(p%10))s+=`<text x="${cx+w+3}" y="${y+4}" style="font:600 9px Barlow;fill:#fff">${Math.abs(p)}</text>`}
   s+=`</g></g>`;
   // bank scale
   s+=`<circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:#0a0e13;stroke-width:6"/>`;
   [-60,-45,-30,-20,-10,0,10,20,30,45,60].forEach(a=>{const r1=R-2,r2=R-(a%30?8:14),aa=(a-90)*D;s+=`<path d="M${(cx+r1*Math.cos(aa)).toFixed(1)} ${(cy+r1*Math.sin(aa)).toFixed(1)} L${(cx+r2*Math.cos(aa)).toFixed(1)} ${(cy+r2*Math.sin(aa)).toFixed(1)}" style="stroke:#fff;stroke-width:2"/>`});
   s+=`<g transform="rotate(${(-iB).toFixed(1)} ${cx} ${cy})"><path d="M${cx} ${cy-R+16} l-6 10 h12z" style="fill:#ffd23f"/></g>`;
   s+=`<path d="M${cx-52} ${cy} H${cx-16} l8 8 l8 -8 H${cx+52}" style="fill:none;stroke:#ffd23f;stroke-width:5"/><circle cx="${cx}" cy="${cy}" r="3" style="fill:#ffd23f"/>`;
   if(fd)s+=`<path d="M${cx-40} ${cy-12} H${cx+40} M${cx+10} ${cy-46} V${cy+40}" style="stroke:#ff4fd8;stroke-width:3"/><text x="${cx-R+6}" y="${cy+R-8}" style="font:600 10px Barlow;fill:#ff4fd8">FD</text>`;
   if(flag||spin<0.5)s+=`<rect x="${cx+34}" y="${cy+30}" width="40" height="20" style="fill:#d1242f"/><text x="${cx+40}" y="${cy+45}" style="font:700 12px Barlow;fill:#fff">${flag?'OFF':'GYRO'}</text>`;
   // cutaway
   const gx=280,gy=105;
   s+=`<text class="lbl2" x="200" y="16">inside (${drive==='air'?'air-driven':'electric'})</text><rect x="${gx-44}" y="${gy-60}" width="88" height="130" rx="10" style="fill:var(--bg);stroke:var(--line)"/>`;
   const tl=(eP+(acc?acc*2:0))*1.5;
   s+=`<g transform="rotate(${tl.toFixed(1)} ${gx} ${gy})"><path d="M${gx} ${gy-50} V${gy+40}" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:4 3"/><rect x="${gx-26}" y="${gy-14}" width="52" height="28" rx="6" style="fill:var(--ip);opacity:${(.3+.6*spin).toFixed(2)}"/>`;
   if(drive==='air'){const sw=acc*10;s+=`<path d="M${gx-18} ${gy+18} l${sw.toFixed(1)} 26 M${gx+18} ${gy+18} l${sw.toFixed(1)} 26" style="stroke:var(--hot);stroke-width:4"/>`;
    if(vac)for(let i=0;i<3;i++){const y=gy-50+((ph*40+i*30)%90);s+=`<circle cx="${gx+34}" cy="${y.toFixed(1)}" r="2.5" style="fill:var(--cold)"/>`}}
   else s+=`<circle cx="${gx}" cy="${gy+30}" r="6" style="fill:${power?'var(--good)':'var(--mute)'}"/>`;
   s+=`</g><text class="lbl2" x="${gx-44}" y="${gy+84}">${drive==='air'?'pendulous vanes':'gravity switches'}</text><text class="lbl2" x="${gx-44}" y="${gy+98}">${drive==='air'?'spin axis vertical':'+ torque motors'}</text>`;
   s+=`<text class="lbl" x="8" y="14" style="fill:${acc>0?'var(--hot)':acc<0?'var(--cold)':'var(--mute)'}">${acc>0?'ACCELERATING':acc<0?'DECELERATING':'steady speed'}</text>`;
   f.innerHTML=s;
   const fm=v=>(v>=0?'+':'')+v.toFixed(1);
   k.innerHTML=`<div><small>Real pitch/bank</small><b>${fm(pitch)}/${Math.round(bank)}</b></div><div><small>Shown pitch</small><b>${fm(iP)}<i>\u00b0</i></b></div><div><small>Shown bank</small><b>${fm(iB)}<i>\u00b0</i></b></div>`;
   say.innerHTML=msg||(flag?'Electric horizon without power: OFF flag, rotor runs down \u2014 do not use it.':spin<0.5?'No suction: the air-driven rotor slows and the horizon becomes unreliable.':acc>0?`Accelerating: the erection system is fooled \u2014 false nose-up${drive==='air'?' and right bank':''}.`:acc<0?`Decelerating: false nose-down${drive==='air'?' and left bank':''}.`:Math.abs(eP)>.3?'Steady speed again: the erection system slowly brings the gyro back to the true vertical.':'Gyro erect: the indication matches the real attitude.')}
  const c=root.querySelector('#ai-c');
  const sP=U.slider(c,{label:'Real pitch',min:-15,max:15,val:0,fmt:v=>(v>0?'+':'')+v+'\u00b0',on:v=>{pitch=v}});
  const sB=U.slider(c,{label:'Real bank',min:-45,max:45,val:0,fmt:v=>Math.abs(v)+'\u00b0 '+(v<0?'L':v>0?'R':''),on:v=>{bank=v}});
  const sA=U.seg(c,{label:'Speed',opts:[['-1','Decelerate'],['0','Steady'],['1','Accelerate']],val:'0',on:v=>{acc=+v}});
  const sD=U.seg(c,{label:'Gyro drive',opts:[['air','Air (vacuum)'],['elec','Electric']],val:'air',on:v=>{drive=v;eP=0;eB=0}});
  const sE=U.seg(c,{label:'Electrical power',opts:[['1','On'],['0','Failed']],val:'1',on:v=>{power=v==='1'}});
  const sF=U.seg(c,{label:'Flight director bars',opts:[['0','Off'],['1','On (ADI)']],val:'0',on:v=>{fd=v==='1'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sA.set('0');sD.set('air');sE.set('1');sF.set('0');sP.set(0);sB.set(0);eP=0;eB=0;spin=1};
  return{
   basic(){base();L(()=>{sP.to(10,1200);sB.to(-30,1200)},300);L(()=>{msg='The aircraft symbol stays fixed; the gyro-held horizon shows 10\u00b0 nose-up and 30\u00b0 left bank.'},1700)},
   accel(){base();L(()=>sA.set('1'),300);L(()=>sA.set('0'),3500);L(()=>sA.set('-1'),5000);L(()=>sA.set('0'),9000)},
   power(){base();L(()=>{sE.set('0');msg='Electrical power failed: the air-driven horizon keeps working.'},300);L(()=>{msg='';sD.set('elec')},3500)},
   adi(){base();L(()=>{sF.set('1');sB.set(15)},300);L(()=>{sD.set('elec');sE.set('0')},3500)}
  };
 }
});
}
