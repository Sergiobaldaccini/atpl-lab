/* 021-03-02 · Pumps: constant-delivery (fixed displacement) with ACOV + accumulator vs variable-displacement
   (demand) axial piston pump with swashplate; relief valve; 3000 psi systems. Indicative dynamic model. */
{
const U=ATPL.U;
const CUT_OUT=3000,CUT_IN=2600,RELIEF=3500,NOM=3000;
ATPL.add({id:'h-pumps',subj:'021',sub:'021-03-02',n:2,
 title:'Pumps: constant delivery vs variable displacement',
 short:'Fixed-volume pump + automatic cut-out valve (ACOV), demand pump with swashplate (constant pressure, variable volume), relief valve, 3000 psi',
 weight:'~13%',
 expl:'Inside an <b>axial piston pump</b> a ring of small pistons turns with the drive shaft and rides on a tilted plate, the <b>swashplate</b>. The more it is tilted, the longer each piston’s stroke and the more fluid per turn. A <b>constant delivery</b> pump has a <b>fixed</b> swashplate: it always pushes the same volume, so pressure would keep rising: an <b>automatic cut-out valve (ACOV)</b> (or a separate pressure regulator) sends the flow back to the tank at low pressure when the system is full, and a <b>non-return valve</b> plus the accumulator hold the pressure. A <b>variable displacement (demand)</b> pump changes the <b>swashplate angle</b> by itself: lots of flow when actuators move, almost none when they stop, always about <b>3000 psi</b>. A <b>relief valve</b> is the last guard against overpressure.',
 traps:[
  {q:'Constant delivery (fixed swashplate) pump: CONSTANT volume, VARIABLE pressure. It needs an ACOV or a separate pressure regulator.',
   a:'When the actuators are idle the ACOV “cuts out”: pump flow goes back to the reservoir at low pressure and the system pressure is held by the non-return valve and the accumulator. Pressure falls as fluid is used, then the ACOV “cuts in” again.',
   show:s=>s.fixed()},
  {q:'Variable displacement (demand) pump: CONSTANT pressure, VARIABLE volume, by changing the swashplate angle.',
   a:'No demand → swashplate almost flat → nearly zero flow (just enough for cooling and internal leakage). <span class="no">Trap:</span> “by changing its RPM”, “by varying the inlet pressure”.',
   show:s=>s.variable()},
  {q:'The accumulator lengthens the time between ACOV cut-out and cut-in.',
   a:'It stores a volume of fluid under pressure, so the system can supply small demands for longer before the pressure falls to cut-in. Without it the ACOV would chatter on and off.',
   show:s=>s.acov()},
  {q:'The high pressure relief valve protects against excessive system pressure.',
   a:'It is the backup if the ACOV or the pump compensator fails: it opens above normal pressure and dumps flow to return. <span class="no">Trap:</span> “an accumulator” or “the ACOV” protects against overpressure.',
   show:s=>s.relief()},
  {q:'Large transport aeroplanes: typically 3000 psi (some newer types 5000 psi). Older/smaller: lower pressures.',
   a:'Higher pressure → same force with smaller actuators and pipes → lighter, and can handle higher loads. Lower pressure → simpler pumps (e.g. gear pumps), less heat and wear.',
   show:null},
  {q:'Open-centre system: when nothing is selected, fluid circulates back to the tank at low pressure. Closed-centre: the system is kept at full pressure all the time.',
   a:'Most transport aircraft use closed-centre systems with demand pumps or ACOVs.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pu-f" viewBox="0 0 360 230" role="img" aria-label="Pump, swashplate and system"></svg></div>
  <div class="kv" id="pu-k"></div><div class="graph" style="height:150px"><svg id="pu-g"></svg></div><p class="say" id="pu-say"></p><div class="ctls" id="pu-c"></div>`;
  const f=root.querySelector('#pu-f'),g=root.querySelector('#pu-g'),k=root.querySelector('#pu-k'),say=root.querySelector('#pu-say');
  let TYPE='fixed',dem=0,acc=true,fail=false,P=NOM,unload=true,Q=0,swash=0,relief=false,ang=0,cyc=0,lastSwitch=0,tnow=0,period=null;
  const hist=[];
  function step(dt){tnow+=dt;
   const leak=3,use=dem;// % of max pump flow
   const C=acc?1/25:1/1.5;// psi change per (% · s) ×100
   if(TYPE==='fixed'){
    if(!fail){if(!unload&&P>=CUT_OUT){unload=true;cyc++;if(lastSwitch)period=tnow-lastSwitch;lastSwitch=tnow}else if(unload&&P<=CUT_IN)unload=false}else unload=false;
    Q=unload?0:100;swash=1}
   else{const err=NOM-P;let q=fail?100:Math.max(0,Math.min(100,use+leak+err*.4));Q=q;swash=q/100;unload=false}
   let net=Q-use-leak;P+=net*C*100*dt;
   relief=false;if(P>RELIEF){P=RELIEF;relief=true}
   P=Math.max(0,P)}
  function draw(){
   let s='';
   // pump block with swashplate
   s+=`<rect x="14" y="40" width="130" height="120" rx="10" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5"/><text class="lbl2" x="20" y="34">${TYPE==='fixed'?'constant delivery pump':'variable displacement pump'}</text>`;
   const tilt=(TYPE==='fixed'?18:18*swash);
   s+=`<g transform="rotate(${-tilt} 40 100)"><rect x="34" y="52" width="10" height="96" rx="3" style="fill:var(--ip)"/></g><text class="lbl2" x="20" y="176">swashplate ${Math.round(tilt)}°</text>`;
   for(let i=0;i<4;i++){const ph=(ang+i*90)*Math.PI/180,yy=62+i*24,st=Math.sin(ph)*tilt*1.2;s+=`<rect x="${58+st}" y="${yy}" width="34" height="12" rx="2" style="fill:var(--ink)"/><rect x="92" y="${yy-2}" width="40" height="16" style="fill:none;stroke:var(--mute)"/>`}
   // output line, NRV, ACOV
   const pc=P>200?'var(--hot)':'var(--mute)';
   s+=`<path d="M144 100 H200" style="stroke:${!unload&&Q>1?'var(--hot)':'var(--mute)'};stroke-width:5"/>`;
   if(TYPE==='fixed'){s+=`<rect x="160" y="88" width="34" height="24" rx="4" style="fill:${unload?'var(--cold)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="177" y="83" text-anchor="middle">ACOV</text><text class="lbl2" x="177" y="104" text-anchor="middle" style="fill:var(--ink)">${unload?'OUT':'IN'}</text>`;
    if(unload)s+=`<path d="M177 112 V200 H130 V160" style="fill:none;stroke:var(--cold);stroke-width:4"/><text class="lbl2" x="150" y="216" text-anchor="middle">flow back to tank, low pressure</text>`}
   s+=`<path d="M200 92 L212 100 L200 108Z" style="fill:var(--ink)"/><text class="lbl2" x="206" y="84" text-anchor="middle">NRV</text>`;
   s+=`<path d="M212 100 H340 M300 100 V60 M250 100 V150" style="fill:none;stroke:${pc};stroke-width:5"/>`;
   // accumulator
   if(acc){const fill=Math.max(0,Math.min(1,(P-1000)/2000));s+=`<rect x="286" y="20" width="28" height="44" rx="12" style="fill:var(--card);stroke:var(--ink)"/><rect x="288" y="${22+40*(1-fill*.55)-0}" width="24" height="${40*fill*.55+2}" style="fill:var(--hot);opacity:.6"/><rect x="288" y="22" width="24" height="${40*(1-fill*.55)}" style="fill:var(--ip);opacity:.35"/><text class="lbl2" x="282" y="30" text-anchor="end">accumulator</text>`}
   // relief
   s+=`<rect x="236" y="150" width="28" height="24" rx="4" style="fill:${relief?'var(--bad)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="250" y="188" text-anchor="middle">relief ${RELIEF}</text>`;
   // actuators demand
   s+=`<rect x="320" y="110" width="30" height="${16+dem*.5}" rx="3" style="fill:${dem>0?'var(--good)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="346" y="${136+dem*.5+4}" text-anchor="end">users</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>System pressure</small><b class="${P<CUT_IN-200&&!relief?'dn':''}">${U.fmtN(Math.round(P/10)*10)}<i>psi</i></b></div><div><small>Pump flow</small><b>${Math.round(Q)}<i>%</i></b></div><div><small>${TYPE==='fixed'?'ACOV cycles':'Swashplate'}</small><b>${TYPE==='fixed'?(period?U.fmtN(period,1)+'<i>s</i>':cyc):Math.round(swash*100)+'<i>%</i>'}</b></div>`;
   say.innerHTML=relief?'<span class="no">Relief valve open</span>: the regulating device has failed and pressure reached the relief setting; the excess flow is dumped to return (lots of heat).'
    :TYPE==='fixed'?(unload?`ACOV <b>cut out</b> at ${CUT_OUT} psi: pump unloaded, NRV ${acc?'and accumulator ':''}hold system pressure. It cuts in again at ${CUT_IN} psi.`:`ACOV <b>cut in</b>: full pump volume goes to the system${dem>0?' and the users':''}; pressure rising.`)+(period?` Time between cut-outs: <b>${U.fmtN(period,1)} s</b>.`:'')
    :`Demand ${Math.round(dem)}%: the compensator sets the swashplate to <b>${Math.round(swash*100)}%</b>. Pressure stays ≈ ${NOM} psi, only the volume changes.`;
   const W=g.clientWidth,H=g.clientHeight;if(!W)return;
   const sy=p=>H-14-(H-24)*p/3800;let d='';hist.forEach((p,i)=>d+=`${i?'L':'M'}${(8+(W-16)*i/239).toFixed(1)} ${sy(p).toFixed(1)}`);
   g.innerHTML=`<line x1="8" x2="${W-8}" y1="${sy(CUT_OUT)}" y2="${sy(CUT_OUT)}" style="stroke:var(--mute);stroke-dasharray:4 4"/><text class="lbl2" x="${W-10}" y="${sy(CUT_OUT)-4}" text-anchor="end">${TYPE==='fixed'?'cut-out ':''}${CUT_OUT}</text>${TYPE==='fixed'?`<line x1="8" x2="${W-8}" y1="${sy(CUT_IN)}" y2="${sy(CUT_IN)}" style="stroke:var(--mute);stroke-dasharray:2 4"/><text class="lbl2" x="${W-10}" y="${sy(CUT_IN)+12}" text-anchor="end">cut-in ${CUT_IN}</text>`:''}<line x1="8" x2="${W-8}" y1="${sy(RELIEF)}" y2="${sy(RELIEF)}" style="stroke:var(--bad);stroke-dasharray:4 4"/><text class="lbl2" x="12" y="${sy(RELIEF)-4}">relief ${RELIEF}</text><path d="${d}" style="fill:none;stroke:var(--hot);stroke-width:2.2"/><text class="lbl2" x="12" y="${H-2}">pressure, last 12 s</text>`}
  const c=root.querySelector('#pu-c');
  const reset=()=>{cyc=0;period=null;lastSwitch=0;unload=TYPE==='fixed';P=NOM;hist.length=0};
  const sT=U.seg(c,{label:'Pump type',opts:[['fixed','Constant delivery + ACOV'],['var','Variable displacement (demand)']],val:TYPE,on:v=>{TYPE=v;reset()}});
  const sD=U.slider(c,{label:'Demand from actuators',min:0,max:100,val:dem,fmt:v=>v+' %',on:v=>{dem=v;cyc=0;period=null;lastSwitch=0}});
  const sA=U.seg(c,{label:'Accumulator',opts:[['1','Fitted'],['0','Removed']],val:'1',on:v=>{acc=v==='1';cyc=0;period=null;lastSwitch=0}});
  const sX=U.seg(c,{label:'Regulation (ACOV / compensator)',opts:[['0','Working'],['1','Failed']],val:'0',on:v=>{fail=v==='1'}});
  let acc20=0;
  U.loop(dt=>{for(let i=0;i<4;i++)step(dt/4);ang=(ang+dt*600)%360;acc20+=dt;if(acc20>.05){acc20=0;hist.push(P);if(hist.length>240)hist.shift()}draw()});
  U.observe(g,draw);
  const base=t=>{sT.set(t);sX.set('0');sA.set('1');sD.set(0)};
  return{
   fixed(){base('fixed');U.later(()=>sD.to(30,1200),1500)},
   variable(){base('var');U.later(()=>sD.to(90,2500),800);U.later(()=>sD.to(0,2500),5000)},
   acov(){base('fixed');sD.set(8);U.later(()=>sA.set('0'),6000)},
   relief(){base('var');U.later(()=>sX.set('1'),1000)}
  };
 }
});
}
