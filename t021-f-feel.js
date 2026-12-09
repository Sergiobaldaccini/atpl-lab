/* 021-05 · Artificial feel (q-feel), trimming in irreversible systems (THS screw jack, rudder trim moves rudder AND pedals),
   rudder limiting: ratio changer vs variable stop. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'f-feel',subj:'021',sub:'021-05',n:3,
 title:'Artificial feel, trim and rudder limiting',
 short:'Q-feel grows with speed, trimmable horizontal stabiliser on a screw jack, rudder trim moves rudder and pedals, ratio changer vs variable stop',
 weight:'~15%',
 expl:'With irreversible controls the pilot feels nothing from the air, so a <b>feel unit</b> makes a force: a spring (force grows with deflection) plus, on many aircraft, a piston fed with <b>dynamic pressure (q-feel)</b> so the force also grows with speed. <b>Trim</b> removes the steady force so the aircraft holds its attitude hands-off. On jets pitch trim moves the whole <b>trimmable horizontal stabiliser (THS)</b> with a <b>screw jack</b>; rudder trim moves the neutral point of the <b>feel and centring unit</b>, so <b>both rudder and pedals move</b>. At high speed full rudder would overload the fin, so rudder travel is limited: a <b>ratio changer</b> gives less rudder for the same (full) pedal travel; a <b>variable stop</b> limits <b>both</b> pedal and rudder travel.',
 traps:[
  {q:'An artificial feel unit is needed when the surfaces are moved by irreversible (fully powered) actuators.',
   a:'<span class="no">Trap:</span> “when elevators have servo tabs” or “reversible servo units”. Those already feed back real loads.',
   show:s=>s.feel()},
  {q:'Q-feel: for the same stick deflection the force increases with airspeed (dynamic pressure from the pitot-static system).',
   a:'Move the speed slider: same deflection, heavier stick.',
   show:s=>s.feel()},
  {q:'Irreversible system, rudder trim: the trim actuator moves the feel and centring unit, so the rudder AND the rudder pedals move. There is no trim tab to move.',
   a:'<span class="no">Trap:</span> “only the trim tab moves” or “the rudder moves, pedals stay”.',
   show:s=>s.rtrim()},
  {q:'Pitch trim on a large jet usually moves the whole horizontal stabiliser (THS) via a screw jack, not a trim tab.',
   a:'The stabiliser has a far bigger area than a tab, so it can trim large CG and speed changes without using elevator travel.',
   show:s=>s.ths()},
  {q:'Ratio changer: full pedal travel remains, but the rudder deflection per unit of pedal is reduced as IAS increases.',
   a:'Compare at 300 kt: pedals still go to the stop, rudder much less.',
   show:s=>s.rud('ratio')},
  {q:'Variable stop: limits both rudder and pedal travel as IAS increases. Purpose of both systems: protect the fin/structure from excessive loads at high speed.',
   a:'<span class="no">Trap:</span> “to reduce directional stability”, “gust locks/blow-back are rudder limiters”.',
   show:s=>s.rud('stop')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fe-f" viewBox="0 0 360 200" role="img" aria-label="Feel, trim and rudder limiter"></svg></div>
  <div class="kv" id="fe-k"></div><p class="say" id="fe-say"></p><div class="ctls" id="fe-c"></div><div class="ctls" id="fe-c2"></div>`;
  const f=root.querySelector('#fe-f'),k=root.querySelector('#fe-k'),say=root.querySelector('#fe-say'),c2=root.querySelector('#fe-c2');
  let V='feel',ias=250,defl=5,qf=true,rt=0,ths=0,ped=10,lim='ratio',rtD=0,thsD=0;
  let ctl={};
  function draw(){let s='',m='',kv='';
   if(V==='feel'){
    const q=(ias/250)**2,F=defl*(2+(qf?6*q:0));
    s+=`<rect x="30" y="40" width="160" height="60" rx="6" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5"/><text class="lbl2" x="34" y="34">feel unit</text>`;
    const sx=60+defl*6;s+=`<path d="M40 70 ${[0,1,2,3,4,5].map(i=>`L${40+(sx-40)*(i+1)/7} ${i%2?62:78}`).join(' ')} L${sx} 70" style="fill:none;stroke:var(--ink);stroke-width:2"/><rect x="${sx}" y="56" width="8" height="28" style="fill:var(--ip)"/><text class="lbl2" x="40" y="96">spring (deflection)</text>`;
    if(qf){s+=`<rect x="110" y="122" width="80" height="26" rx="4" style="fill:var(--cold);opacity:${.15+q*.3};stroke:var(--ink)"/><text class="lbl2" x="114" y="139">q-pot · pitot − static</text><line x1="150" y1="122" x2="${sx+4}" y2="84" style="stroke:var(--cold);stroke-width:3"/>`}
    s+=`<line x1="${sx+8}" y1="70" x2="250" y2="70" style="stroke:var(--mute);stroke-width:3"/><g transform="rotate(${defl*3} 250 180)"><line x1="250" y1="180" x2="250" y2="70" style="stroke:var(--ink);stroke-width:6;stroke-linecap:round"/></g><text class="lbl2" x="270" y="190">column</text>`;
    const W=Math.min(140,F*1.4);s+=`<rect x="200" y="20" width="${W}" height="12" rx="3" style="fill:var(--hot)"/><text class="lbl2" x="200" y="14">stick force</text>`;
    kv=`<div><small>Deflection</small><b>${defl}<i>°</i></b></div><div><small>IAS</small><b>${ias}<i>kt</i></b></div><div><small>Stick force</small><b>${Math.round(F)}<i>daN</i></b></div>`;
    m=qf?'Force = spring (deflection) + q-feel (dynamic pressure). Same deflection at higher speed → <b>heavier</b> stick, like a real reversible control.':'Spring only: the force depends on deflection but <b>not</b> on speed.'}
   if(V==='rtrim'){rtD+=(rt-rtD)*.08;
    s+=`<text class="lbl2" x="20" y="24">rudder pedals</text><rect x="${60-rtD*3}" y="34" width="24" height="44" rx="4" style="fill:var(--ip)"/><rect x="${120+rtD*3}" y="34" width="24" height="44" rx="4" style="fill:var(--ip)"/>`;
    s+=`<rect x="60" y="110" width="110" height="40" rx="6" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5"/><text class="lbl2" x="62" y="104">feel &amp; centring unit</text><circle cx="${115+rtD*4}" cy="130" r="7" style="fill:var(--hot)"/><text class="lbl2" x="62" y="166">trim actuator moves its neutral</text>`;
    s+=`<g transform="translate(280 120) rotate(${-rtD*2.5})"><path d="M0 -6 L50 -2 L50 2 L0 6Z" style="fill:var(--ip)"/></g><path d="M220 110 L280 114 L280 126 L220 130Z" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="250" y="160">fin + rudder (top view)</text>`;
    kv=`<div><small>Rudder trim</small><b>${rt}<i>units</i></b></div><div><small>Rudder</small><b>${(rtD*2.5).toFixed(0)}<i>°</i></b></div><div><small>Pedals</small><b class="up" style="font-size:17px">${Math.abs(rtD)>.3?'MOVED':'CENTRED'}</b></div>`;
    m='Irreversible controls: rudder trim re-centres the <b>feel and centring unit</b>: the rudder <b>and the pedals</b> move to the new zero-force position. No trim tab.'}
   if(V==='ths'){thsD+=(ths-thsD)*.06;
    s+=`<path d="M20 100 L250 92 L250 108 Z" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="24" y="88">fuselage tail</text>`;
    s+=`<g transform="rotate(${-thsD} 250 100)"><path d="M230 96 L300 98 L300 102 L230 104Z" style="fill:var(--pt)"/><path d="M300 98 L340 100 L300 102Z" style="fill:var(--ip)"/></g><circle cx="250" cy="100" r="4" style="fill:var(--ink)"/><text class="lbl2" x="270" y="78">THS + elevator</text>`;
    s+=`<line x1="232" y1="${100+thsD*1.5}" x2="232" y2="170" style="stroke:var(--ink);stroke-width:4"/>${[0,1,2,3,4,5,6].map(i=>`<line x1="226" x2="238" y1="${120+i*7}" y2="${124+i*7}" style="stroke:var(--mute)"/>`).join('')}<rect x="210" y="170" width="44" height="18" rx="3" style="fill:var(--hot);opacity:.5"/><text class="lbl2" x="120" y="185">screw jack + motor</text>`;
    kv=`<div><small>Stabiliser</small><b>${thsD.toFixed(1)}<i>° ANU</i></b></div><div><small>Elevator</small><b>0<i>° faired</i></b></div><div><small>Drive</small><b style="font-size:17px">screw jack</b></div>`;
    m='Pitch trim drives a <b>screw jack</b> that tilts the whole stabiliser; the elevator stays faired with it, keeping full elevator travel for manoeuvring.'}
   if(V==='rud'){const red=Math.max(.25,1-Math.max(0,ias-160)/250);
    const pedMax=lim==='ratio'?20:20*red,pe=Math.min(ped,pedMax),rud=lim==='ratio'?pe*1.5*red:pe*1.5;
    s+=`<text class="lbl2" x="20" y="24">pedal travel</text><rect x="20" y="34" width="150" height="16" rx="4" style="fill:var(--line)"/><rect x="20" y="34" width="${150*pe/20}" height="16" rx="4" style="fill:var(--ip)"/><line x1="${20+150*pedMax/20}" x2="${20+150*pedMax/20}" y1="28" y2="56" style="stroke:var(--bad);stroke-width:3"/>`;
    s+=`<path d="M220 140 L280 144 L280 156 L220 160Z" style="fill:var(--card);stroke:var(--ink)"/><g transform="translate(280 150) rotate(${-rud*1.5})"><path d="M0 -6 L50 -2 L50 2 L0 6Z" style="fill:var(--ip)"/></g><text class="lbl2" x="20" y="90">${lim==='ratio'?'ratio changer: gearing between pedal and rudder changes with IAS':'variable stop: a moving stop limits the pedal (and so the rudder)'}</text>`;
    kv=`<div><small>IAS</small><b>${ias}<i>kt</i></b></div><div><small>Pedal</small><b>${pe.toFixed(0)}<i>/20</i></b></div><div><small>Rudder</small><b>${rud.toFixed(0)}<i>°</i></b></div>`;
    m=lim==='ratio'?'<b>Ratio changer</b>: the pedals still reach full travel; the rudder moves less per unit of pedal as IAS rises.':'<b>Variable stop</b>: as IAS rises a stop moves in: <b>both</b> pedal and rudder travel are limited.'}
   f.innerHTML=s;k.innerHTML=kv;say.innerHTML=m}
  function controls(){c2.innerHTML='';ctl={};
   if(V==='feel'||V==='rud')ctl.i=U.slider(c2,{label:'Indicated airspeed',min:100,max:350,step:5,val:ias,fmt:v=>v+' kt',on:v=>{ias=v}});
   if(V==='feel'){ctl.d=U.slider(c2,{label:'Column deflection',min:0,max:10,step:1,val:defl,on:v=>{defl=v}});ctl.q=U.seg(c2,{label:'Q-feel (dynamic pressure) input',opts:[['1','Connected'],['0','Spring only']],val:qf?'1':'0',on:v=>{qf=v==='1'}})}
   if(V==='rtrim')ctl.t=U.slider(c2,{label:'Rudder trim',min:-8,max:8,step:1,val:rt,fmt:v=>(v<0?'L ':v>0?'R ':'')+Math.abs(v),on:v=>{rt=v}});
   if(V==='ths')ctl.t=U.slider(c2,{label:'Pitch trim (THS)',min:-2,max:12,step:.5,val:ths,fmt:v=>v+'°',on:v=>{ths=v}});
   if(V==='rud'){ctl.p=U.slider(c2,{label:'Pedal push',min:0,max:20,step:1,val:ped,on:v=>{ped=v}});ctl.l=U.seg(c2,{label:'Limiter type',opts:[['ratio','Ratio changer'],['stop','Variable stop']],val:lim,on:v=>{lim=v}})}}
  const c=root.querySelector('#fe-c');
  const sV=U.seg(c,{label:'Show',opts:[['feel','Artificial feel'],['rtrim','Rudder trim'],['ths','Stabiliser trim'],['rud','Rudder limiter']],val:V,on:v=>{V=v;controls()}});
  controls();
  U.loop(()=>draw());
  return{
   feel(){sV.set('feel');ctl.q.set('1');ctl.d.set(5);ctl.i.set(150);U.later(()=>V==='feel'&&ctl.i.to(340,2500),800)},
   rtrim(){sV.set('rtrim');ctl.t.set(0);U.later(()=>V==='rtrim'&&ctl.t.to(8,1500),500)},
   ths(){sV.set('ths');ctl.t.set(0);U.later(()=>V==='ths'&&ctl.t.to(8,1800),500)},
   rud(l){sV.set('rud');ctl.l.set(l);ctl.p.set(20);ctl.i.set(140);U.later(()=>V==='rud'&&ctl.i.to(330,2500),700)}
  };
 }
});
}
