/* 022-12-09 EGPWS / TAWS: basic GPWS modes + worldwide terrain (and obstacle/runway) database + accurate position
   (GNSS/FMS/IRS) -> forward-looking terrain alerting (look-ahead), terrain clearance floor (TCF), terrain awareness
   display. Caution about 40-60 s before impact ("CAUTION TERRAIN" / "TERRAIN AHEAD"), warning about 20-30 s
   ("TERRAIN TERRAIN PULL UP" / "TERRAIN AHEAD PULL UP"). Look-ahead is time-based, so its distance scales with
   ground speed. Display colours (Honeywell style, relative to aircraft altitude): solid red alert/warning,
   solid yellow caution, red >2000 ft above, yellow from 500 ft below (250 ft gear down) to 2000 ft above,
   green 500-2000 ft below, black more than 2000 ft below, magenta = no data, cyan = water (optional).
   Position error shifts the terrain picture and look-ahead; RA-based basic modes are not affected. Numbers indicative. */
{
const U=ATPL.U;
ATPL.add({id:'al-egpws',subj:'022',sub:'022-12-09',n:2,
 title:'EGPWS / TAWS: look-ahead and terrain display',
 short:'Terrain database + GPS position; caution 40\u201360 s, warning 20\u201330 s; colours; position error; speed vs look-ahead',
 weight:'~30%',
 expl:'The <b>Enhanced GPWS (EGPWS)</b>, also called <b>TAWS</b> (Terrain Awareness and Warning System; <b>HTAWS</b> on helicopters), keeps all the basic GPWS modes and adds a <b>3D terrain database</b> of the world. Knowing the aircraft <b>position</b> (GPS/FMS) and altitude, it projects the flight path <b>ahead</b> and checks it against the terrain: a <b>caution</b> about 40\u201360 s before impact, a <b>warning</b> about 20\u201330 s before. It also paints the terrain on the navigation display in colours relative to the aircraft altitude. No radar is involved.',
 traps:[
  {q:'EGPWS/TAWS = basic GPWS + terrain database + precise position. The basic GPWS looks only DOWN with the radio altimeter; TAWS can look AHEAD.',
   a:'The look-ahead uses an electronic map of terrain elevation, not the weather radar or a special radar. EGPWS also adds a terrain clearance floor (TCF) around runways and an obstacle database on some versions.',
   show:s=>s.fly()},
  {q:'Caution: about 40\u201360 s to impact, \u201cCAUTION TERRAIN\u201d or \u201cTERRAIN AHEAD\u201d, terrain painted solid yellow. Warning: about 20\u201330 s, \u201cTERRAIN TERRAIN, PULL UP\u201d or \u201cTERRAIN AHEAD, PULL UP\u201d, solid red.',
   a:'At the warning, fly the escape at once: wings level, maximum pitch, maximum thrust (TOGA), speed brakes in. In a fly-by-wire aircraft pull the stick fully back without hesitation: the protections keep you away from the stall.',
   show:s=>s.warn()},
  {q:'Look-ahead is based on TIME, not distance: slow down and the alert times stay the same while the look-ahead DISTANCE gets shorter.',
   a:'At 300 kt a 30 s warning starts 2.5 NM before the terrain; at 250 kt the same 30 s is about 2.1 NM.',
   show:s=>s.speed()},
  {q:'Terrain colours are relative to the aircraft ALTITUDE: red more than 2000 ft above; yellow from about 500 ft below (250 ft with gear down) up to 2000 ft above; green from 500 to 2000 ft below; black more than 2000 ft below.',
   a:'Magenta = no terrain data; cyan/blue = water (optional). Climb, and the same mountain changes from red to yellow to green.',
   show:s=>s.colours()},
  {q:'If the computed POSITION becomes inaccurate, the terrain display drifts away from the real terrain and the look-ahead / TCF alerts become wrong.',
   a:'The basic RA-based modes (sink rate, closure rate, DON\u2019T SINK, too low gear/flaps, glideslope, \u201cFIVE HUNDRED\u201d) are NOT affected. With an unreliable position the crew can inhibit the terrain function (TERR inhibit).',
   show:s=>s.pos()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="eg-f" viewBox="0 0 360 290" role="img" aria-label="EGPWS look-ahead and terrain display"></svg></div>
  <div class="kv" id="eg-k"></div><p class="say" id="eg-say"></p><div class="ctls" id="eg-c"></div>`;
  const f=root.querySelector('#eg-f'),k=root.querySelector('#eg-k'),say=root.querySelector('#eg-say');
  let alt=6000,gs=300,dist=8,perr=0,msg='',ph=0;
  const RIDGE=7200;
  // terrain elevation function for the plan display (x east NM, y north NM, aircraft at 0,0 heading north)
  const elev=(x,y)=>{if(x<-6.5&&y>3)return -9999;if(x>4&&y<2)return -1;               // -9999 no data, -1 water
   const r=Math.max(0,RIDGE*Math.exp(-((y-dist)**2)/1.6)*(0.75+0.25*Math.cos(x*0.6)));
   return Math.max(r,1500+900*Math.sin(x*0.7+y*0.5))};
  function col(e){if(e===-9999)return'#c03fc8';if(e===-1)return'#2aa7d6';const d=e-alt;
   if(d>2000)return'#d1242f';if(d>1000)return'#e0b000';if(d>-500)return'#e0b00088';if(d>-1000)return'#2f9e4e';if(d>-2000)return'#2f9e4e77';return'#000'}
  function state(){const t=dist/gs*3600,conflict=RIDGE>alt-300;let z=0;if(conflict&&t<=30)z=2;else if(conflict&&t<=60)z=1;return{t,z}}
  function draw(dt){ph+=dt;const st=state();let s='';
   // side view
   const sx=v=>20+v*30,sy=v=>110-v/9000*96;
   s+=`<rect x="0" y="0" width="360" height="120" style="fill:var(--bg)"/>`;
   let p='M0 120';for(let i=0;i<=60;i++){const xd=i/60*11;const e=Math.max(800,RIDGE*Math.exp(-((xd-dist)**2)/1.6));p+=`L${sx(xd).toFixed(1)} ${sy(e).toFixed(1)}`}p+='L360 120Z';
   s+=`<path d="${p}" style="fill:#8a5a2b88"/>`;
   const la=gs/3600*60,lw=gs/3600*30;
   s+=`<rect x="${sx(0)}" y="${sy(alt)-6}" width="${la*30}" height="12" style="fill:#e0b000;opacity:.25"/><rect x="${sx(0)}" y="${sy(alt)-6}" width="${lw*30}" height="12" style="fill:#d1242f;opacity:.3"/>`;
   s+=`<text class="lbl2" x="${sx(0)+lw*30-2}" y="${sy(alt)-9}" text-anchor="end">30 s</text><text class="lbl2" x="${sx(0)+la*30-2}" y="${sy(alt)-9}" text-anchor="end">60 s</text>`;
   s+=`<path d="M${sx(0)-14} ${sy(alt)}h22l6 -4h-5l-4 -5h-4l3 5h-18z" style="fill:var(--ink)"/>`;
   s+=`<text class="lbl2" x="6" y="12">side view \u00b7 look-ahead boxes = 30 s / 60 s ahead</text>`;
   if(st.z){const txt=st.z===2?'TERRAIN TERRAIN, PULL UP':'CAUTION TERRAIN',on=Math.sin(ph*8)>0;s+=`<rect x="190" y="18" width="164" height="22" rx="5" style="fill:#111;opacity:${on?1:.75}"/><text x="272" y="34" text-anchor="middle" style="font:700 14px 'Barlow Condensed';fill:${st.z===2?'#ff5a50':'#f2b630'}">\u266a ${txt}</text>`}
   // plan display
   const cx=180,cy=280,R=150,sc=R/10;
   s+=`<defs><clipPath id="egc"><path d="M${cx-R} ${cy}A${R} ${R} 0 0 1 ${cx+R} ${cy}Z"/></clipPath></defs><g clip-path="url(#egc)"><rect x="${cx-R}" y="${cy-R}" width="${2*R}" height="${R}" style="fill:#000"/>`;
   const n=24;for(let i=0;i<n*2;i++)for(let j=0;j<n;j++){const xn=(i+.5)/n*10-10,yn=(j+.5)/n*10;
    let e=elev(xn+perr,yn);if(st.z&&e>0&&Math.abs(yn-dist)<1.4&&Math.abs(xn)<2.5&&e>alt-300)e=st.z===2?'W':'C';
    const cc=e==='W'?'#ff2a1a':e==='C'?'#ffd000':col(e);
    s+=`<rect x="${(cx+xn*sc).toFixed(1)}" y="${(cy-(j+1)*R/n).toFixed(1)}" width="${(sc*10/n+.5).toFixed(1)}" height="${(R/n+.5).toFixed(1)}" style="fill:${cc}"/>`}
   s+=`</g><path d="M${cx-R} ${cy}A${R} ${R} 0 0 1 ${cx+R} ${cy}" style="fill:none;stroke:#9aa5b2"/><path d="M${cx-R/2} ${cy}A${R/2} ${R/2} 0 0 1 ${cx+R/2} ${cy}" style="fill:none;stroke:#9aa5b2;stroke-dasharray:3 4"/>`;
   s+=`<path d="M${cx} ${cy-12}l7 12h-14z" style="fill:#fff"/><text x="${cx+R/2+3}" y="${cy-4}" style="font:500 10px Barlow;fill:#cfd6de">5 NM</text><text x="${cx-R+4}" y="${cy-R+20}" style="font:500 10px Barlow;fill:#cfd6de">ND terrain</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Time to ridge</small><b>${Math.round(st.t)}<i>s</i></b></div><div><small>60 s ahead</small><b>${(gs/60).toFixed(1)}<i>NM</i></b></div><div><small>Alert</small><b style="color:${st.z===2?'var(--bad)':st.z?'#c89000':'var(--good)'}">${st.z===2?'WARNING':st.z?'caution':'none'}</b></div>`;
   say.innerHTML=msg||`Ridge top ${RIDGE} ft. Altitude ${alt} ft. Fly towards the ridge, change speed or altitude, or add a position error.`}
  const c=root.querySelector('#eg-c');
  const sD=U.slider(c,{label:'Distance to the ridge',min:0.6,max:10,step:0.1,val:8,fmt:v=>v.toFixed(1)+' NM',on:v=>{dist=v},start:()=>{msg=''}});
  const sA=U.slider(c,{label:'Aircraft altitude',min:3000,max:11000,step:100,val:6000,fmt:v=>Math.round(v)+' ft',on:v=>{alt=v},start:()=>{msg=''}});
  const sG=U.slider(c,{label:'Ground speed',min:150,max:350,step:5,val:300,fmt:v=>Math.round(v)+' kt',on:v=>{gs=v},start:()=>{msg=''}});
  const sP=U.seg(c,{label:'Computed position',opts:[['0','Accurate'],['3','3 NM error']],val:'0',on:v=>{perr=+v}});
  U.loop(draw);
  let tm=[],gen=0;const to=(sl,v,ms,done)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)},()=>{if(g===gen&&done)done()})};const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{gen++;tm.forEach(clearTimeout);tm=[];msg=''};
  const base=(d,a,g)=>{clr();sP.set('0');sD.set(d);sA.set(a);sG.set(g)};
  return{
   fly(){base(9,6000,300);L(()=>to(sD,3.5,3500,()=>{msg='Nothing below the aircraft has changed (the radio altimeter sees flat ground), yet the EGPWS already alerts: its <b>database</b> knows the ridge is ahead.'}),300)},
   warn(){base(6,6000,300);L(()=>to(sD,4.6,1500,()=>{msg='About 55 s to impact: <b>CAUTION TERRAIN</b>, terrain solid yellow.'}),300);L(()=>to(sD,2.2,2000,()=>{msg='About 26 s: <b>TERRAIN TERRAIN, PULL UP</b>, solid red. Escape: max pitch, TOGA, wings level (FBW: full back stick).'}),3500)},
   speed(){base(2.4,6000,300);L(()=>{msg='300 kt, 2.4 NM: 29 s \u2192 warning.'},300);L(()=>to(sG,250,1500,()=>{msg='250 kt: the same 2.4 NM is now 35 s \u2192 only a caution. The warning still comes at 30 s, but that is now 2.1 NM: same TIME, shorter look-ahead DISTANCE.'}),2400)},
   colours(){base(9,4500,300);L(()=>{msg='Ridge 7200 ft: more than 2000 ft above us = <b>red</b>.'},300);L(()=>to(sA,6500,1500,()=>{msg='Now within 2000 ft above = <b>yellow</b>.'}),2200);L(()=>to(sA,10000,1500,()=>{msg='Ridge 2800 ft below = <b>green</b>/black. Magenta = no data, cyan = water.'}),4600)},
   pos(){base(8,6000,300);L(()=>{sP.set('3');msg='Position error 3 NM: the painted terrain slides sideways \u2014 it no longer matches the real ground. Look-ahead/TCF become unreliable; RA-based modes are unaffected.'},500)}
  };
 }
});
}
