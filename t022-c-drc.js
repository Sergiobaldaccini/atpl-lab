/* 022-03-03 \u00b7 Direct reading compass: pendulous magnet assembly in liquid, pivot above the CG; dip makes the CG lie
   on the equator side, so accelerations and turns swing it: acceleration error ~ sin(heading) (max E/W, zero N/S),
   ANDS in the NH; turning error ~ cos(heading) (max N/S): NH compass lags through north (roll out early), leads
   through south (roll out late), UNOS; grows with latitude and bank; zero at the magnetic equator; reversed in the SH.
   Magnitudes indicative: 0.66*atan(tan dip * tan bank). */
{
const U=ATPL.U;
const n3=v=>String(Math.round(((v%360)+360)%360)).padStart(3,'0');
ATPL.add({id:'c-drc',subj:'022',sub:'022-03-03',n:3,adv:true,
 title:'Direct reading compass: turning and acceleration errors',
 short:'Pendulous magnet in liquid; acceleration error max on E/W (accelerate = apparent turn North in the NH); turning error max on N/S: undershoot North, overshoot South; zero at the magnetic equator',
 weight:'~35%',
 expl:'Inside the <b>direct reading compass (DRC)</b> a small magnet assembly hangs from a <b>pivot</b> in a bowl of <b>liquid</b> (damping). It is <b>pendulous</b>: its centre of gravity is below the pivot, so it stays nearly level despite the <b>dip</b>. To balance dip, the CG settles slightly towards the magnetic equator. When the aircraft accelerates or turns, inertia acts on that offset CG and the magnet swings: the card shows a heading change that is not real. The errors grow with <b>magnetic latitude</b> (more dip) and are <b>zero at the magnetic equator</b>. In the northern hemisphere: <b>A</b>ccelerate <b>N</b>orth, <b>D</b>ecelerate <b>S</b>outh (ANDS); <b>U</b>ndershoot <b>N</b>orth, <b>O</b>vershoot <b>S</b>outh (UNOS).',
 traps:[
  {q:'Acceleration error: maximum on EAST/WEST headings, zero on north/south. Northern hemisphere: accelerating shows an apparent turn towards NORTH; decelerating, towards SOUTH (ANDS). Take-off on runway 045: the compass reads less than 045. Southern hemisphere: the opposite.',
   a:'Accelerating on 270 (NH): the card turns, heading increases towards 360 \u2014 apparent turn north. Accelerating on 090: heading decreases \u2014 also apparent turn north. Decelerating after landing on 270: apparent turn south.',
   show:s=>s.acc()},
  {q:'Turning error: maximum on NORTH/SOUTH headings. NH, turning through north the compass LAGS (under-indicates the turn): roll out EARLY. Turning through south it LEADS (over-indicates): roll out LATE. Rate-1 turn right from 330 for 30 s (real 060): the compass reads LESS than 060. Right from 135 for 30 s (real 225): MORE than 225.',
   a:'Liquid swirl drags the magnet along with the turn and adds to the error when turning through north. Turning error increases with latitude and bank angle.',
   show:s=>s.turn()},
  {q:'Rolling out: turning left onto north with 10\u00b0 bank at 50\u00b0N: stop at about 015 (early). Turning left onto south with 20\u00b0 bank at 20\u00b0N: stop at about 170 (late). A timed rate-1 turn (3\u00b0/s: 90\u00b0 in 30 s, 120\u00b0 in 40 s) avoids the problem.',
   a:'<span class="no">Trap:</span> rate-1 is 3\u00b0/s regardless of TAS (the bank needed changes, the rate does not).',
   show:s=>s.roll()},
  {q:'Pre-flight check of the DRC: physical condition (liquid, no bubbles), heading INCREASES when turning right while taxiing, and agrees with the runway direction at line-up. On a large aircraft it is the standby, needs no electrical power, and is less reliable than a gyro in turns and accelerations.',
   a:'The DRC shows COMPASS heading (magnetic heading only after deviation). Near the magnetic poles it tries to align with the vertical field and is unusable.',
   show:s=>s.taxi()},
  {adv:true,q:'Turning error comes from the VERTICAL field Z. In a banked turn the pendulous card tilts with the wings, so Z \u00d7 sin(bank) appears in the card plane, towards the low wing, and pulls the magnet off magnetic north. It is largest on N/S headings and grows with dip (latitude) and bank: about atan(tan dip \u00d7 sin bank) on north.',
   a:'At 50\u00b0N (dip ~67\u00b0), 15\u00b0 bank through north: ideal model ~31\u00b0 of lag. At 10\u00b0N only ~5\u00b0. On E/W headings Z sin(bank) lies along the magnet, so there is (almost) no error.',
   show:s=>s.advTurn()},
  {adv:true,q:'Acceleration error: the pendulum swings back, the card tilts nose-up relative to the field, and Z \u00d7 sin(tilt) pulls the magnet. General rule for BOTH hemispheres: accelerating on E/W shows an apparent turn towards the NEARER magnetic pole; decelerating, towards the equator.',
   a:'0.1 g on 090 at 50\u00b0N: about \u221213\u00b0 (reads ~077). At 40\u00b0S the same acceleration gives an apparent turn towards SOUTH. Larger acceleration or larger dip = larger error; zero on N/S headings.',
   show:s=>s.advAcc()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="dc-f" viewBox="0 0 360 200" role="img" aria-label="Direct reading compass"></svg></div>
  <div class="kv" id="dc-k"></div><p class="say" id="dc-say"></p><div class="ctls" id="dc-c"></div>`;
  const f=root.querySelector('#dc-f'),k=root.querySelector('#dc-k'),say=root.querySelector('#dc-say');
  let hdg=270,lat=50,bank=15,act='steady',ind=270,tilt=0;
  const dipT=()=>2*Math.tan(lat*Math.PI/180);
  function err(){const r=hdg*Math.PI/180;
   if(act==='acc'||act==='dec'){const A=0.66*Math.atan(dipT()*0.15)*180/Math.PI*2;return -A*Math.sin(r)*(act==='acc'?1:-1)}
   if(act==='right'||act==='left'){const E=0.66*Math.atan(dipT()*Math.tan(bank*Math.PI/180))*180/Math.PI;return -E*Math.cos(r)*(act==='right'?1:-1)}
   return 0}
  function draw(dt){
   if(act==='right')hdg=(hdg+3*dt+360)%360; if(act==='left')hdg=(hdg-3*dt+360)%360;
   if(act!=='steady')sH.set(Math.round(hdg),false);
   const tg=root.classList.contains('adv-on')?indPhys():hdg+err();let d=((tg-ind+540)%360)-180;ind=(ind+d*Math.min(1,dt*4)+360)%360;
   const tt=act==='acc'?1:act==='dec'?-1:act==='right'?.6:act==='left'?-.6:0;tilt+=(tt-tilt)*Math.min(1,dt*3);
   let s='';
   // bowl side view
   const bx=80,by=100;
   s+=`<rect x="${bx-68}" y="${by-62}" width="136" height="124" rx="16" style="fill:rgba(10,124,188,.12);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="${bx-62}" y="${by-68}">liquid-filled bowl (side view)</text>`;
   s+=`<path d="M${bx} ${by-50} V${by-26}" style="stroke:var(--mute);stroke-width:2"/><circle cx="${bx}" cy="${by-26}" r="4" style="fill:var(--ink)"/><text class="lbl2" x="${bx+8}" y="${by-28}">pivot</text>`;
   const sw=tilt*14,cgOff=Math.max(-12,Math.min(12,lat/6));
   s+=`<g transform="rotate(${sw.toFixed(1)} ${bx} ${by-26})"><path d="M${bx} ${by-26} L${bx+cgOff*.4} ${by+6}" style="stroke:var(--mute);stroke-width:2"/><rect x="${bx-44}" y="${by+4}" width="88" height="10" rx="3" style="fill:var(--bad)"/><circle cx="${(bx-cgOff).toFixed(1)}" cy="${by+20}" r="5" style="fill:var(--hot)"/><text class="lbl2" x="${(bx-cgOff).toFixed(1)}" y="${by+36}" text-anchor="middle">CG</text></g>`;
   s+=`<text class="lbl2" x="${bx-62}" y="${by+56}">${Math.abs(lat)<2?'no dip: CG under pivot':'dip: CG offset to equator side'}</text>`;
   // card
   const cx=262,cy=100,R=78;s+=`<circle cx="${cx}" cy="${cy}" r="${R+6}" style="fill:var(--panel)"/>`;
   for(let a=0;a<360;a+=30){const r=(a-ind)*Math.PI/180,x=cx+(R-16)*Math.sin(r),y=cy-(R-16)*Math.cos(r)+4,l={0:'N',90:'E',180:'S',270:'W'}[a]||a/10;
    s+=`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" style="font:600 ${typeof l==='string'?14:11}px Barlow;fill:${l==='N'?'#ff7d47':'#dfe6ec'}">${l}</text>`}
   for(let a=0;a<360;a+=10){const r=(a-ind)*Math.PI/180;s+=`<path d="M${(cx+(R-2)*Math.sin(r)).toFixed(1)} ${(cy-(R-2)*Math.cos(r)).toFixed(1)} L${(cx+(R-7)*Math.sin(r)).toFixed(1)} ${(cy-(R-7)*Math.cos(r)).toFixed(1)}" style="stroke:#9aa6b3;stroke-width:1.5"/>`}
   s+=`<path d="M${cx} ${cy-R-6} V${cy-R+14}" style="stroke:#ffd54a;stroke-width:3"/><text x="${cx}" y="${cy+6}" text-anchor="middle" style="font:700 22px Barlow Condensed;fill:#fff">${n3(ind)}</text><text x="${cx}" y="${cy+24}" text-anchor="middle" style="font:500 10px Barlow;fill:#9aa6b3">compass reads</text>`;
   f.innerHTML=s;
   const e=((ind-hdg+540)%360)-180;
   k.innerHTML=`<div><small>Real heading</small><b>${n3(hdg)}<i>\u00b0</i></b></div><div><small>Compass</small><b>${n3(ind)}<i>\u00b0</i></b></div><div><small>Error</small><b>${e>=0?'+':''}${Math.round(e)}<i>\u00b0</i></b></div>`;
   const hem=lat>0?'NH':lat<0?'SH':'equator';
   say.innerHTML=Math.abs(lat)<2&&act!=='steady'?`At the magnetic equator there is no dip: <b>no turning or acceleration error</b>.`:
    act==='acc'||act==='dec'?`${act==='acc'?'Accelerating':'Decelerating'} on ${n3(hdg)} (${hem}): apparent turn towards <b>${(e*(hdg<180?1:-1)<0)?'north':'south'}</b>${Math.abs(e)<2?' \u2014 none on N/S headings':''}.`:
    act==='right'||act==='left'?`Turning ${act}: the compass <b>${Math.abs(e)<2?'is about right (E/W)':((e>0)===(act==='right')?'leads (over-reads)':'lags (under-reads)')}</b>. ${Math.abs(e)>=2?((e>0)===(act==='right')?'Roll out late.':'Roll out early.'):''}`:
    `Steady, unaccelerated flight: the compass reads the (compass) heading.`}
  const c=root.querySelector('#dc-c');
  const sA=U.seg(c,{label:'Manoeuvre',opts:[['steady','Steady'],['acc','Accelerate'],['dec','Decelerate'],['left','Rate-1 left'],['right','Rate-1 right']],val:'steady',on:v=>{act=v}});
  const sH=U.slider(c,{label:'Heading',min:0,max:359,val:hdg,fmt:v=>n3(v)+'\u00b0',on:v=>{hdg=v}});
  const sL=U.slider(c,{label:'Magnetic latitude',min:-60,max:60,val:lat,fmt:v=>Math.abs(v)+'\u00b0'+(v<0?'S':v>0?'N':''),on:v=>{lat=v}});
  const sB=U.slider(c,{label:'Bank angle in turns',min:5,max:30,val:bank,fmt:v=>v+'\u00b0',on:v=>{bank=v}});
  /* ADVANCED: ideal pendulous-card model (E. Williams, compass notes; matches Oxford/CAE ATPL directions).
     Card plane = aircraft floor tilted by bank phi (turn) or pitched by lambda = atan(a/g) (acceleration).
     Field (dipole model, indicative): tan(dip) = 2 tan(lat); H = 30 cos(lat) uT, Z = 60 sin(lat) uT.
     Projection on the card: Bx = H cos(psi) cos(lambda) + Z sin(lambda);  By = -H sin(psi) cos(phi) + Z sin(phi)
     Indicated heading = atan2(-By, Bx)  ->  turn: atan2(sin psi cos phi - tan dip sin phi, cos psi)  (Williams eq.2)
                                         ->  accel: atan2(sin psi, cos psi cos lambda + tan dip sin lambda)    (Williams eq.4)
     Hang-up (needle reverses on E/W) when bank > 90 - dip. Real cards hit their stop at ~18 deg of tilt.
     Liquid swirl (optional, indicative 4 deg): drags the magnet round with the turn = extra lag in every turn
     (adds to the lag through north, reduces the lead through south, NH). */
  let ag=.1,swirl=false,gview='hdg',swE=0;
  const rad=Math.PI/180;
  const fld=la=>{const L=la*rad;return{H:30*Math.cos(L),Z:60*Math.sin(L),dip:Math.atan(2*Math.tan(L))/rad}};
  function indAt(h,la,ph,lm){const F=fld(la),r=h*rad,bx=F.H*Math.cos(r)*Math.cos(lm*rad)+F.Z*Math.sin(lm*rad),by=-F.H*Math.sin(r)*Math.cos(ph*rad)+F.Z*Math.sin(ph*rad);return (Math.atan2(-by,bx)/rad+360)%360}
  const dif=(a,b)=>((a-b+540)%360)-180;
  const phiNow=()=>act==='right'?bank:act==='left'?-bank:0, lamNow=()=>act==='acc'?Math.atan(ag)/rad:act==='dec'?-Math.atan(ag)/rad:0;
  function indPhys(){const t=act==='right'?1:act==='left'?-1:0;swE+=((swirl?-4*t:0)-swE)*.02;return (indAt(hdg,lat,phiNow(),lamNow())+swE+360)%360}
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="kv" id="da-k"></div><p class="formula" id="da-f" style="font-size:13px"></p>
  <div class="fig eng"><svg id="da-v" viewBox="0 0 360 190" role="img" aria-label="Field vectors in the card plane"></svg></div>
  <p class="legend">Top view of the card plane (nose up). <span style="color:#3fc8f4">Cyan</span>: horizontal field H as seen by the card. <span style="color:#e27af0">Magenta</span>: the part of the vertical field Z that the tilted card sees (Z sin bank towards the low wing, or Z sin tilt along the nose). <span style="color:#44e07f">Green</span>: their sum: the magnet points here, so the card reads the wrong heading.</p>
  <div class="ctls" id="da-c"></div><div class="graph" id="da-g"></div><p class="say" id="da-say">Ideal pendulous card: real compasses are damped by the liquid and the card hits its stop at about 18\u00b0 of tilt, so values are indicative.</p><div class="card" id="da-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const ak=av.querySelector('#da-k'),afm=av.querySelector('#da-f'),avv=av.querySelector('#da-v'),ag_=av.querySelector('#da-g'),asay=av.querySelector('#da-say'),apc=av.querySelector('#da-pc');
  const ac=av.querySelector('#da-c');
  const sG=U.slider(ac,{label:'Acceleration (longitudinal)',min:.05,max:.3,step:.01,val:ag,fmt:v=>v.toFixed(2)+' g',on:v=>{ag=v}});
  const sS=U.seg(ac,{label:'Liquid swirl in turns',opts:[['0','Off'],['1','On (+4\u00b0 lag)']],val:'0',on:v=>{swirl=v==='1'}});
  const sV=U.seg(ac,{label:'Graph',opts:[['hdg','Error vs heading'],['lat','Error on N vs latitude']],val:'hdg',on:v=>{gview=v;graph()}});
  function arrow(x1,y1,x2,y2,c,w){const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);if(L<3)return'';const h=Math.min(9,L*.4);
   return`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" style="stroke:${c};stroke-width:${w};fill:none"/><path d="M${x2.toFixed(1)} ${y2.toFixed(1)} L${(x2-h*Math.cos(a-.45)).toFixed(1)} ${(y2-h*Math.sin(a-.45)).toFixed(1)} L${(x2-h*Math.cos(a+.45)).toFixed(1)} ${(y2-h*Math.sin(a+.45)).toFixed(1)}Z" style="fill:${c}"/>`}
  function vec(){const F=fld(lat),r=hdg*rad,ph=phiNow(),lm=lamNow();
   const hx=F.H*Math.cos(r)*Math.cos(lm*rad),hy=-F.H*Math.sin(r)*Math.cos(ph*rad),zx=F.Z*Math.sin(lm*rad),zy=F.Z*Math.sin(ph*rad);
   const cx=150,cy=98,k=Math.min(3.2,76/Math.max(1,Math.hypot(hx+zx,hy+zy),Math.hypot(hx,hy)));let s=`<circle cx="${cx}" cy="${cy}" r="82" style="fill:#0a111b;stroke:#22304a"/>`;
   s+=`<path d="M${cx} ${cy-80} V${cy+80} M${cx-80} ${cy} H${cx+80}" style="stroke:#1e2b40;stroke-dasharray:3 4"/>`;
   s+=`<path d="M${cx} ${cy-92} l-7 12 h14z" style="fill:#ffd54a"/><text class="lbl2" x="${cx+10}" y="${cy-80}">nose</text>`;
   const P=(x,y)=>[cx+y*k,cy-x*k];
   const [h2x,h2y]=P(hx,hy),[z2x,z2y]=P(hx+zx,hy+zy),[o2x,o2y]=P(0,0);
   s+=arrow(o2x,o2y,h2x,h2y,'#3fc8f4',3);
   if(Math.hypot(zx,zy)>.3)s+=arrow(h2x,h2y,z2x,z2y,'#e27af0',3);
   s+=arrow(o2x,o2y,z2x,z2y,'#44e07f',2.2);
   const e=dif(indAt(hdg,lat,ph,lm),hdg);
   s+=`<text x="262" y="30" style="font:700 12px B612,sans-serif;fill:#8d9cb2">dip ${Math.round(F.dip)}\u00b0</text>`;
   s+=`<text x="262" y="50" style="font:700 12px B612,sans-serif;fill:#3fc8f4">H ${Math.abs(F.H).toFixed(0)} \u00b5T</text>`;
   s+=`<text x="262" y="70" style="font:700 12px B612,sans-serif;fill:#e27af0">Z ${F.Z.toFixed(0)} \u00b5T</text>`;
   s+=`<text x="262" y="96" style="font:700 12px B612,sans-serif;fill:#e6edf6">${ph?'bank '+Math.abs(ph)+'\u00b0':lm?'tilt '+Math.abs(lm).toFixed(1)+'\u00b0':'level'}</text>`;
   s+=`<text x="262" y="122" style="font:700 12px B612,sans-serif;fill:#44e07f">error</text><text x="262" y="144" style="font:700 20px 'B612 Mono',monospace;fill:#44e07f">${e>=0?'+':'\u2212'}${Math.abs(e).toFixed(0)}\u00b0</text>`;
   s+=`<text x="262" y="170" style="font:400 10.5px B612,sans-serif;fill:#8d9cb2">${Math.abs(lat)<2?'no Z: no error':'(static, ideal)'}</text>`;
   avv.innerHTML=s}
  function graph(){const W=ag_.clientWidth,Hh=ag_.clientHeight;if(!W)return;const l=40,r=W-10,tp=24,b=Hh-46;let s='';
   const mx=60,ys=v=>(tp+b)/2-(b-tp)/2*Math.max(-mx,Math.min(mx,v))/mx;
   for(let v=-60;v<=60;v+=20)s+=`<path d="M${l} ${ys(v)} H${r}" style="stroke:${v===0?'#5d6f88':'#1e2b40'}"/><text class="lbl2" x="${l-5}" y="${ys(v)+4}" text-anchor="end">${v>0?'+':''}${v}</text>`;
   const line=(fx,n,x0,x1,xs)=>{let d='';for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n;d+=(i?'L':'M')+xs(x).toFixed(1)+' '+ys(fx(x)).toFixed(1)}return d};
   const lam=Math.atan(ag)/rad;
   if(gview==='hdg'){const xs=h=>l+(r-l)*h/360;
    for(let h=0;h<=360;h+=90)s+=`<text class="lbl2" x="${xs(h)}" y="${b+14}" text-anchor="middle">${['N','E','S','W','N'][h/90]}</text>`;
    s+=`<path d="${line(h=>dif(indAt(h,lat,bank,0),h),120,0,360,xs)}" style="fill:none;stroke:#44e07f;stroke-width:${act==='right'?3.2:1.8}"/>`;
    s+=`<path d="${line(h=>dif(indAt(h,lat,-bank,0),h),120,0,360,xs)}" style="fill:none;stroke:#44e07f;stroke-width:1.4;stroke-dasharray:5 4;opacity:${act==='left'?1:.7}"/>`;
    s+=`<path d="${line(h=>dif(indAt(h,lat,0,lam),h),120,0,360,xs)}" style="fill:none;stroke:#ffb23f;stroke-width:${act==='acc'?3.2:1.8}"/>`;
    s+=`<path d="${line(h=>dif(indAt(h,lat,0,-lam),h),120,0,360,xs)}" style="fill:none;stroke:#ffb23f;stroke-width:1.4;stroke-dasharray:5 4"/>`;
    const e=dif(ind,hdg);s+=`<circle cx="${xs(hdg)}" cy="${ys(e)}" r="6" style="fill:#fff;stroke:#3fc8f4;stroke-width:3"/>`;
    s+=`<text class="lbl2" x="${l}" y="15">compass error \u00b0 vs heading at ${Math.abs(lat)}\u00b0${lat<0?'S':'N'} (+ = reads high)</text>`;
    s+=`<text class="lbl2" x="${l}" y="${b+29}"><tspan style="fill:#44e07f">\u2014 right turn ${bank}\u00b0</tspan>  <tspan style="fill:#44e07f">- - left</tspan>  <tspan style="fill:#ffb23f">\u2014 accel ${ag.toFixed(2)} g</tspan>  <tspan style="fill:#ffb23f">- - decel</tspan></text>`;
    s+=`<text class="lbl2" x="${l}" y="${b+41}">dot = now (live compass, includes card lag)</text>`}
   else{const xs=v=>l+(r-l)*(v+60)/120;
    for(let v=-60;v<=60;v+=30)s+=`<text class="lbl2" x="${xs(v)}" y="${b+14}" text-anchor="middle">${Math.abs(v)}${v<0?'S':v>0?'N':''}</text>`;
    [[10,'#5d6f88'],[20,'#8d9cb2'],[30,'#c9d3e0']].forEach(([B,c])=>{s+=`<path d="${line(la=>dif(indAt(0,la,B,0),0),120,-60,60,xs)}" style="fill:none;stroke:${c};stroke-width:1.3;stroke-dasharray:4 3"/>`});
    s+=`<path d="${line(la=>dif(indAt(0,la,bank,0),0),120,-60,60,xs)}" style="fill:none;stroke:#44e07f;stroke-width:3"/>`;
    s+=`<circle cx="${xs(lat)}" cy="${ys(dif(indAt(0,lat,bank,0),0))}" r="6" style="fill:#fff;stroke:#44e07f;stroke-width:3"/>`;
    s+=`<text class="lbl2" x="${l}" y="15">error on heading N, right turn (\u2212 = lags)</text>`;
    s+=`<text class="lbl2" x="${l}" y="${b+29}"><tspan style="fill:#44e07f">\u2014 bank ${bank}\u00b0</tspan>  grey dashed: 10/20/30\u00b0 bank</text>`;
    s+=`<text class="lbl2" x="${l}" y="${b+41}">NH lags through N; SH the sign flips; equator 0</text>`}
   ag_.innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}">${s}</svg>`}
  function advPaint(){const F=fld(lat),ph=phiNow(),lm=lamNow(),crit=90-Math.abs(F.dip);
   ak.innerHTML=`<div><small>Dip</small><b>${Math.round(F.dip)}<i>\u00b0</i></b></div><div><small>Critical bank</small><b class="${bank>crit?'dn':''}">${Math.round(crit)}<i>\u00b0</i></b></div><div><small>Model error</small><b>${(e=>(e>=0?'+':'\u2212')+Math.abs(e).toFixed(0))(dif(indAt(hdg,lat,ph,lm),hdg))}<i>\u00b0</i></b></div>`;
   afm.innerHTML=`tan dip = 2 tan lat \u2192 dip ${F.dip.toFixed(0)}\u00b0, tan dip = ${Math.tan(F.dip*rad).toFixed(2)}<br>${lm?`acc: ind = atan2(sin\u03c8, cos\u03c8\u00b7cos\u03bb + tan dip\u00b7sin\u03bb), \u03bb = atan(${ag.toFixed(2)}) = ${Math.abs(lm).toFixed(1)}\u00b0`:`turn: ind = atan2(sin\u03c8\u00b7cos\u03c6 \u2212 tan dip\u00b7sin\u03c6, cos\u03c8)`}<br>\u03c8 = ${n3(hdg)}\u00b0 \u2192 ind = <span style="color:#44e07f">${n3(indAt(hdg,lat,ph,lm))}\u00b0</span>${bank>crit&&ph?` <span style="color:#ff5a50">bank > 90\u2212dip: hang-up on E/W</span>`:''}`;
   vec();graph()}
  let tk=0;U.loop(dt=>{if(!root.classList.contains('adv-on'))return;tk+=dt;if(tk>.1){tk=0;advPaint()}});
  U.observe(ag_,graph);
  const PC=[
   {q:'50\u00b0N, steady on 090, you accelerate at 0.1 g. The compass...',o:['Reads less (apparent turn N)','Reads more (apparent turn S)','Stays on 090'],k:0,run:()=>api.advAcc(),why:'The card tilts and Z pulls the north end down towards the nose: about \u221213\u00b0. On E/W headings: Accelerate = North (NH).'},
   {q:'50\u00b0N, 15\u00b0 bank turn to the right through 360. Compared with the real heading the compass...',o:['Lags (reads less)','Leads (reads more)','Is correct on N'],k:0,run:()=>api.advTurn(),why:'Z sin(bank) points to the low wing and drags the north end into the turn: the card turns less than the aircraft. Undershoot North: roll out early.'},
   {q:'Now 40\u00b0S, same right turn through 180 (south). The compass...',o:['Lags (reads less)','Leads (reads more)','No error'],k:0,run:()=>api.advSH(),why:'In the SH Z points up: everything flips. Through SOUTH (the nearer pole) the compass now lags: undershoot South.'},
   {q:'At the magnetic equator, turning through north with 25\u00b0 bank. Turning error?',o:['About zero','Large lag','Large lead'],k:0,run:()=>api.advEq(),why:'Dip 0\u00b0, Z = 0: the tilted card sees only H. No turning or acceleration error.'}];
  let pi=0;
  function card(){const c=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${x}</button>`).join('')}</div><p class="legend" id="da-why"></p><button type="button" class="btn" id="da-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===c.k)x.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    apc.querySelector('#da-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   apc.querySelector('#da-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=(h,la)=>{clr();sA.set('steady');sB.set(15);sL.set(la);sH.set(h);hdg=h;ind=h};
  const up=()=>U.later(()=>root.scrollIntoView({behavior:'smooth',block:'start'}),100);
  const api={
   advAcc(){base(90,50);sG.set(.1);sV.set('hdg');swirl=false;sS.set('0');up();L(()=>sA.set('acc'),500);L(()=>sA.set('steady'),6000);asay.innerHTML='0.1 g on 090 at 50\u00b0N: the card tilts ~5.7\u00b0, Z sin(tilt) adds to the nose-direction field and the magnet swings: the compass reads about 077 (apparent turn north).'},
   advTurn(){base(300,50);sV.set('hdg');swirl=false;sS.set('0');up();L(()=>sA.set('right'),400);L(()=>sA.set('steady'),30400);asay.innerHTML='Right turn, 15\u00b0 bank at 50\u00b0N from 300 through north: watch the dot ride the green curve. Biggest lag on north (~31\u00b0 ideal), none on east.'},
   advSH(){base(120,-40);sV.set('hdg');up();L(()=>sA.set('right'),400);L(()=>sA.set('steady'),30400);asay.innerHTML='40\u00b0S: Z points UP. Turning right through south the compass lags: in the SH it is undershoot SOUTH, overshoot north.'},
   advEq(){base(330,0);sB.set(25);sV.set('lat');up();L(()=>sA.set('right'),400);L(()=>sA.set('steady'),20400);asay.innerHTML='Magnetic equator: no vertical field, so tilting the card changes nothing. On the latitude graph the error crosses zero at 0\u00b0.'},
   mode(on){if(!on){sG.set(.1);sS.set('0');swirl=false;swE=0;sV.set('hdg')}else advPaint();U.observe(ag_,graph)},
   acc(){base(270,50);L(()=>sA.set('acc'),600);L(()=>{sA.set('steady');sH.set(45);hdg=45;ind=45},3200);L(()=>sA.set('acc'),3800);L(()=>sA.set('dec'),6500)},
   turn(){base(330,50);L(()=>sA.set('right'),500);L(()=>sA.set('steady'),10500)},
   roll(){base(90,50);sB.set(10);L(()=>sA.set('left'),400);L(()=>sA.set('steady'),30200)},
   taxi(){base(240,50);L(()=>sA.set('right'),400);L(()=>sA.set('steady'),10400)}
  };
  return api;
 }
});
}
