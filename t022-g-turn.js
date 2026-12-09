/* 022-04-02 \u00b7 Rate-of-turn indicator, turn coordinator, balance (slip) ball.
   Rate gyro: 1 degree of freedom (gimbal along the longitudinal axis), spin axis parallel to the lateral (pitch) axis,
   spring restraint + damper: precession against the spring measures yaw rate. Turn coordinator: gimbal canted ~30 deg
   so it also senses roll rate. Rate of turn = g tan(bank)/TAS; Rate 1 = 3 deg/s (360 deg in 2 min).
   Ball: resultant of gravity + centrifugal; centred = resultant along the normal axis. Indicative values. */
{
const U=ATPL.U;const D=Math.PI/180;
ATPL.add({id:'g-turn',subj:'022',sub:'022-04-02',n:2,
 title:'Turn indicator, turn coordinator and slip ball',
 short:'Rate gyro with 1 degree of freedom; Rate 1 = 3\u00b0/s; bank for Rate 1 grows with TAS; needle and ball on the same side = slip, opposite = skid; step on the ball',
 weight:'~33%',
 expl:'The <b>turn indicator</b> uses a <b>rate gyro</b>: one gimbal only (<b>one degree of freedom</b>), spin axis along the aircraft\u2019s <b>lateral (pitch) axis</b>, held by a <b>spring</b>. When the aircraft yaws, the gyro precesses against the spring; the more it tilts, the faster the turn. So it shows <b>rate of turn</b> in \u00b0/s, not bank. <b>Rate 1 = 3\u00b0/s</b> = 360\u00b0 in 2 minutes. The <b>turn coordinator</b> has its gimbal tilted about 30\u00b0, so it also reacts to roll. Underneath, the <b>ball</b> in a curved glass tube shows balance: it sits where gravity and centrifugal force together push it.',
 traps:[
  {q:'Rate 1 = 3\u00b0 per second = 180\u00b0/min = 360\u00b0 in 2 minutes. Turning 120\u00b0 at Rate 1 takes 40 s; 245\u00b0 in 98 s is 2.5\u00b0/s, i.e. less than Rate 1.',
   a:'<span class="no">Trap:</span> \u201c360\u00b0 per minute\u201d, \u201c720\u00b0/min\u201d, \u201c6\u00b0/s\u201d. The marks on a turn coordinator are only for Rate 1, with \u201c2 MIN\u201d and \u201cNO PITCH INFORMATION\u201d.',
   show:s=>s.rate1()},
  {q:'At a constant bank, the rate of turn is INVERSELY proportional to TAS (rate = g\u00b7tan bank / TAS). The bank needed for Rate 1 is roughly TAS/10 + 7: at 150 kt TAS about 22\u00b0.',
   a:'Climbing at the same IAS and bank: TAS rises, so the turn becomes slower than Rate 1 and takes more than 2 minutes. Weight has no effect.',
   show:s=>s.tas()},
  {q:'Needle and ball on the SAME side = slipping: not enough rudder into the turn \u2192 add rudder on that side. Ball on the OPPOSITE side to the needle = skidding: too much rudder \u2192 reduce it. Always \u201cstep on the ball\u201d.',
   a:'Example: needle right, ball left = right turn with too much right rudder (skid). After an engine failure with the ball far right, apply (and trim) RIGHT rudder.',
   show:s=>s.slipskid()},
  {q:'Ball centred = the resultant of gravity and centrifugal force acts along the aircraft\u2019s normal axis (balanced). Taxiing in a left turn on the ground: needle left, ball RIGHT (no bank, so centrifugal force throws it out).',
   a:'The ball shows balance, not bank angle.',
   show:s=>s.ground()},
  {q:'Rate-gyro build: 1 degree of freedom, spin axis parallel to the lateral (pitch) axis, spring-restrained and damped. It measures yaw rate (at small bank = rate of change of heading). The turn coordinator\u2019s canted gimbal also shows roll rate, so it reacts as soon as you roll in.',
   a:'<span class="no">Trap:</span> \u201ctwo degrees of freedom\u201d, \u201cspin axis along the roll axis\u201d. Only the turn indicator uses a rate gyro; the DG and attitude indicator use free gyros with 2 degrees of freedom.',
   show:s=>s.inside()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tc-f" viewBox="0 0 360 215" role="img" aria-label="Turn coordinator"></svg></div>
  <div class="kv" id="tc-k"></div><p class="say" id="tc-say"></p><div class="ctls" id="tc-c"></div>`;
  const f=root.querySelector('#tc-f'),k=root.querySelector('#tc-k'),say=root.querySelector('#tc-say');
  let bank=0,bankS=0,tas=150,rud=0,mode='air',inst='tc',steer=0,ndl=0,ball=0,hdg=0,msg='',ph=0;
  function draw(dt){ph+=dt;
   const prev=bankS;bankS+=(bank-bankS)*Math.min(1,dt*3);const rollRate=(bankS-prev)/Math.max(dt,1e-3);
   let rate; // deg/s, + = right
   if(mode==='air'){rate=9.81*Math.tan(bankS*D)/(tas*0.5144)/D+rud*0.12}else{rate=steer}
   let tgt=rate/3; if(inst==='tc'&&mode==='air')tgt+=rollRate*0.03;
   ndl+=(Math.max(-2.2,Math.min(2.2,tgt))-ndl)*Math.min(1,dt*4);
   // ball: lateral acceleration in aircraft axes
   let lat=mode==='air'?-rud*0.22:-(rate*D)*(10*0.5144)/9.81*25; // + = ball right
   ball+=(Math.max(-1,Math.min(1,lat))-ball)*Math.min(1,dt*3);
   hdg=(hdg+rate*dt+360)%360;
   let s='';const cx=110,cy=100,R=80;
   s+=`<circle cx="${cx}" cy="${cy}" r="${R+6}" style="fill:#0a0e13;stroke:var(--line);stroke-width:2"/>`;
   // rate 1 marks
   [-1,1].forEach(sg=>{const a=sg*20*D;[[0,'#e9eef3'],[1,'#e9eef3']].forEach(([j])=>{});
    const x1=cx+(R-4)*Math.cos(a)*sg*sg,y1=cy+(R-4)*Math.sin(a);
    s+=`<path d="M${(cx+sg*(R-2)*Math.cos(20*D)).toFixed(1)} ${(cy+(R-2)*Math.sin(20*D)).toFixed(1)} L${(cx+sg*(R-18)*Math.cos(20*D)).toFixed(1)} ${(cy+(R-18)*Math.sin(20*D)).toFixed(1)}" style="stroke:#fff;stroke-width:4"/>`;
    s+=`<path d="M${(cx+sg*(R-2)).toFixed(1)} ${cy} L${(cx+sg*(R-18)).toFixed(1)} ${cy}" style="stroke:#fff;stroke-width:4"/>`});
   s+=`<text x="${cx-16}" y="${cy-48}" style="font:600 12px Barlow;fill:#e9eef3">2 MIN</text><text x="${cx-46}" y="${cy+66}" style="font:500 9px Barlow;fill:#b4bec8">NO PITCH INFORMATION</text><text x="${cx-R+4}" y="${cy+34}" style="font:700 12px Barlow;fill:#e9eef3">L</text><text x="${cx+R-12}" y="${cy+34}" style="font:700 12px Barlow;fill:#e9eef3">R</text>`;
   const na=ndl*20;
   if(inst==='tc'){s+=`<g transform="rotate(${na.toFixed(1)} ${cx} ${cy})"><path d="M${cx-58} ${cy} H${cx+58}" style="stroke:#fff;stroke-width:6;stroke-linecap:round"/><circle cx="${cx}" cy="${cy}" r="9" style="fill:#fff"/><path d="M${cx} ${cy-9} V${cy-22}" style="stroke:#fff;stroke-width:4"/></g>`}
   else{s+=`<g transform="rotate(${na.toFixed(1)} ${cx} ${cy+20})"><path d="M${cx} ${cy+20} V${cy-62}" style="stroke:#fff;stroke-width:5;stroke-linecap:round"/></g><circle cx="${cx}" cy="${cy+20}" r="6" style="fill:#fff"/>`}
   // ball tube
   s+=`<path d="M${cx-46} ${cy+38} Q${cx} ${cy+58} ${cx+46} ${cy+38}" style="fill:none;stroke:#b4bec8;stroke-width:16;stroke-linecap:round;opacity:.35"/><path d="M${cx-8} ${cy+40} v12 M${cx+8} ${cy+40} v12" style="stroke:#e9eef3;stroke-width:1.5"/>`;
   const bx=cx+ball*40,by=cy+48-Math.abs(ball)*9;s+=`<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="7" style="fill:#e9eef3"/>`;
   // inside: rate gyro
   const gx=272,gy=95;
   s+=`<text class="lbl2" x="212" y="16">inside: rate gyro (top view)</text><rect x="${gx-50}" y="${gy-40}" width="100" height="80" rx="8" style="fill:var(--bg);stroke:var(--line)"/>`;
   const tilt=Math.max(-1,Math.min(1,ndl/2.2));
   s+=`<ellipse cx="${gx}" cy="${gy}" rx="${(30*Math.abs(Math.cos(tilt*.7))+4).toFixed(1)}" ry="26" style="fill:var(--ip);opacity:.75"/><path d="M${gx-44} ${gy} H${gx+44}" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:4 3"/><text class="lbl2" x="${gx-56}" y="${gy+54}">spin axis = lateral axis</text>`;
   s+=`<path d="M${gx} ${gy-40} V${gy-58}" style="stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="${gx+6}" y="${gy-46}">gimbal</text>`;
   const sp=8+tilt*6;s+=`<path d="M${gx+50} ${gy-20} l${sp} 4 l-${sp} 4 l${sp} 4 l-${sp} 4" style="fill:none;stroke:var(--hot);stroke-width:2"/><text class="lbl2" x="${gx-56}" y="${gy+70}" style="fill:var(--hot)">spring + damper</text>`;
   s+=`<text class="lbl2" x="${gx-56}" y="${gy+86}">${inst==='tc'?'canted gimbal: yaw + roll':'level gimbal: yaw only'}</text>`;
   f.innerHTML=s;
   const r=Math.abs(rate),t360=r>.05?360/r:Infinity;
   const b1=Math.atan(3*D*tas*0.5144/9.81)/D;
   k.innerHTML=`<div><small>Rate of turn</small><b>${r.toFixed(1)}<i>\u00b0/s</i></b></div><div><small>360\u00b0 takes</small><b>${t360===Infinity?'\u2014':t360>=100?Math.round(t360/60*10)/10+'<i>min</i>':Math.round(t360)+'<i>s</i>'}</b></div><div><small>Bank for Rate 1</small><b>${mode==='air'?Math.round(b1)+'<i>\u00b0</i>':'\u2014'}</b></div>`;
   const side=v=>v>0.12?'right':v<-0.12?'left':'centre';
   const ns=side(ndl),bs=side(ball);
   let st;
   if(mode==='ground')st=`On the ground: no bank, so the ball is thrown to the outside of the turn: needle ${ns}, ball ${bs}.`;
   else if(bs==='centre')st=`Balanced: the resultant force is along the normal axis. ${ns==='centre'?'Straight flight.':'Rate '+(r/3).toFixed(1)+' turn to the '+ns+'.'}`;
   else if(ns==='centre')st=`Wings level but ball ${bs}: the aircraft is yawing with rudder \u2014 step on the ball.`;
   else if(ns===bs)st=`Needle and ball both ${ns}: <b>slipping</b> \u2014 not enough ${ns} rudder. Step on the ball: more ${ns} rudder.`;
   else st=`Needle ${ns}, ball ${bs}: <b>skidding</b> \u2014 too much ${ns} rudder. Step on the ball: less ${ns} rudder.`;
   say.innerHTML=msg||st}
  const c=root.querySelector('#tc-c');
  const sI=U.seg(c,{label:'Instrument',opts:[['tc','Turn coordinator'],['ti','Turn & slip (needle)']],val:'tc',on:v=>{inst=v}});
  const sMo=U.seg(c,{label:'Where',opts:[['air','In flight'],['ground','Taxiing']],val:'air',on:v=>{mode=v}});
  const sB=U.slider(c,{label:'Bank angle (in flight)',min:-40,max:40,val:0,fmt:v=>Math.abs(v)+'\u00b0 '+(v<0?'L':v>0?'R':''),on:v=>{bank=v}});
  const sT=U.slider(c,{label:'TAS',min:80,max:300,val:tas,fmt:v=>v+' kt',on:v=>{tas=v}});
  const sRu=U.slider(c,{label:'Rudder (0 = balanced)',min:-8,max:8,val:0,fmt:v=>(v<0?'left ':v>0?'right ':'')+Math.abs(v),on:v=>{rud=v}});
  const sS=U.slider(c,{label:'Nose-wheel steering (taxi)',min:-6,max:6,val:0,fmt:v=>(v<0?'left ':v>0?'right ':'')+Math.abs(v)+'\u00b0/s',on:v=>{steer=v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sI.set('tc');sMo.set('air');sB.set(0);sT.set(150);sRu.set(0);sS.set(0)};
  return{
   rate1(){base();L(()=>sB.set(22),300);L(()=>{msg='150 kt TAS, 22\u00b0 bank: 3\u00b0/s. The wing sits on the Rate 1 mark: 360\u00b0 in 2 min, 120\u00b0 in 40 s.'},2200)},
   tas(){base();sT.set(110);L(()=>sB.set(18),300);L(()=>{msg='Same bank, higher TAS (climb at the same IAS): the rate of turn drops below Rate 1.';sT.to(200,2500)},2200)},
   slipskid(){base();L(()=>{sB.set(20);sRu.set(-6)},300);L(()=>{msg='Needle right, ball right: slip \u2014 add right rudder.'},1900);L(()=>{msg='';sRu.to(7,1500)},3800);L(()=>{msg='Needle right, ball left: skid \u2014 too much right rudder.'},5600)},
   ground(){base();sMo.set('ground');L(()=>sS.set(-5),300)},
   inside(){base();sI.set('ti');L(()=>sB.to(25,600),400);L(()=>{sB.set(0);sI.set('tc')},3200);L(()=>sB.to(25,600),3700);L(()=>{msg='The turn coordinator reacts already while you roll in (roll rate), then settles on the yaw rate.'},4400)}
  };
 }
});
}
