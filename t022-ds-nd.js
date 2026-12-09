/* 022-13-03 Navigation Display (ND) modes and EFIS control panel. MAP/ARC: ~90 deg arc ahead, aircraft at the bottom,
   heading/track up (Airbus heading up, Boeing MAP track up), route, active waypoint magenta, GS/TAS/wind top left,
   distance to next waypoint, overlays WXR/TERR/TCAS. ROSE VOR / ROSE ILS (full compass, aircraft in the centre, course
   pointer + deviation bar; EXP VOR/ILS = arc version). PLAN: north up (true north), centred on a selected waypoint,
   no compass, no weather radar. Track line: when it lies on the desired course the wind is compensated.
   EFIS control panel: baro setting, ND mode and range, VOR/ADF needles, overlays (WXR, TERR, TCAS, waypoints...). */
{
const U=ATPL.U;
ATPL.add({id:'ds-nd',subj:'022',sub:'022-13-03',n:2,
 title:'Navigation display modes and EFIS panel',
 short:'MAP/ARC, ROSE VOR/ILS, EXP, PLAN (north up, no compass); track line, wind, GS/TAS; WXR/TERR/TCAS overlays',
 weight:'~35%',
 expl:'The <b>Navigation Display (ND)</b> is the map of the EFIS. The <b>EFIS control panel</b> selects its <b>mode</b> and <b>range</b>, the baro setting, the VOR/ADF needles and the overlays (<b>weather radar</b>, <b>terrain</b>, <b>TCAS</b>). In <b>MAP (ARC)</b> mode you see an arc of about 90\u00b0 ahead with the aircraft at the bottom; <b>ROSE</b> modes show a full compass with the aircraft in the centre and a VOR or ILS course needle; <b>PLAN</b> shows the route north-up around a waypoint, without compass, to check the flight plan.',
 traps:[
  {q:'Aircraft symbol at the BOTTOM: MAP/ARC and the expanded (EXP) VOR/ILS modes. In the CENTRE: ROSE (full) VOR/ILS modes. PLAN: no aircraft-referenced compass, north up, centred on a chosen waypoint.',
   a:'PLAN is oriented to TRUE north. MAP covers about 45\u00b0 either side of the heading/track (heading-up on Airbus, track-up on Boeing).',
   show:s=>s.modes()},
  {q:'Top corners: ground speed, TAS, and wind (direction/speed with an arrow). Active (TO) waypoint in magenta with its distance and ETA. Weather radar: green < yellow < red < magenta intensity.',
   a:'Altitude, FD bars, DH and FMA are PFD items, not ND items.',
   show:s=>s.data()},
  {q:'The TRACK line shows where you actually go over the ground. When it lies on the desired course line, the drift due to the wind is compensated.',
   a:'Drift = angle between heading and track. Heading 272\u00b0 with wind from the left gives a track to the right of the heading.',
   show:s=>s.track()},
  {q:'For terrain clearance over mountains select TERR with a suitable range. Weather radar is not shown in PLAN (and on some types not in the full ROSE VOR/ILS modes).',
   a:'The EFIS panel changes: baro setting, ND mode and range, VOR/ADF needles, TCAS/TERR/WXR overlays. It does not engage the autopilot.',
   show:s=>s.terr()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="nd-f" viewBox="0 0 360 290" role="img" aria-label="Navigation display"></svg></div>
  <div class="kv" id="nd-k"></div><p class="say" id="nd-say"></p><div class="ctls" id="nd-c"></div>`;
  const f=root.querySelector('#nd-f'),k=root.querySelector('#nd-k'),say=root.querySelector('#nd-say');
  let mode='map',rng=40,hdg=272,wind=20,ovl='none',msg='';
  const tas=430,ws=40;
  function draw(){const drift=Math.asin(Math.max(-1,Math.min(1,ws*Math.sin((wind)*Math.PI/180)/tas)))*180/Math.PI;  // wind slider = relative wind angle from the left/right
   const trk=hdg-drift;let s=`<rect x="0" y="0" width="360" height="290" rx="10" style="fill:#05080c"/>`;
   const center=mode==='rose',plan=mode==='plan';const cx=180,cy=center||plan?150:255,R=center||plan?110:210;
   const rot=a=>(a-hdg)*Math.PI/180;
   if(ovl==='wx'&&!plan){s+=`<ellipse cx="${cx+40}" cy="${cy-R*0.6}" rx="40" ry="22" style="fill:#2fd35b;opacity:.7"/><ellipse cx="${cx+44}" cy="${cy-R*0.6}" rx="22" ry="12" style="fill:#ffd000"/><ellipse cx="${cx+46}" cy="${cy-R*0.6}" rx="10" ry="6" style="fill:#ff3b30"/><ellipse cx="${cx+47}" cy="${cy-R*0.6}" rx="4" ry="3" style="fill:#ff4fd8"/>`}
   if(ovl==='terr'&&!plan){s+=`<path d="M${cx-90} ${cy-R*0.45}q30 -40 70 -10q20 30 -40 40z" style="fill:#2f9e4e;opacity:.8"/><path d="M${cx-70} ${cy-R*0.5}q20 -20 40 -4q8 14 -30 18z" style="fill:#e0b000"/>`}
   if(!plan){
    if(center){s+=`<circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:#fff"/>`}else{s+=`<path d="M${cx-R*0.72} ${cy-R*0.69}A${R} ${R} 0 0 1 ${cx+R*0.72} ${cy-R*0.69}" style="fill:none;stroke:#fff"/>`}
    for(let a=0;a<360;a+=10){const t=rot(a);if(!center&&Math.abs(Math.sin(t))>0.72||(!center&&Math.cos(t)<0))continue;const x1=cx+Math.sin(t)*R,y1=cy-Math.cos(t)*R,x2=cx+Math.sin(t)*(R-(a%30?6:11)),y2=cy-Math.cos(t)*(R-(a%30?6:11));
     s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:#fff"/>`;if(a%30===0)s+=`<text x="${cx+Math.sin(t)*(R-20)}" y="${cy-Math.cos(t)*(R-20)+4}" text-anchor="middle" style="font:600 10px Barlow;fill:#fff">${a/10}</text>`}
    s+=`<path d="M${cx-6} ${cy-R-10}h12l-6 10z" style="fill:#ffd000"/>`;
    const tt=rot(trk);s+=`<line x1="${cx}" y1="${cy}" x2="${cx+Math.sin(tt)*R}" y2="${cy-Math.cos(tt)*R}" style="stroke:#2fd35b;stroke-width:1.5"/><text x="${cx+Math.sin(tt)*R*0.55+6}" y="${cy-Math.cos(tt)*R*0.55}" style="font:600 10px Barlow;fill:#2fd35b">track</text>`;
    if(mode==='map'){const wp1=[cx+Math.sin(rot(280))*R*0.5,cy-Math.cos(rot(280))*R*0.5],wp2=[cx+Math.sin(rot(300))*R*0.85,cy-Math.cos(rot(300))*R*0.85];
     s+=`<path d="M${cx} ${cy}L${wp1[0]} ${wp1[1]}" style="stroke:#ff4fd8;stroke-width:2"/><path d="M${wp1[0]} ${wp1[1]}L${wp2[0]} ${wp2[1]}" style="stroke:#fff;stroke-width:1.5"/>`;
     s+=`<path d="M${wp1[0]} ${wp1[1]-6}l6 6l-6 6l-6 -6z" style="fill:none;stroke:#ff4fd8;stroke-width:2"/><text x="${wp1[0]+9}" y="${wp1[1]+4}" style="font:600 10px Barlow;fill:#ff4fd8">TBX</text><text x="${wp2[0]+8}" y="${wp2[1]+4}" style="font:600 10px Barlow;fill:#fff">YTB</text>`}
    if(center){s+=`<line x1="${cx}" y1="${cy-R+16}" x2="${cx}" y2="${cy+R-16}" style="stroke:#ff4fd8;stroke-width:3"/><line x1="${cx+14}" y1="${cy-30}" x2="${cx+14}" y2="${cy+30}" style="stroke:#ff4fd8;stroke-width:2"/>`;[-2,-1,1,2].forEach(d=>s+=`<circle cx="${cx+d*18}" cy="${cy}" r="3" style="fill:none;stroke:#fff"/>`)}
    s+=`<path d="M${cx} ${cy-8}l5 10h-10z" style="fill:#ffd000"/>`;
    if(ovl==='tcas'){s+=`<circle cx="${cx+30}" cy="${cy-R*0.35}" r="6" style="fill:#ffb000"/><text x="${cx+30}" y="${cy-R*0.35-9}" text-anchor="middle" style="font:700 10px Barlow;fill:#ffb000">+05</text>`}
   }else{
    s+=`<circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:#fff;stroke-dasharray:3 5"/><text x="${cx}" y="${cy-R-6}" text-anchor="middle" style="font:700 11px Barlow;fill:#fff">N (true)</text>`;
    const P=[[cx-80,cy+60],[cx,cy],[cx+70,cy-50]];s+=`<path d="M${P[0]}L${P[1]}L${P[2]}" style="fill:none;stroke:#fff;stroke-width:1.5"/>`;
    ['ABC','TBX','YTB'].forEach((n,i)=>s+=`<path d="M${P[i][0]} ${P[i][1]-6}l6 6l-6 6l-6 -6z" style="fill:none;stroke:${i===1?'#ff4fd8':'#fff'};stroke-width:2"/><text x="${P[i][0]+9}" y="${P[i][1]+4}" style="font:600 10px Barlow;fill:#fff">${n}</text>`);
    s+=`<path d="M${cx-90} ${cy+70}l5 10h-10z" style="fill:#ffd000"/>`;
   }
   // corners
   s+=`<text x="10" y="18" style="font:600 11px Barlow;fill:#fff">GS ${Math.round(tas-ws*Math.cos(wind*Math.PI/180))} TAS ${tas}</text><text x="10" y="34" style="font:600 11px Barlow;fill:#fff">${String(Math.round((hdg+wind+360)%360)).padStart(3,'0')}\u00b0/${ws}</text>`;
   s+=`<text x="350" y="18" text-anchor="end" style="font:600 11px Barlow;fill:#ff4fd8">TBX</text><text x="350" y="34" text-anchor="end" style="font:600 11px Barlow;fill:#fff">42 NM</text>`;
   s+=`<text x="350" y="282" text-anchor="end" style="font:700 11px Barlow;fill:#5fd4ff">${{map:'MAP / ARC',rose:'ROSE VOR',exp:'EXP VOR',plan:'PLAN'}[mode]} \u00b7 ${rng} NM</text>`;
   if(mode==='exp'){s+=`<line x1="${cx}" y1="${cy-R+16}" x2="${cx}" y2="${cy-30}" style="stroke:#ff4fd8;stroke-width:3"/><line x1="${cx+12}" y1="${cy-140}" x2="${cx+12}" y2="${cy-70}" style="stroke:#ff4fd8;stroke-width:2"/>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>Heading</small><b>${Math.round(hdg)}\u00b0</b></div><div><small>Track</small><b>${Math.round((trk+360)%360)}\u00b0</b></div><div><small>Drift</small><b>${Math.abs(drift).toFixed(0)}\u00b0 ${drift>0.5?'L':drift<-0.5?'R':''}</b></div>`;
   say.innerHTML=msg||'Switch the ND mode, add overlays and change the crosswind.'}
  const c=root.querySelector('#nd-c');
  const sM=U.seg(c,{label:'ND mode (EFIS panel)',opts:[['map','MAP/ARC'],['rose','ROSE VOR'],['exp','EXP VOR'],['plan','PLAN']],val:'map',on:v=>{mode=v}});
  const sO=U.seg(c,{label:'Overlay',opts:[['none','None'],['wx','WXR'],['terr','TERR'],['tcas','TCAS']],val:'none',on:v=>{ovl=v}});
  const sW=U.slider(c,{label:'Crosswind (\u2212 from left, + from right)',min:-60,max:60,step:1,val:20,fmt:v=>(v>0?'from right ':v<0?'from left ':'')+Math.abs(v)+'\u00b0',on:v=>{wind=v},start:()=>{msg=''}});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{gen++;tm.forEach(clearTimeout);tm=[];msg=''};
  return{
   modes(){clr();sO.set('none');sM.set('map');msg='MAP/ARC: arc ahead, aircraft at the bottom.';L(()=>{sM.set('rose');msg='ROSE VOR: full compass, aircraft in the CENTRE, course needle + deviation bar.'},1600);L(()=>{sM.set('exp');msg='EXP VOR: same needle on an arc, aircraft at the bottom.'},3200);L(()=>{sM.set('plan');msg='PLAN: true-north up, centred on a waypoint, no compass, no weather radar.'},4800)},
   data(){clr();sM.set('map');sO.set('wx');msg='Top left: GS, TAS and wind. Top right: active waypoint (magenta) and distance. Weather: green, yellow, red, magenta = increasing intensity.'},
   track(){clr();sM.set('map');sO.set('none');sW.set(-40);msg='Wind from the LEFT pushes you right: the green track line lies right of the heading. Turn left until the track lies on the course line.'},
   terr(){clr();sM.set('map');sO.set('terr');msg='TERR overlay with a suitable range: terrain coloured relative to your altitude.';L(()=>{sM.set('plan');msg='PLAN: no weather radar and no terrain picture \u2014 it is for checking the route.'},2600)}
  };
 }
});
}
