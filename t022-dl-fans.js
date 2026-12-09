/* 022-10-02 \u00b7 FANS: ICAO CNS/ATM concept (datalink communication + GNSS navigation + automatic dependent surveillance).
   Applications: AFN log-on (notifies ATC of the aircraft datalink capability/address before any CPDLC/ADS-C),
   CPDLC (pilot-controller text messages), ADS-C (contracts: periodic, on demand, on event; events such as waypoint change,
   altitude range deviation, vertical rate change, lateral deviation). Emergency mode: started and cancelled by the pilot
   (also started by a MAYDAY CPDLC message); periodic reports become more frequent. FANS 1/A runs over ACARS; FANS B/2 over ATN (faster). */
{
const U=ATPL.U;
ATPL.add({id:'dl-fans',subj:'022',sub:'022-10-02',n:2,
 title:'FANS: log-on (AFN), CPDLC, ADS-C contracts',
 short:'Log on first, then CPDLC messages and ADS-C reports: periodic, on demand, on event; emergency mode; FANS 1/A vs FANS 2/B',
 weight:'~45%',
 expl:'<b>FANS</b> (Future Air Navigation Systems) is the ICAO <b>CNS/ATM</b> idea: <b>datalink</b> communication, <b>satellite</b> navigation (GNSS, RNP airspace) and automatic surveillance, so more aircraft can use the same airspace safely, especially over oceans. It has three applications. <b>AFN log-on</b> tells ATC the aircraft\u2019s datalink capability and address \u2014 nothing else works before it. <b>CPDLC</b> is text messaging between pilot and controller. <b>ADS-C</b> sends position reports automatically, under a <b>contract</b> set by the ground: periodic, on demand or on event, with no crew action.',
 traps:[
  {q:'Log-on (AFN, notification phase): transmits the aircraft information and its datalink capability BEFORE any datalink communication with ATC. Without it, no CPDLC or ADS-C.',
   a:'The application that \u201clets ATC know the datalink capability\u201d is AFN, not CPDLC, ADS-B or ACARS.',
   show:s=>s.logon()},
  {q:'ADS-C contracts: PERIODIC (fixed interval), ON DEMAND (when ATC asks), ON EVENT (when a specified event occurs). The \u201cC\u201d means CONTRACT. The data set is defined automatically, no crew action.',
   a:'On-event triggers: waypoint change, altitude range exceeded, vertical rate change, lateral deviation. NOT thrust changes, NOT altimeter-setting changes.',
   show:s=>s.events()},
  {q:'ADS-C emergency mode: started (and cancelled) by the PILOT; also started when a MAYDAY CPDLC message is sent. The periodic reporting rate increases.',
   a:'ADS-B is broadcast to everybody; ADS-C goes only to the ground systems holding a contract. Both improve position reporting efficiency.',
   show:s=>s.mayday()},
  {q:'FANS 1/A (Boeing FANS-1, Airbus FANS-A) runs over ACARS. FANS 2/B uses the ATN network, which is FASTER than ACARS.',
   a:'FANS uses satellite communication AND satellite navigation, in airspace/routes linked to an RNP value; mainly oceanic.',
   show:s=>s.net()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="df-f" viewBox="0 0 360 230" role="img" aria-label="Oceanic track and ATC screen"></svg></div>
  <div class="kv" id="df-k"></div><p class="say" id="df-say"></p><div class="ctls" id="df-c"></div>`;
  const f=root.querySelector('#df-f'),k=root.querySelector('#df-k'),say=root.querySelector('#df-say');
  let logged=false,contract='per',x=20,y=90,tt=0,last=0,reports=[],log=[],emer=false,msg='',net='acars',alt=350,wpt=0;
  const add=(t,col)=>{log.unshift([t,col]);if(log.length>5)log.pop()};
  const rep=(why)=>{if(!logged)return;reports.push([x,y,emer]);add('ADS-C report: '+why,emer?'var(--bad)':'var(--good)')};
  const per=()=>emer?2:6;
  function draw(dt){tt+=dt;x+=dt*9;if(x>330){x=20;reports=[];wpt=0}
   const nw=Math.floor((x-20)/80);if(nw>wpt){wpt=nw;if(logged&&contract==='evt')rep('waypoint change')}
   if(logged&&(contract==='per'||emer)&&tt-last>per()){last=tt;rep(emer?'EMERGENCY periodic':'periodic')}
   let s='';
   s+=`<rect x="4" y="4" width="352" height="150" rx="8" style="fill:#0a0e13"/><text x="12" y="20" style="font:600 11px Barlow;fill:#9aa6b3">ATC oceanic display</text>`;
   s+=`<line x1="20" y1="90" x2="340" y2="90" style="stroke:#3d4a57;stroke-width:2;stroke-dasharray:6 4"/>`;
   for(let i=0;i<5;i++){const wx=20+i*80;s+=`<path d="M${wx} 84 l6 6 l-6 6 l-6 -6z" style="fill:none;stroke:#7fc8ff;stroke-width:1.5"/>`}
   for(const [rx,ry,e] of reports)s+=`<circle cx="${rx}" cy="${ry}" r="4" style="fill:${e?'#ff5a50':'#43d27a'}"/>`;
   s+=`<path d="M${x-8} ${y} L${x+8} ${y} L${x+2} ${y-3} Z M${x-2} ${y} L${x-6} ${y-8} L${x+2} ${y}" style="fill:#fff;stroke:#fff"/>`;
   s+=`<text x="${Math.min(x+10,300)}" y="${y-10}" style="font:600 11px Barlow;fill:${emer?'#ff5a50':'#e9eef3'}">FL${alt}${emer?' EMER':''}</text>`;
   s+=`<text x="12" y="146" style="font:600 11px Barlow;fill:${logged?'#43d27a':'#ff8a5f'}">${logged?'AFN log-on: CONNECTED ('+(net==='acars'?'FANS 1/A over ACARS':'FANS 2/B over ATN')+')':'NOT LOGGED ON \u2014 no CPDLC, no ADS-C'}</text>`;
   log.forEach(([t,col],i)=>{s+=`<text x="8" y="${172+i*13}" style="font:500 11px Barlow;fill:${col}">${t}</text>`});
   f.innerHTML=s;
   k.innerHTML=`<div><small>Contract</small><b>${{per:'periodic',dem:'demand',evt:'event'}[contract]}</b></div><div><small>Rate</small><b>${logged&&(contract==='per'||emer)?(emer?'HIGH':'normal'):'\u2014'}</b></div><div><small>Reports</small><b>${reports.length}</b></div>`;
   say.innerHTML=msg||(logged?'Connected. ADS-C reports go out under the contract chosen by the ground.':'Press Log on (AFN) first.');
  }
  const c=root.querySelector('#df-c');
  const bl=document.createElement('button');bl.className='btn';bl.type='button';bl.textContent='Log on (AFN)';c.appendChild(bl);
  bl.addEventListener('click',()=>{logged=true;add('AFN: aircraft ID + datalink capability sent','#7fc8ff');msg='Log-on done: ATC now knows the aircraft\u2019s <b>datalink capability</b>.'});
  const sC=U.seg(c,{label:'ADS-C contract (set by ATC)',opts:[['per','Periodic'],['dem','On demand'],['evt','On event']],val:'per',on:v=>{contract=v;msg=''}});
  const ev=U.seg(c,{label:'Make something happen',opts:[['dem','ATC asks'],['alt','Leave FL range'],['vs','V/S change'],['thr','Thrust change'],['qnh','Altimeter set']],val:'',on:v=>{
   if(!logged){msg='Not logged on: nothing can be sent.';return}
   if(v==='dem'){if(contract==='dem')rep('on demand');else{msg='Demand request answered too (any contract can be queried).';rep('on demand')}}
   else if(v==='alt'){alt=370;contract==='evt'?rep('altitude range event'):msg='Altitude change: only an <b>event</b> contract reports it at once.'}
   else if(v==='vs'){contract==='evt'?rep('vertical rate change'):msg='V/S change reported only under an event contract.'}
   else{add((v==='thr'?'Thrust':'Altimeter setting')+' change: NO report (not an ADS-C event)','#9aa6b3');msg='<b>No report</b>: thrust and altimeter-setting changes are not ADS-C events.'}}});
  const bm=document.createElement('button');bm.className='btn red';bm.type='button';bm.textContent='Send MAYDAY (CPDLC)';c.appendChild(bm);
  bm.addEventListener('click',()=>{if(!logged){msg='Not logged on.';return}emer=!emer;add(emer?'CPDLC MAYDAY \u2192 ADS-C EMERGENCY mode':'Emergency cancelled by the pilot',emer?'var(--bad)':'#7fc8ff');bm.textContent=emer?'Cancel emergency (pilot)':'Send MAYDAY (CPDLC)';msg=emer?'Emergency mode: periodic reports <b>more frequent</b>. Only the pilot cancels it.':'Back to the normal contract.'});
  const sN=U.seg(c,{label:'Network',opts:[['acars','FANS 1/A (ACARS)'],['atn','FANS 2/B (ATN)']],val:'acars',on:v=>{net=v;msg=v==='atn'?'ATN: <b>faster</b> than ACARS.':'ACARS: the older, slower character-based network.'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const reset=()=>{logged=false;emer=false;bm.textContent='Send MAYDAY (CPDLC)';reports=[];log=[];x=20;wpt=0;alt=350;sC.set('per')};
  return{
   logon(){clr();reset();ev.set('dem');L(()=>bl.click(),2200)},
   events(){clr();reset();bl.click();sC.set('evt');L(()=>ev.set('alt'),1200);L(()=>ev.set('thr'),3000);L(()=>ev.set('qnh'),5000);L(()=>ev.set('vs'),7000)},
   mayday(){clr();reset();bl.click();L(()=>bm.click(),2500)},
   net(){clr();reset();bl.click();sN.set('acars');L(()=>sN.set('atn'),2500)}
  };
 }
});
}
