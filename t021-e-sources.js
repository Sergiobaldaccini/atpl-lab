/* 021-09-03 \u00b7 Power sources and converters on a large transport: IDG 1/2, APU generator (constant speed, 115 V 400 Hz
   3-phase), external power, RAT emergency generator or hydraulic-driven generator, TRUs (AC -> DC, lower voltage,
   charge the batteries), static inverter (battery DC -> 115 V AC for essential AC), bus tie / transfer on a generator
   failure. Generic architecture, type details vary. */
{
const U=ATPL.U;
const SC={gate:'At the gate, engines off',norm:'Normal flight',one:'GEN 1 fails',both:'Both IDGs fail',hyd:'Both fail, RAT hydraulic only'};
ATPL.add({id:'e-sources',subj:'021',sub:'021-09-03',n:5,
 title:'Power sources and converters: TRU, inverter, APU, RAT',
 short:'TRU = AC to DC (115 V AC \u2192 28 V DC, charges the batteries); static inverter = DC to AC (battery \u2192 115 V AC essential); backups after both IDGs: APU generator, RAT or hydraulic-driven generator',
 weight:'~25%',
 expl:'A jet makes its main power as <b>115/200 V AC, 400 Hz</b> from the engine generators (IDGs). Everything else is converted. A <b>TRU</b> (transformer rectifier unit) turns AC into <b>28 V DC</b> and also <b>charges the batteries</b>. A <b>static inverter</b> does the opposite: it turns <b>battery DC into 115 V AC</b> for the essential AC instruments when nothing else is left. (Old aircraft used a rotary inverter: a DC motor driving an AC generator.) Other AC sources: the <b>APU generator</b> (the APU runs at constant speed, so it needs no CSD), <b>external power</b> on the ground, and in an emergency the <b>RAT</b> or a <b>hydraulic-driven generator</b>. If one generator fails, its breaker opens and its bus is <b>fed through the bus tie</b> from another source.',
 traps:[
  {q:'TRU: converts AC to DC, usually to a lower voltage (115 V AC \u2192 28 V DC). On aircraft with AC as primary power it supplies the DC system and charges the batteries in flight.',
   a:'<span class="no">Trap:</span> \u201cthe static inverter charges the battery\u201d, \u201cAC bus via current limiters\u201d, \u201crotary converter\u201d. Watch the blue DC flow from the TRUs to the battery.',
   show:s=>s.sc('norm')},
  {q:'Inverter (static): DC in, AC out at a different voltage (e.g. 24\u201328 V DC \u2192 115 V AC 400 Hz). With total AC generator failure it feeds the essential AC services from the batteries. A rotary inverter = DC motor + AC generator.',
   a:'<span class="no">Trap:</span> \u201cTRU converts DC to AC\u201d, \u201cinverter 24 V DC \u2192 27 V AC\u201d, \u201csame voltage in and out\u201d. RAT hydraulic only: only battery + inverter left.',
   show:s=>s.sc('hyd')},
  {q:'A generator fails: its breaker opens (the generator is isolated) and its bus consumers are transferred to another source through the bus tie.',
   a:'<span class="no">Trap:</span> \u201cthe consumers are no longer supplied\u201d, \u201cdisconnected from its drive\u201d (that is the IDG disconnect, a different action).',
   show:s=>s.sc('one')},
  {q:'Both engine AC sources lost: other AC sources are the APU generator, the RAT emergency generator and a hydraulic-driven generator. Not the PMG (it only excites its own generator) and not another IDG.',
   a:'With an APU available: start it and let its generator take the AC buses (the RAT may already have dropped automatically).',
   show:s=>s.sc('both')},
  {q:'At the gate with engines shut down, the primary electrical source is the APU generator (or ground power). The APU generator gives 115 V, 400 Hz, three-phase AC, driven at constant speed by the APU itself.',
   a:'<span class="no">Trap:</span> \u201cthe battery\u201d, \u201cthe RAT\u201d, \u201ca DC generator\u201d.',
   show:s=>s.sc('gate')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ps-f" viewBox="0 0 360 260" role="img" aria-label="Electrical power sources"></svg></div>
  <p class="say" id="ps-say"></p><div class="ctls" id="ps-c"></div>`;
  const f=root.querySelector('#ps-f'),say=root.querySelector('#ps-say');
  let sc='norm',apu=false,ph=0;
  function state(){const st={g1:false,g2:false,apu:false,rat:false,ac1:null,ac2:null,ess:null,tru:false,dc:true,inv:false,bat:'chg',tie:false};
   if(sc==='gate'){st.apu=true;st.ac1=st.ac2='APU';st.tie=true}
   if(sc==='norm'){st.g1=st.g2=true;st.ac1='G1';st.ac2='G2'}
   if(sc==='one'){st.g2=true;st.ac1=st.ac2='G2';st.tie=true;if(apu){st.apu=true;st.ac1='APU';st.tie=true}}
   if(sc==='both'){st.rat=true;st.ess='RAT';if(apu){st.apu=true;st.ac1=st.ac2='APU';st.tie=true;st.ess='AC'}}
   if(sc==='hyd'){if(apu){st.apu=true;st.ac1=st.ac2='APU';st.tie=true;st.ess='AC'}else{st.inv=true;st.ess='INV';st.bat='dis'}}
   if(st.ac1&&!st.ess)st.ess='AC';
   st.tru=!!(st.ac1||st.ac2);if(!st.tru&&st.ess==='RAT')st.tru=true;if(!st.tru)st.bat='dis';return st}
  function draw(dt){ph+=dt;const st=state();let s='';
   const box=(x,y,w,h,t,on,col)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" style="fill:${on?col:'var(--card)'};stroke:var(--ink);opacity:${on?1:.75}"/><text class="lbl" x="${x+w/2}" y="${y+h/2+4}" text-anchor="middle" style="fill:${on?'#fff':'var(--mute)'}">${t}</text>`;
   const ln=(d,on,col)=>`<path d="${d}" style="fill:none;stroke:${on?col:'var(--line)'};stroke-width:${on?4:2};stroke-dasharray:${on?'8 5':'0'};stroke-dashoffset:${on?-ph*30:0}"/>`;
   const AC='var(--hot)',DC='var(--cold)';
   s+=box(10,10,60,30,'IDG 1',st.g1,AC)+box(150,10,60,30,'APU',st.apu,AC)+box(290,10,60,30,'IDG 2',st.g2,AC);
   s+=ln('M40 40 V70',st.g1,AC)+ln('M320 40 V70',st.g2,AC)+ln('M180 40 V58 M180 58 H40 M180 58 H320',st.apu,AC);
   s+=box(10,70,90,26,'AC BUS 1',!!st.ac1,AC)+box(260,70,90,26,'AC BUS 2',!!st.ac2,AC);
   s+=ln('M100 83 H260',st.tie,AC)+`<text class="lbl2" x="180" y="78" text-anchor="middle">bus tie ${st.tie?'closed':'open'}</text>`;
   s+=box(130,120,100,26,'AC ESS',!!st.ess,AC);
   s+=ln('M55 96 V133 H130',st.ess==='AC',AC);
   s+=box(282,112,68,30,'RAT gen',st.rat,'var(--ip)')+ln('M282 127 H230',st.rat,'var(--ip)');
   if(sc==='hyd'&&!apu)s+=`<text class="lbl2" x="316" y="156" text-anchor="middle">RAT: hydraulic only</text>`;
   s+=box(10,170,60,26,'TRU 1',st.tru&&!!st.ac1,'var(--pt)')+box(290,170,60,26,'TRU 2',st.tru&&!!st.ac2,'var(--pt)');
   s+=ln('M40 96 V170',!!st.ac1,AC)+ln('M320 96 V170',!!st.ac2,AC);
   if(st.ess==='RAT')s+=box(150,160,60,22,'ESS TRU',true,'var(--pt)')+ln('M180 146 V160',true,'var(--ip)');
   s+=box(100,210,160,26,'DC BUSES 28 V',true,DC);
   s+=ln('M40 196 V223 H100',st.tru&&!!st.ac1,DC)+ln('M320 196 V223 H260',st.tru&&!!st.ac2,DC)+(st.ess==='RAT'?ln('M180 182 V210',true,DC):'');
   s+=box(10,236,70,22,'BATTERY',st.bat==='dis','var(--bad)')+ln('M80 247 H120 V236',true,DC);
   s+=`<text class="lbl2" x="86" y="258">${st.bat==='dis'?'discharging':'charging from TRUs'}</text>`;
   s+=box(270,236,80,22,'INVERTER',st.inv,'var(--ip)')+ln('M260 223 H310 V236',st.inv,DC)+ln('M310 236 V200 M310 200 H240 V146',st.inv,AC);
   f.innerHTML=s;
   const M={gate:'On the ground with engines off the <b>APU generator</b> (or a ground power unit) feeds everything; the TRUs give DC and recharge the batteries.',
    norm:'Each IDG feeds its own AC bus (115 V 400 Hz). <b>TRUs</b> convert AC into 28 V DC and keep the batteries <b>charged</b>.',
    one:apu?'GEN 1 off line (breaker open). The <b>APU generator</b> has taken AC BUS 1.':'GEN 1 off line: its breaker opens and <b>AC BUS 1 is fed through the bus tie</b> from IDG 2. No consumer is lost.',
    both:apu?'APU running: its generator takes both AC buses. Full electrics back.':'Both IDGs lost: the <b>RAT</b> drops and drives an emergency generator for the essential AC (and an essential TRU for DC). Start the APU if available.',
    hyd:apu?'APU generator restores AC.':'<span class="no">RAT gives only hydraulics</span>: the <b>battery</b> feeds the essential DC and the <b>static inverter</b> turns it into 115 V AC for the essential AC bus. Time-limited.'};
   say.innerHTML=M[sc]}
  const c=root.querySelector('#ps-c');
  const sS=U.seg(c,{label:'Situation',opts:Object.entries(SC),val:sc,on:v=>{sc=v}});
  const sA=U.seg(c,{label:'APU generator',opts:[['0','Not running'],['1','Running']],val:'0',on:v=>{apu=v==='1'}});
  U.loop(dt=>draw(dt));
  return{sc(v){sA.set('0');sS.set(v);if(v==='both')U.later(()=>sA.set('1'),4000)}};
 }
});
}
