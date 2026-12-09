/* 022-14-01 Cockpit voice recorder (CS 25.1457, Part-CAT.IDE.A.185). Records: radio TX/RX, flight-deck aural
   environment via the area (cockpit) microphone, flight-crew interphone, flight-crew PA announcements (if installed),
   nav/approach-aid ident audio in headsets/speakers. Not recorded: cabin-to-cabin interphone calls, flight parameters
   (FDR), video. Components: area mic, control panel (test, erase, headset/monitor jack), crash-protected memory
   (solid-state chips, older units magnetic tape), underwater locator beacon (ULB, 37.5 kHz). Continuous loop: oldest
   audio overwritten (2 h; 25 h on large aeroplanes certified from 2021). Starts automatically before the aeroplane can
   move under its own power, stops when it can no longer do so. Erase: only on ground (inhibited in flight, interlocks
   e.g. parking brake). Recordings used only for investigation unless all crew members consent. */
{
const U=ATPL.U;
const SRC=[['radio','Radio: transmitted and received',1],['area','Area mic: flight-deck sounds',1],['int','Flight-crew interphone',1],['pa','Flight-crew PA announcements',1],['nav','Nav-aid / approach-aid idents in headset',1],['cab','Cabin crew calls between cabin stations',0],['fdr','Altitude, airspeed, attitude...',0],['vid','Video of the flight deck',0]];
const PH=[['park','Before start'],['chk','Checks'],['taxi','Taxi'],['fly','Flight'],['end','Shut down']];
ATPL.add({id:'rec-cvr',subj:'022',sub:'022-14-01',n:1,
 title:'Cockpit voice recorder (CVR)',
 short:'What the CVR must record (and what not), its parts, when it runs, the erase button, who may use the recording',
 weight:'~35%',
 expl:'The <b>Cockpit Voice Recorder (CVR)</b> keeps the <b>sound</b> of the flight deck so that accident investigators can hear what happened. It records the <b>radio</b> traffic, everything picked up by the <b>area microphone</b> (voices, alarms, clicks, engine noise), the crew\u2019s <b>interphone</b> and <b>PA</b> announcements, and the <b>idents</b> of navigation aids heard in the headsets. It records in a <b>loop</b>: the newest audio overwrites the oldest. The memory sits in an orange, <b>crash-protected</b> box with an <b>underwater locator beacon (ULB)</b>. It records <b>no flight data</b>: that is the FDR\u2019s job.',
 traps:[
  {q:'CVR must record: radio communications, the flight-deck aural environment (area microphone), flight-crew interphone, flight-crew PA (if installed), and nav/approach-aid audio in headsets or speakers.',
   a:'<span class="no">Not</span> required: calls between cabin crew stations, flight parameters (altitude, speed: FDR), video, PA that has not been selected.',
   show:s=>s.sources()},
  {q:'Parts of a CVR: area microphone, control panel (TEST, ERASE, headset jack), crash-protected storage (solid-state chips; old units magnetic tape) and an underwater locator beacon.',
   a:'The EVENT button belongs to the FDR panel, not the CVR.',
   show:s=>s.parts()},
  {q:'It records in a continuous loop (at least 2 h; 25 h on newer large aeroplanes): only the last part of the flight is kept. It is not erased automatically after landing.',
   a:'Watch the tape: new audio pushes the oldest out.',
   show:s=>s.loop()},
  {q:'It starts automatically before the aeroplane can move under its own power and runs until it can no longer do so. It is never switched off in flight, not even for a private talk.',
   a:'ERASE works only on the ground with the interlocks met (e.g. parking brake set); in flight it does nothing.',
   show:s=>s.erase()},
  {q:'Purpose: preserve audio for accident and incident investigators. Recordings are not used for other purposes (e.g. assessing pilots) unless all the crew members concerned agree.',
   a:'It does not transmit anything to the operator in real time.',
   show:s=>s.use()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="cv-f" viewBox="0 0 360 300" role="img" aria-label="CVR inputs"></svg></div>
  <div class="kv" id="cv-k"></div><p class="say" id="cv-say"></p><div class="ctls" id="cv-c"></div>`;
  const f=root.querySelector('#cv-f'),k=root.querySelector('#cv-k'),say=root.querySelector('#cv-say');
  let ph='fly',hl=null,tape=0,parts=false,erased=false,msg='',t=0;
  const rec=()=>ph!=='park'&&ph!=='end';
  function draw(dt){t+=dt;if(rec()){tape+=dt*.12;erased=false}
   let s='';
   SRC.forEach(([id,n,y],i)=>{const yy=8+i*27,on=y,h=hl==='all'||hl===id;
    s+=`<rect x="4" y="${yy}" width="200" height="22" rx="5" style="fill:${on?(h?'var(--good)':'var(--card)'):(h?'var(--bad)':'var(--bg)')};stroke:var(--line)"/><text x="10" y="${yy+15}" style="font:600 10px Barlow;fill:${h?'#fff':'var(--ink)'}">${on?'\u2713':'\u2717'} ${n}</text>`;
    if(on&&rec()){const x=204+((t*60+i*13)%40);s+=`<path d="M204 ${yy+11} L240 ${yy+11} L240 150" style="fill:none;stroke:var(--cold);stroke-width:1.5;opacity:.6"/><circle cx="${Math.min(240,x)}" cy="${yy+11}" r="2.5" style="fill:var(--cold)"/>`}});
   // box
   s+=`<rect x="236" y="96" width="118" height="110" rx="8" style="fill:#ff7a1a;stroke:${parts?'var(--ink)':'none'};stroke-width:3"/><text x="295" y="116" text-anchor="middle" style="font:700 14px Barlow;fill:#1b1b1b">CVR</text><text x="295" y="130" text-anchor="middle" style="font:600 9px Barlow;fill:#1b1b1b">crash-protected memory</text>`;
   // loop tape
   const cx=295,cy=164,r=24;s+=`<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:#2a2a2a"/>`;
   for(let i=0;i<12;i++){const a=(i/12)*Math.PI*2-tape,age=i/12;s+=`<circle cx="${cx+Math.cos(a)*r*.75}" cy="${cy+Math.sin(a)*r*.75}" r="3" style="fill:${erased?'#555':`hsl(${200-age*150},80%,${60-age*15}%)`}"/>`}
   s+=`<text x="${cx}" y="${cy+4}" text-anchor="middle" style="font:700 9px Barlow;fill:#fff">${erased?'erased':'loop'}</text>`;
   // ULB
   s+=`<rect x="320" y="84" width="30" height="14" rx="7" style="fill:#ffd23f;stroke:#1b1b1b"/><text x="335" y="95" text-anchor="middle" style="font:700 8px Barlow;fill:#1b1b1b">ULB</text>`;
   if(parts){s+=`<text x="240" y="232" class="lbl2">+ area mic, control panel</text><text x="240" y="246" class="lbl2">(TEST, ERASE, jack)</text><text x="240" y="76" class="lbl2">underwater beacon</text>`}
   s+=`<circle cx="250" cy="282" r="6" style="fill:${rec()?'#ff3b30':'var(--line)'}"/><text x="262" y="286" class="lbl">${rec()?'RECORDING':'stopped'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Phase</small><b style="font-size:15px">${PH.find(p=>p[0]===ph)[1].split(',')[0]}</b></div><div><small>Recorder</small><b class="${rec()?'up':''}">${rec()?'on':'off'}</b></div><div><small>Kept</small><b>2<i>h+</i></b></div>`;
   say.innerHTML=msg||'Green = recorded by the CVR. Grey = not a CVR input.'}
  const c=root.querySelector('#cv-c');
  const sP=U.seg(c,{label:'Phase',opts:PH.map(([a,b])=>[a,b.split(',')[0]]),val:ph,on:v=>{ph=v;msg=''}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">TEST</button><button type="button" class="btn">ERASE (hold)</button>';c.appendChild(bt);
  const [bT,bE]=bt.querySelectorAll('button');
  bT.addEventListener('click',()=>{msg='TEST: the panel checks the recorder channels (a tone or a test light confirms it works).'});
  const erase=()=>{if(ph==='fly'||ph==='taxi'){msg='<span class="no">ERASE inhibited</span>: it works only on the ground with the interlocks met (parking brake set, no flight).'}else{erased=true;msg='Erased on the ground (parking brake set). Never erase after an accident or a serious incident.'}};
  bE.addEventListener('click',erase);
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hl=null;parts=false};
  return{
   sources(){clr();sP.set('fly');hl='all';msg='Five things are recorded (green). Cabin-to-cabin calls, flight data and video are not (red).'},
   parts(){clr();sP.set('fly');parts=true;msg='Area microphone + control panel + orange crash-protected memory + underwater locator beacon. No EVENT button: that is on the FDR.'},
   loop(){clr();sP.set('fly');msg='Endless loop: the oldest audio (red) is overwritten by the newest (blue). Only the last 2 hours (25 h on newer large aeroplanes) survive.'},
   erase(){clr();sP.set('fly');L(()=>{erase()},600);L(()=>{sP.set('end');msg='Engines off, the aeroplane can no longer move under its own power: recording stops.'},4200);L(()=>erase(),7600)},
   use(){clr();sP.set('fly');hl='area';msg='Use: accident and incident investigation. Any other use needs the consent of all crew members concerned. Nothing is sent to the operator in flight.'}
  };
 }
});
}
