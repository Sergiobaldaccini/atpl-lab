/* 022-11-03 \u00b7 FMS performance predictions. Cost index CI = time-related cost / fuel cost (cost of time over cost of fuel).
   CI 0 = maximum range speed, minimum trip fuel; high CI = higher Mach, shorter time, more fuel. Predictions use ZFW, fuel, CI,
   cruise level, winds and temperatures entered by the crew: wrong entries -> wrong predictions. Most FMS do NOT model
   non-standard drag (gear down, slats/flaps not retracted, speed brakes): fuel and time predictions then become unreliable;
   engine-out can be selected on many FMS. INSUFFICIENT FUEL: predicted fuel at destination < reserve entered.
   Numbers are indicative (narrow-body-like). */
{
const U=ATPL.U;
ATPL.add({id:'fm-perf',subj:'022',sub:'022-11-03',n:3,
 title:'Cost index and fuel/time predictions',
 short:'CI = time cost / fuel cost; CI 0 = max range, min fuel; garbage in = garbage out; gear/flaps stuck spoil the predictions',
 weight:'~25%',
 expl:'The FMS chooses the speeds with the <b>cost index</b> (CI): the cost of <b>time</b> (crew, maintenance, schedule) divided by the cost of <b>fuel</b>. <b>CI 0</b> means fuel is all that matters: maximum range speed and minimum trip fuel. A <b>high CI</b> flies faster (higher Mach), arrives earlier and burns more fuel. All predictions (fuel at each waypoint, times, optimum level) come from what the crew entered \u2014 weights, fuel, winds, temperature, cruise level \u2014 and from the performance model of a clean aircraft.',
 traps:[
  {q:'CI 0 = maximum range airspeed = minimum trip fuel. A higher CI gives a higher cruise Mach and higher fuel consumption.',
   a:'CI = operating (time) cost / fuel cost. It adapts the flight path/speeds to the direct operating cost. Not related to OAT or fuel density.',
   show:s=>s.ci()},
  {q:'Gear stuck down or slats/flaps not retracted after a go-around/diversion: the real fuel burn increases but the FMS fuel (and time) predictions do NOT know it \u2014 they are no longer reliable.',
   a:'Many FMS can take ONE ENGINE OUT into account. Non-standard drag (gear, flaps, speed brakes, CDL items) is not modelled.',
   show:s=>s.gear()},
  {q:'\u201cINSUFFICIENT FUEL\u201d appears when the predicted fuel at destination is less than the reserve entered by the crew.',
   a:'Entering a fixed cruise level (e.g. no step climbs) makes the FMS compute the whole flight at that level: more fuel, possibly insufficient.',
   show:s=>s.insuff()},
  {q:'Wrong inputs = wrong predictions: wrong OAT, wrong cruise level, no forecast winds, a fuel figure entered before refuelling ended. The FMS does not correct them by itself.',
   a:'Winds shown on the ND in flight are computed by the FMS from heading, TAS, drift and ground speed. RTA function: gives a speed target to meet a time at a waypoint.',
   show:s=>s.wind()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fp-f" viewBox="0 0 360 220" role="img" aria-label="Fuel prediction versus actual"></svg></div>
  <div class="kv" id="fp-k"></div><p class="say" id="fp-say"></p><div class="ctls" id="fp-c"></div>`;
  const f=root.querySelector('#fp-f'),k=root.querySelector('#fp-k'),say=root.querySelector('#fp-say');
  let ci=30,gear=false,wind=0,windIn=true,fuel=9000,reserve=2400,fixedFL=false,msg='';
  const DIST=1200;
  function calc(){const M=0.74+0.06*Math.min(1,ci/200)+0.012*Math.min(1,ci/30); // indicative
   const tas=M*573,gs=tas+wind,gsP=tas+(windIn?wind:0);
   const ff=2250*(1+5.2*(M-0.74)**2*10)*(fixedFL?1.06:1); // kg/h
   const time=DIST/gs,timeP=DIST/gsP;
   const burnP=ff*timeP,burnA=ff*(gear?1.9:1)*time;
   return{M,tas,ff,time,timeP,burnP,burnA}}
  function draw(){const r=calc();let s='';
   const gx=40,gy=14,gw=310,gh=150,X=d=>gx+d/DIST*gw,Y=q=>gy+gh-q/10000*gh;
   s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" style="fill:var(--bg);stroke:var(--line)"/>`;
   for(const q of [0,4000,8000])s+=`<text class="lbl2" x="2" y="${Y(q)+4}">${q/1000}t</text>`;
   s+=`<line x1="${gx}" y1="${Y(reserve)}" x2="${gx+gw}" y2="${Y(reserve)}" style="stroke:var(--bad);stroke-width:2;stroke-dasharray:5 4"/><text class="lbl2" x="${gx+4}" y="${Y(reserve)-4}">reserve entered</text>`;
   s+=`<path d="M${X(0)} ${Y(fuel)} L${X(DIST)} ${Y(fuel-r.burnP)}" style="fill:none;stroke:var(--cold);stroke-width:2.5;stroke-dasharray:7 4"/>`;
   s+=`<path d="M${X(0)} ${Y(fuel)} L${X(DIST)} ${Y(Math.max(-500,fuel-r.burnA))}" style="fill:none;stroke:var(--hot);stroke-width:3"/>`;
   s+=`<text class="lbl" x="${gx+150}" y="${Y(fuel)+14}" style="fill:var(--cold)">FMS prediction</text><text class="lbl" x="${gx+150}" y="${Y(fuel)+30}" style="fill:var(--hot)">actual</text>`;
   s+=`<text class="lbl2" x="${gx}" y="${gy+gh+14}">departure</text><text class="lbl2" x="${gx+gw-56}" y="${gy+gh+14}">destination</text>`;
   const efob=fuel-r.burnP;if(efob<reserve)s+=`<rect x="80" y="190" width="200" height="24" rx="4" style="fill:#0a0e13"/><text x="180" y="207" text-anchor="middle" style="font:700 14px 'Barlow Condensed';fill:#f2b630">INSUFFICIENT FUEL</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Cruise Mach</small><b>${r.M.toFixed(3)}</b></div><div><small>Trip time</small><b>${Math.floor(r.time)}h${String(Math.round(r.time%1*60)).padStart(2,'0')}</b></div><div><small>Pred. trip</small><b>${U.fmtN(r.burnP)}<i>kg</i></b></div>`;
   say.innerHTML=msg||'Move the cost index and watch Mach, time and fuel.';
  }
  const c=root.querySelector('#fp-c');
  const sC=U.slider(c,{label:'Cost index',min:0,max:200,val:ci,on:v=>{ci=v;msg=v===0?'CI 0: <b>maximum range</b> speed, minimum trip fuel.':v>120?'High CI: <b>faster</b>, earlier, more fuel.':'';draw()}});
  const sG=U.seg(c,{label:'Configuration',opts:[['clean','Clean'],['gear','Gear stuck DOWN']],val:'clean',on:v=>{gear=v==='gear';msg=gear?'Actual burn ~double, but the <b>prediction does not change</b>: it is no longer reliable.':'';draw()}});
  const sW=U.slider(c,{label:'Real wind component (- head / + tail)',min:-100,max:60,step:10,val:0,fmt:v=>v+' kt',on:v=>{wind=v;draw()}});
  const sI=U.seg(c,{label:'Forecast winds entered in FMS?',opts:[['y','Yes'],['n','No']],val:'y',on:v=>{windIn=v==='y';msg=windIn?'':'No winds entered: predictions assume zero wind until real wind is measured.';draw()}});
  const sF=U.slider(c,{label:'Fuel on board entered',min:5000,max:12000,step:100,val:fuel,fmt:v=>U.fmtN(v)+' kg',on:v=>{fuel=v;draw()}});
  const sL=U.seg(c,{label:'Cruise level',opts:[['opt','Optimum steps'],['fix','Fixed low level']],val:'opt',on:v=>{fixedFL=v==='fix';draw()}});
  draw();
  const reset=()=>{sG.set('clean',false);gear=false;sI.set('y',false);windIn=true;sL.set('opt',false);fixedFL=false;sW.set(0);sF.set(9000);msg=''};
  return{
   ci(){reset();sC.set(200);U.later(()=>sC.to(0,2500),1200)},
   gear(){reset();sC.set(30);U.later(()=>sG.set('gear'),1000)},
   insuff(){reset();sC.set(30);sF.set(8900);U.later(()=>{sL.set('fix');msg='Fixed low cruise level: predicted fuel at destination below reserve \u2192 <b>INSUFFICIENT FUEL</b>.';draw()},1200)},
   wind(){reset();sW.set(-80);sI.set('n');U.later(()=>{msg='80 kt headwind not entered: the prediction (blue) is <b>optimistic</b>.';draw()},300)}
  };
 }
});
}
