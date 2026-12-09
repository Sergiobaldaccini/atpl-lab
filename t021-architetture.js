/* 021-11-01 · Topic 1 — Engine layouts: single, twin, triple spool, free turbine, geared fan */
{
const U=ATPL.U;
const cp=(k,ab,it,ty,s,w,h,info)=>({k,ab,it,ty,s,w,h,info});
const IN=()=>cp('in','','Air intake','x',null,20,96,'Guides the air to the compressor. It is static: it belongs to no spool.');
const CC=()=>cp('cc','CC','Combustion chamber','b',null,40,78,'Fuel is burnt here. It is static: it does not rotate.');
const NZ=()=>cp('nz','','Exhaust nozzle','n',null,32,86,'Turns the remaining pressure into jet velocity. Static.');
const LPT='The rearmost turbine. It drives the innermost and longest shaft: the one carrying the fan and the LP compressor.';
const MODES={
 mono:{t:'Single spool turbojet',st:'S',order:['S'],
  ab:'One spool only: compressor and turbine are on the same shaft and <b>always turn at the same RPM</b>.',
  sp:{S:{n:'Single spool: compressor + turbine',c:'--hot',max:13000,law:t=>55+45*t**.6}},
  cs:[IN(),cp('c','C','Compressor','c','S',80,92,'Compressor and turbine are on the same shaft: <b>same RPM</b>.'),CC(),
   cp('t','T','Turbine','t','S',30,92,'The turbine takes energy from the gas and passes it to the compressor through the shaft.'),NZ()]},
 twin:{t:'Twin spool turbofan',st:'HP',order:['HP','LP'],
  ab:'Two concentric shafts. <b>LP turbine → fan + LP compressor</b> (inner shaft, N1). <b>HP turbine → HP compressor</b> (outer shaft, N2). They turn at different speeds.',
  sp:{LP:{n:'LP spool (N1): fan + LP compressor + LP turbine',c:'--cold',max:5000,law:t=>22+78*t**1.2},
      HP:{n:'HP spool (N2): HP compressor + HP turbine',c:'--hot',max:15000,law:t=>60+40*t**.6}},
  cs:[IN(),cp('fan','Fan','Fan','c','LP',14,170,'The fan is on the LP spool: it is driven by the <b>LP turbine, the rearmost one</b>. Without a gearbox it turns at the <b>same RPM as the LP compressor</b> (N1).'),
   cp('lpc','LPC','Low Pressure Compressor','c','LP',34,106,'On the LP spool together with the fan: same RPM as the fan (N1).'),
   cp('hpc','HPC','High Pressure Compressor','c','HP',54,80,'On the HP spool, driven by the HP turbine (N2). The air going through here is the core flow.'),CC(),
   cp('hpt','HPT','High Pressure Turbine','t','HP',20,82,'First turbine after the combustion chamber. It drives the HP compressor.'),
   cp('lpt','LPT','Low Pressure Turbine','t','LP',40,114,LPT),NZ()]},
 triple:{t:'Triple spool turbofan',st:'HP',order:['HP','IP','LP'],
  ab:'Three concentric shafts. Each turbine drives the compressor in front of it on the same shaft: <b>HPT→HPC, IPT→IPC, LPT→fan</b>.',
  sp:{LP:{n:'LP spool (N1): fan + LP turbine',c:'--cold',max:3000,law:t=>20+80*t**1.25},
      IP:{n:'IP spool (N2): IP compressor + IP turbine',c:'--ip',max:7500,law:t=>40+60*t**.9},
      HP:{n:'HP spool (N3): HP compressor + HP turbine',c:'--hot',max:11500,law:t=>62+38*t**.55}},
  cs:[IN(),cp('fan','Fan','Fan','c','LP',14,170,'In a triple spool the fan alone is on the LP spool, driven by the LP turbine (the rearmost).'),
   cp('ipc','IPC','Intermediate Pressure Compressor','c','IP',32,100,'Driven by the IP turbine (intermediate shaft, N2).'),
   cp('hpc','HPC','High Pressure Compressor','c','HP',42,80,'Driven by the HP turbine (outer shaft, N3).'),CC(),
   cp('hpt','HPT','High Pressure Turbine','t','HP',16,82,'First turbine after the combustion chamber: drives the HP compressor.'),
   cp('ipt','IPT','Intermediate Pressure Turbine','t','IP',18,94,'Drives the IP compressor.'),
   cp('lpt','LPT','Low Pressure Turbine','t','LP',36,116,LPT),NZ()]},
 free:{t:'Free power turbine turboprop',st:'GG',order:['GG','PR','PT'],
  ab:'Two parts with no mechanical link: the <b>gas generator</b> (compressor + its turbine, Ng) and the <b>free power turbine</b>, which only drives the propeller through the reduction gearbox (Np). Move the lever: Ng changes, Np stays put (the propeller governor, CSU, holds it).',
  sp:{GG:{n:'Gas generator: compressor + gas generator turbine (Ng)',c:'--hot',max:37000,law:t=>60+40*t},
      PT:{n:'Free power turbine (Np)',c:'--pt',max:30000,law:()=>100},
      PR:{n:'Propeller, after the reduction gearbox',c:'--pt',max:2000,law:()=>100}},
  cs:[cp('prop','','Propeller','p','PR',12,192,'Driven by the free power turbine through the reduction gearbox. Its RPM is held constant by the governor (CSU), which changes the blade pitch.'),
   cp('rgb','RGB','Reduction gearbox','g','PT',22,52,'Reduces the very high free turbine RPM to propeller RPM (about 15:1).'),IN(),
   cp('c','C','Gas generator compressor','c','GG',58,88,'Driven <b>only</b> by the gas generator turbine. The free turbine never touches it, so the compressor can run at its own optimum speed.'),CC(),
   cp('ggt','GGT','Gas generator turbine','t','GG',22,88,'Drives the compressor. Together they form the gas generator (Ng).'),
   cp('pt','PT','Free power turbine','t','PT',30,106,'<b>No mechanical connection to the compressor.</b> It only drives the load: propeller (turboprop), rotor (helicopter) or generator.'),NZ()]},
 geared:{t:'Geared turbofan',st:'HP',order:['HP','FAN','LP'],
  ab:'The fan is driven by the LP turbine <b>through a gearbox</b>: it turns slower than the LP turbine and the LP compressor (here about 1/3).',
  sp:{FAN:{n:'Fan (after the gearbox)',c:'--cold',max:3300,law:t=>22+78*t**1.2},
      LP:{n:'LP spool (N1): LP compressor + LP turbine',c:'--cold',max:10000,law:t=>22+78*t**1.2},
      HP:{n:'HP spool (N2): HP compressor + HP turbine',c:'--hot',max:22000,law:t=>60+40*t**.6}},
  cs:[IN(),cp('fan','Fan','Fan','c','FAN',14,170,'With a gearbox the fan turns slower than the LP turbine driving it. Without one it would have the same RPM as the LP compressor.'),
   cp('gb','GB','Fan drive gearbox','g','LP',20,52,'Connects the LP shaft to the fan and reduces its RPM.'),
   cp('lpc','LPC','Low Pressure Compressor','c','LP',30,100,'On the LP spool: turns as fast as the LP turbine.'),
   cp('hpc','HPC','High Pressure Compressor','c','HP',48,80,'Driven by the HP turbine.'),CC(),
   cp('hpt','HPT','High Pressure Turbine','t','HP',18,82,'Drives the HP compressor.'),
   cp('lpt','LPT','Low Pressure Turbine','t','LP',36,112,'Drives the LP compressor and, through the gearbox, the fan.'),NZ()]}
};
const LEG={LPC:'Low Pressure Compressor',HPC:'High Pressure Compressor',IPC:'Intermediate Pressure Compressor',HPT:'High Pressure Turbine',IPT:'Intermediate Pressure Turbine',LPT:'Low Pressure Turbine',CC:'Combustion Chamber',C:'Compressor',T:'Turbine',GGT:'Gas Generator Turbine',PT:'Free Power Turbine',RGB:'Reduction Gearbox',GB:'Fan Drive Gearbox'};

ATPL.add({id:'architetture',subj:'021',sub:'021-11-01',n:1,
 title:'Engine layouts: spools and free turbine',
 short:'Single, twin and triple spool, free power turbine, geared fan',
 weight:'~15%',
 expl:'The compressor pushes air in, combustion heats it, and the hot gas spins the turbine. The turbine drives the compressor through a shaft: <b>one spool = one compressor + the turbine that drives it</b>. With more spools each compressor can run at the speed that suits it best. The rearmost (LP) turbine drives the fan at the front through the innermost shaft. A free turbine drives no compressor at all: it only drives the propeller, the rotor or a generator.',
 traps:[
  {q:'The fan is driven by the rearmost turbine: the LP turbine.',
   a:'In twin and triple spool engines the LP shaft is the innermost and longest: it connects the last turbine to the fan at the front. <span class="no">Trap:</span> “HP turbine”, “intermediate turbine” or “all turbines on a common shaft”.',
   show:s=>{s.mode('twin');s.focus('LP')}},
  {q:'An ungeared fan has the same RPM as the LP compressor.',
   a:'Fan and LP compressor sit on the same shaft, so they turn together (N1). Only with a gearbox (geared fan) does the fan turn slower. <span class="no">Trap:</span> “same RPM as the HP compressor” or “as the HP turbine”.',
   show:s=>{s.mode('twin');s.focus('LP');U.later(()=>{s.mode('geared');s.focus('FAN')},3200)}},
  {q:'Twin spool: LP turbine → LP compressor, HP turbine → HP compressor.',
   a:'Each turbine drives the compressor on its own shaft, and the two spools turn at different speeds. Watch N1 and N2 while the thrust lever moves: they change differently. <span class="no">Trap:</span> “the LP turbine drives both compressors” or “the LP compressor drives the HP compressor”.',
   show:s=>{s.mode('twin');s.focus('HP');s.thr(20,95)}},
  {q:'Single spool: compressor RPM is the same as turbine RPM.',
   a:'There is only one shaft, so there can be no RPM difference.',
   show:s=>{s.mode('mono');s.focus('S');s.thr(30,90)}},
  {q:'Free turbine: no mechanical connection between the compressor and the power output shaft.',
   a:'The free turbine drives no compressor: it only drives the load (propeller through a gearbox, rotor, generator). The compressor is driven by its own turbine (the gas generator), so it can run at its optimum speed. <span class="no">Trap:</span> “it can be decoupled with a free-wheel clutch” (no: it is “free” because it is not connected to the compressor) or “it drives the compressor and the gearbox”.',
   show:s=>{s.mode('free');s.focus('PT');s.thr(20,90)}},
  {q:'Order of components in a free power turbine engine.',
   a:'Intake → compressor → combustion chamber → gas generator turbine → free power turbine → exhaust. The free turbine comes <b>after</b> the gas generator turbine.',
   show:s=>s.sequence()},
  {q:'Free turbine overspeed: the greatest risk is bursting of the turbine disk.',
   a:'If the free turbine loses its load (e.g. the propeller shaft breaks) it accelerates with nothing to hold it back, and centrifugal force can burst the disk. <span class="no">Trap:</span> “creep of the blades”, “engine overtemperature” or “surge of the gas generator”.',
   show:s=>{s.mode('free');s.overspeed()}},
  {q:'Advantage of multi-spool engines: a smaller starter, driving only one spool, can be used.',
   a:'The starter turns only the HP spool, through the accessory gearbox: it is lighter and easier to crank. <span class="no">Trap:</span> “a compressor stall cannot occur under any condition” or “if one spool seizes, the others continue normally”.',
   show:s=>{s.mode('twin');s.starter()}},
  {q:'How many spools does a gas turbine have? Minimum one.',
   a:'There are one, two and three spool engines, so “maximum two” is wrong. In exam drawings count the turbines each linked to its own compressor, and check for an outer bypass duct (turbofan) or not (turbojet).',
   show:s=>{s.mode('triple');s.focus(null)}}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="a-svg" role="img" aria-label="Engine diagram: tap a component"></svg></div>
  <p class="legend" id="a-leg"></p>
  <p class="say" id="a-say"></p>
  <div class="rows" id="a-rows"></div>
  <div class="ctls" id="a-c"></div>`;
  const svg=root.querySelector('#a-svg'),say=root.querySelector('#a-say'),rows=root.querySelector('#a-rows'),leg=root.querySelector('#a-leg'),ctl=root.querySelector('#a-c');
  let seq=0,M='twin',t=.7,os=0,foc=null,ph={},pats={},prop=null,cy=100,lastRow=0;
  const modeSeg=U.seg(ctl,{label:'Engine type',opts:[['mono','Single spool'],['twin','Twin spool'],['triple','Triple spool'],['free','Free turbine'],['geared','Geared fan']],val:M,on:v=>{M=v;os=0;foc=null;seq++;draw()}});
  const thr=U.slider(ctl,{label:'Thrust / power lever',min:0,max:100,val:70,fmt:v=>Math.round(v)+'%',on:v=>{t=v/100}});
  const osb=document.createElement('button');osb.type='button';osb.className='btn red';osb.textContent='Simulate loss of load (propeller shaft failure)';
  osb.addEventListener('click',()=>api.overspeed());ctl.appendChild(osb);
  const keep=(s)=>!foc||s===foc||(foc==='LP'&&s==='FAN')||(foc==='PT'&&s==='PR');

  function draw(){
   const md=MODES[M];let x=12;
   const cs=md.cs.map(c=>{const o=Object.assign({},c,{x});x+=c.w+3;return o});
   const W=x+9,H=200;
   svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
   let s='<defs>'+Object.keys(md.sp).map(k=>{const c=md.sp[k].c;return`<pattern id="ap-${k}" width="7" height="9" patternUnits="userSpaceOnUse"><rect width="7" height="9" style="fill:var(${c});opacity:.15"/><rect width="7" height="3.6" style="fill:var(${c});opacity:.62"/></pattern>`}).join('')+
    `<linearGradient id="a-fl" x1="0" x2="1"><stop offset="0" stop-color="#ffc061"/><stop offset="1" stop-color="#e8431b"/></linearGradient></defs>`;
   const th=md.order.length===3?[22,13,6]:md.order.length===2?[18,7]:[9];
   md.order.forEach((k,i)=>{const mine=cs.filter(c=>c.s===k);if(!mine.length)return;
    let x1=Math.min(...mine.map(c=>c.x+c.w/2)),x2=Math.max(...mine.map(c=>c.x+c.w/2));
    if(k==='FAN'){x2=cs.find(c=>c.k==='gb').x+4}
    if(k==='PR'){x2=cs.find(c=>c.k==='rgb').x+4}
    s+=`<rect data-s="${k}" x="${x1}" y="${cy-th[i]/2}" width="${Math.max(4,x2-x1)}" height="${th[i]}" rx="2" style="fill:var(${md.sp[k].c});opacity:.5"/>`});
   cs.forEach((c,i)=>{const col=c.s?`var(${md.sp[c.s].c})`:'var(--mute)';const h=c.h,X=c.x,w=c.w;let g='';
    if(c.ty==='c')g=`<polygon points="${X},${cy-h/2} ${X+w},${cy-h*.41} ${X+w},${cy+h*.41} ${X},${cy+h/2}" style="fill:url(#ap-${c.s});stroke:${col};stroke-width:1.5"/>`;
    else if(c.ty==='t')g=`<polygon points="${X},${cy-h*.43} ${X+w},${cy-h/2} ${X+w},${cy+h/2} ${X},${cy+h*.43}" style="fill:url(#ap-${c.s});stroke:${col};stroke-width:1.5"/>`;
    else if(c.ty==='b')g=`<rect x="${X}" y="${cy-h/2}" width="${w}" height="${h}" rx="9" fill="url(#a-fl)" opacity=".9"/><rect x="${X+6}" y="${cy-h/2+10}" width="${w-12}" height="${h-20}" rx="6" style="fill:var(--card);opacity:.35"/>`;
    else if(c.ty==='x')g=`<path d="M${X} ${cy-h/2-4} Q${X+w/2} ${cy-h/2-8} ${X+w} ${cy-h/2} M${X} ${cy+h/2+4} Q${X+w/2} ${cy+h/2+8} ${X+w} ${cy+h/2}" style="stroke:var(--mute);stroke-width:2.5;fill:none"/><rect x="${X}" y="${cy-h/2}" width="${w}" height="${h}" fill="transparent"/>`;
    else if(c.ty==='n')g=`<path d="M${X} ${cy-h/2} L${X+w} ${cy-h*.34} M${X} ${cy+h/2} L${X+w} ${cy+h*.34}" style="stroke:var(--mute);stroke-width:2.5;fill:none"/><rect x="${X}" y="${cy-h/2}" width="${w}" height="${h}" fill="transparent"/>`;
    else if(c.ty==='g')g=`<rect x="${X}" y="${cy-h/2}" width="${w}" height="${h}" rx="5" style="fill:var(--bg);stroke:${col};stroke-width:2"/><circle cx="${X+w/2}" cy="${cy-9}" r="6" style="fill:none;stroke:${col};stroke-width:2;stroke-dasharray:2.5 2"/><circle cx="${X+w/2}" cy="${cy+10}" r="8" style="fill:none;stroke:${col};stroke-width:2;stroke-dasharray:2.5 2"/>`;
    else if(c.ty==='p')g=`<rect x="${X}" y="${cy-h/2}" width="${w}" height="${h}" fill="transparent"/><line id="a-prop" x1="${X+w/2}" y1="${cy-h/2}" x2="${X+w/2}" y2="${cy+h/2}" style="stroke:${col};stroke-width:7;stroke-linecap:round"/><ellipse cx="${X+w/2+2}" cy="${cy}" rx="9" ry="13" style="fill:${col}"/>`;
    const up=i%2===0,ly=up?cy-h/2-6:cy+h/2+15;
    if(c.ab)g+=`<text class="lbl" x="${X+w/2}" y="${ly}" text-anchor="middle">${c.ab}</text>`;
    s+=`<g data-k="${c.k}" data-s="${c.s||''}">${g}</g>`});
   const sc=cs.find(c=>c.s===md.st&&c.ty==='c');
   if(sc){const sx=sc.x+sc.w/2;s+=`<g data-k="starter" data-s="${md.st}"><line x1="${sx}" y1="${cy+8}" x2="${sx}" y2="${cy+56}" style="stroke:var(--mute);stroke-width:2;stroke-dasharray:3 3"/><rect x="${sx-24}" y="${cy+56}" width="48" height="20" rx="5" style="fill:var(--bg);stroke:var(--mute);stroke-width:1.5"/><text class="lbl2" x="${sx}" y="${cy+70}" text-anchor="middle">Starter</text></g>`}
   svg.innerHTML=s;
   pats={};svg.querySelectorAll('pattern').forEach(p=>pats[p.id.slice(3)]=p);
   prop=svg.querySelector('#a-prop');
   svg.querySelectorAll('g[data-k]').forEach(g=>g.addEventListener('click',()=>focusComp(g.dataset.k)));
   const abs=[...new Set(cs.map(c=>c.ab).filter(a=>a&&LEG[a]))];
   leg.innerHTML='<b>'+md.t+'</b>'+(abs.length?' · '+abs.map(a=>a+' = '+LEG[a]).join(' · '):'')+'. Tap a component.';
   say.innerHTML=md.ab;
   rows.innerHTML=Object.keys(md.sp).map(k=>`<div class="row" data-s="${k}"><i style="background:var(${md.sp[k].c})"></i><span>${md.sp[k].n}</span><b>–</b><div class="rb"><s style="background:var(${md.sp[k].c});width:0"></s></div></div>`).join('');
   osb.hidden=M!=='free';
   paintFocus();
  }
  function paintFocus(){
   svg.querySelectorAll('[data-s]').forEach(g=>g.classList.toggle('dim',!keep(g.dataset.s)));
   rows.querySelectorAll('.row').forEach(r=>r.classList.toggle('dim',!keep(r.dataset.s)));
  }
  function focusComp(k){
   const md=MODES[M];
   if(k==='starter'){foc=md.st;paintFocus();say.innerHTML='<b>Starter</b>: through the accessory gearbox it cranks <b>only the HP spool</b> (in a turboprop, the gas generator). So multi-spool engines need only a smaller starter.';return}
   const c=md.cs.find(z=>z.k===k);if(!c)return;
   foc=c.s;paintFocus();
   say.innerHTML=`<b>${c.it}</b>. ${c.info}`+(c.s?`<br><span class="legend">Spool: ${md.sp[c.s].n}</span>`:'');
  }
  const api={
   mode(m){modeSeg.set(m)},
   focus(s){foc=s;paintFocus();if(s){const md=MODES[M];const sp=md.sp[s];if(sp)say.innerHTML=`<b>${sp.n}</b>. `+md.ab}},
   thr(a,b){thr.set(a);U.later(()=>thr.to(b,2200),500)},
   starter(){focusComp('starter')},
   sequence(){modeSeg.set('free');const my=++seq;['in','c','cc','ggt','pt','nz'].forEach((k,i)=>U.later(()=>{if(my!==seq)return;const c=MODES.free.cs.find(z=>z.k===k);
    svg.querySelectorAll('g[data-k]').forEach(g=>g.classList.toggle('dim',g.dataset.k!==k));svg.querySelectorAll('rect[data-s]').forEach(r=>r.classList.add('dim'));
    say.innerHTML=`<b>${i+1}. ${c.it}</b>`;if(i===5)U.later(()=>{if(my!==seq)return;foc=null;svg.querySelectorAll('.dim').forEach(e=>e.classList.remove('dim'));say.innerHTML='Intake → compressor → combustion chamber → gas generator turbine → <b>free power turbine</b> → exhaust.'},1400)},i*1300))},
   overspeed(){if(M!=='free')modeSeg.set('free');foc='PT';paintFocus();
    say.innerHTML='<b>Loss of load:</b> the propeller no longer holds the free turbine back, and it accelerates on its own...';
    U.tween(0,45,1500,v=>os=v,()=>{say.innerHTML='<span class="no">FREE TURBINE OVERSPEED.</span> The greatest risk is <b>bursting of the turbine disk</b> from centrifugal force. Real engines have an overspeed limiter that cuts the fuel.';
     U.later(()=>U.tween(45,0,1500,v=>os=v),3500)})}
  };
  draw();
  U.loop((dt,now)=>{
   const md=MODES[M];
   let mx=0;const rpm={};
   for(const k in md.sp){const sp=md.sp[k];let pc=sp.law(t);if(k==='PT'||k==='PR')pc+=os;sp.pc=pc;rpm[k]=sp.max*pc/100;mx=Math.max(mx,rpm[k])}
   for(const k in md.sp){const v=6+120*rpm[k]/mx;ph[k]=((ph[k]||0)+dt*v)%9;if(pats[k])pats[k].setAttribute('patternTransform',`translate(0 ${ph[k].toFixed(2)})`)}
   if(prop){ph.ang=((ph.ang||0)+dt*(md.sp.PR.pc/100)*9)%(Math.PI*2);const L=96*Math.abs(Math.cos(ph.ang));prop.setAttribute('y1',(cy-L).toFixed(1));prop.setAttribute('y2',(cy+L).toFixed(1))}
   if(now-lastRow>120){lastRow=now;
    rows.querySelectorAll('.row').forEach(r=>{const k=r.dataset.s,sp=md.sp[k];if(!sp)return;
     r.querySelector('b').textContent=U.fmtN(Math.round(rpm[k]/10)*10)+' RPM';
     r.querySelector('s').style.width=Math.min(100,sp.pc/1.45)+'%';
     r.classList.toggle('alarm',sp.pc>110)})}
  });
  return api;
 }
});
}
