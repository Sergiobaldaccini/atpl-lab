/* 021-03-02 · Hydraulic accumulator: nitrogen pre-charge, gas-side gauge, stored volume (Boyle), damping,
   limited emergency source (brake applications), internal leak / gas leak faults. Indicative values. */
{
const U=ATPL.U;
const V0=10;// gas volume when bottomed (arbitrary units)
ATPL.add({id:'h-accu',subj:'021',sub:'021-03-02',n:3,
 title:'Accumulator: pre-charge, gauge and brake reserve',
 short:'Nitrogen pre-charge, what the gas gauge reads, stored fluid, damping pressure surges, limited number of brake applications, leaks at the gas valve',
 weight:'~14%',
 expl:'An accumulator is a strong bottle split in two by a <b>free piston</b> (or a rubber bladder/diaphragm). One side is filled with <b>nitrogen</b> at a <b>pre-charge</b> pressure (e.g. 1000 psi); the other side is connected to the hydraulic system. As long as system pressure is <b>below</b> the pre-charge, no fluid can enter and the gas gauge reads the <b>pre-charge</b>. Once system pressure is <b>higher</b>, fluid pushes the piston, squeezes the gas, and the two sides end up at the <b>same pressure</b>: the gas gauge reads <b>system pressure</b>. That squeezed gas is a spring: it <b>stores fluid under pressure</b>, <b>damps pressure surges</b>, and with the pumps off can give a <b>limited</b> amount of emergency power, for example a few brake applications.',
 traps:[
  {q:'Pre-charge 1000 psi, system pressurised to 3000 psi: the gas-side gauge reads 3000 psi.',
   a:'Gas and fluid are separated only by a free piston, so their pressures are equal. <span class="no">Trap:</span> 4000 (adding them) or 2000 (subtracting). Same logic: pre-charge 1000, system 1500 → 1500 psi.',
   show:s=>s.charge(1000,3000)},
  {q:'With the system depressurised, the gas gauge shows the pre-charge (the piston is bottomed).',
   a:'That is how the pre-charge is checked on the ground: system pressure released, read the gas gauge.',
   show:s=>s.charge(1000,0)},
  {q:'Purposes: store fluid under pressure, damp pressure fluctuations, act as a limited alternate source of pressure (brakes, emergency gear lowering on some types). Not a cooler, not the main source.',
   a:'The brake accumulator allows only a <b>limited</b> number of brake applications once the pumps are lost.',
   show:s=>s.brakes()},
  {q:'Hydraulic fluid (or an oily mist) at the gas charging valve = internal leak past the piston/bladder seal.',
   a:'Fluid has crossed into the gas side. <span class="no">Trap:</span> “normal”, “gas pressure too high”.',
   show:s=>s.fault('seal')},
  {q:'Nitrogen leak (low pre-charge): less fluid can be stored at useful pressure → fewer emergency brake applications, more frequent pump/ACOV cycling, pressure surges not damped.',
   a:'It does not make the system pressure too high and does not by itself lose hydraulic fluid.',
   show:s=>s.fault('gas')},
  {q:'The gas used is dry nitrogen (inert, no moisture, no fire risk with the oil).',
   a:'Never oxygen or ordinary compressed air.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ac2-f" viewBox="0 0 360 220" role="img" aria-label="Accumulator with gas and fluid sides"></svg></div>
  <div class="kv" id="ac2-k"></div><p class="say" id="ac2-say"></p><div class="ctls" id="ac2-c"></div>`;
  const f=root.querySelector('#ac2-f'),k=root.querySelector('#ac2-k'),say=root.querySelector('#ac2-say');
  let pre=1000,Psys=3000,pumps=true,apps=0,fault='none',vis=0,Vf=0;
  // gas volume: Vg = V0*pre/P if P>pre
  function equil(){const pe=fault==='gas'?pre*.35:pre;return Psys>pe?V0*(1-pe/Psys):0}
  function draw(){
   const pe=fault==='gas'?pre*.35:pre;
   const Vfl=Vf;const Pg=Vfl>0.001?pe*V0/(V0-Vfl):pe;
   const sysP=pumps?Psys:(Vfl>0.001?Pg:Math.min(Psys,0));
   const x0=60,w=150,y0=40,h=120;
   const fr=Vfl/V0;const px=x0+w*(1-fr);
   let s=`<rect x="${x0-8}" y="${y0-8}" width="${w+16}" height="${h+16}" rx="40" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/>`;
   s+=`<rect x="${x0}" y="${y0}" width="${px-x0}" height="${h}" rx="6" style="fill:var(--ip);opacity:${.18+.5*Math.min(1,Pg/3000)}"/>`;
   s+=`<rect x="${px+8}" y="${y0}" width="${Math.max(0,x0+w-px-8)}" height="${h}" style="fill:var(--hot);opacity:.45"/>`;
   s+=`<rect x="${Math.min(px,x0+w-8)}" y="${y0}" width="8" height="${h}" style="fill:var(--ink)"/>`;
   s+=`<text class="lbl" x="${Math.max(x0+30,(x0+px)/2)}" y="${y0+h/2}" text-anchor="middle">N₂</text>${fr>.08?`<text class="lbl" x="${(px+8+x0+w)/2}" y="${y0+h/2}" text-anchor="middle">fluid</text>`:''}`;
   // gas valve + gauge
   s+=`<line x1="${x0-8}" y1="${y0+h/2}" x2="30" y2="${y0+h/2}" style="stroke:var(--ink);stroke-width:3"/><circle cx="24" cy="${y0+h/2-30}" r="18" style="fill:var(--card);stroke:var(--ink)"/><line x1="24" y1="${y0+h/2-12}" x2="24" y2="${y0+h/2}" style="stroke:var(--ink);stroke-width:2"/><text class="lbl" x="24" y="${y0+h/2-26}" text-anchor="middle">${Math.round(Pg)}</text><text class="lbl2" x="6" y="${y0+h/2-56}">gas gauge</text>`;
   if(fault==='seal'){vis=Math.min(1,vis+.01);s+=`<circle cx="18" cy="${y0+h/2+14}" r="${3+vis*4}" style="fill:var(--hot)"/><text class="lbl2" x="8" y="${y0+h/2+38}" style="fill:var(--bad)">fluid at gas valve!</text>`}
   // system line
   s+=`<path d="M${x0+w+8} ${y0+h/2} H330 V200" style="fill:none;stroke:${sysP>100?'var(--hot)':'var(--mute)'};stroke-width:5"/><text class="lbl2" x="250" y="${y0+h/2-8}">to system / brakes</text>`;
   s+=`<rect x="288" y="176" width="64" height="30" rx="6" style="fill:${pumps?'var(--good)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="320" y="195" text-anchor="middle" style="fill:${pumps?'#fff':'var(--mute)'}">pumps ${pumps?'ON':'OFF'}</text>`;
   s+=`<text class="lbl2" x="${x0}" y="${y0+h+30}">pre-charge ${pre} psi${fault==='gas'?' → leaked to '+Math.round(pe):''}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>System pressure</small><b>${U.fmtN(Math.round(sysP))}<i>psi</i></b></div><div><small>Gas gauge</small><b>${U.fmtN(Math.round(Pg))}<i>psi</i></b></div><div><small>Stored fluid</small><b>${Math.round(fr*100)}<i>%</i></b></div>`;
   say.innerHTML=fault==='seal'?'<span class="no">Internal leak</span>: the piston seal lets fluid into the gas side; it shows up at the gas charging valve.'
    :!pumps?(apps?`Pumps off: ${apps} brake application${apps>1?'s':''} used. ${Pg>=1000&&Vfl>.3?'Each one takes fluid out and the gas expands, so pressure drops.':'<span class="no">No useful pressure left</span>: no more braking from the accumulator.'}${fault==='gas'?' With a low pre-charge the pressure collapses after <b>fewer</b> applications.':''}`:'Pumps off: the accumulator alone holds the pressure. Press “brake” to use it.')
    :Psys<=pe?`System pressure (${Psys}) is <b>below the pre-charge</b>: no fluid can enter. Gas gauge reads the pre-charge, ${Math.round(pe)} psi.`
    :`System ${Psys} psi > pre-charge: fluid has squeezed the gas until both sides are equal. Gas gauge reads <b>${Psys} psi</b>, not ${Psys}+${Math.round(pe)}.`}
  const c=root.querySelector('#ac2-c');
  const sPre=U.slider(c,{label:'Nitrogen pre-charge',min:500,max:2000,step:100,val:pre,fmt:v=>v+' psi',on:v=>{pre=v}});
  const sP=U.slider(c,{label:'System pressure from pumps',min:0,max:3000,step:100,val:Psys,fmt:v=>v+' psi',on:v=>{Psys=v}});
  const sPm=U.seg(c,{label:'Hydraulic pumps',opts:[['1','Running'],['0','Lost']],val:'1',on:v=>{pumps=v==='1';apps=0}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn red">Brake (one application)</button>';c.appendChild(bt);
  let weak=false;
  const brake=()=>{if(pumps){U.toast('Pumps running: the pumps refill whatever the brakes use.');return}const pe=fault==='gas'?pre*.35:pre;const Pg=Vf>.001?pe*V0/(V0-Vf):pe;if(Pg<1000){weak=true;U.toast('Pressure below about 1000 psi: no useful braking left.');return}apps++;Vf=Math.max(0,Vf-V0*.12)};
  bt.firstChild.addEventListener('click',brake);
  const sF=U.seg(c,{label:'Fault',opts:[['none','None'],['seal','Piston seal leak'],['gas','Nitrogen leak']],val:'none',on:v=>{fault=v;vis=0}});
  U.loop(dt=>{if(pumps){const e=equil();Vf+=(e-Vf)*Math.min(1,dt*3)}draw()});
  const base=()=>{sF.set('none');sPm.set('1');apps=0;weak=false};
  return{
   charge(a,b){base();sPre.set(a);sP.set(b===0?3000:0);U.later(()=>sP.to(b,2200),600)},
   brakes(){base();sPre.set(1000);sP.set(3000);U.later(()=>sPm.set('0'),1200);for(let i=0;i<8;i++)U.later(brake,2400+i*900)},
   fault(t){base();sPre.set(1000);sP.set(3000);U.later(()=>sF.set(t),900);if(t==='gas'){U.later(()=>sPm.set('0'),3200);for(let i=0;i<4;i++)U.later(brake,4200+i*900)}}
  };
 }
});
}
