/* 022-06-03 \u00b7 Flight director: the FD computer compares the present attitude with the attitude it computes to join and
   follow the selected path, and shows the difference as command bars on the ADI/PFD (vertical bar = roll command,
   horizontal bar = pitch command). The bars show the correction (direction and size) to apply to bank/pitch, NOT the
   aircraft position: they can be centred while the aircraft is still off the localiser/glide slope, if the pilot is
   already flying the right attitude. Same modes and same panel (MCP/FCU) as the autopilot; can be used with the AP off.
   Indicative intercept law. */
{
const U=ATPL.U;
ATPL.add({id:'af-fd',subj:'022',sub:'022-06-03',n:4,
 title:'Flight director command bars',
 short:'The bars say how to change bank and pitch, not where the localiser is: centred bars can mean you are still off course but correcting',
 weight:'~22%',
 expl:'The <b>flight director (FD)</b> is a computer plus two <b>command bars</b> on the attitude indicator (ADI/PFD). The computer works out the <b>best attitude</b> to join and follow the path you selected (heading, LOC, glide slope, altitude\u2026), compares it with your <b>present attitude</b>, and moves the bars by the difference. The <b>vertical bar</b> tells you how much to <b>bank</b> and which way, the <b>horizontal bar</b> how much to <b>pitch</b>. Fly the aircraft symbol onto the bars: when they are <b>centred</b>, your attitude is the one the computer wants \u2014 even if you are still left of the localiser. The FD uses the <b>same modes and the same panel</b> as the autopilot and also works with the autopilot off.',
 traps:[
  {q:'Aircraft left of the localiser, FD in LOC mode: the vertical bar is CENTRED if the pilot is already flying the correct bank to return to the beam.',
   a:'<span class="no">Trap:</span> \u201cit always shows a deviation to the right, regardless of attitude\u201d. The bars are commands, not position. Raw data (LOC needle) shows the position.',
   show:s=>s.centred()},
  {q:'Roll right to follow the bar: as the bank builds up, the bar moves back to the centre; approaching the course it commands a roll back towards wings level. The FD gives the optimum instantaneous bank angle (no fixed 45\u00b0 or 35\u00b0 intercept).',
   a:'The command adjusts continuously as the deviation reduces.',
   show:s=>s.follow()},
  {q:'Below the glide slope in G/S mode: the horizontal bar is UP if the attitude needs to increase \u2014 but it may be centred if the pilot is already correcting.',
   a:'The pitch bar gives the correction to the pitch angle, not the position relative to the slope.',
   show:s=>s.gs()},
  {q:'Bars crossed in the centre of the aircraft symbol = the aircraft is at the optimum attitude computed for the selected path (not zero pitch and zero bank).',
   a:'Select new heading 180\u00b0 from 160\u00b0: the bar is centred only when your bank equals the bank the FD computer wants.',
   show:s=>s.cross()},
  {q:'FD and raw data disagree on final (bars say left, LOC needle says right): the FD is faulty or in the wrong mode \u2014 follow the raw data, switch the FD off or reselect it.',
   a:'Check the FMA for the engaged FD modes. FD and AP share the same modes and the same panel (MCP/FCU); with the AP disconnected the FD stays ON with the same modes.',
   show:s=>s.fault()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fd-f" viewBox="0 0 360 230" role="img" aria-label="ADI with flight director and raw data"></svg></div>
  <div class="kv" id="fd-k"></div><p class="say" id="fd-say"></p><div class="ctls" id="fd-c"></div>`;
  const f=root.querySelector('#fd-f'),k=root.querySelector('#fd-k'),say=root.querySelector('#fd-say');
  let bank=0,pitch=0,hdg=0,y=-2.0,v=0,auto=false,fault=false,msg='',vert=false,cmdB=0,cmdP=0;
  // y = LOC deviation in dots (negative = aircraft LEFT of the beam); hdg = heading relative to the course (deg, + = right)
  function step(dt){
   const want=Math.max(-30,Math.min(30,-y*15));                      // desired intercept angle to the course
   cmdB=Math.max(-25,Math.min(25,(want-hdg)*1.2));                   // optimum bank
   if(fault)cmdB=-20;
   cmdP=vert?Math.max(-2,Math.min(6,2.5+v*3)):pitch;                 // v<0 below slope -> nose... v = dots above(+)/below(-)
   if(vert)cmdP=Math.max(-3,Math.min(5,-2.5-v*2.5));
   if(auto){bank+=(cmdB-bank)*Math.min(1,dt*6);if(vert)pitch+=(cmdP-pitch)*Math.min(1,dt*2);sB.set(Math.round(bank),false);sP.set(Math.round(pitch*2)/2,false)}
   hdg+=bank*0.35*dt; y+=Math.sin(hdg*Math.PI/180)*dt*0.8;
   if(vert){v+=(pitch-(-2.5))*0.08*dt}
   y=Math.max(-2.5,Math.min(2.5,y));v=Math.max(-2.5,Math.min(2.5,v));
  }
  function draw(dt){step(dt);
   let s='';const cx=120,cy=118,R=96;
   s+=`<defs><clipPath id="fd-cl"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs>`;
   s+=`<g clip-path="url(#fd-cl)"><g transform="rotate(${-bank} ${cx} ${cy}) translate(0 ${pitch*4})"><rect x="${cx-200}" y="${cy-300}" width="400" height="300" style="fill:#2f86c9"/><rect x="${cx-200}" y="${cy}" width="400" height="300" style="fill:#8a5a2b"/><line x1="${cx-200}" y1="${cy}" x2="${cx+200}" y2="${cy}" style="stroke:#fff;stroke-width:2"/>`;
   for(let p=-10;p<=10;p+=5)if(p)s+=`<line x1="${cx-18}" y1="${cy-p*4}" x2="${cx+18}" y2="${cy-p*4}" style="stroke:#fff;stroke-width:1.5"/>`;
   s+=`</g></g><circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
   // FD bars (magenta)
   const bx=Math.max(-60,Math.min(60,(cmdB-bank)*2.4)),by=Math.max(-60,Math.min(60,-(cmdP-pitch)*8));
   s+=`<line x1="${cx+bx}" y1="${cy-62}" x2="${cx+bx}" y2="${cy+62}" style="stroke:#e040c8;stroke-width:4"/><line x1="${cx-62}" y1="${cy+by}" x2="${cx+62}" y2="${cy+by}" style="stroke:#e040c8;stroke-width:4"/>`;
   // aircraft symbol
   s+=`<path d="M${cx-56} ${cy}h28l8 8M${cx+56} ${cy}h-28l-8 8" style="fill:none;stroke:#ffd21f;stroke-width:5"/><rect x="${cx-4}" y="${cy-4}" width="8" height="8" style="fill:#ffd21f"/>`;
   // LOC raw data
   s+=`<rect x="${cx-90}" y="${cy+R+4}" width="180" height="14" rx="7" style="fill:#0a0e13"/>`;
   for(let d=-2;d<=2;d++)if(d)s+=`<circle cx="${cx+d*30}" cy="${cy+R+11}" r="3" style="fill:none;stroke:#fff"/>`;
   s+=`<path d="M${cx-y*30} ${cy+R+5}l-6 6l6 6l6-6z" style="fill:#e040c8"/>`;
   if(vert){s+=`<rect x="${cx+R+4}" y="${cy-90}" width="14" height="180" rx="7" style="fill:#0a0e13"/>`;for(let d=-2;d<=2;d++)if(d)s+=`<circle cx="${cx+R+11}" cy="${cy+d*30}" r="3" style="fill:none;stroke:#fff"/>`;
    s+=`<path d="M${cx+R+5} ${cy+v*30}l6-6l6 6l-6 6z" style="fill:#e040c8"/>`}
   // top view
   const tx=270,ty=30;
   s+=`<text class="lbl2" x="232" y="14">top view (LOC beam)</text><rect x="232" y="20" width="122" height="170" rx="8" style="fill:var(--bg);stroke:var(--line)"/><line x1="${tx+23}" y1="24" x2="${tx+23}" y2="186" style="stroke:#e040c8;stroke-width:2;stroke-dasharray:6 4"/>`;
   const px=tx+23+y*20;
   s+=`<g transform="translate(${px.toFixed(1)} 150) rotate(${hdg.toFixed(1)})"><path d="M0 -14L4 -2L14 4V7L3 4L2 10L6 14H-6L-2 10L-3 4L-14 7V4L-4 -2Z" style="fill:var(--ink)"/></g>`;
   s+=`<text class="lbl2" x="236" y="206">${y<-0.1?'aircraft LEFT of LOC':y>0.1?'aircraft RIGHT of LOC':'on the localiser'}</text>`;
   s+=`<text class="lbl" x="236" y="224" style="fill:#e040c8">FD bars \u00b7 raw data</text>`;
   f.innerHTML=s;
   const dB=cmdB-bank;
   k.innerHTML=`<div><small>Your bank</small><b>${Math.round(bank)}<i>\u00b0</i></b></div><div><small>FD wants</small><b>${Math.round(cmdB)}<i>\u00b0</i></b></div><div><small>Roll bar</small><b>${Math.abs(dB)<3?'centred':dB>0?'right':'left'}</b></div>`;
   say.innerHTML=msg||(Math.abs(dB)<3&&Math.abs(y)>0.3?'Bar <b>centred</b> but still off the localiser: you are flying the bank the FD wants.':'Vertical bar right = bank more to the right; left = bank to the left.')}
  const c=root.querySelector('#fd-c');
  const sB=U.slider(c,{label:'Bank (you fly)',min:-30,max:30,val:0,fmt:v=>(v>0?'R ':v<0?'L ':'')+Math.abs(v)+'\u00b0',on:v=>{bank=v;auto=false}});
  const sP=U.slider(c,{label:'Pitch (you fly)',min:-6,max:8,step:0.5,val:0,fmt:v=>v+'\u00b0',on:v=>{pitch=v;auto=false}});
  const sF=U.seg(c,{label:'Pilot',opts:[['0','You fly'],['1','Follow the bars']],val:'0',on:v=>{auto=v==='1'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';fault=false;vert=false};
  const base=()=>{clr();bank=0;pitch=0;hdg=0;y=-2;v=0;auto=false;sB.set(0,false);sP.set(0,false);sF.set('0',false)};
  return{
   centred(){base();msg='Left of the LOC, wings level: the bar is to the RIGHT.';L(()=>{auto=true;sF.set('1',false);msg='Rolling right to the commanded bank\u2026'},1800);L(()=>{msg='Bank = command: bar <b>centred</b>, yet the LOC needle still shows the aircraft LEFT of the beam.'},3000)},
   follow(){base();auto=true;sF.set('1',false);msg='Following the bars: the bank comes back towards wings level as the course is approached.'},
   gs(){base();vert=true;y=0;v=-1.5;msg='Below the glide slope, pitch -2.5\u00b0 not enough: horizontal bar UP.';L(()=>{auto=true;sF.set('1',false);msg='Pitch to the bar: once the pitch is right the bar centres while the needle still shows \u201cbelow\u201d.'},2500)},
   cross(){base();y=0;hdg=-20;msg='Heading 160\u00b0, new heading 180\u00b0 selected: bar right.';L(()=>{auto=true;sF.set('1',false);msg='Bank equals the FD bank: bars crossed in the centre = optimum attitude, not zero pitch/bank.'},2000)},
   fault(){base();y=-1;fault=true;msg='Aircraft left of the LOC, but the bar commands a sharp LEFT turn: FD and raw data disagree \u2014 follow raw data, FD off.'}
  };
 }
});
}
