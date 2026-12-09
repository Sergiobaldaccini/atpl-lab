/* 021-11-04 · Engine start, ignition, abnormal starts, in-flight relight. Scripted indicative profiles. */
{
const U=ATPL.U;
// keyframes: [t, N2 %, EGT C, FF kg/h]
const SC={
 normal:{k:[[0,0,20,0],[9,22,20,0],[10,22,20,120],[12,23,180,150],[22,40,560,260],[27,50,610,300],[35,60,470,320],[45,60,450,320]],
  ev:[[0,'Start selected: starter engaged, N2 starts to turn'],[2,'Ignition ON (igniters spark before fuel arrives)'],[10,'HP fuel ON at ~22% N2'],[12,'Light-up: EGT rises'],[22,'Self-sustaining speed (~40% N2)'],[27,'Starter cut-out (~50% N2), centrifugal clutch disengages'],[35,'Stabilised at ground idle']]},
 hung:{k:[[0,0,20,0],[9,22,20,0],[10,22,20,120],[12,23,180,150],[22,36,560,260],[30,37,640,280],[40,37,700,290],[45,37,720,290]],
  ev:[[0,'Start selected'],[2,'Ignition ON'],[10,'HP fuel ON'],[12,'Light-up'],[22,'N2 stops accelerating well below idle...'],[30,'HUNG START: N2 stuck low, EGT keeps rising → shut down']]},
 hot:{k:[[0,0,20,0],[9,22,20,0],[10,22,20,220],[11,23,300,260],[16,30,700,300],[20,35,800,310],[23,38,830,300],[30,38,830,300]],
  ev:[[0,'Start selected'],[2,'Ignition ON'],[10,'HP fuel ON (too much fuel / tailwind)'],[11,'Light-up'],[16,'EGT rising very fast'],[20,'HOT START: EGT over the start limit → shut down (FADEC auto-start aborts)']]},
 wet:{k:[[0,0,20,0],[9,22,20,0],[10,22,20,120],[25,22,22,120],[26,22,22,0],[40,22,20,0]],
  ev:[[0,'Start selected'],[2,'Ignition ON'],[10,'HP fuel ON'],[18,'No light-up: fuel collecting in the combustor...'],[25,'WET START: fuel off, keep motoring to clear the fuel (drain valves)']]},
 tail:{k:[[0,0,20,0],[9,22,20,0],[10,22,20,120],[12,23,180,150],[14,24,520,160],[18,25,640,160],[26,22,200,0],[35,22,60,0]],
  ev:[[0,'Start selected'],[10,'HP fuel ON'],[12,'Fuel pooled in turbine/exhaust ignites'],[14,'TAILPIPE FIRE: flame out of the exhaust, EGT up, usually NO fire warning (not in the fire-detection zone)'],[18,'Action: fuel and ignition OFF, keep motoring with the starter to blow it out'],[26,'Fire blown out']]}
};
ATPL.add({id:'avviamento',subj:'021',sub:'021-11-04',n:1,
 title:'Engine start, ignition and relight',
 short:'Start sequence, air sources, self-sustaining speed, hung, hot and wet starts, tailpipe fire, continuous ignition, relight envelope',
 weight:'~28%',
 expl:'To start a turbine you need three things: <b>rotation</b> (the starter spins the HP spool so air flows through), <b>ignition</b> and <b>fuel</b>. Ground sequence: start selected → ignition ON → HP fuel ON → light-up → self-sustaining speed → starter cut-out → idle. The starter is usually <b>pneumatic</b>, fed by the APU, a ground air cart or another running engine (cross-bleed); only small engines (like APUs) start electrically from the battery, a limited number of times. In flight a stopped engine can be relit inside the <b>relight envelope</b> (airspeed and altitude), using windmilling or the starter.',
 traps:[
  {q:'Ground start order: start selected, ignition ON, HP fuel ON, light-up, self-sustaining speed, starter cut-out.',
   a:'Ignition before fuel, so the fuel lights the moment it arrives (no fuel pooling). Short form: starter → rotation → ignition → fuel. In flight (windmilling): rotation → ignition → fuel.',
   show:s=>s.run('normal')},
  {q:'Self-sustaining speed: the lowest RPM at which the engine keeps running without the starter.',
   a:'It is below idle. After it, the starter is cut out and its centrifugal clutch disengages it from the N2 spool. <span class="no">Trap:</span> “the speed at which it idles” or “generators supply bus voltage”.',
   show:s=>s.run('normal')},
  {q:'Hung (abortive) start: lights up but fails to accelerate to idle. N2 stabilises LOW, EGT rises. Action: shut down.',
   a:'Causes: insufficient starter power (low air pressure, weak battery) or starter cutting out too early. <span class="no">Trap:</span> “fails to light up” (that is a wet start) or “push the thrust lever forward”.',
   show:s=>s.run('hung')},
  {q:'Hot start: EGT rises too fast and exceeds the start limit.',
   a:'Causes: too much fuel / fuel mis-scheduling, strong tailwind, early starter cut-out. Shut down; a FADEC auto-start aborts it automatically.',
   show:s=>s.run('hot')},
  {q:'Wet start: no light-up, fuel collects in the combustor. Fuel off, motor the engine to clear it.',
   a:'The combustion chamber drain valve removes the unburned fuel.',
   show:s=>s.run('wet')},
  {q:'Tailpipe fire: fuel puddled in turbine/exhaust ignites at start or shutdown, with a visible jet of flame out of the back.',
   a:'Usually no engine fire warning, because it is inside the gas path. Action: cut fuel and ignition and motor the engine with the starter.',
   show:s=>s.run('tail')},
  {q:'Air for a pneumatic start: APU, ground air unit, or another running engine (cross-bleed).',
   a:'Not the cabin heating, the ram air inlet or an electrical ground power unit. Large engines cannot start on the battery: the starter needs high power for a long time and a weak battery causes a hung start. Small engines can, a limited number of times.',
   show:null},
  {q:'Continuous ignition = LOW energy, used whenever there is a risk of flame-out: heavy rain, severe turbulence, icing, take-off and landing.',
   a:'Starts and relights use HIGH energy; at high altitude and low temperature a heat-intense spark is needed. Redundancy: two exciter units and two igniter plugs. Forgetting igniters in severe turbulence can lead to a stall and flame-out.',
   show:null},
  {q:'In-flight relight: inside the relight envelope (airspeed and altitude), only if N1/N2 > 0 and oil pressure > 0.',
   a:'A rotor that is not turning, or no oil pressure, suggests mechanical damage or seizure: do not restart.',
   show:s=>s.env(18000,260)}
 ],
 build(root){
  root.innerHTML=`<div class="panel" id="av-p"></div>
  <ol class="legend" id="av-ev" style="margin:10px 0 0;padding-left:20px"></ol>
  <p class="say" id="av-say"></p>
  <div class="ctls" id="av-c"></div>
  <div class="card"><h3>In-flight relight envelope</h3><div class="fig"><svg id="av-e" viewBox="0 0 360 220" aria-label="Relight envelope"></svg></div><p class="say" id="av-es"></p><p class="legend">Illustrative envelope: every engine type has its own, published in the AFM.</p><div class="ctls" id="av-ec"></div></div>`;
  const P=root.querySelector('#av-p'),ev=root.querySelector('#av-ev'),say=root.querySelector('#av-say');
  const gN=U.gauge(P,{label:'N2 %',min:0,max:105,red:102}),gE=U.gauge(P,{label:'EGT °C',min:0,max:900,red:725}),gF=U.gauge(P,{label:'Fuel flow kg/h',min:0,max:400});
  let S='normal',t=-1;
  const at=(k,tt)=>{let i=0;while(i<k.length-2&&tt>k[i+1][0])i++;const a=k[i],b=k[i+1],u=Math.max(0,Math.min(1,(tt-a[0])/(b[0]-a[0])));return[1,2,3].map(j=>a[j]+(b[j]-a[j])*u)};
  function paint(){const sc=SC[S],tt=Math.max(0,t),[n,e,ff]=at(sc.k,tt);gN.set(n);gE.set(e);gF.set(ff);
   const done=sc.ev.filter(x=>t>=x[0]);ev.innerHTML=done.map((x,i)=>`<li${i===done.length-1?' style="color:var(--ink);font-weight:600"':''}>${x[1]}</li>`).join('');
   if(t<0)say.innerHTML='Choose a scenario and press <b>Start</b>.';else say.innerHTML=done.length?done[done.length-1][1]:''}
  const c=root.querySelector('#av-c');
  const sS=U.seg(c,{label:'Scenario',opts:[['normal','Normal'],['hung','Hung start'],['hot','Hot start'],['wet','Wet start'],['tail','Tailpipe fire']],val:S,on:v=>{S=v;t=-1;paint()}});
  const sp=U.seg(c,{label:'Speed',opts:[['3','Fast (×3)'],['1','Real time']],val:'3'});
  const b=document.createElement('button');b.type='button';b.className='show';b.textContent='Start';c.appendChild(b);
  b.addEventListener('click',()=>{t=0});
  paint();
  U.loop(dt=>{if(t>=0){const end=SC[S].k[SC[S].k.length-1][0];if(t<end)t+=dt*+sp.get();paint()}});
  /* envelope */
  const es=root.querySelector('#av-e'),est=root.querySelector('#av-es');let alt=20000,ias=230,n=1,oil=1;
  const sx=v=>40+300*(v-100)/250,sy=a=>200-180*a/40000;
  const inWind=(a,v)=>v>=220&&v<=330&&a<=30000+(v-220)*0, inStart=(a,v)=>v>=150&&v<=260&&a<=20000;
  function env(){let s=`<line x1="40" y1="200" x2="345" y2="200" style="stroke:var(--mute)"/><line x1="40" y1="200" x2="40" y2="12" style="stroke:var(--mute)"/>`;
   s+=`<rect x="${sx(220)}" y="${sy(30000)}" width="${sx(330)-sx(220)}" height="${sy(0)-sy(30000)}" style="fill:var(--good);opacity:.2;stroke:var(--good)"/><text class="lbl2" x="${sx(275)}" y="${sy(30000)-6}" text-anchor="middle">windmilling relight</text>`;
   s+=`<rect x="${sx(150)}" y="${sy(20000)}" width="${sx(260)-sx(150)}" height="${sy(0)-sy(20000)}" style="fill:var(--cold);opacity:.18;stroke:var(--cold)"/><text class="lbl2" x="${sx(150)+4}" y="${sy(20000)+14}">starter-assisted</text>`;
   [0,10000,20000,30000,40000].forEach(a=>{s+=`<text class="lbl2" x="36" y="${sy(a)+4}" text-anchor="end">${a/1000}k</text>`});[100,200,300].forEach(v=>{s+=`<text class="lbl2" x="${sx(v)}" y="214" text-anchor="middle">${v} kt</text>`});
   const ok=(inWind(alt,ias)||inStart(alt,ias));s+=`<circle cx="${sx(ias)}" cy="${sy(alt)}" r="7" style="fill:${ok?'var(--good)':'var(--bad)'};stroke:var(--bg);stroke-width:2"/>`;es.innerHTML=s;
   const go=ok&&n&&oil;est.innerHTML=!n||!oil?`<span class="no">Do not attempt:</span> ${!n?'N1/N2 = 0 (rotor not turning, possible seizure)':''}${!n&&!oil?' and ':''}${!oil?'oil pressure = 0':''}.`:ok?`<b>Relight possible</b> (${inWind(alt,ias)?'windmilling':'starter-assisted'}): rotation → ignition → fuel.`:'<span class="no">Outside the relight envelope:</span> descend and/or change speed first.'}
  const ec=root.querySelector('#av-ec');
  const sA=U.slider(ec,{label:'Altitude',min:0,max:40000,step:500,val:alt,fmt:v=>U.fmtN(v)+' ft',on:v=>{alt=v;env()}});
  const sV=U.slider(ec,{label:'Indicated airspeed',min:100,max:350,step:5,val:ias,fmt:v=>v+' kt',on:v=>{ias=v;env()}});
  const sN=U.seg(ec,{label:'N1/N2 turning',opts:[['1','Yes (> 0)'],['0','No (= 0)']],val:'1',on:v=>{n=+v;env()}});
  const sO=U.seg(ec,{label:'Oil pressure',opts:[['1','> 0'],['0','= 0']],val:'1',on:v=>{oil=+v;env()}});
  env();
  return{run(x){sS.set(x);U.later(()=>{t=0},600)},env(a,v){sN.set('1');sO.set('1');sA.set(36000);sV.set(200);U.later(()=>{sA.to(a,2000);sV.to(v,2000)},400);U.later(()=>es.scrollIntoView({behavior:'smooth',block:'center'}),300)}};
 }
});
}
