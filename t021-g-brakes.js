/* 021-04 · Wheel brakes: multi-disc stack (rotors/stators), steel vs carbon wear, temperature and fade,
   wear indicator pin, thermal (fusible) plugs, parking brake shut-off valve, light-aircraft master cylinders.
   Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'g-brakes',subj:'021',sub:'021-04',n:3,
 title:'Brakes: carbon vs steel, wear pins, thermal plugs, parking brake',
 short:'Multi-disc brake: rotors turn with the wheel, stators fixed; carbon wear = number of applications, steel wear = energy; wear pin; fusible plugs deflate a hot tyre; parking brake traps pressure',
 weight:'~15%',
 expl:'An aircraft brake is a <b>stack of discs</b>: <b>rotors</b> keyed to the wheel (they turn) alternate with <b>stators</b> keyed to the axle (fixed). Hydraulic <b>pistons</b> squeeze the stack and friction turns the aircraft’s kinetic energy into <b>heat</b>. <b>Steel</b> brakes wear in proportion to the <b>energy</b> absorbed. <b>Carbon</b> brakes are lighter, work best <b>hot</b> and wear mainly with the <b>number of applications</b>, so on carbon you brake <b>few times, firmly</b>. A <b>wear pin</b> sticks out of the brake housing: the shorter it gets, the more the stack has worn. If the wheel gets too hot, <b>thermal (fusible) plugs</b> in the wheel melt and let the tyre deflate before it can burst.',
 traps:[
  {q:'Carbon brakes: wear depends mainly on the NUMBER of brake applications. Steel brakes: wear depends on the ENERGY absorbed.',
   a:'So on carbon: one firm application instead of many small dabs while taxiing. Try ten small taxi applications on each material.',
   show:s=>s.taxi()},
  {q:'Carbon keeps (even improves) its friction when hot; steel loses efficiency as temperature rises (fade).',
   a:'Both convert kinetic energy into heat through friction.',
   show:s=>s.hot()},
  {q:'Brake wear indicator: a pin moving with the pressure plate; it shows wear as how far the pin still protrudes from the housing.',
   a:'Pin flush with the housing = brake worn to limits.',
   show:s=>s.wear()},
  {q:'Thermal (fusible) plugs are in the wheel hubs: they melt at a set temperature and deflate the tyre, preventing a tyre burst after heavy braking.',
   a:'<span class="no">Trap:</span> “pressure relief valve”, “circuit breaker”, “in the cargo hold or fire system”.',
   show:s=>s.rto()},
  {q:'Parking brake: pressure applied, then a shut-off valve traps the fluid in the brake lines.',
   a:'It does not use a reduced pressure. Pressure slowly bleeds away by leakage, so for long parking use chocks (and gear pins).',
   show:s=>s.park()},
  {q:'Light aircraft: brakes are a self-contained (passive) hydraulic system: pedal master cylinders make the pressure. Large aircraft: hydraulic system pressure (or electric brakes on some newer types).',
   a:'Not vacuum, not pneumatic in normal use.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="gb-f" viewBox="0 0 360 210" role="img" aria-label="Multi-disc brake stack"></svg></div>
  <div class="kv" id="gb-k"></div><div class="card"><div class="bars" id="gb-b"></div></div><p class="say" id="gb-say"></p><div class="ctls" id="gb-c"></div>`;
  const f=root.querySelector('#gb-f'),k=root.querySelector('#gb-k'),b=root.querySelector('#gb-b'),say=root.querySelector('#gb-say');
  let mat='carbon',T=40,apps=0,energy=0,wear={carbon:0,steel:0},press=0,park=false,hydOn=true,plugs=false,ph=0,spin=0,msg='';
  const eff=()=>mat==='carbon'?Math.min(1,.75+T/1200):Math.max(.45,1-Math.max(0,T-150)/400);
  function apply(e){// e = energy units (1 = small taxi dab, 100 = full stop)
   apps++;energy+=e;
   wear[mat]+=mat==='carbon'?.6+.004*e:.02+.05*e;
   T+=e*(mat==='carbon'?3.4:4.2);press=1;U.later(()=>{if(!park)press=0},700);
   if(T>420&&!plugs){plugs=true}}
  function draw(){
   const W=wear[mat],pin=Math.max(0,34-W*0.9),hot=Math.min(1,T/500);
   let s='';
   // housing + pistons
   s+=`<rect x="40" y="40" width="40" height="120" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="40" y="32">pistons</text>`;
   const sq=press?3:0;for(let i=0;i<3;i++)s+=`<rect x="${74+sq}" y="${56+i*36}" width="16" height="22" rx="3" style="fill:${press?'var(--hot)':'var(--mute)'}"/>`;
   // stack
   const n=9,x0=94+sq;for(let i=0;i<n;i++){const rot=i%2===0;const th=rot?14:12;const xx=x0+i*(16-Math.min(4,W*.02))-(press?i*.4:0);
    s+=`<rect x="${xx}" y="${rot?36:48}" width="${th-2}" height="${rot?128:104}" rx="2" style="fill:${rot?'var(--ink)':'var(--mute)'};opacity:.9"/>`;
    if(T>150)s+=`<rect x="${xx}" y="${rot?36:48}" width="${th-2}" height="${rot?128:104}" rx="2" style="fill:#ff5a1f;opacity:${hot*.6}"/>`}
   s+=`<text class="lbl2" x="110" y="182">rotors (with wheel) · stators (fixed)</text>`;
   // wear pin
   s+=`<rect x="${44-pin}" y="96" width="${pin}" height="8" style="fill:${pin<6?'var(--bad)':'var(--good)'}"/><text class="lbl2" x="6" y="122">wear pin</text><line x1="40" y1="90" x2="40" y2="110" style="stroke:var(--ink);stroke-width:2"/>`;
   // wheel hub + plug
   s+=`<rect x="250" y="30" width="80" height="140" rx="14" style="fill:none;stroke:var(--ink);stroke-width:3"/><circle cx="290" cy="${100}" r="${8}" style="fill:${plugs?'var(--bad)':'#c9a227'}"/><text class="lbl2" x="290" y="196" text-anchor="middle">${plugs?'fusible plug MELTED: tyre deflated':'fusible plug in wheel hub'}</text>`;
   s+=`<g transform="rotate(${ph} 290 100)"><line x1="290" y1="44" x2="290" y2="70" style="stroke:var(--mute);stroke-width:3"/></g>`;
   if(park)s+=`<text class="lbl" x="150" y="24" style="fill:var(--ip)">PARKING BRAKE: valve shut, fluid trapped</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Brake temp</small><b class="${T>300?'dn':''}">${Math.round(T)}<i>°C</i></b></div><div><small>Applications</small><b>${apps}</b></div><div><small>Pressure</small><b>${Math.round(press*3000)}<i>psi</i></b></div>`;
   b.innerHTML=[['Carbon wear',wear.carbon,'--ip'],['Steel wear',wear.steel,'--hot'],[`Friction efficiency (${mat}) at ${Math.round(T)}°C`,eff()*100,eff()>.8?'--good':'--bad']].map(([t,v,cl])=>`<div class="bar"><span><span>${t}</span><b>${t.startsWith('Fric')?Math.round(v)+'%':U.fmtN(v,1)+' units'}</b></span><div><s style="width:${Math.min(100,v*(t.startsWith('Fric')?1:2))}%;background:var(${cl})"></s></div></div>`).join('');
   say.innerHTML=msg||(plugs?'<span class="no">Wheel overheated</span>: the fusible plugs melted and let the tyre deflate in a controlled way, instead of bursting.':park?'Parking brake set: pressure applied, the <b>shut-off valve</b> traps it in the brake lines. Pressure slowly decays by internal leakage.':'Apply the brakes and compare how carbon and steel wear.')}
  const c=root.querySelector('#gb-c');
  const sM=U.seg(c,{label:'Brake material',opts:[['carbon','Carbon'],['steel','Steel']],val:mat,on:v=>{mat=v;msg=''}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Small taxi dab</button><button type="button" class="btn">Firm stop (taxi)</button><button type="button" class="btn red">Max-energy stop</button><button type="button" class="btn">Cool down / new brakes</button>';c.appendChild(bt);
  const [b1,b2,b3,b4]=bt.querySelectorAll('button');
  b1.addEventListener('click',()=>{msg='';apply(1)});b2.addEventListener('click',()=>{msg='';apply(10)});b3.addEventListener('click',()=>{msg='';spin=1;apply(100)});
  const fresh=()=>{T=40;apps=0;energy=0;wear={carbon:0,steel:0};plugs=false;msg=''};b4.addEventListener('click',fresh);
  const sP=U.seg(c,{label:'Parking brake',opts:[['0','Released'],['1','Set']],val:'0',on:v=>{park=v==='1';press=park?1:0;msg=''}});
  U.loop(dt=>{T=Math.max(30,T-(T-30)*dt*.01);if(park)press=Math.max(.5,press-dt*.004);ph=(ph+dt*120*spin)%360;spin=Math.max(0,spin-dt*.2);draw()});
  return{
   taxi(){fresh();sP.set('0');sM.set('carbon');for(let i=0;i<10;i++)U.later(()=>apply(1),300+i*250);U.later(()=>{sM.set('steel');for(let i=0;i<10;i++)U.later(()=>apply(1),i*250)},3200);U.later(()=>{msg='Same ten small dabs: <b>carbon</b> wore a lot (per application), <b>steel</b> hardly at all (little energy). Now try one firm stop instead.'},6000)},
   hot(){fresh();sP.set('0');sM.set('steel');U.later(()=>apply(60),600);U.later(()=>{msg='Hot steel: friction falls (fade). Switching to carbon at the same temperature…'},1800);U.later(()=>sM.set('carbon'),3800);U.later(()=>{msg='Hot carbon: friction stays high.'},4000)},
   wear(){fresh();sP.set('0');sM.set('carbon');for(let i=0;i<40;i++)U.later(()=>apply(4),300+i*90)},
   rto(){fresh();sP.set('0');sM.set('carbon');U.later(()=>apply(100),600);U.later(()=>apply(40),1600)},
   park(){fresh();sP.set('0');U.later(()=>sP.set('1'),800)}
  };
 }
});
}
