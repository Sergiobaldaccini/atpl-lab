/* 021-05 · Sidesticks: algebraic sum of dual inputs (limited to one full deflection), DUAL INPUT warning, priority takeover
   push-button, autopilot disconnect, hard (Airbus-like) vs soft (Boeing-like) envelope protection: AoA and bank.
   Simplified, indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'f-sidestick',subj:'021',sub:'021-05',n:7,
 title:'Sidesticks, priority and envelope protection',
 short:'Dual inputs are summed, priority takeover button, AP disconnect, alpha protection and alpha floor, bank limits, hard vs soft protection',
 weight:'~20%',
 expl:'The two sidesticks are <b>not linked</b>: each pilot can move his own. If both move them, the computers <b>add the two inputs</b> (limited to one full stick) and announce <b>DUAL INPUT</b>. To take control, a pilot presses and holds his <b>priority takeover push-button</b>: the other stick is ignored, a light shows who has priority and a voice calls “priority left/right”. The same button (or a firm stick movement) <b>disconnects the autopilot</b>. With <b>hard protections</b> (Airbus) the pilot cannot exceed the limits: full back stick gives maximum angle of attack <b>without stalling</b> (alpha protection), and <b>alpha floor</b> sets take-off/go-around thrust automatically. With <b>soft protections</b> (Boeing) the stick gets heavier near the limit but the pilot <b>can override</b> it.',
 traps:[
  {q:'Dual input on Airbus sidesticks: the two signals are added algebraically, the total is limited to the deflection of one stick at its stop. A DUAL INPUT warning sounds.',
   a:'<span class="no">Trap:</span> “the captain’s stick always has priority”, “the first/last input wins”. Move both sticks.',
   show:s=>s.dual()},
  {q:'Priority: press and hold the takeover push-button on your own sidestick. The other stick is deactivated; lights and an aural “priority left/right” warn the crew.',
   a:'To get control back from a pilot who has taken priority, you press your own priority button (the last pilot to press gets priority).',
   show:s=>s.prio()},
  {q:'Autopilot disconnect: press the takeover button on the sidestick, or move the stick firmly (instinctive override).',
   a:'Not “control panel only”.',
   show:s=>s.ap()},
  {q:'Alpha protection (hard): in an emergency (windshear, terrain escape, go-around) pull the stick fully back and hold it: the aircraft gives maximum performance (alpha max) without stalling.',
   a:'<span class="no">Trap:</span> “pull gently to avoid the stall”. In normal law the stall is not reachable. Alpha floor adds TOGA thrust automatically.',
   show:s=>s.alpha('hard')},
  {q:'Soft protection: near the limit the pilot feels more force, but can override it. Hard protection cannot be overridden by the pilot.',
   a:'If a soft bank protection (e.g. above 30–35°) is triggered by a fault, the pilot can still hold the bank by applying more force.',
   show:s=>s.bank('soft')},
  {q:'Bank in normal law (hard): beyond about 33° the aircraft rolls back to 33° when the stick is released; maximum about 67°.',
   a:'Hold full roll, then release.',
   show:s=>s.bank('hard')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fk-f" viewBox="0 0 360 200" role="img" aria-label="Sidesticks and aircraft response"></svg></div>
  <div class="kv" id="fk-k"></div><p class="say" id="fk-say"></p><div class="ctls" id="fk-c"></div>`;
  const f=root.querySelector('#fk-f'),k=root.querySelector('#fk-k'),say=root.querySelector('#fk-say');
  let cp=0,fo=0,roll=0,prC=false,prF=false,ap=false,prot='hard',aoa=3,bank=0,last='';
  function step(dt){
   if(ap&&(Math.abs(cp)>3||Math.abs(fo)>3||prC||prF)){ap=false;last='ap'}
   let cmd;if(ap)cmd=0;else if(prC)cmd=cp;else if(prF)cmd=fo;else cmd=Math.max(-10,Math.min(10,cp+fo));
   // pitch → AoA target
   let tA=3+cmd*1.4;let force=Math.abs(cmd)*1;
   if(prot==='hard')tA=Math.min(tA,14.5);
   else if(tA>12){force+= (tA-12)*4;tA=12+(tA-12)*.95}
   aoa+=(tA-aoa)*dt*2;
   // bank
   let tB;
   if(prot==='hard'){tB=bank+roll*15*dt;tB=Math.max(-67,Math.min(67,tB));if(roll===0&&Math.abs(bank)>33)tB=bank-Math.sign(bank)*Math.min(Math.abs(bank)-33,10*dt)}
   else{const r=Math.abs(bank)>35?roll*.6:roll;tB=bank+r*15*dt;tB=Math.max(-80,Math.min(80,tB));if(roll===0&&Math.abs(bank)>35)tB=bank-Math.sign(bank)*Math.min(Math.abs(bank)-35,6*dt)}
   bank=tB;
   return{cmd,force}}
  let R={cmd:0,force:0};
  function draw(){
   let s='';
   const stick=(x,v,lab,pr,dead)=>`<rect x="${x-26}" y="120" width="52" height="16" rx="4" style="fill:var(--card);stroke:var(--ink)"/><g transform="rotate(${-v*2.5} ${x} 128)"><line x1="${x}" y1="128" x2="${x}" y2="80" style="stroke:${dead?'var(--mute)':'var(--ink)'};stroke-width:7;stroke-linecap:round"/><circle cx="${x+5}" cy="84" r="4" style="fill:${pr?'var(--bad)':'var(--hot)'}"/></g><text class="lbl2" x="${x}" y="152" text-anchor="middle">${lab}</text>`;
   s+=stick(50,cp,'CAPT',prC,prF)+stick(130,fo,'F/O',prF,prC);
   if(prC)s+=`<text class="lbl" x="50" y="172" text-anchor="middle" style="fill:var(--good)">● CAPT</text><text class="lbl" x="130" y="172" text-anchor="middle" style="fill:var(--bad)">◀ arrow</text>`;
   if(prF)s+=`<text class="lbl" x="130" y="172" text-anchor="middle" style="fill:var(--good)">F/O ●</text><text class="lbl" x="50" y="172" text-anchor="middle" style="fill:var(--bad)">arrow ▶</text>`;
   const dual=!ap&&!prC&&!prF&&Math.abs(cp)>1&&Math.abs(fo)>1;
   if(dual)s+=`<text class="lbl" x="90" y="40" text-anchor="middle" style="fill:var(--bad)">DUAL INPUT</text>`;
   if(prC||prF)s+=`<text class="lbl" x="90" y="40" text-anchor="middle" style="fill:var(--hot)">“PRIORITY ${prC?'LEFT':'RIGHT'}”</text>`;
   s+=`<text class="lbl" x="90" y="20" text-anchor="middle" style="fill:${ap?'var(--good)':'var(--mute)'}">AP ${ap?'ENGAGED':'OFF'}${last==='ap'&&!ap?' (disconnected)':''}</text>`;
   // attitude ball
   const cx=280,cy=95;
   s+=`<circle cx="${cx}" cy="${cy}" r="62" style="fill:var(--card);stroke:var(--ink)"/><g transform="rotate(${-bank} ${cx} ${cy})"><line x1="${cx-60}" y1="${cy+(aoa-3)*2}" x2="${cx+60}" y2="${cy+(aoa-3)*2}" style="stroke:var(--cold);stroke-width:3"/></g><path d="M${cx-30} ${cy} L${cx-10} ${cy} L${cx} ${cy+8} L${cx+10} ${cy} L${cx+30} ${cy}" style="fill:none;stroke:var(--hot);stroke-width:3"/>`;
   const stall=aoa>15.5;
   s+=`<text class="lbl2" x="${cx}" y="178" text-anchor="middle">${prot==='hard'?'hard protection':'soft protection'}</text>`;
   if(stall)s+=`<text class="lbl" x="${cx}" y="196" text-anchor="middle" style="fill:var(--bad)">STALL</text>`;
   else if(prot==='hard'&&aoa>13)s+=`<text class="lbl" x="${cx}" y="196" text-anchor="middle" style="fill:var(--good)">ALPHA FLOOR · TOGA</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Order to surfaces</small><b>${R.cmd>0?'pull ':R.cmd<0?'push ':''}${Math.abs(R.cmd).toFixed(0)}<i>/10</i></b></div><div><small>AoA</small><b class="${stall?'dn':''}">${aoa.toFixed(1)}<i>°</i></b></div><div><small>Bank</small><b>${Math.abs(bank).toFixed(0)}<i>° ${bank>0?'R':bank<0?'L':''}</i></b></div>`;
   let m;
   if(prC||prF)m=`<b>Priority ${prC?'captain':'first officer'}</b>: the ${prC?'F/O':'captain'}’s stick is <b>ignored</b>; red arrow in front of the deprived pilot.`;
   else if(dual)m=`<b>Dual input</b>: ${cp} + ${fo} = ${cp+fo} → order <b>${R.cmd}</b> (limited to one full stick).`;
   else if(last==='ap'&&!ap)m='Autopilot <b>disconnected</b> by the takeover button or a firm stick input.';
   else if(prot==='hard'&&aoa>13)m='Full back stick: AoA held at <b>alpha max</b>, no stall. Alpha floor sets <b>TOGA thrust</b>.';
   else if(prot==='soft'&&aoa>12)m='Soft limit: the stick is much <b>heavier</b>, but the pilot can pull through it, up to the <b>stall</b>.';
   else if(prot==='hard'&&Math.abs(bank)>33)m=roll?'Beyond 33° the bank is still possible (max 67°) while you hold the stick.':'Stick released beyond 33°: the aircraft <b>rolls back to 33°</b> by itself.';
   else if(prot==='soft'&&Math.abs(bank)>35)m='Beyond 35° the roll gets <b>heavier</b> (more force needed), but the pilot can override.';
   else m='Sidestick neutral = keep attitude (1 g, zero roll rate). Move the sticks.';
   say.innerHTML=m}
  const c=root.querySelector('#fk-c');
  const sC=U.slider(c,{label:'CAPT stick (pitch)',min:-10,max:10,step:1,val:0,fmt:v=>(v>0?'pull ':v<0?'push ':'')+Math.abs(v),on:v=>{cp=v}});
  const sF=U.slider(c,{label:'F/O stick (pitch)',min:-10,max:10,step:1,val:0,fmt:v=>(v>0?'pull ':v<0?'push ':'')+Math.abs(v),on:v=>{fo=v}});
  const sR=U.slider(c,{label:'CAPT stick (roll)',min:-10,max:10,step:1,val:0,fmt:v=>v?(v>0?'R ':'L ')+Math.abs(v):'0',on:v=>{roll=v}});
  const sP=U.seg(c,{label:'Priority push-button held',opts:[['0','None'],['c','CAPT'],['f','F/O']],val:'0',on:v=>{prC=v==='c';prF=v==='f'}});
  const sA=U.seg(c,{label:'Autopilot',opts:[['1','Engage'],['0','Off']],val:'0',on:v=>{ap=v==='1';last=''}});
  const sX=U.seg(c,{label:'Protection type',opts:[['hard','Hard (Airbus-like)'],['soft','Soft (Boeing-like)']],val:prot,on:v=>{prot=v}});
  U.loop(dt=>{R=step(dt);draw()});
  const base=p=>{sP.set('0');sA.set('0');sC.set(0);sF.set(0);sR.set(0);sX.set(p||'hard');aoa=3;bank=0;last=''};
  return{
   dual(){base();U.later(()=>sC.to(10,1000),300);U.later(()=>sF.to(10,1000),1600);U.later(()=>sF.to(-6,1500),3500)},
   prio(){base();sC.set(6);sF.set(-6);U.later(()=>sP.set('c'),1500);U.later(()=>sP.set('f'),4500)},
   ap(){base();sA.set('1');U.later(()=>sC.to(6,800),1500)},
   alpha(p){base(p);U.later(()=>sC.to(10,1200),300)},
   bank(p){base(p);U.later(()=>sR.set(10),300);U.later(()=>sR.set(0),4800)}
  };
 }
});
}
