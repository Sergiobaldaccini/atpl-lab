/* 022-06-05 \u00b7 Autoland: autopilots (2 or 3) + autothrust + radio altimeters + ILS. Fail-passive: after a single failure
   no significant out-of-trim or path deviation, but the landing is NOT completed automatically (pilot lands manually or
   goes around). Fail-operational: after a single failure the approach, flare and landing ARE completed by the remaining
   system, which then works as fail-passive. Alert height (e.g. 100 ft): above it a failure that downgrades the capability
   is annunciated and the approach continues to fail-passive minima (DH) or go-around; below it the fail-operational
   system continues without capability changes being announced. Sequence: LAND (both APs, ~1500 ft), FLARE at ~50 ft RA,
   RETARD ~20-30 ft, ROLL OUT at touchdown (rudder + nose-wheel steering on the LOC). Radio altimeter failure = no flare =
   no autoland. Loss of ILS / autoland warning below AH: go-around unless visual references allow a manual landing.
   Heights are indicative and type-dependent. */
{
const U=ATPL.U;
ATPL.add({id:'af-autoland',subj:'022',sub:'022-06-05',n:6,
 title:'Autoland: fail-passive, fail-operational, alert height',
 short:'APs + autothrust + radio altimeter; LAND, FLARE at 50 ft RA, RETARD, ROLL OUT; what a failure does above and below the alert height',
 weight:'~20%',
 expl:'An <b>autoland</b> needs the <b>autopilots</b>, the <b>autothrust</b>, the <b>radio altimeters</b> and the ILS. Each phase is triggered by <b>radio height</b>: about 50 ft <b>FLARE</b> (the vertical speed is reduced as the radio height reduces), then <b>RETARD</b> (thrust to idle), then <b>ROLL OUT</b> (rudder and nose-wheel steering keep the localiser). With <b>two or three autopilots</b> the system is <b>fail-operational</b>: after one failure it still lands by itself. With one autopilot it is <b>fail-passive</b>: a failure does not upset the aircraft, but the pilot must land or go around. The <b>alert height</b> (often 100 ft) is the line: above it a failure is announced and the minima change; below it the fail-operational system just carries on.',
 traps:[
  {q:'Fail-operational: after a failure, approach, flare and landing are COMPLETED automatically by the remaining system, which then operates as fail-passive. Needed for CAT III with no DH.',
   a:'Fail-passive: no significant out-of-trim or flight-path deviation, but the landing is NOT completed automatically. <span class="no">Trap:</span> \u201cfail-passive = significant deviation\u201d.',
   show:s=>s.fop()},
  {q:'Fail-operational, one AP fails ABOVE the alert height: the downgrade (e.g. LAND 3 \u2192 LAND 2) is annunciated; the aircraft is still able to land automatically as fail-passive, with fail-passive minima (DH).',
   a:'Below the alert height a single failure of a fail-operational system does not require a go-around and the capability change is not announced; the autoland continues.',
   show:s=>s.above()},
  {q:'Radio altimeter failure: the flare cannot be performed, so no automatic landing. Phase changes are triggered by RADIO height, not barometric altitude or DME.',
   a:'Below 50 ft the vertical guidance is a vertical speed that depends on radio height (exponential flare).',
   show:s=>s.ra()},
  {q:'Autoland warning or ILS signal loss below the alert height: go-around \u2014 unless the required visual references are already established, then the pilot may continue and land manually.',
   a:'FLARE not engaging at the expected height on a fail-passive approach with visual references: take over and land manually.',
   show:s=>s.ils()},
  {q:'Fail-operational hybrid system: a fail-passive autoland plus an independent guidance system (e.g. head-up display) that lets the pilot land manually after a failure.',
   a:'Limits apply: maximum head/tail/crosswind, runway conditions, airport altitude; turbulence limits.',
   show:s=>s.fps()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="al-f" viewBox="0 0 360 220" role="img" aria-label="Autoland profile"></svg></div>
  <div class="kv" id="al-k"></div><p class="say" id="al-say"></p><div class="ctls" id="al-c"></div>`;
  const f=root.querySelector('#al-f'),k=root.querySelector('#al-k'),say=root.querySelector('#al-say');
  const AH=100;
  let nap=2,h=400,run=false,aps=2,ra=true,ils=true,mode='G/S',cap='LAND 3',warn='',ga=false,manual=false,x=0,vs=-700,msg='',failAt=0,failKind='',visual=false,rollout=false,annunc='';
  function capOf(){if(!ra)return 'NO AUTOLAND';return aps>=2?'LAND 3':aps===1?'LAND 2':'NO AUTOLAND'}
  function failure(){
   if(failKind==='ap'){aps--;}
   if(failKind==='ra'){ra=false}
   if(failKind==='ils'){ils=false}
   const was=cap;
   if(h>AH){cap=capOf();annunc=cap!==was?('Annunciated: '+was+' \u2192 '+cap):'';
    if(cap==='NO AUTOLAND'||!ils){ if(!ils||!ra){warn='AUTOLAND';}}}
   else{ // below AH
    if(nap===2&&failKind==='ap'&&aps>=1){annunc='Below AH: no capability change shown \u2014 autoland continues.'}
    else{warn='AUTOLAND';}
   }
   if(nap===1&&failKind==='ap'){warn='AP OFF'}
  }
  function step(dt){if(!run)return;
   if(failAt&&h<=failAt){failure();failAt=0}
   if(ga){vs+=(1500-vs)*dt;h+=vs/60*dt*5;mode='GA';if(h>420)run=false;return}
   if(warn&&!manual){ if(visual){manual=true;msg='Visual references established: the pilot takes over and <b>lands manually</b>.'} else {ga=true;msg='<b>'+warn+'</b> warning, no visual references: <b>go-around</b>.';return}}
   if(h>50){mode=ils?'G/S':'G/S lost';vs+=(-700-vs)*dt}
   else if(h>0){ if(ra||manual){mode=manual?'MANUAL':'FLARE';const tv=-Math.max(120,h*12);vs+=(tv-vs)*Math.min(1,dt*3)} else {mode='NO FLARE';} if(h<25&&!manual)mode='RETARD'}
   h+=vs/60*dt*5;x+=dt*14;
   if(h<=0){h=0;rollout=true;mode=manual?'MANUAL':'ROLL OUT';run=false}
  }
  function draw(dt){step(dt);
   let s='';const gx=20,gy=20,gw=330,gh=150,Y=v=>gy+gh-Math.min(400,v)/400*gh;
   s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" style="fill:var(--bg);stroke:var(--line)"/>`;
   [300,AH,50].forEach(v=>{s+=`<line x1="${gx}" y1="${Y(v)}" x2="${gx+gw}" y2="${Y(v)}" style="stroke:${v===AH?'var(--hot)':'var(--line)'};stroke-dasharray:${v===AH?'6 4':'2 4'}"/><text class="lbl2" x="${gx+gw-124}" y="${Y(v)-4}" style="fill:${v===AH?'var(--hot)':'var(--mute)'}">${v===AH?'ALERT HEIGHT 100 ft':v===50?'FLARE ~50 ft RA':'300 ft'}</text>`});
   s+=`<path d="M${gx} ${gy+gh}h${gw}" style="stroke:var(--ink);stroke-width:3"/>`;
   const ax=gx+40+Math.min(250,(400-h)/400*250);
   s+=`<path d="M${gx+40} ${Y(400)}L${gx+290} ${Y(0)}" style="stroke:var(--cold);stroke-dasharray:5 5;fill:none"/>`;
   s+=`<g transform="translate(${ax.toFixed(1)} ${(Y(h)-4).toFixed(1)}) rotate(${(vs>-200?-3:4)})"><path d="M-16 0Q-16 -4 -10 -4H12Q17 -3 18 0Q17 3 12 3H-10Q-16 3 -16 0Z" style="fill:${ga?'var(--hot)':'var(--ink)'}"/><path d="M-14 -3L-18 -11H-13L-8 -4Z" style="fill:var(--ink)"/></g>`;
   s+=`<text class="lbl" x="${gx+4}" y="${gy+14}">radio height ${Math.round(h)} ft</text>`;
   // FMA
   const capc=cap==='LAND 3'?'#43d27a':cap==='LAND 2'?'#f2b630':'#ff5a50';
   s+=`<rect x="20" y="176" width="330" height="40" rx="6" style="fill:#0a0e13"/><text x="70" y="201" text-anchor="middle" style="font:700 15px 'Barlow Condensed';fill:#43d27a">${h<25&&!ga&&!manual?'RETARD':ga?'TOGA':'SPD'}</text><text x="160" y="201" text-anchor="middle" style="font:700 15px 'Barlow Condensed';fill:#43d27a">${mode}</text><text x="230" y="201" text-anchor="middle" style="font:700 15px 'Barlow Condensed';fill:${capc}">${cap}</text><text x="310" y="201" text-anchor="middle" style="font:600 13px 'Barlow Condensed';fill:#fff">AP x${Math.max(0,aps)}</text>`;
   if(warn){s+=`<rect x="226" y="24" width="120" height="26" rx="4" style="fill:#d1242f"/><text x="286" y="42" text-anchor="middle" style="font:700 14px 'Barlow Condensed';fill:#fff">${warn}</text>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>System</small><b>${nap===2?'fail-op':'fail-pass'}</b></div><div><small>Radio alt</small><b>${ra?'OK':'FAIL'}</b></div><div><small>ILS</small><b>${ils?'OK':'LOST'}</b></div>`;
   say.innerHTML=msg||annunc||(run?'Autoland in progress: mode changes are triggered by the <b>radio altimeter</b>.':rollout?'Touchdown: ROLL OUT keeps the localiser with rudder and nose-wheel steering.':'Choose the system and a failure, then start the approach.')}
  const c=root.querySelector('#al-c');
  const sN=U.seg(c,{label:'System',opts:[['2','2 APs: fail-operational'],['1','1 AP: fail-passive']],val:'2',on:v=>{nap=+v}});
  const sK=U.seg(c,{label:'Failure',opts:[['','None'],['ap','One AP'],['ra','Radio alt'],['ils','ILS signal']],val:'',on:v=>{failKind=v}});
  const sH=U.slider(c,{label:'Failure at radio height',min:30,max:380,step:10,val:250,fmt:v=>v+' ft'});
  const sV=U.seg(c,{label:'Visual references at the time',opts:[['0','No (RVR 75 m)'],['1','Yes']],val:'0',on:v=>{visual=v==='1'}});
  const go=document.createElement('button');go.className='btn';go.type='button';go.textContent='Start approach';c.appendChild(go);
  const start=()=>{aps=nap;ra=true;ils=true;h=400;vs=-700;x=0;ga=false;manual=false;warn='';annunc='';msg='';rollout=false;cap=capOf();mode='G/S';failAt=failKind?sH.get():0;run=true};
  go.addEventListener('click',start);
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const set=(n,kind,hh,vis)=>{clr();sN.set(String(n));sK.set(kind);sH.set(hh);sV.set(vis?'1':'0');start()};
  return{
   fop(){set(2,'ap',60,false)},
   above(){set(2,'ap',250,false)},
   ra(){set(2,'ra',250,false)},
   ils(){set(2,'ils',70,false);L(()=>{set(2,'ils',70,true)},9000)},
   fps(){set(1,'ap',80,false)}
  };
 }
});
}
