/* 022-13-07 HUD, SVS, EVS. HUD = HUD computer + projector (overhead unit) + stowable combiner glass + control panel
   (declutter, brightness). Symbols collimated at infinity and conformal (the flight path vector sits on the real
   runway). Shows PFD-type data: attitude, speed, altitude, heading, FPV, FMA, guidance, GPWS/windshear alerts.
   Declutter removes non-essential symbology (e.g. the speed and altitude tapes, leaving digital values).
   Used mostly for take-off and approach/landing: lower minima, accuracy, less head-down/head-up transition.
   SVS = synthetic 3D view from a terrain database + accurate position, on the PFD (or HUD); needs an updated database
   and accurate position. EVS = real-time image from on-board sensors (infrared) shown on the HUD or PFD; does not need
   aircraft position. Combined vision = both. */
{
const U=ATPL.U;
ATPL.add({id:'ds-hud',subj:'022',sub:'022-13-07',n:1,
 title:'HUD, synthetic vision (SVS), enhanced vision (EVS)',
 short:'Projector + combiner + computer; conformal symbols; declutter; lower minima. SVS = database; EVS = live sensors',
 weight:'~15%',
 expl:'A <b>Head-Up Display (HUD)</b> projects flight data onto a transparent glass, the <b>combiner</b>, in front of the pilot. The symbols are focused at infinity and <b>conformal</b>: the flight path marker sits exactly where the aircraft is going on the real runway, so the pilot can fly and look outside at the same time. It mainly repeats the <b>PFD</b>. <b>Synthetic Vision (SVS)</b> draws a 3D landscape from a <b>terrain database</b>; <b>Enhanced Vision (EVS)</b> shows a live picture from <b>infrared cameras</b>.',
 traps:[
  {q:'HUD components: HUD computer, projector (overhead unit), stowable combiner, and a control panel with declutter and brightness. Not an LCD in front of the eyes.',
   a:'The HUD replicates PFD information (attitude, speed, altitude, heading, FPV, FMA, guidance, GPWS and windshear alerts), not the ND or ECAM.',
   show:s=>s.parts()},
  {q:'Declutter removes non-essential symbols (for example the speed and altitude tapes, leaving the numbers) when the outside view is obscured.',
   a:'Benefits: situational awareness, accurate flying, smooth transition from instruments to visual, lower take-off and landing minima. Mostly used for take-off and approach/landing.',
   show:s=>s.decl()},
  {q:'SVS: picture computed from a terrain DATABASE and the aircraft POSITION, shown on the PFD. It needs an up-to-date database and an accurate position; nothing is sensed live.',
   a:'EVS: real-time image from external SENSORS (infrared), shown on the HUD or PFD. It does not need the aircraft position and does not detect obstacles by itself.',
   show:s=>s.svs()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="hu-f" viewBox="0 0 360 240" role="img" aria-label="Head-up display"></svg></div>
  <div class="kv" id="hu-k"></div><p class="say" id="hu-say"></p><div class="ctls" id="hu-c"></div>`;
  const f=root.querySelector('#hu-f'),k=root.querySelector('#hu-k'),say=root.querySelector('#hu-say');
  let vis='fog',view='hud',decl=false,perr=0,msg='';
  function draw(){let s='';
   const sky=vis==='clear'?'#8fc3ea':'#b9c0c7';s+=`<rect x="0" y="0" width="360" height="240" style="fill:${sky}"/><rect x="0" y="120" width="360" height="120" style="fill:${vis==='clear'?'#6f8f4e':'#a9aea7'}"/>`;
   const rw=`<path d="M170 122L190 122L240 240L120 240Z" style="fill:#444"/><line x1="180" y1="124" x2="180" y2="240" style="stroke:#fff;stroke-dasharray:8 8;stroke-width:2"/>`;
   if(vis==='clear')s+=rw;
   if(view==='evs')s+=`<g style="filter:grayscale(1)"><rect x="40" y="30" width="280" height="190" style="fill:#2a2a2a;opacity:.85"/>${rw.replace(/#444/,'#111')}<path d="M40 120q60 -30 120 -5q60 -20 160 0v10H40z" style="fill:#666"/></g><text x="46" y="44" style="font:600 10px Barlow;fill:#fff">EVS: live infrared image</text>`;
   if(view==='svs'){const dx=perr*18;s+=`<rect x="20" y="20" width="320" height="200" style="fill:#3c7fbf"/><path d="M20 120q80 -50 160 -10q80 -40 160 -5v115H20z" style="fill:#7a5a2b"/><g transform="translate(${dx},0)"><path d="M170 122L190 122L240 220L120 220Z" style="fill:#555"/></g><text x="26" y="34" style="font:600 10px Barlow;fill:#fff">SVS on the PFD: terrain DATABASE${perr?' (position error!)':''}</text>`}
   if(view==='hud'||view==='evs'){const G='#3dff6a';
    s+=`<circle cx="180" cy="${vis==='clear'?150:150}" r="6" style="fill:none;stroke:${G};stroke-width:2"/><line x1="168" y1="150" x2="174" y2="150" style="stroke:${G};stroke-width:2"/><line x1="186" y1="150" x2="192" y2="150" style="stroke:${G};stroke-width:2"/><line x1="180" y1="144" x2="180" y2="139" style="stroke:${G};stroke-width:2"/>`;
    s+=`<line x1="60" y1="120" x2="300" y2="120" style="stroke:${G};stroke-width:1.5"/>`;
    if(!decl){s+=`<rect x="40" y="70" width="34" height="110" style="fill:none;stroke:${G}"/><rect x="286" y="70" width="40" height="110" style="fill:none;stroke:${G}"/>`;for(let i=0;i<5;i++){s+=`<line x1="66" y1="${80+i*22}" x2="74" y2="${80+i*22}" style="stroke:${G}"/><line x1="286" y1="${80+i*22}" x2="294" y2="${80+i*22}" style="stroke:${G}"/>`}}
    s+=`<text x="44" y="128" style="font:700 12px Barlow;fill:${G}">140</text><text x="290" y="128" style="font:700 12px Barlow;fill:${G}">1200</text><text x="180" y="40" text-anchor="middle" style="font:700 11px Barlow;fill:${G}">SPEED \u00b7 LOC \u00b7 G/S</text><text x="180" y="230" text-anchor="middle" style="font:700 11px Barlow;fill:${G}">272</text>`;
    s+=`<rect x="10" y="10" width="340" height="222" rx="8" style="fill:none;stroke:#7f8b97;stroke-dasharray:6 6"/><text x="16" y="24" style="font:600 10px Barlow;fill:#333">combiner glass</text>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>View</small><b>${view.toUpperCase()}</b></div><div><small>Source</small><b style="font-size:15px">${view==='svs'?'database':view==='evs'?'IR sensor':'PFD data'}</b></div><div><small>Needs position</small><b>${view==='svs'?'yes':'no'}</b></div>`;
   say.innerHTML=msg||'Switch between HUD, EVS and SVS, and between fog and clear weather.'}
  const c=root.querySelector('#hu-c');
  const sV=U.seg(c,{label:'Display',opts:[['hud','HUD'],['evs','HUD + EVS'],['svs','SVS (PFD)']],val:'hud',on:v=>{view=v}});
  const sW=U.seg(c,{label:'Outside',opts:[['fog','Fog'],['clear','Runway in sight']],val:'fog',on:v=>{vis=v}});
  const sD=U.seg(c,{label:'Declutter',opts:[['off','Off'],['on','On']],val:'off',on:v=>{decl=v==='on'}});
  const sP=U.seg(c,{label:'Position accuracy (SVS)',opts:[['0','Good'],['1','Poor']],val:'0',on:v=>{perr=+v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  return{
   parts(){clr();sV.set('hud');sD.set('off');sW.set('fog');msg='PFD-type data on the combiner glass, made by the HUD computer and projected from above.';L(()=>{sW.set('clear');msg='Runway in sight: the flight path marker sits on the real runway (conformal, focused at infinity).'},2400)},
   decl(){clr();sV.set('hud');sW.set('clear');sD.set('off');L(()=>{sD.set('on');msg='Declutter: the tapes go, the essential numbers stay \u2014 more of the outside view is visible.'},1200)},
   svs(){clr();sP.set('0');sV.set('svs');msg='SVS: terrain drawn from the database using the aircraft position.';L(()=>{sP.set('1');msg='Poor position: the synthetic runway is drawn in the wrong place \u2014 SVS is only as good as database and position.'},2200);L(()=>{sV.set('evs');sW.set('fog');msg='EVS: a live infrared picture through the fog. No database, no position needed.'},4800)}
  };
 }
});
}
