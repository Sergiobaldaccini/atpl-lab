/* 022-12-10 ACAS II / TCAS II surveillance: independent of ground ATC; interrogates other aircraft's transponders on
   1030 MHz, replies on 1090 MHz. Range = time between interrogation and reply; bearing = directional antenna (top
   directional; bottom omni or directional); relative altitude = altitude in the Mode C / Mode S reply minus own
   altitude. No transponder -> invisible. Mode A only (no altitude) -> TA only, shown without altitude tag.
   Mode C or S -> TA + RA. Both TCAS II (Mode S) -> RAs coordinated through the Mode S data link (complementary senses).
   Own Mode S transponder failed -> TCAS does not work. Inputs: own Mode S transponder / ADC altitude, radio altimeter
   (inhibitions near the ground), configuration/performance (climb RAs inhibited when performance-limited).
   Display range selected manually on the EFIS control panel; vertical window ABOVE/NORM/BELOW selected manually. */
{
const U=ATPL.U;
const EQ={none:['No transponder',0,0,0,0],A:['Mode A only',1,0,0,0],C:['Mode C',1,1,1,0],S:['Mode S',1,1,1,0],T:['Mode S + TCAS II',1,1,1,1]};
ATPL.add({id:'al-tcas',subj:'022',sub:'022-12-10',n:1,adv:true,
 title:'TCAS II: how it sees other aircraft',
 short:'Interrogates transponders 1030/1090 MHz; range by time, bearing by directional antenna; Mode A/C/S and what each allows',
 weight:'~35%',
 expl:'<b>TCAS II</b> (the usual <b>ACAS II</b>) works without any ground station or radar. It <b>interrogates</b> the transponders of nearby aircraft on 1030 MHz and listens to their <b>replies</b> on 1090 MHz. The <b>delay</b> of the reply gives the <b>range</b>, a <b>directional antenna</b> gives the <b>bearing</b>, and the <b>altitude</b> written in the reply (Mode C or S) gives the vertical distance. So it can only see aircraft with a working transponder, and it needs altitude to give avoidance commands. Two TCAS II aircraft also talk to each other through <b>Mode S</b> to choose opposite manoeuvres.',
 traps:[
  {q:'TCAS uses only the REPLIES of other aircraft\u2019s transponders. Not ground radar, not the weather radar, not the FMS, not GPS positions.',
   a:'An aircraft with no transponder (or with it switched off) is invisible to TCAS: no symbol, no TA, no RA.',
   show:s=>s.eq('none')},
  {q:'Intruder with Mode A only (no altitude): TCAS can show it and give a TA, but never an RA, because it does not know the vertical distance.',
   a:'Minimum for a TA: Mode A transponder. Minimum for an RA: Mode C (altitude reporting). A Mode A helicopter close by can therefore only trigger a TA.',
   show:s=>s.eq('A')},
  {q:'Both aircraft with TCAS II: the RAs are COORDINATED and complementary (one climbs, the other descends). The coordination goes through the Mode S data link, so Mode S is required.',
   a:'TAs are not coordinated; only RAs are. Against a Mode C intruder without TCAS, your TCAS still gives an RA, but the other pilot gets nothing.',
   show:s=>s.eq('T')},
  {q:'Range = time between interrogation and reply. Bearing = directional antenna (the top antenna is directional). Relative altitude = altitude reported by the intruder minus your own.',
   a:'The TCAS antennas are its own, separate from the transponder antennas.',
   show:s=>s.geo()},
  {q:'Your own transponder fails: TCAS stops working (TCAS FAIL / OFF). It needs its own Mode S transponder to report altitude and to coordinate.',
   a:'Inputs to TCAS: own altitude (Mode S/ADC), radio altimeter (RA inhibitions near the ground), and configuration/performance data (climb RAs are inhibited when the aircraft cannot climb, e.g. near its maximum altitude).',
   show:s=>s.own()},
  {q:'The display RANGE is selected manually on the EFIS control panel, and so is the vertical window (ABOVE / NORMAL / BELOW). TCAS can track around 30 aircraft.',
   a:'ABOVE shows more traffic above you (useful in climb), BELOW more traffic below (useful in descent). These only change what is DISPLAYED, not what TCAS monitors for alerts.',
   show:s=>s.win()},
  {adv:true,q:'TCAS alerts on TIME, not distance: tau = range / closure rate (and vertical tau = altitude difference / vertical closure). The thresholds grow with altitude through sensitivity levels: RA at 15 s (1000\u20132350 ft AGL) up to 35 s above FL200; TA at 20 up to 48 s.',
   a:'A small minimum range (DMOD) also triggers alerts for slow closures, where tau alone would warn too late. Faster closure = alert at a greater distance.',
   show:s=>s.advTau()},
  {adv:true,q:'RA logic projects both vertical paths to the closest point of approach (CPA). If the predicted vertical miss distance is less than ALIM (300\u2013700 ft, by sensitivity level) it issues an RA in the sense that achieves ALIM, preferring the non-crossing sense.',
   a:'Below 1000 ft AGL (SL2) there are no RAs at all, only TAs.',
   show:s=>s.advGeom()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tc-f" viewBox="0 0 360 250" role="img" aria-label="TCAS surveillance"></svg></div>
  <div class="kv" id="tc-k"></div><div class="rows" id="tc-r"></div><p class="say" id="tc-say"></p><div class="ctls" id="tc-c"></div>`;
  const f=root.querySelector('#tc-f'),k=root.querySelector('#tc-k'),rw=root.querySelector('#tc-r'),say=root.querySelector('#tc-say');
  let eq='C',own=true,rng=5,brg=40,rel=600,win='N',msg='',ph=0;
  function draw(dt){ph+=dt;const e=EQ[eq],ok=own&&e[1];
   const ox=110,oy=150,sc=16,a=brg*Math.PI/180,ix=ox+Math.sin(a)*rng*sc,iy=oy-Math.cos(a)*rng*sc;
   let s=`<circle cx="${ox}" cy="${oy}" r="${6*sc}" style="fill:none;stroke:var(--line);stroke-dasharray:4 4"/><text class="lbl2" x="${ox+6*sc*0.71+2}" y="${oy-6*sc*0.71}">6 NM</text>`;
   // own aircraft
   s+=`<path d="M${ox} ${oy-12}l5 9h9l-9 4v6l4 3h-18l4 -3v-6l-9 -4h9z" style="fill:var(--ink)"/>`;
   // intruder
   s+=`<path d="M${ix} ${iy-9}l3 6h7l-7 3v5l3 2h-12l3 -2v-5l-7 -3h7z" style="fill:${icol()}"/>`;
   if(own){const p=(ph*0.9)%1,mx=ox+(ix-ox)*p,my=oy+(iy-oy)*p;
    s+=`<line x1="${ox}" y1="${oy}" x2="${ix}" y2="${iy}" style="stroke:var(--hot);stroke-width:1.5;stroke-dasharray:3 4"/><circle cx="${mx}" cy="${my}" r="4" style="fill:var(--hot)"/>`;
    if(e[1]){const q=((ph*0.9)+.5)%1,rx=ix+(ox-ix)*q,ry=iy+(oy-iy)*q;s+=`<circle cx="${rx}" cy="${ry}" r="4" style="fill:var(--cold)"/>`}
    if(e[4]){s+=`<line x1="${ox+4}" y1="${oy}" x2="${ix+4}" y2="${iy}" style="stroke:var(--ip);stroke-width:2"/><text class="lbl2" x="${(ox+ix)/2+8}" y="${(oy+iy)/2+14}" style="fill:var(--ip)">Mode S link</text>`}}
   s+=`<text class="lbl" x="232" y="20" style="fill:var(--hot)">\u25cf asks 1030 MHz</text><text class="lbl" x="232" y="36" style="fill:var(--cold)">\u25cf reply 1090 MHz</text>`;
   // what TCAS knows
   const kn=[['Range (reply delay)',ok],['Bearing (dir. antenna)',ok],['Relative altitude',ok&&e[2]],['TA possible',ok],['RA possible',ok&&e[3]],['RA coordinated',ok&&e[4]]];
   kn.forEach(([t,v],i)=>{const y=56+i*24;s+=`<rect x="232" y="${y}" width="124" height="20" rx="4" style="fill:${v?'var(--good)':'var(--bg)'};stroke:${v?'none':'var(--line)'}"/><text x="294" y="${y+14}" text-anchor="middle" style="font:600 10px Barlow;fill:${v?'#fff':'var(--mute)'}">${v?'\u2713 ':'\u2717 '}${t}</text>`});
   // vertical window
   const lim=win==='A'?[2700,9900]:win==='B'?[9900,2700]:[2700,2700];
   s+=`<text class="lbl2" x="232" y="214">Window +${lim[1]} / \u2212${lim[0]}</text>`;
   const shown=ok&&(!e[2]||(rel>=0?rel<=lim[1]:-rel<=lim[0]));
   if(!shown&&ok)s+=`<text class="lbl2" x="${ix-20}" y="${iy+22}" style="fill:var(--bad)">not displayed</text>`;
   if(!own)s+=`<rect x="10" y="10" width="110" height="24" rx="5" style="fill:#111"/><text x="65" y="27" text-anchor="middle" style="font:700 14px 'Barlow Condensed';fill:#f2b630">TCAS FAIL</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Intruder</small><b style="font-size:15px">${{none:'none',A:'Mode A',C:'Mode C',S:'Mode S',T:'S+TCAS'}[eq]}</b></div><div><small>Range</small><b>${rng.toFixed(1)}<i>NM</i></b></div><div><small>Tag</small><b>${ok&&e[2]?(rel>=0?'+':'\u2212')+String(Math.round(Math.abs(rel)/100)).padStart(2,'0'):ok?'none':'\u2014'}</b></div>`;
   rw.innerHTML='';
   say.innerHTML=msg||'Choose what the other aircraft carries and watch what your TCAS can know.'}
  const c=root.querySelector('#tc-c');
  const sE=U.seg(c,{label:'Intruder equipment',opts:[['none','None'],['A','Mode A'],['C','Mode C'],['S','Mode S'],['T','S + TCAS II']],val:'C',on:v=>{eq=v;msg=''}});
  const sO=U.seg(c,{label:'Own transponder',opts:[['on','Working'],['off','Failed']],val:'on',on:v=>{own=v==='on';msg=''}});
  const sR=U.slider(c,{label:'Intruder range',min:1,max:6,step:0.1,val:5,fmt:v=>v.toFixed(1)+' NM',on:v=>{rng=v}});
  const sV=U.slider(c,{label:'Intruder relative altitude',min:-6000,max:6000,step:100,val:600,fmt:v=>(v>0?'+':'')+v+' ft',on:v=>{rel=v}});
  const sW=U.seg(c,{label:'Vertical display window (EFIS panel)',opts:[['A','ABOVE'],['N','NORMAL'],['B','BELOW']],val:'N',on:v=>{win=v}});
  U.loop(draw);
  let tm=[],gen=0;const to=(sl,v,ms,done)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)},()=>{if(g===gen&&done)done()})};const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{gen++;tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sO.set('on');sW.set('N');sV.set(600);sR.set(5)};
  // ---------- ADVANCED MODE ----------
  // TCAS II v7.1 sensitivity levels (FAA 'Introduction to TCAS II Version 7.1', 2011): own altitude band -> SL,
  // tau TA/RA (s), DMOD TA/RA (NM), ZTHR TA/RA (ft), ALIM (ft). Below 1000 ft AGL SL2 = TA only.
  // Range test: tau = range/closure < TAU or range < DMOD. Vertical test: |rel alt| < ZTHR or vertical tau < TAU.
  // Model simplifications: own aircraft level; altitude slider used as AGL below 2350 ft; straight head-on closure;
  // RA response = 1500 fpm after 5 s pilot delay (0.25 g ramp ignored); non-crossing sense preferred if it gives ALIM.
  const SLT=[[1000,2,20,0,.30,0,850,0,0],[2350,3,25,15,.33,.20,850,600,300],[5000,4,30,20,.48,.35,850,600,300],[10000,5,40,25,.75,.55,850,600,350],[20000,6,45,30,1.0,.8,850,600,400],[42000,7,48,35,1.3,1.1,850,700,600],[1e9,7,48,35,1.3,1.1,1200,800,700]];
  const isA=()=>root.classList.contains('adv-on');
  let alt=8000,clos=400,vr=0,play=false;
  const slv=a=>SLT.find(x=>a<x[0]);
  function st(){const e=EQ[eq],L0=slv(alt),[,SL,tTA,tRA,dTA,dRA,zTA,zRA,AL]=L0;
   const tr=clos>0?3600*rng/clos:Infinity,vc=rel>0?-vr:vr,tv=vc>0?Math.abs(rel)/(vc/60):Infinity;
   const rT=(T,D)=>tr<T||rng<D,vT=(T,Z)=>!e[2]||Math.abs(rel)<Z||tv<T;
   let s='other';if(!own||!e[1])s='unseen';
   else if(SL>2&&e[3]&&rT(tRA,dRA)&&vT(tRA,zRA))s='RA';
   else if(rT(tTA,dTA)&&vT(tTA,zTA))s='TA';
   else if(rng<6&&(!e[2]||Math.abs(rel)<1200))s='prox';
   const vmd=rel+vr/60*Math.min(tr,300),hc=1500/60*Math.max(0,Math.min(tr,300)-5);
   const nc=rel>=0?-1:1,mNC=vmd-nc*hc,mC=vmd+nc*hc;const sense=Math.abs(mNC)>=AL||Math.abs(mNC)>=Math.abs(mC)?nc:-nc;
   return{SL,tTA,tRA,dTA,dRA,zTA,zRA,AL,tr,tv,s,vmd,hc,sense,miss:vmd-sense*hc}}
  function icol(){if(!isA())return'var(--mute)';const s=st().s;return s==='RA'?'#ff5a50':s==='TA'?'#ffb23f':s==='prox'?'#3fc8f4':'#8d9cb2'}
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="kv" id="ta-k"></div><p class="formula" id="ta-f" style="font-size:13px;line-height:1.5"></p>
  <div class="ctls" id="ta-c"></div><div class="navbtns"><button type="button" class="btn" id="ta-run">\u25b6 Run encounter</button><button type="button" class="btn" id="ta-stop">Stop</button></div>
  <div class="graph" id="ta-g1" style="height:230px"></div>
  <div class="graph" id="ta-g2" style="height:230px"></div>
  <div class="card" id="ta-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const ak=av.querySelector('#ta-k'),af=av.querySelector('#ta-f'),ac=av.querySelector('#ta-c'),g1=av.querySelector('#ta-g1'),g2=av.querySelector('#ta-g2'),apc=av.querySelector('#ta-pc');
  const sAl=U.slider(ac,{label:'Own altitude (AGL below 2350 ft) \u2192 sensitivity level',min:500,max:45000,step:100,val:8000,fmt:v=>U.fmtN(v)+' ft',on:v=>{alt=v}});
  const sCl=U.slider(ac,{label:'Closure rate (head-on)',min:100,max:1200,step:10,val:400,fmt:v=>v+' kt',on:v=>{clos=v}});
  const sVr=U.slider(ac,{label:'Intruder vertical speed',min:-3000,max:3000,step:100,val:0,fmt:v=>(v>0?'+':'')+v+' fpm',on:v=>{vr=v}});
  av.querySelector('#ta-run').addEventListener('click',()=>{if(rng<1.05){rng=6;sR.set(6,false)}play=true});
  av.querySelector('#ta-stop').addEventListener('click',()=>{play=false});
  const fs=v=>!isFinite(v)||v>999?'\u221e':Math.round(v);
  function advPaint(){const a=st();
   ak.innerHTML=`<div><small>Sens. level</small><b>SL ${a.SL}</b></div><div><small>Tau TA / RA</small><b>${a.tTA}/${a.tRA||'\u2013'}<i>s</i></b></div><div><small>Status</small><b style="color:${icol()}">${{RA:'RA',TA:'TA',prox:'PROX',other:'other',unseen:'unseen'}[a.s]}</b></div>
   <div><small>Range tau</small><b>${fs(a.tr)}<i>s</i></b></div><div><small>Vertical tau</small><b>${fs(a.tv)}<i>s</i></b></div><div><small>Miss, no RA</small><b class="${Math.abs(a.vmd)<a.AL?'dn':''}">${Math.round(a.vmd)}<i>ft</i></b></div>`;
   af.innerHTML=`\u03c4 = range / closure = ${rng.toFixed(2)} NM / ${clos} kt \u00d7 3600 = <span style="color:${a.tr<a.tRA?'#ff5a50':a.tr<a.tTA?'#ffb23f':'#44e07f'}">${fs(a.tr)} s</span><br>range test: \u03c4 &lt; ${a.tTA} s (TA) \u00b7 ${a.tRA?a.tRA+' s (RA)':'no RA'} \u2014 or range &lt; DMOD ${a.dTA}/${a.dRA||'\u2013'} NM<br>vertical: |${Math.round(rel)}| ft &lt; ZTHR ${a.zTA}/${a.zRA||'\u2013'} ft, or vertical \u03c4 ${fs(a.tv)} s &lt; \u03c4<br><span style="color:#8d9cb2;font-weight:400">ALIM (wanted miss distance at CPA) ${a.AL||'\u2013'} ft \u00b7 FAA TCAS II v7.1 table \u00b7 simplified head-on model</span>`}
  const svgW=g=>[g.clientWidth||340,g.clientHeight||200];
  const gl=(x1,y1,x2,y2,c,d)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}"${d?` stroke-dasharray="${d}"`:''}/>`;
  const tx=(x,y,s,c,an)=>`<text x="${x}" y="${y}" fill="${c||'#8d9cb2'}" font-size="10"${an?` text-anchor="${an}"`:''}>${s}</text>`;
  function graphs(){const a=st();
   {const[w,H]=svgW(g1),l=30,r=10,t=14,b=28,W=w-l-r,Hh=H-t-b,X=c=>l+W*c/1200,Y=n=>t+Hh*(1-Math.min(8,n)/8);
    const line=(T,D)=>{let p=[];for(let c=0;c<=1200;c+=20)p.push(X(c).toFixed(1)+','+Y(Math.max(D,T*c/3600)).toFixed(1));return p};
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif">`;
    for(let n=0;n<=8;n+=2)s+=gl(l,Y(n),l+W,Y(n),'#1e2b40')+tx(l-4,Y(n)+4,n,0,'end');
    for(let c=0;c<=1200;c+=300)s+=tx(X(c),t+Hh+13,c,0,'middle');
    const pT=line(a.tTA,a.dTA);s+=`<polygon points="${X(0)},${Y(0)} ${pT.join(' ')} ${X(1200)},${Y(0)}" fill="#ffb23f" fill-opacity=".16"/><polyline fill="none" stroke="#ffb23f" stroke-width="2" points="${pT.join(' ')}"/>`;
    if(a.tRA){const pR=line(a.tRA,a.dRA);s+=`<polygon points="${X(0)},${Y(0)} ${pR.join(' ')} ${X(1200)},${Y(0)}" fill="#ff5a50" fill-opacity=".22"/><polyline fill="none" stroke="#ff5a50" stroke-width="2" points="${pR.join(' ')}"/>`}
    s+=tx(l+6,t+10,'TA: \u03c4 '+a.tTA+' s','#ffb23f')+tx(l+6,t+24,a.tRA?'RA: \u03c4 '+a.tRA+' s':'no RA (SL2)','#ff5a50');
    s+=`<circle cx="${X(clos)}" cy="${Y(rng)}" r="6" fill="${icol()}" stroke="#0a111b" stroke-width="2"/>`;
    s+=tx(l,H-4,'range NM (range test only)')+tx(l+W,H-4,'closure rate kt \u2192',0,'end');
    g1.innerHTML=s+'</svg>'}
   {const[w,H]=svgW(g2),l=40,r=12,t=14,b=28,W=w-l-r,Hh=H-t-b,T=Math.min(66,Math.max(10,a.tr)*1.12),X=s=>l+W*s/T,Y=f=>t+Hh*(1-(Math.max(-2500,Math.min(2500,f))+2500)/5000);
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif">`;
    for(let f=-2000;f<=2000;f+=1000)s+=gl(l,Y(f),l+W,Y(f),'#1e2b40')+tx(l-4,Y(f)+4,(f>0?'+':'')+f,0,'end');
    for(let k=0;k<=T;k+=10)s+=tx(X(k),t+Hh+13,k,0,'middle');
    const tc=Math.min(a.tr,T),own=k=>-a.sense*0+a.sense*1500/60*Math.max(0,k-5);
    s+=gl(X(0),Y(0),X(T),Y(0),'#3fc8f4');
    let po=[];for(let k=0;k<=tc;k+=.5)po.push(X(k).toFixed(1)+','+Y(own(k)).toFixed(1));
    if(a.tRA)s+=`<polyline fill="none" stroke="#44e07f" stroke-width="2.5" ${a.s==='RA'?'':'stroke-dasharray="5 4"'} points="${po.join(' ')}"/>`;else s+=tx(l+W,t+10,'SL2: no RA below 1000 ft AGL','#ff5a50','end');
    s+=`<line x1="${X(0)}" y1="${Y(rel)}" x2="${X(tc)}" y2="${Y(rel+vr/60*tc)}" stroke="#ffb23f" stroke-width="2.5"/>`;
    if(a.tr<=T&&a.AL){const yo=own(tc);s+=`<rect x="${X(tc)-5}" y="${Y(yo+a.AL)}" width="10" height="${Y(yo-a.AL)-Y(yo+a.AL)}" fill="#ff5a50" fill-opacity=".25" stroke="#ff5a50"/>`+tx(X(tc)-8,Y(yo-a.AL)+12,'ALIM \u00b1'+a.AL,'#ff5a50','end')}
    if(a.tr>T)s+=tx(l+W,t+10,'CPA in '+fs(a.tr)+' s','#8d9cb2','end');
    s+=tx(l,H-4,'relative alt ft \u00b7 time s \u2192')+tx(l+W,H-4,`<tspan fill="#3fc8f4">own</tspan> \u00b7 <tspan fill="#44e07f">${a.sense>0?'climb':'descend'} RA</tspan> \u00b7 <tspan fill="#ffb23f">intruder</tspan>`,0,'end');
    g2.innerHTML=s+'</svg>'}}
  let tk=0;U.loop(dt=>{if(!isA())return;
   if(play){const k=3*dt;rng-=clos/3600*k;rel+=vr/60*k;if(rng<=.05){rng=.05;play=false}sR.set(Math.max(1,rng),false);sV.set(Math.max(-6000,Math.min(6000,Math.round(rel/100)*100)),false)}
   tk+=dt;if(tk>.1){tk=0;advPaint();graphs()}});
  // predict, then check
  const pb=()=>{clr();play=false;sE.set('C');sO.set('on');sW.set('N');sR.set(5);sV.set(600);sAl.set(8000);sCl.set(400);sVr.set(0)};
  const PC=[
   {q:'Intruder at 3 NM. The closure rate doubles from 300 to 600 kt. The range tau...',o:['Doubles','Halves','Stays the same'],k:1,run:()=>{pb();sR.set(3);sCl.set(300);L(()=>to(sCl,600,2000),800)},why:'tau = range / closure rate: 3 NM at 300 kt = 36 s, at 600 kt = 18 s. TCAS warns by TIME to the closest point, not by distance.'},
   {q:'You climb from 8 000 ft to FL250. The tau that triggers an RA...',o:['Gets longer (25 \u2192 35 s)','Gets shorter','Stays 25 s'],k:0,run:()=>{pb();L(()=>to(sAl,25000,2500),600)},why:'Higher up the sensitivity level rises (SL5 \u2192 SL7): more warning time because speeds are higher, and ALIM grows from 350 to 600 ft.'},
   {q:'Both level, both TCAS II, intruder 300 ft ABOVE, closing head-on. Which RA sense is most likely for you?',o:['Climb','Descend'],k:1,run:()=>{pb();sE.set('T');sR.set(4);sV.set(300);sCl.set(500);L(()=>{play=true},600)},why:'TCAS prefers the non-crossing sense when it still gives ALIM: you descend, the other aircraft (coordinated through Mode S) climbs.'},
   {q:'At 800 ft above the ground an intruder converges fast. TCAS gives...',o:['TA only','TA and RA','Nothing at all'],k:0,run:()=>{pb();sAl.set(800);sR.set(3);sV.set(200);sCl.set(300);L(()=>{play=true},600)},why:'Below 1000 ft AGL TCAS is in SL2: TAs only, all RAs are inhibited (descend RAs already below ~1100 ft, increase-descent below ~1450 ft).'}];
  let pi=0;
  function card(){const c=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${x}</button>`).join('')}</div><p class="legend" id="ta-why"></p><button type="button" class="btn" id="ta-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===c.k)x.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    apc.querySelector('#ta-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   apc.querySelector('#ta-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  const T={none:'No transponder: no reply, so the intruder is <b>invisible</b> to TCAS.',A:'Mode A: it replies (range and bearing known) but sends no altitude \u2192 <b>TA only</b>, no altitude tag, no RA.',T:'Both TCAS II with Mode S: the two computers agree opposite senses over the Mode S link \u2192 <b>coordinated RAs</b>.'};
  const api={
   eq(v){base();sE.set(v);L(()=>{msg=T[v]},400)},
   geo(){base();sE.set('C');L(()=>to(sR,2,2200,()=>{msg='Shorter reply delay = shorter range. Bearing from the directional top antenna; vertical distance from the altitude inside the reply.'}),300)},
   own(){base();sE.set('T');L(()=>{sO.set('off');msg='Own transponder failed: <b>TCAS FAIL</b>. Nothing is detected even though the other aircraft is fully equipped.'},900)},
   win(){base();sE.set('C');sV.set(5000);L(()=>{msg='Traffic 5000 ft above is outside the NORMAL window (\u00b12700 ft)\u2026'},300);L(()=>{sW.set('A');msg='\u2026select ABOVE on the EFIS panel (manual) and it is displayed. Range is selected manually too.'},2600)},
   advTau(){pb();sR.set(6);sCl.set(450);msg='Closing at 450 kt from 6 NM at 8000 ft (SL5): watch the point cross the TA line (40 s) and then the RA line (25 s).';L(()=>{play=true},700)},
   advGeom(){pb();sE.set('T');sR.set(5);sV.set(800);sVr.set(-1000);sCl.set(500);msg='Intruder 800 ft above, descending 1000 fpm towards you: the projected miss at CPA is below ALIM, so an RA comes. Look at the lower graph: the green path is the RA that restores ALIM.';L(()=>{play=true},700)},
   mode(on){if(!on){play=false;alt=8000;clos=400;vr=0;sAl.set(8000,false);sCl.set(400,false);sVr.set(0,false)}U.observe(g1,graphs)}
  };return api;
 }
});
}
