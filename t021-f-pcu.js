/* 021-05 · Powered flight control unit: control (spool) valve, follow-up feedback, tandem actuator with two hydraulic
   systems, blow-back when the hinge moment exceeds actuator force, relief valve. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'f-pcu',subj:'021',sub:'021-05',n:2,
 title:'Inside a powered control unit (PCU)',
 short:'Spool control valve, follow-up linkage that closes the valve, tandem actuator fed by two hydraulic systems, redundancy, blow-back and relief valve',
 weight:'~10%',
 expl:'A powered control unit has two parts. The <b>control valve</b> (a spool sliding in a sleeve) is moved by the pilot’s input: it opens <b>pressure</b> to one side of the <b>actuator</b> piston and <b>return</b> to the other. As the actuator moves the surface, a <b>follow-up (feedback) linkage</b> drags the valve back to neutral: the surface stops exactly where the pilot asked. On big aircraft each surface has <b>several actuators or a tandem actuator fed by separate hydraulic systems</b>, so losing one system leaves control (with less force). If the air load is bigger than the actuator can hold, the surface is pushed back: <b>blow-back</b>; a <b>relief valve</b> lets this happen instead of overloading the structure.',
 traps:[
  {q:'The control (servo) valve does not provide power: it directs fluid to one side of the actuator and the other side to return. Its movement controls the actuator’s movement.',
   a:'<span class="no">Trap:</span> “valves reduce cable forces” or “only give artificial feel”. Move the input and watch the spool open the ports.',
   show:s=>s.input(6)},
  {q:'Follow-up: the moving actuator re-centres the valve, so surface position follows input position (a position servo).',
   a:'Small input → small deflection, then the valve closes and the surface stops.',
   show:s=>s.input(3)},
  {q:'Redundancy: two (or more) hydraulic systems feed separate actuators/chambers on the same surface; if one system leaks away, the remaining one keeps control.',
   a:'<span class="no">Trap:</span> “switch to reversible mode”, “the reserve fluid compensates the leak”. Fail system A: the surface still moves, max force halves.',
   show:s=>s.failA()},
  {q:'Blow-back: when aerodynamic loads exceed the force the actuator can produce, the surface is pushed back towards neutral.',
   a:'It happens at high speed with large deflections, earlier if a hydraulic system is lost (less force available).',
   show:s=>s.blow()},
  {q:'Relief valve in the actuator: protects the surface and structure from excessive aerodynamic loads by letting the trapped fluid escape (the surface gives way).',
   a:'It does not “resist” the loads: it limits them.',
   show:s=>s.blow()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fp-f" viewBox="0 0 360 210" role="img" aria-label="Powered control unit"></svg></div>
  <div class="kv" id="fp-k"></div><p class="say" id="fp-say"></p><div class="ctls" id="fp-c"></div>`;
  const f=root.querySelector('#fp-f'),k=root.querySelector('#fp-k'),say=root.querySelector('#fp-say');
  let inp=0,load=20,A=true,B=true,pos=0,ph=0,blow=false;
  const MAXF=50; // force units per system
  function step(dt){
   const Fmax=(A?MAXF:0)+(B?MAXF:0);
   const hm=load*Math.abs(pos)/10; // aero hinge moment pushing towards 0
   const err=inp-pos; const spool=Math.max(-1,Math.min(1,err/2));
   blow=false;
   if(Fmax===0){/* hydraulic lock: stays */}
   else if(hm>Fmax&&Math.abs(pos)>0.2){pos-=Math.sign(pos)*Math.min(Math.abs(pos),dt*4);blow=true}
   else{let v=spool*8*(Fmax/100+.5);const nxt=pos+v*dt;const hmN=load*Math.abs(nxt)/10;if(hmN<=Fmax||Math.abs(nxt)<Math.abs(pos))pos=nxt;else blow=Math.abs(err)>.3}
   return spool}
  let spool=0;
  function draw(){
   const x0=150,y0=120,sx=pos*5; // actuator rod shift
   let s='';
   // input rod & summing lever
   const lx=60+inp*4;
   s+=`<text class="lbl2" x="10" y="20">pilot input</text><line x1="${lx}" y1="28" x2="${lx}" y2="58" style="stroke:var(--ink);stroke-width:3"/>`;
   // valve body
   s+=`<rect x="40" y="58" width="110" height="34" rx="4" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5"/><text class="lbl2" x="10" y="140">control</text><text class="lbl2" x="10" y="153">(spool) valve</text>`;
   const sp=95+spool*14;
   s+=`<rect x="${sp-30}" y="66" width="60" height="18" rx="3" style="fill:var(--ip)"/><rect x="${sp-6}" y="66" width="12" height="18" style="fill:var(--card)"/>`;
   // ports to actuator
   const on=Math.abs(spool)>.05&&(A||B);
   const cL=spool>0?'var(--hot)':'var(--cold)',cR=spool>0?'var(--cold)':'var(--hot)';
   s+=`<path d="M70 92 L70 120 L${x0} 120" style="fill:none;stroke:${on?cL:'var(--mute)'};stroke-width:5;opacity:.7"/><path d="M120 92 L120 106 L${x0+150} 106 L${x0+150} 120" style="fill:none;stroke:${on?cR:'var(--mute)'};stroke-width:5;opacity:.7"/>`;
   // tandem actuator
   s+=`<rect x="${x0}" y="112" width="150" height="40" rx="4" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><line x1="${x0+75}" y1="112" x2="${x0+75}" y2="152" style="stroke:var(--ink);stroke-width:2"/>`;
   s+=`<rect x="${x0+2}" y="114" width="72" height="17" style="fill:${A?'var(--hot)':'var(--mute)'};opacity:.25"/><rect x="${x0+76}" y="114" width="72" height="17" style="fill:${B?'var(--pt)':'var(--mute)'};opacity:.25"/>`;
   s+=`<text class="lbl2" x="${x0+6}" y="148">sys A ${A?'':'✕'}</text><text class="lbl2" x="${x0+80}" y="148">sys B ${B?'':'✕'}</text>`;
   s+=`<rect x="${x0+30+sx}" y="114" width="6" height="36" style="fill:var(--ink)"/><rect x="${x0+105+sx}" y="114" width="6" height="36" style="fill:var(--ink)"/><line x1="${x0+30+sx}" y1="132" x2="${x0+180+sx}" y2="132" style="stroke:var(--ink);stroke-width:5"/>`;
   // surface
   const hx=x0+190,ang=pos*2.5;
   s+=`<g transform="rotate(${ang} ${hx} 175)"><path d="M${hx} 168 L${hx+60} 174 L${hx+60} 176 L${hx} 182Z" style="fill:var(--ip)"/></g><circle cx="${hx}" cy="175" r="4" style="fill:var(--ink)"/><line x1="${x0+180+sx}" y1="132" x2="${hx-4}" y2="170" style="stroke:var(--ink);stroke-width:3"/>`;
   // feedback linkage
   s+=`<path d="M${x0+180+sx} 132 L${x0+180+sx} 30 L${lx+20} 30" style="fill:none;stroke:var(--good);stroke-width:2;stroke-dasharray:6 4"/><text class="lbl2" x="${x0+40}" y="24" style="fill:var(--good)">follow-up (feedback) link</text>`;
   if(load>0)s+=`<text class="lbl2" x="352" y="205" text-anchor="end" style="fill:var(--cold)">air load ${load}</text>`;
   if(blow)s+=`<text class="lbl" x="352" y="160" text-anchor="end" style="fill:var(--bad)">BLOW-BACK</text>`;
   f.innerHTML=s;
   const Fmax=(A?MAXF:0)+(B?MAXF:0),hm=load*Math.abs(pos)/10;
   k.innerHTML=`<div><small>Surface / asked</small><b>${pos.toFixed(1)}<i>/ ${inp}</i></b></div><div><small>Air load (hinge)</small><b>${Math.round(hm)}</b></div><div><small>Max actuator force</small><b class="${Fmax<100?'dn':''}">${Fmax}</b></div>`;
   let m;
   if(!A&&!B)m='<span class="no">Both systems lost:</span> no flow; the trapped fluid holds the surface (in a real aircraft a third system or a backup is required).';
   else if(blow)m='<span class="no">Blow-back:</span> the air load is bigger than the actuator force; the relief valve lets fluid out and the surface is pushed back towards neutral.';
   else if(Math.abs(spool)>.05)m=`Spool off-centre: pressure to one side, return from the other. The actuator moves the surface and the <b>feedback link</b> closes the valve as it gets there.`;
   else m=`Spool centred: ports closed, fluid trapped, surface held at the asked position.${!A||!B?' One system is enough to move it, with <b>half the force</b>.':''}`;
   say.innerHTML=m}
  const c=root.querySelector('#fp-c');
  const sI=U.slider(c,{label:'Pilot input',min:-10,max:10,step:1,val:0,on:v=>{inp=v}});
  const sL=U.slider(c,{label:'Aerodynamic load (speed)',min:0,max:120,step:5,val:load,on:v=>{load=v}});
  const sA=U.seg(c,{label:'Hydraulic system A',opts:[['1','On'],['0','Failed']],val:'1',on:v=>{A=v==='1'}});
  const sB=U.seg(c,{label:'Hydraulic system B',opts:[['1','On'],['0','Failed']],val:'1',on:v=>{B=v==='1'}});
  U.loop(dt=>{ph+=dt;spool=step(dt);draw()});
  const base=()=>{sA.set('1');sB.set('1');sL.set(20);sI.set(0);pos=0};
  return{
   input(v){base();U.later(()=>sI.set(v),300)},
   failA(){base();U.later(()=>sA.set('0'),300);U.later(()=>sI.set(7),1200);U.later(()=>sI.set(-5),3500)},
   blow(){base();sI.set(9);U.later(()=>sL.to(120,3000),1500);U.later(()=>sA.set('0'),5000)}
  };
 }
});
}
