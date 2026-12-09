/* 021-03-02 · Hydraulic power sources and redundancy: engine-driven pumps, electric pump, PTU, RAT,
   hand pump, brake accumulator. Generic twin-jet with two systems (A, B), simplified. */
{
const U=ATPL.U;
ATPL.add({id:'h-sources',subj:'021',sub:'021-03-02',n:6,
 title:'Power sources: EDP, electric pump, PTU, RAT, hand pump',
 short:'Two independent systems, engine-driven and electric pumps, power transfer unit (no fluid exchanged), ram air turbine for flight controls, hand pump for the cargo door on the ground, brake backups',
 weight:'~10%',
 expl:'Big aeroplanes have two or three <b>independent</b> hydraulic systems, each with its own reservoir, so one leak cannot drain them all. Normally each is powered by an <b>engine-driven pump (EDP)</b>; an <b>electric motor pump</b> helps or replaces it. A <b>power transfer unit (PTU)</b> is a <b>hydraulic motor</b> in one system turning a <b>pump</b> in the other: it moves <b>power</b>, never fluid, between them. If all engines fail in flight, a <b>ram air turbine (RAT)</b> drops into the airflow and drives a pump for the <b>flight controls</b>. On the ground with everything off, a <b>hand pump</b> lets ground crew open the cargo door. Main users: <b>flight controls, landing gear, brakes, steering, flaps</b>.',
 traps:[
  {q:'The PTU is driven by a hydraulic motor powered by the other hydraulic system. It transfers power, not fluid.',
   a:'<span class="no">Trap:</span> “PTU powered by an electric motor / the engine / the RAT”. Stop engine 1: system A is kept alive by system B through the PTU.',
   show:s=>s.ptu()},
  {q:'RAT: emergency hydraulic (and on many types electrical) power for the flight controls when engine-driven hydraulic power is lost.',
   a:'Not for gear retraction, flaps or nose-wheel steering. Stop both engines in flight and watch which users stay alive.',
   show:s=>s.rat()},
  {q:'Hand pump: mainly for ground use with no power, e.g. opening a hydraulic cargo door with the aircraft unpowered.',
   a:'<span class="no">Trap:</span> “PTU” or “accumulator” to open the cargo door with engines shut down and no power.',
   show:s=>s.ground()},
  {q:'Brakes: if the normal brake system fails, the backup is another hydraulic system (alternate brakes), then the brake accumulator (a limited number of applications).',
   a:'The accumulator is the last resort, not the first backup.',
   show:s=>s.brakes()},
  {q:'Main users of hydraulic power: flight controls and landing gear (large, heavy, fast loads). The trimmable horizontal stabiliser and gear need the highest flow.',
   a:'Not the fuel control unit, not the CSD, not the oil cooler.',
   show:null},
  {q:'Loss of one system: master caution, amber light, pressure reading of that system drops. Its users go to their backup; the other system is unaffected.',
   a:'Independent systems share no fluid, so a leak in one cannot empty the other.',
   show:s=>s.leakA()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="hs-f" viewBox="0 0 360 230" role="img" aria-label="Two hydraulic systems with pumps, PTU and RAT"></svg></div>
  <div class="rows" id="hs-r"></div><p class="say" id="hs-say"></p><div class="ctls" id="hs-c"></div>`;
  const f=root.querySelector('#hs-f'),rows=root.querySelector('#hs-r'),say=root.querySelector('#hs-say');
  let e1=true,e2=true,elec=true,gnd=false,leakA=false,leakB=false,hand=false,ratOut=false,ph=0,brkFail=false;
  function state(){
   const ac=e1||e2||elec;// generators or APU/ground power
   if(!gnd&&!e1&&!e2)ratOut=true;if(gnd)ratOut=false;
   let A=!leakA&&(e1||(ratOut&&!gnd)),B=!leakB&&(e2||ac&&elec);
   const rat=ratOut&&!leakA&&!e1;
   let ptu=null;
   if(!A&&B&&!leakA)ptu='B→A';else if(!B&&A&&e1&&!leakB)ptu='A→B';
   const Ap=A||ptu==='B→A',Bp=B||ptu==='A→B';
   return{ac,Ap,Bp,ptu,rat,ratOnly:rat&&!ptu&&!(e1)}}
  function draw(){const st=state();let s='';
   const box=(x,y,w,h,on,t)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" style="fill:${on?'var(--good)':'var(--card)'};opacity:${on?.85:1};stroke:var(--ink)"/><text class="lbl" x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" style="fill:${on?'#fff':'var(--mute)'}">${t}</text>`;
   s+=box(20,96,110,44,st.Ap,'SYSTEM A '+(st.Ap?'3000':'0'))+box(230,96,110,44,st.Bp,'SYSTEM B '+(st.Bp?'3000':'0'));
   s+=box(20,20,70,34,e1&&!leakA,'EDP 1')+box(270,20,70,34,e2&&!leakB,'EDP 2')+box(190,20,70,34,elec&&st.ac&&!leakB,'ELEC');
   s+=`<line x1="55" y1="54" x2="55" y2="96" style="stroke:var(--ink);stroke-width:3"/><line x1="305" y1="54" x2="305" y2="96" style="stroke:var(--ink);stroke-width:3"/><line x1="225" y1="54" x2="265" y2="96" style="stroke:var(--ink);stroke-width:3"/>`;
   // PTU
   s+=`<rect x="152" y="104" width="56" height="28" rx="6" style="fill:${st.ptu?'var(--ip)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="180" y="122" text-anchor="middle" style="fill:${st.ptu?'#fff':'var(--mute)'}">PTU</text><line x1="130" y1="118" x2="152" y2="118" style="stroke:var(--ink);stroke-width:2"/><line x1="208" y1="118" x2="230" y2="118" style="stroke:var(--ink);stroke-width:2"/>`;
   if(st.ptu){s+=`<text class="lbl2" x="180" y="98" text-anchor="middle">power ${st.ptu}, no fluid</text><g transform="rotate(${ph*360} 180 118)"><line x1="172" y1="118" x2="188" y2="118" style="stroke:#fff;stroke-width:2"/></g>`}
   // RAT
   if(st.rat||ratOut){s+=`<g transform="translate(70 180)"><line x1="0" y1="-24" x2="0" y2="0" style="stroke:var(--ink);stroke-width:3"/><g transform="rotate(${ph*720})"><line x1="-16" y1="0" x2="16" y2="0" style="stroke:var(--hot);stroke-width:4"/></g></g><text class="lbl2" x="92" y="196">RAT deployed</text><line x1="70" y1="156" x2="70" y2="140" style="stroke:var(--ink);stroke-width:2"/>`}
   if(gnd&&hand)s+=`<text class="lbl2" x="232" y="170">hand pump → cargo door</text>`;
   if(leakA)s+=`<text class="lbl2" x="20" y="160" style="fill:var(--bad)">A: fluid lost</text>`;if(leakB)s+=`<text class="lbl2" x="232" y="160" style="fill:var(--bad)">B: fluid lost</text>`;
   s+=`<text class="lbl2" x="180" y="224" text-anchor="middle">${gnd?'on ground':'in flight'} · AC power ${st.ac?'available':'none (except RAT)'}</text>`;
   f.innerHTML=s;
   const users=[
    ['Flight controls',st.Ap||st.Bp,st.Ap&&st.Bp?'A + B':st.Ap?(st.ratOnly?'A (RAT)':'A'):st.Bp?'B':'—'],
    ['Landing gear',st.Ap&&!st.ratOnly,st.Ap&&!st.ratOnly?'A':gnd?'locked down':'free-fall only'],
    ['Normal brakes',st.Bp&&!brkFail,st.Bp&&!brkFail?'B':'—'],
    ['Alternate brakes',(!st.Bp||brkFail)?(st.Ap&&!st.ratOnly):true,(!st.Bp||brkFail)?(st.Ap&&!st.ratOnly?'A':'—'):'standby'],
    ['Brake accumulator',true,(!st.Bp||brkFail)&&!(st.Ap&&!st.ratOnly)?'IN USE (limited)':'charged'],
    ['Cargo door',!gnd||st.Bp||hand,!gnd?'closed (ground use)':st.Bp?'B':hand?'hand pump':'—']];
   rows.innerHTML=users.map(([n,on,v])=>`<div class="row${on?'':' alarm'}"><i style="background:${on?'var(--good)':'var(--bad)'}"></i><span>${n}</span><b>${v}</b></div>`).join('');
   say.innerHTML=!st.Ap&&!st.Bp?'<span class="no">Both systems lost.</span> Only the brake accumulator is left.'
    :st.ratOnly?'Both engines out in flight: the <b>RAT</b> drives a pump in system A for the <b>flight controls</b>. Gear only by free-fall, no flaps/steering, brakes from accumulator.'
    :st.ptu?`Engine pump lost but the other system is healthy: the <b>PTU</b> (hydraulic motor ↔ pump) feeds system ${st.ptu.slice(-1)} with power, not with fluid.`
    :gnd&&!e1&&!e2&&!elec?(hand?'Parked, no power: the <b>hand pump</b> lets ground crew open the cargo door.':'Parked, no power, engines off: no hydraulic pressure. Use the hand pump for the cargo door.')
    :(leakA||leakB)?'One system has lost its fluid: master caution + amber light. Its users move to the other system; the <b>PTU is inhibited</b> so it does not run dry.'
    :'Both systems pressurised by their own pumps.'}
  const c=root.querySelector('#hs-c');
  const sG=U.seg(c,{label:'Phase',opts:[['0','In flight'],['1','On ground, parked']],val:'0',on:v=>{gnd=v==='1';if(gnd)ratOut=false}});
  const s1=U.seg(c,{label:'Engine 1 (EDP 1, system A)',opts:[['1','Running'],['0','Off / failed']],val:'1',on:v=>{e1=v==='1'}});
  const s2=U.seg(c,{label:'Engine 2 (EDP 2, system B)',opts:[['1','Running'],['0','Off / failed']],val:'1',on:v=>{e2=v==='1'}});
  const sE=U.seg(c,{label:'Electric pump B (needs AC power: generators, APU or ground power)',opts:[['1','On'],['0','Off / no AC']],val:'1',on:v=>{elec=v==='1'}});
  const sL=U.seg(c,{label:'Fluid loss',opts:[['0','None'],['A','System A'],['B','System B']],val:'0',on:v=>{leakA=v==='A';leakB=v==='B'}});
  const sH=U.seg(c,{label:'Hand pump (ground crew)',opts:[['0','Idle'],['1','Pumping']],val:'0',on:v=>{hand=v==='1'}});
  const sBf=U.seg(c,{label:'Normal brake system',opts:[['0','OK'],['1','Failed']],val:'0',on:v=>{brkFail=v==='1'}});
  U.loop(dt=>{ph=(ph+dt*.7)%1;draw()});
  const base=()=>{sG.set('0');s1.set('1');s2.set('1');sE.set('0');sL.set('0');sH.set('0');sBf.set('0');ratOut=false};
  return{
   ptu(){base();U.later(()=>s1.set('0'),1200)},
   rat(){base();U.later(()=>s1.set('0'),1000);U.later(()=>s2.set('0'),2400)},
   ground(){base();sG.set('1');s1.set('0');s2.set('0');U.later(()=>sH.set('1'),1800)},
   brakes(){base();sE.set('1');U.later(()=>sBf.set('1'),1000);U.later(()=>sL.set('A'),3200)},
   leakA(){base();sE.set('1');U.later(()=>sL.set('A'),1000)}
  };
 }
});
}
