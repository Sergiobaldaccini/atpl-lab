/* 021-06-03 \u00b7 Cabin altitude and differential pressure: ISA pressure vs altitude, \u0394P = cabin \u2212 outside,
   8000 ft normal cabin limit, 10 000 ft warning, max \u0394P limits the max altitude; solver for exam-type problems. */
{
const U=ATPL.U;
const P=h=>14.696*Math.pow(1-6.8756e-6*h,5.2559);              // ISA pressure, psi
const H=p=>(1-Math.pow(p/14.696,1/5.2559))/6.8756e-6;          // ISA pressure altitude, ft
ATPL.add({id:'pn-diffp',subj:'021',sub:'021-06-03',n:3,
 title:'Cabin altitude and differential pressure (\u0394P)',
 short:'Cabin altitude, \u0394P = cabin minus outside, 8000 ft and 10 000 ft limits, max \u0394P sets the max altitude; solve the chart questions',
 weight:'~20%',
 expl:'The cabin cannot be kept at sea level all the way up: the fuselage would have to hold too big a pressure difference. So the cabin is kept at a <b>higher pressure than outside</b>, but lower than at sea level. <b>Cabin altitude</b> is simply the cabin pressure expressed as the ISA altitude that has that pressure. <b>Differential pressure (\u0394P)</b> is <b>cabin pressure minus outside pressure</b>: the load that inflates the fuselage. On a big jet the normal cabin altitude stays at or below <b>8000 ft</b> and \u0394P reaches about <b>8\u20139 psi</b>. The structure sets a <b>maximum \u0394P</b>, so the higher the aircraft flies, the higher the cabin altitude must be to stay within it.',
 traps:[
  {q:'Differential pressure = cabin pressure minus outside (ambient) pressure.',
   a:'<span class="no">Trap:</span> \u201cinflow minus outflow\u201d, \u201cactual minus selected\u201d, \u201ccabin minus MSL pressure\u201d. On the chart it is the horizontal gap between the two dots at the same moment.',
   show:s=>s.set(38000,8000,8.6)},
  {q:'Normal maximum cabin altitude for transport aeroplanes: 8000 ft. The CABIN ALTITUDE warning comes on above 10 000 ft.',
   a:'<span class="no">Trap:</span> 10 000 ft as the normal limit, or 14 000/15 000 ft as the warning. Watch the warnings as the cabin climbs.',
   show:s=>s.cabinTo(11000)},
  {q:'Maximum \u0394P of a large pressurised jet: roughly 8\u20139 psi (choose the \u201c5\u201310 psi\u201d band).',
   a:'FL410 with an 8000 ft cabin needs about 8.3 psi. Not 3 psi, not 15 psi (that is roughly a whole atmosphere).',
   show:s=>s.set(41000,8000,9)},
  {q:'In level flight, if the cabin altitude goes up, \u0394P goes down (and vice versa).',
   a:'Higher cabin altitude = lower cabin pressure, while the outside pressure has not changed.',
   show:s=>{s.set(35000,6000,9);s.L(()=>s.cabinTo(9000),700)}},
  {q:'If the maximum certified altitude is set by the pressure cabin, the limit is the maximum positive \u0394P at the maximum cabin altitude.',
   a:'Cabin at its 8000 ft limit + \u0394P at its structural maximum = the highest the aircraft may fly. Not cabin rate of climb or descent.',
   show:s=>{s.set(30000,8000,8);s.L(()=>s.solveAlt(),800)}},
  {q:'A lower \u0394P limit (e.g. a cracked windshield restricted to 4.5 psi) with the same cabin altitude means a lower maximum flight altitude.',
   a:'Use the solver: cabin 8000 ft, limit 4.5 psi \u2192 about FL210. Same method for \u201ccabin 6000 ft, limit 7 psi\u201d \u2192 about 28 000 ft.',
   show:s=>{s.set(37000,8000,4.5);s.L(()=>s.solveAlt(),800)}},
  {q:'To read a chart question \u201cwhat cabin altitude gives \u0394P x at FL y\u201d: outside pressure at FL y + x = cabin pressure, then convert to altitude.',
   a:'FL380 with 7.45 psi \u2192 cabin about 9150 ft; with 8.17 psi \u2192 about 7400 ft. Bigger \u0394P = lower cabin.',
   show:s=>{s.set(38000,8000,8.17);s.L(()=>s.solveCab(),800)}}
 ],
 build(root){
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  root.innerHTML=`<div class="graph" id="dp-g" style="height:300px"></div>
  <div class="kv" id="dp-k"></div><p class="say" id="dp-say"></p><div class="ctls" id="dp-c"></div>`;
  const g=root.querySelector('#dp-g'),k=root.querySelector('#dp-k'),say=root.querySelector('#dp-say');
  let alt=35000,cab=8000,lim=8.6;
  function draw(){
   const w=g.clientWidth,h=g.clientHeight;if(!w)return;
   const L=44,R=w-12,T=14,B=h-34;
   const x=p=>L+(R-L)*p/15,y=a=>B-(B-T)*a/45000;
   let s=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">`;
   for(let a=0;a<=45000;a+=10000)s+=`<line x1="${L}" x2="${R}" y1="${y(a)}" y2="${y(a)}" style="stroke:var(--line)"/><text class="lbl2" x="${L-6}" y="${y(a)+4}" text-anchor="end">${a/1000}k</text>`;
   for(let p=0;p<=15;p+=5)s+=`<text class="lbl2" x="${x(p)}" y="${B+16}" text-anchor="middle">${p}</text>`;
   s+=`<text class="lbl2" x="${(L+R)/2}" y="${h-4}" text-anchor="middle">pressure (psi) \u00b7 ISA</text>`;
   let d='';for(let a=0;a<=45000;a+=1000)d+=(a?'L':'M')+x(P(a)).toFixed(1)+' '+y(a).toFixed(1);
   s+=`<path d="${d}" style="fill:none;stroke:var(--mute);stroke-width:2"/>`;
   // limits
   s+=`<line x1="${L}" x2="${R}" y1="${y(8000)}" y2="${y(8000)}" style="stroke:var(--good);stroke-dasharray:5 4"/><text class="lbl2" x="${L+4}" y="${y(8000)+13}" style="fill:var(--good)">8000 ft normal cabin limit</text>`;
   s+=`<line x1="${L}" x2="${R}" y1="${y(10000)}" y2="${y(10000)}" style="stroke:var(--bad);stroke-dasharray:2 4"/><text class="lbl2" x="${L+4}" y="${y(10000)-4}" style="fill:var(--bad)">10 000 ft warning</text>`;
   const pa=P(alt),pc=P(cab),dp=pc-pa,over=dp>lim+.005;
   // \u0394P bracket at aircraft altitude
   s+=`<line x1="${x(pa)}" x2="${x(pc)}" y1="${y(alt)}" y2="${y(alt)}" style="stroke:${over?'var(--bad)':'var(--hot)'};stroke-width:4"/>`;
   s+=`<line x1="${x(pc)}" x2="${x(pc)}" y1="${y(alt)}" y2="${y(cab)}" style="stroke:var(--cold);stroke-dasharray:4 3"/>`;
   s+=`<text class="lbl" x="${(x(pa)+x(pc))/2}" y="${y(alt)-8}" text-anchor="middle" style="fill:${over?'var(--bad)':'var(--hot)'}">\u0394P ${dp.toFixed(2)} psi</text>`;
   s+=`<circle cx="${x(pa)}" cy="${y(alt)}" r="7" style="fill:var(--ink)"/><text class="lbl" x="${x(pa)+10}" y="${y(alt)+16}">aircraft</text>`;
   s+=`<circle cx="${x(pc)}" cy="${y(cab)}" r="7" style="fill:var(--cold)"/><text class="lbl" x="${x(pc)-10}" y="${y(cab)+18}" text-anchor="end" style="fill:var(--cold)">cabin</text>`;
   g.innerHTML=s+'</svg>';
   k.innerHTML=`<div><small>Outside pressure</small><b>${pa.toFixed(2)}<i>psi</i></b></div><div><small>Cabin pressure</small><b>${pc.toFixed(2)}<i>psi</i></b></div><div><small>\u0394P / limit</small><b class="${over?'dn':''}">${dp.toFixed(2)}<i>/ ${lim}</i></b></div>`;
   let m;
   if(dp<-.005)m='<span class="no">Negative \u0394P:</span> outside pressure is higher than cabin pressure. The <b>negative (inward) relief valve</b> would open to protect the fuselage.';
   else if(over)m=`<span class="no">Over the max \u0394P</span> (${lim} psi): the structure is not allowed this. The <b>safety (positive) relief valve</b> would open. Either raise the cabin altitude or fly lower.`;
   else m=`Cabin altitude ${U.fmtN(cab)} ft = cabin pressure ${pc.toFixed(2)} psi. \u0394P = ${pc.toFixed(2)} \u2212 ${pa.toFixed(2)} = <b>${dp.toFixed(2)} psi</b>.`;
   if(cab>10000)m+=' <span class="no">CABIN ALTITUDE warning</span> (above 10 000 ft): masks on.';
   else if(cab>8000)m+=' Above the normal 8000 ft cabin limit.';
   say.innerHTML=m}
  const c=root.querySelector('#dp-c');
  const sA=U.slider(c,{label:'Aircraft pressure altitude',min:0,max:45000,step:100,val:alt,fmt:v=>U.fmtN(v)+' ft',on:v=>{alt=v;draw()}});
  const sC=U.slider(c,{label:'Cabin altitude',min:-500,max:14000,step:10,val:cab,fmt:v=>U.fmtN(v)+' ft',on:v=>{cab=v;draw()}});
  const sL=U.slider(c,{label:'Max \u0394P allowed',min:3,max:9.5,step:.01,val:lim,fmt:v=>v.toFixed(2)+' psi',on:v=>{lim=+v.toFixed(2);draw()}});
  const bt=document.createElement('div');bt.className='seg';
  bt.innerHTML='<button type="button" class="btn">Max aircraft altitude for this cabin + limit</button><button type="button" class="btn">Cabin altitude at max \u0394P here</button>';
  c.appendChild(bt);
  const solveAlt=()=>{const a=Math.min(45000,Math.max(0,Math.round(H(P(cab)-lim)/100)*100));sA.to(a,1400);U.later(()=>U.toast(`Outside pressure must be \u2265 ${(P(cab)-lim).toFixed(2)} psi \u2192 max about ${U.fmtN(a)} ft`),1500)};
  const solveCab=()=>{const cc=Math.round(H(P(alt)+lim)/10)*10;sC.to(Math.max(-500,cc),1400);U.later(()=>U.toast(`Cabin pressure = ${P(alt).toFixed(2)} + ${lim} = ${(P(alt)+lim).toFixed(2)} psi \u2192 cabin about ${U.fmtN(cc)} ft`),1500)};
  bt.children[0].addEventListener('click',solveAlt);bt.children[1].addEventListener('click',solveCab);
  U.observe(g,draw);
  return{
   set(a,cc,l){clr();sL.set(l);sA.set(a);sC.set(cc)},L,
   cabinTo(v){sC.to(v,2500)},solveAlt,solveCab
  };
 }
});
}
