/* 021-02 · Wing structure (torsion box), wing loads in flight and on the ground, bending relief from wing fuel, torsion from ailerons. Indicative values. */
{
const U=ATPL.U;
const PART={spar:'<b>Spar</b>: the main beam of the wing. A vertical <b>web</b> between upper and lower <b>caps (girders/booms)</b>. It carries the <b>bending</b> loads and shear; with non-load-carrying skin, the spars take all the bending (upper cap in compression, lower cap in tension in flight).',
 rib:'<b>Rib</b>: gives the wing its <b>aerofoil shape</b> and transfers loads from skin and stringers to the spars.',
 stringer:'<b>Stringers</b>: spanwise stiffeners riveted to the skin. They help carry bending and keep the skin from <b>buckling</b> under compression.',
 skin:'<b>Skin</b>: aerodynamic surface. In a stressed-skin (torsion box) wing it carries bending (with the stringers) and the <b>torsion</b>.',
 box:'<b>Torsion box</b>: front and rear spars + ribs + upper and lower skin with stringers form a closed box that resists twisting. The fuel tanks are usually inside it. Slats and flaps are outside it.'};
ATPL.add({id:'s-ala',subj:'021',sub:'021-02',n:1,
 title:'Wing structure and wing loads',
 short:'Spars, ribs, stringers, skin, torsion box, cantilever wing, upper/lower skin loads in flight and in the hangar, bending relief from wing fuel, torsion',
 weight:'~20%',
 expl:'A modern wing is a <b>cantilever</b>: attached to the fuselage only at the root, with no external struts. Inside, two <b>spars</b> (web + caps) run along the span; <b>ribs</b> give the aerofoil shape; <b>stringers</b> stiffen the <b>skin</b>. Spars, ribs and stringer-stiffened skin form the <b>torsion box</b>. In flight, lift bends the wing <b>up</b>: the <b>upper skin is in compression, the lower skin in tension</b>. On the ground the wing hangs from the fuselage and the loads reverse. Fuel and engines in the wing act against the lift, so they <b>relieve</b> the bending at the root.',
 traps:[
  {q:'In flight (straight and level): upper skin and spar caps in COMPRESSION, lower in TENSION.',
   a:'On the ground (in the hangar), outboard of the landing gear: the wing hangs, so upper skin in TENSION, lower in COMPRESSION. <span class="no">Trap:</span> the reverse, or “tension in both”.',
   show:s=>s.case('flight')},
  {q:'Highest wing-root bending moment: heavy zero-fuel mass (fuselage load) with EMPTY wing tanks.',
   a:'The fuselage load hangs on the wings; fuel in the wing tanks counteracts the lift locally (bending relief). Keep fuel in the wing tanks as long as possible; burning wing fuel last reduces upward wing bending.',
   show:s=>s.mass()},
  {q:'Cantilever wing: attached to the fuselage at the root only, no external struts or braces. A non-cantilever wing is supported by struts.',
   a:'<span class="no">Trap:</span> “a high wing”, “a low wing”, “a non-rectangular planform”.',
   show:s=>s.part('box')},
  {q:'Bending moment in a stressed-skin wing: carried by the spars and by the upper and lower skin with their stringers. With non-load-carrying skin, by the spars only.',
   a:'A spar = web + girders (caps). The torsion box = spars + ribs + skin with stringers; slats are not part of it.',
   show:s=>s.part('spar')},
  {q:'Ribs: keep the aerodynamic shape. Stringers: stiffen the skin against buckling under compression.',
   a:'<span class="no">Trap:</span> ribs “carry the bending moment” or “stabilise the fuselage skin”.',
   show:s=>s.part('rib')},
  {q:'Aileron deflection causes significant TORSION in the wing.',
   a:'The aileron force acts behind the torsion axis and twists the wing. The torsion box carries it.',
   show:s=>s.aileron()},
  {q:'Stress and strain in the wing are never zero.',
   a:'Even parked, the wing is bent down by its own weight, fuel and engines.',
   show:s=>s.case('ground')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="sw-x" viewBox="0 0 360 150" role="img" aria-label="Wing cross-section: tap a part"></svg></div>
  <p class="legend">Tap a part of the wing section.</p>
  <div class="fig eng" style="margin-top:8px"><svg id="sw-f" viewBox="0 0 360 170" role="img" aria-label="Wing seen from the front"></svg></div>
  <div class="kv" id="sw-k"></div><p class="say" id="sw-say"></p><div class="ctls" id="sw-c"></div>`;
  const x=root.querySelector('#sw-x'),f=root.querySelector('#sw-f'),k=root.querySelector('#sw-k'),say=root.querySelector('#sw-say');
  let C='flight',zfm=60,fuel=40,n=1,ail=0,msg='';
  function sec(){let s='';const up=t=>60-30*Math.sin(Math.PI*t)**.8,lo=t=>60+12*Math.sin(Math.PI*t);
   let d='';for(let i=0;i<=40;i++){const t=i/40;d+=`${i?'L':'M'}${20+320*t} ${up(t)}`}for(let i=40;i>=0;i--){const t=i/40;d+=`L${20+320*t} ${lo(t)}`}
   s+=`<path data-p="skin" d="${d}Z" style="fill:var(--card);stroke:var(--ink);stroke-width:3"/>`;
   {let bd='';for(let i=0;i<=20;i++){const t=.15+.5*i/20;bd+=`${i?'L':'M'}${20+320*t} ${up(t)}`}for(let i=20;i>=0;i--){const t=.15+.5*i/20;bd+=`L${20+320*t} ${lo(t)}`}s+=`<path data-p="box" d="${bd}Z" style="fill:var(--cold);opacity:.15"/>`}
   [.15,.65].forEach(t=>{const X=20+320*t;s+=`<g data-p="spar"><rect x="${X-3}" y="${up(t)}" width="6" height="${lo(t)-up(t)}" style="fill:var(--hot)"/><rect x="${X-9}" y="${up(t)}" width="18" height="5" style="fill:var(--hot)"/><rect x="${X-9}" y="${lo(t)-5}" width="18" height="5" style="fill:var(--hot)"/><rect x="${X-12}" y="${up(t)-4}" width="24" height="${lo(t)-up(t)+8}" fill="transparent"/></g>`});
   [.25,.35,.45,.55].forEach(t=>{const X=20+320*t;s+=`<g data-p="stringer"><rect x="${X-3}" y="${up(t)}" width="6" height="6" style="fill:var(--ip)"/><rect x="${X-3}" y="${lo(t)-6}" width="6" height="6" style="fill:var(--ip)"/><rect x="${X-8}" y="${up(t)-4}" width="16" height="14" fill="transparent"/></g>`});
   s+=`<g data-p="rib"><text class="lbl2" x="350" y="140" text-anchor="end">rib = section outline</text><rect x="240" y="126" width="120" height="20" fill="transparent"/></g>`;
   s+=`<text class="lbl2" x="${20+320*.15}" y="${lo(.15)+18}" text-anchor="middle">front spar</text><text class="lbl2" x="${20+320*.65}" y="${lo(.65)+18}" text-anchor="middle">rear spar</text><text class="lbl2" x="180" y="14" text-anchor="middle">stringers (purple) · torsion box (blue)</text>`;
   x.innerHTML=s;x.querySelectorAll('[data-p]').forEach(g=>g.addEventListener('click',e=>{e.stopPropagation();msg=PART[g.dataset.p];upd()}))}
  function upd(){const struct=15;let L,BM;
   if(C==='flight'){L=n*(zfm+fuel+struct);BM=n*(.42*zfm+.42*(fuel+struct)-.33*(fuel+struct))}else{L=0;BM=-(.33*(fuel+struct))-.05*zfm*0}
   const defl=Math.max(-30,Math.min(40,BM*.45)),tw=ail*1.2;
   let s='';const cx=180,cy=100;s+=`<rect x="${cx-22}" y="${cy-24}" width="44" height="48" rx="20" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/>`;
   [-1,1].forEach(sd=>{let d=`M${cx+sd*22} ${cy-6}`;for(let i=1;i<=20;i++){const t=i/20;d+=` L${cx+sd*(22+138*t)} ${cy-6-defl*t*t}`}for(let i=20;i>=0;i--){const t=i/20;d+=` L${cx+sd*(22+138*t)} ${cy+4-defl*t*t}`}s+=`<path d="${d}Z" style="fill:var(--cold);opacity:.35;stroke:var(--ink);stroke-width:1.5"/>`;
    
    if(C==='flight')for(let i=1;i<=3;i++){const t=i/3.3,X=cx+sd*(22+138*t),Y=cy-6-defl*t*t;s+=`<line x1="${X}" y1="${Y-4}" x2="${X}" y2="${Y-20}" style="stroke:var(--good);stroke-width:2"/><path d="M${X} ${Y-24} l-4 6 h8z" style="fill:var(--good)"/>`}
    s+=`<circle cx="${cx+sd*60}" cy="${cy+12-defl*.19}" r="6" style="fill:var(--ip)"/>`});
   if(C==='ground')s+=`<rect x="${cx-40}" y="${cy+24}" width="6" height="26" style="fill:var(--ink)"/><rect x="${cx+34}" y="${cy+24}" width="6" height="26" style="fill:var(--ink)"/><line x1="10" y1="${cy+50}" x2="350" y2="${cy+50}" style="stroke:var(--mute)"/><text class="lbl2" x="180" y="${cy+64}" text-anchor="middle">main gear: wings hang outboard</text>`;
   if(ail)s+=`<text class="lbl2" x="330" y="20" text-anchor="end" style="fill:var(--hot)">aileron ${ail>0?'down':'up'}: wing twists ${Math.abs(tw).toFixed(0)}°</text>`;
   s+=`<text class="lbl2" x="10" y="20">${C==='flight'?'in flight, lift ↑':'on the ground'}</text><text class="lbl" x="180" y="40" text-anchor="middle" style="fill:${defl>0?'var(--bad)':'var(--good)'}">upper skin: ${defl>0?'compression':'tension'}</text><text class="lbl" x="180" y="${C==='ground'?172:160}" text-anchor="middle" style="fill:${defl>0?'var(--good)':'var(--bad)'}">lower skin: ${defl>0?'tension':'compression'}</text>`;f.innerHTML=s;
   k.innerHTML=`<div><small>Root bending (relative)</small><b class="${BM>45?'dn':''}">${Math.round(Math.abs(BM))}</b></div><div><small>Upper skin</small><b style="font-size:17px">${defl>0?'compression':'tension'}</b></div><div><small>Lower skin</small><b style="font-size:17px">${defl>0?'tension':'compression'}</b></div>`;
   say.innerHTML=msg||(C==='flight'?`Lift bends the wing up. ${fuel<10?'<span class="no">Empty wing tanks</span>: no bending relief, ':'Wing fuel (and engines) push down where the lift acts: <b>bending relief</b>. '}${zfm>70?'A heavy fuselage (high zero-fuel mass) raises the root bending moment.':''}`:'Parked: the wings hang under their own weight, fuel and engines. Outboard of the gear the upper skin is in tension, the lower in compression.')}
  const c=root.querySelector('#sw-c');
  const sC=U.seg(c,{label:'Situation',opts:[['flight','In flight'],['ground','Parked / hangar']],val:C,on:v=>{C=v;msg='';upd()}});
  const sZ=U.slider(c,{label:'Zero-fuel mass (fuselage load)',min:30,max:100,val:zfm,fmt:v=>v+'%',on:v=>{zfm=v;msg='';upd()}});
  const sFu=U.slider(c,{label:'Fuel in wing tanks',min:0,max:60,val:fuel,fmt:v=>v+'%',on:v=>{fuel=v;msg='';upd()}});
  const sN=U.slider(c,{label:'Load factor',min:1,max:2.5,step:.1,val:n,fmt:v=>U.fmtN(v,1)+' g',on:v=>{n=v;msg='';upd()}});
  const sA=U.slider(c,{label:'Aileron (torsion)',min:-15,max:15,val:0,fmt:v=>v+'°',on:v=>{ail=v;msg='';upd()}});
  sec();upd();
  return{
   case(cs){msg='';sC.set(cs==='flight'?'ground':'flight');U.later(()=>sC.set(cs),1500)},
   mass(){msg='';sC.set('flight');sN.set(1);sZ.set(50);sFu.set(50);U.later(()=>{sZ.to(100,2000);sFu.to(0,2000)},500)},
   part(p){msg=PART[p];upd()},
   aileron(){msg='';sC.set('flight');sA.set(0);U.later(()=>sA.to(15,1500),400)}
  };
 }
});
}
