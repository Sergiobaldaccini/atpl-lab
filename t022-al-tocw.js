/* 022-12-06 \u00b7 Take-off configuration warning (CS 25.703): on the ground, when the thrust levers are advanced for
   take-off, an AURAL warning (plus visual on most types) is given during the initial take-off roll if flaps/slats are
   outside the take-off range, speed brakes/spoilers are not stowed, the longitudinal (pitch) trim is outside the
   take-off band, or the parking brake is still set. It does not monitor engine failure, take-off thrust, CG entry,
   auto-brake arming, gear, anti-skid, tyre pressure. Typically inhibited later in the roll. Take-off band values are
   indicative. */
{
const U=ATPL.U;
ATPL.add({id:'al-tocw',subj:'022',sub:'022-12-06',n:3,
 title:'Take-off configuration warning',
 short:'Thrust levers advanced on the ground + flaps/slats, speed brakes, pitch trim or parking brake wrong \u2192 aural warning in the initial roll',
 weight:'~10%',
 expl:'Before take-off the crew sets flaps, slats, pitch trim and stows the speed brakes. If a checklist is interrupted something can be forgotten. The <b>take-off configuration warning</b> watches these items: when the aircraft is <b>on the ground</b> and the <b>thrust levers are advanced</b>, any item outside its take-off range triggers an <b>aural warning</b> (and a light/message) in the <b>initial part of the take-off roll</b>, while stopping is still easy. It checks the <b>configuration</b>, not the engines.',
 traps:[
  {q:'Minimum requirement: an AURAL warning during the INITIAL portion of the take-off roll (not a visual one only, not near V1).',
   a:'Most types also give a visual warning/message, but the regulation demands the aural one.',
   show:s=>s.flaps()},
  {q:'Items monitored: flaps/slats (leading-edge devices), speed brakes/spoilers, longitudinal (pitch) trim, parking brake still SET. Some types add rudder trim, doors.',
   a:'<span class="no">Trap:</span> \u201cparking brake RELEASED\u201d: the warning is for a brake still set (unreleased). \u201cElevator not in a safe position\u201d is not an item: the elevator moves freely with the column; it is the trim that is checked.',
   show:s=>s.trim()},
  {q:'NOT monitored: engine failure, take-off thrust not fully applied, CG entry, auto-brake arming, gear (it is down on the ground), anti-skid fault, tyre pressure.',
   a:'Its purpose: to make sure the take-off is attempted in a safe configuration \u2014 not runway length, not V1 decisions.',
   show:s=>s.notmon()},
  {q:'The warning is armed by thrust lever position on the ground: with levers at idle nothing sounds, even with the wrong configuration.',
   a:'Many types have a T.O CONFIG test button to check before the levers are advanced.',
   show:s=>s.idle()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tc-f" viewBox="0 0 360 200" role="img" aria-label="Take-off configuration warning"></svg></div>
  <p class="say" id="tc-say"></p><div class="ctls" id="tc-c"></div>`;
  const f=root.querySelector('#tc-f'),say=root.querySelector('#tc-say');
  let st={flap:'5',sb:'stowed',trim:5,pb:'rel',ab:'rto',cg:'set'},tl=0,ph=0,msg='';
  function bad(){const b=[];if(!['5','15'].includes(st.flap))b.push('FLAPS');if(st.sb!=='stowed')b.push('SPEED BRAKE');if(st.trim<3||st.trim>7)b.push('STAB TRIM');if(st.pb==='set')b.push('PARKING BRAKE');return b}
  function draw(dt){ph+=dt;const b=bad(),armed=tl>=50,w=armed&&b.length;
   let s='';
   const items=[['Flaps / slats',st.flap==='0'?'UP':st.flap==='30'?'30':st.flap,!['5','15'].includes(st.flap),1],['Speed brake',st.sb.toUpperCase(),st.sb!=='stowed',1],['Pitch trim',st.trim.toFixed(1)+' u',st.trim<3||st.trim>7,1],['Parking brake',st.pb==='set'?'SET':'RELEASED',st.pb==='set',1],['Auto-brake',st.ab==='rto'?'RTO':'OFF',false,0],['CG entry',st.cg==='set'?'ENTERED':'MISSING',false,0]];
   items.forEach(([n,v,isBad,mon],i)=>{const y=12+i*26;s+=`<rect x="8" y="${y}" width="200" height="22" rx="4" style="fill:var(--card);stroke:${isBad&&mon?'var(--bad)':'var(--line)'}"/><text class="lbl" x="16" y="${y+15}">${n}</text><text class="lbl" x="200" y="${y+15}" text-anchor="end" style="fill:${isBad?'var(--bad)':'var(--good)'}">${v}</text><text class="lbl2" x="214" y="${y+15}">${mon?'monitored':'not monitored'}</text>`});
   // thrust lever
   s+=`<rect x="300" y="20" width="14" height="120" rx="7" style="fill:var(--line)"/><line x1="292" y1="${140-0.5*120}" x2="322" y2="${140-0.5*120}" style="stroke:var(--mute);stroke-dasharray:3 3"/><rect x="290" y="${134-tl*1.2}" width="34" height="12" rx="3" style="fill:var(--ink)"/><text class="lbl2" x="307" y="154" text-anchor="middle">thrust lever</text>`;
   if(w){const on=Math.sin(ph*10)>0;s+=`<rect x="8" y="170" width="344" height="26" rx="5" style="fill:${on?'#d1242f':'#5a1014'}"/><text x="180" y="188" text-anchor="middle" style="font:700 13px 'Barlow Condensed';fill:#fff">TAKEOFF CONFIG: ${b.join(', ')}</text>`}
   else s+=`<text class="lbl" x="180" y="188" text-anchor="middle" style="fill:${armed?'var(--good)':'var(--mute)'}">${armed?'Take-off roll: configuration OK, no warning':'Levers at idle: warning not armed'}</text>`;
   f.innerHTML=s;
   say.innerHTML=msg||'Set a wrong item, then advance the thrust lever.'}
  const c=root.querySelector('#tc-c');
  const sT=U.slider(c,{label:'Thrust lever (on the ground)',min:0,max:100,val:0,fmt:v=>v>=50?'take-off':v<5?'idle':Math.round(v)+'%',on:v=>{tl=v}});
  const sF=U.seg(c,{label:'Flaps',opts:[['0','UP'],['5','5'],['15','15'],['30','30']],val:'5',on:v=>{st.flap=v}});
  const sB=U.seg(c,{label:'Speed brake lever',opts:[['stowed','Stowed'],['up','Extended']],val:'stowed',on:v=>{st.sb=v}});
  const sR=U.slider(c,{label:'Pitch trim (green band 3\u20137 units)',min:0,max:10,step:0.1,val:5,fmt:v=>v.toFixed(1)+' u',on:v=>{st.trim=v}});
  const sP=U.seg(c,{label:'Parking brake',opts:[['rel','Released'],['set','Set']],val:'rel',on:v=>{st.pb=v}});
  const sA=U.seg(c,{label:'Not monitored: auto-brake / CG entry',opts:[['ok','Both set'],['bad','Auto-brake OFF, CG missing']],val:'ok',on:v=>{st.ab=v==='ok'?'rto':'off';st.cg=v==='ok'?'set':'none'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sT.set(0);sF.set('5');sB.set('stowed');sR.set(5);sP.set('rel');sA.set('ok')};
  return{
   flaps(){base();sF.set('0');L(()=>sT.to(90,1500,()=>{msg='Flaps UP, levers advanced: <b>aural</b> TAKEOFF CONFIG warning in the initial roll.'}),300)},
   trim(){base();sR.set(9.2);sP.set('set');L(()=>sT.to(90,1500,()=>{msg='Pitch trim outside the green band and parking brake still SET: both are reported.'}),300)},
   notmon(){base();sA.set('bad');L(()=>sT.to(90,1500,()=>{msg='Auto-brake OFF and CG not entered: <b>no</b> configuration warning \u2014 they are not monitored.'}),300)},
   idle(){base();sB.set('up');msg='Speed brake extended but levers at idle: <b>silent</b>. The warning arms when the levers are advanced.';L(()=>sT.to(90,1500,()=>{msg='Levers advanced: now the warning sounds.'}),2500)}
  };
 }
});
}
