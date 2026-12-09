/* 021-09-04 \u00b7 Paralleling generators: AC synchronisation (voltage, frequency, phase) before the breaker closes;
   real load (kW) shared by drive speed/torque (CSD / load controller), reactive load (kVAR) by excitation;
   DC generators in parallel share load only if their voltages are almost equal (equaliser).
   Split-bus generators are never paralleled, so their phase relation is unimportant. Indicative numbers. */
{
const U=ATPL.U;
ATPL.add({id:'e-para',subj:'021',sub:'021-09-04',n:3,adv:true,
 title:'Paralleling generators and load sharing',
 short:'Before paralleling AC generators match voltage, frequency and phase; real load (kW) shared by drive torque, reactive load (kVAR) by excitation; DC generators share equally only with almost equal voltages',
 weight:'~15%',
 expl:'Some systems (older jets, many turboprops and all DC twins) connect the generators <b>in parallel</b> on one bus, so they share the load and a failure loses no power. To join a running bus, an AC generator must be a twin of it: same <b>voltage</b>, same <b>frequency</b> and same <b>phase</b> (its waves rising at the same instant). Otherwise huge currents flow between the generators the moment the breaker closes. Once connected, two things are shared separately: the <b>real load</b> (kW) follows how hard each <b>drive pushes</b> (CSD speed/torque, set by the load controller), while the <b>reactive load</b> (kVAR) follows each generator\u2019s <b>excitation</b> (field current). DC generators have no phase or frequency: they share the load equally only if their <b>voltages are almost equal</b>; an equaliser circuit trims them. Generators on a <b>split bus</b> are never paralleled, so their phase relation does not matter.',
 traps:[
  {q:'Before connecting an AC generator in parallel with another (or to a live bus): voltage, frequency and phase (phase sequence) must be matched. Current, load and consumer current are not.',
   a:'<span class="no">Trap:</span> lists with \u201coutput current\u201d or \u201cload\u201d, or \u201cphase only\u201d / \u201cvoltage and frequency only\u201d. If an item asks for only two, the answer is voltage and phase (frequency is assumed equal).',
   show:s=>s.sync()},
  {q:'Generators running in parallel: the reactive load (kVAR) is balanced by the excitation current (voltage regulator); the real load (kW) by the drive speed/torque (load or frequency controller acting on the CSD). Correct sharing needs both.',
   a:'<span class="no">Trap:</span> \u201conly the reactive load needs matching\u201d, \u201creactive load balanced by the frequency controller or engine RPM\u201d.',
   show:s=>s.share()},
  {q:'DC generators in parallel share the load equally only if their output voltages are almost equal. A small voltage difference shifts most of the load to the higher-voltage generator.',
   a:'<span class="no">Trap:</span> \u201cequal loads connected before paralleling\u201d, \u201cadequate voltage differences\u201d. They are connected in parallel to give maximum power (the voltage stays 28 V).',
   show:s=>s.dc()},
  {q:'Two constant-frequency AC generators operating independently (split bus, each on its own bus): their phase relation is unimportant. Synchronisation matters only when they are to be paralleled.',
   a:'In a split-bus system the bus tie only closes after a generator breaker has opened, so two generators never meet.',
   show:s=>s.indep()},
  {adv:true,q:'Phasor view of load sharing: drive torque advances the generator\u2019s internal EMF E (bigger load angle \u03b4) and so moves the real load (kW); excitation makes E longer or shorter and so moves the reactive load (kVAR).',
   a:'P = 3\u00b7E\u00b7V\u00b7sin\u03b4 / Xs depends on the angle; Q = 3\u00b7V\u00b7(E\u00b7cos\u03b4 \u2212 V) / Xs depends mainly on the length of E. That is why the load controller acts on the CSD and the voltage regulator on the field.',
   show:s=>s.advShare()},
  {adv:true,q:'Closing out of phase: the voltage across the open breaker is |\u0394V| = 2V\u00b7sin(\u03b8/2), maximum at 180\u00b0 (twice the phase voltage). The synchroscope pointer turns at the slip frequency; close only when it turns slowly and passes 12 o\u2019clock.',
   a:'At 10\u00b0 the closing current is modest; at 180\u00b0 it is many times the rated current and can damage the drive shafts. The synchroniser blocks the breaker outside its window.',
   show:s=>s.advSync()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pa-f" viewBox="0 0 360 220" role="img" aria-label="Paralleling generators"></svg></div>
  <div class="kv" id="pa-k"></div><p class="say" id="pa-say"></p><div class="ctls" id="pa-c"></div>`;
  const f=root.querySelector('#pa-f'),k=root.querySelector('#pa-k'),say=root.querySelector('#pa-say');
  let mode='ac',V=115,F=400,P=60,closed=false,torq=0,exc=0,V1=28,V2=28,t=0,msgx='',indep=false;
  const okV=()=>Math.abs(V-115)<=3,okF=()=>Math.abs(F-400)<=2,okP=()=>Math.abs(P)<=10;
  function drawAC(){let s='';
   const W=(x0,w,amp,ph,col,fr)=>{let d='';for(let i=0;i<=100;i++){const x=x0+i*w/100,y=60-amp*Math.sin(2*Math.PI*(i/100*2*fr/400)+ph-t*.8*2*Math.PI*(fr-400)/20);d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}return`<path d="${d}" style="fill:none;stroke:${col};stroke-width:2.5"/>`};
   s+=`<path d="M14 60 H346" style="stroke:var(--line)"/><text class="lbl2" x="14" y="16">bus (GEN 1)</text><text class="lbl2" x="346" y="16" text-anchor="end" style="fill:var(--ip)">incoming GEN 2</text>`;
   s+=W(14,332,34,0,'var(--hot)',400);
   if(!closed)s+=W(14,332,34*V/115,P*Math.PI/180,'var(--ip)',F);
   // breaker + bars
   s+=`<rect x="20" y="112" width="120" height="26" rx="5" style="fill:var(--hot);stroke:var(--ink)"/><text class="lbl2" x="80" y="129" text-anchor="middle" style="fill:#fff;font-weight:600">GEN 1 on bus</text>`;
   s+=`<rect x="220" y="112" width="120" height="26" rx="5" style="fill:var(--ip);stroke:var(--ink)"/><text class="lbl2" x="280" y="129" text-anchor="middle" style="fill:#fff;font-weight:600">GEN 2</text>`;
   s+=`<path d="M140 125 H168 M192 125 H220" style="stroke:var(--ink);stroke-width:3"/><path d="M168 125 L${closed?192:188} ${closed?125:111}" style="stroke:${closed?'var(--good)':'var(--ink)'};stroke-width:4"/><text class="lbl2" x="180" y="152" text-anchor="middle">${indep?'separate buses':'GCB 2 '+(closed?'closed':'open')}</text>`;
   if(closed){const kw1=Math.max(0,Math.min(80,40-torq*4)),kw2=80-kw1,kv1=Math.max(0,Math.min(40,20-exc*2)),kv2=40-kv1;
    const bar=(y,lab,a,b,max,un)=>`<text class="lbl2" x="14" y="${y-4}">${lab}</text><rect x="14" y="${y}" width="${332*a/max}" height="14" style="fill:var(--hot)"/><rect x="${14+332*a/max}" y="${y}" width="${332*b/max}" height="14" style="fill:var(--ip)"/><text class="lbl2" x="20" y="${y+11}" style="fill:#fff">${Math.round(a)} ${un}</text><text class="lbl2" x="340" y="${y+11}" text-anchor="end" style="fill:#fff">${Math.round(b)} ${un}</text>`;
    s+=bar(176,'Real load (kW) \u2014 set by drive torque',kw1,kw2,80,'kW')+bar(206,'Reactive load (kVAR) \u2014 set by excitation',kv1,kv2,40,'kVAR')}
   else{const lt=(x,ok,lab)=>`<circle cx="${x}" cy="182" r="9" style="fill:${ok?'var(--good)':'var(--bad)'}"/><text class="lbl2" x="${x}" y="206" text-anchor="middle">${lab}</text>`;
    s+=indep?'<text class="lbl2" x="180" y="190" text-anchor="middle">independent: phase relation does not matter</text>':lt(90,okV(),'voltage')+lt(180,okF(),'frequency')+lt(270,okP(),'phase')}
   return s}
  function drawDC(){let s='';const r=.002,RL=28/300;
   // solve Vb: (V1-Vb)/r+(V2-Vb)/r=Vb/RL ; allow reverse current blocked by RCR (I>=0)
   let Vb=(V1/r+V2/r)/(2/r+1/RL),I1=(V1-Vb)/r,I2=(V2-Vb)/r;
   if(I1<0){Vb=(V2/r)/(1/r+1/RL);I1=0;I2=(V2-Vb)/r}if(I2<0){Vb=(V1/r)/(1/r+1/RL);I2=0;I1=(V1-Vb)/r}
   s+=`<rect x="20" y="20" width="110" height="30" rx="5" style="fill:var(--cold);stroke:var(--ink)"/><text class="lbl2" x="75" y="40" text-anchor="middle" style="fill:#fff;font-weight:600">DC GEN 1 ${V1.toFixed(1)} V</text>`;
   s+=`<rect x="230" y="20" width="110" height="30" rx="5" style="fill:var(--ip);stroke:var(--ink)"/><text class="lbl2" x="285" y="40" text-anchor="middle" style="fill:#fff;font-weight:600">DC GEN 2 ${V2.toFixed(1)} V</text>`;
   s+=`<path d="M75 50 V90 M285 50 V90" style="stroke:var(--ink);stroke-width:3"/><rect x="20" y="90" width="320" height="14" rx="3" style="fill:var(--pt)"/><text class="lbl2" x="180" y="101" text-anchor="middle" style="fill:#fff">DC BUS ${Vb.toFixed(1)} V \u00b7 load 300 A</text>`;
   const bar=(x,I,col)=>`<rect x="${x}" y="${200-I/300*80}" width="50" height="${I/300*80}" style="fill:${col}"/><text class="lbl2" x="${x+25}" y="214" text-anchor="middle">${Math.round(I)} A</text>`;
   s+=`<path d="M40 200 H320" style="stroke:var(--line)"/>`+bar(50,I1,'var(--cold)')+bar(260,I2,'var(--ip)');
   s+=`<text class="lbl2" x="180" y="150" text-anchor="middle">share of the load</text><text class="lbl2" x="180" y="164" text-anchor="middle">${Math.abs(I1-I2)<20?'equal':'unequal'}</text>`;
   return{s,I1,I2,Vb}}
  function draw(dt){t+=dt;let m=msgx;
   if(mode==='ac'){f.innerHTML=drawAC();
    k.innerHTML=`<div><small>\u0394V</small><b class="${okV()?'':'dn'}">${(V-115).toFixed(0)}<i>V</i></b></div><div><small>\u0394f</small><b class="${okF()?'':'dn'}">${(F-400).toFixed(1)}<i>Hz</i></b></div><div><small>Phase</small><b class="${okP()?'':'dn'}">${P.toFixed(0)}<i>\u00b0</i></b></div>`;
    if(!m)m=closed?'Paralleled. Move <b>drive torque</b>: only the kW split changes. Move <b>excitation</b>: only the kVAR split changes.':indep?'Each generator on its own bus: <b>no synchronisation needed</b>.':(okV()&&okF()&&okP())?'All three matched: the synchroniser lets the breaker close.':'Not synchronised: closing now would make large circulating currents between the generators.'}
   else{const r=drawDC();f.innerHTML=r.s;
    k.innerHTML=`<div><small>GEN 1</small><b>${Math.round(r.I1)}<i>A</i></b></div><div><small>GEN 2</small><b>${Math.round(r.I2)}<i>A</i></b></div><div><small>\u0394V</small><b class="${Math.abs(V1-V2)>.1?'dn':''}">${(V1-V2).toFixed(1)}<i>V</i></b></div>`;
    if(!m)m=Math.abs(V1-V2)<.05?'Equal voltages: equal shares. Both together give <b>more power</b> at the same 28 V.':`Only ${Math.abs(V1-V2).toFixed(1)} V difference and the higher generator takes most of the load: DC load sharing needs <b>almost equal voltages</b>.`}
   say.innerHTML=m}
  const c=root.querySelector('#pa-c');
  const sM=U.seg(c,{label:'System',opts:[['ac','AC generators'],['dc','DC generators']],val:'ac',on:v=>{mode=v;vis()}});
  const g=document.createElement('div');c.appendChild(g);const gd=document.createElement('div');c.appendChild(gd);
  const sV=U.slider(g,{label:'GEN 2 voltage',min:100,max:130,val:V,fmt:v=>v+' V',on:v=>{V=v}});
  const sF=U.slider(g,{label:'GEN 2 frequency',min:390,max:410,step:.5,val:F,fmt:v=>v+' Hz',on:v=>{F=v}});
  const sP=U.slider(g,{label:'GEN 2 phase difference',min:-180,max:180,step:5,val:P,fmt:v=>v+'\u00b0',on:v=>{P=v}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Close GCB 2</button><button type="button" class="btn">Open</button>';g.appendChild(bt);
  const [bC,bO]=bt.querySelectorAll('button');
  bC.addEventListener('click',()=>{if(indep)indep=false;if(okV()&&okF()&&okP()){closed=true;msgx=''}else{msgx='<span class="no">Synchroniser refuses</span>: '+[!okV()&&'voltage',!okF()&&'frequency',!okP()&&'phase'].filter(Boolean).join(', ')+' not matched.';U.later(()=>msgx='',3000)}});
  bO.addEventListener('click',()=>{closed=false});
  const sT=U.slider(g,{label:'GEN 2 drive torque (load controller)',min:-8,max:8,val:0,on:v=>{torq=v}});
  const sE=U.slider(g,{label:'GEN 2 excitation',min:-8,max:8,val:0,on:v=>{exc=v}});
  const s1=U.slider(gd,{label:'DC GEN 1 voltage',min:27,max:29,step:.1,val:28,fmt:v=>v.toFixed(1)+' V',on:v=>{V1=v}});
  const s2=U.slider(gd,{label:'DC GEN 2 voltage',min:27,max:29,step:.1,val:28,fmt:v=>v.toFixed(1)+' V',on:v=>{V2=v}});
  function vis(){g.style.display=mode==='ac'?'':'none';gd.style.display=mode==='dc'?'':'none'}
  vis();U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msgx='';indep=false;gen++};
  const base=()=>{clr();sM.set('ac');closed=false;sT.set(0);sE.set(0)};
  // ---------- ADVANCED MODE ----------
  // Indicative 90 kVA, 115/200 V, 400 Hz generator: per-phase synchronous reactance Xs ~0.6 ohm (load sharing),
  // subtransient X'' ~0.06 ohm (closing current). P = 3 E V sin(d)/Xs, Q = 3 V (E cos d - V)/Xs (round-rotor model).
  // Closing current I = |dV| / (2 X''), |dV| = sqrt(V1^2 + V2^2 - 2 V1 V2 cos theta) (two machines in series). Slip shown 10x slower.
  let adv=false,gen=0;const XS=.6,XD=.06,VB=115;
  const to=(sl,v,ms)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)})};
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="fig eng"><svg id="pp-f" viewBox="0 0 360 170" role="img" aria-label="Synchroscope and phasors"></svg></div>
  <div class="kv" id="pp-k"></div><p class="formula" id="pp-fm" style="font-size:13px;line-height:1.5"></p>
  <div class="graph" id="pp-g" style="height:200px"></div>
  <p class="say" id="pp-say">Advanced: real phasors. With GCB 2 open the pointer of the synchroscope turns at the slip frequency (shown 10\u00d7 slower). Once paralleled, drive torque moves the load angle \u03b4, excitation moves the length of E.</p>
  <div class="card" id="pp-pc" style="margin-bottom:0"></div>`;
  root.insertBefore(av,c);
  const af=av.querySelector('#pp-f'),ak=av.querySelector('#pp-k'),afm=av.querySelector('#pp-fm'),ag=av.querySelector('#pp-g'),asay=av.querySelector('#pp-say'),apc=av.querySelector('#pp-pc');
  const dV=th=>Math.sqrt(VB*VB+V*V-2*VB*V*Math.cos(th*Math.PI/180));
  const shares=()=>{const kw1=Math.max(0,Math.min(80,40-torq*4)),kw2=80-kw1,kv1=Math.max(0,Math.min(40,20-exc*2)),kv2=40-kv1;
   const ph=(kw,kv)=>{const a=kw*1000*XS/(3*VB),b=kv*1000*XS/(3*VB)+VB;return{E:Math.hypot(a,b),d:Math.atan2(a,b)*180/Math.PI}};return{kw1,kw2,kv1,kv2,g1:ph(kw1,kv1),g2:ph(kw2,kv2)}};
  function advFig(){let s='';const cx=70,cy=82,R=56;
   // synchroscope
   s+=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#060b12" stroke="#8d9cb2" stroke-width="2"/><path d="M${cx} ${cy-R} l-6 -8 h12z" fill="#44e07f"/><rect x="${cx-12}" y="${cy-R-2}" width="24" height="10" fill="none"/>`;
   s+=`<text x="138" y="14" fill="#8d9cb2" font-size="9.5" text-anchor="end">FAST\u21bb</text><text x="2" y="14" fill="#8d9cb2" font-size="9.5">\u21baSLOW</text>`;
   const th=closed?0:P,a=(th-90)*Math.PI/180;
   s+=`<line x1="${cx}" y1="${cy}" x2="${cx+(R-8)*Math.cos(a)}" y2="${cy+(R-8)*Math.sin(a)}" stroke="${Math.abs(th)<=10?'#44e07f':'#ffb23f'}" stroke-width="4" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="5" fill="#e6edf6"/>`;
   s+=`<text x="${cx}" y="${cy+R+16}" fill="#8d9cb2" font-size="10" text-anchor="middle">synchroscope \u00b7 slip ${(F-400).toFixed(1)} Hz</text>`;
   // phasors
   const ox=250,oy=88,sc=closed?.5:.47;const arr=(x2,y2,col,lab,lx,ly)=>`<line x1="${ox}" y1="${oy}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="3"/><circle cx="${x2}" cy="${y2}" r="3.5" fill="${col}"/><text x="${lx}" y="${ly}" fill="${col}" font-size="10.5" font-weight="700">${lab}</text>`;
   if(!closed){const x1=ox+VB*sc*1.4,y1=oy,ang=-P*Math.PI/180,x2=ox+V*sc*1.4*Math.cos(ang),y2=oy+V*sc*1.4*Math.sin(ang);
    s+=arr(x1,y1,'#ff8a3d','V bus',x1-30,y1+14)+arr(x2,y2,'#e27af0','V gen 2',x2+(x2>ox?4:-48),y2-6);
    s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ff5a50" stroke-width="2.5" stroke-dasharray="5 3"/><text x="${(x1+x2)/2+4}" y="${(y1+y2)/2}" fill="#ff5a50" font-size="10.5" font-weight="700">\u0394V</text>`}
   else{const sh=shares(),L=e=>e*sc*.9,p=(g,col,lab,dy)=>{const an=-g.d*Math.PI/180;return arr(ox+L(g.E)*Math.cos(an),oy+L(g.E)*Math.sin(an),col,lab,ox+L(g.E)*Math.cos(an)+4,oy+L(g.E)*Math.sin(an)+dy)};
    s+=arr(ox+VB*sc*.9,oy,'#3fc8f4','V bus',ox+VB*sc*.9-10,oy+14)+p(sh.g1,'#ff8a3d','E1',-4)+p(sh.g2,'#e27af0','E2',12);
    s+=`<text x="358" y="14" fill="#8d9cb2" font-size="9.5" text-anchor="end">|E|: excitation \u00b7 \u03b4: torque</text>`}
   af.innerHTML=s}
  function advGraph(){const w=ag.clientWidth||340,h=ag.clientHeight||200,l=42,rr=10,t=14,b=30,W=w-l-rr,Hh=h-t-b,X=th=>l+W*(th+180)/360,Y=i=>t+Hh*(1-i/2500);
   let s=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="B612,sans-serif"><rect x="${X(-10)}" y="${t}" width="${X(10)-X(-10)}" height="${Hh}" fill="#44e07f" fill-opacity=".15"/>`;
   for(let i=0;i<=2500;i+=500)s+=`<line x1="${l}" x2="${l+W}" y1="${Y(i)}" y2="${Y(i)}" stroke="#1e2b40"/><text x="${l-4}" y="${Y(i)+4}" fill="#8d9cb2" font-size="10" text-anchor="end">${i}</text>`;
   for(const th of [-180,-90,0,90,180])s+=`<text x="${X(th)}" y="${t+Hh+13}" fill="#8d9cb2" font-size="10" text-anchor="middle">${th}\u00b0</text>`;
   s+=`<line x1="${l}" x2="${l+W}" y1="${Y(260)}" y2="${Y(260)}" stroke="#ffb23f" stroke-dasharray="4 3"/><text x="${l+W-2}" y="${Y(260)-4}" fill="#ffb23f" font-size="9.5" text-anchor="end">rated current ~260 A</text>`;
   let pts=[];for(let i=0;i<=72;i++){const th=-180+i*5;pts.push(X(th).toFixed(1)+','+Y(Math.min(2500,dV(th)/(2*XD))).toFixed(1))}
   s+=`<polyline fill="none" stroke="#44e07f" stroke-width="2.5" points="${pts.join(' ')}"/>`;
   if(!closed&&!indep){const i=Math.min(2500,dV(P)/(2*XD));s+=`<circle cx="${X(P)}" cy="${Y(i)}" r="6" fill="#ffb23f" stroke="#0a111b" stroke-width="2"/>`}
   s+=`<text x="${l+4}" y="${t+10}" fill="#8d9cb2" font-size="9.5">current if GCB 2 closed now (A)</text><text x="${l+W}" y="${h-3}" fill="#8d9cb2" font-size="10" text-anchor="end">phase difference \u03b8 \u2192</text>`;
   ag.innerHTML=s+'</svg>'}
  function advPaint(){if(mode!=='ac'){ak.innerHTML='';afm.innerHTML=`DC: I<sub>gen</sub> = (V<sub>gen</sub> \u2212 V<sub>bus</sub>) / R, R \u2248 0.002 \u03a9 (cables + brushes)<br>\u0394V ${(V1-V2).toFixed(1)} V \u2192 load shift \u2248 ${Math.round(Math.abs(V1-V2)/.004)} A between the generators`;af.innerHTML='';return}
   advFig();
   if(closed){const sh=shares();ak.innerHTML=`<div><small>\u03b41 / \u03b42</small><b>${Math.round(sh.g1.d)}/${Math.round(sh.g2.d)}<i>\u00b0</i></b></div><div><small>E1 / E2</small><b>${Math.round(sh.g1.E)}/${Math.round(sh.g2.E)}<i>V</i></b></div><div><small>Bus</small><b>${VB}<i>V</i></b></div>`;
    afm.innerHTML=`P = 3\u00b7E\u00b7V\u00b7sin\u03b4 / Xs \u2192 GEN 2 ${Math.round(sh.kw2)} kW<br>Q = 3\u00b7V\u00b7(E\u00b7cos\u03b4 \u2212 V) / Xs \u2192 GEN 2 ${Math.round(sh.kv2)} kVAR<br><span style="color:#8d9cb2;font-weight:400">V = 115 V per phase, Xs \u2248 0.6 \u03a9 (indicative)</span>`}
   else{const d=dV(P),i=d/(2*XD);ak.innerHTML=`<div><small>|\u0394V|</small><b class="${d>20?'dn':''}">${Math.round(d)}<i>V</i></b></div><div><small>Closing I</small><b class="${i>300?'dn':''}">${U.fmtN(Math.round(i/10)*10)}<i>A</i></b></div><div><small>Slip</small><b>${(F-400).toFixed(1)}<i>Hz</i></b></div>`;
    afm.innerHTML=`|\u0394V| = \u221a(V\u2081\u00b2 + V\u2082\u00b2 \u2212 2V\u2081V\u2082cos\u03b8) = ${Math.round(d)} V<br>I = |\u0394V| / (2\u00b7X\u2033) = ${U.fmtN(Math.round(i))} A <span style="color:#8d9cb2;font-weight:400">(X\u2033 \u2248 0.06 \u03a9)</span>`}
   advGraph()}
  let tk=0,pf=0;U.loop(dt=>{if(!adv||mode!=='ac'||closed||indep)return;if(Math.abs(F-400)>.01){if(pf!==P)pf=P;pf+=36*(F-400)*dt;pf=((pf+180)%360+360)%360-180;P=pf;sP.set(Math.round(pf/5)*5,false)}});
  U.loop(dt=>{if(!root.classList.contains('adv-on'))return;tk+=dt;if(tk>.1){tk=0;advPaint()}});
  const PC=[
   {q:'GCB 2 open, GEN 2 is 1 Hz faster than the bus. The synchroscope pointer...',o:['Turns clockwise (FAST)','Turns anticlockwise','Stands still'],k:0,run:()=>{base();sV.set(115);sP.set(0);sF.set(401)},why:'The pointer turns at the slip frequency, in the FAST direction when the incoming generator is faster. Close the breaker only when it turns slowly and passes 12 o\u2019clock.'},
   {q:'Paralleled. You increase GEN 2 excitation only. What changes?',o:['kW split','kVAR split','Frequency'],k:1,run:()=>{base();sV.set(115);sF.set(400);sP.set(0);closed=true;L(()=>to(sE,6,1500),400)},why:'Excitation changes the length of E2 (its EMF) but not the load angle: only the reactive load moves.'},
   {q:'Paralleled. You increase GEN 2 drive torque only. What changes?',o:['kW split','kVAR split','Bus voltage'],k:0,run:()=>{base();sV.set(115);sF.set(400);sP.set(0);closed=true;L(()=>to(sT,6,1500),400)},why:'More torque advances E2 (bigger load angle \u03b4): GEN 2 takes more real load and GEN 1 less.'},
   {q:'Voltage and frequency matched, phase 180\u00b0 apart. Closing current compared with 10\u00b0 apart is about...',o:['The same','2\u00d7','10\u00d7'],k:2,run:()=>{base();sV.set(115);sF.set(400);sP.set(10);L(()=>to(sP,180,2000),400)},why:'|\u0394V| = 2V\u00b7sin(\u03b8/2): 20 V at 10\u00b0 but 230 V at 180\u00b0, about 11\u00d7 the current.'}];
  let pi=0;
  function card(){const cc=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${cc.q}</p><div class="opts">${cc.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${x}</button>`).join('')}</div><p class="legend" id="pp-why"></p><button type="button" class="btn" id="pp-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===cc.k)x.classList.add('ok')});if(i!==cc.k)b.classList.add('ko');
    apc.querySelector('#pp-why').innerHTML=(i===cc.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+cc.why+' Watch the simulator.';cc.run()}));
   apc.querySelector('#pp-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  const api={

   sync(){base();sV.set(122);sF.set(404);sP.set(90);L(()=>bC.click(),800);L(()=>sV.to(115,900),2000);L(()=>sF.to(400,900),3000);L(()=>sP.to(0,900),4000);L(()=>bC.click(),5300)},
   share(){base();sV.set(115);sF.set(400);sP.set(0);closed=true;L(()=>sE.to(6,1200),900);L(()=>sE.to(0,800),3000);L(()=>sT.to(6,1200),4000)},
   dc(){clr();sM.set('dc');s1.set(28);s2.set(28);L(()=>s2.to(28.4,1500),1500)},
   indep(){base();sV.set(115);sF.set(400);indep=true;sP.set(0);L(()=>sP.to(150,2500),800)},
   advShare(){base();sV.set(115);sF.set(400);sP.set(0);closed=true;asay.innerHTML='Paralleled. First the drive torque of GEN 2 rises: E2 swings ahead (\u03b4 grows) and takes kW. Then its excitation rises: E2 gets longer and takes kVAR.';L(()=>to(sT,6,1500),500);L(()=>to(sE,6,1500),3000)},
   advSync(){base();sV.set(115);sP.set(-150);sF.set(401);asay.innerHTML='GEN 2 is 1 Hz fast (shown 10\u00d7 slower): the pointer turns clockwise and the closing current (graph) swings from huge at 180\u00b0 to small near 0\u00b0. The synchroniser closes the breaker inside the green window.';let done=false;for(let ms=1500;ms<9000;ms+=50)L(()=>{if(!done&&Math.abs(P)<6){done=true;sF.set(400);bC.click()}},ms)},
   mode(on){adv=on;if(on){U.observe(ag,advGraph)}}
  };return api;
 }
});
}
