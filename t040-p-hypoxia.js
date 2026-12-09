/* 040-02-01 Hypoxia. Types: hypoxic (low ppO2: altitude, decompression), anaemic (blood carries less: CO, smoking,
   anaemia, blood loss), stagnant (blood not flowing: +G, heart failure, cold), histotoxic (cells cannot use O2:
   alcohol, cyanide, some drugs/poisons). Thresholds (indicative, healthy non-smoker at rest): ~7000 ft reaction
   threshold (night vision reduced), 10-12 000 ft disturbance threshold (end of full compensation, short-term memory),
   ~20-22 000 ft critical threshold. TUC (FAA AC 61-107, at rest): FL200 5-10 min, FL250 3-5 min, FL300 1-2 min,
   FL350 30-60 s, FL400 15-20 s, FL430 9-12 s; rapid decompression or activity shorten it (roughly halved).
   SpO2 from alveolar ppO2 (Severinghaus). Smoker: ~8 % COHb, physiological altitude a few thousand ft higher. */
{
const U=ATPL.U;
const P=h=>h<=36089?1013.25*Math.pow(1-6.8756e-6*h,5.2559):226.32*Math.exp(-(h-36089)/20806);
const sat=po=>{po=Math.max(1,po);return 100/(23400/(po*po*po+150*po)+1)};
const TUC=[[18000,'20\u201330 min'],[20000,'5\u201310 min'],[25000,'3\u20135 min'],[28000,'2\u20133 min'],[30000,'1\u20132 min'],[35000,'30\u201360 s'],[40000,'15\u201320 s'],[43000,'9\u201312 s'],[50000,'6\u20139 s']];
const tuc=h=>{let r='';for(const [a,v] of TUC)if(h>=a)r=v;return r||'no limit'};
const TYPES=[['hyp','Hypoxic','not enough O\u2082 pressure in the lungs','altitude, decompression',0],['ana','Anaemic','blood cannot carry enough','CO, smoking, anaemia, blood loss',1],['sta','Stagnant','blood does not flow enough','+G, heart failure, cold',2],['his','Histotoxic','cells cannot use the O\u2082','alcohol, cyanide, poisons, drugs',3]];
ATPL.add({id:'hp-hypoxia',subj:'040',sub:'040-02-01',n:4,adv:true,
 title:'Hypoxia: types, symptoms, TUC',
 short:'Four types, insidious symptoms, thresholds 7 000 / 12 000 / 20 000 ft, time of useful consciousness',
 weight:'~25%',
 expl:'<b>Hypoxia</b> means the body tissues get less oxygen than they need. Oxygen travels a chain: <b>lungs \u2192 blood \u2192 circulation \u2192 cells</b>; break any link and you get one of four types. At altitude the first link fails (<b>hypoxic hypoxia</b>). The danger is that it feels pleasant: <b>euphoria</b> and <b>poor judgement</b> come before you notice anything wrong. The <b>time of useful consciousness (TUC)</b> is how long you can still act effectively once the oxygen supply is lost; it shrinks fast with altitude.',
 traps:[
  {q:'Hypoxic hypoxia = the PARTIAL PRESSURE of oxygen is too low (altitude, decompression). The oxygen percentage is still 21 %.',
   a:'Most often: climbing high without oxygen or losing cabin pressure at altitude.',
   show:s=>s.go('hyp',15000,'air')},
  {q:'Anaemic = blood carries less (CO, smoking, anaemia); stagnant = blood not moving (+G, heart failure); histotoxic = cells cannot use O\u2082 (alcohol, cyanide, toxic liquids).',
   a:'Smoking and CO cause ANAEMIC hypoxia, not hypoxic.',
   show:s=>s.types()},
  {q:'Most dangerous symptom: impaired judgement and reasoning, often with euphoria, so you do not realise it. Others: blue lips/nails, tingling, visual disturbance, fatigue, poor concentration.',
   a:'<span class="no">Not</span> joint pain (that is decompression sickness).',
   show:s=>s.go('hyp',18000,'air')},
  {q:'Thresholds (approx.): ~7000 ft reaction threshold (the body starts to react; night vision already worsens from about 5000 ft); 10\u201312 000 ft the body stops fully compensating, short-term memory suffers; ~20\u201322 000 ft critical threshold (consciousness lost quickly).',
   a:'Below about 10 000 ft (3000 m) symptoms in healthy people are unusual.',
   show:s=>s.sweep()},
  {q:'TUC: time to act effectively after loss of oxygen. About 5\u201310 min at 20 000 ft, 1\u20132 min at 30 000, 30\u201360 s at 35 000, 15\u201320 s at 40 000, ~10 s at 43 000 ft. It varies with the person, activity and the rate of decompression.',
   a:'A rapid decompression or physical activity shortens it (about half).',
   show:s=>s.go('hyp',35000,'air')},
  {q:'100 % oxygen (no pressure) is enough up to about 40 000 ft; symptoms appear from ~38\u201340 000 ft. A smoker (CO on haemoglobin) is \u201chigher\u201d than the altimeter says.',
   a:'Climbing makes the smoker\u2019s physiological altitude several thousand feet higher.',
   show:s=>s.o2()},
  {adv:true,q:'The O\u2082 dissociation curve is S-shaped. On its flat top (PO\u2082 above ~60 mmHg, i.e. below ~10 000 ft on air) a big drop in O\u2082 pressure costs only a few % of saturation; below ~60 mmHg saturation falls steeply.',
   a:'That is why healthy people rarely notice anything below 10 000 ft, and why symptoms then arrive quickly as you climb further.',
   show:s=>s.advCurve()},
  {adv:true,q:'Water vapour (47 mmHg at body temperature) and CO\u2082 (~40 mmHg) take a fixed bite out of the lung pressure at any altitude. So 100 % O\u2082 gives sea-level alveolar O\u2082 only up to ~33 700 ft, about the 10 000-ft-on-air level at 40 000 ft, and above that only pressure breathing helps.',
   a:'More oxygen flow cannot help once FiO\u2082 is already 100 %: only a higher total pressure in the lungs can.',
   show:s=>s.advO2()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="hx-f" viewBox="0 0 360 220" role="img" aria-label="Oxygen chain"></svg></div>
  <div class="kv" id="hx-k"></div><p class="say" id="hx-say"></p><div class="ctls" id="hx-c"></div>`;
  const f=root.querySelector('#hx-f'),k=root.querySelector('#hx-k'),say=root.querySelector('#hx-say'),c=root.querySelector('#hx-c');
  let msg='',ty='hyp',t=0;
  function calc(){if(isA()){const a=AM(sH.get());return{h:sH.get(),pa:a.PA,s:a.o2hb}}const h=sH.get(),pb=P(h)*0.750062,o2=sB.get()==='o2';
   const pc=40-Math.min(15,h/1000*0.7);let pa=o2?pb-47-pc:0.21*(pb-47)-pc*1.2;let s=sat(pa);
   if(sS.get()==='y')s*=0.92;if(ty==='ana')s=Math.min(s,70);
   return{h,pa,s}}
  function draw(dt){t+=dt;const r=calc(),bad=r.s<87;let s='';
   const bx=[[10,'Lungs'],[98,'Blood'],[186,'Circulation'],[274,'Cells']];const broke=TYPES.find(x=>x[0]===ty)[4];
   bx.forEach(([x,n],i)=>{const br=(i===broke)&&(ty!=='hyp'||bad);s+=`<rect x="${x}" y="20" width="76" height="46" rx="8" style="fill:${br?'var(--bad)':'var(--card)'};stroke:${br?'var(--bad)':'var(--line)'}"/><text x="${x+38}" y="48" text-anchor="middle" style="font:700 12px Barlow;fill:${br?'#fff':'var(--ink)'}">${n}</text>`;
    if(i<3)s+=`<path d="M${x+78} 43 h8" style="stroke:var(--mute);stroke-width:2"/>`});
   for(let i=0;i<10;i++){const p=(t*0.25+i/10)%1,on=(p*4<broke+1)||ty==='hyp';const x=14+p*330;s+=`<circle cx="${x}" cy="80" r="3.5" style="fill:var(--cold);opacity:${on?1:.15}"/>`}
   // saturation bar + zones
   s+=`<text x="10" y="112" class="lbl">O\u2082 saturation of the blood</text><rect x="10" y="118" width="340" height="16" rx="4" style="fill:var(--line)"/><rect x="10" y="118" width="${340*r.s/100}" height="16" rx="4" style="fill:${r.s<80?'var(--bad)':r.s<90?'var(--hot)':'var(--good)'}"/><text x="${Math.max(30,340*r.s/100)}" y="130" text-anchor="end" style="font:700 11px Barlow;fill:#fff">${Math.round(r.s)} %</text>`;
   const Z=[[0,'indifferent'],[7000,'reaction thr.'],[10000,'disturbance thr.'],[20000,'critical thr.']];
   s+=`<rect x="10" y="150" width="340" height="10" rx="3" style="fill:var(--line)"/>`;
   Z.forEach(([a,n],i)=>{const x=10+a/45000*340;s+=`<line x1="${x}" x2="${x}" y1="146" y2="164" style="stroke:var(--mute)"/>`;s+=`<text x="${x+2}" y="${i%2?186:176}" class="lbl2">${n}</text>`});
   const xh=10+Math.min(45000,r.h)/45000*340;s+=`<path d="M${xh} 146 l-6 -8 h12z" style="fill:var(--hot)"/>`;
   s+=`<text x="10" y="210" class="lbl">TUC at this altitude: ${tuc(r.h)}</text>`;
   f.innerHTML=s;
   const h=r.h,sy=r.s>=93?'none':r.s>=88?'night vision':r.s>=80?'judgement':r.s>=70?'euphoria':'collapse';
   k.innerHTML=`<div><small>Alveolar O\u2082</small><b>${Math.max(0,Math.round(r.pa))}<i>mmHg</i></b></div><div><small>Saturation</small><b class="${bad?'dn':''}">${Math.round(r.s)}<i>%</i></b></div><div><small>Effects</small><b style="font-size:16px">${sy}</b></div>`;
   say.innerHTML=msg||(ty!=='hyp'?TYPES.find(x=>x[0]===ty).slice(1,4).join(': '):'Climb and watch the saturation fall, slowly at first, then quickly.')}
  const sH=U.slider(c,{label:'Altitude (cabin)',min:0,max:45000,step:500,val:0,fmt:v=>U.fmtN(v)+' ft'});
  const sB=U.seg(c,{label:'Breathing',opts:[['air','Air'],['o2','100 % oxygen']],val:'air'});
  const sS=U.seg(c,{label:'Smoker',opts:[['n','No'],['y','Yes (CO in blood)']],val:'n',on:v=>{if(isA())sCO.set(v==='y'?8:0)}});
  const sT=U.seg(c,{label:'Type of hypoxia',opts:TYPES.map(x=>[x[0],x[1]]),val:'hyp',on:v=>{ty=v;msg=''}});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++};
  const to=(v,ms,done)=>{const g=gen;U.tween(sH.get(),v,ms,x=>{if(g===gen)sH.set(Math.round(x/500)*500)},()=>{if(g===gen&&done)done()})};
  // ---------- ADVANCED MODE ----------
  // Alveolar gas equation PAO2 = FiO2(PB+overpressure-47) - PaCO2(FiO2+(1-FiO2)/R), R 0.8 (same law the simple model
  // approximates). PaCO2 falls with altitude on air (hypoxic ventilatory drive, indicative 40 -> 25 mmHg); on 100 % O2
  // there is no hypoxic drive until above ~33 700 ft, so PaCO2 stays 40 (gives the textbook equivalences:
  // 33 700 ft on O2 = sea level on air, 40 000 ft on O2 ~ 10 000 ft on air). A-a gradient neglected (ATPL texts).
  // Severinghaus SO2, P50 26.8 mmHg; CO shifts the curve left (P50 x (1-0.0065 COHb%), indicative) and takes Hb seats.
  // Pulse oximeter (2 wavelengths) reads COHb as O2Hb -> SpO2 ~ O2Hb + COHb (overestimates). Pressure breathing (PBA)
  // indicative: 0 at 39 000 ft rising to 30 mmHg at 45 000 ft. TUC: FAA AC 61-107 table (at rest).
  const isA=()=>root.classList.contains('adv-on');
  let co=0,pba=1;
  function AM(h){const PB=P(h)*0.750062,o2=sB.get()==='o2',pp=o2&&pba?Math.max(0,Math.min(30,(h-39000)/6000*30)):0,Fi=o2?1:.21;
   const PI=Fi*(PB+pp-47),pc=o2?40-Math.min(15,Math.max(0,(h-33700)/1000)*.7):40-Math.min(15,h/1000*.7);
   const k=Fi+(1-Fi)/.8,PA=Math.max(0,PI-pc*k),P50=26.8*(1-.0065*co),so=sat(PA*26.8/P50),o2hb=so*(1-co/100);
   return{PB,pp,Fi,PI,pc,k,PA,P50,so,o2hb,spo2:Math.min(100,o2hb+co),cont:1.34*15*o2hb/100+.003*PA}}
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="kv" id="ha-k"></div><p class="formula" id="ha-f" style="font-size:13px;line-height:1.5"></p>
  <div class="ctls" id="ha-c"></div>
  <div class="graph" id="ha-g1" style="height:230px"></div>
  <div class="graph" id="ha-g2" style="height:230px"></div>
  <div class="graph" id="ha-g3" style="height:200px"></div>
  <div class="card" id="ha-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const ak=av.querySelector('#ha-k'),af=av.querySelector('#ha-f'),ac=av.querySelector('#ha-c'),g1=av.querySelector('#ha-g1'),g2=av.querySelector('#ha-g2'),g3=av.querySelector('#ha-g3'),apc=av.querySelector('#ha-pc');
  const sCO=U.slider(ac,{label:'Carboxyhaemoglobin COHb (smoker ~5\u201310 %, CO leak more)',min:0,max:30,step:1,val:0,fmt:v=>v+' %',on:v=>{co=v}});
  const sPB=U.seg(ac,{label:'Pressure breathing on 100 % O\u2082 (above ~39 000 ft)',opts:[['0','Off'],['1','Auto']],val:'1',on:v=>{pba=+v}});
  const n0=v=>Math.round(v);
  function advPaint(){const h=sH.get(),a=AM(h),o2=a.Fi===1;
   ak.innerHTML=`<div><small>Barometric PB</small><b>${n0(a.PB)}<i>mmHg</i></b></div><div><small>Inspired PIO\u2082</small><b>${n0(a.PI)}<i>mmHg</i></b></div><div><small>Arterial PaCO\u2082</small><b>${n0(a.pc)}<i>mmHg</i></b></div>
   <div><small>O\u2082 content</small><b class="${a.cont<17?'dn':''}">${a.cont.toFixed(1)}<i>mL/dL</i></b></div><div><small>Oximeter SpO\u2082</small><b>${n0(a.spo2)}<i>%</i></b></div><div><small>Overpressure</small><b class="${a.pp>0?'':'eq'}">${n0(a.pp)}<i>mmHg</i></b></div>`;
   af.innerHTML=`PAO\u2082 = FiO\u2082\u00b7(PB${a.pp>0?' + '+n0(a.pp):''} \u2212 47) \u2212 PaCO\u2082\u00b7(FiO\u2082 + (1\u2212FiO\u2082)/0.8)<br>= ${a.Fi.toFixed(2)}\u00b7(${n0(a.PB)}${a.pp>0?' + '+n0(a.pp):''} \u2212 47) \u2212 ${n0(a.pc)}\u00b7${a.k.toFixed(2)} = <span style="color:${a.PA<60?'#ff5a50':'#44e07f'}">${n0(a.PA)} mmHg</span><br>SO\u2082 = 100/(23400/(P\u00b3+150P)+1) = ${a.so.toFixed(1)} %${co?` \u00b7 P50 ${a.P50.toFixed(1)}`:''}<br>CaO\u2082 = 1.34\u00b7Hb\u00b7O\u2082Hb + 0.003\u00b7PO\u2082 = ${a.cont.toFixed(1)} mL/dL<br><span style="color:#8d9cb2;font-weight:400">47 = water vapour at 37 \u00b0C, fixed at any altitude \u00b7 Hb 15 g/dL \u00b7 ${o2?'100 % O\u2082: no hypoxic drive below ~33 700 ft, PaCO\u2082 40':'air: hypoxia makes you breathe more, PaCO\u2082 falls'} (indicative)</span>`}
  const svgW=g=>[g.clientWidth||340,g.clientHeight||200];
  const gl=(x1,y1,x2,y2,c,d)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}"${d?` stroke-dasharray="${d}"`:''}/>`;
  const tx=(x,y,s,c,a,fs)=>`<text x="${x}" y="${y}" fill="${c||'#8d9cb2'}" font-size="${fs||10}"${a?` text-anchor="${a}"`:''}>${s}</text>`;
  function graphs(){const h=sH.get(),a=AM(h);
   // 1. dissociation curve
   {const[w,H]=svgW(g1),l=34,r=10,t=14,b=28,W=w-l-r,Hh=H-t-b,X=p=>l+W*p/110,Y=s=>t+Hh*(1-s/100);
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif"><rect x="${X(60)}" y="${t}" width="${X(110)-X(60)}" height="${Hh}" fill="#44e07f" fill-opacity=".06"/>`;
    for(let v=0;v<=100;v+=25)s+=gl(l,Y(v),l+W,Y(v),'#1e2b40')+tx(l-4,Y(v)+4,v,0,'end');
    for(let p=0;p<=100;p+=20)s+=tx(X(p),t+Hh+13,p,0,'middle');
    s+=gl(X(60),t,X(60),t+Hh,'#ffb23f','3 3')+tx(X(61),t+Hh-22,'60',  '#ffb23f')+tx(X(64),Y(45),'flat top:','#44e07f')+tx(X(64),Y(45)+12,'safety margin','#44e07f')+tx(X(4),Y(78),'steep part','#ff5a50');
    let p1=[],p2=[];for(let i=0;i<=110;i+=2){p1.push(X(i).toFixed(1)+','+Y(sat(i)).toFixed(1));p2.push(X(i).toFixed(1)+','+Y(sat(i*26.8/a.P50)*(1-co/100)).toFixed(1))}
    s+=`<polyline fill="none" stroke="#44e07f" stroke-width="2.5" points="${p1.join(' ')}"/>`;
    if(co>0)s+=`<polyline fill="none" stroke="#e27af0" stroke-width="2.5" points="${p2.join(' ')}"/>`+tx(l+W,t+Hh-6,'with CO: O\u2082Hb of all Hb','#e27af0','end');
    const pa=Math.min(110,a.PA);s+=`<circle cx="${X(pa)}" cy="${Y(a.o2hb)}" r="6" fill="#ffb23f" stroke="#0a111b" stroke-width="2"/>`;
    s+=tx(l+W,H-4,'alveolar/arterial PO\u2082 mmHg \u2192',0,'end')+tx(l,H-4,'SO\u2082 %','#44e07f');
    g1.innerHTML=s+'</svg>'}
   // 2. PAO2 vs altitude
   {const[w,H]=svgW(g2),l=34,r=10,t=14,b=28,W=w-l-r,Hh=H-t-b,X=x=>l+W*x/45000,Y=p=>t+Hh*(1-Math.min(160,Math.max(0,p))/160);
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif">`;
    for(let v=0;v<=160;v+=40)s+=gl(l,Y(v),l+W,Y(v),'#1e2b40')+tx(l-4,Y(v)+4,v,0,'end');
    for(let x=0;x<=40000;x+=10000)s+=tx(X(x),t+Hh+13,x/1000+'k',0,'middle');
    s+=gl(l,Y(60),l+W,Y(60),'#ff5a50','4 3')+tx(X(16000),Y(60)+12,'60: steep part below','#ff5a50')+gl(l,Y(102),l+W,Y(102),'#8d9cb2','2 4')+tx(l+3,Y(102)-3,'air at sea level');
    const save=[sB.get(),pba],cur=(br,pb)=>{const o=sB.get;let pts=[];for(let x=br&&pb?39000:0;x<=45000;x+=500){const PB=P(x)*.750062,pp=br&&pb?Math.max(0,Math.min(30,(x-39000)/6000*30)):0,Fi=br?1:.21,pc=br?40-Math.min(15,Math.max(0,(x-33700)/1000)*.7):40-Math.min(15,x/1000*.7);const v=Fi*(PB+pp-47)-pc*(Fi+(1-Fi)/.8);if(v<=165)pts.push(X(x).toFixed(1)+','+Y(v).toFixed(1))}return pts.join(' ')};
    s+=`<polyline fill="none" stroke="#3fc8f4" stroke-width="2.5" points="${cur(0,0)}"/><polyline fill="none" stroke="#ffb23f" stroke-width="2" stroke-dasharray="5 3" points="${cur(1,1)}"/><polyline fill="none" stroke="#44e07f" stroke-width="2.5" points="${cur(1,0)}"/>`;
    s+=gl(X(33700),Y(102)-5,X(33700),t+Hh,'#44e07f','2 3')+tx(X(33700)-3,Y(135),'33.7k','#44e07f','end');
    s+=`<circle cx="${X(h)}" cy="${Y(a.PA)}" r="6" fill="#ffb23f" stroke="#0a111b" stroke-width="2"/>`;
    s+=tx(l,H-4,'alveolar PO\u2082 mmHg')+tx(l+W,H-4,'<tspan fill="#3fc8f4">air</tspan> \u00b7 <tspan fill="#44e07f">100 % O\u2082</tspan> \u00b7 <tspan fill="#ffb23f">+ pressure</tspan>',0,'end');
    g2.innerHTML=s+'</svg>'}
   // 3. TUC vs altitude (log)
   {const[w,H]=svgW(g3),l=40,r=10,t=14,b=28,W=w-l-r,Hh=H-t-b,X=x=>l+W*(x-15000)/37000,Y=v=>t+Hh*(1-Math.log10(v/4)/Math.log10(2000/4));
    const R=[[18000,1200,1800],[20000,300,600],[25000,180,300],[28000,120,180],[30000,60,120],[35000,30,60],[40000,15,20],[43000,9,12],[50000,6,9]];
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif">`;
    for(const[v,lb] of [[10,'10 s'],[60,'1 min'],[600,'10 min']])s+=gl(l,Y(v),l+W,Y(v),'#1e2b40')+tx(l-4,Y(v)+4,lb,0,'end');
    for(let x=20000;x<=50000;x+=10000)s+=tx(X(x),t+Hh+13,x/1000+'k',0,'middle');
    for(const[x,lo,hi] of R){s+=`<rect x="${X(x)-5}" y="${Y(hi)}" width="10" height="${Math.max(3,Y(lo)-Y(hi))}" rx="2" fill="#3fc8f4"/><rect x="${X(x)-4}" y="${Y(hi/2)}" width="8" height="${Math.max(3,Y(lo/2)-Y(hi/2))}" rx="2" fill="#ff5a50" fill-opacity=".75"/>`}
    if(h>=15000)s+=gl(X(Math.min(52000,h)),t,X(Math.min(52000,h)),t+Hh,'#ffb23f','3 3');
    s+=tx(l,H-4,'TUC (log)')+tx(l+W,H-4,'<tspan fill="#3fc8f4">at rest</tspan> \u00b7 <tspan fill="#ff5a50">rapid decomp./activity \u2248 \u00bd</tspan>',0,'end');
    g3.innerHTML=s+'</svg>'}}
  let tk=0;U.loop(dt=>{if(!isA())return;tk+=dt;if(tk>.12){tk=0;advPaint();graphs()}});
  // predict, then check
  const pb=()=>{clr();sT.set('hyp');sB.set('air');sS.set('n');sCO.set(0);sPB.set('1');sH.set(0)};
  const PC=[
   {q:'Breathing air, you climb from sea level to 8 000 ft. Blood O\u2082 saturation falls by about...',o:['5 points','20 points','40 points'],k:0,run:()=>{pb();to(8000,2500)},why:'Alveolar O\u2082 drops from ~102 to ~68 mmHg (a third!), but that is still on the flat top of the S-curve: ~98 % \u2192 ~93 %.'},
   {q:'Breathing 100 % O\u2082 without pressure: at what altitude do the lungs get the same O\u2082 pressure as air at sea level?',o:['10 000 ft','25 000 ft','33 700 ft','40 000 ft'],k:2,run:()=>{pb();sB.set('o2');sH.set(20000);to(33500,2500)},why:'PB ~190 mmHg \u2212 47 water vapour \u2212 40 CO\u2082 \u2248 103 mmHg, the same as breathing air at sea level.'},
   {q:'A smoker with 10 % COHb at sea level. The finger pulse oximeter shows...',o:['about 97 % (looks normal)','about 87 %','about 70 %'],k:0,run:()=>{pb();U.later(()=>sCO.set(10),400)},why:'The oximeter cannot tell COHb from oxy-haemoglobin. The real O\u2082 content is ~10 % lower and the curve shifts left (O\u2082 is released less easily to the cells).'},
   {q:'Above ~40 000 ft, already on 100 % O\u2082. What keeps alveolar O\u2082 high enough?',o:['More O\u2082 flow','Pressure breathing','Breathing faster'],k:1,run:()=>{pb();sB.set('o2');sPB.set('0');sH.set(39000);to(45000,2000,()=>L(()=>sPB.set('1'),1200))},why:'FiO\u2082 is already 1.0; the only term left is the total pressure in the lungs. Overpressure adds directly to alveolar O\u2082.'}];
  let pi=0;
  function card(){const c=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${x}</button>`).join('')}</div><p class="legend" id="ha-why"></p><button type="button" class="btn" id="ha-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===c.k)x.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    apc.querySelector('#ha-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   apc.querySelector('#ha-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  const api={
   go(tp,h,b){clr();sT.set(tp);sB.set(b);sS.set('n');sH.set(0);to(h,2000,()=>{msg=h>=35000?'35 000 ft: TUC only 30\u201360 s at rest. After a rapid decompression or with activity, less.':h>=18000?'Saturation around 70\u201380 %: euphoria, poor judgement, cyanosis \u2014 and you may feel fine.':'Low oxygen PRESSURE: hypoxic hypoxia, even though the air is still 21 % oxygen.'})},
   types(){clr();sB.set('air');sS.set('n');sH.set(5000);['ana','sta','his'].forEach((x,i)=>L(()=>sT.set(x),300+i*2200))},
   sweep(){clr();sT.set('hyp');sB.set('air');sS.set('n');sH.set(0);msg='Watch the arrow cross the thresholds.';to(24000,6000)},
   o2(){clr();sT.set('hyp');sS.set('n');sB.set('o2');sH.set(30000);msg='100 % oxygen: fine up to about 38\u201340 000 ft\u2026';to(45000,2500,()=>{msg='Above ~40 000 ft even 100 % oxygen without pressure is not enough.';L(()=>{sB.set('air');sH.set(8000);sS.set('y');msg='Smoker at 8000 ft: CO takes haemoglobin seats, saturation lower than the altitude alone would give.'},2500)})},
   advCurve(){pb();msg='Watch the orange dot on the S-curve: it slides along the flat top first, then drops down the steep part once alveolar O\u2082 is below ~60 mmHg (~10 000 ft).';to(22000,7000)},
   advO2(){pb();sB.set('o2');sH.set(25000);msg='100 % O\u2082: PB \u2212 47 \u2212 40. At 33 700 ft this equals air at sea level\u2026';to(33500,2000,()=>L(()=>{msg='40 000 ft: alveolar O\u2082 ~55\u201360 mmHg, like ~10 000 ft on air. Pressure breathing (amber dashed line) starts here.';to(40000,1500,()=>L(()=>{msg='45 000 ft: without pressure (Off) alveolar O\u2082 collapses; with overpressure it is held up.';sPB.set('0');to(45000,1500,()=>L(()=>sPB.set('1'),1500))},2500))},2000))},
   mode(on){if(!on){co=0;pba=1;sCO.set(0,false);sPB.set('1',false)}U.observe(g1,graphs)}
  };return api;
 }
});
}
