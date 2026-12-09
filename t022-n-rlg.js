/* 022-05-01 \u00b7 Ring laser gyro, detailed model.
   Geometry: equilateral He-Ne ring in a Zerodur block, side s; perimeter P = 3s, enclosed area A = (\u221a3/4)s\u00b2.
   Sagnac scale factor: \u0394f = 4A\u00b7\u03a9/(\u03bb\u00b7P), \u03bb = 632.8 nm  \u2192 1592 Hz per \u00b0/s for s = 10 cm (one fringe = 2.26 arcsec).
   Lock-in (Adler): without dither \u0394f = K\u00b7sign(\u03a9)\u00b7\u221a(\u03a9\u00b2 \u2212 \u03a9L\u00b2) for |\u03a9| > \u03a9L, else 0. \u03a9L ~ 0.01\u20130.1 \u00b0/s (tens to hundreds of \u00b0/h)
   depending on mirror backscatter: Earth rate (15 \u00b0/h = 0.0042 \u00b0/s) is deep inside the band.
   Mechanical dither: ~400 Hz, peak rate ~100 \u00b0/s; the input sweeps through the band in ~0.2 \u00b5s, ~0.02 % of the time;
   what is left shows up as angle random walk (~0.003 \u00b0/\u221ah). Values indicative of a navigation-grade RLG. */
{
const U=ATPL.U;
const LAM=632.8e-9,D2R=Math.PI/180,ARW=0.003,DF=400,DA=100;
const K=s=>Math.sqrt(3)*s/(3*LAM)*D2R; // Hz per \u00b0/s
const fr=v=>{const a=Math.abs(v);if(a===0)return['0','\u00b0/s'];if(a<1)return[(v*3600).toFixed(a*3600<10?1:0),'\u00b0/h'];return[v.toFixed(a<10?2:1),'\u00b0/s']};
const fq=f=>{const a=Math.abs(f);return a>=1e4?[(a/1e3).toFixed(1),'kHz']:a>=1e3?[(a/1e3).toFixed(2),'kHz']:[a.toFixed(a<10?1:0),'Hz']};
ATPL.add({id:'n-rlg',subj:'022',sub:'022-05-01',n:1,adv:true,
 title:'Ring laser gyro: Sagnac effect, lock-in and dither',
 short:'Two laser beams go round a glass triangle in opposite directions; rotation makes their frequencies differ (Sagnac); lock-in at low rates is cured by dither; measures rotation only',
 weight:'~12%',
 expl:'A <b>ring laser gyro (RLG)</b> has no spinning rotor. A triangular <b>Zerodur glass block</b> has a thin bore filled with <b>helium-neon</b>; a high voltage between one <b>cathode</b> and two <b>anodes</b> makes the gas lase. Three <b>mirrors</b> send <b>two beams round the triangle in opposite directions</b>. Each beam lases at the frequency that fits a whole number of wavelengths in its path. When the block turns about its <b>sensitive axis</b> (perpendicular to the triangle), the path is longer for the beam going with the rotation and shorter for the other (<b>Sagnac effect</b>), so their <b>frequencies split</b>: \u0394f = 4A\u00b7\u03a9 / (\u03bb\u00b7P). A prism behind the output mirror makes the two beams <b>interfere</b>: the fringes move past two photodiodes, and each fringe counted is a fixed small <b>angle</b>. At very slow rates the beams <b>lock</b> to one frequency (backscatter from the mirrors couples them): the gyro reads zero. A piezo <b>dither</b> motor vibrates the block so the input rate spends almost no time inside that lock-in band.',
 traps:[
  {q:'Principle: the FREQUENCY DIFFERENCE between two laser beams travelling in opposite directions round the ring. It measures ROTATION (rate, or angle increments) about its sensitive axis only, not acceleration.',
   a:'Parts: glass (Cervit/Zerodur) block, mirrors, He-Ne lasing gas, cathode and anodes, readout prism and detector, dither motor. <span class="no">Trap:</span> \u201crotor\u201d, \u201cgimbals\u201d, \u201cmeasures acceleration\u201d, \u201ccompensates Earth-rate wander\u201d. Watch the fringes reverse when the rotation reverses: the two photodiodes see them in the opposite order.',
   show:s=>s.rate()},
  {q:'Lock-in: at very low rotation rates the two beams lock to the same frequency and the gyro reads zero. Dither (a small mechanical vibration of the block) keeps it out of the lock-in band.',
   a:'Without dither, slow rotations like the Earth\u2019s 15\u00b0/h (0.004\u00b0/s) are lost completely, and rates just above the band are under-read. That is why an RLG could not gyrocompass during alignment without dither.',
   show:s=>s.lock()},
  {q:'Dither: the block is vibrated at a few hundred Hz with a peak rate of about 100\u00b0/s, so the input sweeps through the lock-in band in a fraction of a microsecond. The dither motion itself is removed from the output.',
   a:'Dither does not remove lock-in, it makes the time spent inside the band tiny (about 0.02 % here). What is left is a small random error that grows with \u221atime (angle random walk). <span class="no">Trap:</span> \u201cdither cools the gas\u201d, \u201cdither aligns the gyro\u201d, \u201cdither measures acceleration\u201d.',
   show:s=>s.dither(),adv:true},
  {q:'Scale factor: \u0394f = 4A\u00b7\u03a9 / (\u03bb\u00b7P). A bigger ring gives more fringes per degree, so finer resolution. Each fringe counted is a fixed angle increment: the RLG output is really an angle.',
   a:'Advantages over a spinning-mass gyro: no rotor or bearings, no spin-up time (fast start), insensitive to g and vibration, long life, digital output. Compare the pulse weight of the 5, 10 and 15 cm rings.',
   show:s=>s.size(),adv:true},
  {q:'A strapdown IRS uses three RLGs (one per axis) and three accelerometers, fixed to the aircraft structure. Each gyro gives the rate about one body axis.',
   a:'The sensitive axis is perpendicular to the plane of the triangle.',
   show:s=>s.axis()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="rl-f" viewBox="0 0 360 300" role="img" aria-label="Ring laser gyro cutaway"></svg></div>
  <p class="legend" id="rl-lg"></p>
  <div class="kv" id="rl-k"></div><p class="say" id="rl-say"></p>
  <div class="ctls" id="rl-c0"></div>
  <div class="graph adv" style="height:230px"><svg id="rl-g" aria-label="Gyro output"></svg></div>
  <div class="ctls adv" id="rl-c"></div>`;
  const f=root.querySelector('#rl-f'),g=root.querySelector('#rl-g'),k=root.querySelector('#rl-k'),say=root.querySelector('#rl-say');
  root.querySelector('#rl-lg').innerHTML='\u2460 Zerodur block \u2461 flat mirror \u2462 path-length-control mirror (piezo) \u2463 output mirror (partly transparent) \u2464 combining prism + 2 photodiodes \u2465 cathode \u2466 anodes \u2467 dither motor. <span style="color:#3fc8f4">Cyan</span> = clockwise beam, <span style="color:#e27af0">magenta</span> = anticlockwise beam. Dither drawn enlarged and slowed (real: about 400 Hz).';
  let u=0,dir=1,dith=true,ol=.03,side=.10,view='tf',hlAxis=false,msg='',t=0,fph=0,ang=0;
  const rate=()=>u<=0?0:dir*10**(-3+5*u/100);           // \u00b0/s
  const out=()=>{const w=rate();if(dith)return w;const a=Math.abs(w);return a<=ol?0:Math.sign(w)*Math.sqrt(w*w-ol*ol)};
  // geometry
  const C=[180,177],V=[[180,38],[300,246],[60,246]];
  const lerp=(a,b,q)=>[a[0]+(b[0]-a[0])*q,a[1]+(b[1]-a[1])*q];
  const M=V.map(v=>lerp(v,C,.08)),B=M.map(m=>lerp(C,m,1.17)),sc=q=>M.map(m=>lerp(C,m,q));
  const pth=ps=>'M'+ps.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' L')+'Z';
  const mid=(a,b)=>lerp(a,b,.5);
  const AL=mid(M[0],M[2]),AR=mid(M[0],M[1]),KC=mid(M[1],M[2]);
  const mirror=(i,col,n)=>{const m=M[i],d=[C[0]-m[0],C[1]-m[1]],L=Math.hypot(...d),ux=d[0]/L,uy=d[1]/L,px=-uy,py=ux,h=15;
   const a=[m[0]-ux*3+px*h,m[1]-uy*3+py*h],b=[m[0]-ux*3-px*h,m[1]-uy*3-py*h];
   return `<path d="M${a[0].toFixed(1)} ${a[1].toFixed(1)} L${b[0].toFixed(1)} ${b[1].toFixed(1)}" style="stroke:${col};stroke-width:6;stroke-linecap:round"/>`+
    `<path d="M${(a[0]-ux*5).toFixed(1)} ${(a[1]-uy*5).toFixed(1)} L${(b[0]-ux*5).toFixed(1)} ${(b[1]-uy*5).toFixed(1)}" style="stroke:#55657c;stroke-width:5;stroke-linecap:round"/>`+
    `<text class="lbl" x="${(m[0]-ux*24).toFixed(1)}" y="${(m[1]-uy*24+4).toFixed(1)}" text-anchor="middle" style="fill:#c9d6e6">${n}</text>`};
  const defs=`<defs><linearGradient id="rl-gl" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2a5577" stop-opacity=".75"/><stop offset=".55" stop-color="#14304a" stop-opacity=".7"/><stop offset="1" stop-color="#0c1d30" stop-opacity=".8"/></linearGradient>
   <filter id="rl-bl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
   <radialGradient id="rl-ca" cx=".4" cy=".3"><stop offset="0" stop-color="#e9eef4"/><stop offset=".6" stop-color="#9aa8b8"/><stop offset="1" stop-color="#596779"/></radialGradient></defs>`;
  function fig(){
   const locked=!dith&&rate()!==0&&out()===0,o=out();
   const da=dith?1.6*Math.sin(t*2*Math.PI*9):0;
   let s=defs+`<g transform="rotate(${da.toFixed(2)} ${C[0]} ${C[1]})">`;
   s+=`<path d="${pth(B)}" style="fill:url(#rl-gl);stroke:#5d8fb8;stroke-width:2;stroke-linejoin:round"/>`;
   s+=`<path d="${pth(sc(1.12))}" style="fill:none;stroke:#9cc4e4;stroke-width:1;opacity:.35;stroke-linejoin:round"/>`;
   s+=`<path d="${pth(M)}" style="fill:none;stroke:#050a10;stroke-width:9;stroke-linejoin:round"/>`;
   // He-Ne discharge: anode -> corner -> cathode on both sides, opposite senses
   const fl=.45+.12*Math.sin(t*23)+.06*Math.sin(t*37);
   s+=`<path d="M${AL} L${M[2]} L${KC} M${AR} L${M[1]} L${KC}" style="fill:none;stroke:#ff5c8a;stroke-width:7;opacity:${fl.toFixed(2)};filter:url(#rl-bl)"/>`;
   s+=`<path d="M${AL} L${M[2]} L${KC} M${AR} L${M[1]} L${KC}" style="fill:none;stroke:#ff9fb8;stroke-width:1.6;opacity:.7"/>`;
   // beams
   const cw=pth(sc(1.025)),ccw=pth(sc(.975)),sp=70;
   s+=`<path d="${cw}" style="fill:none;stroke:#3fc8f4;stroke-width:1.8;stroke-dasharray:9 13;stroke-dashoffset:${(-t*sp).toFixed(1)}"/>`;
   s+=`<path d="${ccw}" style="fill:none;stroke:#e27af0;stroke-width:1.8;stroke-dasharray:9 13;stroke-dashoffset:${(t*sp).toFixed(1)}"/>`;
   // electrodes
   const elx=(p,lab,n,right)=>{const d=[p[0]-C[0],p[1]-C[1]],L=Math.hypot(...d),q=[p[0]+d[0]/L*26,p[1]+d[1]/L*26];
    return `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} L${q[0].toFixed(1)} ${q[1].toFixed(1)}" style="stroke:#b8c4d2;stroke-width:3"/><circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="6" style="fill:#d6a64a;stroke:#6b5122"/><text class="lbl2" x="${(q[0]+(right?10:-10)).toFixed(1)}" y="${(q[1]+4).toFixed(1)}" text-anchor="${right?'start':'end'}" style="fill:#c9d6e6">${n} ${lab}</text>`};
   s+=elx(AL,'anode','\u2466',false)+elx(AR,'anode','\u2466',true);
   s+=`<path d="M${KC[0]-24} ${KC[1]+12} A24 22 0 0 0 ${KC[0]+24} ${KC[1]+12}Z" style="fill:url(#rl-ca);stroke:#3d4a5a"/><text class="lbl2" x="${KC[0]}" y="${KC[1]+46}" text-anchor="middle" style="fill:#c9d6e6">\u2465 cathode</text>`;
   // mirrors
   s+=mirror(0,'#f2c14e','\u2462')+mirror(1,'#bfe3ff','\u2463')+mirror(2,'#e8eef6','\u2461');
   // dither motor at centre
   for(let i=0;i<3;i++){const a=i*120+30,r1=16,r2=52,x1=C[0]+r1*Math.cos(a*D2R),y1=C[1]+r1*Math.sin(a*D2R),x2=C[0]+r2*Math.cos(a*D2R),y2=C[1]+r2*Math.sin(a*D2R);
    s+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" style="stroke:#7c8da3;stroke-width:5"/><path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" style="stroke:${dith?'#ffb23f':'#3a4658'};stroke-width:2;stroke-dasharray:4 3"/>`}
   s+=`<text class="lbl" x="${C[0]+20}" y="${C[1]-22}" style="fill:#c9d6e6">\u2460</text>`;
   s+=`</g>`;
   s+=`<circle cx="${C[0]}" cy="${C[1]}" r="15" style="fill:#1a2536;stroke:#7c8da3;stroke-width:2"/><text class="lbl2" x="${C[0]}" y="${C[1]+4}" text-anchor="middle" style="fill:${dith?'#ffb23f':'#8d9cb2'}">\u2467</text>`;
   if(hlAxis)s+=`<circle cx="${C[0]}" cy="${C[1]}" r="22" style="fill:none;stroke:#44e07f;stroke-width:3"/><circle cx="${C[0]}" cy="${C[1]}" r="4" style="fill:#44e07f"/><text class="lbl" x="10" y="292" style="fill:#44e07f">\u25ce sensitive axis: out of the page</text>`;
   // readout optics at the output mirror
   const pr=lerp(C,M[1],1.36);
   s+=`<path d="M${pr[0]-10} ${pr[1]+10} L${pr[0]+12} ${pr[1]-8} L${pr[0]+12} ${pr[1]+12}Z" style="fill:#9fd8ff;opacity:.55;stroke:#cfefff"/>`;
   s+=`<rect x="${pr[0]+15}" y="${pr[1]-9}" width="7" height="9" style="fill:#20324a;stroke:#9fb0c4"/><rect x="${pr[0]+15}" y="${pr[1]+2}" width="7" height="9" style="fill:#20324a;stroke:#9fb0c4"/>`;
   s+=`<path d="M${pr[0]+22} ${pr[1]-4} H350 V112" style="fill:none;stroke:#5d6f88;stroke-width:1.2;stroke-dasharray:3 3"/><text class="lbl2" x="${pr[0]-6}" y="${pr[1]+28}" style="fill:#c9d6e6">\u2464</text>`;
   // fringe window
   const wx=252,wy=22,ww=100,wh=46,per=24;
   s+=`<text class="lbl2" x="${wx}" y="${wy-6}" style="fill:#c9d6e6">fringe pattern</text><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="6" style="fill:#03060a;stroke:#2c3d57"/>`;
   for(let i=0;i<ww;i+=4){const ph=2*Math.PI*(i/per)-fph,b=(1+Math.cos(ph))/2;s+=`<rect x="${wx+i}" y="${wy+3}" width="4" height="${wh-6}" style="fill:#ff3b30;opacity:${(.08+.85*b*b).toFixed(2)}"/>`}
   const pdA=wx+30,pdB=wx+36;const lit=x=>(1+Math.cos(2*Math.PI*((x-wx)/per)-fph))/2>.6;
   s+=`<rect x="${pdA-2}" y="${wy+wh-12}" width="4" height="9" style="fill:${lit(pdA)?'#44e07f':'#294033'}"/><rect x="${pdB-2}" y="${wy+wh-12}" width="4" height="9" style="fill:${lit(pdB)?'#44e07f':'#294033'}"/><text class="lbl2" x="${pdA-8}" y="${wy+wh+12}" style="fill:#8d9cb2">A B</text>`;
   if(locked)s+=`<rect x="${wx+8}" y="${wy+12}" width="${ww-16}" height="22" rx="4" style="fill:#3a2a00;stroke:#ffb23f"/><text class="lbl" x="${wx+ww/2}" y="${wy+27}" text-anchor="middle" style="fill:#ffb23f">LOCK-IN \u0394f = 0</text>`;
   const [fa,fu]=fq(o*K(side));s+=`<text class="lbl" x="${wx}" y="${wy+wh+28}" style="fill:#44e07f">\u0394f ${fa} ${fu}</text><text class="lbl2" x="${wx}" y="${wy+wh+42}" style="fill:#8d9cb2">${o===0?'fringes still':o>0?'moving \u2192 (A before B)':'moving \u2190 (B before A)'}</text>`;
   f.innerHTML=s}
  function graph(){const W=g.clientWidth,H=g.clientHeight;if(!W)return;
   const l=46,r=W-12,tp=view==='tf'?16:30,b=view==='tf'?H-30:H-44;let s='';
   if(view==='tf'){const X=5*ol,xs=v=>l+(r-l)*(v+X)/(2*X),ys=v=>b-(b-tp)*(v+X)/(2*X);
    s+=`<rect x="${xs(-ol)}" y="${tp}" width="${xs(ol)-xs(-ol)}" height="${b-tp}" style="fill:#ff5a50;opacity:.12"/>`;
    s+=`<path d="M${l} ${ys(0)} H${r} M${xs(0)} ${tp} V${b}" style="stroke:#33445e"/>`;
    s+=`<path d="M${xs(-X)} ${ys(-X)} L${xs(X)} ${ys(X)}" style="stroke:${dith?'#44e07f':'#5d6f88'};stroke-width:${dith?3:1.5};${dith?'':'stroke-dasharray:5 5'}"/>`;
    let d='';for(let i=0;i<=200;i++){const v=-X+2*X*i/200,a=Math.abs(v),o=a<=ol?0:Math.sign(v)*Math.sqrt(v*v-ol*ol);d+=(i?'L':'M')+xs(v).toFixed(1)+' '+ys(o).toFixed(1)}
    s+=`<path d="${d}" style="fill:none;stroke:#ffb23f;stroke-width:${dith?1.5:3};opacity:${dith?.45:1}"/>`;
    const w=rate(),cw=Math.max(-X,Math.min(X,w));s+=`<circle cx="${xs(cw)}" cy="${ys(Math.max(-X,Math.min(X,out())))}" r="6" style="fill:#fff;stroke:#3fc8f4;stroke-width:3"/>`;
    if(Math.abs(w)>X)s+=`<text class="lbl" x="${w>0?r-4:l+4}" y="${tp+14}" text-anchor="${w>0?'end':'start'}" style="fill:#3fc8f4">input ${fr(w).join('')} (off scale)</text>`;
    const [oa]=fr(ol);s+=`<text class="lbl2" x="${xs(ol)+4}" y="${tp+12}" style="fill:#ff8a80">lock-in band \u00b1${oa}\u00b0/h</text>`;
    s+=`<text class="lbl2" x="${l}" y="${H-8}">input rate \u2192 (\u00b1${fr(X).join('')})</text><text class="lbl2" x="4" y="${tp+4}">output</text>`;
    s+=`<text class="lbl2" x="${r}" y="${b-8}" text-anchor="end" style="fill:${dith?'#44e07f':'#ffb23f'}">${dith?'dither ON: straight line':'no dither: dead band'}</text>`}
   else{const T=2/DF,Y=120,xs=q=>l+(r-l)*q/T,ys=v=>b-(b-tp)*(v+Y)/(2*Y),w=rate();
    s+=`<path d="M${l} ${ys(0)} H${r}" style="stroke:#33445e"/>`;
    s+=`<rect x="${l}" y="${ys(ol)-1}" width="${r-l}" height="2" style="fill:#ff5a50"/>`;
    let d='';for(let i=0;i<=240;i++){const q=T*i/240,v=w+DA*Math.sin(2*Math.PI*DF*q);d+=(i?'L':'M')+xs(q).toFixed(1)+' '+ys(v).toFixed(1)}
    s+=`<path d="${d}" style="fill:none;stroke:#3fc8f4;stroke-width:2.4"/>`;
    const x=Math.min(.999,Math.abs(w)/DA),c=Math.sqrt(1-x*x),frac=2*ol/(Math.PI*DA*c)*100,tc=2*ol/(DA*2*Math.PI*DF*c)*1e6;
    s+=`<text class="lbl2" x="${l}" y="14">rate seen by the ring: input + dither</text><text class="lbl2" x="${l}" y="26">\u00b1${DA}\u00b0/s at ${DF} Hz (2 cycles = 5 ms)</text>`;
    s+=`<text class="lbl2" x="${l}" y="${H-24}" style="fill:#ff8a80">red line = lock-in band (to scale it is a hair)</text><text class="lbl2" x="${l}" y="${H-9}" style="fill:#ff8a80">crossed in ${tc.toFixed(2)} \u00b5s, ${frac.toFixed(3)} % of the time</text>`;
    s+=`<text class="lbl2" x="4" y="${ys(Y)+10}">+${Y}</text><text class="lbl2" x="4" y="${ys(-Y)}">\u2212${Y}</text>`}
   g.innerHTML=s}
  function kv(){const w=rate(),o=out(),[ia,iu]=fr(w),[oa,ou]=fr(o),[fa,fu]=fq(o*K(side)),pw=206265*D2R/K(side)/D2R;
   const err=dith?ARW:Math.abs(w-o)*3600,lk=fr(ol);
   k.innerHTML=`<div><small>Input rate</small><b>${ia}<i>${iu}</i></b></div><div><small>Beat \u0394f</small><b>${fa}<i>${fu}</i></b></div><div><small>Gyro output</small><b class="${Math.abs(w-o)>1e-9?'dn':''}">${oa}<i>${ou}</i></b></div>`+
    `<div class="adv"><small>1 fringe =</small><b>${(206265/(K(side)/D2R)).toFixed(2)}<i>\u2033</i></b></div><div class="adv"><small>Lock-in \u03a9L</small><b>${lk[0]}<i>${lk[1]}</i></b></div><div class="adv"><small>Error in 1 h</small><b class="${err>.05?'dn':'up'}">${err<.1?err.toFixed(3):err.toFixed(1)}<i>\u00b0</i></b></div>`;
   say.innerHTML=msg||(w===0?'No rotation: both beams have exactly the same frequency, the fringes stand still.':
    (!dith&&o===0)?`<span class="no">Lock-in:</span> ${ia} ${iu} is inside the \u00b1${lk[0]} ${lk[1]} band. Backscatter from the mirrors pulls the two beams onto one frequency: output zero, the whole rotation is lost.`:
    (!dith&&Math.abs(w-o)/Math.abs(w)>.002)?`Just above lock-in the beams are still partly pulled together: the gyro <b>under-reads</b> (${oa} instead of ${ia} ${iu}). Switch dither on.`:
    `Rotating ${w>0?'clockwise':'anticlockwise'}: the ${w>0?'cyan':'magenta'} beam has the longer path. \u0394f = 4A\u00b7\u03a9/(\u03bbP) = <b>${fa} ${fu}</b>, each fringe = ${(206265/(K(side)/D2R)).toFixed(2)} arcsec of rotation.`)}
  const c0=root.querySelector('#rl-c0'),c=root.querySelector('#rl-c');
  let sP=null;const sR=U.slider(c0,{label:'Rotation rate about the sensitive axis (log scale)',min:0,max:100,step:.1,val:0,fmt:v=>{if(v<=0)return'0';const r=10**(-3+5*v/100);const[a,b]=fr(r);return a+' '+b},on:v=>{u=v;msg='';if(sP&&String(v)!==sP.get())sP.set('x',false)}});
  sP=U.seg(c0,{label:'Presets',opts:[['0','Stopped'],['12.4','Earth 15\u00b0/h'],['40','0.1\u00b0/s'],['69.5','Rate 1 turn'],['100','100\u00b0/s']],val:'0',on:v=>{sR.set(+v)}});
  const sDir=U.seg(c0,{label:'Direction',opts:[['1','Clockwise'],['-1','Anticlockwise']],val:'1',on:v=>{dir=+v;msg=''}});
  const sD=U.seg(c0,{label:'Dither',opts:[['1','On'],['0','Off']],val:'1',on:v=>{dith=v==='1';msg=''}});
  const sV=U.seg(c,{label:'Graph',opts:[['tf','Output vs input'],['tm','Dither in time']],val:'tf',on:v=>{view=v}});
  const sM=U.seg(c,{label:'Mirror backscatter (sets lock-in)',opts:[['.03','Low: \u00b1108\u00b0/h'],['.12','High: \u00b1432\u00b0/h']],val:'.03',on:v=>{ol=+v}});
  const sS=U.seg(c,{label:'Ring side',opts:[['.05','5 cm'],['.1','10 cm'],['.15','15 cm']],val:'.1',on:v=>{side=+v}});
  let tp=0;
  U.loop((dt,now)=>{t+=dt;const o=out(),hz=Math.abs(o*K(side));fph+=Math.sign(o)*Math.min(7,Math.log10(1+hz)*1.6)*dt*2*Math.PI;
   fig();if(now-tp>100){tp=now;kv();graph()}});
  U.observe(g,graph);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hlAxis=false};
  const base=()=>{clr();sR.set(0);sDir.set('1');sD.set('1');sM.set('.03');sS.set('.1');sV.set('tf');sP.set('0',false)};
  return{
   rate(){base();L(()=>sR.set(69.5),300);L(()=>sDir.set('-1'),3500);L(()=>{msg='Reversed: the magenta beam now has the longer path, the fringes run the other way. Two photodiodes a quarter fringe apart tell the computer which way.'},3600)},
   lock(){base();sD.set('0');L(()=>sR.set(12.4),300);L(()=>sR.set(31),3600);L(()=>{sD.set('1');msg='Dither ON: the output is a straight line through zero again \u2014 even Earth rate is measured.'},7000);L(()=>sR.set(12.4),7600)},
   dither(){base();sV.set('tm');L(()=>sR.set(12.4),300);L(()=>sD.set('0'),4000);L(()=>sD.set('1'),6500)},
   size(){base();sR.set(69.5);L(()=>sS.set('.05'),1500);L(()=>sS.set('.15'),3500);L(()=>sS.set('.1'),5500)},
   axis(){base();hlAxis=true;L(()=>sR.set(60),300)},
   mode(on){if(!on){sM.set('.03');sS.set('.1');sV.set('tf')}U.observe(g,graph)}
  };
 }
});
}
