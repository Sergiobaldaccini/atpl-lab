/* 022-08-02 \u00b7 Yaw damper: senses yaw rate with a rate gyro (sensitive axis = vertical/yaw axis) or the IRS; a Dutch-roll
   (band-pass) filter removes the steady yaw rate of a turn so only the oscillating part (yaw rate NOT constant) produces
   rudder orders. Acts on the RUDDER only, in series: orders are added to those of the pilot/AP and the pedals do NOT move.
   Works in manual and automatic flight. Purpose: damp Dutch roll (coupled roll + yaw oscillation, worse at high altitude /
   high TAS -> MEL altitude limit when inoperative). Not designed to coordinate turns. Indicator shows YD action on the
   rudder. Indicative dynamics. */
{
const U=ATPL.U;
ATPL.add({id:'tr-yd',subj:'022',sub:'022-08-02',n:2,adv:true,
 title:'Yaw damper and Dutch roll',
 short:'Rate gyro + Dutch-roll filter drive the rudder in series: Dutch roll is damped, steady turns and pilot pedal inputs are left alone, pedals do not move',
 weight:'~30%',
 expl:'<b>Dutch roll</b> is a swinging motion where the aircraft yaws and rolls together, left-right-left, getting worse at high altitude. The <b>yaw damper</b> stops it. A <b>rate gyro</b> (or the IRS) measures how fast the nose is yawing. A <b>Dutch-roll filter</b> throws away the steady yaw rate of a normal turn and keeps only the back-and-forth part. The computer then moves the <b>rudder</b> against it. Its orders are <b>added</b> to the pilot\u2019s or autopilot\u2019s rudder orders, so the <b>pedals do not move</b>. It works in manual flight and with the autopilot.',
 traps:[
  {q:'The yaw damper moves the RUDDER only, with the yaw rate (from a rate gyro or the IRS) as input. Rudder pedals do NOT move (no feedback to the pedals).',
   a:'<span class="no">Trap:</span> ailerons, roll trim, Mach number as input. The yaw-damper indicator shows the damper\u2019s action on the rudder.',
   show:s=>s.dutch()},
  {q:'Rudder orders are sent only when the yaw rate is NOT constant (it oscillates). The Dutch-roll filter separates the Dutch-roll yaw from the steady yaw of a turn.',
   a:'So a steady, correctly flown turn produces no damper action, and the damper is not there to coordinate a slipping turn.',
   show:s=>s.turn()},
  {q:'Yaw damper orders are ADDED to the rudder orders from the pilot or AP; deliberate pedal inputs are not cancelled.',
   a:'It operates in manual AND automatic flight. On many aircraft it is part of the AP yaw channel but works without the AP.',
   show:s=>s.pedal()},
  {q:'Dutch roll = coupled roll and yaw oscillation, worst at high altitude and high TAS. Yaw damper inoperative: MEL may limit the maximum altitude.',
   a:'The damper increases the damping ratio of the Dutch roll (it improves directional damping at high TAS).',
   show:s=>s.alt()},
  {adv:true,q:'The washout filter is a high-pass filter (time constant a few seconds): it passes the oscillating Dutch-roll yaw rate (~0.15 Hz) and blocks a steady yaw rate. Without it the damper would hold rudder against every steady turn.',
   a:'Same idea as the simple \u201cDutch-roll filter\u201d: the damper reacts to a CHANGING yaw rate, never to a constant one.',
   show:s=>s.advWash()},
  {adv:true,q:'The yaw damper adds DAMPING to the Dutch roll (damping ratio from ~0.03 to ~0.3 at cruise) but hardly changes its period (~6\u20137 s for a large jet at cruise).',
   a:'On the s-plane the Dutch-roll pole moves LEFT (more damped) at almost the same height (same frequency).',
   show:s=>s.advGain()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="yd-f" viewBox="0 0 360 220" role="img" aria-label="Yaw damper"></svg></div>
  <div class="kv" id="yd-k"></div><p class="say" id="yd-say"></p><div class="ctls" id="yd-c"></div>`;
  const f=root.querySelector('#yd-f'),k=root.querySelector('#yd-k'),say=root.querySelector('#yd-say');
  let yd=true,turn=0,ped=0,alt=35,beta=0,bd=0,r=0,yawC=0,rud=0,hist=[],t=0,msg='',filt=0;
  function step(dt){t+=dt;
   const w=2.2,damp0=alt>25?0.02:0.12;
   // steady yaw rate in a turn (deg/s) and Dutch-roll mode on sideslip beta
   const steady=turn*0.08;
   filt+=(r-filt)*Math.min(1,dt*1.0);                        // low-pass = steady part
   const osc=bd*4;                                          // Dutch-roll part
   const ydCmd=yd?Math.max(-8,Math.min(8,-osc*2.2)):0;
   rud=ped+ydCmd;
   const acc=-w*w*beta-2*damp0*w*bd+(yd?-osc*1.6:0)+ped*0.05;
   bd+=acc*dt;beta+=bd*dt;
   r=steady+bd*4;
   hist.push([t,r]);if(hist.length>300)hist.shift();
   yawC=ydCmd;
  }
  function draw(dt){if(isA())stepA(dt);else step(dt);
   let s='';
   // top view aircraft
   const cx=80,cy=80;
   s+=`<g transform="translate(${cx} ${cy}) rotate(${(beta*12).toFixed(1)})"><path d="M0 -40L6 -10L42 6V12L6 6L4 30L14 38V42H-14V38L-4 30L-6 6L-42 12V6L-6 -10Z" style="fill:var(--ink)" transform="rotate(0)"/><g transform="translate(0 40) rotate(${(-rud*3).toFixed(1)})"><path d="M0 0v14" style="stroke:var(--hot);stroke-width:4;stroke-linecap:round"/></g></g>`;
   s+=`<text class="lbl2" x="6" y="148">rudder \u25b6 orange</text>`;
   // pedals
   s+=`<text class="lbl2" x="6" y="168">rudder pedals</text><rect x="14" y="${176-ped*1.5}" width="22" height="10" rx="3" style="fill:var(--mute)"/><rect x="48" y="${176+ped*1.5}" width="22" height="10" rx="3" style="fill:var(--mute)"/>`;
   s+=`<text class="lbl2" x="6" y="208">${Math.abs(ped)<0.5?'pedals still: the damper does not move them':'pilot pressing the pedal'}</text>`;
   // yaw rate trace
   const gx=160,gy=20,gw=194,gh=110;
   s+=`<text class="lbl2" x="${gx}" y="14">yaw rate (rate gyro)</text><rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" style="fill:var(--bg);stroke:var(--line)"/><line x1="${gx}" y1="${gy+gh/2}" x2="${gx+gw}" y2="${gy+gh/2}" style="stroke:var(--line)"/>`;
   if(hist.length>1){const t0=hist[0][0],tm=Math.max(8,t-t0);s+=`<path d="${hist.map((p,i)=>(i?'L':'M')+(gx+(p[0]-t0)/tm*gw).toFixed(1)+' '+(gy+gh/2-Math.max(-50,Math.min(50,p[1]*14))).toFixed(1)).join('')}" style="fill:none;stroke:var(--cold);stroke-width:2"/>`}
   // YD indicator
   s+=`<text class="lbl2" x="${gx}" y="152">yaw damper indicator</text><rect x="${gx}" y="160" width="${gw}" height="12" rx="6" style="fill:var(--line)"/><rect x="${gx+gw/2-2+Math.min(0,yawC*10)}" y="160" width="${Math.abs(yawC*10)+4}" height="12" rx="4" style="fill:var(--hot)"/>`;
   s+=`<text class="lbl" x="${gx}" y="200" style="fill:${yd?'var(--good)':'var(--bad)'}">YAW DAMPER ${yd?'ON':'OFF'} \u00b7 ${alt>25?'high altitude':'low altitude'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Yaw rate</small><b>${r.toFixed(1)}<i>\u00b0/s</i></b></div><div><small>Sideslip</small><b>${(beta*10).toFixed(1)}<i>\u00b0</i></b></div><div><small>YD rudder</small><b>${yawC.toFixed(1)}<i>\u00b0</i></b></div>`;
   say.innerHTML=msg||(yd?'Yaw damper on: only the oscillating part of the yaw rate moves the rudder.':'Yaw damper off: the Dutch roll keeps swinging, rolling and yawing together.')}
  const c=root.querySelector('#yd-c');
  const sY=U.seg(c,{label:'Yaw damper',opts:[['1','On'],['0','Off']],val:'1',on:v=>{yd=v==='1'}});
  const gust=document.createElement('button');gust.className='btn';gust.type='button';gust.textContent='Gust: start a Dutch roll';c.appendChild(gust);
  gust.addEventListener('click',()=>{bd+=0.8});
  const sT=U.slider(c,{label:'Steady turn (bank)',min:-30,max:30,val:0,fmt:v=>v?(v>0?'R ':'L ')+Math.abs(v)+'\u00b0':'level',on:v=>{turn=v}});
  const sP=U.slider(c,{label:'Pilot rudder pedal',min:-10,max:10,val:0,fmt:v=>v,on:v=>{ped=v}});
  const sA=U.seg(c,{label:'Altitude',opts:[['35','FL350'],['10','FL100']],val:'35',on:v=>{alt=+v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sY.set('1');sT.set(0);sP.set(0);sA.set('35');beta=0;bd=0;filt=0;r=0;resetA()};
  // ---------- ADVANCED MODE ----------
  // Dutch roll treated as a 2nd-order mode on the yaw/sideslip oscillation x (deg):
  //   x'' + 2 zeta0 wn x' + wn^2 x = Nd * delta_rudder      (indicative linear model)
  // Rate gyro senses r = r_turn + x'. Washout (high-pass) filter H(s) = tau s/(tau s + 1), tau 3 s
  // (MathWorks/Etkin B747 yaw-damper example: Dutch roll at cruise ~ -0.033 +/- 0.947j -> period 6.6 s, zeta ~0.035;
  //  washout s/(s+0.333) i.e. tau 3 s). YD order delta = -K * r_washed, clamped to series authority +/-5 deg (indicative).
  // Added damping: delta(2 zeta wn) = Nd*K*Re(H(j wd)), Re(H) = (w tau)^2/(1+(w tau)^2) ~0.89 at 0.95 rad/s.
  // Steady turn yaw rate r = g tan(bank)/V (TAS 250 m/s at FL350, 150 m/s at FL100). Roll coupling: bank oscillation
  // = Rphi * x lagging ~90 deg (phi/beta ratio larger at altitude, indicative 2.0 vs 1.0) -> the nose traces an ellipse.
  const isA=()=>root.classList.contains('adv-on');
  const Nd=0.5,TAU=3,AUTH=5;
  const AP=a=>a>25?{wn:0.95,z0:0.035,V:250,R:2.0}:{wn:1.3,z0:0.12,V:150,R:1.0};
  let K=1,wash=1,x=0,v=0,lp=0,rw=0,ph=0,ah=[],trail=[];
  function zeta(){const p=AP(alt),w=p.wn,re=wash?(w*TAU)**2/(1+(w*TAU)**2):1;return Math.min(0.98,p.z0+(yd?Nd*K*re:0)/(2*w))}
  function stepA(dt){t+=dt;const p=AP(alt);
   if(bd){v+=bd*4;bd=0}
   const rs=9.81*Math.tan(turn*Math.PI/180)/p.V*180/Math.PI;
   const rt=rs+v;lp+=(rt-lp)*Math.min(1,dt/TAU);rw=wash?rt-lp:rt;
   const dy=yd?Math.max(-AUTH,Math.min(AUTH,-K*rw)):0;
   const a=-2*p.z0*p.wn*v-p.wn*p.wn*x+Nd*(dy+ped*0.3);
   v+=a*dt;x+=v*dt;
   ph=p.R*(-v/p.wn);
   r=rt;beta=x/10;yawC=dy;rud=ped+dy;
   hist.push([t,r]);if(hist.length>300)hist.shift();
   ah.push([t,rt,rw,dy,ph]);while(ah.length&&t-ah[0][0]>20)ah.shift();
   trail.push([x,ph]);if(trail.length>160)trail.shift()}
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="fig eng"><svg id="ya-w" viewBox="0 0 360 150" role="img" aria-label="Pilot view of the Dutch roll"></svg></div>
  <div class="kv" id="ya-k"></div><p class="formula" id="ya-f" style="font-size:13px;line-height:1.5"></p>
  <div class="ctls" id="ya-c"></div>
  <div class="graph" id="ya-g1" style="height:220px"></div>
  <div class="graph" id="ya-g2" style="height:230px"></div>
  <div class="graph" id="ya-g3" style="height:180px"></div>
  <div class="card" id="ya-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const aw=av.querySelector('#ya-w'),ak=av.querySelector('#ya-k'),af=av.querySelector('#ya-f'),ac=av.querySelector('#ya-c'),g1=av.querySelector('#ya-g1'),g2=av.querySelector('#ya-g2'),g3=av.querySelector('#ya-g3'),apc=av.querySelector('#ya-pc');
  const sG=U.slider(ac,{label:'Yaw damper gain K (deg rudder per deg/s)',min:0,max:3,step:0.1,val:1,fmt:v=>v.toFixed(1),on:v=>{K=v}});
  const sW=U.seg(ac,{label:'Washout filter (removes steady yaw rate)',opts:[['1','In'],['0','Bypassed']],val:'1',on:v=>{wash=+v}});
  function window_(){const cx=180,cy=78;let s=`<defs><clipPath id="ya-cl"><rect x="0" y="0" width="360" height="150" rx="10"/></clipPath></defs><g clip-path="url(#ya-cl)"><g transform="rotate(${(-ph*3).toFixed(2)} ${cx} ${cy}) translate(${(-x*8).toFixed(1)} 0)"><rect x="-400" y="-300" width="1160" height="${300+cy}" fill="#1d4f7a"/><rect x="-400" y="${cy}" width="1160" height="300" fill="#5a3d22"/><line x1="-400" y1="${cy}" x2="760" y2="${cy}" stroke="#fff" stroke-width="1.5"/>`;
   for(let i=-6;i<=6;i++)s+=`<line x1="${cx+i*40}" y1="${cy-4}" x2="${cx+i*40}" y2="${cy+4}" stroke="#fff"/>`;
   s+=`</g>`;
   s+=`<polyline fill="none" stroke="#ffb23f" stroke-width="1.5" stroke-opacity=".8" points="${trail.map(([a,b])=>(cx+a*8).toFixed(1)+','+(cy-b*3).toFixed(1)).join(' ')}"/>`;
   s+=`<path d="M${cx-60} ${cy}h40l8 8l8-8h8l8 8l8-8h40" fill="none" stroke="#ffb23f" stroke-width="3" transform="translate(${(x*8).toFixed(1)} ${(-ph*3).toFixed(1)})"/>`;
   s+=`<rect x="6" y="6" width="190" height="34" rx="6" fill="#0a111b" fill-opacity=".75"/><text x="12" y="20" fill="#e6edf6" font-size="11" font-family="B612,sans-serif">pilot view: nose yaw + bank</text><text x="12" y="34" fill="#ffb23f" font-size="10.5" font-family="B612,sans-serif">amber trail = nose path (ellipse)</text></g>`;
   aw.innerHTML=s}
  const f2=(v,d=2)=>v.toFixed(d);
  function advPaint(){const p=AP(alt),z=zeta(),wd=p.wn*Math.sqrt(1-z*z),T=2*Math.PI/wd,half=z>0.001?Math.log(2)/(2*Math.PI*z/Math.sqrt(1-z*z)):99,re=(p.wn*TAU)**2/(1+(p.wn*TAU)**2);
   ak.innerHTML=`<div><small>Natural freq &omega;n</small><b>${f2(p.wn)}<i>rad/s</i></b></div><div><small>Period</small><b>${f2(T,1)}<i>s</i></b></div><div><small>Damping &zeta;</small><b class="${z<0.1?'dn':''}">${f2(z)}</b></div>
   <div><small>Cycles to &frac12; amp.</small><b class="${half>1.5?'dn':''}">${half>20?'>20':f2(half,1)}</b></div><div><small>Washed signal</small><b>${f2(rw,1)}<i>&deg;/s</i></b></div><div><small>Bank swing</small><b>${f2(Math.abs(ph),1)}<i>&deg;</i></b></div>`;
   af.innerHTML=`&delta;rudder(YD) = &minus;K &middot; washout(r) = &minus;${f2(K,1)} &middot; ${f2(rw,2)} = <span style="color:#ffb23f">${f2(yawC,2)}&deg;</span> (limit &plusmn;${AUTH}&deg;)<br>washout H(s) = &tau;s/(&tau;s+1), &tau; = ${TAU} s &rarr; |H| at Dutch roll ${f2(p.wn/(2*Math.PI),2)} Hz &asymp; ${f2(Math.sqrt(re),2)}, at a steady turn = 0<br>&zeta; = &zeta;0 + N&delta;&middot;K&middot;Re(H)/(2&omega;n) = ${f2(p.z0,3)} + ${yd?f2(Nd*K*(wash?re:1)/(2*p.wn),3):'0 (YD off)'} = <span style="color:${z<0.1?'#ff5a50':'#44e07f'}">${f2(z)}</span><br><span style="color:#8d9cb2;font-weight:400">period = 2&pi;/(&omega;n&radic;(1&minus;&zeta;&sup2;)) \u00b7 cycles to half = ln2&middot;&radic;(1&minus;&zeta;&sup2;)/(2&pi;&zeta;) \u00b7 values indicative, large jet ${alt>25?'FL350 ~M0.8':'FL100'}</span>`}
  const svgW=g=>[g.clientWidth||340,g.clientHeight||200];
  const gl=(x1,y1,x2,y2,c,d)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}"${d?` stroke-dasharray="${d}"`:''}/>`;
  const tx=(x,y,s,c,a)=>`<text x="${x}" y="${y}" fill="${c||'#8d9cb2'}" font-size="10"${a?` text-anchor="${a}"`:''}>${s}</text>`;
  function graphs(){const p=AP(alt);
   // 1. time history 20 s
   {const[w,H]=svgW(g1),l=30,r_=8,tp=14,b=26,W=w-l-r_,Hh=H-tp-b,X=tt=>l+W*(1-(t-tt)/20),Y=v=>tp+Hh/2-Math.max(-1,Math.min(1,v/8))*Hh/2;
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif">`;
    for(const v of [-8,-4,0,4,8])s+=gl(l,Y(v),l+W,Y(v),v?'#1e2b40':'#33445f')+tx(l-4,Y(v)+4,v,0,'end');
    for(let k=0;k<=20;k+=5)s+=tx(l+W*k/20,tp+Hh+12,k-20+'s',0,'middle');
    const pl=(i,c,d)=>ah.length>1?`<polyline fill="none" stroke="${c}" stroke-width="2"${d?` stroke-dasharray="${d}"`:''} points="${ah.map(q=>X(q[0]).toFixed(1)+','+Y(q[i]).toFixed(1)).join(' ')}"/>`:'';
    s+=pl(4,'#44e07f','4 3')+pl(1,'#3fc8f4')+pl(2,'#e27af0')+pl(3,'#ffb23f');
    s+=tx(l,H-2,'<tspan fill="#3fc8f4">yaw rate \u00b0/s</tspan> \u00b7 <tspan fill="#e27af0">after washout</tspan> \u00b7 <tspan fill="#ffb23f">YD rudder \u00b0</tspan> \u00b7 <tspan fill="#44e07f">bank \u00b0</tspan>');
    g1.innerHTML=s+'</svg>'}
   // 2. s-plane root locus of the Dutch-roll pole vs gain K
   {const[w,H]=svgW(g2),l=30,r_=10,tp=16,b=28,W=w-l-r_,Hh=H-tp-b,X=sg=>l+W*(sg+0.7)/0.8,Y=om=>tp+Hh*(1-om/1.6);
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif">`;
    for(const om of [0.4,0.8,1.2,1.6])s+=gl(l,Y(om),l+W,Y(om),'#1e2b40')+tx(l-4,Y(om)+4,om,0,'end');
    for(const sg of [-0.6,-0.4,-0.2,0])s+=tx(X(sg),tp+Hh+12,sg,0,'middle');
    s+=gl(X(0),tp,X(0),tp+Hh,'#ff5a50','3 3')+tx(X(0)-3,Y(0.15),'unstable \u2192','#ff5a50','end');
    for(const zz of [0.1,0.3,0.5]){const c_=Math.sqrt(1-zz*zz),tm_=Math.min(0.7/zz,1.6/c_);s+=gl(X(0),Y(0),X(-zz*tm_),Y(c_*tm_),'#2b3d5a','2 3')+tx(X(-zz*tm_*0.97)+4,Y(c_*tm_*0.97)+12,'\u03b6 '+zz,'#5d6f8a')}
    const re=wash?(p.wn*TAU)**2/(1+(p.wn*TAU)**2):1;let pts=[];for(let k=0;k<=3.001;k+=0.1){const z=Math.min(.98,p.z0+Nd*k*re/(2*p.wn));pts.push(X(-z*p.wn).toFixed(1)+','+Y(p.wn*Math.sqrt(1-z*z)).toFixed(1))}
    s+=`<polyline fill="none" stroke="#3fc8f4" stroke-width="2" points="${pts.join(' ')}"/>`;
    const z0=p.z0,z=zeta();s+=`<text x="${X(-z0*p.wn)}" y="${Y(p.wn*Math.sqrt(1-z0*z0))+4}" fill="#ff5a50" font-size="14" text-anchor="middle">\u00d7</text>`+tx(X(-z0*p.wn)-6,Y(p.wn)-8,'YD off','#ff5a50','end');
    s+=`<circle cx="${X(-z*p.wn)}" cy="${Y(p.wn*Math.sqrt(1-z*z))}" r="6" fill="#ffb23f" stroke="#0a111b" stroke-width="2"/>`;
    s+=tx(l,H-2,'damping \u03c3 = \u2212\u03b6\u03c9n (1/s) \u2192 left = more damped')+tx(l+2,tp-4,'\u03c9 rad/s');
    g2.innerHTML=s+'</svg>'}
   // 3. washout filter gain vs frequency (log)
   {const[w,H]=svgW(g3),l=30,r_=10,tp=14,b=28,W=w-l-r_,Hh=H-tp-b,lf=f=>Math.log10(f),X=f=>l+W*(lf(f)+3)/3,Y=g=>tp+Hh*(1-g);
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif">`;
    for(const g of [0,0.5,1])s+=gl(l,Y(g),l+W,Y(g),'#1e2b40')+tx(l-4,Y(g)+4,g,0,'end');
    for(const [f,lb] of [[0.001,'0.001'],[0.01,'0.01'],[0.1,'0.1'],[1,'1 Hz']])s+=tx(X(f),tp+Hh+12,lb,0,'middle');
    let pts=[];for(let e=-3;e<=0.001;e+=0.05){const f=10**e,wt=2*Math.PI*f*TAU;pts.push(X(f).toFixed(1)+','+Y(wash?wt/Math.sqrt(1+wt*wt):1).toFixed(1))}
    s+=`<polyline fill="none" stroke="#e27af0" stroke-width="2.5" points="${pts.join(' ')}"/>`;
    const fd=p.wn/(2*Math.PI);s+=gl(X(fd),tp,X(fd),tp+Hh,'#44e07f','3 3')+tx(X(fd)-3,tp+10,'Dutch roll','#44e07f','end');
    s+=tx(X(0.0012),Y(0.12),wash?'steady turn: blocked':'steady turn: passes!',wash?'#3fc8f4':'#ff5a50');
    s+=tx(l,H-2,'washout gain |H| vs frequency (log)');
    g3.innerHTML=s+'</svg>'}}
  let tk=0;U.loop(dt=>{if(!isA())return;window_();tk+=dt;if(tk>.12){tk=0;advPaint();graphs()}});
  let gen=0;const to=(sl,val,ms,done)=>{const g=gen;U.tween(sl.get(),val,ms,q=>{if(g===gen)sl.set(q)},()=>{if(g===gen&&done)done()})};
  const resetA=()=>{x=0;v=0;lp=0;rw=0;ph=0;ah=[];trail=[]};
  const pb=()=>{gen++;base();resetA();sG.set(1);sW.set('1')};
  const PC=[
   {q:'FL350, yaw damper OFF, one gust starts a Dutch roll. How many swings until the amplitude has halved?',o:['about \u00bd','about 3','more than 10'],k:1,run:()=>{pb();sY.set('0');L(()=>{bd+=0.8},300)},why:'\u03b6 is only ~0.035 at high altitude: ln2/(2\u03c0\u00b70.035) \u2248 3 cycles, about 20 s of rolling and yawing. With the damper \u03b6 \u2248 0.3: less than half a cycle.'},
   {q:'Washout filter bypassed, yaw damper ON. You hold a steady 25\u00b0 bank turn. The damper...',o:['does nothing','holds rudder against the turn','adds rudder into the turn'],k:1,run:()=>{pb();sW.set('0');to(sT,25,1500)},why:'Without washout the steady yaw rate of the turn looks like an error: the damper keeps opposing it. The washout filter blocks a constant signal, so turns are left alone.'},
   {q:'You double the yaw damper gain K. The Dutch-roll period...',o:['halves','stays about the same','doubles'],k:1,run:()=>{pb();L(()=>{bd+=0.8},300);L(()=>sG.set(2),2500)},why:'The damper adds damping (the pole moves LEFT on the s-plane), not stiffness: the period changes only by \u221a(1\u2212\u03b6\u00b2), a few %.'},
   {q:'Roughly how long is one Dutch-roll cycle of a large jet at cruise?',o:['~1 s','~6\u20137 s','~60 s'],k:1,run:()=>{pb();sY.set('0');L(()=>{bd+=0.8},300)},why:'\u03c9n \u2248 0.95 rad/s \u2192 period 2\u03c0/0.95 \u2248 6.6 s: slow enough to see, fast and lightly damped enough to be tiring \u2014 hence the damper.'}];
  let pi=0;
  function card(){const c=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((q,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${q}</button>`).join('')}</div><p class="legend" id="ya-why"></p><button type="button" class="btn" id="ya-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(q=>{q.disabled=true;if(+q.dataset.i===c.k)q.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    apc.querySelector('#ya-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   apc.querySelector('#ya-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  const api={
   dutch(){base();sY.set('0');L(()=>{bd+=0.8;msg='Yaw damper OFF at FL350: the Dutch roll keeps going.'},300);L(()=>{sY.set('1');msg='Yaw damper ON: the rudder (not the pedals) moves against the swing \u2014 damped in a few cycles.'},3500)},
   turn(){base();sT.to(25,1500);L(()=>{msg='Steady turn: constant yaw rate \u2014 the filter removes it, the damper does nothing.'},300)},
   pedal(){base();L(()=>{sP.set(6);msg='Pilot presses the pedal on purpose: the damper adds its small orders but does not cancel the pilot.'},300)},
   alt(){base();sY.set('0');sA.set('10');L(()=>{bd+=0.8;msg='FL100, damper off: the Dutch roll dies out by itself.'},300);L(()=>{sA.set('35');beta=0;bd=0;L(()=>{bd+=0.8;msg='FL350, damper off: much less natural damping \u2014 hence the altitude limit if the damper is inoperative.'},200)},3800)},
   advWash(){pb();sW.set('0');msg='Washout BYPASSED, steady 25\u00b0 turn: the damper sees a constant yaw rate and holds rudder against the turn (amber line).';to(sT,25,1500,()=>L(()=>{sW.set('1');msg='Washout IN: the constant yaw rate is filtered out, the YD rudder decays to zero in a few seconds (\u03c4 = 3 s).'},3500))},
   advGain(){pb();sG.set(0);msg='Gain 0: the Dutch-roll pole sits next to the axis (\u03b6 ~0.035), period ~6.6 s.';L(()=>{bd+=0.8},300);L(()=>{sG.set(1);msg='Gain 1: the pole moves LEFT (\u03b6 ~0.3), swings die in less than a cycle; period almost unchanged.'},7000)},
   mode(on){if(!on){K=1;wash=1;sG.set(1,false);sW.set('1',false)}resetA();beta=0;bd=0;r=0;hist=[];U.observe(g1,graphs)}
  };return api;
 }
});
}
