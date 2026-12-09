/* 021-03-02 · Hydraulic valves: check (NRV), one-way restrictor, shuttle, selector, relief, hydraulic fuse.
   Each drawn with its internal mechanism. Indicative values. */
{
const U=ATPL.U;
const NAMES={check:'Check valve (NRV)',restr:'One-way restrictor',shuttle:'Shuttle valve',selector:'Selector valve',relief:'Relief valve',fuse:'Hydraulic fuse'};
ATPL.add({id:'h-valves',subj:'021',sub:'021-03-02',n:5,
 title:'Valves: check, restrictor, shuttle, selector, relief, fuse',
 short:'Non-return valve = diode, one-way restrictor slows one direction, shuttle valve picks normal or emergency supply, selector valve directs pressure to either side of an actuator, relief valve, hydraulic fuse',
 weight:'~10%',
 expl:'Valves are the “switches” of the hydraulic circuit. A <b>check (non-return) valve</b> is a ball held on a seat by a light spring: flow one way lifts it, flow the other way presses it shut, like a <b>diode</b>. A <b>one-way restrictor</b> lets full flow one way and pushes the return flow through a small hole, to slow a movement (e.g. flaps or gear coming down under their own weight). A <b>shuttle valve</b> is a free spool between two inlets: the higher pressure pushes it across and the actuator is fed by <b>normal or emergency</b> supply automatically. The <b>selector valve</b> sends pressure to one side of an actuator and connects the other side to return. The <b>relief valve</b> opens at too high pressure; the <b>hydraulic fuse</b> shuts a broken line so the rest of the system keeps its fluid.',
 traps:[
  {q:'A check valve (non-return valve, NRV) allows flow in one direction only: it is the hydraulic “diode”.',
   a:'<span class="no">Trap:</span> NRV called “restrictor” or “shuttle” valve. Reverse the flow: the ball seats.',
   show:s=>s.pick('check')},
  {q:'One-way restrictor: full flow in one direction, reduced (restricted) flow in the other: it controls the speed of a movement.',
   a:'Typical use: gear or flap extension, where the load would otherwise drive the actuator too fast. A plain restrictor restricts both ways; questions often mean the one-way type.',
   show:s=>s.pick('restr')},
  {q:'Shuttle valve: automatically connects a user to the most appropriate supply (normal or emergency) and isolates the other.',
   a:'Drop the normal pressure: the shuttle slides over and the emergency supply takes over without the pilot doing anything.',
   show:s=>s.pick('shuttle')},
  {q:'Selector valve: directs system pressure to either side of the actuator piston and connects the other side to return.',
   a:'In neutral both lines are blocked: the actuator is held in place by trapped fluid (hydraulic lock).',
   show:s=>s.pick('selector')},
  {q:'Relief valve: protects against excessive system pressure by dumping to return. It is not a regulator for normal use.',
   a:'Thermal relief valves also protect trapped lines from pressure rise as fluid warms up.',
   show:s=>s.pick('relief')},
  {q:'Hydraulic fuse: prevents total loss of the system in case of a downstream leak (line burst) by closing when flow or volume is abnormally high.',
   a:'<span class="no">Trap:</span> “protects against contamination”, “bypasses the pump”.',
   show:s=>s.pick('fuse')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="vv-f" viewBox="0 0 360 200" role="img" aria-label="Valve mechanism"></svg></div>
  <p class="say" id="vv-say"></p><div class="ctls" id="vv-c"></div><div class="ctls" id="vv-c2"></div>`;
  const f=root.querySelector('#vv-f'),say=root.querySelector('#vv-say'),c2=root.querySelector('#vv-c2');
  let V='check',dir=1,pN=3000,pE=3000,sel='0',pin=3000,brk=false,through=0,fuseShut=false,pos=.5,ph=0;
  const lineDots=(x1,x2,y,on,rev,n=4,speed=1)=>{if(!on)return'';let s='';for(let i=0;i<n;i++){let t=((ph*speed+i/n)%1);if(rev)t=1-t;s+=`<circle cx="${x1+(x2-x1)*t}" cy="${y}" r="3.5" style="fill:#8a6d0a"/>`}return s};
  function draw(){let s='',m='';
   const pipe=(x1,x2,y,col='var(--hot)')=>`<rect x="${x1}" y="${y-8}" width="${x2-x1}" height="16" style="fill:${col};opacity:.35"/><line x1="${x1}" x2="${x2}" y1="${y-8}" y2="${y-8}" style="stroke:var(--ink)"/><line x1="${x1}" x2="${x2}" y1="${y+8}" y2="${y+8}" style="stroke:var(--ink)"/>`;
   if(V==='check'){const open=dir>0;s+=pipe(10,350,100)+`<rect x="140" y="70" width="80" height="60" rx="8" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><path d="M160 88 L160 112" style="stroke:var(--ink);stroke-width:4"/>`;
     const bx=open?184:170;s+=`<circle cx="${bx}" cy="100" r="11" style="fill:var(--ip)"/><path d="M${bx+11} 100 ${[0,1,2,3,4].map(i=>`L${bx+14+i*5} ${i%2?94:106}`).join(' ')} L214 100" style="fill:none;stroke:var(--ink);stroke-width:1.5"/><text class="lbl2" x="150" y="62">seat</text><text class="lbl2" x="196" y="148">spring</text>`;
     s+=lineDots(10,140,100,true,dir<0,4)+lineDots(220,350,100,open,false,4);
     m=open?'Flow from left: pressure lifts the ball off its seat against the light spring: <b>free flow</b>.':'Flow from right: the ball is pushed onto the seat: <b>no flow</b>. One direction only, like a diode.'}
   if(V==='restr'){s+=pipe(10,350,70)+pipe(10,350,140)+`<rect x="150" y="50" width="60" height="110" rx="8" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><rect x="176" y="60" width="8" height="20" style="fill:var(--ink)"/><rect x="176" y="62" width="8" height="5" style="fill:var(--card)"/><text class="lbl2" x="215" y="46">orifice</text>`;
     const open=dir>0;s+=`<circle cx="${open?186:176}" cy="140" r="9" style="fill:var(--ip)"/><text class="lbl2" x="215" y="176">check in bypass</text>`;
     s+=lineDots(10,350,70,true,dir<0,dir>0?4:3,dir>0?.4:.25)+lineDots(10,350,140,open,false,4,1);
     m=open?'Flow to the actuator (left → right): the bypass check valve opens: <b>full flow</b>, fast movement.':'Return flow (right → left): the check valve seats, all fluid must squeeze through the small <b>orifice</b>: <b>slow, controlled movement</b>.'}
   if(V==='shuttle'){const tgt=pN>=pE+50?1:pE>=pN+50?0:pos;pos+=(tgt-pos)*.15;
     s+=pipe(10,120,100)+pipe(240,350,100,'var(--hot)')+`<rect x="120" y="60" width="120" height="80" rx="8" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><rect x="170" y="140" width="20" height="50" style="fill:var(--hot);opacity:.35;stroke:var(--ink)"/>`;
     const sx=130+pos*70;s+=`<rect x="${sx}" y="76" width="30" height="48" rx="4" style="fill:var(--ip)"/><text class="lbl2" x="14" y="86">normal ${pN}</text><text class="lbl2" x="346" y="86" text-anchor="end">emergency ${pE}</text><text class="lbl2" x="196" y="196">to actuator</text>`;
     const fromN=pos<.5&&pN>200,fromE=pos>=.5&&pE>200;
     s+=lineDots(10,120,100,fromN,false,3)+lineDots(240,350,100,fromE,true,3);
     m=pN>pE?'Normal supply is higher: the shuttle is pushed against the <b>emergency</b> port and seals it. Actuator fed by the normal system.':pE>pN?'Normal pressure lost: the emergency pressure pushes the shuttle across, sealing the <b>normal</b> port. Actuator now fed by the <b>emergency</b> system, automatically.':'Equal pressures: the shuttle stays where it was.'}
   if(V==='selector'){const tgt=sel==='E'?1:sel==='R'?0:pos;pos+=Math.sign(tgt-pos)*Math.min(Math.abs(tgt-pos),.006);
     s+=`<rect x="20" y="40" width="110" height="120" rx="8" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="24" y="34">selector valve</text><text class="lbl" x="75" y="104" text-anchor="middle">${sel==='E'?'EXTEND':sel==='R'?'RETRACT':'NEUTRAL'}</text>`;
     s+=`<text class="lbl2" x="24" y="178">P (pressure) · R (return)</text>`;
     const cy1=70,cy2=130;s+=pipe(130,250,cy1,sel==='E'?'var(--hot)':sel==='R'?'var(--cold)':'var(--mute)')+pipe(130,330,cy2,sel==='R'?'var(--hot)':sel==='E'?'var(--cold)':'var(--mute)');
     s+=`<rect x="250" y="40" width="80" height="60" rx="4" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><line x1="330" y1="${cy2-8}" x2="330" y2="100" style="stroke:var(--ink)"/>`;
     const px=256+pos*50;s+=`<rect x="${px}" y="42" width="8" height="56" style="fill:var(--ink)"/><rect x="${px+8}" y="64" width="80" height="12" style="fill:var(--mute)"/>`;
     s+=lineDots(130,250,cy1,sel!=='0',sel==='R',3)+lineDots(130,330,cy2,sel!=='0',sel==='E',3);
     m=sel==='E'?'Pressure to the full-bore side, the other side to <b>return</b>: the actuator extends.':sel==='R'?'Pressure to the rod side, full-bore side to return: the actuator retracts.':'Neutral: both actuator lines blocked: fluid trapped, the actuator is <b>locked</b> where it is.'}
   if(V==='relief'){const open=pin>3500;const lift=Math.max(0,Math.min(1,(pin-3400)/300));
     s+=pipe(10,350,70)+`<rect x="150" y="70" width="60" height="90" rx="6" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><circle cx="180" cy="${92+lift*14}" r="10" style="fill:var(--ip)"/><path d="M180 ${104+lift*14} ${[0,1,2,3].map(i=>`L${i%2?172:188} ${110+lift*14+i*(36-lift*14)/4}`).join(' ')} L180 152" style="fill:none;stroke:var(--ink);stroke-width:1.5"/>`;
     s+=pipe(210,350,140,'var(--cold)')+lineDots(10,350,70,true,false,4)+lineDots(210,350,140,open,false,3);
     s+=`<text class="lbl2" x="14" y="50">system ${pin} psi</text><text class="lbl2" x="214" y="170">to return</text>`;
     m=open?'<span class="no">Overpressure</span>: the force on the ball beats the spring, the valve opens and dumps fluid to <b>return</b>.':'Below the setting (3500 psi here) the spring holds the valve shut.'}
   if(V==='fuse'){if(brk&&!fuseShut){through+=.004;if(through>1)fuseShut=true}
     s+=pipe(10,150,100)+pipe(210,350,100)+`<rect x="150" y="76" width="60" height="48" rx="6" style="fill:${fuseShut?'var(--bad)':'var(--card)'};stroke:var(--ink);stroke-width:2"/><rect x="${158+(fuseShut?28:through*24)}" y="88" width="16" height="24" rx="3" style="fill:var(--ip)"/>`;
     s+=lineDots(10,150,100,!fuseShut,false,brk?5:2,brk?1.6:.4)+lineDots(210,350,100,!fuseShut,false,brk?5:2,brk?1.6:.4);
     if(brk)s+=`<text class="lbl2" x="330" y="140" text-anchor="end" style="fill:var(--bad)">line burst</text><circle cx="${330}" cy="${112+(ph*60)%30}" r="3" style="fill:var(--hot)"/>`;
     s+=`<text class="lbl2" x="14" y="70">from system</text><text class="lbl2" x="346" y="70" text-anchor="end">to brake / user</text>`;
     m=fuseShut?'Fuse <b>closed</b>: the burst line is isolated. The rest of the system keeps its fluid and pressure.':brk?'Abnormal flow through the fuse: the piston is moving towards its seat…':'Normal: small flows pass freely (the piston returns on its spring).'}
   f.innerHTML=s;say.innerHTML=`<b>${NAMES[V]}</b>: ${m}`}
  const c=root.querySelector('#vv-c');
  let ctl={};
  function controls(){c2.innerHTML='';ctl={};
   if(V==='check'||V==='restr')ctl.d=U.seg(c2,{label:'Flow direction',opts:[['1','Left → right'],['-1','Right → left']],val:String(dir),on:v=>{dir=+v}});
   if(V==='shuttle'){ctl.n=U.slider(c2,{label:'Normal system pressure',min:0,max:3000,step:100,val:pN,fmt:v=>v+' psi',on:v=>{pN=v}});ctl.e=U.slider(c2,{label:'Emergency (accumulator) pressure',min:0,max:3000,step:100,val:pE,fmt:v=>v+' psi',on:v=>{pE=v}})}
   if(V==='selector')ctl.s=U.seg(c2,{label:'Selector',opts:[['R','Retract'],['0','Neutral'],['E','Extend']],val:sel,on:v=>{sel=v}});
   if(V==='relief')ctl.p=U.slider(c2,{label:'System pressure',min:2500,max:3800,step:50,val:pin,fmt:v=>v+' psi',on:v=>{pin=v}});
   if(V==='fuse')ctl.b=U.seg(c2,{label:'Downstream line',opts:[['0','Intact'],['1','Burst']],val:brk?'1':'0',on:v=>{brk=v==='1';if(!brk){through=0;fuseShut=false}}})}
  const sV=U.seg(c,{label:'Valve',opts:Object.entries(NAMES).map(([k2,v])=>[k2,v]),val:V,on:v=>{V=v;pos=.5;controls()}});
  controls();
  U.loop(dt=>{ph=(ph+dt*.8)%1;draw()});
  const vv=(fn,ms)=>U.later(fn,ms);
  return{
   pick(t){sV.set(t);const k=ctl,ok=()=>V===t;const L=(fn,ms)=>vv(()=>{if(ok())fn()},ms);
    if(t==='check'||t==='restr'){k.d.set('1');L(()=>k.d.set('-1'),2500)}
    if(t==='shuttle'){k.n.set(3000);k.e.set(2000);pos=0;L(()=>k.n.to(0,2000),1500)}
    if(t==='selector'){k.s.set('0');L(()=>k.s.set('E'),1000);L(()=>k.s.set('0'),3500);L(()=>k.s.set('R'),5000)}
    if(t==='relief'){k.p.set(3000);L(()=>k.p.to(3750,2500),800)}
    if(t==='fuse'){k.b.set('0');L(()=>k.b.set('1'),1200)}}
  };
 }
});
}
