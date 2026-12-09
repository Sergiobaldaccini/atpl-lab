/* 021-09-04 \u00b7 Split-bus AC/DC distribution of a twin jet: generator breakers (GCB), bus tie breakers (BTB),
   external power and APU on the tie bus, TRUs to DC buses, DC tie, AC/DC essential buses, hot battery bus,
   static inverter, RAT emergency generator, load shedding. Generic architecture; type details vary. */
{
const U=ATPL.U;
ATPL.add({id:'e-dist',subj:'021',sub:'021-09-04',n:1,
 title:'Split-bus distribution: who feeds which bus',
 short:'Each generator feeds its own AC bus (never in parallel); on a failure its breaker opens and the bus tie breakers close; TRU failure: DC tie; total loss: RAT or battery + static inverter for the essential buses',
 weight:'~45%',
 expl:'Think of the buses as power strips and the breakers as doors between them. In a <b>split-bus</b> system each engine generator feeds <b>its own AC bus</b> through its <b>generator breaker</b> (GCB), and each AC bus feeds <b>its own DC bus</b> through a <b>TRU</b>. The two sides are kept apart: the <b>bus tie breakers</b> (BTB) stay open and the generators are <b>never paralleled</b>. If a generator fails, its GCB opens and the BTBs <b>close automatically</b>, so the other generator (or the APU, or ground power) feeds both sides, often with some <b>load shedding</b> (galley). If a TRU fails, the <b>DC tie</b> lets the other TRU feed both DC buses. If all AC generation is lost, the <b>essential</b> buses survive on the <b>RAT emergency generator</b>, or on the <b>battery</b>, with a <b>static inverter</b> making AC for the essential AC bus. The <b>hot battery bus</b> is wired straight to the battery and is always live.',
 traps:[
  {q:'Split-bus system, normal operation: each generator supplies its own AC bus and, through its TRU, its own DC bus. The bus tie breakers are open and the generators do not run in parallel.',
   a:'<span class="no">Trap:</span> \u201ceach generator feeds each AC bus\u201d, \u201cits own AC bus and each DC bus\u201d, \u201cthe AC buses are interconnected by the bus tie in normal operation\u201d.',
   show:s=>s.set({ph:'fl',g1:'1',g2:'1',apu:'0',fault:'none'})},
  {q:'One generator fails: its breaker opens (the generator is isolated) and the bus tie breakers close automatically, so the remaining generator, or the APU, powers both buses. Load shedding may be needed because one generator now carries everything.',
   a:'<span class="no">Trap:</span> \u201cthe load is lost until the generator is repaired\u201d, \u201cthe battery takes over the AC load\u201d, \u201cthe pilot must always close the tie by hand\u201d. Then start the APU: its generator takes the dead side and the galley comes back.',
   show:s=>s.set({ph:'fl',g1:'0',g2:'1',apu:'0',fault:'none'},()=>s.set({apu:'1'}),5000)},
  {q:'On the ground, ground power plugged into one side: the other side is powered through the bus tie breakers, automatically or from the flight deck. Nobody moves the plug. Engine generators are never paralleled with external power.',
   a:'The aircraft has one external power receptacle; the tie bus distributes it.',
   show:s=>s.set({ph:'gr',ext:'1',apu:'0',fault:'none'})},
  {q:'Both main generators lost in flight (no APU): the essential AC bus is fed by the RAT emergency generator, or without it by the battery through the static inverter. The essential DC and hot battery buses stay on the battery.',
   a:'<span class="no">Trap:</span> \u201cthe essential AC bus is fed by a TRU\u201d (a TRU needs AC in), \u201cthe battery gives AC directly\u201d. Battery time is limited.',
   show:s=>s.set({ph:'fl',g1:'0',g2:'0',apu:'0',rat:'0',fault:'none'})},
  {q:'TRU 1 fails: DC BUS 1 is fed from TRU 2 through the DC tie (cross tie). The AC side is not affected.',
   a:'The DC tie works like the AC bus tie, one level lower.',
   show:s=>s.set({ph:'fl',g1:'1',g2:'1',apu:'0',fault:'tru1'})},
  {q:'A short circuit on a bus: the bus is isolated and locked out, and the consumers fed only by that bus are lost. The tie is NOT closed onto a faulty bus. Losing a bus is usually worse than losing a generator.',
   a:'GEN 1 is healthy but has nothing to feed. Compare with the generator failure: there no consumer was lost.',
   show:s=>s.set({ph:'fl',g1:'1',g2:'1',apu:'0',fault:'bus1'})}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ed-f" viewBox="0 0 360 282" role="img" aria-label="Split-bus electrical system"></svg></div>
  <div class="kv" id="ed-k"></div><p class="say" id="ed-say"></p><div class="ctls" id="ed-c"></div>`;
  const f=root.querySelector('#ed-f'),k=root.querySelector('#ed-k'),say=root.querySelector('#ed-say');
  const S={ph:'fl',g1:'1',g2:'1',apu:'0',ext:'0',rat:'1',fault:'none'};let ph=0;
  function st(){const fl=S.ph==='fl',g1=fl&&S.g1==='1',g2=fl&&S.g2==='1',apu=S.apu==='1',ext=!fl&&S.ext==='1',b1f=S.fault==='bus1';
   let ac1=null,ac2=null;
   if(!b1f)ac1=g1?'G1':ext?'EXT':apu?'APU':g2?'G2':null;
   ac2=g2?'G2':ext?'EXT':apu?'APU':(g1&&!b1f)?'G1':null;
   const btb1=(ac1&&ac1!=='G1')||ac2==='G1',btb2=(ac2&&ac2!=='G2')||ac1==='G2';
   const gcb1=g1&&(ac1==='G1'||ac2==='G1'),gcb2=g2&&(ac1==='G2'||ac2==='G2');
   let ess=ac1?'AC1':ac2?'AC2':(fl&&S.rat==='1')?'EMER':'INV';
   const t1=!!ac1&&S.fault!=='tru1',t2=!!ac2;
   const dc1=t1?'T1':t2?'TIE':null,dc2=t2?'T2':t1?'TIE':null;
   const dess=(dc1||dc2)?'DC':ess==='EMER'?'ETRU':'BAT';
   const shed=fl&&ac1&&ac2&&ac1===ac2||(fl&&b1f&&!g2);
   return{fl,g1,g2,apu,ext,ac1,ac2,btb1,btb2,gcb1,gcb2,ess,t1,t2,dc1,dc2,dess,shed,bat:(t1||t2)?'chg':'dis',b1f}}
  function draw(dt){ph+=dt;const s0=st();let s='';
   const AC='var(--hot)',DC='var(--cold)',EM='var(--ip)';
   const box=(x,y,w,h,t,on,col,sub)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" style="fill:${on?col:'var(--card)'};stroke:var(--ink);opacity:${on?1:.8}"/><text class="lbl2" x="${x+w/2}" y="${y+h/2+(sub?-1:4)}" text-anchor="middle" style="fill:${on?'#fff':'var(--mute)'};font-weight:600">${t}</text>${sub?`<text class="lbl2" x="${x+w/2}" y="${y+h/2+10}" text-anchor="middle" style="fill:${on?'#fff':'var(--mute)'};font-size:9px">${sub}</text>`:''}`;
   const ln=(d,on,col)=>`<path d="${d}" style="fill:none;stroke:${on?col:'var(--line)'};stroke-width:${on?3.5:2};stroke-dasharray:${on?'7 5':'0'};stroke-dashoffset:${on?-ph*28:0}"/>`;
   const brk=(x,y,cl,lab,lock)=>`<rect x="${x-6}" y="${y-6}" width="12" height="12" style="fill:${cl?'var(--good)':'var(--card)'};stroke:${lock?'var(--bad)':'var(--ink)'};stroke-width:${lock?2.5:1.5}"/>${cl?`<path d="M${x-6} ${y} H${x+6}" style="stroke:#fff;stroke-width:2"/>`:`<path d="M${x-4} ${y+3} L${x+4} ${y-3}" style="stroke:var(--ink);stroke-width:1.5"/>`}<text class="lbl2" x="${x}" y="${y-9}" text-anchor="middle" style="font-size:9px">${lab}</text>`;
   // sources
   s+=box(8,8,58,30,'GEN 1',s0.g1,AC,s0.fl?'':'engine off')+box(128,8,48,30,'EXT',s0.ext,AC,s0.fl?'n/a':'')+box(184,8,48,30,'APU',s0.apu,AC)+box(294,8,58,30,'GEN 2',s0.g2,AC,s0.fl?'':'engine off');
   const tieLive=s0.btb1||s0.btb2;
   s+=ln('M37 38 V70',s0.gcb1,AC)+ln('M323 38 V70',s0.gcb2,AC);
   s+=ln('M152 38 V83',s0.ext&&tieLive,AC)+ln('M208 38 V83',s0.apu&&tieLive,AC);
   s+=ln('M120 83 H128',s0.btb1&&!!s0.ac1,AC)+ln('M138 83 H222',tieLive&&(s0.btb1&&s0.btb2||s0.ext||s0.apu),AC)+ln('M232 83 H240',s0.btb2&&!!s0.ac2,AC);
   s+=box(8,70,112,26,'AC BUS 1',!!s0.ac1,AC)+box(240,70,112,26,'AC BUS 2',!!s0.ac2,AC);
   if(s0.b1f)s+=`<path d="M40 74 l8 8 -6 0 8 9" style="fill:none;stroke:var(--bad);stroke-width:3"/><text class="lbl2" x="64" y="110" text-anchor="middle" style="fill:var(--bad)">short: bus isolated</text>`;
   s+=brk(37,54,s0.gcb1,'GCB 1')+brk(323,54,s0.gcb2,'GCB 2')+brk(133,83,s0.btb1,'BTB 1',s0.b1f)+brk(227,83,s0.btb2,'BTB 2');
   // AC ESS, TRUs, EMER
   s+=ln('M95 96 V138 H120',s0.ess==='AC1',AC)+ln('M265 96 V114 H200 V125',s0.ess==='AC2',AC);
   s+=box(120,125,100,26,'AC ESS',true,s0.ess==='INV'?EM:s0.ess==='EMER'?EM:AC);
   s+=box(238,128,62,24,'EMER GEN',s0.ess==='EMER',EM)+ln('M238 140 H220',s0.ess==='EMER',EM);
   s+=`<text class="lbl2" x="270" y="164" text-anchor="middle" style="font-size:9px">${s0.fl?(S.rat==='1'?'RAT':'no RAT'):''}</text>`;
   s+=ln('M32 96 V128',!!s0.ac1,AC)+ln('M328 96 V128',!!s0.ac2,AC);
   s+=box(8,128,48,24,'TRU 1',s0.t1,'var(--pt)')+box(304,128,48,24,'TRU 2',s0.t2,'var(--pt)');
   if(S.fault==='tru1')s+=`<path d="M12 132 L52 148 M52 132 L12 148" style="stroke:var(--bad);stroke-width:3"/>`;
   // DC
   s+=ln('M32 152 V180',s0.t1,DC)+ln('M328 152 V180',s0.t2,DC);
   s+=box(8,180,90,26,'DC BUS 1',!!s0.dc1,DC)+box(130,180,100,26,'DC ESS',true,s0.dess==='BAT'?'var(--bad)':DC)+box(262,180,90,26,'DC BUS 2',!!s0.dc2,DC);
   s+=ln('M98 193 H130',s0.dess==='DC',DC);
   const tieDC=s0.dc1==='TIE'||s0.dc2==='TIE';
   s+=ln('M60 206 V216 H300 V206',tieDC,DC)+brk(180,216,tieDC,'');
   s+=`<text class="lbl2" x="215" y="228" text-anchor="middle" style="font-size:9px">DC tie</text>`;
   // battery row
   s+=box(8,236,76,26,'BATTERY',true,s0.bat==='dis'?'var(--bad)':DC,s0.bat==='dis'?'discharging':'charging');
   s+=box(96,236,96,26,'HOT BAT BUS',true,DC,'always live');
   s+=box(212,236,72,26,'STAT INV',s0.ess==='INV',EM,'DC \u2192 AC');
   s+=ln('M84 249 H96',true,DC)+ln('M150 236 V206',s0.dess==='BAT',DC)+ln('M192 249 H212',s0.ess==='INV',DC)+ln('M250 236 V162 H200 V151',s0.ess==='INV',EM);
   s+=ln('M46 236 V222',s0.bat==='chg',DC);
   s+=`<text class="lbl2" x="352" y="276" text-anchor="end" style="font-size:9px">dashed = live \u00b7 green box = breaker closed</text>`;
   f.innerHTML=s;
   const nm={G1:'GEN 1',G2:'GEN 2',APU:'APU',EXT:'EXT'};
   k.innerHTML=`<div><small>AC BUS 1</small><b class="${s0.ac1?'':'dn'}">${s0.ac1?nm[s0.ac1]:'OFF'}</b></div><div><small>AC BUS 2</small><b class="${s0.ac2?'':'dn'}">${s0.ac2?nm[s0.ac2]:'OFF'}</b></div><div><small>Galley</small><b class="${s0.shed?'dn':''}">${s0.shed?'SHED':'on'}</b></div>`;
   let m;
   if(s0.b1f)m='<span class="no">AC BUS 1 short</span>: GCB 1 opens and BTB 1 is <b>locked out</b>, so nobody feeds the fault. Everything wired only to AC BUS 1 (and TRU 1) is lost; DC BUS 1 survives through the DC tie, AC ESS moved to AC BUS 2.';
   else if(!s0.ac1&&!s0.ac2)m=s0.ess==='EMER'?'All main AC lost: the <b>RAT</b> drives the emergency generator for the <b>essential</b> AC bus (and DC via an essential TRU). The battery holds the hot bus.':s0.fl?'All AC generation lost, no RAT: the <b>battery</b> feeds DC ESS and the hot bus, and the <b>static inverter</b> makes 115 V AC for the AC ESS bus. <span class="no">Time-limited.</span>':'Ground, no power source: only the battery buses. Connect ground power or start the APU.';
   else if(!s0.fl&&s0.ext)m='Ground power enters the <b>tie bus</b>: both bus tie breakers close and it feeds AC BUS 1 <b>and</b> AC BUS 2. Engine generators off line.';
   else if(!s0.fl&&s0.apu)m='The APU generator feeds both buses through the tie bus.';
   else if(S.fault==='tru1')m='TRU 1 failed: the <b>DC tie</b> closes and TRU 2 feeds both DC buses.';
   else if(s0.ac1===s0.ac2)m=`One source (${nm[s0.ac1]}) feeds <b>both</b> AC buses through the closed bus tie breakers. Its breaker on the failed side is open. <b>Load shedding</b>: the galley is switched off so the single generator is not overloaded.`;
   else if(s0.ac1==='APU'||s0.ac2==='APU')m='The APU generator has taken the dead side through the tie: each side has its own source again, galley back on.';
   else m='Normal: <b>each generator feeds its own side</b>. Bus tie breakers open, no paralleling. Each TRU feeds its own DC bus and the batteries charge.';
   say.innerHTML=m}
  const c=root.querySelector('#ed-c');const C={};
  const mk=(key,label,opts)=>C[key]=U.seg(c,{label,opts,val:S[key],on:v=>{S[key]=v;vis()}});
  mk('ph','Phase',[['gr','Ground, engines off'],['fl','In flight']]);
  mk('g1','GEN 1',[['1','On'],['0','Failed']]);mk('g2','GEN 2',[['1','On'],['0','Failed']]);
  mk('apu','APU generator',[['0','Off'],['1','On']]);mk('ext','Ground power',[['0','Not connected'],['1','Connected']]);
  mk('rat','RAT emergency generator',[['1','Fitted'],['0','Not fitted']]);
  mk('fault','Other fault',[['none','None'],['tru1','TRU 1 fails'],['bus1','AC BUS 1 short']]);
  function vis(){const fl=S.ph==='fl';C.g1.el.style.display=C.g2.el.style.display=C.rat.el.style.display=fl?'':'none';C.ext.el.style.display=fl?'none':''}
  vis();U.loop(draw);
  let tm=[];
  return{set(o,then,ms){tm.forEach(clearTimeout);tm=[];const d={ph:'fl',g1:'1',g2:'1',apu:'0',ext:'0',rat:'1',fault:'none'};Object.assign(d,o);
    if(Object.keys(o).length<3)Object.assign(d,S,o);
    for(const key in d)C[key].set(d[key]);if(then)tm.push(U.later(then,ms))}};
 }
});
}
