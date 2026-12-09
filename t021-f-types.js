/* 021-05 · Manual (reversible), power-assisted (reversible) and fully powered (irreversible) flight controls.
   Stick force, feedback of aerodynamic hinge moment, artificial feel, hydraulic loss, gust lock. Indicative values. */
{
const U=ATPL.U;
const MODE={man:'Manual (reversible)',ass:'Power-assisted (reversible)',full:'Fully powered (irreversible)'};
ATPL.add({id:'f-types',subj:'021',sub:'021-05',n:1,
 title:'Reversible vs irreversible controls',
 short:'Manual, power-assisted and fully powered controls: who carries the hinge moment, what the pilot feels, artificial feel, hydraulic failure, gust locks',
 weight:'~15%',
 expl:'Air pushing on a deflected surface creates a <b>hinge moment</b> that tries to blow it back to neutral. In a <b>manual</b> system the pilot carries all of it through cables and rods, so he <b>feels</b> the air loads: the system is <b>reversible</b> (a gust on the surface moves the stick too). In a <b>power-assisted</b> system a hydraulic jack works <b>in parallel</b> with the pilot and carries most of the load, but part still comes back to the stick: still reversible. In a <b>fully powered</b> system the jack is <b>in series</b>: the pilot only moves a small valve, nothing comes back, the system is <b>irreversible</b> and needs an <b>artificial feel</b> unit so the pilot does not overcontrol.',
 traps:[
  {q:'Reversible = aerodynamic forces on the surface are fed back to the pilot’s controls. Irreversible = no feedback at all.',
   a:'<span class="no">Trap:</span> “reversible = the pilot feels nothing” or “reversible = it has a backup”. Push the surface with a gust in each mode and watch the stick.',
   show:s=>s.gust()},
  {q:'Power-assisted (partially powered): the actuator works in parallel with the pilot, the pilot still feels a part of the load → reversible.',
   a:'<span class="no">Trap:</span> “partially powered = irreversible” or “only half of the controls are powered”.',
   show:s=>s.mode('ass',250)},
  {q:'Fully powered (irreversible) controls need an artificial feel unit, because no aerodynamic load reaches the stick.',
   a:'Switch the feel unit off: the stick force is zero at any speed, and the pilot could overstress the aircraft without noticing.',
   show:s=>s.feel()},
  {q:'Manual controls are acceptable only when the aerodynamic hinge moments stay within the pilot’s physical strength (helped by aerodynamic balance and tabs).',
   a:'Raise the speed in manual mode: the stick force grows with dynamic pressure (with V²).',
   show:s=>s.mode('man',320)},
  {q:'Parked, powered down, rudder hard over but pedals centred: only possible with irreversible (powered) controls.',
   a:'In a reversible system the pedals would follow the rudder, because they are rigidly linked.',
   show:s=>s.parked()},
  {q:'Gust lock: reversible (manual) controls need one, to stop wind slamming the surfaces on the ground. It must be designed so that take-off with it engaged is prevented (e.g. it blocks the thrust levers). Never used in flight.',
   a:'Irreversible controls are held and damped by the hydraulic actuators, so a separate gust lock is not essential.',
   show:s=>s.gust()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ft-f" viewBox="0 0 360 190" role="img" aria-label="Control column, linkage and elevator"></svg></div>
  <div class="kv" id="ft-k"></div><p class="say" id="ft-say"></p><div class="ctls" id="ft-c"></div>`;
  const f=root.querySelector('#ft-f'),k=root.querySelector('#ft-k'),say=root.querySelector('#ft-say');
  let M='full',ias=250,cmd=0,hyd=true,feel=true,gust=0,gustT=0,surf=0,stick=0,parked=false;
  function calc(){
   const q=(ias/250)**2; // dynamic pressure, normalised
   let tgt=cmd, force=0, held='';
   const hm=q*Math.abs(cmd)/10; // hinge moment (relative)
   if(M==='man'){tgt=cmd;force=hm*60}
   if(M==='ass'){tgt=cmd;force=hyd?hm*60*.2:hm*60}
   if(M==='full'){if(hyd){tgt=cmd;force=feel?q*Math.abs(cmd)/10*14:0}else{tgt=surf;held='lock';force=0}}
   if(parked){force=0}
   return{tgt,force,q}}
  function draw(){
   const r=calc();
   // gust effect
   let g=gust;
   let sTarget=r.tgt, stTarget=cmd;
   if(g){if(M==='full'&&(hyd||parked)){sTarget=parked?r.tgt+g*.15:r.tgt}else{sTarget=r.tgt+g;stTarget=cmd+g}}
   if(parked&&M==='full')sTarget=surf+(g?g*.02:0);
   surf+=(sTarget-surf)*.12;stick+=(stTarget-stick)*.12;
   const sa=surf*2.2,ca=stick*1.4;
   let s=`<line x1="20" y1="170" x2="340" y2="170" style="stroke:var(--line);stroke-width:2"/>`;
   // column
   s+=`<g transform="rotate(${ca} 40 165)"><line x1="40" y1="165" x2="40" y2="70" style="stroke:var(--ink);stroke-width:6;stroke-linecap:round"/><rect x="26" y="60" width="28" height="14" rx="5" style="fill:var(--ink)"/></g><text class="lbl2" x="16" y="186">control column</text>`;
   // linkage
   const lx=40+Math.sin(ca*Math.PI/180)*-60;
   s+=`<line x1="${lx}" y1="120" x2="${M==='man'?262:M==='ass'?262:150}" y2="120" style="stroke:var(--mute);stroke-width:3"/>`;
   if(M==='full'){s+=`<rect x="150" y="104" width="44" height="32" rx="4" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5"/><text class="lbl2" x="152" y="100">valve</text><rect x="196" y="110" width="56" height="20" style="fill:${hyd?'var(--hot)':'var(--mute)'};opacity:.45;stroke:var(--ink)"/><text class="lbl2" x="196" y="146">jack (in series)</text><line x1="252" y1="120" x2="262" y2="120" style="stroke:var(--ink);stroke-width:4"/>`;
    if(feel)s+=`<path d="M90 120 l0 22 ${[0,1,2,3,4].map(i=>`l${i%2?8:-8} 5`).join(' ')} l0 6" style="fill:none;stroke:var(--cold);stroke-width:2"/><text class="lbl2" x="100" y="160" style="fill:var(--cold)">feel unit</text>`}
   if(M==='ass'){s+=`<rect x="170" y="70" width="70" height="18" style="fill:${hyd?'var(--hot)':'var(--mute)'};opacity:.45;stroke:var(--ink)"/><line x1="240" y1="79" x2="262" y2="112" style="stroke:var(--ink);stroke-width:3"/><line x1="170" y1="79" x2="160" y2="120" style="stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="170" y="62">jack (in parallel)</text>`}
   // elevator
   s+=`<path d="M200 165 L262 158 L262 182 Z" style="fill:var(--card);stroke:var(--ink)"/><g transform="rotate(${sa} 262 170)"><path d="M262 160 L330 168 L330 172 L262 180 Z" style="fill:var(--ip)"/></g><line x1="262" y1="120" x2="262" y2="160" style="stroke:var(--mute);stroke-width:3"/><text class="lbl2" x="300" y="150">elevator</text>`;
   if(g)s+=`<text class="lbl" x="350" y="${g>0?120:40}" text-anchor="end" style="fill:var(--cold)">gust ${g>0?'▼':'▲'}</text>`;
   if(parked)s+=`<text class="lbl" x="350" y="30" text-anchor="end" style="fill:var(--mute)">PARKED · POWER OFF</text>`;
   f.innerHTML=s;
   const F=r.force;
   k.innerHTML=`<div><small>Stick force</small><b>${Math.round(F)}<i>daN</i></b></div><div><small>Surface</small><b>${surf.toFixed(0)}<i>°</i></b></div><div><small>Feedback</small><b style="font-size:17px" class="${M==='full'?'dn':'up'}">${M==='full'?'NONE':'YES'}</b></div>`;
   let m='';
   if(parked)m=M==='full'?'Powered down: the rudder/elevator can sit deflected while the controls stay <b>centred</b>: no rigid link back to the cockpit.':'Powered down, reversible: surface and controls are rigidly linked; the wind moves both → <b>gust lock</b> needed.';
   else if(g&&M!=='full')m='The gust deflects the surface and the <b>stick moves too</b>: aerodynamic loads are fed back → <b>reversible</b>.';
   else if(g)m='The gust pushes the surface but the jack holds it: the stick does <b>not</b> move → <b>irreversible</b>.';
   else if(M==='full'&&!hyd)m='<span class="no">No hydraulic pressure:</span> the valve cannot move the jack; the trapped fluid holds the surface. Control depends on <b>other hydraulic systems</b> (or a mechanical backup).';
   else if(M==='full')m=feel?'The pilot only moves a valve. The force he feels comes from the <b>artificial feel</b> unit (grows with deflection and speed).':'<span class="no">Feel unit off:</span> zero stick force at any speed: easy to overcontrol and overstress.';
   else if(M==='ass')m=hyd?'The jack carries most of the hinge moment (here 80 %); the pilot still feels the rest → <b>reversible</b>.':'Hydraulics lost: the system becomes manual: the pilot now carries the <b>whole</b> load (heavy, but still works).';
   else m='The pilot carries the whole hinge moment: stick force ∝ dynamic pressure × deflection. Fine for small/slow aircraft only.';
   say.innerHTML=`<b>${MODE[M]}</b>: ${m}`}
  const c=root.querySelector('#ft-c');
  const sM=U.seg(c,{label:'System',opts:Object.entries(MODE),val:M,on:v=>{M=v}});
  const sI=U.slider(c,{label:'Indicated airspeed',min:80,max:350,step:5,val:ias,fmt:v=>v+' kt',on:v=>{ias=v}});
  const sC=U.slider(c,{label:'Pilot input (column)',min:-10,max:10,step:1,val:cmd,fmt:v=>(v>0?'push ':v<0?'pull ':'')+Math.abs(v),on:v=>{cmd=v}});
  const sH=U.seg(c,{label:'Hydraulic pressure',opts:[['1','On'],['0','Lost']],val:'1',on:v=>{hyd=v==='1'}});
  const sF=U.seg(c,{label:'Artificial feel unit (irreversible only)',opts:[['1','On'],['0','Off']],val:'1',on:v=>{feel=v==='1'}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Gust on the surface</button><button type="button" class="btn">Park / power off</button>';c.appendChild(bt);
  const doGust=()=>{gust=8;U.later(()=>gust=-6,900);U.later(()=>gust=0,1800)};
  bt.children[0].addEventListener('click',doGust);
  bt.children[1].addEventListener('click',()=>{parked=!parked;bt.children[1].textContent=parked?'Unpark':'Park / power off'});
  U.loop(()=>draw());
  const reset=()=>{parked=false;bt.children[1].textContent='Park / power off';sH.set('1');sF.set('1');sC.set(0)};
  return{
   mode(m,v){reset();sM.set(m);sI.set(v);sC.to(6,1200)},
   gust(){reset();sM.set('man');U.later(doGust,300);U.later(()=>{sM.set('full');doGust()},3000)},
   feel(){reset();sM.set('full');sI.set(300);sC.to(6,1000);U.later(()=>sF.set('0'),2500)},
   parked(){reset();sM.set('full');sC.set(0);surf=0;U.later(()=>{parked=true;bt.children[1].textContent='Unpark';surf=9},500)}
  };
 }
});
}
