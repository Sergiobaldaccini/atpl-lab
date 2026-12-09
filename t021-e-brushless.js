/* 021-09-03 \u00b7 Brushless AC generator inside: PMG (permanent magnets) -> GCU/voltage regulator -> DC to the stationary
   exciter field -> rotating exciter armature (AC) -> rotating diodes -> DC main field on the rotor -> main stator 115/200 V.
   No brushes or slip rings. GCU protections: over/under voltage, under/over frequency, differential fault (generator CT vs
   bus CT) -> trips the generator control relay (field) and the generator breaker. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'e-brushless',subj:'021',sub:'021-09-03',n:2,
 title:'Inside a brushless generator and its GCU',
 short:'Permanent-magnet generator gives the first excitation; the regulator varies DC into the exciter field; rotating diodes feed the main field; the GCU trips the generator on faults',
 weight:'~20%',
 expl:'A modern aircraft generator is really <b>three generators on one shaft</b>. A small <b>permanent-magnet generator (PMG)</b> makes power as soon as it turns, so no battery is needed to start the excitation. The <b>GCU</b> (generator control unit) rectifies it and its <b>voltage regulator</b> sends a <b>DC</b> current into the fixed <b>exciter field</b>. That induces AC in the <b>exciter armature</b> on the rotor; <b>rotating diodes</b> turn it into DC for the <b>main field</b>, which spins inside the main stator and makes the 115/200 V output. No <b>brushes or slip rings</b>. The GCU also <b>protects</b>: on a fault it cuts the field and opens the generator breaker by itself.',
 traps:[
  {q:'The initial excitation of a brushless generator comes from a set of permanent magnets (the PMG), not from the battery.',
   a:'<span class="no">Trap:</span> \u201cthe battery\u201d, \u201cthe main field winding\u201d, \u201cslip rings\u201d. Start the engine and follow the energy path.',
   show:s=>s.start()},
  {q:'Output voltage of a brushless generator is regulated by varying the DC current supplied to the exciter field winding.',
   a:'<span class="no">Trap:</span> \u201cAC fed to the main field\u201d, \u201cchanging rpm\u201d, \u201cnumber of turns\u201d. Add load: the exciter current goes up, the output stays at 115 V.',
   show:s=>s.load()},
  {q:'Differential fault: a large difference between the current leaving the generator and the current arriving at its bus (two current transformers). It means a short in the feeder: the GCU trips the generator off line.',
   a:'<span class="no">Trap:</span> \u201cdifference between loads on two buses\u201d or \u201creal vs reactive load\u201d.',
   show:s=>s.diff()},
  {q:'Over-voltage, under-voltage and frequency faults are handled automatically by the GCU: it opens the field relay and the generator breaker without pilot action. The GEN switch on the panel works through the GCU on the main generator and can try a reset; it is not the drive disconnect.',
   a:'Inject an over-voltage: the GCU trips in a fraction of a second.',
   show:s=>s.ov()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="bl-f" viewBox="0 0 360 250" role="img" aria-label="Brushless generator"></svg></div>
  <div class="kv" id="bl-k"></div><p class="say" id="bl-say"></p><div class="ctls" id="bl-c"></div>`;
  const f=root.querySelector('#bl-f'),k=root.querySelector('#bl-k'),say=root.querySelector('#bl-say');
  let run=false,spd=0,load=.3,exc=0,V=0,gcr=true,gcb=false,fault='',trip='',ph=0,msg='',tBus=0;
  function step(dt){ph+=dt;spd+=((run?1:0)-spd)*Math.min(1,dt*1.2);
   const pmg=spd>.3;
   let tgt=pmg&&gcr?Math.min(1,.35+.65*load):0;if(fault==='ov'&&gcr)tgt=1.6;
   exc+=(tgt-exc)*Math.min(1,dt*4);
   V=spd*115*exc/(.35+.65*load)*(spd>.95?1:spd);
   if(!gcb&&gcr&&spd>.95&&Math.abs(V-115)<5&&!trip)gcb=true;
   const Ig=gcb?(40+150*load):0;let Ib=Ig;if(fault==='diff'&&gcb)Ib=Ig*.25;
   if(gcr&&gcb){if(V>130){trip='Over-voltage';gcr=false;gcb=false}
    else if(fault==='diff'&&Ig-Ib>20){trip='Differential fault';gcr=false;gcb=false}}
   tBus=gcb?Ib:0;return{Ig,Ib}}
  function draw(dt){const {Ig,Ib}=step(dt);let s='';
   const on=x=>x?'var(--hot)':'var(--line)';
   // shaft
   s+=`<rect x="20" y="118" width="230" height="10" rx="4" style="fill:var(--mute)"/><text class="lbl2" x="20" y="172">\u2190 shaft from the drive</text>`;
   const blk=(x,w,lab,a,b,col)=>`<rect x="${x}" y="78" width="${w}" height="34" rx="5" style="fill:${col};stroke:var(--ink);opacity:.95"/><rect x="${x}" y="134" width="${w}" height="0" /><text class="lbl2" x="${x+w/2}" y="72" text-anchor="middle">${lab}</text>`;
   // stators (top) and rotors (on shaft)
   const parts=[[40,46,'PMG',spd>.3],[110,46,'exciter',exc>.05&&spd>.3],[178,26,'diodes',exc>.05&&spd>.3],[214,46,'main',V>5]];
   parts.forEach(([x,w,lab,act],i)=>{
    if(i!==2)s+=`<rect x="${x}" y="80" width="${w}" height="30" rx="5" style="fill:var(--card);stroke:${act?'var(--hot)':'var(--ink)'};stroke-width:2"/><text class="lbl2" x="${x+w/2}" y="99" text-anchor="middle">${i===0?'coils':i===1?'field DC':'stator'}</text>`;
    s+=`<rect x="${x+4}" y="${i===2?110:112}" width="${w-8}" height="22" rx="4" style="fill:${act?(i===0?'var(--bad)':'var(--ip)'):'var(--card)'};stroke:var(--ink);opacity:.9"/><text class="lbl2" x="${x+w/2}" y="${i===2?125:127}" text-anchor="middle" style="fill:${act?'#fff':'var(--mute)'}">${i===0?'magnets':i===1?'AC':i===2?'\u25b6|':'DC'}</text><text class="lbl" x="${x+w/2}" y="${i===2?102:150}" text-anchor="middle">${lab}</text>`});
   // GCU
   s+=`<rect x="60" y="10" width="140" height="40" rx="6" style="fill:var(--card);stroke:${trip?'var(--bad)':'var(--ink)'};stroke-width:2"/><text class="lbl" x="130" y="27" text-anchor="middle">GCU</text><text class="lbl2" x="130" y="42" text-anchor="middle">${gcr?'regulator + protection':'field relay OPEN'}</text>`;
   s+=`<path d="M63 80 V50" style="stroke:${on(spd>.3)};stroke-width:3"/><path d="M133 50 V80" style="stroke:${on(exc>.05&&gcr)};stroke-width:3"/>`;
   s+=`<text class="lbl2" x="138" y="66">DC</text><text class="lbl2" x="68" y="66">AC</text>`;
   // output
   s+=`<path d="M260 95 H290" style="fill:none;stroke:${on(V>5)};stroke-width:4"/><rect x="290" y="84" width="22" height="22" rx="3" style="fill:${gcb?'var(--good)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="301" y="78" text-anchor="middle">GCB</text><path d="M312 95 H340 V200" style="fill:none;stroke:${on(gcb)};stroke-width:4"/><rect x="250" y="200" width="100" height="14" rx="3" style="fill:${gcb?'var(--hot)':'var(--line)'}"/><text class="lbl2" x="300" y="230" text-anchor="middle">AC bus</text>`;
   s+=`<circle cx="276" cy="95" r="7" style="fill:none;stroke:var(--cold);stroke-width:2"/><text class="lbl2" x="270" y="122">CT ${Math.round(Ig)} A</text><circle cx="340" cy="170" r="7" style="fill:none;stroke:var(--cold);stroke-width:2"/><text class="lbl2" x="332" y="160" text-anchor="end">CT ${Math.round(Ib)} A</text>`;
   if(fault==='diff'&&V>5)s+=`<path d="M326 100 l-6 14 h10 l-8 16" style="fill:none;stroke:var(--bad);stroke-width:3"/><text class="lbl2" x="20" y="190" style="fill:var(--bad)">short in the feeder</text>`;
   if(trip)s+=`<rect x="20" y="200" width="150" height="26" rx="5" style="fill:var(--bad)"/><text class="lbl" x="95" y="218" text-anchor="middle" style="fill:#fff">GEN OFF: ${trip}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Output</small><b class="${V>130?'dn':''}">${Math.round(V)}<i>V</i></b></div><div><small>Exciter field</small><b>${(exc*2).toFixed(1)}<i>A DC</i></b></div><div><small>Generator</small><b class="${gcb?'up':'dn'}">${gcb?'on line':'off'}</b></div>`;
   let m=msg;if(!m){if(!run)m='Shaft stopped: no PMG output, no excitation.';else if(trip)m=`<span class="no">${trip}</span>: the GCU opened the field relay and the breaker by itself. ${fault?'Fault still present: a reset will trip again.':'Fault cleared: try GEN switch OFF then ON.'}`;else if(spd<.95)m='Spinning up: the <b>PMG</b> already produces power from its permanent magnets.';else m=`On line: the regulator sends <b>${(exc*2).toFixed(1)} A DC</b> into the exciter field to hold <b>115 V</b> at ${Math.round(load*100)} % load.`}
   say.innerHTML=m}
  const c=root.querySelector('#bl-c');
  const sR=U.seg(c,{label:'Engine',opts:[['0','Stopped'],['1','Running']],val:'0',on:v=>{run=v==='1';if(!run){gcb=false}}});
  const sL=U.slider(c,{label:'Electrical load',min:0,max:100,step:5,val:30,fmt:v=>v+' %',on:v=>{load=v/100}});
  const sF=U.seg(c,{label:'Inject fault',opts:[['','None'],['ov','Regulator fails high'],['diff','Feeder short']],val:'',on:v=>{fault=v}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">GEN switch OFF \u2192 ON (reset)</button>';c.appendChild(bt);
  bt.firstChild.addEventListener('click',()=>{trip='';gcr=true;gcb=false});
  U.loop(dt=>draw(dt));
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sF.set('');trip='';gcr=true;sL.set(30)};
  return{
   start(){base();sR.set('0');spd=0;L(()=>sR.set('1'),700);L(()=>{msg='PMG (permanent magnets) \u2192 GCU \u2192 <b>DC</b> to the exciter field \u2192 AC in the rotating exciter \u2192 <b>rotating diodes</b> \u2192 DC main field \u2192 115 V from the main stator.'},2600);L(()=>{msg=''},9000)},
   load(){base();sR.set('1');spd=1;L(()=>sL.to(100,2500),600)},
   diff(){base();sR.set('1');spd=1;L(()=>sF.set('diff'),1200)},
   ov(){base();sR.set('1');spd=1;L(()=>sF.set('ov'),1200);L(()=>sF.set(''),4500);L(()=>bt.firstChild.click(),6000)}
  };
 }
});
}
