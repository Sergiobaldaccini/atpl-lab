/* 022-03-02 \u00b7 Aircraft magnetism and deviation: hard iron (permanent), soft iron (induced by the Earth's field), DC
   currents; deviation varies with heading (coefficients A + B sin + C cos, indicative); compass swing determines,
   compensation corrects, residual deviation on the card; C -> D -> M -> V -> T (E add, W subtract). */
{
const U=ATPL.U;
const n3=v=>String(Math.round(((v%360)+360)%360)).padStart(3,'0');
ATPL.add({id:'c-dev',subj:'022',sub:'022-03-02',n:2,
 title:'Deviation, compass swing and C-D-M-V-T',
 short:'Hard and soft iron and DC currents cause deviation, which changes with heading; the swing measures it, compensation reduces it, the residual goes on the deviation card; compass \u2192 magnetic \u2192 true',
 weight:'~25%',
 expl:'The aircraft has its own magnetism. <b>Hard iron</b> is permanently magnetised steel (engines, frames); <b>soft iron</b> becomes magnetised by the Earth\u2019s field and changes with heading and latitude; <b>DC currents</b> in nearby wires add their own field. Together they pull the compass away from magnetic north: that error is <b>deviation</b>, and it is different on every heading. A <b>compass swing</b> measures it on several headings; small <b>compensating magnets</b> remove most of it, and what is left (<b>residual deviation</b>) is written on the <b>deviation card</b> next to the compass. To go from compass to true: <b>C + D = M, M + V = T</b> (East add, West subtract).',
 traps:[
  {q:'Compass heading + deviation = magnetic heading; magnetic + variation = true. East is positive, West negative. Example: compass 002, deviation 1\u00b0W, variation 5\u00b0W \u2192 M 001, T 356.',
   a:'<span class="no">Trap:</span> using the deviation card to get magnetic from TRUE, or mixing up deviation (aircraft) with variation (Earth, from isogonals on the chart).',
   show:s=>s.calc()},
  {q:'Deviation depends on the aircraft heading (and changes with magnetic latitude, because soft-iron magnetism is induced by the Earth\u2019s field). Hard iron alone gives a pattern that repeats once per 360\u00b0; soft iron adds quadrantal deviation (repeats every 180\u00b0).',
   a:'Quadrantal deviation is caused by soft iron magnetised by the Earth\u2019s field. Deviation is positive (E) when compass north lies east of magnetic north.',
   show:s=>s.head()},
  {q:'Compass swing: determine the deviation on several headings (hard and soft iron); compensation corrects it; the residual deviation noted AFTER the swing goes on the card near the compass. A swing is required after a lightning strike, a large permanent change of magnetic latitude, installing/moving magnetic equipment, long storage, and periodically.',
   a:'<span class="no">Trap:</span> \u201ca large change of longitude\u201d, \u201cradio replaced\u201d, \u201ccrossing the agonic line\u201d. Ferrous cargo: check the direct reading compass. The deviation card is read \u201cFor (magnetic) \u2026 steer (compass) \u2026\u201d.',
   show:s=>s.swing()},
  {q:'Remote compass: the flux valve goes in the wingtip or fin tip, far from the aircraft\u2019s own magnetic fields, to minimise deviation.',
   a:'Fields affecting the compass come from magnetic and ferrous masses and from direct currents (not from non-ferrous metals).',
   show:s=>s.swing()}
 ],
 build(root){
  root.innerHTML=`<div class="graph" id="cd-g" style="height:220px"></div>
  <div class="kv" id="cd-k"></div><p class="say" id="cd-say"></p><div class="ctls" id="cd-c"></div>`;
  const g=root.querySelector('#cd-g'),k=root.querySelector('#cd-k'),say=root.querySelector('#cd-say');
  let hdg=2,hard=3,soft=2,comp=false,vari=5;
  const dev=h=>{const r=h*Math.PI/180,f=comp?.25:1;return f*(hard*Math.sin(r)+ -1*Math.cos(r)+soft*Math.sin(2*r))};
  function draw(){const W=g.clientWidth||340,H=g.clientHeight||220,l=34,r=W-12,t=14,b=H-26;
   const X=h=>l+h/360*(r-l),Y=d=>(t+b)/2-d/8*(b-t)/2;
   let s=`<svg viewBox="0 0 ${W} ${H}">`;
   [-6,-3,0,3,6].forEach(d=>s+=`<path d="M${l} ${Y(d)} H${r}" style="stroke:var(--line)"/><text class="lbl2" x="${l-4}" y="${Y(d)+4}" text-anchor="end">${d>0?d+'E':d<0?(-d)+'W':0}</text>`);
   [0,90,180,270,360].forEach(h=>s+=`<text class="lbl2" x="${X(h)}" y="${H-8}" text-anchor="middle">${n3(h%360===0&&h?360:h)}</text>`);
   let p=[];for(let h=0;h<=360;h+=5)p.push(`${X(h).toFixed(1)},${Y(dev(h)).toFixed(1)}`);
   s+=`<polyline points="${p.join(' ')}" style="fill:none;stroke:var(--hot);stroke-width:3"/>`;
   const d=dev(hdg);s+=`<path d="M${X(hdg)} ${t} V${b}" style="stroke:var(--ink)"/><circle cx="${X(hdg)}" cy="${Y(d)}" r="6" style="fill:var(--hot);stroke:var(--bg);stroke-width:2"/>`;
   s+=`<text class="lbl" x="${l+4}" y="${t+12}">deviation vs compass heading ${comp?'(after compensation: residual)':'(uncompensated)'}</text>`;
   g.innerHTML=s+'</svg>';
   const dr=Math.round(d),M=hdg+dr,T=M-vari;
   k.innerHTML=`<div><small>Compass (C)</small><b>${n3(hdg)}<i>\u00b0C</i></b></div><div><small>Magnetic (M)</small><b>${n3(M)}<i>\u00b0M</i></b></div><div><small>True (T)</small><b>${n3(T)}<i>\u00b0T</i></b></div>`;
   const ds=v=>v===0?'0\u00b0':Math.abs(v)+'\u00b0'+(v>0?'E':'W');
   say.innerHTML=`C ${n3(hdg)} ${dr>=0?'+':'\u2212'} deviation ${ds(dr)} = <b>M ${n3(M)}</b>; ${vari>0?'\u2212':'+'} variation ${ds(-vari)} = <b>T ${n3(T)}</b>.${comp?' Residual deviation after the swing goes on the card.':''}`}
  const c=root.querySelector('#cd-c');
  const sH=U.slider(c,{label:'Compass heading',min:0,max:359,val:hdg,fmt:v=>n3(v)+'\u00b0C',on:v=>{hdg=v;draw()}});
  const sV=U.slider(c,{label:'Variation (from the chart)',min:-25,max:25,val:-vari,fmt:v=>Math.abs(v)+'\u00b0'+(v>0?'E':v<0?'W':''),on:v=>{vari=-v;draw()}});
  const sHd=U.slider(c,{label:'Hard iron (permanent magnetism)',min:0,max:6,step:.5,val:hard,fmt:v=>v.toFixed(1),on:v=>{hard=v;draw()}});
  const sSf=U.slider(c,{label:'Soft iron (induced, quadrantal)',min:0,max:4,step:.5,val:soft,fmt:v=>v.toFixed(1),on:v=>{soft=v;draw()}});
  const sC=U.seg(c,{label:'Compass swing',opts:[['0','Before (raw)'],['1','After compensation']],val:'0',on:v=>{comp=v==='1';draw()}});
  U.observe(g,draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();sC.set('0');sHd.set(3);sSf.set(2);sV.set(-5);sH.set(2)};
  return{
   calc(){base()},
   head(){base();sSf.set(0);L(()=>sH.to(359,3000),400);L(()=>sSf.to(3,1200),3600)},
   swing(){base();sH.set(45);L(()=>sC.set('1'),1500)}
  };
 }
});
}
