/* 021-02 · Flutter: coupled bending and torsion, control surface mass balance, stiffness, speed. Qualitative model. */
{
const U=ATPL.U;
ATPL.add({id:'s-flutter',subj:'021',sub:'021-02',n:3,
 title:'Flutter and mass balancing',
 short:'Bending + torsion, aileron lag with the centre of gravity behind the hinge, mass balance in front of the hinge, stiffness, speed limits',
 weight:'~10%',
 expl:'<b>Flutter</b> is a self-feeding vibration: the wing <b>bends</b> and <b>twists</b>, and the aerodynamic forces produced by that movement push it even further, cycle after cycle, until something breaks. It happens when the forcing frequency matches the natural frequency of the structure, typically above a certain speed. A control surface whose <b>centre of gravity is behind the hinge</b> lags behind the wing’s motion, and its deflection feeds the oscillation. A <b>balance mass in front of the hinge</b> moves the CG forward so the surface stays put; a <b>stiff</b> structure and respecting the <b>speed limits</b> do the rest.',
 traps:[
  {q:'Flutter needs two deformations together: BENDING and TORSION.',
   a:'<span class="no">Trap:</span> “elongation”, “shearing”.',
   show:s=>s.run(330,1,'none')},
  {q:'Control surface flutter is prevented by HIGH stiffness and a balance mass IN FRONT of the hinge line.',
   a:'<span class="no">Trap:</span> “low stiffness”, “mass behind the hinge”, “below/above the hinge”, “trim tabs” or “balance tabs”. Mass balancing is used to prevent flutter, not to change stick forces.',
   show:s=>s.fix()},
  {q:'With the aileron CG behind the hinge: wing bending UP → aileron lags DOWN; wing bending DOWN → aileron lags UP. Either way it feeds the motion.',
   a:'Aileron down adds lift when the wing is already going up, aileron up removes lift when the wing is going down.',
   show:s=>s.slow()},
  {q:'Flutter occurs when the forcing frequency equals the natural frequency; it is avoided by staying within the speed limits, especially in turbulence.',
   a:'If flutter starts: reduce IAS (do not hold it constant). Resistance to flutter increases with stiffness, not with flexibility.',
   show:s=>s.run(330,1,'none')},
  {q:'Wing flutter can be prevented by locating mass in front of the wing’s torsion axis.',
   a:'Engines on pylons ahead of the wing do exactly this.',
   show:s=>s.fix()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fl-f" viewBox="0 0 360 200" role="img" aria-label="Wing section with aileron"></svg></div>
  <div class="kv" id="fl-k"></div><p class="say" id="fl-say"></p><div class="ctls" id="fl-c"></div>`;
  const f=root.querySelector('#fl-f'),k=root.querySelector('#fl-k'),say=root.querySelector('#fl-say');
  let ias=250,stiff=1,bal='none',A=0,t=0,slow=1,failed=false;
  const Vf=()=>280*Math.sqrt(stiff)*(bal==='front'?1.7:1);
  function draw(){const w=7,h=A*Math.sin(w*t),acc=-A*Math.sin(w*t),dl=bal==='front'?0:A*Math.sin(w*t)*-1.0*-1;// aileron down + when wing accelerating up
   const del=bal==='front'?0:-0.9*Math.sin(w*t)*A;const y=100-60*h,tw=-12*A*Math.cos(w*t);
   let s=`<line x1="10" y1="100" x2="350" y2="100" style="stroke:var(--mute);stroke-dasharray:4 4"/><text class="lbl2" x="12" y="94">neutral</text>`;
   s+=`<g transform="translate(0 ${y-100}) rotate(${tw} 150 100)"><path d="M60 100 Q80 86 150 88 L220 95 L220 105 L150 108 Q80 112 60 100Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/>`;
   s+=`<g transform="rotate(${del*30} 222 100)"><path d="M222 95 L290 100 L222 105Z" style="fill:var(--hot)"/>${bal==='front'?'<circle cx="208" cy="100" r="7" style="fill:var(--ink)"/><line x1="208" y1="100" x2="222" y2="100" style="stroke:var(--ink);stroke-width:3"/>':''}<circle cx="${bal==='front'?218:250}" cy="100" r="3.5" style="fill:var(--ip)"/></g><circle cx="222" cy="100" r="3" style="fill:var(--ink)"/></g>`;
   s+=`<text class="lbl2" x="10" y="190">purple dot = aileron centre of gravity · black dot = hinge</text>`;
   if(failed)s+=`<text class="lbl" x="180" y="30" text-anchor="middle" style="fill:var(--bad)">STRUCTURAL FAILURE</text>`;
   f.innerHTML=s;
   const vel=Math.cos(w*t);k.innerHTML=`<div><small>IAS / flutter speed</small><b class="${ias>Vf()?'dn':''}">${ias} / ${Math.round(Vf())}<i>kt</i></b></div><div><small>Oscillation</small><b class="${A>.3?'dn':''}">${Math.round(A*100)}<i>%</i></b></div><div><small>Mass balance</small><b style="font-size:16px">${bal==='front'?'in front of hinge':'none (CG aft)'}</b></div>`;
   if(A>.02&&bal!=='front')say.innerHTML=vel>0?'Wing moving <b>up</b>: the aileron (CG behind the hinge) lags <b>down</b> → more lift → pushes the wing further up.':'Wing moving <b>down</b>: the aileron lags <b>up</b> → less lift → pushes the wing further down.';
   else if(A>.02)say.innerHTML='Mass-balanced aileron: it does not lag, so it does not feed the motion. The oscillation dies out.';
   else say.innerHTML='Press <b>Gust</b> to disturb the wing.'}
  const c=root.querySelector('#fl-c');
  const sV=U.slider(c,{label:'Indicated airspeed',min:150,max:400,step:5,val:ias,fmt:v=>v+' kt',on:v=>{ias=v}});
  const sK=U.slider(c,{label:'Structural stiffness',min:.6,max:1.6,step:.05,val:stiff,fmt:v=>v<.85?'low':v>1.25?'high':'normal',on:v=>{stiff=v}});
  const sB=U.seg(c,{label:'Aileron',opts:[['none','No balance mass (CG behind hinge)'],['front','Balance mass in front of hinge']],val:bal,on:v=>{bal=v}});
  const sS=U.seg(c,{label:'Speed',opts:[['1','Normal'],['0.3','Slow motion']],val:'1',on:v=>{slow=+v}});
  const gb=document.createElement('button');gb.type='button';gb.className='btn';gb.textContent='Gust';gb.addEventListener('click',()=>{failed=false;A=Math.max(A,.25)});c.appendChild(gb);
  U.loop(dt=>{t+=dt*slow;if(!failed){const g=(ias-Vf())/Vf()*2.2;A=Math.max(0,A*Math.exp(g*dt*slow)-(ias<Vf()?.02*dt*slow:0));if(A>1){A=1;failed=true}}draw()});
  return{
   run(v,k0,b){failed=false;A=0;sS.set('1');sB.set(b);sK.set(k0);sV.set(v);U.later(()=>{A=.25},500)},
   fix(){failed=false;A=0;sS.set('1');sB.set('none');sK.set(1);sV.set(330);U.later(()=>{A=.25},400);U.later(()=>{sB.set('front')},3500)},
   slow(){failed=false;sB.set('none');sK.set(1);sV.set(285);sS.set('0.3');A=.35}
  };
 }
});
}
