/* 021-09-01 \u00b7 Electromagnetism and AC basics: EMF induced only by changing flux (relative motion), force on a
   current-carrying conductor, transformer (works only on AC), capacitive/inductive reactance vs frequency,
   power factor = true / apparent power, frequency in Hz. */
{
const U=ATPL.U;
ATPL.add({id:'e-induction',subj:'021',sub:'021-09-01',n:5,
 title:'Induction, transformers and AC: hertz, reactance, power factor',
 short:'A voltage is induced only when the magnetic flux changes; a transformer works on AC only; with a capacitor, higher frequency = more current; power factor = true / apparent power',
 weight:'~10%',
 expl:'Move a magnet through a coil and a voltage (<b>EMF</b>) appears, but only while the magnetic <b>flux is changing</b>: when either the magnet or the wire moves. Hold them still and it drops to zero. That is how generators work, and why a <b>transformer</b> (two coils on one iron core) only works with <b>AC</b>: AC keeps changing, so its flux keeps inducing a voltage in the second coil. The reverse also happens: a current in a wire sitting across a magnetic field feels a <b>force</b> (the motor principle). AC frequency is counted in <b>hertz</b>, cycles per second. A <b>capacitor</b> passes AC more easily at higher frequency; a coil (<b>inductor</b>) the opposite. When current and voltage are out of step, part of the power just swings back and forth: <b>power factor</b> = true power / apparent power.',
 traps:[
  {q:'An EMF is induced in a conductor when the magnetic flux linking it changes: the conductor moves in the field, or the field moves around the conductor. A constant DC in a still conductor induces nothing.',
   a:'Stop the magnet: the meter falls to zero even though the magnet is inside the coil.',show:s=>s.ind()},
  {q:'A current-carrying conductor placed across (perpendicular to) a magnetic field experiences a force.',
   a:'This is the motor principle. Reverse the current: the force reverses.',show:s=>s.motor()},
  {q:'Transformers work on electromagnetic induction, so only with AC. An AC wire also induces AC in a parallel wire nearby (hence screened/braided cables).',
   a:'<span class="no">Trap:</span> batteries, rectifiers and inverters are not induction devices. Feed DC: one pulse at switch-on, then nothing.',show:s=>s.xf()},
  {q:'Capacitor in an AC circuit, same voltage: increasing the frequency increases the current (capacitive reactance falls). With an inductor, current decreases.',
   a:'X\u1d04 = 1 / (2\u03c0fC), X\u029f = 2\u03c0fL.',show:s=>s.react()},
  {q:'Power factor = true power (W) / apparent power (VA). Frequency is measured in hertz = cycles per second.',
   a:'<span class="no">Trap:</span> reactive / true, cycles per minute, RPM.',show:s=>s.pf()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="in-f" viewBox="0 0 360 200" role="img" aria-label="Induction"></svg></div>
  <div class="kv" id="in-k"></div><p class="say" id="in-say"></p><div class="ctls" id="in-c"></div><div class="ctls" id="in-c2"></div>`;
  const f=root.querySelector('#in-f'),k=root.querySelector('#in-k'),say=root.querySelector('#in-say'),c2=root.querySelector('#in-c2');
  let mode='ind',spd=0,x=0,dir=1,emf=0,cur=1,src='AC',t=0,pulse=0,fr=400,el='C',pf=.8;
  function step(dt){t+=dt;
   if(mode==='ind'){x+=spd*dir*dt*60;if(x>60){x=60;dir=-1}if(x<-60){x=-60;dir=1}emf+=((spd*dir*(Math.abs(x)<45?1:.3))-emf)*Math.min(1,dt*8)}
   pulse=Math.max(0,pulse-dt*2)}
  function draw(){let s='';let m='';
   if(mode==='ind'){for(let i=0;i<7;i++)s+=`<ellipse cx="${150+i*12}" cy="100" rx="6" ry="36" style="fill:none;stroke:#c07a2c;stroke-width:3"/>`;
    s+=`<rect x="${165+x}" y="88" width="50" height="24" rx="3" style="fill:var(--bad)"/><rect x="${190+x}" y="88" width="25" height="24" style="fill:var(--cold)"/><text class="lbl2" x="${175+x}" y="104" style="fill:#fff">N</text><text class="lbl2" x="${200+x}" y="104" style="fill:#fff">S</text>`;
    s+=`<path d="M150 136 V170 H60 M234 136 V180 H60" style="fill:none;stroke:var(--ink);stroke-width:2"/><circle cx="60" cy="150" r="30" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><line x1="60" y1="150" x2="${60+26*Math.sin(emf*.9)}" y2="${150-26*Math.cos(emf*.9)}" style="stroke:var(--hot);stroke-width:3"/><text class="lbl2" x="60" y="112" text-anchor="middle">EMF</text>`;
    k.innerHTML=`<div><small>Magnet speed</small><b>${spd.toFixed(1)}</b></div><div><small>Induced EMF</small><b>${Math.abs(emf)<.05?'0':emf.toFixed(1)}<i>V</i></b></div><div><small>Flux</small><b>${spd>0?'changing':'steady'}</b></div>`;
    m=spd>0?'Magnet moving: the flux through the coil <b>changes</b>, an EMF is induced (it reverses with the direction of motion).':'Magnet still: the flux is <b>not changing</b>: <b>no EMF</b>, even with the magnet inside the coil.'}
   if(mode==='motor'){s+=`<rect x="60" y="40" width="60" height="120" style="fill:var(--bad)"/><rect x="240" y="40" width="60" height="120" style="fill:var(--cold)"/><text class="lbl" x="90" y="104" style="fill:#fff" text-anchor="middle">N</text><text class="lbl" x="270" y="104" style="fill:#fff" text-anchor="middle">S</text>`;
    for(let i=0;i<5;i++)s+=`<path d="M122 ${55+i*22} H238" style="stroke:var(--mute);stroke-dasharray:4 4"/>`;
    const off=cur*30*Math.min(1,(t%3)/1);s+=`<circle cx="180" cy="${100-off}" r="14" style="fill:var(--card);stroke:var(--ink);stroke-width:3"/>${cur>0?'<circle cx="180" cy="'+(100-off)+'" r="4" style="fill:var(--ink)"/>':'<path d="M173 '+(93-off)+' l14 14 M187 '+(93-off)+' l-14 14" style="stroke:var(--ink);stroke-width:3"/>'}<path d="M200 ${100-off} v${-cur*24}" style="stroke:var(--hot);stroke-width:4"/><text class="lbl2" x="206" y="${92-off-cur*12}">force</text>`;
    k.innerHTML=`<div><small>Current</small><b>${cur>0?'out of page':'into page'}</b></div><div><small>Field</small><b>N \u2192 S</b></div><div><small>Force</small><b>${cur>0?'up':'down'}</b></div>`;
    m='Current across the field lines: the conductor is <b>pushed</b> sideways. Reverse the current (or the field) and the force reverses.'}
   if(mode==='xf'){const ac=src==='AC';const v2=ac?Math.sin(t*6)*1:pulse;
    s+=`<rect x="140" y="40" width="80" height="120" rx="6" style="fill:none;stroke:var(--mute);stroke-width:14"/>`;
    for(let i=0;i<6;i++)s+=`<path d="M126 ${54+i*16} h28" style="stroke:#c07a2c;stroke-width:4"/>`;for(let i=0;i<3;i++)s+=`<path d="M206 ${70+i*24} h28" style="stroke:#c07a2c;stroke-width:4"/>`;
    s+=`<path d="M126 54 H60 V146 H126" style="fill:none;stroke:var(--ink);stroke-width:2"/><circle cx="60" cy="100" r="16" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl" x="60" y="105" text-anchor="middle">${ac?'~':'='}</text><text class="lbl2" x="40" y="30">primary ${ac?'115 V AC':'28 V DC'}</text>`;
    s+=`<path d="M234 70 H300 V118 H234" style="fill:none;stroke:var(--ink);stroke-width:2"/><circle cx="300" cy="94" r="14" style="fill:${Math.abs(v2)>.3?'#ffd24a':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="250" y="150">secondary</text>`;
    k.innerHTML=`<div><small>Primary</small><b>${ac?'AC':'DC'}</b></div><div><small>Secondary</small><b class="${ac?'':'dn'}">${ac?'AC out':pulse>.1?'pulse':'0 V'}</b></div><div><small>Turns ratio</small><b>2:1</b></div>`;
    m=ac?'AC keeps reversing, so the flux in the core keeps <b>changing</b> and induces AC in the secondary (here at half the voltage).':'DC: the flux changes only at switch-on (one pulse), then stays constant: <b>no output</b>.'}
   if(mode==='react'){const C=el==='C';const X=C?1/(2*Math.PI*fr*20e-6):2*Math.PI*fr*.02;const I=115/X;
    const W=300,H=120,X0=40,Y0=170;let p='';for(let q=50;q<=1000;q+=10){const xx=C?1/(2*Math.PI*q*20e-6):2*Math.PI*q*.02;const ii=115/xx;p+=(q===50?'M':'L')+(X0+(q-50)/950*W)+' '+(Y0-Math.min(1,ii/30)*H)}
    s+=`<path d="M${X0} ${Y0} H${X0+W} M${X0} ${Y0} V${Y0-H-10}" style="stroke:var(--ink)"/><path d="${p}" style="fill:none;stroke:var(--hot);stroke-width:3"/><circle cx="${X0+(fr-50)/950*W}" cy="${Y0-Math.min(1,I/30)*H}" r="7" style="fill:var(--cold)"/><text class="lbl2" x="${X0+W}" y="${Y0+16}" text-anchor="end">frequency \u2192</text><text class="lbl2" x="${X0+4}" y="${Y0-H-14}">current</text>`;
    k.innerHTML=`<div><small>Frequency</small><b>${fr}<i>Hz</i></b></div><div><small>Reactance</small><b>${X.toFixed(1)}<i>\u03a9</i></b></div><div><small>Current</small><b>${I.toFixed(1)}<i>A</i></b></div>`;
    m=C?'Capacitor: the faster the AC reverses, the less it opposes it: <b>higher frequency, more current</b>.':'Inductor (coil): the faster the AC changes, the more it fights back: <b>higher frequency, less current</b>.'}
   if(mode==='pf'){const ph=Math.acos(pf);let pv='',pi='';for(let q=0;q<=300;q+=5){const a=q/300*4*Math.PI;pv+=(q?'L':'M')+(30+q)+' '+(100-40*Math.sin(a));pi+=(q?'L':'M')+(30+q)+' '+(100-28*Math.sin(a-ph))}
    s+=`<path d="M30 100 H330" style="stroke:var(--line)"/><path d="${pv}" style="fill:none;stroke:var(--hot);stroke-width:3"/><path d="${pi}" style="fill:none;stroke:var(--cold);stroke-width:3"/><text class="lbl2" x="34" y="40" style="fill:var(--hot)">voltage</text><text class="lbl2" x="34" y="170" style="fill:var(--cold)">current (lagging ${Math.round(ph*180/Math.PI)}\u00b0)</text>`;
    const S=10;k.innerHTML=`<div><small>Apparent</small><b>${S}<i>kVA</i></b></div><div><small>True</small><b>${(S*pf).toFixed(1)}<i>kW</i></b></div><div><small>Power factor</small><b>${pf.toFixed(2)}</b></div>`;
    m=`Power factor = true / apparent = ${(S*pf).toFixed(1)} / ${S} = <b>${pf.toFixed(2)}</b>. The rest (reactive power, kVAR) only swings back and forth.`}
   f.innerHTML=s;say.innerHTML=m}
  const c=root.querySelector('#in-c');let ctl={};
  function controls(){c2.innerHTML='';ctl={};
   if(mode==='ind')ctl.v=U.slider(c2,{label:'Magnet speed',min:0,max:3,step:.1,val:spd,on:v=>{spd=v}});
   if(mode==='motor')ctl.i=U.seg(c2,{label:'Current direction',opts:[['1','Out of page'],['-1','Into page']],val:String(cur),on:v=>{cur=+v;t=0}});
   if(mode==='xf')ctl.s=U.seg(c2,{label:'Primary supply',opts:[['AC','AC'],['DC','DC']],val:src,on:v=>{src=v;if(v==='DC')pulse=1}});
   if(mode==='react'){ctl.e=U.seg(c2,{label:'Component',opts:[['C','Capacitor'],['L','Inductor']],val:el,on:v=>{el=v}});ctl.f=U.slider(c2,{label:'Frequency',min:50,max:1000,step:10,val:fr,fmt:v=>v+' Hz',on:v=>{fr=v}})}
   if(mode==='pf')ctl.p=U.slider(c2,{label:'Power factor',min:.5,max:1,step:.05,val:pf,fmt:v=>v.toFixed(2),on:v=>{pf=v}})}
  const sM=U.seg(c,{label:'Show',opts:[['ind','Induction'],['motor','Force on wire'],['xf','Transformer'],['react','Reactance'],['pf','Power factor']],val:mode,on:v=>{mode=v;controls()}});
  controls();
  U.loop(dt=>{step(dt);draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   ind(){clr();sM.set('ind');ctl.v.set(2);L(()=>ctl.v.set(0),3500)},
   motor(){clr();sM.set('motor');ctl.i.set('1');L(()=>ctl.i.set('-1'),3000)},
   xf(){clr();sM.set('xf');ctl.s.set('AC');L(()=>ctl.s.set('DC'),3000)},
   react(){clr();sM.set('react');ctl.e.set('C');ctl.f.set(50);L(()=>ctl.f.to(1000,2500),600);L(()=>{ctl.e.set('L');ctl.f.set(50);ctl.f.to(1000,2500)},4000)},
   pf(){clr();sM.set('pf');ctl.p.set(1);L(()=>ctl.p.to(.6,2500),600)}
  };
 }
});
}
