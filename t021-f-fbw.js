/* 021-05 · Fly-by-wire: signal chain (stick transducers → dissimilar computers → electro-hydraulic servo valves → actuators),
   sensor voting, redundancy, reconfiguration, control laws normal / alternate / direct / mechanical backup. Airbus-like, simplified. */
{
const U=ATPL.U;
const LAWS={N:'Normal law',A:'Alternate law',D:'Direct law',M:'Mechanical backup'};
const PROT=[['Load factor limit','N A'],['Pitch attitude','N'],['High AoA (alpha prot)','N'],['High speed','N'],['Bank angle','N'],['Auto-trim','N A'],['Stall / overspeed warnings','N A D M']];
ATPL.add({id:'f-fbw',subj:'021',sub:'021-05',n:6,
 title:'Fly-by-wire: architecture and control laws',
 short:'Stick sensors, several dissimilar computers, electrical signals to servo valves, sensor voting, normal → alternate → direct → mechanical backup',
 weight:'~20%',
 expl:'In fly-by-wire the stick has no cables to the surfaces. <b>Position transducers</b> turn the pilot’s input into <b>electrical signals</b>; several <b>flight control computers</b> work out the surface orders and send them to the <b>electro-hydraulic servo valves</b> of the actuators (still hydraulic). For safety the computers are <b>redundant and dissimilar</b> (different hardware and software), each surface has more than one actuator and computer, and critical sensors are <b>triplicated</b> so a faulty one is voted out. When failures pile up the system <b>degrades</b>: <b>normal law</b> (all protections) → <b>alternate law</b> (most protections lost) → <b>direct law</b> (stick moves surfaces directly, no protections, only warnings) → <b>mechanical backup</b> (trim wheel and rudder). Each step <b>adds pilot workload</b>.',
 traps:[
  {q:'FBW chain: pilot input → transducers → computers → electrical signals → actuators’ servo valves. No mechanical link from stick to surface.',
   a:'<span class="no">Trap:</span> “cables to the PCUs”, “to the EEC”, “only with autopilot engaged”, “a single computer”.',
   show:s=>s.flow()},
  {q:'Redundancy by dissimilarity: computers of different design with different software, so one design or software error cannot hit them all.',
   a:'Also: multiple sensors per critical parameter, so flight control continues if one sensor gives wrong data.',
   show:s=>s.sensor()},
  {q:'If the wiring or computer to one aileron actuator fails, another actuator driven by a different computer takes over (reconfiguration).',
   a:'Not “a different cable to the same computer and actuator”. Fail computer 1.',
   show:s=>s.fail(1)},
  {q:'Degradation order: normal → alternate → direct → mechanical backup. Direct law (or mechanical backup) gives the least protection and the highest workload.',
   a:'In alternate law most envelope protections are lost (load factor limit kept); in direct law all are lost but stall and overspeed warnings remain.',
   show:s=>s.degrade()},
  {q:'Advantages of FBW: weight saving, flight envelope protection, auto-trim (less workload), better damage tolerance thanks to redundancy.',
   a:'<span class="no">Trap:</span> “more stability”, “less sensitive to lightning” or “immune to interference” (FBW must be specially protected against them).',
   show:s=>s.flow()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fw-f" viewBox="0 0 360 220" role="img" aria-label="Fly-by-wire signal chain"></svg></div>
  <div class="rows" id="fw-p"></div><p class="say" id="fw-say"></p><div class="ctls" id="fw-c"></div>`;
  const f=root.querySelector('#fw-f'),pr=root.querySelector('#fw-p'),say=root.querySelector('#fw-say');
  const st={c1:true,c2:true,c3:true,adr:0,hyd:true,stick:4};let ph=0;
  function law(){
   const nC=[st.c1,st.c2,st.c3].filter(Boolean).length;
   if(nC===0||!st.hyd)return'M';
   if(!st.c1&&!st.c2)return'D';
   if(st.adr>=2)return'A';
   return'N'}
  function draw(){
   const L=law();let s='';
   // stick
   s+=`<g transform="rotate(${st.stick*2} 26 70)"><line x1="26" y1="70" x2="26" y2="30" style="stroke:var(--ink);stroke-width:6;stroke-linecap:round"/></g><rect x="10" y="70" width="32" height="14" rx="3" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="6" y="100">sidestick</text>`;
   [0,1,2].forEach(i=>s+=`<circle cx="50" cy="${60+i*10}" r="3.5" style="fill:var(--good)"/>`);s+=`<text class="lbl2" x="6" y="114">3 transducers</text>`;
   // ADR sensors
   s+=`<text class="lbl2" x="6" y="150">air data</text>${[0,1,2].map(i=>`<rect x="${6+i*20}" y="156" width="16" height="12" rx="2" style="fill:${i>=3-st.adr?'var(--bad)':'var(--pt)'}"/>`).join('')}<text class="lbl2" x="6" y="184">${st.adr===0?'3 agree':st.adr===1?'1 wrong → voted out':'no majority'}</text>`;
   // computers
   const cs=[['c1','PRIM 1','type A'],['c2','PRIM 2','type A'],['c3','SEC','type B']];
   cs.forEach(([k2,n,t],i)=>{const y=30+i*58;s+=`<rect x="120" y="${y}" width="96" height="44" rx="6" style="fill:${st[k2]?'var(--card)':'var(--bad)'};stroke:var(--ink);stroke-width:1.5;opacity:${st[k2]?1:.6}"/><text class="lbl" x="128" y="${y+20}">${n}</text><text class="lbl2" x="128" y="${y+36}">${t}${st[k2]?'':' · FAILED'}</text>`;
    s+=`<line x1="54" y1="70" x2="120" y2="${y+22}" style="stroke:var(--cold);stroke-width:1.5;stroke-dasharray:4 3;stroke-dashoffset:${-ph*20}"/>`;
    if(st[k2])s+=`<line x1="216" y1="${y+22}" x2="270" y2="${i<2?70+i*0:150}" style="stroke:var(--cold);stroke-width:2;stroke-dasharray:4 3;stroke-dashoffset:${-ph*20}"/>`});
   // actuators
   const a1=st.c1||st.c2,a2=st.c3;
   s+=`<rect x="270" y="58" width="70" height="26" rx="4" style="fill:${a1&&st.hyd?'var(--hot)':'var(--mute)'};opacity:.45;stroke:var(--ink)"/><text class="lbl2" x="274" y="52">actuator 1</text>`;
   s+=`<rect x="270" y="138" width="70" height="26" rx="4" style="fill:${a2&&st.hyd?'var(--hot)':'var(--mute)'};opacity:.45;stroke:var(--ink)"/><text class="lbl2" x="274" y="132">actuator 2</text>`;
   if(st.hyd&&(a1||a2))s+=`<text class="lbl2" x="274" y="${a1?100:180}" style="fill:var(--good)">◀ in control</text>`;
   s+=`<text class="lbl" x="350" y="212" text-anchor="end" style="fill:${L==='N'?'var(--good)':L==='A'?'var(--hot)':'var(--bad)'}">${LAWS[L].toUpperCase()}</text>`;
   s+=`<text class="lbl2" x="270" y="${st.hyd?122:122}">servo valves</text><text class="lbl2" x="120" y="212">hydraulics ${st.hyd?'OK':'LOST'}</text>`;
   f.innerHTML=s;
   pr.innerHTML=PROT.map(([n,ls])=>{const on=ls.split(' ').includes(L);return`<div class="row"><i style="background:${on?'var(--good)':'var(--bad)'}"></i><span>${n}</span><b class="${on?'up':'dn'}">${on?'ON':'LOST'}</b></div>`}).join('')+`<div class="row"><i style="background:var(--hot)"></i><span>Pilot workload</span><b>${{N:'low',A:'higher',D:'high',M:'highest'}[L]}</b></div>`;
   let m;
   if(L==='N')m=`<b>Normal law</b>: all protections. ${st.adr===1?'One air data source disagrees: it is <b>voted out</b> by the other two. ':''}${!st.c1||!st.c2||!st.c3?'A computer has failed, but the others take over its surfaces/actuators: <b>no change</b> for the pilot.':'Computers check each other; any one can fly the aircraft.'}`;
   else if(L==='A')m='<b>Alternate law</b>: air data no longer reliable (no majority), so most envelope protections are lost (load factor limit kept); warnings replace them.';
   else if(L==='D')m='<b>Direct law</b>: stick deflection → surface deflection directly, no protections, no auto-trim; stall/overspeed warnings only. Highest workload with computers still running.';
   else m='<b>Mechanical backup</b>: pitch via the stabiliser trim wheel, yaw via the rudder pedals: just enough to keep the aircraft flying while systems recover.';
   say.innerHTML=m}
  const c=root.querySelector('#fw-c');
  const sS=U.slider(c,{label:'Sidestick',min:-10,max:10,step:1,val:4,on:v=>{st.stick=v}});
  const mk=(key,label,a,b)=>U.seg(c,{label,opts:[['1',a],['0',b]],val:'1',on:v=>{st[key]=v==='1'}});
  const s1=mk('c1','Computer PRIM 1','OK','Fail'),s2=mk('c2','Computer PRIM 2','OK','Fail'),s3=mk('c3','Computer SEC (dissimilar)','OK','Fail');
  const sA=U.seg(c,{label:'Air data sensors (3)',opts:[['0','All OK'],['1','1 faulty'],['2','2 faulty']],val:'0',on:v=>{st.adr=+v}}),sH=mk('hyd','Hydraulics','OK','All lost');
  U.loop(dt=>{ph+=dt;draw()});
  const base=()=>{[s1,s2,s3,sH].forEach(x=>x.set('1'));sA.set('0')};
  return{
   flow(){base();sS.set(-6);U.later(()=>sS.to(8,2000),300)},
   sensor(){base();U.later(()=>sA.set('1'),800);U.later(()=>sA.set('2'),4000)},
   fail(){base();U.later(()=>s1.set('0'),600)},
   degrade(){base();U.later(()=>sA.set('2'),800);U.later(()=>{s1.set('0');s2.set('0')},3000);U.later(()=>s3.set('0'),5500)}
  };
 }
});
}
