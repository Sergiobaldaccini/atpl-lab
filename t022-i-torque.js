/* 022-01-07 \u00b7 Torquemeters: torque = force x perpendicular arm (N m, or % of max); P = T x 2 pi n / 60.
   Oil (hydraulic) torquemeter: helical gear axial thrust proportional to torque, balanced by oil pressure on pistons.
   Electronic: torque-shaft twist measured as phase shift between torque-shaft and reference-shaft phonic wheels. Indicative. */
{
const U=ATPL.U;const TMAX=9800;
ATPL.add({id:'i-torque',subj:'022',sub:'022-01-07',n:8,
 title:'Torquemeters and engine power',
 short:'Torque = force \u00d7 arm (N m or % of max); P = torque \u00d7 RPM (2\u03c0n/60); oil type: helical gears push axially against oil pressure; electronic type: twist of the torque shaft',
 weight:'~14%',
 expl:'<b>Torque</b> is a turning moment: <b>force \u00d7 lever arm</b> (perpendicular distance from the axis), in <b>newton-metres</b>; cockpits usually show it as a <b>% of maximum torque</b>. <b>Power = torque \u00d7 rotational speed</b> (P = T \u00d7 2\u03c0n/60). On a turboprop the propeller RPM is held constant, so torque is the power gauge. In an <b>oil torquemeter</b> the reduction gearbox has <b>helical</b> gears: the more torque they carry, the harder they push <b>axially</b>; small pistons hold them with oil, and that <b>oil pressure</b> is proportional to torque. An <b>electronic torquemeter</b> measures how much the <b>torque shaft twists</b>: two phonic wheels, one on the torque shaft and one on an unloaded reference shaft, give pulses whose time shift grows with torque.',
 traps:[
  {q:'Torque = force \u00d7 perpendicular distance (lever arm). SI unit: newton-metre. Torquemeters show N m or % of maximum torque (e.g. around 90-100% for take-off), never newtons, RPM or %RPM.',
   a:'<span class="no">Trap:</span> \u201c95 Newton\u201d, \u201cforce divided by its arm\u201d, \u201cforce times RPM\u201d. Torque is a synonym of turning moment / rotational force, not of power.',
   show:s=>s.to()},
  {q:'Power = torque \u00d7 angular speed: P = T \u00d7 2\u03c0n/60. Power is proportional to torque AND RPM; so T = P/n and n = P/T.',
   a:'Keep power constant and lower the RPM: torque must rise. Watch the three numbers.',
   show:s=>s.pow()},
  {q:'Oil (hydraulic) torquemeter: helically cut gears (often in the epicyclic reduction gearbox) generate an axial thrust proportional to the torque; it is balanced by oil pressure, which is displayed as torque.',
   a:'<span class="no">Trap:</span> \u201ccylindrically (straight) cut gears\u201d, \u201cthe torque shaft expands\u201d.',
   show:s=>s.mode('oil')},
  {q:'Electronic torquemeter: measures the TWIST of the torque shaft (between engine and reduction gearbox) by comparing it with a reference shaft.',
   a:'<span class="no">Trap:</span> \u201cmeasures the propeller blade torsion\u201d, \u201cthe shaft expands\u201d, \u201cangular speed of the propeller\u201d.',
   show:s=>s.mode('el')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tq-f" viewBox="0 0 360 200" role="img" aria-label="Torquemeter"></svg></div>
  <div class="kv" id="tq-k"></div><p class="say" id="tq-say"></p><div class="ctls" id="tq-c"></div>`;
  const f=root.querySelector('#tq-f'),k=root.querySelector('#tq-k'),say=root.querySelector('#tq-say');
  let mode='oil',P=900,n=1200,ph=0,hold=false;
  const Tq=()=>P*1000/(2*Math.PI*n/60);
  function draw(dt){ph+=dt;const T=Tq(),q=Math.min(1.2,T/TMAX);let s='';
   if(mode==='oil'){s+=`<rect x="20" y="40" width="180" height="120" rx="10" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="26" y="34">reduction gearbox</text>`;
    for(let i=0;i<7;i++)s+=`<path d="M${50+i*16} 60 l14 80" style="stroke:var(--ink);stroke-width:3"/>`;
    s+=`<text class="lbl2" x="110" y="154" text-anchor="middle">helical teeth</text>`;
    const dx=q*26;s+=`<rect x="${150+dx}" y="80" width="20" height="40" style="fill:var(--ip)"/><path d="M${150} 100 h${dx}" style="stroke:var(--hot);stroke-width:4"/><text class="lbl2" x="170" y="74" text-anchor="middle">axial thrust</text>`;
    s+=`<rect x="200" y="78" width="60" height="44" rx="4" style="fill:var(--cold);opacity:${.25+q*.5};stroke:var(--ink)"/><text class="lbl2" x="230" y="104" text-anchor="middle">oil</text>`;
    s+=`<path d="M260 100 H290" style="stroke:var(--cold);stroke-width:4"/><circle cx="318" cy="100" r="30" style="fill:var(--panel)"/><text x="318" y="106" text-anchor="middle" style="font:700 16px 'Barlow Condensed';fill:#43d27a">${Math.round(q*100)}%</text><text class="lbl2" x="318" y="150" text-anchor="middle">${Math.round(q*80)} psi \u2192 torque</text>`}
   else{const tw=q*30;const y1=70,y2=140;
    s+=`<rect x="40" y="${y1-8}" width="240" height="16" rx="8" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="80" y="${y1-26}">torque shaft (loaded): engine \u2192 gearbox</text>`;
    s+=`<path d="M60 ${y1} Q160 ${y1-6} 260 ${y1}" style="fill:none;stroke:var(--hot);stroke-width:2;stroke-dasharray:${6+tw/3} 5"/>`;
    s+=`<rect x="40" y="${y2-8}" width="240" height="16" rx="8" style="fill:var(--card);stroke:var(--mute)"/><text class="lbl2" x="44" y="${y2+24}">reference shaft (no load)</text>`;
    [[60,0],[260,tw]].forEach(([x,o])=>{s+=`<circle cx="${x}" cy="${y1}" r="16" style="fill:none;stroke:var(--pt);stroke-width:3;stroke-dasharray:4 4;stroke-dashoffset:${o}"/>`});
    const pulse=(y,off)=>{let z='';for(let x=0;x<=60;x++){const p=((x+off+ph*30)%15)/15;z+=(x?'L':'M')+(290+x/1)+' '+(p<.25?y-8:y)}return`<path d="${z}" style="fill:none;stroke:var(--pt);stroke-width:1.5"/>`};
    s+=pulse(y1+4,0)+pulse(y1+24,tw/2);s+=`<text class="lbl2" x="320" y="${y1+44}" text-anchor="middle">shift \u221d twist</text>`;
    s+=`<text class="lbl" x="160" y="110" text-anchor="middle">twist ${(q*2).toFixed(2)}\u00b0</text>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>Torque</small><b>${U.fmtN(T)}<i>N m</i></b></div><div><small>Prop speed</small><b>${n}<i>rpm</i></b></div><div><small>Power</small><b>${U.fmtN(P)}<i>kW</i></b></div>`;
   say.innerHTML=`P = T \u00d7 2\u03c0n/60 \u2192 ${U.fmtN(T)} N m \u00d7 ${(2*Math.PI*n/60).toFixed(0)} rad/s = <b>${U.fmtN(P)} kW</b>. Displayed torque: <b>${Math.round(q*100)}%</b>${q>1?' <span class="no">over the limit</span>':''}.`}
  const c=root.querySelector('#tq-c');
  const sM=U.seg(c,{label:'Torquemeter',opts:[['oil','Oil (helical gears)'],['el','Electronic (shaft twist)']],val:mode,on:v=>{mode=v}});
  const sP=U.slider(c,{label:'Engine power (power lever)',min:100,max:1300,step:10,val:P,fmt:v=>v+' kW',on:v=>{P=v}});
  const sN=U.slider(c,{label:'Propeller speed',min:850,max:1300,step:10,val:n,fmt:v=>v+' rpm',on:v=>{n=v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   to(){clr();sN.set(1200);sP.set(200);L(()=>sP.to(1180,2500),500)},
   pow(){clr();sP.set(800);sN.set(1300);L(()=>sN.to(900,2500),700)},
   mode(m){clr();sM.set(m);sN.set(1200);sP.set(200);L(()=>sP.to(1100,2500),600)}
  };
 }
});
}
