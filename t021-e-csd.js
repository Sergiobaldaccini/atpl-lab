/* 021-09-03 \u00b7 CSD / IDG: hydromechanical constant speed drive (variable engine speed in, constant generator speed out
   -> constant 400 Hz), IDG = CSD + AC generator in one case with its own oil (cooled by an oil/fuel heat exchanger),
   pilot monitors oil temperature and pressure, disconnect (dog clutch) for low oil pressure / high oil temperature,
   only with the engine running, reconnection only on the ground after engine shut-down. Frequency-wild and VSCF
   alternatives. Indicative numbers (4-pole generator at 12 000 rpm = 400 Hz). */
{
const U=ATPL.U;
ATPL.add({id:'e-csd',subj:'021',sub:'021-09-03',n:3,adv:true,
 title:'CSD and IDG: constant frequency from a variable engine',
 short:'CSD keeps the generator at constant speed = constant 400 Hz (not voltage); IDG = CSD + generator in one case; disconnect for low oil pressure / high oil temperature; reconnect only on the ground',
 weight:'~30%',
 expl:'The engine gearbox speed changes all the time, but the generator must turn at a <b>constant speed</b> to give a constant <b>400 Hz</b>. The <b>constant speed drive (CSD)</b> sits in between: a <b>hydromechanical</b> gearbox (oil pumps and motors plus a differential gear, controlled by a governor) that adds speed when the engine is slow and removes it when the engine is fast. In an <b>IDG</b> (integrated drive generator) the CSD and the AC generator share <b>one case and their own oil</b>, cooled through a heat exchanger. The pilot watches <b>oil temperature and pressure</b>. If they go wrong, the <b>disconnect</b> switch opens a dog clutch: the generator is lost for the rest of the flight, because it can only be <b>reconnected on the ground</b> with the engine stopped.',
 traps:[
  {q:'The CSD keeps the generator at constant speed so that the frequency is constant. It does not regulate the voltage: that is the voltage regulator\u2019s job.',
   a:'<span class="no">Trap:</span> \u201cprovides voltage regulation\u201d, \u201creactive load sharing\u201d, \u201ckeeps a constant ratio between engine and generator rpm\u201d. Sweep N2: input changes, output stays at 12 000 rpm.',
   show:s=>s.sweep()},
  {q:'IDG = AC generator + CSD in one unit, lubricated and operated by its own internal oil system (the oil is cooled by a heat exchanger, often with fuel). Pilots monitor oil temperature and oil pressure.',
   a:'<span class="no">Trap:</span> \u201cdriven by the engine oil system\u201d, \u201ccontrolled by the hydraulic system\u201d, \u201cDC generator + transformer\u201d.',
   show:s=>s.oil()},
  {q:'Reasons to disconnect the CSD/IDG in flight: low oil pressure and/or high oil temperature. Use the IDG DISC switch (not the GEN switch, not a circuit breaker, not a thrust reduction).',
   a:'<span class="no">Trap:</span> \u201cslight frequency variation\u201d or \u201cvoltage/kVAR variation\u201d: those are electrical problems for the GCU and the GEN switch. Watch the oil leak, then DISC.',
   show:s=>s.leak()},
  {q:'After disconnection the generator is lost for the rest of the flight: the IDG can only be reconnected on the ground after engine shut-down. Disconnect only with the engine running (the clutch needs rotation).',
   a:'<span class="no">Trap:</span> \u201creset in flight once cooled\u201d, \u201cresets automatically\u201d. Try RECONNECT in flight.',
   show:s=>s.reconnect()},
  {q:'Frequency-wild generator: no CSD, so the frequency varies with engine speed. Acceptable only for loads that do not care, such as resistive heaters (de-icing). VSCF: variable speed in, electronics convert to constant 400 Hz.',
   a:'Switch to frequency-wild and move N2: the frequency follows the engine.',
   show:s=>s.wild()},
  {adv:true,q:'Inside the CSD: a differential gear adds the speed of a hydraulic unit (swash-plate pump + motor) to the engine input. Below the straight-through speed it ADDS speed (overdrive), above it REMOVES speed (underdrive), at straight-through the trim is zero.',
   a:'The governor (flyweights) sets the swash-plate angle. <span class="no">Trap:</span> \u201cthe CSD keeps a fixed ratio\u201d: the ratio between engine and generator changes all the time; only the output speed is constant.',
   show:s=>s.advTrim()},
  {adv:true,q:'A fast engine speed change gives a short frequency excursion while the governor catches up; then 400 Hz returns. A frequency that stays out of limits is tripped by the GCU (under/over-frequency protection), it is not a reason for the IDG disconnect.',
   a:'IDG DISC is for the mechanical/oil problems (low oil pressure, high oil temperature). Electrical faults go to the GCU and the GEN switch.',
   show:s=>s.advStep()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="cs-f" viewBox="0 0 360 210" role="img" aria-label="IDG"></svg></div>
  <div class="kv" id="cs-k"></div><p class="say" id="cs-say"></p><div class="ctls" id="cs-c"></div>`;
  const f=root.querySelector('#cs-f'),k=root.querySelector('#cs-k'),say=root.querySelector('#cs-say');
  let typ='idg',n2=80,leak=false,disc=false,air=true,oilP=1,oilT=80,ph=0,ph2=0,msg='';
  function step(dt){
   if(leak&&!disc){oilP=Math.max(.05,oilP-dt*.15);oilT=Math.min(185,oilT+dt*(oilP<.5?18:4))}
   else if(disc){oilT+=(60-oilT)*dt*.15}
   else{oilP+=(1-oilP)*dt;oilT+=(80-oilT)*dt*.5}}
  function vals(){const inp=n2/100*9000;let out,fr,on;
   if(disc||n2<1){out=0}
   else if(typ==='idg'){out=adv?RAT*(inp+trimA):(n2>=52?12000:inp*12000/4700)}
   else out=inp*1.6;
   fr=out/60*2;if(typ==='vscf'&&out>0)fr=400;
   on=out>0&&(typ!=='idg'||Math.abs(fr-400)<(adv?40:10));return{inp,out,fr,on}}
  function draw(dt){step(dt);const {inp,out,fr,on}=vals();ph+=dt*inp/2000;ph2+=dt*out/2000;let s='';
   s+=`<text class="lbl2" x="10" y="20">engine gearbox</text><rect x="10" y="60" width="50" height="60" rx="6" style="fill:var(--card);stroke:var(--ink)"/>`;
   s+=`<text class="lbl" x="35" y="94" text-anchor="middle">${Math.round(inp)}</text><text class="lbl2" x="35" y="108" text-anchor="middle">rpm</text>`;
   const sh=(x1,x2,y,p,c)=>{let r=`<path d="M${x1} ${y} H${x2}" style="stroke:${c};stroke-width:6"/>`;for(let i=0;i<6;i++){const xx=x1+((i/6+p%1+1)%1)*(x2-x1);r+=`<path d="M${xx} ${y-5} v10" style="stroke:var(--bg);stroke-width:2"/>`}return r};
   s+=sh(60,96,90,ph,'var(--mute)');
   // dog clutch
   s+=`<rect x="96" y="76" width="10" height="28" style="fill:var(--ink)"/><rect x="${disc?112:106}" y="76" width="10" height="28" style="fill:${disc?'var(--bad)':'var(--ink)'}"/><text class="lbl2" x="109" y="132" text-anchor="middle">clutch</text>`;
   // case
   const box=typ==='idg';
   s+=`<rect x="128" y="40" width="${box?212:0}" height="110" rx="10" style="fill:none;stroke:var(--mute);stroke-width:2;stroke-dasharray:${box?'0':'4 4'}"/>`;
   if(box)s+=`<text class="lbl2" x="134" y="34">IDG: one case, own oil</text>`;
   if(typ!=='wild'||true){
    if(typ==='idg'){s+=`<rect x="134" y="58" width="90" height="64" rx="6" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl" x="179" y="78" text-anchor="middle">CSD</text><text class="lbl2" x="179" y="94" text-anchor="middle">pump/motor +</text><text class="lbl2" x="179" y="107" text-anchor="middle">differential</text>`;
     const mode=out===0?'':inp*1.778<11900?'adds speed':inp*1.778>12100?'removes speed':'straight';
     s+=`<text class="lbl2" x="179" y="140" text-anchor="middle" style="fill:var(--hot)">${mode}</text>`}
    else s+=sh(122,234,90,ph2,'var(--mute)');
   }
   s+=sh(224,250,90,ph2,'var(--mute)');
   s+=`<rect x="250" y="58" width="80" height="64" rx="6" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><circle cx="290" cy="90" r="20" style="fill:none;stroke:var(--hot);stroke-width:3"/><path d="M${290+16*Math.cos(ph2*6)} ${90+16*Math.sin(ph2*6)} L${290-16*Math.cos(ph2*6)} ${90-16*Math.sin(ph2*6)}" style="stroke:var(--ink);stroke-width:4"/><text class="lbl2" x="290" y="136" text-anchor="middle">${Math.round(out)} rpm</text>`;
   if(typ==='vscf')s+=`<rect x="250" y="158" width="80" height="26" rx="5" style="fill:var(--ip)"/><text class="lbl2" x="290" y="175" text-anchor="middle" style="fill:#fff">converter \u2192 400 Hz</text>`;
   if(typ==='idg'){const oc=oilT>150||oilP<.5?'var(--bad)':'var(--cold)';s+=`<path d="M150 150 v20 h150 v-20" style="fill:none;stroke:${oc};stroke-width:3;stroke-dasharray:${Math.max(.1,oilP)*8} 4"/><rect x="200" y="164" width="60" height="14" rx="3" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="230" y="196" text-anchor="middle">oil cooler (fuel)</text>`}
   s+=`<text class="lbl" x="350" y="20" text-anchor="end" style="fill:${on?'var(--good)':'var(--bad)'}">${on?'GEN ON LINE':'GEN OFF'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Frequency</small><b class="${Math.abs(fr-400)<10?'':'dn'}">${Math.round(fr)}<i>Hz</i></b></div><div><small>Oil temp.</small><b class="${oilT>150?'dn':''}">${typ==='idg'?Math.round(oilT)+'<i>\u00b0C</i>':'\u2014'}</b></div><div><small>Oil press.</small><b class="${oilP<.5?'dn':''}">${typ==='idg'?(oilP<.5?'LOW':'normal'):'\u2014'}</b></div>`;
   let m=msg;if(!m){if(disc)m='<span class="no">IDG disconnected</span>: the dog clutch is open, the generator stops. Its loads go to another source. It stays off for the rest of the flight.';
    else if(n2<1)m='Engine stopped: nothing turns.';
    else if(typ==='idg'&&leak)m=oilP<.5?'<span class="no">IDG LOW OIL PRESSURE / HIGH TEMPERATURE</span>: disconnect it (engine running) before it destroys itself.':'Oil leaking: pressure falling, temperature rising\u2026';
    else if(typ==='idg')m=on?`Engine ${Math.round(inp)} rpm, generator <b>12 000 rpm</b>: the CSD ${inp*1.778<11900?'adds':'removes'} speed, frequency stays <b>400 Hz</b>.`:'Engine too slow for the CSD range: underspeed, the GCU keeps the generator off line.';
    else if(typ==='wild')m=`No CSD: <b>${Math.round(fr)} Hz</b>, changing with engine speed. Fine for <b>resistive</b> loads (heaters, de-icing mats), not for motors and avionics.`;
    else m='VSCF: the generator runs at engine speed (variable frequency); power electronics convert its output to a constant <b>400 Hz</b>.'}
   say.innerHTML=m}
  const c=root.querySelector('#cs-c');
  const sT=U.seg(c,{label:'Drive type',opts:[['idg','IDG (CSD)'],['wild','Frequency wild'],['vscf','VSCF']],val:'idg',on:v=>{typ=v;disc=false;leak=false;sLk.set('0',false)}});
  const sN=U.slider(c,{label:'Engine speed N2',min:0,max:105,step:1,val:80,fmt:v=>v+' %',on:v=>{n2=v}});
  const sLk=U.seg(c,{label:'IDG oil',opts:[['0','Normal'],['1','Leak']],val:'0',on:v=>{leak=v==='1'}});
  const sA=U.seg(c,{label:'Where',opts:[['1','In flight'],['0','On ground, engine shut down']],val:'1',on:v=>{air=v==='1';if(!air)sN.set(0)}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn red">IDG DISC</button><button type="button" class="btn">RECONNECT</button>';c.appendChild(bt);
  const [bD,bR]=bt.querySelectorAll('button');
  bD.addEventListener('click',()=>{if(typ!=='idg'){U.toast('Only the IDG has a disconnect clutch here.');return}if(n2<20){U.toast('Disconnect only with the engine running: the clutch mechanism needs rotation.');return}disc=true});
  bR.addEventListener('click',()=>{if(!disc){U.toast('Already connected.');return}if(air||n2>0){msg='<span class="no">Not possible in flight</span>: reconnection is done on the ground, engine shut down (reset ring/lever on the IDG).';U.later(()=>msg='',4500);return}disc=false;leak=false;sLk.set('0',false);oilP=1;oilT=60;msg='Reset on the ground with the engine stopped: IDG reconnected.';U.later(()=>msg='',4000)});
  U.loop(dt=>draw(dt));
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++};
  const base=()=>{clr();sT.set('idg');sA.set('1');disc=false;leak=false;sLk.set('0',false);oilP=1;oilT=80;sN.set(80)};
  // ---------- ADVANCED MODE ----------
  // Indicative CSD: differential gearing N_out = 1.778 (N_in + N_trim); the hydraulic unit (variable-displacement
  // swash-plate pump driving a fixed-displacement motor) supplies N_trim: + below the straight-through input speed
  // (6 750 rpm, overdrive), 0 at straight-through, - above (underdrive). Governor (flyweights) sets the swash plate:
  // first-order lag tau 0.08 s, trim range -2 800...+2 100 rpm. f = poles x N / 120 (4 poles, 12 000 rpm = 400 Hz).
  let adv=false,trimA=0,hist=[],ht=0,gen=0;const RAT=1.778,ST=12000/RAT,TMAX=2100,TMIN=-2800;
  const to=(sl,v,ms)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)})};
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="fig eng"><svg id="cd-f" viewBox="0 0 360 120" role="img" aria-label="CSD differential and hydraulic trim unit"></svg></div>
  <div class="kv" id="cd-k"></div><p class="formula" id="cd-fm" style="font-size:13px;line-height:1.5"></p>
  <div class="graph" id="cd-g1" style="height:200px"></div><div class="graph" id="cd-g2" style="height:170px"></div>
  <p class="say" id="cd-say">Advanced: the differential adds the hydraulic trim speed to the engine input. The governor tilts the swash plate; it needs a fraction of a second, so fast N2 changes give a short frequency excursion.</p>
  <div class="card" id="cd-pc" style="margin-bottom:0"></div>`;
  root.insertBefore(av,c);
  const af=av.querySelector('#cd-f'),ak=av.querySelector('#cd-k'),afm=av.querySelector('#cd-fm'),g1=av.querySelector('#cd-g1'),g2=av.querySelector('#cd-g2'),asay=av.querySelector('#cd-say'),apc=av.querySelector('#cd-pc');
  const need=inp=>Math.max(TMIN,Math.min(TMAX,ST-inp));
  function advStep(dt){const inp=n2/100*9000;trimA+=(need(inp)-trimA)*Math.min(1,dt/.08);ht+=dt;
   const v=vals();if(ht>.05){ht=0;hist.push(v.fr);if(hist.length>200)hist.shift()}}
  function advFig(v){const tr=v.out>0&&typ==='idg'?trimA:0,an=tr/2800*25;let s='';
   s+=`<rect x="10" y="22" width="120" height="70" rx="8" fill="#111b2a" stroke="#8d9cb2"/><text x="70" y="16" fill="#8d9cb2" font-size="10" text-anchor="middle">hydraulic trim unit</text>`;
   s+=`<rect x="20" y="40" width="40" height="36" rx="4" fill="#060b12" stroke="#3fc8f4"/><line x1="40" y1="${58-16*Math.cos(an*Math.PI/180)}" x2="40" y2="${58+16*Math.cos(an*Math.PI/180)}" stroke="#ffb23f" stroke-width="4" transform="rotate(${an.toFixed(1)} 40 58)"/><text x="40" y="88" fill="#8d9cb2" font-size="9" text-anchor="middle">pump</text>`;
   s+=`<rect x="80" y="40" width="40" height="36" rx="4" fill="#060b12" stroke="#3fc8f4"/><circle cx="100" cy="58" r="11" fill="none" stroke="#e27af0" stroke-width="2"/><line x1="100" y1="58" x2="${100+10*Math.cos(ph*tr/300)}" y2="${58+10*Math.sin(ph*tr/300)}" stroke="#e27af0" stroke-width="2.5"/><text x="100" y="88" fill="#8d9cb2" font-size="9" text-anchor="middle">motor</text>`;
   s+=`<path d="M60 52 H80 M60 64 H80" stroke="#3fc8f4" stroke-width="2"/><text x="70" y="108" fill="#ffb23f" font-size="9.5" text-anchor="middle">swash plate ${an>=0?'+':''}${an.toFixed(0)}\u00b0</text>`;
   s+=`<rect x="160" y="30" width="80" height="56" rx="28" fill="#111b2a" stroke="#8d9cb2"/><text x="200" y="54" fill="#e6edf6" font-size="10.5" font-weight="700" text-anchor="middle">differential</text><text x="200" y="70" fill="#8d9cb2" font-size="9" text-anchor="middle">input + trim</text>`;
   s+=`<path d="M130 58 H160" stroke="#e27af0" stroke-width="3"/><path d="M200 112 V86" stroke="#8d9cb2" stroke-width="3"/><text x="194" y="114" fill="#8d9cb2" font-size="9" text-anchor="end">from engine ${Math.round(n2/100*9000)} rpm</text><path d="M240 58 H272" stroke="#44e07f" stroke-width="3"/>`;
   s+=`<circle cx="300" cy="58" r="26" fill="#060b12" stroke="#ff8a3d" stroke-width="2.5"/><text x="300" y="56" fill="#44e07f" font-size="11" font-weight="700" text-anchor="middle">${Math.round(v.out)}</text><text x="300" y="70" fill="#8d9cb2" font-size="9" text-anchor="middle">gen rpm</text>`;
   s+=`<text x="300" y="104" fill="#8d9cb2" font-size="9.5" text-anchor="middle">${tr>30?'OVERDRIVE (adds)':tr<-30?'UNDERDRIVE (removes)':'STRAIGHT-THROUGH'}</text>`;
   af.innerHTML=s}
  function graphs(v){
   {const w=g1.clientWidth||340,h=g1.clientHeight||200,l=44,rr=10,t=14,b=30,W=w-l-rr,Hh=h-t-b,X=n=>l+W*n/105,Y=r=>t+Hh*(1-(r+4000)/20000);
    let s=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="B612,sans-serif">`;
    for(let r=-4000;r<=16000;r+=4000)s+=`<line x1="${l}" x2="${l+W}" y1="${Y(r)}" y2="${Y(r)}" stroke="#1e2b40"/><text x="${l-4}" y="${Y(r)+4}" fill="#8d9cb2" font-size="10" text-anchor="end">${r/1000}k</text>`;
    for(const n of [0,25,50,75,100])s+=`<text x="${X(n)}" y="${t+Hh+13}" fill="#8d9cb2" font-size="10" text-anchor="middle">${n}%</text>`;
    const line=(f,col,wd,da)=>{let p=[];for(let n=0;n<=105;n+=1.5)p.push(X(n).toFixed(1)+','+Y(f(n)).toFixed(1));return`<polyline fill="none" stroke="${col}" stroke-width="${wd}" ${da?`stroke-dasharray="${da}"`:''} points="${p.join(' ')}"/>`};
    s+=line(n=>Math.min(16000,n/100*9000*1.6),'#8d9cb2',1.5,'4 3')+line(n=>{const i=n/100*9000;return RAT*(i+need(i))},'#44e07f',2.5)+line(n=>need(n/100*9000),'#e27af0',2);
    s+=`<line x1="${X(ST/90)}" x2="${X(ST/90)}" y1="${t}" y2="${t+Hh}" stroke="#ffb23f" stroke-dasharray="3 3"/><text x="${X(ST/90)+3}" y="${t+Hh-4}" fill="#ffb23f" font-size="9.5">straight-through</text>`;
    if(typ==='idg'&&v.out>0)s+=`<circle cx="${X(n2)}" cy="${Y(v.out)}" r="6" fill="#ffb23f" stroke="#0a111b" stroke-width="2"/><circle cx="${X(n2)}" cy="${Y(trimA)}" r="5" fill="#e27af0"/>`;
    s+=`<text x="${l+4}" y="${t+10}" font-size="9.5"><tspan fill="#44e07f">gen rpm</tspan> <tspan fill="#e27af0">trim rpm</tspan> <tspan fill="#8d9cb2">freq-wild</tspan></text><text x="${l+W}" y="${h-3}" fill="#8d9cb2" font-size="10" text-anchor="end">engine N2 \u2192</text>`;
    g1.innerHTML=s+'</svg>'}
   {const w=g2.clientWidth||340,h=g2.clientHeight||170,l=44,rr=10,t=12,b=22,W=w-l-rr,Hh=h-t-b,X=i=>l+W*i/200,Y=f=>t+Hh*(1-(f-360)/80);
    let s=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="B612,sans-serif"><rect x="${l}" y="${Y(410)}" width="${W}" height="${Y(390)-Y(410)}" fill="#44e07f" fill-opacity=".1"/>`;
    for(const f of [360,380,400,420,440])s+=`<line x1="${l}" x2="${l+W}" y1="${Y(f)}" y2="${Y(f)}" stroke="#1e2b40"/><text x="${l-4}" y="${Y(f)+4}" fill="#8d9cb2" font-size="10" text-anchor="end">${f}</text>`;
    if(hist.length>1)s+=`<polyline fill="none" stroke="#3fc8f4" stroke-width="2.5" points="${hist.map((f,i)=>X(i+200-hist.length).toFixed(1)+','+Y(Math.max(355,Math.min(445,f))).toFixed(1)).join(' ')}"/>`;
    s+=`<text x="${l+4}" y="${h-6}" fill="#8d9cb2" font-size="10">frequency Hz \u00b7 last 10 s</text>`;
    g2.innerHTML=s+'</svg>'}}
  function advPaint(){const v=vals();advFig(v);const tr=typ==='idg'&&v.out>0?trimA:0;
   ak.innerHTML=`<div><small>Input</small><b>${U.fmtN(Math.round(n2/100*9000))}<i>rpm</i></b></div><div><small>Trim</small><b>${tr>=0?'+':''}${U.fmtN(Math.round(tr))}<i>rpm</i></b></div><div><small>Gen</small><b>${U.fmtN(Math.round(v.out))}<i>rpm</i></b></div>`;
   afm.innerHTML=typ==='idg'?`N<sub>gen</sub> = 1.778\u00b7(N<sub>in</sub> + N<sub>trim</sub>) = 1.778\u00b7(${Math.round(n2*90)} ${tr>=0?'+':'\u2212'} ${Math.abs(Math.round(tr))}) = ${Math.round(v.out)} rpm<br>f = p\u00b7N/120 = 4\u00b7${Math.round(v.out)}/120 = ${v.fr.toFixed(1)} Hz`:`No CSD: f = p\u00b7N/120 follows the engine: ${v.fr.toFixed(0)} Hz${typ==='vscf'?' (converted to 400 Hz by the VSCF electronics)':''}`;
   graphs(v)}
  let tk=0;U.loop(dt=>{if(!adv)return;advStep(dt);if(!root.classList.contains('adv-on'))return;tk+=dt;if(tk>.1){tk=0;advPaint()}});
  const PC=[
   {q:'N2 goes from 60 % to 100 %. The generator speed...',o:['Rises','Stays at 12 000 rpm','Falls'],k:1,run:()=>{ab();sN.set(60);L(()=>to(sN,100,3000),400)},why:'The governor moves the swash plate from overdrive (adding speed) through zero to underdrive (removing speed): the output stays constant.'},
   {q:'Engine exactly at the straight-through speed. The hydraulic trim speed is...',o:['Maximum, adding','Zero','Maximum, removing'],k:1,run:()=>{ab();L(()=>to(sN,ST/90,1500),300)},why:'At straight-through the differential alone gives 12 000 rpm: the swash plate is flat and the motor stands still.'},
   {q:'Very fast N2 increase. For a moment the frequency...',o:['Rises above 400 Hz','Drops below 400 Hz','Does not move at all'],k:0,run:()=>{ab();sN.set(60);L(()=>to(sN,100,600),400)},why:'The input speeds up at once but the governor needs a fraction of a second to tilt the swash plate back: a short overspeed, then back to 400 Hz.'},
   {q:'Frequency-wild generator, N2 +10 %. The frequency...',o:['Rises about 10 %','Stays at 400 Hz','Falls about 10 %'],k:0,run:()=>{ab();sT.set('wild');sN.set(80);L(()=>to(sN,88,1200),400)},why:'Without a CSD the generator is geared directly to the engine: f = p\u00b7N/120 rises in proportion.'}];
  const ab=()=>{base();trimA=need(n2/100*9000)};
  let pi=0;
  function card(){const cc=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${cc.q}</p><div class="opts">${cc.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${x}</button>`).join('')}</div><p class="legend" id="cd-why"></p><button type="button" class="btn" id="cd-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===cc.k)x.classList.add('ok')});if(i!==cc.k)b.classList.add('ko');
    apc.querySelector('#cd-why').innerHTML=(i===cc.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+cc.why+' Watch the simulator.';cc.run()}));
   apc.querySelector('#cd-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  const api={

   sweep(){base();sN.set(60);L(()=>sN.to(100,3000),500);L(()=>sN.to(60,3000),4000)},
   oil(){base();msg='Oil gauges: <b>temperature</b> and <b>pressure</b> are what the pilot monitors. The IDG oil runs the CSD and lubricates; it is cooled through the oil/fuel heat exchanger.';L(()=>{msg=''},6000)},
   leak(){base();L(()=>sLk.set('1'),500);L(()=>bD.click(),7000)},
   reconnect(){base();disc=true;L(()=>bR.click(),1200);L(()=>{sA.set('0')},5000);L(()=>bR.click(),6200)},
   wild(){base();sT.set('wild');sN.set(65);L(()=>sN.to(100,3000),500)},
   advTrim(){ab();sN.set(55);trimA=need(4950);asay.innerHTML='N2 sweeps from 55 % to 100 %: the swash plate goes from + (adding, overdrive) through flat (straight-through) to \u2212 (removing, underdrive). Generator rpm stays at 12 000.';L(()=>to(sN,100,5000),500)},
   advStep(){ab();sN.set(60);trimA=need(5400);asay.innerHTML='Slam from 60 % to 100 % N2 in half a second: watch the frequency trace jump above 400 Hz for a moment and come back as the governor tilts the swash plate.';L(()=>to(sN,100,500),800);L(()=>to(sN,60,500),3500)},
   mode(on){adv=on;if(on){trimA=need(n2/100*9000);hist=[];U.observe(g1,()=>graphs(vals()))}}
  };return api;
 }
});
}
