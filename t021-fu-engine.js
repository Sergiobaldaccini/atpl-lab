/* 021-08 \u00b7 From tank to nozzles in a turbine engine: booster -> LP (spar) valve -> engine LP pump -> fuel/oil heat
   exchanger (fuel heater) -> LP filter with bypass and delta-P switch -> HP gear pump -> FCU/FMU -> flow meter ->
   HP shut-off valve -> nozzles. Ice crystals and filter clogging. Indicative values. */
{
const U=ATPL.U;
const BL=[['boost','Booster pump (tank)'],['lpv','LP shut-off valve'],['lpp','Engine LP pump'],['foh','Fuel/oil heat exchanger'],['flt','LP (main) filter'],['hpp','HP pump (gear)'],['fcu','Fuel control unit'],['ffm','Flow meter'],['hpv','HP shut-off valve'],['noz','Nozzles']];
ATPL.add({id:'fu-engine',subj:'021',sub:'021-08',n:6,
 title:'Tank to nozzles: heater, filter, HP pump, flow meter',
 short:'The fuel heater sits before the main filter so ice crystals cannot block it; clogged filter = bypass + light; LP pressure measured after the booster; fuel flow measured after the FCU',
 weight:'~15%',
 expl:'Follow the fuel: the <b>booster pump</b> in the tank pushes it through the <b>LP shut-off valve</b> (closed by the fire handle) to the engine\u2019s <b>LP pump</b>. Then it passes through the <b>fuel/oil heat exchanger</b>: hot engine oil warms the fuel (and the fuel cools the oil), so the water in the cold fuel cannot form <b>ice crystals</b> that would block the next item, the <b>LP filter</b>. If the filter clogs anyway, the pressure drop across it rises, a <b>bypass valve</b> opens and a light comes on: the engine keeps running on unfiltered fuel. The engine-driven <b>HP pump</b> (gear type) gives the high pressure, the <b>FCU</b> meters exactly what the engine needs, the <b>flow meter</b> measures it, and the <b>HP shut-off valve</b> (fuel lever) lets it into the nozzles.',
 traps:[
  {q:'A fuel heater is fitted upstream of the main (LP) filter to stop ice crystals (from the water in the fuel) blocking the filter. On jets it is on the engine, usually a fuel/oil heat exchanger.',
   a:'<span class="no">Trap:</span> \u201cto improve calorific value\u201d, \u201creduce viscosity\u201d, \u201cheaters in each tank\u201d. Switch the heater off with cold fuel and watch the filter.',
   show:s=>s.ice()},
  {q:'A clogged filter: the differential pressure rises, a bypass valve opens and a FILTER BYPASS caution comes on. Fuel still flows, unfiltered.',
   a:'The engine does not stop; the warning tells you contamination is reaching the HP pump and FCU.',
   show:s=>s.ice()},
  {q:'The HP pump and the FCU are protected from debris by the filter upstream of them (the LP / main fuel filter).',
   a:'Tank strainers only stop big debris; magnetic plugs are an oil-system item.',
   show:s=>s.path()},
  {q:'Fuel pressure is measured in the low-pressure line between the booster pumps and the engine (low-pressure warning when the boost pumps fail).',
   a:'Switch the boost pumps off and watch LOW PRESS come on while the engine keeps running on suction.',
   show:s=>s.boost()},
  {q:'Fuel flow is measured downstream of the FCU, just before the nozzles, normally as a mass flow (kg/h).',
   a:'So it shows what the engine actually burns. Move the thrust lever: only fuel flow (and downstream pressure) follows it.',
   show:s=>s.thrust()},
  {q:'Fuel temperature is shown in the cockpit and has a minimum limit a few degrees above the fuel\u2019s freezing point (about 3 \u00b0C).',
   a:'For Jet A-1 (\u221247 \u00b0C) that is around \u221244 \u00b0C. Cool the tank to the limit.',
   show:s=>s.cold()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fe-f" viewBox="0 0 360 250" role="img" aria-label="Engine fuel system"></svg></div>
  <div class="kv" id="fe-k"></div><p class="say" id="fe-say"></p><div class="ctls" id="fe-c"></div>`;
  const f=root.querySelector('#fe-f'),k=root.querySelector('#fe-k'),say=root.querySelector('#fe-say');
  let Tt=-10,heat=true,boost=true,thr=.6,clog=0,ph=0,hl=null;
  function step(dt){const ice=(heat?Math.max(5,Tt+20):Tt)<0;
   clog=ice?Math.min(1,clog+dt*.18):Math.max(0,clog-dt*.1);}
  function draw(){let s='';
   const Tafter=heat?Math.max(5,Tt+20):Tt;const ice=Tafter<0;const byp=clog>.7;
   const pos=(i)=>{const col=i%2,row=Math.floor(i/2);return[col?200:30,10+row*46]};
   for(let i=0;i<BL.length-1;i++){const[a,b]=[pos(i),pos(i+1)];
    s+=`<path d="M${a[0]+65} ${a[1]+16} L${b[0]+65} ${b[1]+16}" style="stroke:${i>=5?'var(--hot)':'#b8901a'};stroke-width:${i>=5?5:4};opacity:.55"/>`}
   for(let i=0;i<BL.length-1;i++){const[a,b]=[pos(i),pos(i+1)];const t=(ph*.6+i*.13)%1;const off=(i===0&&!boost);
    if(!off)s+=`<circle cx="${a[0]+65+(b[0]-a[0])*t}" cy="${a[1]+16+(b[1]-a[1])*t}" r="3.5" style="fill:${ice&&i<4?'#7cc8ff':'#8a6d0a'}"/>`}
   BL.forEach(([id,n],i)=>{const[x,y]=pos(i);let fill='var(--card)';
    if(id==='flt'&&byp)fill='#f2b630';if(id==='boost'&&!boost)fill='var(--line)';if(id==='foh'&&heat)fill='rgba(214,77,23,.25)';
    s+=`<rect x="${x}" y="${y}" width="130" height="32" rx="7" style="fill:${fill};stroke:${hl===id?'var(--hot)':'var(--ink)'};stroke-width:${hl===id?3:1.2}"/><text class="lbl2" x="${x+65}" y="${y+20}" text-anchor="middle" style="fill:var(--ink)">${n}</text>`;
    if(id==='flt'&&clog>0)s+=`<rect x="${x+6}" y="${y+26}" width="${118*clog}" height="4" style="fill:#7cc8ff"/>`});
   const[px,py]=pos(1);s+=`<text class="lbl" x="${px+65}" y="${py+46}" text-anchor="middle" style="fill:${boost?'var(--good)':'var(--bad)'}">P</text>`;
   f.innerHTML=s;
   const lp=boost?28:6,ff=Math.round(400+thr*2600),dp=Math.round(2+clog*23);
   k.innerHTML=`<div><small>Fuel press (LP)</small><b class="${boost?'':'dn'}">${lp}<i>psi</i></b></div><div><small>Fuel flow</small><b>${U.fmtN(ff)}<i>kg/h</i></b></div><div><small>Filter \u0394P</small><b class="${byp?'dn':''}">${dp}<i>psi</i></b></div>`;
   let m='';
   if(Tt<=-44)m+='<span class="no">Fuel temperature at the minimum limit</span> (freezing point + 3 \u00b0C for Jet A-1). ';
   m+=ice?`Fuel reaches the filter at ${Tafter} \u00b0C: water turns into <b>ice crystals</b> that collect on the filter. `:`Fuel reaches the filter at ${Tafter} \u00b0C${heat?' (warmed by the oil)':''}: no ice. `;
   if(byp)m+='<span class="no">FILTER BYPASS</span>: \u0394P too high, the bypass valve is open: unfiltered fuel goes to the HP pump. ';
   if(!boost)m+='Boost pumps off: <span class="no">LOW PRESS</span> at the sensor P; the LP pump still draws fuel (suction). ';
   if(hl==='ffm')m+=`Fuel flow follows the thrust lever: ${U.fmtN(ff)} kg/h measured after the FCU. `;
   say.innerHTML=m}
  const c=root.querySelector('#fe-c');
  const sT=U.slider(c,{label:'Fuel temperature in tank',min:-50,max:30,step:1,val:Tt,fmt:v=>v+' \u00b0C',on:v=>{Tt=v}});
  const sH=U.seg(c,{label:'Fuel heater (fuel/oil HX)',opts:[['1','ON'],['0','OFF']],val:'1',on:v=>{heat=v==='1'}});
  const sB=U.seg(c,{label:'Boost pumps',opts:[['1','ON'],['0','OFF']],val:'1',on:v=>{boost=v==='1'}});
  const sR=U.slider(c,{label:'Thrust lever',min:0,max:1,step:.05,val:thr,fmt:v=>v<.05?'idle':v>.95?'TO':Math.round(v*100)+' %',on:v=>{thr=v}});
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();hl=null;sB.set('1');sH.set('1');clog=0};
  return{
   ice(){base();hl='flt';sT.set(-30);L(()=>sH.set('0'),2000);L(()=>sH.set('1'),11000)},
   path(){base();sT.set(-10);const ids=BL.map(b=>b[0]);ids.forEach((id,i)=>L(()=>{hl=id},i*900));L(()=>{hl='flt'},ids.length*900)},
   boost(){base();sT.set(0);L(()=>sB.set('0'),1500);L(()=>sB.set('1'),7000)},
   thrust(){base();hl='ffm';sR.set(.1);L(()=>sR.to(1,2500),800)},
   cold(){base();sT.set(-20);L(()=>sT.to(-44,2500),800)}
  };
 }
});
}
