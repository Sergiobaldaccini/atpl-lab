/* 021-06-03 \u00b7 Pressure controller and valves: constant inflow from packs, cabin pressure set by the OUTFLOW valve,
   auto schedule with rate limits, manual mode, positive safety relief and negative (inward) relief valves,
   failures (outflow stuck open/closed, packs off). Mass-balance model, time accelerated \u00d720. Indicative values. */
{
const U=ATPL.U;
const P=h=>14.696*Math.pow(1-6.8756e-6*h,5.2559);
const H=p=>(1-Math.pow(Math.max(.5,p)/14.696,1/5.2559))/6.8756e-6;
const fl=d=>Math.abs(d)>.05?Math.sign(d)*Math.sqrt(Math.abs(d)):d/Math.sqrt(.05); // orifice flow law
const AMAX=4.5,LEAK=.05,KC=.01,DPMAX=7.9,SAFE=8.65,NEG=.5;
// ADVANCED: compressible orifice flow (isentropic nozzle, gamma 1.4): mass flow per area ~ Pup*psi(Pdown/Pup),
// choked (sonic) when Pdown/Pup <= 0.528 so the flow no longer depends on outside pressure. Scaled (0.379) so that
// cruise (10.9 psi cabin, 3.5 psi outside) gives the same flow as the simple law. Units: 1 flow unit = 1 kg/s
// (indicative); KC = 0.01 psi/s per kg/s -> model cabin volume V = R*T/(KC*6895) ~ 1 220 m3 (indicative, large cabin).
const psiF=r=>{r=Math.max(.5283,Math.min(1,r));return Math.sqrt(7*Math.max(0,Math.pow(r,1.4286)-Math.pow(r,1.7143)))};
const cfl=(Pc,Pa)=>{const hi=Math.max(Pc,Pa),lo=Math.min(Pc,Pa),sg=Pc>=Pa?1:-1,d=hi-lo;
 if(d<.05){const h2=lo+.05;return sg*(d/.05)*.379*h2*psiF(lo/h2)}return sg*.379*hi*psiF(lo/hi)};
ATPL.add({id:'pn-press',subj:'021',sub:'021-06-03',n:4,adv:true,
 title:'Pressure controller, outflow valve and relief valves',
 short:'Packs give a constant inflow, the outflow valve sets the pressure; auto and manual modes, safety and negative relief valves, cabin VSI, failures',
 weight:'~25%',
 expl:'Think of the cabin as a bucket with a tap and a drain. The <b>packs</b> are the tap: they push in a roughly <b>constant mass of air</b> to ventilate the cabin. The <b>outflow valve</b> is the drain: the <b>pressure controller</b> opens it more to let the cabin pressure fall (cabin climbs) and closes it to let pressure build (cabin descends). In steady cruise it sits <b>partly open</b> and air flows through continuously. If the controller fails, the pilot selects <b>manual</b> and drives the outflow valve motor directly. Two last-resort valves protect the structure: the <b>safety (positive) relief valve</b> opens if \u0394P gets too high, the <b>negative (inward) relief valve</b> opens if outside pressure becomes higher than cabin pressure.',
 traps:[
  {q:'Cabin pressure is controlled by regulating the air going OUT (the outflow valve), not the air coming in.',
   a:'<span class="no">Trap:</span> inlet valve, pack valve, engine RPM, bleed valves. The pack (flow control) valve keeps the inflow constant for ventilation; the controller moves only the outflow valve.',
   show:s=>s.cruise()},
  {q:'Level flight at constant cabin altitude: the outflow valve is partly open and there is a constant mass flow through the cabin.',
   a:'<span class="no">Trap:</span> \u201cfully closed\u201d or \u201cthe system stops until leaks reduce the pressure\u201d. Fresh air must keep flowing.',
   show:s=>s.cruise()},
  {q:'All outflow valves closed with the packs running \u2192 \u0394P rises to its maximum and the safety (positive) relief valve opens.',
   a:'Same picture as a controller fault that makes the cabin descend in level cruise (cabin VSI shows a descent): \u0394P climbs to the relief setting. Descending the aircraft reduces \u0394P.',
   show:s=>s.fail('closed')},
  {q:'Outflow valve runs fully open in cruise: cabin VSI shows a big climb, cabin altitude rises towards the aircraft altitude, \u0394P falls towards zero; above 10 000 ft the warning comes on.',
   a:'Once the cabin has caught up with the aircraft, the cabin VSI just shows the aircraft\u2019s own rate.',
   show:s=>s.fail('open')},
  {q:'Outside pressure higher than cabin pressure (e.g. fast descent with the cabin sealed and unpressurised) \u2192 the negative (inward) relief valve opens.',
   a:'It lets outside air in so the fuselage is never crushed. <span class="no">Trap:</span> \u201cit closes\u201d or \u201cthe outflow valve opens fully\u201d.',
   show:s=>s.negative()},
  {q:'Manual mode: the pilot drives the outflow valve directly through a separate circuit/motor; it is not limited to fully open or fully closed.',
   a:'Opening it makes the cabin climb and \u0394P decrease; closing it makes the cabin descend and \u0394P increase.',
   show:s=>s.manual()},
  {q:'Cabin VSI reads the cabin\u2019s rate of climb/descent. Falling cabin pressure = cabin rate of CLIMB.',
   a:'The cabin altimeter shows cabin pressure as an altitude; the \u0394P gauge shows cabin minus outside.',
   show:s=>s.fail('packs')},
  {q:'On the ground the outflow valve is fully open (\u0394P \u2248 0). Typical controllers slightly pressurise for take-off and land with the cabin a little below field elevation, then depressurise after touchdown.',
   a:'This avoids pressure bumps in the ears at rotation and at landing. The model below starts and ends at \u0394P \u2248 0.',
   show:s=>s.ground()},
  {adv:true,q:'A bigger leak (e.g. a door seal) does not change the cabin altitude in auto: the controller simply closes the outflow valve further. The cabin starts to climb only when the outflow valve is fully closed and the leaks still let out more air than the packs bring in.',
   a:'Mass balance: dm/dt = inflow \u2212 outflow (valve + leaks). The outflow valve position is the \u201cspare capacity\u201d indicator: nearly closed in cruise = little margin left.',
   show:s=>s.advLeak()},
  {adv:true,q:'Cabin rate comes from the mass imbalance: dPc/dt = (R\u00b7T/V)\u00b7(inflow \u2212 outflow). Inflow > outflow \u2192 cabin pressure rises \u2192 cabin DESCENDS, even with the aircraft level.',
   a:'So a cabin VSI showing a descent in level cruise means more air in than out (outflow valve closing/stuck closed): \u0394P is rising towards the relief setting.',
   show:s=>s.advBal()}
 ],
 build(root){
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];gen++};let gen=0;const to=(sl,v,ms)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)})};
  root.innerHTML=`<div class="fig eng"><svg id="pr-f" viewBox="0 0 360 170" role="img" aria-label="Fuselage with packs, outflow valve and relief valves"></svg></div>
  <div class="kv" id="pr-k"></div><p class="say" id="pr-say"></p><div class="ctls" id="pr-c"></div>`;
  const f=root.querySelector('#pr-f'),k=root.querySelector('#pr-k'),say=root.querySelector('#pr-say');
  let alt=35000,tgtAlt=35000,mode='auto',man='hold',fault='none';
  let comp=false,leak=LEAK,fmul=1,mIn=1,mOut=1,simT=0,hist=[],nextH=0;const FL=(a,b)=>comp?cfl(a,b):fl(a-b);
  let cabT=H(Math.max(P(alt)+DPMAX,P(8000)));
  let Pc=P(cabT),A=.07,vsi=0,relief=0,negv=0,ph=0;
  const sched=a=>a<50?a:H(Math.min(P(0),Math.max(P(8000),P(a)+DPMAX)));
  function step(dt){
   // aircraft
   const r=2500/60; if(Math.abs(tgtAlt-alt)<r*dt)alt=tgtAlt;else alt+=Math.sign(tgtAlt-alt)*r*dt;
   const Pa=P(alt),packs=(fault==='packs'||fault==='sealed')?0:fmul;simT+=dt;
   // controller target with rate limits (500 up / 350 down ft/min)
   const want=sched(alt);
   if(want>cabT)cabT=Math.min(want,cabT+500/60*dt);else cabT=Math.max(want,cabT-350/60*dt);
   if(alt<50)cabT=H(Pa);
   let Aw;
   if(fault==='open')Aw=1;else if(fault==='closed'||fault==='sealed')Aw=0;
   else if(mode==='manual')Aw=Math.max(0,Math.min(1,A+(man==='open'?.03:man==='close'?-.03:0)*dt));
   else{
    if(alt<50)Aw=1;else{
     const Pt=P(cabT),dPt=(P(cabT+1)-Pt)*0; // target pressure
     const desired=-(Pc-Pt)/8; // psi/s
     const need=packs-desired/KC;const q=FL(Pc,Pa);
     Aw=q>0?Math.max(0,Math.min(1,(need/q-leak)/AMAX)):1;
    }}
   A+=Math.max(-.08*dt,Math.min(.08*dt,Aw-A));
   if(fault==='open')A=Math.min(1,A+.5*dt);if(fault==='closed'||fault==='sealed')A=Math.max(0,A-.5*dt);
   const dP=Pc-Pa;
   relief=dP>SAFE?(dP-SAFE)*40:0;
   negv=-dP>NEG?(-dP-NEG)*40:0;
   const out=(AMAX*A+leak)*FL(Pc,Pa)+relief-negv;mIn=packs;mOut=out;
   if(simT>=nextH){nextH=simT+3;hist.push([simT,alt,H(Pc),dP]);if(hist.length>200)hist.shift()}
   const old=Pc;Pc+=KC*(packs-out)*dt;
   const v=(H(Pc)-H(old))/dt*60;vsi+=(v-vsi)*Math.min(1,dt*.8);
  }
  function draw(){
   const Pa=P(alt),dP=Pc-Pa,cab=H(Pc);
   let s='';
   // fuselage
   s+=`<path d="M20 70 Q20 40 60 40 H300 Q345 45 350 70 Q345 95 300 100 H60 Q20 100 20 70Z" style="fill:var(--cold);fill-opacity:${(.08+.5*Math.max(0,Math.min(1,dP/8.6))).toFixed(2)};stroke:var(--ink);stroke-width:2"/>`;
   s+=`<text class="lbl" x="185" y="74" text-anchor="middle">cabin ${U.fmtN(Math.round(cab/10)*10+0)} ft</text>`;
   // packs inflow
   const pk=fault!=='packs'&&fault!=='sealed';
   s+=`<rect x="70" y="118" width="70" height="26" rx="5" style="fill:${pk?'var(--good)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="105" y="135" text-anchor="middle" style="fill:${pk?'#fff':'var(--mute)'}">packs ${pk?'ON':'OFF'}</text>`;
   if(pk){const o=(ph*30)%14;s+=`<line x1="105" y1="118" x2="105" y2="100" style="stroke:var(--cold);stroke-width:5;stroke-dasharray:8 6;stroke-dashoffset:${-o}"/>`}
   s+=`<text class="lbl2" x="105" y="160" text-anchor="middle">constant inflow</text>`;
   // outflow valve at rear (bottom)
   const ox=270,oy=100,ang=-A*80;
   s+=`<rect x="${ox-18}" y="${oy-2}" width="36" height="6" style="fill:var(--bg)"/><g transform="rotate(${ang.toFixed(1)} ${ox-18} ${oy+1})"><rect x="${ox-18}" y="${oy-2}" width="36" height="5" rx="2" style="fill:var(--hot)"/></g>`;
   if(A>.02&&dP>.02){const o=(ph*30*Math.min(1,A*3))%14;s+=`<line x1="${ox}" y1="${oy+6}" x2="${ox+8}" y2="${oy+40}" style="stroke:var(--cold);stroke-width:${2+A*5};stroke-dasharray:8 6;stroke-dashoffset:${-o}"/>`}
   s+=`<text class="lbl2" x="352" y="${oy+52}" text-anchor="end">outflow valve ${Math.round(A*100)}%</text>`;
   // relief valves on top
   s+=`<rect x="200" y="32" width="20" height="9" rx="2" style="fill:${relief>0?'var(--bad)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="210" y="22" text-anchor="middle" style="fill:${relief>0?'var(--bad)':'var(--mute)'}">safety relief${relief>0?' OPEN':''}</text>`;
   s+=`<rect x="120" y="32" width="20" height="9" rx="2" style="fill:${negv>0?'var(--bad)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="120" y="12" text-anchor="middle" style="fill:${negv>0?'var(--bad)':'var(--mute)'}">negative relief${negv>0?' OPEN':''}</text>`;
   if(relief>0)s+=`<path d="M210 32 V8" style="stroke:var(--bad);stroke-width:3;marker-end:none"/>`;
   if(negv>0)s+=`<path d="M130 18 V32" style="stroke:var(--bad);stroke-width:3"/>`;
   s+=`<text class="lbl2" x="10" y="160">time \u00d720</text>`;
   f.innerHTML=s;
   const warn=cab>10000;
   k.innerHTML=`<div><small>Aircraft alt</small><b>${U.fmtN(Math.round(alt/100)*100)}<i>ft</i></b></div><div><small>Cabin alt</small><b class="${warn?'dn':''}">${U.fmtN(Math.round(cab/10)*10+0)}<i>ft</i></b></div><div><small>Cabin VSI</small><b>${Math.round(vsi/10)>0?'+':''}${U.fmtN(Math.round(vsi/10)*10+0)}<i>fpm</i></b></div><div><small>\u0394P</small><b class="${dP>SAFE-.05?'dn':''}">${dP.toFixed(2)}<i>psi</i></b></div><div><small>Outflow valve</small><b>${Math.round(A*100)}<i>% open</i></b></div><div><small>Mode</small><b>${fault!=='none'&&fault!=='packs'?'FAULT':mode.toUpperCase()}</b></div>`;
   let m;
   if(warn)m='<span class="no">CABIN ALTITUDE warning</span> (cabin above 10 000 ft): oxygen masks on, emergency descent. ';else m='';
   if(negv>0)m+='Outside pressure is <b>higher</b> than cabin pressure: the <b>negative (inward) relief valve</b> is open and lets outside air in.';
   else if(relief>0)m+='\u0394P has reached the relief setting: the <b>safety (positive) relief valve</b> is open and dumps air. Cabin stays below the aircraft by the maximum \u0394P.';
   else if(fault==='open')m+='Outflow valve stuck <b>open</b>: air escapes faster than the packs supply it. Cabin pressure falls \u2192 cabin <b>climbs</b>, \u0394P falls.';
   else if(fault==='closed')m+='Outflow valve stuck <b>closed</b>: the packs keep pumping in, nothing goes out (only leaks). Cabin pressure rises \u2192 cabin <b>descends</b>, \u0394P rises.';
   else if(fault==='sealed')m+='Packs off and outflow valve closed: the cabin is sealed at its pressure while the aircraft descends and the outside pressure rises.';
   else if(fault==='packs')m+='Packs off: no inflow. The controller closes the outflow valve, but leaks still let air out: the cabin slowly <b>climbs</b>.';
   else if(alt<50)m+='On the ground: outflow valve fully open, \u0394P \u2248 0.';
   else if(mode==='manual')m+=`Manual: you drive the outflow valve. ${man==='open'?'Opening \u2192 cabin climbs, \u0394P decreases.':man==='close'?'Closing \u2192 cabin descends, \u0394P increases.':'Holding a fixed opening.'}`;
   else if(mode==='auto'&&A<.01&&vsi>150)m+='Outflow valve <b>fully closed</b> but the cabin still climbs: the leaks let out more air than the packs bring in.';
   else if(Math.abs(alt-tgtAlt)>1)m+=`Aircraft ${tgtAlt>alt?'climbing':'descending'}: the controller moves the outflow valve so the cabin follows its schedule at a gentle rate (about 500 fpm up / 300 fpm down).`;
   else m+='Steady: inflow = outflow. The outflow valve is <b>partly open</b>; the cabin is ventilated by a constant mass flow.';
   say.innerHTML=m}
  const c=root.querySelector('#pr-c');
  const sAlt=U.slider(c,{label:'Selected aircraft altitude (climbs/descends at 2500 fpm)',min:0,max:41000,step:1000,val:tgtAlt,fmt:v=>U.fmtN(v)+' ft',on:v=>{tgtAlt=v}});
  const sM=U.seg(c,{label:'Controller mode',opts:[['auto','Auto'],['manual','Manual']],val:'auto',on:v=>{mode=v;man='hold';sMan.set('hold',false)}});
  const sMan=U.seg(c,{label:'Manual outflow valve switch',opts:[['close','Close'],['hold','Hold'],['open','Open']],val:'hold',on:v=>{if(mode!=='manual'){sM.set('manual')}man=v}});
  const sF=U.seg(c,{label:'Failure',opts:[['none','None'],['open','Outflow stuck open'],['closed','Outflow stuck closed'],['packs','Packs off']],val:'none',on:v=>{fault=v}});
  U.loop(dt=>{ph+=dt;const sdt=dt*20,n=Math.ceil(sdt/.1);for(let i=0;i<n;i++)step(sdt/n);draw()});
  const reset=(a=35000)=>{clr();sF.set('none');sM.set('auto');alt=a;tgtAlt=a;sAlt.set(a,false);cabT=sched(a);Pc=P(cabT);A=a<50?1:.07;vsi=0;hist=[];nextH=simT;leak=LEAK;fmul=1;sLk.set(LEAK,false);sFm.set('1',false)};
  // ---------- ADVANCED MODE ----------
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="kv" id="pa-k"></div><p class="formula" id="pa-f" style="font-size:13px;line-height:1.5"></p>
  <div class="ctls" id="pa-c"></div>
  <div class="graph" id="pa-ga" style="height:230px"></div>
  <div class="graph" id="pa-gb" style="height:200px"></div>
  <p class="say" id="pa-say">Advanced: real mass balance. The outflow is a compressible orifice: in cruise it is <b>choked</b> (sonic), so it depends only on cabin pressure and valve area, not on outside pressure.</p>
  <div class="card" id="pa-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const ak=av.querySelector('#pa-k'),af=av.querySelector('#pa-f'),ac=av.querySelector('#pa-c'),ga=av.querySelector('#pa-ga'),gb=av.querySelector('#pa-gb'),asay=av.querySelector('#pa-say'),apc=av.querySelector('#pa-pc');
  const say2=m=>{asay.innerHTML=m};
  const sLk=U.slider(ac,{label:'Leak area (door seals, hull) \u2014 model units',min:0,max:.6,step:.005,val:LEAK,fmt:v=>v.toFixed(3),on:v=>{leak=v}});
  const sFm=U.seg(ac,{label:'Pack flow (inflow)',opts:[['0.8','LO 80 %'],['1','NORM'],['1.2','HI 120 %']],val:'1',on:v=>{fmul=+v}});
  const VOL=Math.round(287*293/(KC*6895)/10)*10;
  function advPaint(){
   const Pa=P(alt),r=Pc>Pa?Pa/Pc:1,ch=Pc>Pa&&r<=.5283&&A+leak>0,dm=mIn-mOut,dPdt=KC*6895*dm;
   ak.innerHTML=`<div><small>Inflow \u1e41in</small><b>${mIn.toFixed(2)}<i>kg/s</i></b></div><div><small>Outflow \u1e41out</small><b>${mOut.toFixed(2)}<i>kg/s</i></b></div><div><small>Pout/Pcab</small><b class="${ch?'':'eq'}">${r.toFixed(2)}<i>${ch?'sonic':'subs.'}</i></b></div>`;
   af.innerHTML=`dm/dt = \u1e41in \u2212 \u1e41out = ${mIn.toFixed(2)} \u2212 ${mOut.toFixed(2)} = <span style="color:${Math.abs(dm)<.005?'#8d9cb2':dm>0?'#44e07f':'#ff5a50'}">${dm>=0?'+':''}${dm.toFixed(3)}</span> kg/s<br>dPc/dt = (R\u00b7T/V)\u00b7dm/dt = ${dPdt>=0?'+':''}${dPdt.toFixed(1)} Pa/s<br><span style="color:#8d9cb2;font-weight:400">R = 287 J/kg\u00b7K, T = 293 K, V \u2248 ${U.fmtN(VOL)} m\u00b3 (model) \u00b7 Pc ${Pc.toFixed(2)} psi, Pout ${Pa.toFixed(2)} psi</span>`}
  function svgW(g){return[g.clientWidth||340,g.clientHeight||200]}
  function graphs(){
   // time history
   {const[w,h]=svgW(ga),l=40,rr=34,t=14,b=24,W=w-l-rr,Hh=h-t-b;const T1=hist.length?hist[hist.length-1][0]:0,T0=T1-600;
    const X=tt=>l+W*(tt-T0)/600,Y=a=>t+Hh*(1-a/42000),Yd=d=>t+Hh*(1-Math.max(-1,d)/10.5);
    let s=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="B612,sans-serif">`;
    for(let a=0;a<=40000;a+=10000)s+=`<line x1="${l}" x2="${l+W}" y1="${Y(a)}" y2="${Y(a)}" stroke="#1e2b40"/><text x="${l-4}" y="${Y(a)+4}" fill="#8d9cb2" font-size="10" text-anchor="end">${a/1000}k</text>`;
    for(let d=0;d<=10;d+=2)s+=`<text x="${l+W+4}" y="${Yd(d)+4}" fill="#ffb23f" font-size="10">${d}</text>`;
    s+=`<line x1="${l}" x2="${l+W}" y1="${Y(10000)}" y2="${Y(10000)}" stroke="#ff5a50" stroke-dasharray="4 3"/><line x1="${l}" x2="${l+W}" y1="${Yd(SAFE)}" y2="${Yd(SAFE)}" stroke="#ffb23f" stroke-dasharray="2 4"/>`;
    const pl=(i,f,c,wd)=>hist.length>1?`<polyline fill="none" stroke="${c}" stroke-width="${wd}" points="${hist.map(p=>X(p[0]).toFixed(1)+','+f(p[i]).toFixed(1)).join(' ')}"/>`:'';
    s+=pl(1,Y,'#3fc8f4',2)+pl(2,Y,'#e27af0',2.5)+pl(3,Yd,'#ffb23f',2);
    s+=`<text x="${l}" y="${h-6}" fill="#8d9cb2" font-size="10">last 10 min (sim)</text><text x="${l+W}" y="${h-6}" fill="#8d9cb2" font-size="10" text-anchor="end"><tspan fill="#3fc8f4">aircraft</tspan> \u00b7 <tspan fill="#e27af0">cabin</tspan> \u00b7 <tspan fill="#ffb23f">\u0394P psi</tspan></text><text x="${l+3}" y="${Y(10000)-3}" fill="#ff5a50" font-size="9.5">10 000 ft</text>`;
    ga.innerHTML=s+'</svg>'}
   // flow function
   {const[w,h]=svgW(gb),l=40,rr=12,t=14,b=30,W=w-l-rr,Hh=h-t-b;const X=r=>l+W*r,Y=v=>t+Hh*(1-v/1.1);
    let s=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="B612,sans-serif"><rect x="${X(0)}" y="${t}" width="${X(.528)-X(0)}" height="${Hh}" fill="#3fc8f4" fill-opacity=".07"/>`;
    for(let v=0;v<=1;v+=.5)s+=`<line x1="${l}" x2="${l+W}" y1="${Y(v)}" y2="${Y(v)}" stroke="#1e2b40"/><text x="${l-4}" y="${Y(v)+4}" fill="#8d9cb2" font-size="10" text-anchor="end">${v}</text>`;
    let pts=[];for(let i=0;i<=60;i++){const r=i/60;pts.push(X(r).toFixed(1)+','+Y(psiF(r)/.6812).toFixed(1))}
    s+=`<polyline fill="none" stroke="#44e07f" stroke-width="2.5" points="${pts.join(' ')}"/>`;
    s+=`<text x="${X(.03)}" y="${t+28}" fill="#3fc8f4" font-size="10">CHOKED (sonic)</text><text x="${X(.6)}" y="${t+12}" fill="#8d9cb2" font-size="10">subsonic</text><line x1="${X(.528)}" x2="${X(.528)}" y1="${t}" y2="${t+Hh}" stroke="#3fc8f4" stroke-dasharray="3 3"/>`;
    for(const r of [0,.25,.528,.75,1])s+=`<text x="${X(r)}" y="${t+Hh+13}" fill="#8d9cb2" font-size="10" text-anchor="middle">${r===.528?'0.53':r}</text>`;
    s+=`<text x="${l+W}" y="${h-3}" fill="#8d9cb2" font-size="10" text-anchor="end">outside / cabin pressure \u2192</text><text x="${l+2}" y="${t+Hh-4}" fill="#8d9cb2" font-size="10" transform="rotate(-90 ${l-30} ${t+Hh/2})" text-anchor="middle"></text>`;
    const Pa=P(alt);if(Pc>Pa){const r=Pa/Pc;s+=`<circle cx="${X(r)}" cy="${Y(psiF(r)/.6812)}" r="6" fill="#ffb23f" stroke="#0a111b" stroke-width="2"/>`}
    s+=`<text x="${l+4}" y="${t+Hh-6}" fill="#8d9cb2" font-size="9.5">flow per unit valve area / max</text>`;
    gb.innerHTML=s+'</svg>'}}
  let tk=0;U.loop(dt=>{if(!root.classList.contains('adv-on'))return;tk+=dt;if(tk>.15){tk=0;advPaint();graphs()}});
  // predict, then check
  const pb=()=>{reset();sLk.set(LEAK);sFm.set('1')};
  const PC=[
   {q:'Cruise FL350, auto mode. A door seal starts leaking more. What does the outflow valve do?',o:['Opens more','Closes further','Stays where it is'],k:1,run:()=>{pb();sLk.set(.05);L(()=>to(sLk,.25,2500),600)},why:'Less air must leave through the valve to keep the same cabin pressure, so the controller closes it. Cabin altitude does not change while there is valve margin left.'},
   {q:'Pack flow switched from NORM to HI (+20 %) in steady cruise. Cabin altitude...',o:['Goes down','Stays the same','Goes up'],k:1,run:()=>{pb();L(()=>sFm.set('1.2'),600)},why:'The controller opens the outflow valve a little more so that outflow again equals inflow. Inflow sets ventilation; the outflow valve sets pressure.'},
   {q:'Manual mode, valve HOLD, aircraft climbs FL350 \u2192 FL410. The outflow is choked. Cabin altitude...',o:['Climbs with the aircraft','Hardly changes','Descends'],k:1,run:()=>{pb();sMan.set('hold');L(()=>sAlt.set(41000),600)},why:'Choked flow depends on cabin pressure and valve area only: the lower outside pressure does not pull more air out. \u0394P simply increases.'},
   {q:'Packs off in cruise, outflow valve in auto. The cabin VSI shows...',o:['A climb','A descent','Zero'],k:0,run:()=>{pb();L(()=>sF.set('packs'),600)},why:'Inflow = 0 while the leaks still let air out: dm/dt < 0, cabin pressure falls, cabin climbs even with the outflow valve closed.'}];
  let pi=0;
  function card(){const c=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${x}</button>`).join('')}</div><p class="legend" id="pa-why"></p><button type="button" class="btn" id="pa-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===c.k)x.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    apc.querySelector('#pa-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   apc.querySelector('#pa-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  const api={

   cruise(){reset()},
   fail(t){reset();L(()=>sF.set(t),1000);if(t==='closed')L(()=>sAlt.set(25000),9000)},
   negative(){reset(13000);Pc=P(9500);cabT=9500;fault='sealed';A=0;L(()=>sAlt.set(0),800)},
   manual(){reset();L(()=>sMan.set('open'),1000);L(()=>sMan.set('hold'),5000);L(()=>sMan.set('close'),7000);L(()=>sMan.set('hold'),12000)},
   ground(){reset(0);L(()=>sAlt.set(10000),1000);L(()=>sAlt.set(0),9000)},
   advLeak(){reset();sLk.set(.05);sFm.set('1');say2('Cruise FL350. The leak area grows: watch the outflow valve close to compensate while the cabin altitude stays put. When the valve reaches 0 % and the leak still grows, the cabin starts to climb.');L(()=>to(sLk,.25,2500),600);L(()=>to(sLk,.5,2500),4000)},
   advBal(){reset();say2('Level cruise. The outflow valve is commanded closed (stuck): inflow > outflow, dm/dt positive \u2192 cabin pressure rises \u2192 cabin VSI shows a DESCENT and \u0394P climbs to the relief valve.');L(()=>sF.set('closed'),1000)},
   mode(on){comp=on;if(!on){leak=LEAK;fmul=1;sLk.set(LEAK,false);sFm.set('1',false)}U.observe(ga,graphs)}
  };return api;
 }
});
}
