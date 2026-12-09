/* 021-11-01 \u00b7 Scheda 5 \u2014 Turboelica a turbina libera con elica a giri costanti (free power turbine + CSU).
   Modello: generatore di gas Ng con ritardo ~1,3 s; potenza P(Ng); elica assorbe P = K (Np/2000)^3 * alfa,
   alfa = calettamento - angolo dell'elica (phi) dato da TAS e giri; regolatore (CSU) proporzionale-derivativo sul passo.
   Valori indicativi, relazioni causa-effetto reali.
   ADVANCED MODE (2026-12-06): PT6A-114A-like numbers (100 % torque = 1865 ft-lb at Np 1900 = 675 SHP, ITT limit 805 C,
   Ng limit 101.6 %); SHP = Q(ft-lb) x Np / 5252. Altitude/OAT via corrected parameters: P/(delta*sqrt(theta)) = f(Ng/sqrt(theta)),
   ITT_K = theta^0.6 * g(Ng/sqrt(theta)) (exponent tuned so the engine is flat rated to about ISA+15 at sea level: indicative).
   Prop efficiency vs advance ratio J = V/(nD), D = 2.6 m: eta = 1.29 u (1 - u^8), u = J/J0, J0 = 0.75 pi tan(beta) (zero-thrust J).
   Sources: FAA Airplane Flying Handbook ch.15 (turboprop: flat rating, beta range), PT6A-114A type data. */
{
const U=ATPL.U;
const K=79,R=1.3,PMAX=950,BMIN=6,BMAX=86;
ATPL.add({id:'turboelica',subj:'021',sub:'021-11-01',n:5,adv:true,
 title:'Turboprop: free turbine and CSU',
 short:'Power lever and propeller lever: torque, ITT, Ng, Np, fuel flow and blade angle',
 weight:'~22%',
 expl:'A free turbine turboprop has two parts. The <b>gas generator</b> (compressor + its turbine, Ng) produces hot gas. The <b>free power turbine</b>, through the reduction gearbox, turns the propeller (Np). The <b>power lever</b> controls fuel, and so Ng, ITT, torque and fuel flow. The <b>propeller lever</b> selects Np, which the governor (CSU) holds constant by changing blade pitch. More power = the CSU <b>increases blade angle</b>, so the propeller takes a bigger bite of air and RPM stays the same.',
 traps:[
  {q:'Power \u2191: propeller blade angle \u2191, free power turbine speed (Np) constant.',
   a:'The CSU coarsens the pitch to absorb the extra power without RPM rising. <span class="no">Trap:</span> \u201cblade angle decreases\u201d, \u201cblade angle remains constant\u201d or \u201cfree turbine speed increases\u201d.',
   show:s=>s.move(30,90)},
  {q:'Power \u2191: HP spool / gas generator speed (Ng) \u2191 and EGT/ITT \u2191.',
   a:'More fuel = faster gas generator and hotter gas. Torque and fuel flow rise too. <span class="no">Trap:</span> \u201cHP spool speed decreases\u201d or \u201cEGT remains constant\u201d: it is Np that stays constant, not temperature.',
   show:s=>s.move(30,90)},
  {q:'Power \u2193: blade angle \u2193, Np constant, Ng \u2193, EGT/ITT \u2193.',
   a:'Exactly the opposite: the \u25bc arrows show what has dropped compared with before the lever moved. <span class="no">Trap:</span> \u201cblade angle increases\u201d, \u201cfree turbine speed decreases\u201d or \u201cEGT increases\u201d.',
   show:s=>s.move(90,30)},
  {q:'Transient: when power is reduced, propeller and turbine RPM drop briefly before the CSU responds.',
   a:'Fuel flow drops at once, blade angle does not: for a moment the propeller brakes too much and Np falls. Then the CSU fines the pitch and Np returns to the selected value. Watch the Np graph in slow motion. <span class="no">Trap:</span> \u201cthe RPM increases before the CSU responds\u201d or \u201cfuel flow remains constant\u201d.',
   show:s=>s.transient()},
  {q:'The propeller lever changes Np and blade angle, not Ng, ITT or fuel flow.',
   a:'The gas generator is not connected to the propeller. If you reduce propeller RPM at high power, <b>torque increases</b> (same power at lower RPM) and you can exceed the torque limit.',
   show:s=>s.prop()},
  {q:'At constant power, as airspeed increases the blade angle increases; Np and torque stay the same.',
   a:'With more speed the relative wind meets the blade more \u201chead-on\u201d: the CSU coarsens the pitch to keep the same angle of attack and the same RPM.',
   show:s=>s.speed()},
  {q:'At minimum power and low speed the blades reach the fine pitch stop and Np falls.',
   a:'The CSU cannot fine the pitch beyond the stop, so it can no longer hold the RPM: Np drops below the selected value (underspeed). That is why the propeller turns slower at ground idle.',
   show:s=>s.idle()},
  {q:'Flat rating: at low altitude and low OAT the limit is TORQUE (gearbox strength); on a hot day or at altitude the ITT or Ng limit is reached first, so less torque is available.',
   a:'The gas generator could make more than the gearbox accepts at sea level ISA: the power is \u201cflat\u201d (constant) up to the flat-rated temperature (here about ISA+15). Above it, ITT limits. <span class="no">Trap:</span> \u201cthe torque limit always comes first\u201d or \u201cthe engine gives the same power at any OAT\u201d. Watch the limit graph as OAT rises.',
   show:s=>s.flat(),adv:true},
  {q:'Propeller efficiency depends on the advance ratio J = V/(nD). At zero airspeed it is zero (static thrust); each blade angle is efficient only over a narrow band of J, so the CSU changes pitch to stay near the peak.',
   a:'That is why a constant-speed propeller is efficient at both take-off (fine pitch) and cruise (coarse pitch). <span class="no">Trap:</span> \u201cthe CSU keeps blade angle constant\u201d or \u201cmaximum efficiency at maximum RPM\u201d.',
   show:s=>s.eff(),adv:true}
 ],
 build(root){
  root.innerHTML=`<div class="panel" id="t-p"></div>
  <p class="say" id="t-say">Move the power lever and watch the arrows: \u25b2 up, \u25bc down, = unchanged compared with before the move.</p>
  <div class="adv"><div class="kv" id="t-k"></div>
  <p class="formula" id="t-fm"></p>
  <div class="graph" style="height:260px"><svg id="t-g" aria-label="Turboprop graph"></svg></div></div>
  <div class="ctls" id="t-c"></div>
  <div class="adv"><div class="ctls" id="t-c2"></div>
  <div class="fig eng"><svg id="t-mx" viewBox="0 0 360 200" role="img" aria-label="Free turbine turboprop cutaway"></svg></div>
  <p class="legend">\u2460 air intake (air enters at the rear) \u2461 axial + centrifugal compressor \u2462 reverse-flow combustion chamber + fuel nozzles \u2463 compressor turbine (gas generator, Ng shaft) \u2464 free power turbine (Np shaft) \u2465 exhaust stubs \u2466 reduction gearbox \u2467 CSU / propeller governor + beta valve. <span style="color:#44e07f">Green</span> = Ng shaft, <span style="color:#3fc8f4">cyan</span> = Np shaft: two shafts with NO mechanical link, only the hot gas.</p>
  <div class="card" id="t-pc"></div></div>`;
  const P=root.querySelector('#t-p'),say=root.querySelector('#t-say');
  const g={tq:U.gauge(P,{label:'Torque %',min:0,max:120,red:100}),
   itt:U.gauge(P,{label:'ITT / EGT \u00b0C',min:300,max:900,red:800}),
   ng:U.gauge(P,{label:'Ng % (HP spool)',min:50,max:105,red:102,fmt:v=>v.toFixed(1)}),
   np:U.gauge(P,{label:'Np RPM (propeller)',min:0,max:2200,red:2100,fmt:v=>Math.round(v/10)*10}),
   ff:U.gauge(P,{label:'Fuel flow kg/h',min:0,max:400})};
  const bl=document.createElement('div');bl.className='gauge';
  bl.innerHTML=`<svg viewBox="0 0 100 82" aria-hidden="true"><line x1="6" y1="44" x2="94" y2="44" stroke="#5b6876" stroke-width="1.2" stroke-dasharray="3 3"/><g id="t-bl"><path d="M22 44 Q38 37 76 42 Q78 44 76 46 Q38 50 22 44Z" fill="#dfe6ec"/></g><line id="t-wind" x1="50" y1="44" x2="50" y2="44" stroke="#55baf3" stroke-width="2"/><text class="g-v" x="50" y="79" id="t-bv">0</text></svg><div class="g-l">Blade angle \u00b0</div><span class="g-t" id="t-bt"></span>`;
  P.appendChild(bl);
  const sp=document.createElement('div');sp.className='spark';sp.innerHTML='<svg id="t-sp"></svg>';P.appendChild(sp);
  const lg=document.createElement('p');lg.className='legend';lg.textContent='Graph: Np over the last 12 s, dashed line = RPM selected with the propeller lever. Blade angle box: dashed line = plane of rotation, blue line = relative wind on the blade.';P.appendChild(lg);
  const spv=sp.querySelector('svg');

  let pla=.6,nset=1900,tas=180,slow=1,alt=0,dT=0,view='lim';
  const atm=h=>{const ti=1-6.8756e-6*h;return{d:ti**5.2559,th:(288.15*ti+dT)/288.15}};
  const xc=(ng,h)=>{const a=atm(h);return Math.max(0,(ng/Math.sqrt(a.th)-56)/44)};
  const ngT=()=>60+40*pla, powA=(ng,h)=>{const a=atm(h);return PMAX*a.d*Math.sqrt(a.th)*xc(ng,h)**1.6}, pow=ng=>powA(ng,alt);
  const ittA=(ng,h)=>atm(h).th**.6*(753.15+300*xc(ng,h)**1.3)-273.15;
  const phi=n=>Math.atan((tas*.5144)/(.75*R*Math.max(200,n)*Math.PI/30))*180/Math.PI;
  let Ng=ngT(),N=nset,beta=phi(N)+pow(Ng)/K,dNlast=0,hist=[],hb=[],hq=[],snap=null,acc=0;
  const read=()=>{const p=pow(Ng),a=atm(alt);return{tq:100*p/1000*2000/N,itt:ittA(Ng,alt),ng:Ng,np:N,ff:(60+240*xc(Ng,alt)**1.2)*a.d*Math.sqrt(a.th),b:beta}};
  const TH={tq:1,itt:3,ng:.4,np:12,ff:3,b:.4};
  const takeSnap=()=>{snap=read()};

  const c=root.querySelector('#t-c');
  const sPla=U.slider(c,{label:'Power lever',min:0,max:100,val:60,fmt:v=>Math.round(v)+'%',on:v=>{pla=v/100},start:takeSnap});
  const sN=U.slider(c,{label:'Propeller lever: selected RPM',min:1600,max:2000,step:10,val:1900,fmt:v=>Math.round(v)+' RPM',on:v=>{nset=v},start:takeSnap});
  const sT=U.slider(c,{label:'Airspeed (TAS)',min:0,max:280,step:5,val:180,fmt:v=>Math.round(v)+' kt',on:v=>{tas=v},start:takeSnap});
  const sS=U.seg(c,{label:'Time',opts:[['1','Normal'],['0.25','Slow motion \u00D74']],val:'1',on:v=>{slow=+v}});

  function drawSpark(){const W=spv.clientWidth,H=spv.clientHeight;if(!W||hist.length<2)return;
   const lo=Math.min(nset-150,...hist),hi=Math.max(nset+150,...hist),sy=v=>H-8-(H-16)*(v-lo)/(hi-lo),sx=i=>8+(W-16)*i/119;
   let d='';hist.forEach((v,i)=>{d+=`${i?'L':'M'}${sx(i+120-hist.length).toFixed(1)} ${sy(v).toFixed(1)}`});
   spv.innerHTML=`<line x1="8" x2="${W-8}" y1="${sy(nset)}" y2="${sy(nset)}" stroke="#8a96a3" stroke-dasharray="5 4"/><path d="${d}" fill="none" stroke="#55baf3" stroke-width="2.4"/><text x="${W-10}" y="${sy(nset)-5}" text-anchor="end" fill="#9aa6b3" font-size="12" font-family="Barlow">${Math.round(nset)}</text>`}

  let tPaint=0,tHist=0,tAdv=0;
  U.loop((dt,now)=>{
   const h=dt*slow/4;
   for(let i=0;i<4;i++){
    Ng+=(ngT()-Ng)*Math.min(1,h/1.3);
    const Pw=pow(Ng),a=beta-phi(N),Pabs=K*(N/2000)**3*a;
    const dN=(Pw-Pabs)*.5;N=Math.max(150,N+dN*h);dNlast=dN;
    const e=N-nset;beta=Math.min(BMAX,Math.max(BMIN,beta+(.05*e+.057*dN)*h));
   }
   acc+=dt*slow;if(acc>=.1){acc=0;hist.push(N);hb.push(beta);hq.push(read().tq);if(hist.length>120)hist.shift();if(hb.length>120){hb.shift();hq.shift()}}
   if(now-tPaint>60){tPaint=now;const r=read();
    g.tq.set(r.tq);g.itt.set(r.itt);g.ng.set(r.ng);g.np.set(r.np);g.ff.set(r.ff);
    root.querySelector('#t-bl').setAttribute('transform',`rotate(${-r.b.toFixed(1)} 50 44)`);
    const ph=phi(N),L=34;root.querySelector('#t-wind').setAttribute('x2',(50-L*Math.cos(ph*Math.PI/180)).toFixed(1));root.querySelector('#t-wind').setAttribute('y2',(44+L*Math.sin(ph*Math.PI/180)).toFixed(1));
    root.querySelector('#t-bv').textContent=r.b.toFixed(1)+'\u00b0';
    const bt=root.querySelector('#t-bt');
    if(snap){const tr=k=>{const d=r[k]-snap[k];return Math.abs(d)<=TH[k]?'eq':d>0?'up':'dn'};
     ['tq','itt','ng','np','ff'].forEach(k=>g[k].trend(tr(k)));const s=tr('b');bt.textContent=s==='up'?'\u25b2':s==='dn'?'\u25bc':'=';bt.className='g-t '+s}
    drawSpark();if(now-tAdv>110&&root.classList.contains('adv-on')){tAdv=now;advPaint()}}
  });
  /* ---------- ADVANCED MODE ---------- */
  const QREF=1865,NGL=101.6,ITTL=805,D=2.6;
  const mx=root.querySelector('#t-mx'),gk=root.querySelector('#t-k'),fm=root.querySelector('#t-fm'),gg=root.querySelector('#t-g'),pc=root.querySelector('#t-pc');
  const c2=root.querySelector('#t-c2');
  const sA=U.slider(c2,{label:'Pressure altitude',min:0,max:25000,step:500,val:0,fmt:v=>U.fmtN(v)+' ft',on:v=>{alt=v},start:takeSnap});
  const sO=U.slider(c2,{label:'Temperature: ISA deviation',min:-30,max:40,step:1,val:0,fmt:v=>(v>=0?'ISA+':'ISA\u2212')+Math.abs(v)+' ('+Math.round(15-1.98*alt/1000+v)+'\u00b0C)',on:v=>{dT=v},start:takeSnap});
  const sV=U.seg(c2,{label:'Graph',opts:[['lim','Limits vs altitude'],['eta','Prop efficiency'],['time','Time history']],val:'lim',on:v=>{view=v;graph()}});
  const shp=r=>r.tq/100*QREF*r.np/5252;
  const Jof=()=>tas*.5144/(Math.max(200,N)/60*D);
  const eta=(J,b)=>{const J0=.75*Math.PI*Math.tan(Math.max(1,b)*Math.PI/180),u=J/J0;return u<=0||u>=1?0:1.29*u*(1-u**8)};
  const tqAt=(h,which)=>{const a=atm(h);let x;
   if(which==='ng')x=xc(NGL,h);else{const v=((ITTL+273.15)/a.th**.6-753.15)/300;x=v>0?v**(1/1.3):0}
   return 100*PMAX*a.d*Math.sqrt(a.th)*x**1.6/1000*2000/nset};
  const limNow=h=>{const q=tqAt(h,'ng'),t=tqAt(h,'itt');return Math.min(100,q,t)===100?'TORQUE':t<q?'ITT':'Ng'};
  let rot1=0,rot2=0;
  function mech(dt){const r=read();rot1+=dt*r.ng*1.2;rot2+=dt*r.np/1900*55;
   const ffk=Math.min(1,r.ff/320),cy=100;let s='';
   s+=`<text class="lbl2" x="6" y="14" style="fill:#8d9cb2">schematic, not to scale \u00b7 gas flows right \u2192 left</text>`;
   // casing
   s+=`<path d="M95 62 H350 V138 H95 Z" style="fill:#101b2b;stroke:#33445e"/>`;
   // intake (right)
   s+=`<rect x="332" y="56" width="20" height="88" rx="4" style="fill:none;stroke:#8d9cb2;stroke-dasharray:3 3"/><text class="lbl" x="342" y="52" text-anchor="middle" style="fill:#c9d6e6">\u2460</text>`;
   for(let i=0;i<3;i++){const x=356-((rot1*3+i*25)%60);s+=`<path d="M${x} 150 l-8 0 m3 -3 l-3 3 l3 3" style="fill:none;stroke:#3fc8f4;stroke-width:1.5;opacity:.7"/>`}
   // compressor: 3 axial stages + centrifugal
   for(let i=0;i<3;i++){const x=318-i*12;s+=`<rect x="${x}" y="72" width="6" height="56" rx="2" style="fill:#5d6f88"/>`}
   s+=`<path d="M270 70 Q262 100 270 130 L284 128 L284 72 Z" style="fill:#7c8da3"/><text class="lbl" x="300" y="152" text-anchor="middle" style="fill:#c9d6e6">\u2461</text>`;
   // combustor annulus with flame
   s+=`<rect x="226" y="64" width="40" height="18" rx="9" style="fill:#2a1a10;stroke:#a0602a"/><rect x="226" y="118" width="40" height="18" rx="9" style="fill:#2a1a10;stroke:#a0602a"/>`;
   const fl=(.25+.75*ffk)*(.85+.15*Math.sin(rot1*.9));
   s+=`<ellipse cx="246" cy="73" rx="${(8+10*ffk).toFixed(1)}" ry="5" style="fill:#ff8a3d;opacity:${fl.toFixed(2)}"/><ellipse cx="246" cy="127" rx="${(8+10*ffk).toFixed(1)}" ry="5" style="fill:#ff8a3d;opacity:${fl.toFixed(2)}"/>`;
   s+=`<text class="lbl" x="246" y="58" text-anchor="middle" style="fill:#c9d6e6">\u2462</text>`;
   // turbines
   s+=`<rect x="210" y="74" width="9" height="52" rx="2" style="fill:#44e07f;opacity:.85"/><text class="lbl" x="214" y="152" text-anchor="middle" style="fill:#44e07f">\u2463</text>`;
   s+=`<rect x="188" y="70" width="9" height="60" rx="2" style="fill:#3fc8f4;opacity:.85"/><rect x="176" y="70" width="9" height="60" rx="2" style="fill:#3fc8f4;opacity:.6"/><text class="lbl" x="186" y="152" text-anchor="middle" style="fill:#3fc8f4">\u2464</text>`;
   // shafts (concentric, separate)
   s+=`<path d="M214 ${cy} H300" style="stroke:#1f3a2a;stroke-width:9"/><path d="M214 ${cy} H300" style="stroke:#44e07f;stroke-width:4;stroke-dasharray:6 6;stroke-dashoffset:${(-rot1*4).toFixed(1)}"/>`;
   s+=`<path d="M92 ${cy} H192" style="stroke:#12304a;stroke-width:7"/><path d="M92 ${cy} H192" style="stroke:#3fc8f4;stroke-width:3;stroke-dasharray:6 6;stroke-dashoffset:${(-rot2*1.4).toFixed(1)}"/>`;
   // gas path arrows (hot) through turbines to exhaust
   s+=`<path d="M266 100 H200" style="stroke:#ff8a3d;stroke-width:2;stroke-dasharray:4 5;opacity:.7;stroke-dashoffset:${(rot1*3).toFixed(1)}"/>`;
   // exhaust stubs
   s+=`<path d="M150 62 L140 30 H168 L170 62 Z M150 138 L140 170 H168 L170 138 Z" style="fill:#1a2536;stroke:#7c8da3"/><text class="lbl" x="176" y="168" text-anchor="middle" style="fill:#c9d6e6">\u2465</text>`;
   s+=`<path d="M158 58 V34 M158 142 V166" style="stroke:#ff8a3d;stroke-width:2;stroke-dasharray:4 5;opacity:${(.3+.6*ffk).toFixed(2)};stroke-dashoffset:${(rot1*3).toFixed(1)}"/>`;
   // RGB
   s+=`<rect x="62" y="70" width="40" height="60" rx="8" style="fill:#1b2638;stroke:#7c8da3"/><circle cx="82" cy="88" r="10" style="fill:none;stroke:#8d9cb2;stroke-width:2;stroke-dasharray:3 2;transform-origin:82px 88px;transform:rotate(${(rot2*6)%360}deg)"/><circle cx="82" cy="112" r="6" style="fill:none;stroke:#8d9cb2;stroke-width:2;stroke-dasharray:3 2"/><text class="lbl" x="82" y="146" text-anchor="middle" style="fill:#c9d6e6">\u2466</text>`;
   // prop shaft + hub + blades
   s+=`<path d="M26 ${cy} H62" style="stroke:#3fc8f4;stroke-width:5"/><circle cx="24" cy="${cy}" r="9" style="fill:#c9d6e6"/>`;
   const ph=rot2*.35;for(let i=0;i<3;i++){const a=ph+i*2.094,L=78*Math.cos(a);s+=`<path d="M24 ${cy} V${(cy-L).toFixed(1)}" style="stroke:#dfe6ec;stroke-width:${(3+4*Math.abs(Math.sin(a))).toFixed(1)};stroke-linecap:round;opacity:.85"/>`}
   // CSU
   s+=`<rect x="56" y="22" width="52" height="30" rx="6" style="fill:#0f2a3a;stroke:#3fc8f4"/><text class="lbl" x="82" y="41" text-anchor="middle" style="fill:#3fc8f4">\u2467 CSU</text><path d="M60 52 L32 ${cy-8}" style="stroke:#3fc8f4;stroke-width:1.5;stroke-dasharray:3 3"/>`;
   const db=hb.length>3?hb[hb.length-1]-hb[hb.length-4]:0;
   s+=`<text class="lbl2" x="6" y="194" style="fill:${Math.abs(db)<.05?'#8d9cb2':'#ffb23f'}">${Math.abs(db)<.05?'on speed':db>0?'oil: coarsen \u2191':'oil: fine \u2193'}</text>`;
   s+=`<text class="lbl2" x="200" y="24" style="fill:#44e07f">Ng ${r.ng.toFixed(1)} %</text><text class="lbl2" x="200" y="38" style="fill:#3fc8f4">Np ${Math.round(r.np)}</text>`;
   s+=`<text class="lbl2" x="200" y="194" style="fill:#ffb23f">fuel ${Math.round(r.ff)} kg/h</text>`;
   mx.innerHTML=s}
  function graph(){const W=gg.clientWidth,H=gg.clientHeight;if(!W)return;const l=44,r=W-12,tp=22,b=H-36;let s='';
   if(view==='lim'){const xs=h=>l+(r-l)*h/25000,ys=v=>b-(b-tp)*(v-30)/(130-30);
    for(let v=40;v<=120;v+=20)s+=`<path d="M${l} ${ys(v)} H${r}" style="stroke:#1e2b40"/><text class="lbl2" x="${l-6}" y="${ys(v)+4}" text-anchor="end">${v}</text>`;
    for(let h=0;h<=25000;h+=5000)s+=`<text class="lbl2" x="${xs(h)}" y="${b+14}" text-anchor="middle">${h/1000}k</text>`;
    s+=`<path d="M${l} ${ys(100)} H${r}" style="stroke:#ff5a50;stroke-width:2"/><text class="lbl2" x="${r}" y="${ys(100)-5}" text-anchor="end" style="fill:#ff8a80">torque limit (gearbox)</text>`;
    let dn='',di='',da='';for(let i=0;i<=100;i++){const h=25000*i/100,q=tqAt(h,'ng'),t=tqAt(h,'itt'),m=Math.min(100,q,t),c=v=>Math.max(30,Math.min(130,v));
     dn+=(i?'L':'M')+xs(h).toFixed(1)+' '+ys(c(q)).toFixed(1);di+=(i?'L':'M')+xs(h).toFixed(1)+' '+ys(c(t)).toFixed(1);da+=(i?'L':'M')+xs(h).toFixed(1)+' '+ys(c(m)).toFixed(1)}
    s+=`<path d="${dn}" style="fill:none;stroke:#44e07f;stroke-width:1.6;stroke-dasharray:6 4"/><path d="${di}" style="fill:none;stroke:#ffb23f;stroke-width:1.6;stroke-dasharray:6 4"/><path d="${da}" style="fill:none;stroke:#e6edf6;stroke-width:3.5;opacity:.9"/>`;
    const rr=read(),ln=limNow(alt);s+=`<path d="M${xs(alt)} ${tp} V${b}" style="stroke:#3fc8f4;stroke-dasharray:3 3"/><circle cx="${xs(alt)}" cy="${ys(Math.max(30,Math.min(130,rr.tq)))}" r="6" style="fill:#fff;stroke:#3fc8f4;stroke-width:3"/>`;
    s+=`<text class="lbl2" x="${l}" y="13">torque % available (white) = lowest of 3 limits</text>`;
    s+=`<text class="lbl2" x="${l+4}" y="${b-20}" style="fill:#44e07f">- - at Ng ${NGL} %</text><text class="lbl2" x="${l+4}" y="${b-6}" style="fill:#ffb23f">- - at ITT ${ITTL}\u00b0C</text>`;
    s+=`<text class="lbl" x="${r}" y="${b+28}" text-anchor="end" style="fill:#3fc8f4">here: ${ln} limits \u00b7 pressure altitude \u2192</text>`}
   else if(view==='eta'){const JM=2.6,xs=J=>l+(r-l)*J/JM,ys=e=>b-(b-tp)*e;
    for(let e=0;e<=1;e+=.2)s+=`<path d="M${l} ${ys(e)} H${r}" style="stroke:#1e2b40"/><text class="lbl2" x="${l-6}" y="${ys(e)+4}" text-anchor="end">${Math.round(e*100)}</text>`;
    for(let J=0;J<=2.5;J+=.5)s+=`<text class="lbl2" x="${xs(J)}" y="${b+14}" text-anchor="middle">${J}</text>`;
    [15,25,35,45].forEach(bb=>{let d='';for(let i=0;i<=120;i++){const J=JM*i/120;d+=(i?'L':'M')+xs(J).toFixed(1)+' '+ys(eta(J,bb)).toFixed(1)}
     const J0=.75*Math.PI*Math.tan(bb*Math.PI/180)*.76;s+=`<path d="${d}" style="fill:none;stroke:#5d6f88;stroke-width:1.3"/><text class="lbl2" x="${Math.min(r-14,xs(J0))}" y="${ys(.9)-4}" text-anchor="middle">${bb}\u00b0</text>`});
    let d='';for(let i=0;i<=120;i++){const J=JM*i/120;d+=(i?'L':'M')+xs(J).toFixed(1)+' '+ys(eta(J,beta)).toFixed(1)}
    const J=Jof(),e=eta(J,beta);s+=`<path d="${d}" style="fill:none;stroke:#e27af0;stroke-width:2.6"/><circle cx="${xs(Math.min(JM,J))}" cy="${ys(e)}" r="6" style="fill:#fff;stroke:#e27af0;stroke-width:3"/>`;
    s+=`<text class="lbl2" x="${l}" y="13">efficiency % vs advance ratio J = V/(nD)</text><text class="lbl2" x="${l}" y="${b+28}" style="fill:#e27af0">magenta: blade angle now ${beta.toFixed(1)}\u00b0 \u00b7 grey: fixed angles</text>`}
   else{const n=hb.length,xs=i=>l+(r-l)*(i+120-n)/119;const yN=v=>b-(b-tp)*(v-(nset-250))/500,yB=v=>b-(b-tp)*v/90,yQ=v=>b-(b-tp)*v/130;
    s+=`<path d="M${l} ${yN(nset)} H${r}" style="stroke:#3fc8f4;stroke-dasharray:5 4;opacity:.5"/><path d="M${l} ${yQ(100)} H${r}" style="stroke:#ff5a50;opacity:.6"/>`;
    const pl=(a,f,c,w)=>{let d='';a.forEach((v,i)=>{d+=(i?'L':'M')+xs(i).toFixed(1)+' '+Math.max(tp,Math.min(b,f(v))).toFixed(1)});return`<path d="${d}" style="fill:none;stroke:${c};stroke-width:${w}"/>`};
    const nh=hist.slice(-n);if(n>1)s+=pl(hq,yQ,'#44e07f',2)+pl(hb,yB,'#e27af0',2)+pl(nh,yN,'#3fc8f4',2.6);
    s+=`<text class="lbl2" x="${l}" y="13">last 12 s</text><text class="lbl2" x="${l}" y="${b+14}" style="fill:#3fc8f4">Np (\u00b1250 rpm)</text><text class="lbl2" x="${l+100}" y="${b+14}" style="fill:#e27af0">blade \u00b0</text><text class="lbl2" x="${l+160}" y="${b+14}" style="fill:#44e07f">torque %</text><text class="lbl2" x="${l}" y="${b+28}">dashed = selected Np, red = 100 % torque</text>`}
   gg.innerHTML=s}
  function advPaint(){const r=read(),P=shp(r),J=Jof(),e=eta(J,beta),V=tas*.5144,th=V>8?e*P*745.7/V/1000:null;
   const m={TQ:r.tq/100,ITT:(r.itt+273.15)/(ITTL+273.15),NG:r.ng/NGL},top=Object.keys(m).sort((a,b)=>m[b]-m[a])[0];
   gk.innerHTML=`<div><small>Shaft power</small><b>${Math.round(P)}<i>SHP</i></b></div><div><small>Torque</small><b class="${r.tq>100?'dn':''}">${U.fmtN(r.tq/100*QREF)}<i>ft-lb</i></b></div><div><small>Closest limit</small><b class="${m[top]>1?'dn':''}">${top}<i>${Math.round(m[top]*100)}%</i></b></div>`+
    `<div><small>Advance J</small><b>${J.toFixed(2)}</b></div><div><small>Prop eff. \u03b7</small><b>${Math.round(e*100)}<i>%</i></b></div><div><small>Thrust</small><b>${th==null?'static':th.toFixed(1)}<i>${th==null?'':'kN'}</i></b></div>`;
   fm.innerHTML=`SHP = Q\u00b7Np/5252 = ${U.fmtN(r.tq/100*QREF)}\u00b7${Math.round(r.np)}/5252 = <span style="color:#44e07f">${Math.round(P)}</span>`;
   graph()}
  // predict, then check
  const PC=[
   {q:'Power lever forward, propeller lever left at 1900 RPM. What does the blade angle do?',o:['Increases','Decreases','Stays the same'],k:0,run:()=>api.move(30,90),why:'The extra power would speed the propeller up; the CSU coarsens the pitch so the bigger bite absorbs it and Np stays at 1900.'},
   {q:'Sea level, OAT +45\u00b0C (ISA+30), power lever full forward. Which limit do you reach first?',o:['Torque','ITT','Ng'],k:1,run:()=>api.flat(),why:'Hot air is thin: the gas generator must run hotter for the same power, so ITT reaches its limit before the gearbox torque limit. Below about ISA+15 torque limits (flat rating).'},
   {q:'High power, propeller lever back from 1900 to 1650 RPM. What does torque do?',o:['Rises','Falls','Stays the same'],k:0,run:()=>api.prop(),why:'Same gas-generator power, lower RPM: SHP = Q\u00b7Np/5252, so Q must rise. It can exceed the torque limit without any change in ITT.'},
   {q:'Brake release, full power, airspeed still zero. Propeller efficiency?',o:['About 0 %','About 50 %','About 85 %'],k:0,run:()=>api.eff(),why:'Efficiency = thrust \u00d7 speed / shaft power: with V = 0 it is zero even though static thrust is at its maximum. It peaks in the climb and cruise.'}];
  let pi=0;
  function card(){const c=PC[pi];pc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:17px">${x}</button>`).join('')}</div><p class="legend" id="t-why"></p><button type="button" class="btn" id="t-nx">Next question \u203a</button>`;
   pc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;pc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===c.k)x.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    pc.querySelector('#t-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   pc.querySelector('#t-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  U.loop(dt=>{if(root.classList.contains('adv-on'))mech(dt*slow)});
  U.observe(gg,graph);
  function setAll(o){if(o.pla!=null)sPla.set(o.pla);if(o.n!=null)sN.set(o.n);if(o.tas!=null)sT.set(o.tas);
   hist=[];hb=[];hq=[];sA.set(o.alt||0);sO.set(o.dT||0);pla=sPla.get()/100;nset=sN.get();tas=sT.get();Ng=ngT();N=nset;beta=Math.max(BMIN,phi(N)+pow(Ng)/K)}
  let gen=0;
  const api={
   move(a,b){sS.set('1');setAll({pla:a,n:1900,tas:180});takeSnap();say.innerHTML=`Power lever from ${a}% to ${b}%. Watch the arrows: <b>Np stays the same</b>, everything else goes ${b>a?'up':'down'}.`;U.later(()=>sPla.to(b,1600),700)},
   transient(){sS.set('0.25');setAll({pla:85,n:1900,tas:180});hist=[];takeSnap();say.innerHTML='Slow motion \u00D74. Power is cut sharply: watch the Np graph. It drops, then the CSU fines the pitch and brings it back to 1900.';U.later(()=>sPla.to(25,250),900)},
   prop(){sS.set('1');setAll({pla:95,n:1900,tas:180});takeSnap();say.innerHTML='High power, propeller RPM reduced from 1900 to 1650: Ng, ITT and fuel flow stay the same, <b>torque rises past the limit</b> (red zone).';U.later(()=>sN.to(1650,1800),700)},
   speed(){sS.set('1');setAll({pla:70,n:1900,tas:100});takeSnap();say.innerHTML='Same power, airspeed up from 100 to 270 kt: blade angle increases, Np and torque stay the same.';U.later(()=>sT.to(270,2600),700)},
   idle(){sS.set('1');setAll({pla:40,n:1900,tas:60});takeSnap();say.innerHTML='Power at idle and almost zero airspeed: the blades reach the fine pitch stop and <b>Np falls below the selected RPM</b>.';U.later(()=>{sPla.to(0,1500);sT.to(0,1500)},700)},
   flat(){const g=++gen;sS.set('1');setAll({pla:100,n:1900,tas:120,alt:0,dT:-10});sV.set('lim');takeSnap();say.innerHTML='Full power at sea level while OAT rises from ISA\u221210 to ISA+35: watch the amber ITT-limit curve drop under the 100 % torque line. Below about ISA+15 the gearbox torque limit is the one that counts (flat rated).';
    U.later(()=>U.tween(-10,35,5000,x=>{if(g===gen)sO.set(Math.round(x))}),700)},
   eff(){const g=++gen;sS.set('1');setAll({pla:85,n:1900,tas:0,alt:0,dT:0});sV.set('eta');takeSnap();say.innerHTML='Full power from brake release to cruise speed: \u03b7 starts at zero (static thrust), the CSU coarsens the blades and moves to the efficient curve for each speed (the small Np rise while speed builds is the governor catching up).';
    U.later(()=>U.tween(0,270,10000,x=>{if(g===gen)sT.set(Math.round(x/5)*5)}),700)},
   mode(on){if(!on){gen++;sA.set(0);sO.set(0);sV.set('lim')}else{advPaint()}U.observe(gg,graph)}
  };
  return api;
 }
});
}
