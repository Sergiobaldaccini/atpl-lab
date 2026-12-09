/* 021-07-01 \u00b7 Electrical ice protection: windscreen heating (AC heater film, temperature controller cycling on/off
   within a band, overheat protection), pitot/static/TAT/AoA probe heat, propeller heater mats cycled through slip rings. */
{
const U=ATPL.U;
ATPL.add({id:'i-electric',subj:'021',sub:'021-07-01',n:3,
 title:'Electrical ice protection: windscreens, probes, propellers',
 short:'Heated windscreens cycled by a controller, pitot/static/TAT probe heat, propeller heater mats cycled via slip rings',
 weight:'~25%',
 expl:'Small parts that must never ice up are heated <b>electrically</b>. A <b>windscreen</b> has a thin transparent conductive film between its glass layers; a controller reads a sensor in the glass and <b>switches the heat on and off</b> to keep it in a set temperature band (warm glass is also more flexible, so it resists bird strikes better). <b>Pitot tubes, static ports, temperature probes and angle-of-attack vanes</b> have heater elements inside: these are <b>anti-icing</b> (kept warm all the time). On most turboprops the <b>propeller blades</b> carry electric heater mats, fed through <b>slip rings and brushes</b>, and switched on in a cycle from blade group to blade group: this is <b>de-icing</b>.',
 traps:[
  {q:'Windscreen heating cycles on and off automatically to keep the windscreen within a specified temperature range.',
   a:'<span class="no">Trap:</span> \u201cwarm cabin air blown on the inside\u201d, \u201cpilot watches the temperature and controls it\u201d, \u201cpowered from the emergency DC bus\u201d. It is a heavy electrical load supplied by AC.',
   show:s=>s.view('ws')},
  {q:'Flight-deck windows of transport aircraft are protected against icing by electrical heating (not fluid, not rain repellent).',
   a:'Rain repellent and wipers are for rain, not ice.',
   show:s=>s.view('ws')},
  {q:'Electrical heating on large aeroplanes is used as ANTI-icing for pitot tubes, static ports, TAT probes, AoA vanes and windshields.',
   a:'<span class="no">Trap:</span> \u201cde-icing\u201d for these, or electric heating for slats/elevator leading edges on large jets (those use bleed air or nothing).',
   show:s=>s.view('pr')},
  {q:'Pitot tubes always have a heater; static ports may also be heated. The crew switches probe heat on (on many modern jets it comes on automatically when the engines run).',
   a:'<span class="no">Trap:</span> \u201cstatic ports are never heated\u201d or \u201calways activated automatically by an ice detector\u201d.',
   show:s=>s.view('pr')},
  {q:'Turboprop propeller ice protection is usually electrical: heater mats on the blades, energised cyclically (de-icing), fed through slip rings.',
   a:'Not hot air: there is no practical way to duct bleed air into a spinning blade.',
   show:s=>s.view('pp')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ie-f" viewBox="0 0 360 200" role="img" aria-label="Electrical ice protection"></svg></div>
  <div class="kv" id="ie-k"></div><p class="say" id="ie-say"></p><div class="ctls" id="ie-c"></div>`;
  const f=root.querySelector('#ie-f'),k=root.querySelector('#ie-k'),say=root.querySelector('#ie-say');
  let view='ws',on=true,oat=-20,T=10,heat=false,hist=[],ph=0,pitot=true,stat=true,pt=0,ang=0;
  const LO=35,HI=43;
  function step(dt){
   if(view==='ws'){if(on){if(T<LO)heat=true;if(T>HI)heat=false}else heat=false;
    T+=((heat?30:0)-(T-oat)*.25)*dt;hist.push(T);if(hist.length>240)hist.shift()}
   pt+=dt;ang+=dt*600}
  function draw(){
   let s='';
   if(view==='ws'){
    const x0=30,x1=340,y=t=>170-(t+30)*1.7;
    s+=`<line x1="${x0}" x2="${x1}" y1="${y(LO)}" y2="${y(LO)}" style="stroke:var(--good);stroke-dasharray:4 3"/><line x1="${x0}" x2="${x1}" y1="${y(HI)}" y2="${y(HI)}" style="stroke:var(--good);stroke-dasharray:4 3"/><text class="lbl2" x="${x0}" y="${y(HI)-4}" style="fill:var(--good)">controller band (indicative)</text>`;
    s+=`<line x1="${x0}" x2="${x1}" y1="${y(0)}" y2="${y(0)}" style="stroke:var(--cold);stroke-dasharray:2 3"/><text class="lbl2" x="${x1}" y="${y(0)-4}" text-anchor="end" style="fill:var(--cold)">0 \u00b0C</text>`;
    let d='';hist.forEach((t,i)=>{d+=(i?'L':'M')+(x0+(x1-x0)*i/240).toFixed(1)+' '+y(t).toFixed(1)});
    s+=`<path d="${d}" style="fill:none;stroke:var(--hot);stroke-width:2.5"/>`;
    s+=`<rect x="250" y="176" width="96" height="20" rx="5" style="fill:${heat?'var(--hot)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="298" y="190" text-anchor="middle" style="fill:${heat?'#fff':'var(--mute)'}">AC heater ${heat?'ON':'OFF'}</text><text class="lbl2" x="${x0}" y="192">windscreen temperature over time</text>`;
   }else if(view==='pr'){
    const P=[[60,'pitot',pitot],[150,'static port',stat],[240,'TAT probe',pitot],[320,'AoA vane',pitot]];
    P.forEach(([x,n,h])=>{s+=`<rect x="${x-26}" y="70" width="52" height="40" rx="8" style="fill:${h?'var(--hot)':'var(--card)'};fill-opacity:${h?.25+.15*Math.sin(pt*4):1};stroke:var(--ink)"/><text class="lbl2" x="${x}" y="94" text-anchor="middle">${n}</text>`;
     if(!h&&oat<0)s+=`<rect x="${x-26}" y="62" width="52" height="10" rx="4" style="fill:#bfe6ff;stroke:var(--cold)"/><text class="lbl2" x="${x}" y="130" text-anchor="middle" style="fill:var(--bad)">ices up</text>`});
    s+=`<text class="lbl2" x="180" y="40" text-anchor="middle">electric heater elements inside: anti-icing (always warm)</text>`;
   }else{
    // propeller seen from front: 4 blades, heater mats cycle pairs
    const cx=180,cy=100,grp=Math.floor(pt/2)%2;
    for(let b=0;b<4;b++){const a=ang+b*90,heated=on&&(b%2===grp);s+=`<g transform="rotate(${a%360} ${cx} ${cy})"><path d="M${cx-7} ${cy-14} L${cx-9} ${cy-80} Q${cx} ${cy-88} ${cx+9} ${cy-80} L${cx+7} ${cy-14}Z" style="fill:var(--card);stroke:var(--ink)"/><rect x="${cx-7}" y="${cy-46}" width="14" height="30" style="fill:${heated?'var(--hot)':'var(--line)'}"/></g>`}
    s+=`<circle cx="${cx}" cy="${cy}" r="16" style="fill:var(--ink)"/><circle cx="${cx}" cy="${cy}" r="9" style="fill:none;stroke:var(--hot);stroke-width:2"/><text class="lbl2" x="10" y="20">centre: slip ring + brushes</text><text class="lbl2" x="10" y="190">heater mats energised blade pair by pair (cyclic de-icing)</text>`;
   }
   f.innerHTML=s;
   k.innerHTML=view==='ws'?`<div><small>Windscreen</small><b>${Math.round(T)}<i>\u00b0C</i></b></div><div><small>Heater</small><b>${heat?'ON':'OFF'}</b></div><div><small>Outside air</small><b>${oat}<i>\u00b0C</i></b></div>`
    :view==='pr'?`<div><small>Pitot/TAT/AoA heat</small><b>${pitot?'ON':'OFF'}</b></div><div><small>Static heat</small><b>${stat?'ON':'OFF'}</b></div><div><small>Type</small><b>anti-ice</b></div>`
    :`<div><small>Prop heat</small><b>${on?'CYCLING':'OFF'}</b></div><div><small>Power</small><b>electric</b></div><div><small>Type</small><b>de-ice</b></div>`;
   say.innerHTML=view==='ws'?(on?'The controller switches the heater <b>ON</b> below the band and <b>OFF</b> above it: the windscreen temperature saw-tooths inside the band, whatever the outside air temperature.':'Window heat OFF: the glass cools towards the outside temperature and can ice up (and is less flexible against a bird strike).')
    :view==='pr'?(pitot&&stat?'All probes heated continuously.':'An unheated probe ices up: wrong airspeed/altitude/temperature indications.')
    :on?'Each mat heats for a short period, the ice bond melts and centrifugal force throws the ice off, then the next blade pair is heated (less electrical load than heating all at once).':'Prop heat off.'}
  const c=root.querySelector('#ie-c');
  const sV=U.seg(c,{label:'Show',opts:[['ws','Windscreen'],['pr','Probes'],['pp','Propeller']],val:'ws',on:v=>{view=v}});
  const sO=U.seg(c,{label:'Window / prop heat',opts:[['1','On'],['0','Off']],val:'1',on:v=>{on=v==='1'}});
  const sT=U.slider(c,{label:'Outside air temperature',min:-50,max:10,step:5,val:oat,fmt:v=>v+' \u00b0C',on:v=>{oat=v}});
  const sP=U.seg(c,{label:'Pitot / TAT / AoA heat',opts:[['1','On'],['0','Off']],val:'1',on:v=>{pitot=v==='1'}});
  const sS=U.seg(c,{label:'Static port heat',opts:[['1','On'],['0','Off']],val:'1',on:v=>{stat=v==='1'}});
  U.loop(dt=>{ph+=dt;step(dt*3);draw()});
  return{view(v){sV.set(v);sO.set('1');sP.set('1');sS.set('1');if(v==='pr')U.later(()=>sP.set('0'),2500)}};
 }
});
}
