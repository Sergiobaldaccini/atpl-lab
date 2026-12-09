/* 022-02-02 \u00b7 Air temperature: SAT (= OAT), TAT = SAT (1 + 0.2 M^2) in kelvin, ram rise, RAT = SAT + Kr x ram rise,
   probe heating (small error, corrected), TAT >= SAT. Calculator. */
{
const U=ATPL.U;
ATPL.add({id:'a-tat',subj:'022',sub:'022-02-02',n:2,
 title:'SAT, TAT, ram rise and recovery factor',
 short:'TAT = SAT \u00d7 (1 + 0.2M\u00b2) in kelvin, always \u2265 SAT; the probe measures RAT = SAT + Kr \u00d7 ram rise; SAT = OAT',
 weight:'~15%',
 expl:'The air around the aircraft has the <b>static air temperature</b> (SAT, the real outside air temperature, OAT). A probe moving through it stops the air on its surface; that compression (kinetic heating) warms it: the <b>ram rise</b>. Bringing the air fully to rest gives the <b>total air temperature</b>: <b>TAT = SAT \u00d7 (1 + 0.2 M\u00b2)</b>, with temperatures in <b>kelvin</b>. A real probe captures only part of the rise: its <b>recovery factor</b> Kr (e.g. 0.95) means it reads <b>RAT = SAT + Kr \u00d7 ram rise</b>. The probe is electrically heated against ice; the tiny error this adds is corrected. At low speed TAT \u2248 SAT; it can never be lower.',
 traps:[
  {q:'TAT = SAT \u00d7 (1 + 0.2 M\u00b2) (absolute temperatures); so SAT = TAT / (1 + 0.2 M\u00b2). TAT is always equal to or higher than SAT (equal only at rest).',
   a:'<span class="no">Trap:</span> \u201cTAT lower than SAT\u201d, \u201cTs = Tt \u00d7 (1+0.2M\u00b2)\u201d, \u201cadiabatic cooling\u201d. Work in kelvin: add 273 first.',
   show:s=>s.mach()},
  {q:'The aircraft probe measures TAT (in practice RAT), which must be corrected for ram rise and recovery factor to get SAT. With Kr = 0.95 the probe reads SAT + 95% of the ram rise.',
   a:'<span class="no">Trap:</span> \u201c95% of the RAT\u201d or \u201c95% of SAT\u201d. Lower Kr and watch the probe reading drop towards SAT.',
   show:s=>s.kr()},
  {q:'SAT = OAT. At low speed the ram rise is tiny: at 150 kt it is about 3 \u00b0C; at M0.8 it is around 30 \u00b0C or more.',
   a:'If TAT fails, use SAT as the outside air temperature.',
   show:s=>s.slow()},
  {q:'TAT probes are electrically heated against icing; the heating adds only a small error (about 1 \u00b0C or less), which is corrected. In visible moisture, TAT near or below 0 \u00b0C (often up to about +10 \u00b0C on the ground) tells the crew icing conditions may exist.',
   a:'<span class="no">Trap:</span> \u201cnot heated because compression heats it\u201d, \u201c10 \u00b0C correction\u201d.',
   show:s=>s.ice()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ta-f" viewBox="0 0 360 180" role="img" aria-label="Temperature bars"></svg></div>
  <div class="kv" id="ta-k"></div><p class="say" id="ta-say"></p><div class="ctls" id="ta-c"></div>`;
  const f=root.querySelector('#ta-f'),k=root.querySelector('#ta-k'),say=root.querySelector('#ta-say');
  let M=.78,sat=-50,kr=1;
  function draw(){const T=sat+273.15,tat=T*(1+.2*M*M)-273.15,rise=tat-sat,rat=sat+kr*rise;
   const y=v=>160-(v+70)*1.15;let s='';
   s+=`<path d="M40 ${y(-70)} V${y(30)}" style="stroke:var(--mute)"/>`;[-60,-40,-20,0,20,40].forEach(v=>s+=`<text class="lbl2" x="34" y="${y(v)+4}" text-anchor="end">${v}</text><path d="M40 ${y(v)} H340" style="stroke:var(--line)"/>`);
   const bar=(x,v,col,l)=>`<rect x="${x}" y="${Math.min(y(v),y(-70))}" width="60" height="${Math.abs(y(-70)-y(v))}" rx="4" style="fill:${col};opacity:.75"/><text class="lbl" x="${x+30}" y="${y(v)-6}" text-anchor="middle">${v.toFixed(1)}\u00b0</text><text class="lbl2" x="${x+30}" y="176" text-anchor="middle">${l}</text>`;
   s+=bar(70,sat,'var(--cold)','SAT = OAT')+bar(160,rat,'var(--ip)','probe (RAT)')+bar(250,tat,'var(--hot)','TAT (Kr = 1)');
   f.innerHTML=s;
   k.innerHTML=`<div><small>Ram rise</small><b>${rise.toFixed(1)}<i>\u00b0C</i></b></div><div><small>Probe reads</small><b>${rat.toFixed(1)}<i>\u00b0C</i></b></div><div><small>1+0.2M\u00b2</small><b>${(1+.2*M*M).toFixed(3)}</b></div>`;
   say.innerHTML=`TAT = (${sat} + 273) \u00d7 ${(1+.2*M*M).toFixed(3)} \u2212 273 = <b>${tat.toFixed(1)} \u00b0C</b>. Ram rise ${rise.toFixed(1)} \u00b0C; with Kr = ${kr.toFixed(2)} the probe reads SAT + ${kr.toFixed(2)} \u00d7 ${rise.toFixed(1)} = <b>${rat.toFixed(1)} \u00b0C</b>.`}
  const c=root.querySelector('#ta-c');
  const sM=U.slider(c,{label:'Mach number',min:0,max:.9,step:.01,val:M,fmt:v=>'M'+v.toFixed(2),on:v=>{M=v;draw()}});
  const sS=U.slider(c,{label:'SAT (outside air)',min:-65,max:30,val:sat,fmt:v=>v+' \u00b0C',on:v=>{sat=v;draw()}});
  const sK=U.slider(c,{label:'Probe recovery factor Kr',min:.8,max:1,step:.01,val:kr,fmt:v=>v.toFixed(2),on:v=>{kr=v;draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   mach(){clr();sK.set(1);sS.set(-50);sM.set(0);L(()=>sM.to(.85,2500),500)},
   kr(){clr();sM.set(.79);sS.set(-53);sK.set(1);L(()=>sK.to(.85,2000),800)},
   slow(){clr();sK.set(1);sS.set(9);sM.set(.23);L(()=>sM.to(.8,2000),2500)},
   ice(){clr();sK.set(1);sM.set(.25);sS.set(-6)}
  };
 }
});
}
