/* 022-11-02 \u00b7 FMC databases. Navigation DB: read-only, AIRAC 28-day cycle, two cycles stored (active + next), loaded by
   maintenance, activated by the crew; contents: airports/runways, navaids (ident, position, frequency), waypoints, airways,
   SID/STAR/approaches, company routes, magnetic variation. Not obstacles, terrain, taxiways, ATC frequencies, take-off speeds.
   Crew data (user waypoints lat/lon, place-bearing/distance, place-bearing/place-bearing, along-track; stored routes) in a
   supplementary area, erased at cycle change. Changing the active cycle erases the entered route.
   Performance DB: drag and engine models, fuel flow, speed limits, flight envelope; changed only by maintenance (with software);
   crew only confirms aircraft/engine type on IDENT; performance factor corrects predicted fuel flow for an individual aircraft. */
{
const U=ATPL.U;
ATPL.add({id:'fm-db',subj:'022',sub:'022-11-02',n:2,
 title:'Navigation vs performance database, AIRAC cycle',
 short:'What is in each database, 28-day cycle with active/next, read-only, user waypoints, wrong cycle or wrong aircraft type',
 weight:'~35%',
 expl:'The FMC has two big databases. The <b>navigation database</b> is the map: airports, runways, navaids, waypoints, airways, SIDs, STARs, approaches and company routes. It is <b>read-only</b>, changes every <b>28 days</b> (AIRAC cycle) and holds two cycles: the current one and the next. The <b>performance database</b> is the aircraft model: drag, engines, fuel flow, speed limits. The crew can add their own waypoints in a small extra area but can never edit the stored data, and the performance database is changed only by <b>maintenance</b>.',
 traps:[
  {q:'Navigation DB: airports, runways (length), navaids (ident + frequency), waypoints, airways, SID/STAR/approaches, company routes, magnetic variation. NOT obstacles, terrain, taxiways, ATC frequencies, take-off speeds or cruise speeds.',
   a:'Performance DB: drag and engine characteristics, fuel flow, max/min speeds, data for the flight envelope and the optimum vertical profile. Drag data can differ between aircraft of the same type.',
   show:s=>s.sort()},
  {q:'Valid for 28 days (AIRAC). The database is loaded by maintenance; the crew ACTIVATES the right cycle. Database expiring before or during the flight: load/select the new one BEFORE departure, never change cycle in flight.',
   a:'Selecting the next cycle too early (or by mistake in flight) can give waypoints, SIDs and STARs not yet valid, and wrong routing. Changing the active cycle erases the route already entered.',
   show:s=>s.cycle()},
  {q:'The nav DB is read-only: the pilot cannot change or delete stored data. Crew-created waypoints and routes go in a supplementary area and are deleted at the next database update.',
   a:'User waypoint formats: latitude/longitude, place-bearing/distance (PBD), place-bearing/place-bearing (PB/PB, intersection of two radials), along-track displacement.',
   show:s=>s.user()},
  {q:'Performance DB for the wrong aircraft/engine type: the crew can only confirm type/model on the IDENT page; correction is a MAINTENANCE task. It would spoil fuel, optimum altitude and vertical profile predictions.',
   a:'The performance factor (positive or negative, %) corrects the predicted fuel flow of an individual aircraft (ageing, drag). MEL items cannot be entered into the FMS.',
   show:s=>s.perf()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fd-f" viewBox="0 0 360 250" role="img" aria-label="Databases and AIRAC calendar"></svg></div>
  <p class="say" id="fd-say"></p><div class="ctls" id="fd-c"></div>`;
  const f=root.querySelector('#fd-f'),say=root.querySelector('#fd-say');
  const ITEMS=[['SID/STAR','nav'],['Waypoints','nav'],['Airways','nav'],['Navaid freqs','nav'],['Runways','nav'],['Company routes','nav'],['Mag variation','nav'],['Drag model','perf'],['Engine/fuel flow','perf'],['Max/min speeds','perf'],['Obstacles','none'],['Terrain','none'],['Taxiways','none'],['ATC freqs','none'],['Take-off speeds','none']];
  let pick=-1,day=20,active='A',route=true,user=2,msg='',hi='';
  function draw(){let s='';
   s+=`<rect x="4" y="4" width="172" height="134" rx="8" style="fill:${hi==='nav'?'var(--cold)':'var(--card)'};opacity:${hi==='perf'?.4:1}"/><text x="12" y="20" style="font:700 13px 'Barlow Condensed';fill:${hi==='nav'?'#fff':'var(--ink)'}">NAV DB \u00b7 read-only \u00b7 28 d</text>`;
   s+=`<rect x="184" y="4" width="172" height="134" rx="8" style="fill:${hi==='perf'?'var(--hot)':'var(--card)'};opacity:${hi==='nav'?.4:1}"/><text x="192" y="20" style="font:700 13px 'Barlow Condensed';fill:${hi==='perf'?'#fff':'var(--ink)'}">PERF DB \u00b7 maintenance</text>`;
   let ni=0,pi=0,xi=0;
   ITEMS.forEach(([n,w],i)=>{let x,y;if(w==='nav'){x=12+(ni%2)*82;y=30+Math.floor(ni/2)*20;ni++}else if(w==='perf'){x=192;y=30+pi*20;pi++}else{x=8+(xi%3)*118;y=152+Math.floor(xi/3)*18;xi++}
    const sel=i===pick;s+=`<text x="${x}" y="${y+12}" style="font:${sel?700:500} 12px Barlow;fill:${w==='none'?'var(--bad)':(hi===w?'#fff':'var(--ink)')};${sel?'text-decoration:underline':''}">${w==='none'?'\u2717 ':''}${n}</text>`});
   s+=`<text class="lbl2" x="250" y="134">user area: ${user} wpts</text>`;
   // AIRAC bar
   const bx=8,bw=344,by=196,X=d=>bx+d/56*bw;
   s+=`<rect x="${bx}" y="${by}" width="${bw/2}" height="14" style="fill:${active==='A'?'var(--good)':'var(--line)'}"/><rect x="${bx+bw/2}" y="${by}" width="${bw/2}" height="14" style="fill:${active==='B'?'var(--good)':'var(--line)'}"/>`;
   s+=`<text class="lbl2" x="${bx+4}" y="${by-4}">cycle A (day 0-27)</text><text class="lbl2" x="${bx+bw/2+4}" y="${by-4}">cycle B (day 28-55)</text>`;
   s+=`<line x1="${X(day)}" y1="${by-2}" x2="${X(day)}" y2="${by+20}" style="stroke:var(--hot);stroke-width:3"/><text class="lbl" x="${Math.min(X(day)-10,300)}" y="${by+30}">today</text>`;
   const ok=(active==='A'&&day<28)||(active==='B'&&day>=28);
   s+=`<text class="lbl" x="${bx}" y="246">${ok?'':'\u26a0 '}active: ${active} ${ok?'(valid)':'(NOT valid today)'} \u00b7 route ${route?'entered':'ERASED'}</text>`;
   f.innerHTML=s;
   say.innerHTML=msg||(pick>=0?`${ITEMS[pick][0]}: ${ITEMS[pick][1]==='nav'?'navigation database':ITEMS[pick][1]==='perf'?'performance database':'<b>in neither</b> FMC database'}.`:'Tap through the items, move the date, switch the active cycle.');
  }
  const c=root.querySelector('#fd-c');
  const nx=document.createElement('button');nx.className='btn';nx.type='button';nx.textContent='Next item: which database?';c.appendChild(nx);
  nx.addEventListener('click',()=>{pick=(pick+1)%ITEMS.length;hi=ITEMS[pick][1];msg='';draw()});
  const sD=U.slider(c,{label:'Date in the AIRAC cycles',min:0,max:55,val:day,fmt:v=>'day '+v,on:v=>{day=v;msg='';draw()}});
  const sA=U.seg(c,{label:'Active cycle (crew selects)',opts:[['A','Cycle A'],['B','Cycle B']],val:'A',on:v=>{if(v!==active){active=v;route=false;user=0;msg='Cycle changed: the entered <b>route is erased</b> and user waypoints are gone. Re-enter the route.'}draw()}});
  const bu=document.createElement('button');bu.className='btn';bu.type='button';bu.textContent='Create a user waypoint (PBD)';c.appendChild(bu);
  bu.addEventListener('click',()=>{user++;msg='Stored in the <b>supplementary</b> area \u2014 the read-only nav data is untouched.';draw()});
  const bp=document.createElement('button');bp.className='btn';bp.type='button';bp.textContent='Try to edit the performance DB';c.appendChild(bp);
  bp.addEventListener('click',()=>{hi='perf';msg='<b>Not possible</b> for the crew: only confirm type/model on IDENT. Wrong type \u2192 maintenance.';draw()});
  draw();
  return{
   sort(){pick=-1;msg='';for(let i=0;i<4;i++)U.later(()=>nx.click(),i*1100);U.later(()=>{pick=10;hi='none';msg='Obstacles: <b>not</b> in the navigation database.';draw()},4600)},
   cycle(){sA.set('A',false);active='A';route=true;user=2;sD.set(20);msg='Day 20: cycle A valid.';draw();U.later(()=>{sD.to(30,1500);msg='Flight crosses into cycle B: load/select it <b>before departure</b>.'},1600);U.later(()=>sA.set('B'),3800)},
   user(){msg='';bu.click()},
   perf(){bp.click()}
  };
 }
});
}
