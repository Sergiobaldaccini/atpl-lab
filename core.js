/* ATPL Lab \u2014 nucleo: materie, navigazione, controlli condivisi.
   Ogni argomento \u00e8 un file t<materia>-<nome>.js che chiama ATPL.add({...}). */
{
const SUBJ=[
 ['010','Air Law','Aviation law and regulations'],
 ['021','Aircraft General Knowledge','Airframe, Systems, Electrics, Power Plant'],
 ['022','Instrumentation','Flight and engine instruments'],
 ['031','Mass & Balance','Loading and centre of gravity'],
 ['032','Performance','Aeroplane performance'],
 ['033','Flight Planning & Monitoring','Planning and fuel'],
 ['040','Human Performance & Limitations','Human factors'],
 ['050','Meteorology','Weather'],
 ['061','General Navigation','Charts, time, dead reckoning'],
 ['062','Radio Navigation','Radio aids and RNAV'],
 ['070','Operational Procedures','Operations'],
 ['081','Principles of Flight','Aerodynamics'],
 ['090','Communications','VFR and IFR communications']];
const SECT={
 '021':[{code:'021-01',it:'System Design, Loads, Stresses, Maintenance',subs:[{code:'021-01',it:'System design, loads, stresses, maintenance'}]},{code:'021-02',it:'Airframe',subs:[{code:'021-02',it:'Airframe'}]},{code:'021-03',it:'Hydraulics',subs:[{code:'021-03-01',it:'Hydromechanics: basic principles'},{code:'021-03-02',it:'Hydraulic systems'}]},{code:'021-04',it:'Landing Gear, Wheels, Tyres, Brakes',subs:[{code:'021-04',it:'Landing gear, wheels, tyres, brakes'}]},{code:'021-05',it:'Flight Controls',subs:[{code:'021-05',it:'Primary, secondary and fly-by-wire flight controls'}]},{code:'021-06',it:'Pneumatics \u2013 Pressurisation and Air Conditioning',subs:[{code:'021-06-01',it:'Pneumatic/bleed-air supply'},{code:'021-06-03',it:'Pressurisation and air-conditioning system'}]},{code:'021-07',it:'Anti-icing and De-icing',subs:[{code:'021-07-01',it:'Types, operation, indications'},{code:'021-07-02',it:'Ice warning systems'}]},{code:'021-08',it:'Fuel System',subs:[{code:'021-08',it:'Fuel system: piston and turbine aeroplanes'}]},{code:'021-09',it:'Electrics',subs:[{code:'021-09-01',it:'General, definitions, basic applications: circuit breakers, logic circuits'},{code:'021-09-02',it:'Batteries'},{code:'021-09-03',it:'Generation'},{code:'021-09-04',it:'Distribution'},{code:'021-09-05',it:'Electrical motors'}]},{code:'021-10',it:'Piston Engines',subs:[{code:'021-10',it:'Piston engines and propellers'}]},{code:'021-11',it:'Turbine Engines',subs:[
   {code:'021-11-01',it:'Basic principles'},
   {code:'021-11-02',it:'Main-engine components'},
   {code:'021-11-03',it:'Additional components and systems'},
   {code:'021-11-04',it:'Engine operation and monitoring'}]},
 {code:'021-12',it:'Protection and Detection Systems',subs:[{code:'021-12-01',it:'Smoke detection'},{code:'021-12-02',it:'Fire-protection systems'},{code:'021-12-03',it:'Rain-protection system'}]},{code:'021-13',it:'Oxygen Systems',subs:[{code:'021-13-01',it:'Cockpit, portable and chemical oxygen systems'}]}],
 '022':[{code:'022-01',it:'Sensors and Instruments',subs:[{code:'022-01-01',it:'Pressure gauge'},{code:'022-01-02',it:'Temperature sensing'},{code:'022-01-03',it:'Fuel gauge'},{code:'022-01-04',it:'Fuel flowmeters (and time measurement)'},{code:'022-01-05',it:'Tachometer'},{code:'022-01-06',it:'Thrust measurement'},{code:'022-01-07',it:'Engine torquemeter'},{code:'022-01-08',it:'Synchroscope'},{code:'022-01-09',it:'Engine-vibration monitoring'}]},{code:'022-02',it:'Measurement of Air-Data Parameters',subs:[{code:'022-02-01',it:'Pressure measurement'},{code:'022-02-02',it:'Temperature measurement'},{code:'022-02-03',it:'Angle-of-attack (AoA) measurement'},{code:'022-02-04',it:'Altimeter'},{code:'022-02-05',it:'Vertical speed indicator (VSI)'},{code:'022-02-06',it:'Airspeed indicator (ASI)'},{code:'022-02-07',it:'Machmeter'},{code:'022-02-08',it:'Air-data computer (ADC)'}]},{code:'022-03',it:'Magnetism: Direct Reading Compass and Flux Valve',subs:[{code:'022-03-01',it:'Earth\u2019s magnetic field'},{code:'022-03-02',it:'Aircraft magnetic field'},{code:'022-03-03',it:'Direct reading magnetic compass'},{code:'022-03-04',it:'Flux valve'}]},{code:'022-04',it:'Gyroscopic Instruments',subs:[{code:'022-04-01',it:'Gyroscope: basic principles'},{code:'022-04-02',it:'Rate-of-turn indicator, turn coordinator, balance (slip) indicator'},{code:'022-04-03',it:'Attitude indicator (artificial horizon)'},{code:'022-04-04',it:'Directional gyroscope'},{code:'022-04-05',it:'Remote-reading compass systems'},{code:'022-04-06',it:'Solid-state systems: AHRS'}]},{code:'022-05',it:'Inertial Navigation and Reference Systems (INS/IRS)',subs:[{code:'022-05-01',it:'Basic principles'},{code:'022-05-02',it:'Alignment and operation'}]},{code:'022-06',it:'Automatic Flight Control Systems',subs:[{code:'022-06-01',it:'General'},{code:'022-06-02',it:'Autopilot system'},{code:'022-06-03',it:'Flight director: design and operation'},{code:'022-06-04',it:'Flight mode annunciator (FMA)'},{code:'022-06-05',it:'Autoland'}]},{code:'022-08',it:'Trims, Yaw Damper and Flight-Envelope Protection',subs:[{code:'022-08-01',it:'Trim systems'},{code:'022-08-02',it:'Yaw damper'},{code:'022-08-03',it:'Flight-envelope protection (FEP)'}]},{code:'022-09',it:'Automatic Thrust Control',subs:[{code:'022-09-01',it:'Autothrust system'}]},{code:'022-10',it:'Communication Systems',subs:[{code:'022-10-01',it:'Voice communication, data-link transmission'},{code:'022-10-02',it:'Future air navigation systems (FANSs)'}]},{code:'022-11',it:'Flight Management System (FMS)',subs:[{code:'022-11-01',it:'Design'},{code:'022-11-02',it:'FMC databases'},{code:'022-11-03',it:'Operations, limitations'},{code:'022-11-04',it:'Human-machine interface (CDU/MCDU)'}]},{code:'022-12',it:'Alerting Systems, Proximity Systems',subs:[{code:'022-12-02',it:'General and flight warning systems (FWSs)'},{code:'022-12-03',it:'Stall warning, stall protection, overspeed warning'},{code:'022-12-06',it:'Take-off warning'},{code:'022-12-07',it:'Altitude alert system'},{code:'022-12-08',it:'Radio altimeter'},{code:'022-12-09',it:'Ground-proximity warning systems (GPWSs)'},{code:'022-12-10',it:'ACAS/TCAS'}]},{code:'022-13',it:'Integrated Instruments: Electronic Displays',subs:[{code:'022-13-03',it:'Electronic flight instrument systems (EFISs) and display units'},{code:'022-13-04',it:'Engine, crew-alerting and system displays (ECAM/EICAS)'},{code:'022-13-06',it:'Electronic flight bag (EFB)'},{code:'022-13-07',it:'HUD, synthetic vision (SVS) and enhanced vision (EVS)'}]},{code:'022-14',it:'Recorders and Monitoring',subs:[{code:'022-14-01',it:'Cockpit voice recorder (CVR)'},{code:'022-14-02',it:'Flight data recorder (FDR)'},{code:'022-14-03',it:'Maintenance and monitoring systems'}]},{code:'022-15',it:'Digital Circuits and Computers',subs:[{code:'022-15-01',it:'Digital circuits and computers'}]}],
 '040':[{code:'040-01',it:'Human Factors: Basic Concepts',subs:[{code:'040-01-01',it:'Human factors in aviation'},{code:'040-01-03',it:'Flight safety concepts'},{code:'040-01-04',it:'Safety culture'}]},{code:'040-02',it:'Basic Aviation Physiology and Health Maintenance',subs:[{code:'040-02-01',it:'Basics of flight physiology'},{code:'040-02-02',it:'People and the environment: the sensory system'},{code:'040-02-03',it:'Health and hygiene'}]},{code:'040-03',it:'Basic Aviation Psychology',subs:[{code:'040-03-01',it:'Human information processing'},{code:'040-03-02',it:'Human error and reliability'},{code:'040-03-03',it:'Decision-making'},{code:'040-03-04',it:'Avoiding and managing errors: cockpit management'},{code:'040-03-05',it:'Human behaviour'},{code:'040-03-06',it:'Human overload and underload'},{code:'040-03-07',it:'Advanced cockpit automation'}]}]};

const T=[];
const app=document.getElementById('app');
let stops=[];
const onStop=f=>stops.push(f);

const U={
 onStop,
 loop(fn){let on=true,last=performance.now(),id;const f=t=>{if(!on)return;const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;try{fn(dt,t)}catch(e){on=false;console.error(e)}if(on)id=requestAnimationFrame(f)};id=requestAnimationFrame(f);onStop(()=>{on=false;cancelAnimationFrame(id)})},
 later(fn,ms){const id=setTimeout(fn,ms);onStop(()=>clearTimeout(id));return id},
 tween(from,to,ms,fn,done){const t0=performance.now();let on=true;onStop(()=>on=false);const f=t=>{if(!on)return;const k=Math.min(1,(t-t0)/ms),e=k<.5?2*k*k:1-((-2*k+2)**2)/2;fn(from+(to-from)*e);if(k<1)requestAnimationFrame(f);else if(done)done()};requestAnimationFrame(f)},
 slider(p,o){
  const d=document.createElement('div');d.className='ctl';
  const id='s'+Math.random().toString(36).slice(2,8);
  d.innerHTML=`<label for="${id}"><span>${o.label}</span><output></output></label><input id="${id}" type="range" min="${o.min}" max="${o.max}" step="${o.step||1}" value="${o.val}">`;
  p.appendChild(d);
  const i=d.querySelector('input'),out=d.querySelector('output'),fmt=o.fmt||(v=>v);
  const upd=()=>{out.textContent=fmt(+i.value)};
  i.addEventListener('input',()=>{upd();if(o.on)o.on(+i.value)});
  if(o.start){i.addEventListener('pointerdown',o.start);i.addEventListener('keydown',o.start)}
  upd();
  const api={el:d,input:i,get:()=>+i.value,set(v,fire=true){i.value=v;upd();if(fire&&o.on)o.on(+i.value)},
   to(v,ms=1200,done){U.tween(+i.value,v,ms,x=>api.set(x),done)}};
  return api},
 seg(p,o){
  const d=document.createElement('div');d.className='ctl';
  d.innerHTML=(o.label?`<label><span>${o.label}</span></label>`:'')+`<div class="seg" role="group">${o.opts.map(([v,t])=>`<button type="button" data-v="${v}">${t}</button>`).join('')}</div>`;
  p.appendChild(d);
  let cur=o.val;const bs=[...d.querySelectorAll('button')];
  const paint=()=>bs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===String(cur))));
  const api={el:d,get:()=>cur,set(v,fire=true){cur=String(v);paint();if(fire&&o.on)o.on(cur)}};
  bs.forEach(b=>b.addEventListener('click',()=>api.set(b.dataset.v)));
  paint();return api},
 gauge(p,o){
  const d=document.createElement('div');d.className='gauge';p.appendChild(d);
  const A0=150,SP=240,cx=50,cy=44,r=33;
  const ang=v=>A0+SP*Math.max(0,Math.min(1,(v-o.min)/(o.max-o.min)));
  const pt=(a,rr)=>[cx+rr*Math.cos(a*Math.PI/180),cy+rr*Math.sin(a*Math.PI/180)];
  const arc=(a1,a2,rr)=>{const[x1,y1]=pt(a1,rr),[x2,y2]=pt(a2,rr);return`M${x1.toFixed(2)} ${y1.toFixed(2)}A${rr} ${rr} 0 ${a2-a1>180?1:0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`};
  const hasRed=o.red!=null,aR=hasRed?ang(o.red):A0+SP;
  const [tx1,ty1]=pt(aR,r-6),[tx2,ty2]=pt(aR,r+4);
  d.innerHTML=`<svg viewBox="0 0 100 82" aria-hidden="true"><path class="g-arc" d="${arc(A0,aR,r)}"/>${hasRed?`<path class="g-red" d="${arc(aR,A0+SP,r)}"/><line x1="${tx1}" y1="${ty1}" x2="${tx2}" y2="${ty2}" stroke="#ff4a3d" stroke-width="3"/>`:''}<line class="g-nd" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-r}"/><circle cx="${cx}" cy="${cy}" r="3.5" fill="#fff"/><text class="g-v" x="50" y="79">0</text></svg><div class="g-l">${o.label}</div><span class="g-t"></span>`;
  const nd=d.querySelector('.g-nd'),tv=d.querySelector('.g-v'),tt=d.querySelector('.g-t');
  return{el:d,set(v){const[x,y]=pt(ang(v),r-3);nd.setAttribute('x2',x.toFixed(2));nd.setAttribute('y2',y.toFixed(2));tv.textContent=(o.fmt||(z=>Math.round(z)))(v);d.classList.toggle('warn',hasRed&&v>o.red)},
   trend(s){tt.textContent=s==='up'?'\u25b2':s==='dn'?'\u25bc':s==='eq'?'=':'';tt.className='g-t '+(s||'')}}},
 toast(msg,ms=3800){const t=document.getElementById('toast');t.innerHTML=msg;t.classList.add('on');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('on'),ms)},
 fmtN:(v,d=0)=>Number(v).toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d}),
 arrow(a,b,th){const d=b-a;return Math.abs(d)<=th?'<span class="eq">=</span>':d>0?'<span class="up">\u25b2</span>':'<span class="dn">\u25bc</span>'},
 observe(el,fn){const ro=new ResizeObserver(()=>fn());ro.observe(el);onStop(()=>ro.disconnect());fn()}
};
window.ATPL={U,add:t=>T.push(t)};

function esc(s){return String(s).replace(/<[^>]*>/g,'')}
function getOpen(){try{return new Set(JSON.parse(localStorage.getItem('atplOpen')||'[]'))}catch(e){return new Set()}}
function setOpen(s){try{localStorage.setItem('atplOpen',JSON.stringify([...s]))}catch(e){}}
function tli(t,showSubj){return`<li data-q="${esc(t.title+' '+t.short+' '+t.sub).toLowerCase().replace(/"/g,'')}"><a href="#t-${t.id}"><span class="tn">${showSubj?t.subj:t.n}</span><span><b>${t.title}</b><small>${showSubj?t.sub+' \u00b7 ':''}${t.short}</small></span><em>${t.weight}<br>of Qs</em></a></li>`}
function home(){
 app.innerHTML=`<header class="hero"><div class="logo">ATPL<b>Lab</b></div><p>Interactive system simulators for EASA ATPL theory. Move the levers and sliders, and watch what changes and what doesn\u2019t.</p></header>
 <div class="findwrap"><input type="search" class="find" id="hfind" placeholder="Search all topics (e.g. IRS, laser, surge)" aria-label="Search all topics" autocomplete="off"></div>
 <ul class="topics hres" id="hres" hidden></ul><p class="nores" id="hno" hidden>No topic found.</p>
 <ul class="subjs" id="hsubj">${SUBJ.map(([c,it,en])=>{const n=T.filter(t=>t.subj===c).length;
  return n?`<li><a class="subj on" href="#m-${c}"><span class="code">${c}</span><span><b>${it}</b><small>${en} \u00b7 ${n} ${n===1?'topic':'topics'}</small></span><i>\u203a</i></a></li>`
   :`<li><div class="subj"><span class="code">${c}</span><span><b>${it}</b><small>${en} \u00b7 coming soon</small></span></div></li>`}).join('')}</ul>`;
 const f=document.getElementById('hfind'),res=document.getElementById('hres'),no=document.getElementById('hno'),sj=document.getElementById('hsubj');
 const all=[...T].sort((a,b)=>a.sub<b.sub?-1:a.sub>b.sub?1:a.n-b.n);
 const run=()=>{const ws=f.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(!ws.length){res.hidden=true;no.hidden=true;sj.hidden=false;return}
  const hit=all.filter(t=>{const q=esc(t.title+' '+t.short+' '+t.sub+' '+t.id).toLowerCase();return ws.every(w=>q.includes(w))}).slice(0,40);
  res.innerHTML=hit.map(t=>tli(t,true)).join('');res.hidden=!hit.length;no.hidden=!!hit.length;sj.hidden=true};
 f.addEventListener('input',run);
}
function subject(c){
 const s=SUBJ.find(x=>x[0]===c);if(!s)return home();
 const secs=SECT[c]||[],open=getOpen();
 app.innerHTML=`<header class="top"><a class="back" href="#home" aria-label="Back to home">\u2039</a><div><div class="crumb">${c}</div><h1>${s[1]}</h1></div></header>
 <div class="band nav">${secs.length?`<input type="search" class="find" id="sfind" placeholder="Search in ${c} (e.g. laser, bleed)" aria-label="Search topics" autocomplete="off">
 <div class="navbtns"><button type="button" class="btn" id="opall">Open all</button><button type="button" class="btn" id="clall">Close all</button></div>`:''}
 ${secs.map(se=>{const subs=se.subs.map(sb=>({sb,ts:T.filter(t=>t.sub===sb.code).sort((a,b)=>a.n-b.n)}));const n=subs.reduce((a,x)=>a+x.ts.length,0);
  return`<details class="sec" data-c="${se.code}"${open.has(se.code)?' open':''}><summary><span class="sc">${se.code}</span><b>${se.it}</b><em>${n||'soon'}</em></summary><div class="inner">${subs.map(({sb,ts})=>ts.length?`<div class="sub"><h3>${sb.code} \u00b7 ${sb.it}</h3><ul class="topics">${ts.map(t=>tli(t,false)).join('')}</ul></div>`:'').join('')}</div></details>`}).join('')||'<p>Coming soon.</p>'}
 <p class="nores" id="sno" hidden>No topic found.</p></div>`;
 const ds=[...app.querySelectorAll('details.sec')],f=document.getElementById('sfind');
 let searching=false;
 ds.forEach(d=>d.addEventListener('toggle',()=>{if(searching)return;const o=getOpen();d.open?o.add(d.dataset.c):o.delete(d.dataset.c);setOpen(o)}));
 const setAll=v=>{ds.forEach(d=>d.open=v)};
 const oa=document.getElementById('opall'),ca=document.getElementById('clall');
 if(oa){oa.onclick=()=>setAll(true);ca.onclick=()=>setAll(false)}
 if(f)f.addEventListener('input',()=>{const ws=f.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  searching=true;let any=0;
  ds.forEach(d=>{let dn=0;d.querySelectorAll('.sub').forEach(sb=>{let k=0;sb.querySelectorAll('li').forEach(li=>{const ok=!ws.length||ws.every(w=>li.dataset.q.includes(w));li.hidden=!ok;if(ok)k++});sb.hidden=!k;dn+=k});
   d.hidden=ws.length>0&&!dn;if(ws.length)d.open=dn>0;else d.open=getOpen().has(d.dataset.c);any+=dn});
  document.getElementById('sno').hidden=!!any;setTimeout(()=>{searching=false},0)});
}
function advOn(){try{return localStorage.getItem('atplAdv')==='1'}catch(e){return false}}
function topic(t){
 const sec=(SECT[t.subj]||[]).flatMap(s=>s.subs).find(s=>s.code===t.sub);
 app.innerHTML=`<header class="top"><a class="back" href="#m-${t.subj}" aria-label="Back to subject">\u2039</a><div><div class="crumb">${t.sub}${sec?' \u00b7 '+sec.it:''}</div><h1>${t.title}</h1></div></header>
 ${t.adv?`<div class="modebar"><label class="modesw"><input type="checkbox" id="advsw" ${advOn()?'checked':''}><span>Advanced mode</span></label><small>more technical controls, real numbers and graphs</small></div>`:''}
 <section class="sim${t.adv&&advOn()?' adv-on':''}" id="sim"></section>
 <section class="band"><h2>How it works</h2><p class="expl">${t.expl}</p></section>
 <section class="band"><h2>Exam traps</h2><ol class="traps">${t.traps.map((x,i)=>`<li><p class="tq">${x.q}</p><p class="ta">${x.a}</p>${x.show?`<button type="button" class="show" data-i="${i}">Show me on the simulator</button>`:''}</li>`).join('')}</ol></section>`;
 const host=document.getElementById('sim');
 let sim;
 try{sim=t.build(host)}catch(e){console.error(e);host.innerHTML='<p class="say">Simulator error: '+String(e.message).replace(/[<>&]/g,'')+'</p>';return}
 app.querySelectorAll('.traps .show').forEach(b=>b.addEventListener('click',()=>{
  host.scrollIntoView({behavior:'smooth',block:'start'});
  const tr=t.traps[+b.dataset.i];if(tr.adv&&t.adv&&!host.classList.contains('adv-on'))setAdv(true);
  try{tr.show(sim)}catch(e){console.error(e)}}));
 const sw=document.getElementById('advsw');
 function setAdv(on){host.classList.toggle('adv-on',on);if(sw)sw.checked=on;try{localStorage.setItem('atplAdv',on?'1':'0')}catch(e){}try{sim&&sim.mode&&sim.mode(on)}catch(e){console.error(e)}}
 if(sw)sw.addEventListener('change',()=>setAdv(sw.checked));
 if(t.adv)try{sim&&sim.mode&&sim.mode(host.classList.contains('adv-on'))}catch(e){console.error(e)}
}
function route(){
 stops.forEach(f=>{try{f()}catch(e){}});stops=[];
 const h=decodeURIComponent(location.hash.slice(1));
 if(h.startsWith('m-'))subject(h.slice(2));
 else if(h.startsWith('t-')){const t=T.find(x=>x.id===h.slice(2));t?topic(t):home()}
 else home();
 window.scrollTo(0,0);
}
addEventListener('hashchange',route);
addEventListener('DOMContentLoaded',route);
}
