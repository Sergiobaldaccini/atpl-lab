/* 022-14-02 Flight data recorder (Part-CAT.IDE.A.190, ICAO Annex 6). Crash-protected unit storing mandatory
   parameters (type and number set by the applicable operational requirements): time, pressure altitude, airspeed,
   heading, normal acceleration, pitch and roll attitude, radio keying, thrust/power on each engine, thrust lever
   position, flaps/slats (or selection), spoilers/speed brake, ... (heading, not 'yaw attitude'). No voices (CVR).
   Storage: solid-state chips (older: magnetic tape). Starts automatically before the aeroplane can move under its own
   power and stops after it can no longer do so. EVENT button: places a marker, recording continues. ULB fitted.
   Duration >= 25 h. Purpose: data that survives an accident for investigators. */
{
const U=ATPL.U;
const PH=[['pre','Before start',0],['eng','Engines run',1],['to','Take-off',1],['cru','Cruise',1],['ldg','Landing',1],['off','Shut down',0]];
const PAR=[['Time',1],['Pressure altitude',1],['Airspeed',1],['Heading',1],['Pitch + roll attitude',1],['Normal acceleration',1],['Thrust each engine',1],['Flaps / slats, spoilers',1],['Crew voices',0],['Cabin announcements',0]];
ATPL.add({id:'rec-fdr',subj:'022',sub:'022-14-02',n:1,
 title:'Flight data recorder (FDR)',
 short:'Mandatory parameters, crash-protected storage, automatic start and stop, the EVENT button that marks but does not stop',
 weight:'~25%',
 expl:'The <b>Flight Data Recorder (FDR)</b> stores the aeroplane\u2019s <b>numbers</b>: time, altitude, airspeed, heading, attitude, accelerations, engine thrust, flap and spoiler positions and many more. Which parameters, and how many, is set by the <b>operational requirements</b>. The data goes into a <b>crash-protected</b> memory (today chips, in old units magnetic tape) with an <b>underwater locator beacon</b>, so that investigators can rebuild the flight after an accident. It starts <b>by itself</b> before the aeroplane can move under its own power and stops when it no longer can. The <b>EVENT</b> button just puts a bookmark in the data.',
 traps:[
  {q:'Typical mandatory parameters: time, pressure altitude, airspeed, heading, pitch and roll attitude, normal acceleration, thrust/power of each engine, thrust lever position, flaps/slats and spoiler/speed-brake selection.',
   a:'<span class="no">Not</span> FDR: crew conversations, cabin announcements (CVR). There is no \u201cyaw attitude\u201d: the direction is recorded as heading.',
   show:s=>s.params()},
  {q:'Recording starts automatically before the aeroplane is able to move under its own power and stops automatically after it is no longer able to (engines shut down).',
   a:'<span class="no">Not</span> at line-up, take-off, gear retraction, touchdown or runway exit.',
   show:s=>s.startstop()},
  {q:'EVENT button: puts a time mark on the recording so the event can be found quickly later. Recording continues.',
   a:'It does not stop, pause, rewind or erase anything.',
   show:s=>s.event()},
  {q:'Purpose: store the data on a medium designed to survive an accident, for the investigators. Storage: solid-state memory chips (older units: magnetic tape).',
   a:'It does not transmit to the ground or show faults on the PFD (that would be ACMS/datalink and the alerting system).',
   show:s=>s.crash()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fd-f" viewBox="0 0 360 300" role="img" aria-label="FDR timeline"></svg></div>
  <div class="kv" id="fd-k"></div><p class="say" id="fd-say"></p><div class="ctls" id="fd-c"></div>`;
  const f=root.querySelector('#fd-f'),k=root.querySelector('#fd-k'),say=root.querySelector('#fd-say');
  let ph='cru',hl=false,marks=[],buf=[],t=0,msg='',acc=0;
  const rec=()=>PH.find(p=>p[0]===ph)[2]===1;
  const val=()=>{const a={pre:0,eng:0,to:.15,cru:1,ldg:.1,off:0}[ph];return a*0.8+0.05*Math.sin(t*2)};
  function draw(dt){t+=dt;acc+=dt;
   if(rec()&&acc>.1){acc=0;buf.push(val());if(buf.length>120)buf.shift();marks=marks.map(m=>m-1).filter(m=>m>=0)}
   let s='';
   // trace window
   s+=`<rect x="10" y="10" width="340" height="96" rx="6" style="fill:var(--bg);stroke:var(--line)"/><text x="16" y="24" class="lbl2">pressure altitude (recorded trace)</text>`;
   if(buf.length>1)s+=`<path d="${buf.map((v,i)=>(i?'L':'M')+(14+i*2.78).toFixed(1)+' '+(98-v*70).toFixed(1)).join(' ')}" style="fill:none;stroke:var(--cold);stroke-width:2"/>`;
   marks.forEach(m=>{const x=14+(buf.length-1-(119-m)>=0?m:m)*2.78;s+=`<line x1="${x}" y1="14" x2="${x}" y2="104" style="stroke:var(--hot);stroke-width:2;stroke-dasharray:4 3"/><text x="${x+3}" y="38" style="font:700 10px Barlow;fill:var(--hot)">EVENT</text>`});
   // param list
   PAR.forEach(([n,y],i)=>{const col=i<5?0:1,row=i%5,x=10+col*172,yy=116+row*25;
    s+=`<rect x="${x}" y="${yy}" width="166" height="21" rx="5" style="fill:${hl?(y?'var(--good)':'var(--bad)'):'var(--card)'};stroke:var(--line)"/><text x="${x+6}" y="${yy+15}" style="font:600 10.5px Barlow;fill:${hl?'#fff':'var(--ink)'}">${y?'\u2713':'\u2717'} ${n}</text>`});
   s+=`<rect x="10" y="246" width="96" height="44" rx="7" style="fill:#ff7a1a"/><text x="58" y="265" text-anchor="middle" style="font:700 13px Barlow;fill:#1b1b1b">FDR</text><text x="58" y="280" text-anchor="middle" style="font:600 8.5px Barlow;fill:#1b1b1b">crash-protected</text>`;
   s+=`<circle cx="128" cy="268" r="7" style="fill:${rec()?'#ff3b30':'var(--line)'}"/><text x="140" y="273" class="lbl">${rec()?'RECORDING':'not recording'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Phase</small><b style="font-size:15px">${PH.find(p=>p[0]===ph)[1]}</b></div><div><small>FDR</small><b class="${rec()?'up':''}">${rec()?'on':'off'}</b></div><div><small>Marks</small><b>${marks.length}</b></div>`;
   say.innerHTML=msg||(rec()?'Recording. Press EVENT to bookmark a moment.':'The aeroplane cannot move under its own power: no recording.')}
  const c=root.querySelector('#fd-c');
  const sP=U.seg(c,{label:'Phase',opts:PH.map(p=>[p[0],p[1]]),val:ph,on:v=>{ph=v;msg=''}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">EVENT</button><button type="button" class="btn">Show parameters</button>';c.appendChild(bt);
  const [bE,bP]=bt.querySelectorAll('button');
  bE.addEventListener('click',()=>{if(rec()){marks.push(119);msg='Mark placed. The trace keeps running: recording continues.'}else msg='Not recording now: nothing to mark.'});
  bP.addEventListener('click',()=>{hl=!hl});
  for(let i=0;i<120;i++){t+=.1;buf.push(val())}
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hl=false};
  return{
   params(){clr();hl=true;msg='Green: FDR parameters. Red: belongs to the CVR.'},
   startstop(){clr();sP.set('pre');msg='Before engine start: not recording.';L(()=>{sP.set('eng');msg='Engines running: the aeroplane could move by itself, so the FDR is already recording (before taxi, long before take-off).'},2000);L(()=>{sP.set('ldg');msg='Touchdown and runway exit: still recording.'},5000);L(()=>{sP.set('off');msg='Engines shut down: the aeroplane can no longer move under its own power: recording stops.'},7500)},
   event(){clr();sP.set('cru');L(()=>bE.click(),800);L(()=>{msg='Marker in the data; the trace continues to the right of it. Nothing stopped or erased.'},3500)},
   crash(){clr();sP.set('cru');msg='The orange box is built to survive impact, fire and deep water; the underwater locator beacon helps find it. No transmission to the ground.'}
  };
 }
});
}
