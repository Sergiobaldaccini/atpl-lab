/* 022-01-05 \u00b7 Tachometers: mechanical/magnetic (rotating magnet + aluminium drag cup + hairspring), 3-phase electrical
   (AC tacho-generator, frequency ~ speed, synchronous motor drives a drag-cup indicator), electronic (phonic wheel +
   magnetic probe, pulse frequency ~ speed, needs power). % RPM, N1 limit may exceed 100%. */
{
const U=ATPL.U;
const TY={mech:'Mechanical (magnetic drag cup)',elec:'Electrical 3-phase',elnc:'Electronic (phonic wheel)'};
ATPL.add({id:'i-tacho',subj:'022',sub:'022-01-05',n:5,
 title:'Tachometers: drag cup, 3-phase, phonic wheel',
 short:'Types: mechanical, electrical, electronic; 3-phase: generator FREQUENCY drives a synchronous motor + drag cup; electronic: notched wheel pulses, needs power; turbines show % RPM',
 weight:'~8%',
 expl:'A tachometer measures <b>angular speed</b>. In the <b>magnetic (drag-cup)</b> type a permanent magnet spun by the engine turns inside a non-magnetic aluminium <b>cup</b>: eddy currents drag the cup round against a <b>hairspring</b>, so the pointer moves in proportion to speed. In the <b>3-phase electrical</b> type a small AC generator on the engine sends a <b>frequency</b> proportional to speed; in the cockpit a <b>synchronous motor</b> follows that frequency and spins a drag-cup indicator, so cable length does not matter. The <b>electronic</b> type has a <b>notched (phonic) wheel</b> passing a probe (magnet + coil): each tooth makes a pulse, the pulse <b>frequency</b> is the speed; it needs <b>power</b> to amplify and display. Turbines show speed as a <b>% of a reference RPM</b>.',
 traps:[
  {q:'Types of tachometer: mechanical, electrical, electronic. A magnetic (mechanical) tachometer has a permanent magnet turning inside a non-magnetic drag cup.',
   a:'<span class="no">Trap:</span> \u201chydraulic\u201d, \u201ccentripetal\u201d, \u201chelical\u201d, \u201cdensity\u201d tachometers.',
   show:s=>s.sel('mech')},
  {q:'Three-phase electrical tachometer: a 3-phase AC generator whose FREQUENCY is proportional to drive speed feeds a synchronous motor that turns a drag-cup (magnetic) indicator.',
   a:'<span class="no">Trap:</span> \u201cDC generator\u201d, \u201cvoltage proportional to speed\u201d, \u201cgalvanometer\u201d, \u201casynchronous motor\u201d, \u201cdirectly a drag cup\u201d.',
   show:s=>s.sel('elec')},
  {q:'Electronic tachometer: a notched (phonic) wheel rotating in front of a probe with a permanent magnet and coil; it measures the FREQUENCY of the pulses. It needs electrical power to amplify the signal: that is its disadvantage.',
   a:'<span class="no">Trap:</span> \u201cpower to bring the rotor up to speed\u201d, \u201cspurious signals at the commutator\u201d, \u201cline resistance influence\u201d.',
   show:s=>s.sel('elnc')},
  {q:'Turbine engine speed is shown as a % of a design/reference RPM. N1 = low-pressure spool (fan, LP compressor, LP turbine). The maximum permitted N1 may be greater than 100%.',
   a:'100% is just a reference speed, not a hard limit. Push the engine to 104%.',
   show:s=>s.over()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tc-f" viewBox="0 0 360 200" role="img" aria-label="Tachometer mechanism"></svg></div>
  <div class="kv" id="tc-k"></div><p class="say" id="tc-say"></p><div class="ctls" id="tc-c"></div>`;
  const f=root.querySelector('#tc-f'),k=root.querySelector('#tc-k'),say=root.querySelector('#tc-say');
  let typ='mech',rpm=60,pw=true,ang=0,ph=0;const REF=10000,TEETH=40;
  function dial(cx,cy,v,col){const a=(-130+v/110*260)*Math.PI/180;
   return`<circle cx="${cx}" cy="${cy}" r="42" style="fill:var(--panel)"/><path d="M${cx} ${cy} L${cx+34*Math.sin(a)} ${cy-34*Math.cos(a)}" style="stroke:#fff;stroke-width:3"/><text x="${cx}" y="${cy+26}" text-anchor="middle" style="font:700 15px 'Barlow Condensed';fill:${col||'#43d27a'}">${v.toFixed(1)}%</text>`}
  function draw(dt){const rps=rpm/100*REF/60;ang+=dt*Math.min(rps,8)*360*.15;ph+=dt;let s='',v=rpm;
   const eng=(x,y)=>`<circle cx="${x}" cy="${y}" r="30" style="fill:var(--card);stroke:var(--ink)"/><path d="M${x} ${y} L${x+26*Math.cos(ang*Math.PI/180)} ${y+26*Math.sin(ang*Math.PI/180)}" style="stroke:var(--hot);stroke-width:4"/><text class="lbl2" x="${x}" y="${y+46}" text-anchor="middle">engine shaft</text>`;
   if(typ==='mech'){s+=eng(60,100)+`<path d="M90 100 H200" style="stroke:var(--mute);stroke-width:3;stroke-dasharray:6 4"/><text class="lbl2" x="145" y="92" text-anchor="middle">flexible drive</text>`;
    s+=`<circle cx="245" cy="100" r="38" style="fill:none;stroke:var(--pt);stroke-width:5"/><text class="lbl2" x="245" y="160" text-anchor="middle">aluminium drag cup + hairspring</text>`;
    const a=ang*Math.PI/180;s+=`<path d="M${245-22*Math.cos(a)} ${100-22*Math.sin(a)} L${245+22*Math.cos(a)} ${100+22*Math.sin(a)}" style="stroke:var(--bad);stroke-width:9"/><text class="lbl2" x="245" y="56" text-anchor="middle">rotating magnet</text>`;
    const cupA=(-130+v/110*260);s+=`<path d="M245 100 L${245+48*Math.sin(cupA*Math.PI/180)} ${100-48*Math.cos(cupA*Math.PI/180)}" style="stroke:var(--ink);stroke-width:2.5"/>`}
   else if(typ==='elec'){s+=eng(50,100)+`<rect x="88" y="78" width="54" height="44" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="115" y="104" text-anchor="middle">3~ gen</text>`;
    for(let i=0;i<3;i++){let z='';for(let x=0;x<=80;x+=2){const y=88+i*12+4*Math.sin((x/80*rps*.06+ph*rps*.02)*6.28+i*2.09);z+=(x?'L':'M')+(146+x)+' '+y.toFixed(1)}s+=`<path d="${z}" style="fill:none;stroke:${['var(--hot)','var(--cold)','var(--pt)'][i]};stroke-width:1.6"/>`}
    s+=`<text class="lbl2" x="186" y="140" text-anchor="middle">frequency ${(rps*2).toFixed(0)} Hz</text>`;
    s+=`<rect x="228" y="64" width="44" height="72" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="250" y="94" text-anchor="middle">sync</text><text class="lbl2" x="250" y="106" text-anchor="middle">motor</text><text class="lbl2" x="250" y="118" text-anchor="middle">+ cup</text>`;
    s+=dial(318,100,v)}
   else{const cx=70,cy=100;for(let i=0;i<TEETH/2;i++){const a=(ang*.5+i*360/(TEETH/2))*Math.PI/180;s+=`<rect x="${cx+40*Math.cos(a)-4}" y="${cy+40*Math.sin(a)-4}" width="8" height="8" style="fill:var(--ink)" transform="rotate(${ang*.5+i*18} ${cx+40*Math.cos(a)} ${cy+40*Math.sin(a)})"/>`}
    s+=`<circle cx="${cx}" cy="${cy}" r="36" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="${cx}" y="${cy+4}" text-anchor="middle">phonic wheel</text>`;
    s+=`<rect x="114" y="90" width="40" height="20" rx="4" style="fill:var(--bad)"/><text class="lbl2" x="140" y="76" text-anchor="middle">magnet + coil</text>`;
    let z='';const n=Math.max(1,Math.round(rpm/10));for(let x=0;x<=90;x+=1){const p=(x/90*n+ph*2)%1;z+=(x?'L':'M')+(160+x)+' '+(p<.2?82:112)}
    s+=`<path d="${z}" style="fill:none;stroke:var(--pt);stroke-width:1.6"/><text class="lbl2" x="205" y="140" text-anchor="middle">pulses (frequency \u221d speed)</text>`;
    s+=`<text class="lbl2" x="205" y="160" text-anchor="middle" style="fill:${pw?'var(--good)':'var(--bad)'}">${pw?'28 V: amplifier ON':'NO POWER'}</text>`;
    s+=pw?dial(310,100,v):`<circle cx="310" cy="100" r="42" style="fill:var(--panel)"/><text x="310" y="106" text-anchor="middle" style="font:700 15px 'Barlow Condensed';fill:#ff6a5f">--</text>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>Shaft speed</small><b>${U.fmtN(rpm/100*REF)}<i>rpm</i></b></div><div><small>Shown as</small><b>${rpm.toFixed(1)}<i>%</i></b></div><div><small>Signal</small><b>${typ==='mech'?'magnet':typ==='elec'?(rps*2).toFixed(0)+'<i>Hz</i>':(rps*TEETH).toFixed(0)+'<i>Hz</i>'}</b></div>`;
   say.innerHTML=typ==='mech'?'The spinning magnet induces eddy currents in the cup, which is dragged round against the hairspring: deflection \u221d speed.':
    typ==='elec'?'The generator\u2019s <b>frequency</b> (not its voltage) carries the speed. The synchronous motor follows it exactly, then drives a drag-cup dial.':
    (pw?'Each tooth passing the probe changes the magnetic flux and makes a pulse: the <b>frequency</b> of pulses is the speed.':'<span class="no">No power</span>: the probe still makes pulses but nothing amplifies and displays them.')+(rpm>100?' Above 100%: allowed up to the published red line.':'')}
  const c=root.querySelector('#tc-c');
  const sT=U.seg(c,{label:'Tachometer type',opts:Object.entries(TY),val:typ,on:v=>{typ=v}});
  const sR=U.slider(c,{label:'Engine speed (N1)',min:0,max:106,step:.5,val:rpm,fmt:v=>v.toFixed(1)+' %',on:v=>{rpm=v}});
  const sP=U.seg(c,{label:'Electrical power (electronic type)',opts:[['1','On'],['0','Off']],val:'1',on:v=>{pw=v==='1'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   sel(t){clr();sP.set('1');sT.set(t);sR.set(20);L(()=>sR.to(90,2200),500);if(t==='elnc')L(()=>sP.set('0'),3500)},
   over(){clr();sT.set('elnc');sP.set('1');sR.set(90);L(()=>sR.to(104,1800),500)}
  };
 }
});
}
