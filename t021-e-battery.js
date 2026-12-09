/* 021-09-02 \u00b7 Batteries: lead-acid (2.1-2.2 V/cell, voltage falls during discharge), NiCd (1.2 V/cell, KOH, flat voltage,
   thermal runaway on charge: hotter -> lower internal resistance -> more current), Li-ion (3.6-3.7 V/cell, cell-to-cell
   propagation, vented steel box, BMS monitors V/I/T), capacity Ah, series/parallel, charging after engine start,
   battery-only flight time. Indicative values. */
{
const U=ATPL.U;
const CH={pb:{n:'Lead-acid',cells:12,cap:40,ocv:s=>1.95+.17*s,R:.0012,ch:2.33,col:'#7a8a99'},
          nc:{n:'Nickel-cadmium',cells:20,cap:40,ocv:s=>s>.08?1.2+.06*s:1.0+2.5*s,R:.0008,ch:1.4,col:'#5b8bd0'},
          li:{n:'Lithium-ion',cells:8,cap:65,ocv:s=>3.3+.8*s,R:.003,ch:4.0,col:'#9b6bd8'}};
ATPL.add({id:'e-battery',subj:'021',sub:'021-09-02',n:1,
 title:'Batteries: lead-acid, NiCd, lithium-ion',
 short:'Cell voltages 2 / 1.2 / 3.7 V; capacity in Ah (10 Ah = 5 A for 2 h); series adds volts, parallel adds Ah; NiCd and lithium thermal runaway; battery-only time is limited',
 weight:'~30%',
 expl:'A battery is a stack of <b>cells</b> that turn chemical energy into DC. <b>Lead-acid</b> cells give about <b>2 V</b> (2.1\u20132.2 V fully charged, off load) and their voltage sinks steadily as they discharge. <b>Nickel-cadmium</b> cells give <b>1.2 V</b>, use <b>potassium hydroxide</b> as electrolyte and hold an almost <b>constant voltage</b> until nearly empty. <b>Lithium-ion</b> cells give about 3.7 V and store the most energy per kg. <b>Capacity</b> is in <b>ampere-hours</b>: 40 Ah = 20 A for 2 h. Cells in <b>series</b> add their voltages, in <b>parallel</b> their capacities. The danger is <b>thermal runaway</b>: heat makes the cell pass more current, which makes more heat. With all generators failed the battery is the last source, and it only lasts <b>a limited time</b>.',
 traps:[
  {q:'Battery capacity is the number of ampere-hours a fully charged battery can deliver: 10 Ah = 5 A for 2 hours; 100 Ah \u2248 10 A for 10 hours.',
   a:'<span class="no">Trap:</span> \u201c5 A for 1 hour\u201d, volts \u00d7 amps, number of charge cycles. Set 20 A: the 40 Ah battery lasts about 2 h.',
   show:s=>s.dis('pb',20)},
  {q:'All generators failed, only the battery left: power is time-limited, so shed loads and land. AC users only work through the static inverter.',
   a:'<span class="no">Trap:</span> \u201cno special considerations\u201d, \u201cthe most important thing is battery temperature\u201d. Raise the load: the time left shrinks.',
   show:s=>s.dis('nc',60)},
  {q:'Cell voltages: lead-acid about 2 V (2.1\u20132.2 V fully charged, no load); NiCd 1.2 V; electrolyte of NiCd = potassium hydroxide.',
   a:'Advantage of NiCd: it keeps a constant output voltage during discharge (lead-acid sinks steadily). Discharge both and compare.',
   show:s=>s.compare()},
  {q:'NiCd thermal runaway during charging: as the cell gets hotter its internal resistance falls, the charging current rises, it gets hotter still. That is why NiCd batteries are temperature-monitored while charging.',
   a:'<span class="no">Trap:</span> \u201cevaporation of the electrolyte\u201d, \u201cplugged vent\u201d. Watch BAT OVHT disconnect the charger.',
   show:s=>s.runaway('nc')},
  {q:'Lithium-ion: thermal runaway in one cell spreads to the neighbouring cells (fire, possible explosion). Causes: overcharging, internal or external short circuit, physical damage (even a small dent). Hence a vented metal containment box and monitoring of each cell\u2019s voltage, current and temperature.',
   a:'A hot, swelling device: stop charging, extinguish flames if any, then cool it (water or non-alcoholic liquid) and watch it for the rest of the flight.',
   show:s=>s.runaway('li')},
  {q:'Two identical batteries in parallel: same voltage, double the capacity. In series: double the voltage, same capacity.',
   a:'Switch the connection and watch V and Ah.',
   show:s=>s.conn()},
  {q:'After engine start the generator (28 V) charges the battery: the voltmeter shows the bus voltage (\u224828 V), the battery ammeter a large positive (charging) current that falls towards zero as the battery recovers. \u201c+24 A\u201d = being charged at 24 A.',
   a:'A charging 12 V battery reads about 14 V. A battery condition check is done with a load applied: an off-load voltage can look fine on a weak battery.',
   show:s=>s.charge()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="bt-f" viewBox="0 0 360 200" role="img" aria-label="Battery"></svg></div>
  <div class="kv" id="bt-k"></div><p class="say" id="bt-say"></p><div class="ctls" id="bt-c"></div>`;
  const f=root.querySelector('#bt-f'),k=root.querySelector('#bt-k'),say=root.querySelector('#bt-say');
  let C='pb',mode='dis',I=20,soc=1,T=20,conn='1',run=false,hot=[],ph=0,ovht=false,hist=[];
  const cfg=()=>{const c=CH[C];const ns=conn==='s'?2:1,np=conn==='p'?2:1;return{c,ns,np,cap:c.cap*np}};
  let hotT=0;
  function step(dt){const {c,cap}=cfg();ph+=dt;const SP=120;
   if(mode==='dis'){soc=Math.max(0,soc-I*dt*SP/(cap*3600));T+=(20+I*I*.002-T)*dt*.2}
   else if(run&&C==='nc'){let ich=ovht?0:Math.min(250,40*(1+(T-20)*.06));I=-ich;T+=ovht?(20-T)*dt*.1:ich*.04*dt;if(T>70)ovht=true}
   else if(run&&C==='li'){I=0;T+=dt*15;hotT+=dt;if(hot.length===0)hot=[3];if(hotT>1.3&&hot.length<c.cells){hotT=0;const lo=Math.min(...hot)-1,hi=Math.max(...hot)+1;hot.push(hi<c.cells&&(hot.length%2||lo<0)?hi:lo)}}
   else{const ich=Math.min(80,120*(1-soc)+1);I=-ich;soc=Math.min(1,soc+ich*dt*SP/(cap*3600));T+=((20+ich*.1)-T)*dt*.2}
   hist.push(soc);if(hist.length>200)hist.shift()}
  function draw(){const {c,ns,np,cap}=cfg();let s='';
   const vb=mode==='dis'?(c.ocv(soc)*c.cells-I/np*c.R*c.cells*2)*ns:28*ns;
   const n=c.cells,bw=Math.min(36,300/n);
   for(let b=0;b<(conn==='1'?1:2);b++){const y0=conn==='p'?30+b*50:30,x0=conn==='s'?20+b*160:20,w=conn==='s'?150/n:bw;
    for(let i=0;i<n;i++){const x=x0+i*w,isHot=b===0&&hot.includes(i)&&C==='li';const fill=isHot?'var(--bad)':c.col;
     s+=`<rect x="${x+1}" y="${y0}" width="${w-2}" height="40" rx="3" style="fill:var(--card);stroke:var(--ink)"/><rect x="${x+2}" y="${y0+39-38*soc}" width="${w-4}" height="${38*soc}" rx="2" style="fill:${fill};opacity:.8"/>`;
     if(isHot)s+=`<path d="M${x+w/2} ${y0-2} q-6 -10 0 -18 q6 10 0 18" style="fill:var(--hot)"/>`}}
   if(conn==='s')s+=`<path d="M170 50 H180" style="stroke:var(--ink);stroke-width:3"/>`;
   if(C==='li')s+=`<rect x="14" y="22" width="${conn==='s'?336:310}" height="${conn==='p'?106:56}" rx="6" style="fill:none;stroke:var(--mute);stroke-width:3"/><text class="lbl2" x="16" y="${conn==='p'?142:92}">steel containment box, vented overboard</text>`;
   const gy=150;let p='';hist.forEach((v,i)=>p+=(i?'L':'M')+(20+i*1.6)+' '+(gy+40-v*40));s+=`<path d="M20 ${gy} V${gy+40} H340" style="fill:none;stroke:var(--line)"/><path d="${p}" style="fill:none;stroke:var(--cold);stroke-width:2"/><text class="lbl2" x="24" y="${gy-4}">state of charge</text>`;
   if(ovht)s+=`<rect x="270" y="${gy-22}" width="74" height="22" rx="4" style="fill:var(--bad)"/><text class="lbl2" x="307" y="${gy-7}" text-anchor="middle" style="fill:#fff">BAT OVHT</text>`;
   f.innerHTML=s;
   const tl=mode==='dis'&&I>0?cap*soc/I*60:Infinity;
   k.innerHTML=`<div><small>Battery voltage</small><b>${vb.toFixed(1)}<i>V</i></b></div><div><small>Ammeter</small><b class="${I>0?'dn':'up'}">${I>0?'\u2212':'+'}${Math.abs(I).toFixed(0)}<i>A</i></b></div><div><small>${mode==='dis'?'Time left':'Temp.'}</small><b class="${tl<30||T>60?'dn':''}">${mode==='dis'?(tl===Infinity?'\u221e':tl>=60?Math.floor(tl/60)+'h'+String(Math.round(tl%60)).padStart(2,'0'):Math.round(tl)+'<i>min</i>'):Math.round(T)+'<i>\u00b0C</i>'}</b></div>`;
   let m=`<b>${c.n}</b>: ${n*ns} cells of ${c.ocv(1).toFixed(2)} V (full), ${cap} Ah${conn==='s'?' (two in series: volts add)':conn==='p'?' (two in parallel: Ah add)':''}. `;
   if(mode==='dis')m+=`Discharging at ${I} A: about <b>${tl===Infinity?'\u2014':(cap*soc/I).toFixed(1)+' h'}</b> left. ${C==='nc'?'NiCd voltage stays almost flat until nearly empty.':C==='pb'?'Lead-acid voltage sinks steadily with the charge.':''}`;
   else if(run&&C==='nc')m+=ovht?'<b>BAT OVHT</b>: the temperature sensor has disconnected the charger: runaway stopped.':'<span class="no">Thermal runaway</span>: hotter cells \u2192 lower internal resistance \u2192 more charging current \u2192 hotter still\u2026';
   else if(run&&C==='li')m+='<span class="no">Lithium thermal runaway</span>: one damaged cell overheats and <b>spreads to its neighbours</b>. The steel box contains it and vents the gases overboard.';
   else m+=`Generator on: bus ${28*ns} V. Charging current <b>+${Math.abs(I).toFixed(0)} A</b>, falling as the battery fills up.`;
   say.innerHTML=m}
  const c=root.querySelector('#bt-c');
  const sC=U.seg(c,{label:'Battery type',opts:Object.entries(CH).map(([a,b])=>[a,b.n]),val:C,on:v=>{C=v;reset()}});
  const sM=U.seg(c,{label:'Situation',opts:[['dis','All generators failed (discharge)'],['ch','Engine running (charging)']],val:mode,on:v=>{mode=v;if(v==='ch'){I=0}else{I=sI.get()}run=false;hot=[];ovht=false}});
  const sI=U.slider(c,{label:'Load on the battery',min:5,max:100,step:5,val:I,fmt:v=>v+' A',on:v=>{if(mode==='dis')I=v}});
  const sN=U.seg(c,{label:'Second identical battery',opts:[['1','None'],['s','In series'],['p','In parallel']],val:'1',on:v=>{conn=v}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn red">Trigger thermal runaway</button>';c.appendChild(bt);
  bt.firstChild.addEventListener('click',()=>{if(C==='pb'){U.toast('Lead-acid is the least prone: try NiCd or lithium-ion.');return}sM.set('ch');run=true;ovht=false;T=35;hot=[];hotT=0});
  function reset(){soc=1;T=20;run=false;hot=[];ovht=false;hist=[]}
  U.loop(dt=>{step(dt);draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   dis(ch,i){clr();sC.set(ch);sN.set('1');sM.set('dis');sI.set(10);L(()=>sI.to(i,1500),600)},
   compare(){clr();sN.set('1');sC.set('pb');sM.set('dis');sI.set(60);L(()=>{sC.set('nc');sI.set(60)},6000)},
   runaway(ch){clr();sN.set('1');sC.set(ch);L(()=>bt.firstChild.click(),800)},
   conn(){clr();sC.set('nc');sM.set('dis');sI.set(20);sN.set('1');L(()=>sN.set('p'),2000);L(()=>sN.set('s'),4500)},
   charge(){clr();sC.set('nc');sN.set('1');sM.set('dis');sI.set(100);L(()=>{soc=.45},50);L(()=>sM.set('ch'),1500)}
  };
 }
});
}
