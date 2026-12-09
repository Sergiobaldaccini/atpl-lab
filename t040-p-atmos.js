/* 040-02-01 Atmosphere: Dalton's law. O2 stays 21 % by volume at all flight altitudes; total pressure and so ppO2 fall
   (non-linearly, fastest near the ground). ISA: pressure halves near 18 000 ft, about 1/4 near 34 000 ft (11 km).
   Alveolar gas equation (PaCO2 40 mmHg, water vapour 47 mmHg, R 0.8): air at MSL ~100 mmHg; 100 % O2 gives the same
   alveolar ppO2 at ~33 700 ft and the same as air at ~10 000 ft when used at 40 000 ft. Above ~40 000 ft pressure breathing. */
{
const U=ATPL.U;
const P=h=>h<=36089?1013.25*Math.pow(1-6.8756e-6*h,5.2559):226.32*Math.exp(-(h-36089)/20806);
const mm=h=>P(h)*0.750062;
const alvAir=pb=>0.21*(pb-47)-40*(0.21+0.79/0.8);
const alvO2=pb=>pb-47-40;
const hOf=pb=>{let a=-2000,b=60000;for(let i=0;i<40;i++){const m=(a+b)/2;if(mm(m)>pb)a=m;else b=m}return (a+b)/2};
ATPL.add({id:'hp-atmos',subj:'040',sub:'040-02-01',n:1,
 title:'The atmosphere and partial pressure',
 short:'21 % oxygen at every altitude, but less pressure; 100 % O2 equivalences at 34 000 and 40 000 ft',
 weight:'~10%',
 expl:'Air is about <b>78 % nitrogen, 21 % oxygen</b> and 1 % other gases (CO<sub>2</sub> only ~0.04 %). Going up, these <b>percentages do not change</b>: what falls is the <b>total pressure</b>, and with it each gas\u2019s share of it, its <b>partial pressure</b> (Dalton\u2019s law). Your lungs push oxygen into the blood only by this pressure, so at altitude each breath has the same 21 % but delivers less oxygen. Pressure drops fastest near the ground: it is halved at about 18 000 ft. Breathing 100 % oxygen raises the oxygen pressure again, but only up to a limit.',
 traps:[
  {q:'With altitude the oxygen PERCENTAGE stays 21 %; the oxygen PARTIAL PRESSURE falls with the total pressure.',
   a:'Two aircraft at 8000 ft and FL320 share the same oxygen percentage, nothing else (density, pressure, water vapour differ).',
   show:s=>s.go(0,'air',30000)},
  {q:'ISA pressure is half the sea-level value at about 18 000 ft (5500 m) and about one quarter at about 34 000 ft (11 000 m).',
   a:'So at 18 000 ft the pressure has decreased by 50 %.',
   show:s=>s.go(0,'air',18000)},
  {q:'Pressure falls non-linearly: the biggest drop per 5000 ft is between 0 and 5000 ft, the smallest high up.',
   a:'Watch the \u201cdrop per 5000 ft\u201d reading shrink as you climb.',
   show:s=>s.go(0,'air',5000,45000)},
  {q:'100 % oxygen at about 33 700 ft (\u224834 000) gives the same alveolar oxygen pressure as air at sea level; at 40 000 ft it equals air at about 10 000 ft.',
   a:'Above about 40 000 ft even 100 % oxygen is not enough: it must be delivered under pressure (pressure breathing).',
   show:s=>s.go(0,'o2',33700,40000)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="at-f" viewBox="0 0 360 230" role="img" aria-label="Pressure and oxygen at altitude"></svg></div>
  <div class="kv" id="at-k"></div><p class="say" id="at-say"></p><div class="ctls" id="at-c"></div>`;
  const f=root.querySelector('#at-f'),k=root.querySelector('#at-k'),say=root.querySelector('#at-say'),c=root.querySelector('#at-c');
  let msg='';
  function draw(){const h=sH.get(),o2=sB.get()==='o2',pb=mm(h),pa=o2?alvO2(pb):alvAir(pb),eq=o2?hOf((pa+40*(0.21+0.79/0.8))/0.21+47):h;
   const frac=P(h)/1013.25;let s='';
   // left: altitude column with pressure curve
   s+=`<rect x="20" y="16" width="120" height="190" rx="8" style="fill:var(--bg);stroke:var(--line)"/>`;
   let d='';for(let a=0;a<=45000;a+=1000){const y=206-a/45000*190,x=20+P(a)/1013.25*120;d+=(a?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}
   s+=`<path d="${d}" style="fill:none;stroke:var(--cold);stroke-width:2.5"/>`;
   [0,10000,18000,34000].forEach(a=>{const y=206-a/45000*190;s+=`<line x1="20" x2="140" y1="${y}" y2="${y}" style="stroke:var(--line);stroke-dasharray:3 3"/><text x="16" y="${y+4}" text-anchor="end" class="lbl2">${a/1000}k</text>`});
   const yh=206-h/45000*190;s+=`<circle cx="${20+frac*120}" cy="${yh}" r="6" style="fill:var(--hot)"/><text x="80" y="226" text-anchor="middle" class="lbl2">pressure vs altitude</text>`;
   // right: gas bars
   const bx=165,bw=180;
   s+=`<text x="${bx}" y="30" class="lbl">Composition (by volume)</text>`;
   s+=`<rect x="${bx}" y="38" width="${bw*(o2?0:0.78)}" height="20" style="fill:var(--mute)"/><rect x="${bx+bw*(o2?0:0.78)}" y="38" width="${bw*(o2?1:0.21)}" height="20" style="fill:var(--cold)"/>`;
   s+=`<text x="${bx+4}" y="53" style="font:600 11px Barlow;fill:#fff">${o2?'':'N\u2082 78 %'}</text><text x="${bx+bw-4}" y="53" text-anchor="end" style="font:700 11px Barlow;fill:#fff">O\u2082 ${o2?100:21} %</text>`;
   s+=`<text x="${bx}" y="86" class="lbl">Total pressure</text><rect x="${bx}" y="92" width="${bw}" height="16" rx="4" style="fill:var(--line)"/><rect x="${bx}" y="92" width="${bw*frac}" height="16" rx="4" style="fill:var(--ink)"/>`;
   s+=`<text x="${bx}" y="134" class="lbl">O\u2082 in the alveoli (mmHg)</text><rect x="${bx}" y="140" width="${bw}" height="16" rx="4" style="fill:var(--line)"/><rect x="${bx}" y="140" width="${bw*Math.max(0,Math.min(1,pa/110))}" height="16" rx="4" style="fill:${pa<60?'var(--bad)':'var(--good)'}"/>`;
   const xs=bx+bw*100/110;s+=`<line x1="${xs}" x2="${xs}" y1="136" y2="160" style="stroke:var(--ink);stroke-width:2"/><text x="${xs}" y="172" text-anchor="middle" class="lbl2">sea level, air</text>`;
   s+=`<text x="${bx}" y="198" class="lbl">Equivalent to air at</text><text x="${bx}" y="220" style="font:700 18px 'Barlow Condensed';fill:var(--hot)">${pa>101?'below sea level':'\u2248 '+U.fmtN(Math.round(Math.max(0,eq)/500)*500)+' ft'}</text>`;
   f.innerHTML=s;
   const drop=P(Math.floor(h/5000)*5000)-P(Math.floor(h/5000)*5000+5000);
   k.innerHTML=`<div><small>Pressure</small><b>${Math.round(P(h))}<i>hPa</i></b></div><div><small>% of sea level</small><b>${Math.round(frac*100)}<i>%</i></b></div><div><small>Drop per 5000 ft here</small><b>${Math.round(drop)}<i>hPa</i></b></div>`;
   say.innerHTML=msg||(o2?'100 % oxygen: no nitrogen, so the whole pressure (minus water vapour and CO\u2082) is oxygen.':'Air: still 21 % oxygen. Climb and watch only the pressures fall.')}
  const sH=U.slider(c,{label:'Altitude',min:0,max:45000,step:100,val:0,fmt:v=>U.fmtN(v)+' ft',on:()=>draw()});
  const sB=U.seg(c,{label:'Breathing',opts:[['air','Air (21 % O\u2082)'],['o2','100 % oxygen']],val:'air',on:()=>draw()});
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++};
  const to=(v,ms,done)=>{const g=gen;U.tween(sH.get(),v,ms,x=>{if(g===gen)sH.set(Math.round(x))},()=>{if(g===gen&&done)done()})};
  draw();
  return{go(a,b,h1,h2){clr();sB.set(b);sH.set(a);
    if(b==='o2'){msg='100 % oxygen\u2026';to(h1,1800,()=>{msg='At about 33 700 ft, 100 % oxygen gives the same alveolar oxygen as air at sea level.';draw();if(h2)L(()=>to(h2,1500,()=>{msg='At 40 000 ft, 100 % oxygen = air at about 10 000 ft. Higher up: pressure breathing needed.';draw()}),2500)})}
    else if(h2){msg='0 \u2192 5000 ft: the biggest drop.';to(h1,1200,()=>{draw();L(()=>{msg='Up high, the same 5000 ft costs far fewer hPa.';to(h2,2000,()=>draw())},1800)})}
    else to(h1,1800,()=>{msg=h1===18000?'About 18 000 ft: half the sea-level pressure.':'Still 21 % oxygen, but the partial pressure has fallen with the total pressure.';draw()})}};
 }
});
}
