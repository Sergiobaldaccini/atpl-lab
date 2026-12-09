/* 021-04 · Nose-wheel steering: tiller (large angles) vs rudder pedals (small, ground only), centring before
   retraction, body/main-gear steering in tight turns, free-castoring nosewheel steered by differential braking,
   shimmy and shimmy damper. Indicative angles. */
{
const U=ATPL.U;
ATPL.add({id:'g-steering',subj:'021',sub:'021-04',n:6,
 title:'Nose-wheel steering, castoring and shimmy',
 short:'Tiller = large angles for taxi, rudder pedals = small angles, ground only; main-gear steering in tight turns; free-castoring nosewheel + differential braking; shimmy and the shimmy damper',
 weight:'~10%',
 expl:'On a jet the nose wheel is turned by a <b>hydraulic steering actuator</b>. The <b>tiller</b> (hand wheel) gives <b>large</b> angles (around ±70°) for taxiing and parking. The <b>rudder pedals</b> also steer the nose wheel but only a <b>few degrees</b>, for take-off and landing rolls; in the air the steering is disconnected (strut extended), so a rudder check in flight does not move it. A <b>centring cam</b> straightens the nose wheel before it retracts. Some large aircraft also steer a <b>main-gear axle</b> in tight turns to stop the tyres scrubbing. Many light aircraft have a <b>free-castoring</b> nose wheel: it just follows, and you steer with <b>differential braking</b>. A castoring wheel can start to wobble from side to side (<b>shimmy</b>): a <b>shimmy damper</b> stops it.',
 traps:[
  {q:'Tiller steering gives a larger nose-wheel deflection than rudder pedal steering.',
   a:'Pedals: a few degrees (about ±7°), for directional control at speed. Tiller: up to about ±70° for slow taxi.',
   show:s=>s.compare()},
  {q:'Rudder pedal nose-wheel steering works only on the ground (weight on the nose gear); it does not act during the rudder check in flight.',
   a:'<span class="no">Trap:</span> “only during the take-off roll”.',
   show:s=>s.air()},
  {q:'Main-gear (body-gear) steering: used at low speed in tight turns, to improve manoeuvrability and reduce tyre scrubbing and stress on the gear.',
   a:'Not for high-speed taxi.',
   show:s=>s.tight()},
  {q:'Free-castoring nosewheel: disconnected from the pedals, directional control by differential braking; it needs a shimmy damper.',
   a:'Not only on tail-draggers.',
   show:s=>s.castor()},
  {q:'Shimmy: rapid side-to-side oscillation of the nose wheel (it traces a wavy, sinusoidal path) while rolling. Causes: worn torsion links/play, tyre imbalance, low damping. Cure: shimmy damper, torsion links in good condition, correct tyre pressure.',
   a:'Raise the speed with the damper off.',
   show:s=>s.shimmy()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="st-f" viewBox="0 0 360 240" role="img" aria-label="Top view of the aircraft and nose wheel"></svg></div>
  <div class="kv" id="st-k"></div><p class="say" id="st-say"></p><div class="ctls" id="st-c"></div>`;
  const f=root.querySelector('#st-f'),k=root.querySelector('#st-k'),say=root.querySelector('#st-say');
  let type='jet',til=0,ped=0,gnd=true,spd=10,damp=true,wear=false,brk=0,nw=0,psi=0,dpsi=0,ph=0,track=[];
  function step(dt){
   let cmd;
   if(type==='jet'){cmd=gnd?Math.max(-75,Math.min(75,til+ped*7)):0;nw+=(cmd-nw)*Math.min(1,dt*4);psi=0;dpsi=0}
   else{// castoring: wheel follows path; differential braking yaws the aircraft
    const yaw=brk*(spd>1?18/Math.max(4,spd):0)*30;cmd=yaw;
    // shimmy oscillator
    const c=damp?9:(wear?-2:.4),w=6+spd*.25,exc=wear?.6:.15;
    dpsi+=(-w*w*psi-c*dpsi+exc*Math.sin(ph*13)*spd*.4)*dt;psi+=dpsi*dt;psi=Math.max(-35,Math.min(35,psi));
    nw+=(cmd-nw)*Math.min(1,dt*3)}
   ph+=dt;track.push(type==='cast'?psi:0);if(track.length>160)track.shift()}
  function draw(){
   let s='';const ax=180,ay=150,ang=type==='jet'?nw:nw+psi;
   const mg=type==='jet'&&Math.abs(nw)>20&&spd<=15;
   // turn path arc
   if(Math.abs(nw)>1&&gnd){const R=Math.min(900,90/Math.tan(Math.abs(nw)*Math.PI/180));const sgn=Math.sign(nw);s+=`<path d="M${ax} ${ay-60} A${R} ${R} 0 0 ${sgn>0?1:0} ${ax+sgn*Math.min(R,170)*(1-Math.cos(Math.min(1.2,170/R)))} ${ay-60-Math.min(R,170)*Math.sin(Math.min(1.2,170/R))}" style="fill:none;stroke:var(--good);stroke-dasharray:5 5;stroke-width:2"/>`}
   // fuselage top view
   s+=`<path d="M${ax-14} 30 Q${ax} 6 ${ax+14} 30 L${ax+14} 210 L${ax-14} 210Z" style="fill:var(--card);stroke:var(--ink)"/><path d="M${ax-14} 120 L${ax-150} 160 L${ax-150} 172 L${ax-14} 150Z M${ax+14} 120 L${ax+150} 160 L${ax+150} 172 L${ax+14} 150Z" style="fill:var(--card);stroke:var(--ink)"/>`;
   // nose wheel
   s+=`<g transform="translate(${ax} 56) rotate(${ang})"><rect x="-5" y="-14" width="10" height="28" rx="3" style="fill:var(--hot)"/></g><text class="lbl2" x="${ax+22}" y="52">nose wheel ${Math.round(ang)}°</text>`;
   // main gears
   [-40,40].forEach(dx=>{s+=`<g transform="translate(${ax+dx} 160) rotate(${mg?-Math.sign(nw)*12:0})"><rect x="-6" y="-14" width="12" height="28" rx="3" style="fill:${type==='cast'&&brk*Math.sign(dx)<0&&Math.abs(brk)>.05?'var(--bad)':'var(--ink)'}"/></g>`});
   if(mg)s+=`<text class="lbl2" x="${ax}" y="232" text-anchor="middle" style="fill:var(--ip)">main-gear steering active (tight turn, low speed)</text>`;
   if(type==='cast'){let tr='';track.forEach((p,i)=>tr+=`${i?'L':'M'}${(60+p*1.6).toFixed(1)} ${(220-i*1.2).toFixed(1)}`);s+=`<path d="${tr}" style="fill:none;stroke:var(--hot);stroke-width:2"/><text class="lbl2" x="22" y="234">nose-wheel track</text>`}
   if(!gnd)s+=`<text class="lbl" x="20" y="24" style="fill:var(--cold)">AIRBORNE: steering disconnected</text>`;
   f.innerHTML=s;
   const sh=type==='cast'&&Math.abs(psi)>4;
   k.innerHTML=`<div><small>Nose wheel</small><b>${Math.round(ang)}<i>°</i></b></div><div><small>Ground speed</small><b>${spd}<i>kt</i></b></div><div><small>${type==='jet'?'Source':'Shimmy'}</small><b style="font-size:16px" class="${sh?'dn':''}">${type==='jet'?(Math.abs(til)>0.5?'tiller':Math.abs(ped)>.05?'pedals':'—'):sh?'SHIMMY':'none'}</b></div>`;
   say.innerHTML=type==='jet'?(!gnd?'In the air the nose-wheel steering is disconnected: rudder pedals move only the rudder.':Math.abs(til)>0.5?`Tiller: large angles for slow taxi (limit ±75° here).${mg?' In a tight turn at low speed the <b>main gear steers too</b>, so the tyres do not scrub.':''}`:Math.abs(ped)>.05?'Rudder pedals: only about <b>±7°</b> of nose-wheel steering, for the take-off and landing roll.':'Move the tiller or the rudder pedals.')
    :sh?'<span class="no">Shimmy</span>: the nose wheel oscillates side to side, tracing a wavy path. Damper on / fix worn links and tyre balance.':Math.abs(brk)>.05?'Free-castoring nose wheel: <b>differential braking</b> yaws the aircraft and the nose wheel simply follows.':'Free-castoring nose wheel: not connected to the pedals.'}
  const c=root.querySelector('#st-c');
  const sT=U.seg(c,{label:'Nose wheel type',opts:[['jet','Steerable (jet)'],['cast','Free-castoring (light aircraft)']],val:type,on:v=>{type=v;nw=0;psi=0;dpsi=0;track=[]}});
  const sG=U.seg(c,{label:'Phase',opts:[['1','On ground'],['0','Airborne']],val:'1',on:v=>{gnd=v==='1'}});
  const sTi=U.slider(c,{label:'Tiller (jet)',min:-75,max:75,val:0,fmt:v=>v+'°',on:v=>{til=v}});
  const sPe=U.slider(c,{label:'Rudder pedals',min:-1,max:1,step:.05,val:0,fmt:v=>Math.round(v*100)+' %',on:v=>{ped=v}});
  const sB=U.slider(c,{label:'Differential braking (castoring type)',min:-1,max:1,step:.05,val:0,fmt:v=>v<-0.04?'left brake':v>0.04?'right brake':'none',on:v=>{brk=v}});
  const sS=U.slider(c,{label:'Ground speed',min:0,max:80,val:spd,fmt:v=>v+' kt',on:v=>{spd=v}});
  const sD=U.seg(c,{label:'Shimmy damper',opts:[['1','Working'],['0','Failed']],val:'1',on:v=>{damp=v==='1'}});
  const sW=U.seg(c,{label:'Torsion links / tyre',opts:[['0','Good'],['1','Worn / imbalanced']],val:'0',on:v=>{wear=v==='1'}});
  U.loop(dt=>{step(dt);draw()});
  const base=t=>{sT.set(t);sG.set('1');sTi.set(0);sPe.set(0);sB.set(0);sD.set('1');sW.set('0');sS.set(10)};
  return{
   compare(){base('jet');U.later(()=>sPe.to(1,1200),400);U.later(()=>sPe.to(0,800),2600);U.later(()=>sTi.to(70,1800),3600)},
   air(){base('jet');sS.set(140);sPe.set(1);U.later(()=>sG.set('0'),1500)},
   tight(){base('jet');sS.set(5);U.later(()=>sTi.to(65,2000),400)},
   castor(){base('cast');sS.set(10);U.later(()=>sB.to(1,1200),600);U.later(()=>sB.to(-1,1500),3500)},
   shimmy(){base('cast');sS.set(20);U.later(()=>{sD.set('0');sW.set('1')},800);U.later(()=>sS.to(60,2500),1200)}
  };
 }
});
}
