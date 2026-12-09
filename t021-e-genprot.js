/* 021-09-04 \u00b7 Generator and bus protection: GCU faults (over/under voltage, over/under frequency, over-current,
   differential feeder fault) open the generator control relay (exciter field) and the generator breaker; the bus is then
   fed through the bus tie; bus fault -> bus locked out; engine fire handle -> GCR + GCB open; crew GEN switch.
   DC: reverse-current relay / generator breaker closes when generator voltage > battery voltage and opens on reverse
   current (battery would discharge quickly through the generator). Generic, type details vary. */
{
const U=ATPL.U;
const FT={none:'No fault',ov:'Over-voltage',uv:'Under-voltage',of:'Over/under-frequency',oc:'Over-current / feeder fault',bus:'Short on AC BUS 1',fire:'ENG 1 fire handle pulled',sw:'Crew selects GEN 1 OFF'};
ATPL.add({id:'e-genprot',subj:'021',sub:'021-09-04',n:4,
 title:'Generator protection, breakers and reverse current',
 short:'A generator fault opens the exciter control relay (GCR) and the generator breaker (GCB), the bus tie feeds the bus; a bus fault locks the bus out; DC: the reverse-current relay opens when the generator voltage drops below the battery',
 weight:'~15%',
 expl:'Each AC generator has a control unit (GCU) that watches for <b>over- and under-voltage</b>, <b>over- and under-frequency</b>, <b>over-current</b> and <b>differential</b> (feeder) faults. On a generator fault it opens two things: the <b>generator control relay</b> (GCR), which cuts the <b>exciter field</b> so the generator stops producing, and the <b>generator breaker</b> (GCB), which isolates it from its bus. The bus then gets power through the <b>bus tie breaker</b> from another source. A fault <b>on the bus itself</b> is different: the bus is isolated and the tie stays <b>locked open</b>. Pulling the <b>engine fire handle</b> also opens that generator\u2019s GCR and GCB. On a DC system the <b>reverse-current relay</b> (DC generator breaker) closes only when the generator voltage is <b>higher</b> than the battery, and opens if current starts to flow <b>back</b> from the battery into the generator, which would drain the battery very quickly.',
 traps:[
  {q:'Generator protection covers over-voltage, under-voltage, over-current, over-frequency and under-frequency (plus differential faults). Vibration is not a protection input.',
   a:'<span class="no">Trap:</span> lists containing \u201cundue vibration of AC generators\u201d. Try each fault: all trip the generator.',
   show:s=>s.ac('ov')},
  {q:'AC generator fault on a twin: the protection opens the exciter control relay (GCR) and the generator breaker. The bus tie breaker closes so the other generator feeds the bus.',
   a:'<span class="no">Trap:</span> \u201conly the generator breaker\u201d, \u201calso opens the bus tie breaker\u201d (the tie is how the bus is saved), \u201cdisconnects the CSD\u201d (that is a separate crew action).',
   show:s=>s.ac('oc')},
  {q:'Engine fire handle pulled: the generator control relay and the generator breaker of that engine open (along with fuel, hydraulic and bleed shut-off). The bus stays powered through the tie.',
   a:'<span class="no">Trap:</span> \u201conly the exciter relay\u201d, \u201conly the breaker\u201d, \u201cthe tie breaker opens too\u201d.',
   show:s=>s.ac('fire')},
  {q:'DC reverse-current relay: closes when the generator voltage exceeds the battery voltage; opens when the generator voltage falls below it (current would reverse). Without it the battery would discharge very quickly through the generator.',
   a:'<span class="no">Trap:</span> \u201cat high generator voltage it inhibits flow from battery to generator\u201d (at high voltage there is no reverse flow to stop), \u201cthe battery discharges slowly\u201d.',
   show:s=>s.dc()},
  {q:'Short circuit on a bus (or poor insulation causing a short: smoke, arcing, fire): the faulty bus is isolated and its consumers are no longer fed. The tie is locked so no other generator is connected to the fault.',
   a:'<span class="no">Trap:</span> \u201cthe bus is transferred to another generator\u201d. Compare with a generator fault, where nothing is lost.',
   show:s=>s.ac('bus')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="gp-f" viewBox="0 0 360 220" role="img" aria-label="Generator protection"></svg></div>
  <div class="kv" id="gp-k"></div><p class="say" id="gp-say"></p><div class="ctls" id="gp-c"></div>`;
  const f=root.querySelector('#gp-f'),k=root.querySelector('#gp-k'),say=root.querySelector('#gp-say');
  let mode='ac',flt='none',Vg=28,ph=0;const VB=24;
  function acState(){const genF=['ov','uv','of','oc','fire','sw'].includes(flt),bus=flt==='bus';
   return{gcr:!genF,gcb:!genF&&!bus,btb:genF,lock:bus,bus1:!bus,gen1:!genF}}
  function drawAC(){const a=acState();let s='';const AC='var(--hot)';
   const ln=(d,on)=>`<path d="${d}" style="fill:none;stroke:${on?AC:'var(--line)'};stroke-width:${on?3.5:2};stroke-dasharray:${on?'7 5':'0'};stroke-dashoffset:${on?-ph*28:0}"/>`;
   const rel=(x,y,cl,lab,lock)=>`<rect x="${x-8}" y="${y-8}" width="16" height="16" style="fill:${cl?'var(--good)':'var(--card)'};stroke:${lock?'var(--bad)':'var(--ink)'};stroke-width:${lock?3:1.5}"/>${cl?`<path d="M${x-8} ${y} H${x+8}" style="stroke:#fff;stroke-width:2.5"/>`:`<path d="M${x-5} ${y+4} L${x+5} ${y-4}" style="stroke:var(--ink);stroke-width:2"/>`}<text class="lbl2" x="${x+13}" y="${y+4}" style="font-weight:600">${lab}${lock?' LOCKED':''}</text>`;
   // gen 1 with exciter
   s+=`<rect x="14" y="10" width="92" height="40" rx="6" style="fill:${a.gen1?AC:'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="60" y="28" text-anchor="middle" style="fill:${a.gen1?'#fff':'var(--mute)'};font-weight:600">GEN 1</text><text class="lbl2" x="60" y="42" text-anchor="middle" style="fill:${a.gen1?'#fff':'var(--mute)'};font-size:9px">${a.gcr?'field excited':'field cut'}</text>`;
   s+=`<rect x="254" y="10" width="92" height="40" rx="6" style="fill:${AC};stroke:var(--ink)"/><text class="lbl2" x="300" y="34" text-anchor="middle" style="fill:#fff;font-weight:600">GEN 2</text>`;
   // GCU box
   s+=`<rect x="130" y="10" width="90" height="40" rx="6" style="fill:var(--card);stroke:${flt!=='none'&&flt!=='sw'&&flt!=='fire'?'var(--bad)':'var(--ink)'};stroke-width:2"/><text class="lbl2" x="175" y="27" text-anchor="middle" style="font-weight:600">GCU 1</text><text class="lbl2" x="175" y="41" text-anchor="middle" style="font-size:9px">${({none:'monitoring',ov:'OVER-VOLT',uv:'UNDER-VOLT',of:'FREQ',oc:'OVER-CURRENT',bus:'BUS FAULT',fire:'fire handle',sw:'GEN switch'})[flt]}</text>`;
   s+=`<path d="M130 30 H106" style="stroke:var(--mute);stroke-dasharray:2 3"/>`;
   s+=rel(60,70,a.gcr,'GCR (exciter)');
   s+=ln('M60 50 V100',a.gen1)+rel(60,110,a.gcb,'GCB 1')+ln('M60 118 V150',a.gcb);
   s+=ln('M300 50 V150',true)+rel(300,110,true,'');
   s+=`<text class="lbl2" x="290" y="114" text-anchor="end" style="font-weight:600">GCB 2</text>`;
   s+=`<rect x="14" y="150" width="110" height="26" rx="5" style="fill:${a.bus1&&(a.gcb||a.btb)?AC:'var(--card)'};stroke:${a.lock?'var(--bad)':'var(--ink)'};stroke-width:${a.lock?3:1}"/><text class="lbl2" x="69" y="167" text-anchor="middle" style="fill:${a.bus1&&(a.gcb||a.btb)?'#fff':'var(--mute)'};font-weight:600">AC BUS 1</text>`;
   s+=`<rect x="236" y="150" width="110" height="26" rx="5" style="fill:${AC};stroke:var(--ink)"/><text class="lbl2" x="291" y="167" text-anchor="middle" style="fill:#fff;font-weight:600">AC BUS 2</text>`;
   s+=ln('M124 163 H236',a.btb)+rel(180,163,a.btb,'',a.lock);
   s+=`<text class="lbl2" x="180" y="196" text-anchor="middle" style="font-weight:600">bus tie breaker ${a.lock?'LOCKED OUT':a.btb?'closed':'open'}</text>`;
   if(a.lock)s+=`<path d="M40 154 l8 8 -6 0 8 10" style="fill:none;stroke:var(--bad);stroke-width:3"/>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>GCR</small><b class="${a.gcr?'':'dn'}">${a.gcr?'closed':'open'}</b></div><div><small>GCB 1</small><b class="${a.gcb?'':'dn'}">${a.gcb?'closed':'open'}</b></div><div><small>AC BUS 1</small><b class="${a.bus1?'':'dn'}">${a.bus1?'powered':'LOST'}</b></div>`;
   const M={none:'Normal: GEN 1 excited (GCR closed), GCB 1 closed, each generator on its own bus, tie open.',
    bus:'<span class="no">Bus fault</span>: GCB 1 opens and the bus tie is <b>locked out</b>: nobody may feed a short. GEN 1 is healthy (field still excited) but AC BUS 1 consumers are <b>lost</b>.',
    fire:'Fire handle pulled: GCR and GCB 1 open (GEN 1 de-excited and isolated). The tie closes and GEN 2 keeps AC BUS 1 alive.',
    sw:'Crew GEN 1 switch OFF: the generator is tripped (GCR and GCB open) and the tie closes automatically.'};
   say.innerHTML=M[flt]||`<b>${FT[flt]}</b> detected by the GCU: it opens the <b>GCR</b> (field cut, the generator stops producing) and <b>GCB 1</b>. The <b>bus tie closes</b>: AC BUS 1 is fed by GEN 2, no consumer lost.`}
  function drawDC(){let s='';const cl=Vg>VB+.5;const I=cl?(Vg-VB)*25:0;const rev=!cl&&Vg>2;
   s+=`<rect x="14" y="40" width="96" height="44" rx="6" style="fill:var(--cold);stroke:var(--ink)"/><text class="lbl2" x="62" y="60" text-anchor="middle" style="fill:#fff;font-weight:600">DC GEN</text><text class="lbl2" x="62" y="75" text-anchor="middle" style="fill:#fff">${Vg.toFixed(1)} V</text>`;
   s+=`<rect x="250" y="40" width="96" height="44" rx="6" style="fill:var(--pt);stroke:var(--ink)"/><text class="lbl2" x="298" y="60" text-anchor="middle" style="fill:#fff;font-weight:600">BATTERY</text><text class="lbl2" x="298" y="75" text-anchor="middle" style="fill:#fff">${VB} V</text>`;
   s+=`<path d="M110 62 H160 M200 62 H250" style="stroke:var(--ink);stroke-width:3"/><path d="M160 62 L${cl?200:194} ${cl?62:44}" style="stroke:${cl?'var(--good)':'var(--ink)'};stroke-width:4"/><text class="lbl2" x="180" y="100" text-anchor="middle" style="font-weight:600">reverse-current relay ${cl?'closed':'open'}</text>`;
   if(cl)s+=`<path d="M120 50 H240" style="stroke:var(--cold);stroke-width:3;stroke-dasharray:7 5;stroke-dashoffset:${-ph*28}"/><text class="lbl2" x="180" y="30" text-anchor="middle">charge current ${Math.round(I)} A \u2192</text>`;
   if(rev)s+=`<path d="M240 50 H120" style="stroke:var(--bad);stroke-width:3;stroke-dasharray:4 6"/><text class="lbl2" x="180" y="30" text-anchor="middle" style="fill:var(--bad)">\u2190 reverse current blocked</text>`;
   // meter
   s+=`<path d="M40 170 H320" style="stroke:var(--line);stroke-width:8"/><rect x="${40+280*VB/30-2}" y="160" width="4" height="20" style="fill:var(--pt)"/><circle cx="${40+280*Vg/30}" cy="170" r="8" style="fill:var(--cold)"/><text class="lbl2" x="${40+280*VB/30}" y="195" text-anchor="middle">battery ${VB} V</text><text class="lbl2" x="40" y="155">0 V</text><text class="lbl2" x="320" y="155" text-anchor="end">30 V</text><text class="lbl2" x="180" y="212" text-anchor="middle">relay closes only when generator V &gt; battery V</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Generator</small><b>${Vg.toFixed(1)}<i>V</i></b></div><div><small>Relay</small><b class="${cl?'':'dn'}">${cl?'closed':'open'}</b></div><div><small>Battery</small><b>${cl?'charging':'holding'}</b></div>`;
   say.innerHTML=cl?'Generator voltage <b>above</b> the battery: the relay is closed and the generator feeds the bus and charges the battery.':rev?'Generator voltage <b>below</b> the battery (engine slowing, generator failing): current would flow <b>back</b> into the generator and drain the battery <span class="no">very quickly</span>, so the relay <b>opens</b>.':'Generator stopped: relay open, the battery is not connected to it.'}
  function draw(dt){ph+=dt;mode==='ac'?drawAC():drawDC()}
  const c=root.querySelector('#gp-c');
  const sM=U.seg(c,{label:'System',opts:[['ac','AC generator protection'],['dc','DC reverse current']],val:'ac',on:v=>{mode=v;vis()}});
  const ga=document.createElement('div'),gd=document.createElement('div');c.appendChild(ga);c.appendChild(gd);
  const sF=U.seg(ga,{label:'Event on side 1',opts:Object.entries(FT),val:'none',on:v=>{flt=v}});
  const sV=U.slider(gd,{label:'DC generator voltage',min:0,max:29,step:.5,val:28,fmt:v=>v.toFixed(1)+' V',on:v=>{Vg=v}});
  function vis(){ga.style.display=mode==='ac'?'':'none';gd.style.display=mode==='dc'?'':'none'}
  vis();U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   ac(x){clr();sM.set('ac');sF.set('none');L(()=>sF.set(x),1200);if(x==='ov')['uv','of','oc'].forEach((y,i)=>L(()=>sF.set(y),3200+i*2000))},
   dc(){clr();sM.set('dc');sV.set(28);L(()=>sV.to(18,3000),1000);L(()=>sV.to(28,2500),5500)}
  };
 }
});
}
