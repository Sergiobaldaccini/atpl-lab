/* 022-04-01 \u00b7 Gyroscope basic principles: rigidity in space (I x spin rate: high rpm, mass at the rim),
   precession (applied force acts 90 deg further on in the direction of rotation), degrees of freedom,
   drift (spin axis moves in the horizontal plane) vs topple (vertical plane), real vs apparent vs transport wander.
   Earth-rate apparent wander of a free gyro: drift 15 x sin(lat) deg/h, topple 15 x cos(lat) x sin(azimuth of axis) deg/h
   (horizontal axis), vertical axis: topple 15 x cos(lat) deg/h. */
{
const U=ATPL.U;
ATPL.add({id:'g-gyro',subj:'022',sub:'022-04-01',n:1,adv:true,
 title:'Gyroscope: rigidity, precession and wander',
 short:'Rigidity = fast rotor with mass at the rim; precession 90\u00b0 on in the direction of spin; drift vs topple; real, apparent (Earth rate 15\u00b0 sin lat/h) and transport wander',
 weight:'~13%',
 expl:'A <b>gyroscope</b> is a fast-spinning rotor in gimbals. It has two properties. <b>Rigidity in space</b>: the spin axis keeps pointing the same way in space, and it does so better with <b>higher rpm</b> and more <b>mass at the rim</b>. <b>Precession</b>: a force pushing on the rim acts as if it were applied <b>90\u00b0 further on in the direction of rotation</b>. Because the Earth turns underneath it, a perfect gyro still <b>seems</b> to move to an observer on Earth (<b>apparent wander</b>). Movement of the spin axis in the horizontal plane is <b>drift</b>; movement in the vertical plane is <b>topple</b>.',
 traps:[
  {q:'Rigidity increases with rotor speed and with mass placed far from the axis (on the rim). Precession: the force appears 90\u00b0 further round in the direction of rotation.',
   a:'<span class="no">Trap:</span> \u201cmass at the hub\u201d or \u201clower rpm\u201d. A spinning-down rotor loses rigidity and wanders more.',
   show:s=>s.rig()},
  {q:'Drift = spin-axis movement in the HORIZONTAL plane; topple = movement in the VERTICAL plane. A gyro with a horizontal axis can drift and topple; a vertical-axis gyro can only topple.',
   a:'Mnemonic: Drift is a change of direction (like heading), Topple is a tilt.',
   show:s=>s.dt()},
  {q:'Earth-rate (apparent) wander of a horizontal-axis gyro: drift = 15\u00b0 \u00d7 sin(latitude) per hour. 15\u00b0/h at the poles, about 10.6\u00b0/h at 45\u00b0, 7.5\u00b0/h at 30\u00b0, zero at the equator.',
   a:'At the poles a horizontal gyro only drifts. At the equator a horizontal gyro aligned N\u2013S does not wander at all (its axis is parallel to the Earth\u2019s axis); aligned E\u2013W it topples at 15\u00b0/h.',
   show:s=>s.lat()},
  {q:'Vertical-axis gyro (attitude indicator): no apparent wander at the poles (axis parallel to the Earth\u2019s axis), full topple of 15\u00b0/h at the equator.',
   a:'This is why the erection system must keep correcting the attitude gyro.',
   show:s=>s.vert()},
  {q:'Real wander = the spin axis really moves (bearing friction, rotor imbalance). Apparent wander = the axis stays fixed in space but seems to move to an observer on the rotating Earth. Transport wander = apparent wander caused by the aircraft moving over the Earth.',
   a:'<span class="no">Trap:</span> imbalance or friction is REAL wander, not apparent.',
   show:s=>s.real()},
  {adv:true,q:'Precession rate = applied torque \u00f7 spin momentum (I\u00b7\u03c9). The same friction gives twice the wander if the rotor runs at half speed.',
   a:'That is why a gyro that is spinning down (low suction, electrical failure) wanders and topples more. <span class="no">Trap:</span> \u201cprecession rate increases with rotor speed\u201d.',
   show:s=>s.prec()},
  {adv:true,q:'Transport wander (DG) = E\u2013W groundspeed/60 \u00d7 tan(latitude) \u00b0/h. In the NH, eastbound flight makes the reading DECREASE (adds to Earth rate), westbound makes it increase. The latitude nut corrects only Earth rate, and only at the latitude it is set for.',
   a:'Example: 480 kt eastbound at 50\u00b0N with the nut set for 50\u00b0N: Earth rate cancelled, transport wander 480/60 \u00d7 tan 50 \u2248 9.5\u00b0/h, reading decreases. North\u2013south flight: no change of longitude, no transport wander.',
   show:s=>s.flight(50,480,'E',50)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="gy-f" viewBox="0 0 360 220" role="img" aria-label="Gyroscope"></svg></div>
  <div class="kv" id="gy-k"></div><p class="say" id="gy-say"></p><div class="ctls" id="gy-c"></div>`;
  const f=root.querySelector('#gy-f'),k=root.querySelector('#gy-k'),say=root.querySelector('#gy-say');
  let rpm=20,mass='rim',lat=50,axis='h',az=0,push=0,pAng=0,ph=0,real=false,msg='';
  function draw(dt){
   ph+=dt*rpm*0.6;
   const I=mass==='rim'?1:0.35,rig=I*rpm/30; // relative rigidity
   if(push>0){push-=dt;pAng=Math.min(40,pAng+dt*60/Math.max(.25,rig))}else pAng=Math.max(0,pAng-dt*20);
   const s15=15*Math.sin(lat*Math.PI/180),c15=15*Math.cos(lat*Math.PI/180);
   let drift,topple;
   if(axis==='h'){drift=s15;topple=c15*Math.sin(az*Math.PI/180)}else{drift=0;topple=c15}
   drift=Math.abs(drift)<.05?0:drift;topple=Math.abs(topple)<.05?0:topple;
   let s='';
   // rotor (side view)
   const cx=90,cy=110;
   s+=`<text class="lbl2" x="10" y="16">rotor (top) \u2014 push on the rim</text>`;
   s+=`<ellipse cx="${cx}" cy="${cy}" rx="62" ry="62" style="fill:var(--bg);stroke:var(--line);stroke-width:2"/>`;
   const m=mass==='rim'?52:18;
   for(let i=0;i<8;i++){const a=ph+i*Math.PI/4;s+=`<circle cx="${(cx+m*Math.cos(a)).toFixed(1)}" cy="${(cy+m*Math.sin(a)).toFixed(1)}" r="${mass==='rim'?7:9}" style="fill:var(--ip)"/>`}
   s+=`<circle cx="${cx}" cy="${cy}" r="4" style="fill:var(--ink)"/>`;
   s+=`<path d="M${cx+40} ${cy-50} A64 64 0 0 1 ${cx+62} ${cy-12}" style="fill:none;stroke:var(--mute);stroke-width:2"/><path d="M${cx+62} ${cy-12} l-7 -4 l1 9z" style="fill:var(--mute)"/><text class="lbl2" x="${cx+44}" y="${cy-56}">spin</text>`;
   if(push>0||pAng>0){s+=`<path d="M${cx} ${cy-92} V${cy-66}" style="stroke:var(--hot);stroke-width:4"/><path d="M${cx-6} ${cy-72} l6 8 l6 -8z" style="fill:var(--hot)"/><text class="lbl" x="${cx+8}" y="${cy-80}" style="fill:var(--hot)">force</text>`;
    s+=`<path d="M${cx+66} ${cy} h22" style="stroke:var(--good);stroke-width:4"/><path d="M${cx+86} ${cy-6} l8 6 l-8 6z" style="fill:var(--good)"/><text class="lbl" x="${cx+20}" y="${cy+82}" style="fill:var(--good)">acts here: 90\u00b0 on</text>`}
   s+=`<text class="lbl2" x="10" y="208">precessed ${Math.round(pAng)}\u00b0 (less with more rigidity)</text>`;
   // globe panel
   const gx=275,gy=105,R=58;
   s+=`<text class="lbl2" x="205" y="16">Earth-rate wander</text><circle cx="${gx}" cy="${gy}" r="${R}" style="fill:var(--card);stroke:var(--cold);stroke-width:2"/><path d="M${gx} ${gy-R-10} V${gy+R+10}" style="stroke:var(--mute);stroke-dasharray:3 3"/><path d="M${gx-R} ${gy} H${gx+R}" style="stroke:var(--line)"/>`;
   const la=lat*Math.PI/180,px=gx+R*Math.cos(la),py=gy-R*Math.sin(la);
   s+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" style="fill:var(--hot)"/>`;
   // gyro axis drawn in meridian section: vertical local = radial; horizontal N = tangent
   const L=24;let ax,ay;
   if(axis==='v'){ax=Math.cos(la);ay=-Math.sin(la)}else{ax=-Math.sin(la)*Math.cos(az*Math.PI/180);ay=-Math.cos(la)*Math.cos(az*Math.PI/180)}
   if(axis==='h'&&Math.abs(Math.cos(az*Math.PI/180))<.1){s+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="9" style="fill:none;stroke:var(--ip);stroke-width:3"/>`}
   else s+=`<path d="M${(px-ax*L).toFixed(1)} ${(py-ay*L).toFixed(1)} L${(px+ax*L).toFixed(1)} ${(py+ay*L).toFixed(1)}" style="stroke:var(--ip);stroke-width:4;stroke-linecap:round"/>`;
   s+=`<text class="lbl2" x="${gx-8}" y="${gy-R-14}">N</text><text class="lbl2" x="205" y="200">${axis==='v'?'vertical spin axis':'horizontal axis, '+(Math.round(az)===0?'N\u2013S':Math.round(az)===90?'E\u2013W':az+'\u00b0')}</text>`;
   s+=`<text class="lbl" x="205" y="186">${real?'+ real wander (friction)':''}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Rigidity (rel.)</small><b>${rig.toFixed(2)}</b></div><div><small>Drift</small><b>${axis==='v'?'n/a':Math.abs(drift).toFixed(1)}<i>\u00b0/h</i></b></div><div><small>Topple</small><b>${Math.abs(topple).toFixed(1)}<i>\u00b0/h</i></b></div>`;
   say.innerHTML=msg||(axis==='h'?`Horizontal axis at ${Math.abs(lat)}\u00b0${lat<0?'S':lat>0?'N':''}: drift ${Math.abs(drift).toFixed(1)}\u00b0/h ${drift===0?'':lat>0?'(to the right in the NH)':'(to the left in the SH)'}, topple ${Math.abs(topple).toFixed(1)}\u00b0/h. Drift = 15 \u00d7 sin lat.`:`Vertical axis at ${Math.abs(lat)}\u00b0: topple ${Math.abs(topple).toFixed(1)}\u00b0/h = 15 \u00d7 cos lat. Zero at the pole, 15\u00b0/h at the equator.`)+(real?' Real wander adds on top (mechanical).':'')}
  const c=root.querySelector('#gy-c');
  const sR=U.slider(c,{label:'Rotor speed',min:4,max:30,val:rpm,fmt:v=>Math.round(v*1000)+' rpm',on:v=>{rpm=v}});
  const sM=U.seg(c,{label:'Rotor mass',opts:[['rim','At the rim'],['hub','At the hub']],val:'rim',on:v=>{mass=v}});
  const b=document.createElement('button');b.className='btn';b.type='button';b.textContent='Push the rim';b.onclick=()=>{push=1;pAng=0};c.appendChild(b);
  const sL=U.slider(c,{label:'Latitude',min:-90,max:90,val:lat,fmt:v=>Math.abs(v)+'\u00b0'+(v<0?'S':v>0?'N':''),on:v=>{lat=v}});
  const sA=U.seg(c,{label:'Spin axis',opts:[['h','Horizontal'],['v','Vertical']],val:'h',on:v=>{axis=v}});
  const sZ=U.seg(c,{label:'Horizontal axis points',opts:[['0','N\u2013S'],['90','E\u2013W']],val:'0',on:v=>{az=+v}});
  const sW=U.seg(c,{label:'Bearing friction / imbalance',opts:[['0','None'],['1','Present']],val:'0',on:v=>{real=v==='1'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sR.set(20);sM.set('rim');sL.set(50);sA.set('h');sZ.set('0');sW.set('0')};
  const api={
   rig(){base();msg='High rpm, mass at the rim: high rigidity, small precession.';push=1;pAng=0;L(()=>{msg='Mass moved to the hub and rotor slowed: much less rigid \u2014 the same push precesses it a lot more.';sM.set('hub');sR.set(6);push=1;pAng=0},2600)},
   dt(){base();sZ.set('90');L(()=>sL.to(0,1500),300);L(()=>{msg='Horizontal axis E\u2013W at the equator: pure topple (vertical plane).'},1900);L(()=>{msg='';sL.to(90,1600)},3800);L(()=>{msg='At the pole the same gyro only drifts (horizontal plane).'},5500)},
   lat(){base();sL.set(90);L(()=>sL.to(45,1200),500);L(()=>sL.to(30,1000),2600);L(()=>sL.to(0,1000),4300)},
   vert(){base();sA.set('v');sL.set(90);L(()=>sL.to(0,2500),600)},
   real(){base();L(()=>sW.set('1'),400);L(()=>{msg='Friction or imbalance makes the spin axis REALLY move: real wander. The 15 sin lat part is only apparent.'},700)}
  };
  /* ===== ADVANCED MODE =====
     Precession rate = torque / angular momentum: Omega = tau/(I*omega). Indicative instrument rotor: m = 0.25 kg, r = 2.5 cm,
     I = k*m*r^2 (k ~0.9 mass at the rim, ~0.3 mass near the hub).
     DG wander (sign: + = indicated heading increases), Oxford/CAE ATPL convention:
       Earth rate  = -15.04 x sin(lat) deg/h (NH: reading decreases)
       latitude nut= +15.04 x sin(nut latitude) deg/h (induced real wander that cancels Earth rate at that latitude)
       transport   = -(V_east/60) x tan(lat) deg/h (= -change of longitude rate x sin lat; easterly in NH adds to Earth rate)
       real wander = friction/imbalance (any sign). */
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="kv" id="ga-k"></div><p class="formula" id="ga-f" style="font-size:13.5px"></p><div class="ctls" id="ga-c"></div><div class="graph" id="ga-g"></div><p class="say" id="ga-say">Plan a flight: latitude (above), groundspeed, track and latitude nut. The graph shows how far the DG drifts from the true heading.</p><div class="card" id="ga-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const gk=av.querySelector('#ga-k'),gf=av.querySelector('#ga-f'),gg=av.querySelector('#ga-g'),gsay=av.querySelector('#ga-say'),gpc=av.querySelector('#ga-pc');
  let tq=-5,gs=0,trk='E',nut=0,rw=0,gview='dg',gen=0,acc=0;
  const E15=15.04,rad=Math.PI/180;
  const H=()=>{const I=(mass==='rim'?.9:.3)*.25*.025*.025,w=rpm*1000*2*Math.PI/60;return{I,w,H:I*w}};
  const prec=()=>{const h=H();return Math.pow(10,tq)/h.H*180/Math.PI*3600};
  function terms(){const la=Math.max(-89.5,Math.min(89.5,lat)),ve=trk==='E'?gs:trk==='W'?-gs:0;
   return{e:-E15*Math.sin(la*rad),n:E15*Math.sin(nut*rad),t:-(ve/60)*Math.tan(la*rad),r:rw}}
  const ac=av.querySelector('#ga-c');
  const sT=U.slider(ac,{label:'Friction torque on the gimbal (log)',min:-6,max:-3,step:.1,val:tq,fmt:v=>{const x=Math.pow(10,v);return (x/Math.pow(10,Math.floor(v))).toFixed(1)+'e'+Math.floor(v)+' N\u00b7m'},on:v=>{tq=v}});
  const sG=U.slider(ac,{label:'Groundspeed',min:0,max:600,step:10,val:gs,fmt:v=>Math.round(v)+' kt',on:v=>{gs=v}});
  const sK=U.seg(ac,{label:'Track',opts:[['E','East 090'],['W','West 270'],['N','North 000']],val:'E',on:v=>{trk=v}});
  const sN=U.slider(ac,{label:'Latitude nut set for (0 = none)',min:-90,max:90,val:nut,fmt:v=>v===0?'none':Math.abs(v)+'\u00b0'+(v<0?'S':'N'),on:v=>{nut=v}});
  const sRw=U.slider(ac,{label:'Real wander (bearing friction)',min:-5,max:5,step:.5,val:rw,fmt:v=>(v>0?'+':'')+v+'\u00b0/h',on:v=>{rw=v}});
  const sV=U.seg(ac,{label:'Graph',opts:[['dg','DG error over 3 h'],['pr','Precession vs rpm']],val:'dg',on:v=>{gview=v;graph()}});
  function graph(){const W=gg.clientWidth,Hh=gg.clientHeight;if(!W)return;const l=40,r=W-10,tp=22,b=Hh-44;let s='';
   if(gview==='dg'){const T=terms(),tot=T.e+T.n+T.t+T.r,lines=[['e','#3fc8f4','Earth rate'],['n','#ffb23f','lat. nut'],['t','#e27af0','transport'],['r','#8d9cb2','real']];
    const mx=Math.max(10,...lines.map(([k])=>Math.abs(T[k]*3)),Math.abs(tot*3)),ys=v=>(tp+b)/2-(b-tp)/2*v/mx,xs=h=>l+(r-l)*h/3;
    const step=mx>60?20:mx>30?10:5;for(let v=-Math.floor(mx/step)*step;v<=mx;v+=step)s+=`<path d="M${l} ${ys(v)} H${r}" style="stroke:${v===0?'#5d6f88':'#1e2b40'}"/><text class="lbl2" x="${l-5}" y="${ys(v)+4}" text-anchor="end">${v>0?'+':''}${v}</text>`;
    for(let h=0;h<=3;h++)s+=`<text class="lbl2" x="${xs(h)}" y="${b+14}" text-anchor="middle">${h} h</text>`;
    lines.forEach(([k,c,n],i)=>{if(Math.abs(T[k])>.01)s+=`<path d="M${xs(0)} ${ys(0)} L${xs(3)} ${ys(T[k]*3)}" style="stroke:${c};stroke-width:1.6;stroke-dasharray:6 4"/>`});
    s+=`<path d="M${xs(0)} ${ys(0)} L${xs(3)} ${ys(tot*3)}" style="stroke:#44e07f;stroke-width:3.2"/>`;
    const now=Math.min(3,acc/3600*600);s+=`<circle cx="${xs(now)}" cy="${ys(tot*now)}" r="6" style="fill:#fff;stroke:#44e07f;stroke-width:3"/>`;
    s+=`<text class="lbl2" x="${l}" y="14">heading error \u00b0 (+ = DG reads high), green = total</text>`;
    s+=`<text class="lbl2" x="${l}" y="${b+28}"><tspan style="fill:#3fc8f4">- - Earth</tspan>  <tspan style="fill:#ffb23f">- - nut</tspan>  <tspan style="fill:#e27af0">- - transport</tspan>  <tspan style="fill:#8d9cb2">- - real</tspan></text>`;
    s+=`<text class="lbl2" x="${l}" y="${b+40}" style="fill:#44e07f">after 1 h: ${tot>0?'+':''}${tot.toFixed(1)}\u00b0 (dot = sim time x600)</text>`}
   else{const xs=v=>l+(r-l)*(v-4)/26,om=(m,rp)=>Math.pow(10,tq)/((m==='rim'?.9:.3)*.25*.025*.025*rp*1000*2*Math.PI/60)*180/Math.PI*3600,mxp=om('hub',4),mnp=om('rim',30)*.8,ys=v=>b-(b-tp)*Math.log(v/mnp)/Math.log(mxp/mnp);
    for(let v=5;v<=30;v+=5)s+=`<text class="lbl2" x="${xs(v)}" y="${b+14}" text-anchor="middle">${v}k</text>`;
    [['rim','#e27af0'],['hub','#8d9cb2']].forEach(([m,c])=>{let d='';for(let i=0;i<=80;i++){const rp=4+26*i/80,I=(m==='rim'?.9:.3)*.25*.025*.025,om=Math.pow(10,tq)/(I*rp*1000*2*Math.PI/60)*180/Math.PI*3600;d+=(i?'L':'M')+xs(rp).toFixed(1)+' '+ys(om).toFixed(1)}s+=`<path d="${d}" style="fill:none;stroke:${c};stroke-width:${m===mass?3:1.4}"/>`});
    for(let k=0;k<=4;k++){const v=mnp*Math.pow(mxp/mnp,k/4);s+=`<text class="lbl2" x="${l-5}" y="${ys(v)+4}" text-anchor="end">${v<10?v.toFixed(1):Math.round(v)}</text>`}
    const p=prec();s+=`<circle cx="${xs(rpm)}" cy="${ys(p)}" r="6" style="fill:#fff;stroke:#e27af0;stroke-width:3"/>`;
    s+=`<text class="lbl2" x="${l}" y="14">precession \u00b0/h (log scale) vs rotor rpm, same torque</text><text class="lbl2" x="${l}" y="${b+28}"><tspan style="fill:#e27af0">mass at rim</tspan>  <tspan style="fill:#8d9cb2">mass at hub</tspan>: halve rpm = double wander</text>`}
   gg.innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}">${s}</svg>`}
  function advPaint(){const h=H(),p=prec(),T=terms(),tot=T.e+T.n+T.t+T.r,f1=v=>(v>=0?'+':'\u2212')+Math.abs(v).toFixed(1);
   gk.innerHTML=`<div><small>Spin momentum H</small><b>${h.H.toFixed(2)}<i>kg\u00b7m\u00b2/s</i></b></div><div><small>Precession</small><b>${p<10?p.toFixed(2):Math.round(p)}<i>\u00b0/h</i></b></div><div><small>DG wander</small><b class="${Math.abs(tot)>5?'dn':''}">${f1(tot)}<i>\u00b0/h</i></b></div>`;
   gf.innerHTML=`\u03a9 = \u03c4/(I\u03c9) = ${Math.pow(10,tq).toExponential(1)}/(${h.I.toExponential(1)}\u00b7${Math.round(h.w)}) rad/s = <span style="color:#44e07f">${p<10?p.toFixed(2):Math.round(p)}\u00b0/h</span><br>wander = \u221215.04 sin lat + 15.04 sin nut \u2212 V\u2091 tan lat/60 + real<br>= ${f1(T.e)} ${f1(T.n)} ${f1(T.t)} ${f1(T.r)} = <span style="color:#44e07f">${f1(tot)}\u00b0/h</span>`;
   graph()}
  const PC=[
   {q:'Same friction torque, rotor rpm halved (spinning down). Precession (wander) rate?',o:['Doubles','Halves','Same'],k:0,run:()=>{sV.set('pr');sR.set(20);U.later(()=>sR.to(10,1500),400)},why:'\u03a9 = \u03c4/(I\u03c9): halve \u03c9 and the same torque precesses the axis twice as fast. A slow rotor is a poor gyro.'},
   {q:'DG with no latitude nut, aircraft parked at 60\u00b0N. After 1 hour the reading has...',o:['Decreased ~13\u00b0','Increased ~13\u00b0','Decreased ~7.5\u00b0'],k:0,run:()=>api.flight(60,0,'E',0),why:'Earth rate = 15.04 \u00d7 sin 60 = 13.0\u00b0/h, and in the northern hemisphere the reading decreases.'},
   {q:'Latitude nut set for 50\u00b0N. You fly at 50\u00b0N, track 090, 480 kt. The DG reading...',o:['Decreases ~9.5\u00b0/h','Increases ~9.5\u00b0/h','Stays correct'],k:0,run:()=>api.flight(50,480,'E',50),why:'The nut cancels only the Earth rate. Transport wander = 480/60 \u00d7 tan 50 = 9.5\u00b0/h, and easterly flight in the NH makes the reading decrease.'},
   {q:'Same flight, but track 270 (westbound). Transport wander now...',o:['Reverses sign','Doubles','Disappears'],k:0,run:()=>api.flight(50,480,'W',50),why:'Flying west you move against the Earth\u2019s rotation: the reading now increases by the same 9.5\u00b0/h. Northbound there is no transport wander (no change of longitude).'}];
  let pi=0;
  function card(){const c=PC[pi];gpc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:16px">${x}</button>`).join('')}</div><p class="legend" id="ga-why"></p><button type="button" class="btn" id="ga-nx">Next question \u203a</button>`;
   gpc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;gpc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===c.k)x.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    gpc.querySelector('#ga-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   gpc.querySelector('#ga-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  let tk=0;U.loop(dt=>{if(!root.classList.contains('adv-on'))return;acc=(acc+dt)%18;tk+=dt;if(tk>.12){tk=0;advPaint()}});
  U.observe(gg,graph);
  Object.assign(api,{
   flight(la,v,t,n){gen++;clr();sV.set('dg');sL.set(la);sG.set(v);sK.set(t);sN.set(n);sRw.set(0);acc=0;const T=terms(),tot=T.e+T.n+T.t+T.r;
    gsay.innerHTML=`At ${Math.abs(la)}\u00b0${la<0?'S':'N'}, ${v} kt ${t==='E'?'eastbound':t==='W'?'westbound':'northbound'}, nut ${n?Math.abs(n)+'\u00b0'+(n<0?'S':'N'):'none'}: the DG ${tot<0?'under-reads':'over-reads'} by <b>${Math.abs(tot).toFixed(1)}\u00b0 per hour</b>. Re-set it with the compass about every 15 minutes.`;
    U.later(()=>gg.scrollIntoView({behavior:'smooth',block:'center'}),200)},
   prec(){gen++;clr();sV.set('pr');sM.set('rim');sR.set(24);gsay.innerHTML='Same friction torque, rotor running down from 24 000 to 6 000 rpm: precession rate grows as 1/rpm. Then mass moved to the hub: smaller I, even more wander.';U.later(()=>sR.to(6,2500),400);U.later(()=>sM.set('hub'),3300);U.later(()=>gg.scrollIntoView({behavior:'smooth',block:'center'}),200)},
   mode(on){if(!on){gen++;sT.set(-5);sG.set(0);sK.set('E');sN.set(0);sRw.set(0);sV.set('dg')}else advPaint();U.observe(gg,graph)}});
  return api;
 }
});
}
