/* 021-11-02 · Diffuser and combustion chamber. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'combustione',subj:'021',sub:'021-11-02',n:5,
 title:'Diffuser and combustion chamber',
 short:'Why the air is slowed down, swirl vanes, air distribution, can vs annular, igniters, drain valve',
 weight:'~11%',
 expl:'Air leaves the compressor far too fast for a flame to survive (a flame burns forward at only a few tens of m/s). The <b>diffuser</b>, a divergent duct between compressor and combustor, slows it down and raises its static pressure with minimum loss of total pressure. In the flame tube only part of the air (primary air, through the <b>swirl vanes</b>) burns with the fuel; the swirl creates a slow recirculating zone that holds the flame and mixes fuel and air. The rest (secondary and dilution air) cools the flame tube and brings the gas temperature down to what the turbine can take. The goal: <b>maximum temperature rise with minimum pressure loss</b>.',
 traps:[
  {q:'Diffuser: reduces velocity and increases static pressure (minimum total pressure loss).',
   a:'Purpose: keep the flame from being blown out by too high a velocity (too high dynamic pressure). <span class="no">Trap:</span> “increase total pressure”, “decrease static pressure”, “increase velocity”, “reduce temperature”.',
   show:s=>s.diff()},
  {q:'Swirl vanes: reduce the axial flow speed to stabilise the flame, and swirl the air to mix fuel and air.',
   a:'They do <b>not</b> increase the air pressure at the fuel nozzles. The axial velocity is lowest (not highest) behind the swirl vanes.',
   show:s=>s.swirl()},
  {q:'Combustion chamber purpose: an optimal increase in temperature with a minimum loss of pressure.',
   a:'Pressure stays almost constant (drops slightly); it never increases downstream. Highest gas temperature is in the primary zone, not at the outlet. Secondary air cools the flame tube.',
   show:s=>s.air()},
  {q:'Annular combustor: more even temperature (thermal load) on the HP turbine, shorter and lighter, best efficiency, fewer igniters.',
   a:'Can-annular and can types are heavier and less uniform. The annular type with a single continuous flame tube achieves the highest thermal efficiency.',
   show:s=>s.type('ann')},
  {q:'Can-type combustors: usually only two igniters, because the cans are interconnected.',
   a:'The flame spreads from the lit cans to the others through interconnector (flame propagation) tubes. <span class="no">Trap:</span> “each chamber has its own igniter”.',
   show:s=>s.type('can')},
  {q:'Drain valve: removes unburned fuel from the combustion chamber, preventing a wet start.',
   a:'After a failed start the fuel left in the chamber drains out, so it is not ignited all at once at the next attempt (torching, overtemperature).',
   show:s=>s.wet()},
  {q:'Combustion is continuous: ignition is only needed for start (and continuous ignition in heavy rain, icing, turbulence).',
   a:'Once lit, the flame sustains itself. Pilots switch continuous ignition on to protect against flame-out in heavy precipitation, severe turbulence or icing.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="cb-f" viewBox="0 0 360 170" role="img" aria-label="Diffuser and flame tube"></svg></div>
  <div class="kv" id="cb-kv"></div>
  <p class="say" id="cb-say"></p>
  <div class="ctls" id="cb-c"></div>
  <div class="card"><h3>Chamber layout (front view)</h3><div class="fig"><svg id="cb-t" viewBox="0 0 360 190" aria-label="Chamber layout"></svg></div><p class="legend" id="cb-tl"></p><div class="ctls" id="cb-tc"></div></div>`;
  const f=root.querySelector('#cb-f'),kv=root.querySelector('#cb-kv'),say=root.querySelector('#cb-say');
  let dif='on',sw='on',wet=0,ph=0;
  const parts=Array.from({length:40},()=>({x:Math.random(),y:Math.random()*2-1,k:Math.random()}));
  function state(){const vIn=dif==='on'?30:150,flame=vIn<45&&sw==='on'?'stable':vIn<45?'unstable':'blown out';return{vIn,flame}}
  function draw(){const st=state();let s='';
   // diffuser 20-90, flame tube 100-300
   s+=`<path d="M20 70 L90 50 L330 50 L330 120 L90 120 L20 100" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
   s+=`<rect x="105" y="66" width="200" height="38" rx="14" style="fill:none;stroke:var(--mute);stroke-width:2;stroke-dasharray:${dif==='on'?'none':'none'}"/>`;
   [150,190,235,270].forEach((x,i)=>{s+=`<line x1="${x}" y1="58" x2="${x}" y2="66" style="stroke:var(--cold);stroke-width:2"/><line x1="${x}" y1="104" x2="${x}" y2="112" style="stroke:var(--cold);stroke-width:2"/>`});
   s+=`<path d="M105 76 l-8 -4 M105 94 l-8 4" style="stroke:var(--ip);stroke-width:3"/><circle cx="110" cy="85" r="3.5" style="fill:var(--hot)"/>`;
   if(st.flame!=='blown out'){const a=st.flame==='stable'?1:.45+.4*Math.abs(Math.sin(ph*7));s+=`<path d="M112 85 Q140 ${66+4*Math.sin(ph*5)} 178 85 Q140 ${104-4*Math.sin(ph*5)} 112 85Z" fill="#ff8a2a" opacity="${a.toFixed(2)}"/><path d="M116 85 Q135 77 158 85 Q135 93 116 85Z" fill="#ffd27a" opacity="${a.toFixed(2)}"/>`}
   else s+=`<text class="lbl" x="140" y="89" style="fill:var(--bad)">FLAME-OUT</text>`;
   if(wet>0)s+=`<path d="M150 104 Q200 ${104-wet*6} 260 104Z" style="fill:var(--ip);opacity:.6"/><text class="lbl2" x="205" y="140" text-anchor="middle">unburned fuel</text>`;
   s+=`<rect x="200" y="120" width="12" height="${8+(wet>0?6:0)}" style="fill:var(--mute)"/><text class="lbl2" x="216" y="132">drain valve</text>`;
   parts.forEach(p=>{const sp=p.x<.25?(dif==='on'?150-120*p.x/.25:150):p.x<.5&&p.k<.2?st.vIn*.3:st.vIn;p.x+=ph>0?0:0;
    const X=20+p.x*310;let Y;if(p.x<.25)Y=85+p.y*(15+20*p.x/.25*(dif==='on'?1:.1));else if(p.k<.2)Y=85+p.y*14;else if(p.k<.4)Y=85+p.y*17;else Y=p.y>0?110+p.y*7:60+p.y*7;
    s+=`<circle cx="${X.toFixed(1)}" cy="${Y.toFixed(1)}" r="2.4" style="fill:var(${p.x>.5&&p.k<.4?'--hot':'--cold'})"/>`});
   s+=`<text class="lbl2" x="20" y="160">diffuser</text><text class="lbl2" x="110" y="40">primary (swirl)</text><text class="lbl2" x="210" y="40">secondary / dilution</text><text class="lbl2" x="300" y="160" text-anchor="end">→ turbine</text>`;
   f.innerHTML=s;
   kv.innerHTML=`<div><small>Air speed at flame</small><b class="${st.vIn>45?'dn':''}">${st.vIn}<i>m/s</i></b></div><div><small>Flame</small><b class="${st.flame!=='stable'?'dn':'up'}" style="font-size:18px">${st.flame}</b></div><div><small>Primary zone</small><b>~2000<i>°C</i></b></div>`;
  }
  function sayIt(){const st=state();say.innerHTML=dif!=='on'?'<b>No diffuser:</b> air reaches the flame at compressor exit speed (~150 m/s), far faster than the flame can burn forward: <span class="no">flame blown out</span>.':sw!=='on'?'Diffuser slows the air, but <b>without swirl vanes</b> there is no slow recirculation zone to anchor the flame and mixing is poor: unstable flame.':'Diffuser slows the air (velocity ↓, static pressure ↑). Swirl vanes create a slow recirculating zone: <b>stable flame, good mixing</b>. About 20% of the air burns; the rest cools the flame tube and dilutes the gas before the turbine.'}
  const c=root.querySelector('#cb-c');
  const sD=U.seg(c,{label:'Diffuser',opts:[['on','Fitted'],['off','Removed']],val:dif,on:v=>{dif=v;sayIt()}});
  const sS=U.seg(c,{label:'Swirl vanes',opts:[['on','Fitted'],['off','Removed']],val:sw,on:v=>{sw=v;sayIt()}});
  const wb=document.createElement('button');wb.type='button';wb.className='btn';wb.textContent='Simulate a failed start (wet start)';c.appendChild(wb);
  wb.addEventListener('click',()=>api.wet());
  sayIt();
  U.loop(dt=>{ph+=dt;const st=state();parts.forEach(p=>{const sp=p.x<.25?(dif==='on'?150-110*p.x/.25:150):(p.k<.2&&sw==='on'?st.vIn*.5:st.vIn+20);p.x+=dt*sp/700;if(p.x>1){p.x=0;p.y=Math.random()*2-1}});draw()});
  /* layout */
  const tsv=root.querySelector('#cb-t'),tl=root.querySelector('#cb-tl');let L='ann';
  const INFO={can:'<b>Can (multiple chambers):</b> separate flame tubes, each in its own casing; interconnectors carry the flame, so usually only 2 igniters. Heavy, less uniform outlet temperature.',
   canann:'<b>Can-annular:</b> separate flame tubes inside one common annular casing; interconnectors; 2 igniters.',
   ann:'<b>Annular:</b> one continuous flame tube all round the engine. Shortest and lightest, most even temperature on the HP turbine, highest efficiency, fewest igniters.'};
  function lay(){const cx=180,cy=95;let s=`<circle cx="${cx}" cy="${cy}" r="88" style="fill:none;stroke:var(--ink);stroke-width:2"/><circle cx="${cx}" cy="${cy}" r="30" style="fill:var(--mute);opacity:.4"/>`;
   if(L==='ann')s+=`<circle cx="${cx}" cy="${cy}" r="58" style="fill:none;stroke:#ff8a2a;stroke-width:30;opacity:.75"/>`;
   else{for(let i=0;i<8;i++){const a=i*45*Math.PI/180,x=cx+58*Math.cos(a),y=cy+58*Math.sin(a);s+=`<circle cx="${x}" cy="${y}" r="14" style="fill:#ff8a2a;opacity:.8"/>`;if(L==='can')s+=`<circle cx="${x}" cy="${y}" r="20" style="fill:none;stroke:var(--ink);stroke-width:1.5"/>`;
     const b=(i+.5)*45*Math.PI/180;s+=`<circle cx="${cx+58*Math.cos(b)}" cy="${cy+58*Math.sin(b)}" r="3" style="fill:var(--ink)"/>`}
    if(L==='canann')s+=`<circle cx="${cx}" cy="${cy}" r="80" style="fill:none;stroke:var(--ink);stroke-width:1.5"/><circle cx="${cx}" cy="${cy}" r="38" style="fill:none;stroke:var(--ink);stroke-width:1.5"/>`}
   [[-60],[60]].forEach(([dx])=>{s+=`<path d="M${cx+dx} ${cy-58} l-5 -16 h10z" style="fill:var(--ip)"/>`});
   s+=`<text class="lbl2" x="12" y="182">▲ igniters (2)${L!=='ann'?' · ● interconnectors':''}</text>`;tsv.innerHTML=s;tl.innerHTML=INFO[L]}
  const sL=U.seg(root.querySelector('#cb-tc'),{opts:[['can','Can'],['canann','Can-annular'],['ann','Annular']],val:L,on:v=>{L=v;lay()}});lay();
  const api={
   diff(){sS.set('on');sD.set('off');U.later(()=>sD.set('on'),2200)},
   swirl(){sD.set('on');sS.set('off');U.later(()=>sS.set('on'),2200)},
   air(){sD.set('on');sS.set('on')},
   type(t){sL.set(t);U.later(()=>tsv.scrollIntoView({behavior:'smooth',block:'center'}),300)},
   wet(){sD.set('on');sS.set('on');say.innerHTML='<b>Failed start:</b> fuel sprayed but no light-up, so fuel collects in the chamber. The <b>drain valve</b> lets it out; otherwise the next start would ignite it all at once (wet start, torching, overtemperature).';U.tween(0,1,900,v=>wet=v,()=>U.later(()=>U.tween(1,0,1800,v=>wet=v,()=>sayIt()),1500))}
  };
  return api;
 }
});
}
