/* 022-02-03 \u00b7 Angle-of-attack sensors: vane (weathervane on a shaft driving a synchro/potentiometer) and null-seeking
   slotted probe (two slots, pressure difference rotates the probe until balanced). Electrically heated. Feeds ADC,
   stall warning, flight-envelope protection; position error corrected in the ADC. Stuck vane -> wrong AoA. Indicative. */
{
const U=ATPL.U;
ATPL.add({id:'a-aoa',subj:'022',sub:'022-02-03',n:3,
 title:'Angle-of-attack sensors',
 short:'Vane or null-seeking slotted probe on the forward fuselage, electrically heated; drives a potentiometer/synchro; feeds ADC, stall warning and protections; a stuck vane gives false AoA',
 weight:'~20%',
 expl:'The <b>angle of attack</b> (AoA) is the angle between the wing and the oncoming air. A <b>vane</b> is a small weathervane on the side of the nose: it aligns with the local airflow and turns a shaft connected to a <b>potentiometer or synchro</b>. A <b>null-seeking (slotted) probe</b> has two slots; if the air hits one slot harder, the pressure difference turns the probe until both slots see the <b>same pressure</b>: its angle is the AoA. Both are <b>electrically heated</b> and have a <b>position error</b> (the fuselage bends the flow) corrected in the <b>ADC</b>. The AoA goes to the ADC, the <b>stall warning</b> (stick shaker) and the <b>flight-envelope protections</b>.',
 traps:[
  {q:'AoA sensors: a vane driving a synchro or potentiometer, or a null-seeking slotted probe that rotates to balance the pressures in its two slots. Both suffer position error, corrected in the ADC.',
   a:'<span class="no">Trap:</span> \u201cinertial system computing flight path minus attitude\u201d, \u201cpiezoelectric / capacitor contact\u201d, \u201cdifferential pressure depending on speed\u201d.',
   show:s=>s.typ()},
  {q:'AoA sensors are protected against ice by electrical heating (thermal electric). A frozen vane keeps showing its last AoA: e.g. the level-flight value during a descent.',
   a:'<span class="no">Trap:</span> \u201cpneumatic\u201d, \u201cchemical\u201d, \u201cno protection\u201d, \u201cthe airflow cracks the ice\u201d.',
   show:s=>s.stuck()},
  {q:'The stall warning compares the AoA with the critical AoA (adjusted for flaps). A damaged or stuck vane: no stall warning on approach to the stall, or a false one; with FBW protections, low-speed (alpha) protection is wrong.',
   a:'A damaged AoA vane directly affects the ADC. The stall warning does not use the pitot and static ports for this.',
   show:s=>s.stall()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ao-f" viewBox="0 0 360 200" role="img" aria-label="Angle of attack vane"></svg></div>
  <div class="kv" id="ao-k"></div><p class="say" id="ao-say"></p><div class="ctls" id="ao-c"></div>`;
  const f=root.querySelector('#ao-f'),k=root.querySelector('#ao-k'),say=root.querySelector('#ao-say');
  let aoa=4,typ='vane',stuck=null,ph=0;const CRIT=15;
  function draw(dt){ph+=dt;const sens=stuck!=null?stuck:aoa;let s='';
   const cx=180,cy=110,a=-aoa*Math.PI/180;
   for(let i=0;i<5;i++){const t=((ph*.6+i/5)%1);const x=20+t*320,y=60+i*22;s+=`<path d="M${x-30*Math.cos(a)} ${y+30*Math.sin(-a)} L${x} ${y}" style="stroke:var(--cold);stroke-width:1.5;opacity:.7"/>`}
   s+=`<text class="lbl2" x="12" y="24">relative airflow (AoA ${aoa}\u00b0)</text>`;
   s+=`<rect x="${cx-60}" y="${cy+20}" width="120" height="50" rx="8" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="${cx}" y="${cy+50}" text-anchor="middle">${typ==='vane'?'potentiometer / synchro':'slot pressure balance'}</text>`;
   s+=`<circle cx="${cx}" cy="${cy}" r="8" style="fill:var(--ink)"/>`;
   const sa=sens*Math.PI/180;
   if(typ==='vane'){s+=`<g transform="rotate(${-sens} ${cx} ${cy})"><path d="M${cx-60} ${cy} L${cx} ${cy-5} L${cx} ${cy+5} Z" style="fill:var(--hot)"/><path d="M${cx-60} ${cy-14} L${cx-40} ${cy} L${cx-60} ${cy+14}Z" style="fill:var(--hot)"/></g>`}
   else{s+=`<g transform="rotate(${-sens} ${cx} ${cy})"><rect x="${cx-70}" y="${cy-9}" width="70" height="18" rx="9" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><path d="M${cx-58} ${cy-9} v-5 M${cx-58} ${cy+9} v5" style="stroke:var(--hot);stroke-width:3"/></g><text class="lbl2" x="${cx-120}" y="${cy-24}">two slots</text>`}
   if(stuck!=null)s+=`<text class="lbl" x="${cx-100}" y="${cy-40}" style="fill:var(--bad)">FROZEN at ${stuck}\u00b0</text>`;
   s+=`<text class="lbl2" x="${cx+20}" y="${cy-6}">heated</text>`;
   const warn=sens>=CRIT-2;s+=`<rect x="270" y="150" width="80" height="36" rx="6" style="fill:${warn&&Math.floor(ph*4)%2?'var(--bad)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="310" y="172" text-anchor="middle" style="font-weight:600;fill:${warn?'#fff':'var(--mute)'}">STALL WARN</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Real AoA</small><b>${aoa}<i>\u00b0</i></b></div><div><small>Sensed AoA</small><b class="${Math.abs(sens-aoa)>.5?'dn':''}">${sens}<i>\u00b0</i></b></div><div><small>Critical</small><b>${CRIT}<i>\u00b0</i></b></div>`;
   say.innerHTML=stuck!=null?(aoa>=CRIT-2&&!warn?'<span class="no">Approaching the stall with no warning</span>: the frozen sensor still shows '+stuck+'\u00b0.':`Sensor frozen at ${stuck}\u00b0: the ADC, stall warning and protections get false data whatever the aircraft does.`):
    warn?'AoA close to the critical angle: the stall warning (stick shaker) triggers.':typ==='vane'?'The vane weathervanes into the local airflow; its shaft turns a potentiometer/synchro.':'The probe rotates until both slots feel the same pressure (null): that angle is the AoA.'}
  const c=root.querySelector('#ao-c');
  const sA=U.slider(c,{label:'Angle of attack',min:-2,max:18,val:aoa,fmt:v=>v+'\u00b0',on:v=>{aoa=v}});
  const sT=U.seg(c,{label:'Sensor type',opts:[['vane','Vane'],['probe','Null-seeking slotted probe']],val:'vane',on:v=>{typ=v}});
  const sF=U.seg(c,{label:'Sensor condition',opts:[['0','Free (heated)'],['1','Frozen / stuck']],val:'0',on:v=>{stuck=v==='1'?aoa:null}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   typ(){clr();sF.set('0');sT.set('vane');sA.set(2);L(()=>sA.to(10,1500),400);L(()=>sT.set('probe'),2400);L(()=>sA.to(3,1500),2600)},
   stuck(){clr();sT.set('vane');sF.set('0');sA.set(3);L(()=>sF.set('1'),800);L(()=>sA.to(-1,1500),1400)},
   stall(){clr();sT.set('vane');sF.set('0');sA.set(5);L(()=>sF.set('1'),800);L(()=>sA.to(16,2200),1400)}
  };
 }
});
}
