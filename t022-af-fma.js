/* 022-06-04 \u00b7 Flight mode annunciator: strip at the TOP of each PFD. Columns: autothrust mode | vertical | lateral |
   approach/landing capability | AP/FD/ATHR engagement. Engaged modes in green (first line), armed modes in a different
   colour/smaller (second line, white or blue/cyan); a mode change is highlighted by a box for about 10 s. Normally no aural
   for a mode change. It shows modes of AFCS + autothrust and the landing capability; NOT configuration, TCAS or EGPWS.
   Generic display, colours as on most Airbus/Boeing types. */
{
const U=ATPL.U;
const SC={
 ils:[
  ['SPD','ALT','G/S','HDG','LOC','','AP1  FD','Heading to intercept: LOC and G/S ARMED (blue, second line); ALT and HDG engaged (green).'],
  ['SPD','ALT','G/S','LOC*','','','AP1  FD','LOC capture: lateral mode changes from armed to engaged \u2014 boxed for ~10 s, no aural.'],
  ['SPD','G/S*','','LOC','','LAND 3','AP1+2 FD','Glide slope captured; second AP engaged; landing capability shown: LAND 3 (fail-operational).'],
  ['SPD','G/S','FLARE','LOC','ROLL OUT','LAND 3','AP1+2 FD','Stable on the ILS: FLARE and ROLL OUT armed for the autoland.'],
  ['RETARD','FLARE','','ROLL OUT','','LAND 3','AP1+2 FD','Below ~50 ft RA: FLARE engaged; A/T RETARD to idle; at touchdown ROLL OUT.']],
 climb:[
  ['THR CLB','V/S','ALT','NAV','','','AP1  FD','V/S engaged, ALT armed: climbing at the selected rate to the selected altitude.'],
  ['SPD','ALT*','','NAV','','','AP1  FD','Altitude capture (ALT*): boxed while the mode change is new.'],
  ['SPD','ALT','','NAV','','','AP1  FD','Altitude hold: elevator holds altitude, autothrust holds speed.']],
 ga:[
  ['SPD','G/S','','LOC','','LAND 2','AP1  FD','Fail-passive approach (LAND 2 / single AP).'],
  ['TOGA','GA','','GA TRK','NAV','','AP1  FD','TOGA pressed: thrust to go-around, pitch up then speed held, lateral NAV armed for the missed approach.'],
  ['','','','','','','',' AP disconnected: <b>AP OFF</b> is a warning (red, aural) \u2014 unlike a normal mode change.']]
};
ATPL.add({id:'af-fma',subj:'022',sub:'022-06-04',n:5,
 title:'Flight mode annunciator (FMA)',
 short:'Top of the PFD: autothrust, vertical, lateral, landing capability, AP/FD status; green = engaged, blue/white second line = armed, box = just changed',
 weight:'~13%',
 expl:'The <b>FMA</b> is the strip at the <b>top of each PFD</b>. It is the only reliable place to see what the automation is really doing. From left to right: <b>autothrust</b> mode, <b>vertical</b> mode, <b>lateral</b> mode, <b>landing capability</b> (for an autoland) and which <b>AP/FD/A-THR</b> are engaged. The first line in <b>green</b> is what is <b>engaged</b>; the second line in a different colour is what is <b>armed</b>. When a mode changes, the new one is shown with a <b>box</b> (or a change of colour/size) for a few seconds \u2014 normally <b>without any sound</b>.',
 traps:[
  {q:'The FMA shows the engaged and armed modes of the AP/FD and the autothrust, plus the autoland capability. It does NOT show flaps/slats, gear, TCAS or EGPWS modes.',
   a:'Autothrust modes are shown on the FMA of the PFDs; landing capability (e.g. LAND 3 / LAND 2 / CAT 3 DUAL) is checked on the FMA.',
   show:s=>s.go('ils',2)},
  {q:'Armed vs engaged: different colour and/or size/line (and a box) \u2014 a change from armed to engaged must be indicated, but normally with no aural (no gong, no horn).',
   a:'A mode becomes engaged by itself when its criteria are met (e.g. LOC captured). Some critical changes (reversions) add an aural or extra visual cue.',
   show:s=>s.go('ils',1)},
  {q:'If you are not sure what the automation is doing, read the FMA and follow SOPs: PF and PM call out FMA changes.',
   a:'PF flies or monitors the AP; PM monitors, makes selections on request, cross-checks and handles the radios.',
   show:s=>s.go('climb',0)},
  {q:'A/P disengaged with FD still on: the FD modes stay on the FMA and the FD keeps giving guidance; only the AP status changes.',
   a:'AP disconnection itself is a warning (aural + visual), unlike a mode change.',
   show:s=>s.go('ga',2)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fm-f" viewBox="0 0 360 200" role="img" aria-label="Flight mode annunciator"></svg></div>
  <p class="say" id="fm-say"></p><div class="ctls" id="fm-c"></div>`;
  const f=root.querySelector('#fm-f'),say=root.querySelector('#fm-say');
  let sc='ils',i=0,boxT=0,prev=null,ph=0;
  function draw(dt){ph+=dt;boxT=Math.max(0,boxT-dt);
   const r=SC[sc][i];let s='';
   s+=`<rect x="2" y="2" width="356" height="196" rx="10" style="fill:#0a0e13"/>`;
   const cols=[[4,70,'A/THR'],[76,70,'VERT'],[148,70,'LAT'],[220,66,'APPR'],[288,68,'AP/FD']];
   const lines=[[r[0],''],[r[1],r[2]],[r[3],r[4]],[r[5],''],[r[6],'']];
   cols.forEach(([x,w,h],j)=>{
    if(j)s+=`<line x1="${x-1}" y1="8" x2="${x-1}" y2="70" style="stroke:#3a434e"/>`;
    const [e,a]=lines[j];
    const changed=prev&&prev[j][0]!==e&&e;
    if(changed&&boxT>0)s+=`<rect x="${x+3}" y="10" width="${w-6}" height="22" style="fill:none;stroke:#fff;stroke-width:1.5"/>`;
    const fs=j===4?12:15;const col=j===3?(e==='LAND 2'?'#f2b630':'#43d27a'):j===4?'#fff':'#43d27a';
    s+=`<text x="${x+w/2}" y="27" text-anchor="middle" style="font:700 ${fs}px 'Barlow Condensed';fill:${col}">${e}</text>`;
    s+=`<text x="${x+w/2}" y="50" text-anchor="middle" style="font:600 13px 'Barlow Condensed';fill:#3fc4ff">${a}</text>`;
    s+=`<text x="${x+w/2}" y="66" text-anchor="middle" style="font:500 10px Barlow;fill:#6d7884">${h}</text>`});
   // mini PFD below
   s+=`<rect x="110" y="80" width="140" height="110" rx="6" style="fill:#2f86c9"/><rect x="110" y="135" width="140" height="55" style="fill:#8a5a2b"/><line x1="110" y1="135" x2="250" y2="135" style="stroke:#fff"/><path d="M150 135h18l6 6M210 135h-18l-6 6" style="fill:none;stroke:#ffd21f;stroke-width:4"/>`;
   s+=`<path d="M110 80V72H250V80" style="fill:none;stroke:#e8ecf1;stroke-dasharray:3 3"/><text x="180" y="98" text-anchor="middle" style="font:600 11px Barlow;fill:#fff">PFD \u2014 FMA on top</text>`;
   s+=`<text x="10" y="100" style="font:600 12px Barlow;fill:#43d27a">green = engaged</text><text x="10" y="118" style="font:600 12px Barlow;fill:#3fc4ff">blue = armed</text><text x="10" y="136" style="font:600 12px Barlow;fill:#fff">\u25ad = just changed</text>`;
   if(sc==='ga'&&i===2){const on=Math.sin(ph*10)>0;s+=`<rect x="262" y="100" width="90" height="30" rx="4" style="fill:${on?'#d1242f':'#5a1014'}"/><text x="307" y="120" text-anchor="middle" style="font:700 14px 'Barlow Condensed';fill:#fff">AP OFF \u266a</text>`}
   f.innerHTML=s;say.innerHTML=`Step ${i+1}/${SC[sc].length}: ${r[7]}`}
  const c=root.querySelector('#fm-c');
  const sS=U.seg(c,{label:'Scenario',opts:[['ils','ILS autoland'],['climb','Climb V/S'],['ga','Go-around']],val:'ils',on:v=>{sc=v;i=0;prev=null}});
  const nx=document.createElement('button');nx.className='btn';nx.type='button';nx.textContent='Next event \u203a';c.appendChild(nx);
  const mk=x=>[[x[0]],[x[1]],[x[3]],[x[5]],[x[6]]];
  nx.addEventListener('click',()=>{prev=mk(SC[sc][i]);i=(i+1)%SC[sc].length;boxT=i?10:0;if(!i)prev=null});
  U.loop(draw);
  return{go(s,n){sS.set(s,false);sc=s;i=n;prev=n?mk(SC[s][n-1]):null;boxT=n?10:0}};
 }
});
}
