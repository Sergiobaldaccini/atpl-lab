/* 021-03-01 · Hydromechanics: Pascal's law, force multiplication, work conservation, hydraulic power = p × Q,
   gauge pressure, double-acting actuator with unequal areas. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'h-pascal',subj:'021',sub:'021-03-01',n:1,
 title:'Pascal’s law: pressure, force and power',
 short:'p = F/A felt equally everywhere, small piston pushes big piston, force × but travel ÷, hydraulic power = pressure × flow, actuators with unequal areas',
 weight:'~15%',
 expl:'A liquid in a closed pipe can hardly be squeezed (it is <b>incompressible</b>). Push on it with a force <b>F</b> over a piston area <b>A</b> and you create a <b>pressure p = F ÷ A</b>, and that same pressure is felt <b>equally everywhere</b> in the fluid (Pascal’s law). A bigger piston at the far end gets <b>p × its bigger area</b>, so a big force. Nothing is free: the big piston moves <b>much less</b>, so the work in = the work out. How <b>fast</b> things move depends on the <b>flow</b> (litres per minute): <b>hydraulic power = pressure × flow</b>. That is why aircraft use hydraulics: to move big, heavy loads (flight controls, landing gear) with small pipes.',
 traps:[
  {q:'Pressure = force ÷ area (F/A), and it acts equally in all directions throughout the confined fluid.',
   a:'<span class="no">Trap:</span> “F × A”, “F/A²”, “greater at the bottom” or “greater near the walls”. Move the output piston size: the pressure reading never changes, only the output force does.',
   show:s=>s.areas()},
  {q:'Force is multiplied, movement is divided: the work out equals the work in.',
   a:'Small piston 10 cm², big piston 100 cm²: 10 × the force but 1/10 of the travel. <span class="no">Trap:</span> “a small power input gives a large power output”.',
   show:s=>s.stroke()},
  {q:'Hydraulic power is a function of system pressure AND volume flow.',
   a:'Pressure decides the force, flow decides the speed. <span class="no">Trap:</span> “pressure and tank capacity” or “pump RPM only”.',
   show:s=>s.power()},
  {q:'The hydraulic fluid must be (practically) incompressible: force is transmitted through the fluid, not stored in it.',
   a:'Power is not obtained by compressing the fluid. Air in the system makes the controls spongy because air <i>is</i> compressible.',
   show:null},
  {q:'Same pressure on both sides of a double-acting actuator: the piston still moves, towards the rod side (it extends).',
   a:'The rod takes up part of the area on one side, so that side has a <b>smaller area</b> and a smaller force. Net force = p × rod area. <span class="no">Trap:</span> “it stays still because the pressures are equal”.',
   show:s=>s.equal()},
  {q:'Hydraulic pressure gauges read relative to atmospheric pressure (gauge pressure, psi).',
   a:'3000 psi on the gauge means 3000 psi above the outside air pressure, not above a vacuum.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="hp-f" viewBox="0 0 360 200" role="img" aria-label="Two pistons connected by a pipe"></svg></div>
  <div class="kv" id="hp-k"></div><p class="say" id="hp-say"></p><div class="ctls" id="hp-c"></div>
  <div class="card"><h3>Double-acting actuator</h3><div class="fig"><svg id="hp-a" viewBox="0 0 360 120" role="img" aria-label="Actuator with rod"></svg></div><div class="kv" id="hp-ak"></div><p class="say" id="hp-as"></p><div class="ctls" id="hp-ac"></div></div>`;
  const f=root.querySelector('#hp-f'),k=root.querySelector('#hp-k'),say=root.querySelector('#hp-say');
  let F=1000,A1=10,A2=50,push=0,flow=20;
  function draw(){
   const p=F/A1*10;// N/cm² ×10 → kPa ; show bar
   const pbar=F/(A1*1e-4)/1e5;// bar
   const F2=F*A2/A1;const d1=60*push,d2=d1*A1/A2;
   const w1=8+Math.sqrt(A1)*5,w2=8+Math.sqrt(A2)*5;
   const x1=70,x2=270,base=170,lev1=90+d1,lev2=90-d2;
   let s='';
   // fluid body
   s+=`<path d="M${x1-w1/2} ${lev1} V${base} H${x2+w2/2} V${lev2} H${x2-w2/2} V${base-24} H${x1+w1/2} V${lev1} Z" style="fill:var(--hot);opacity:.28"/>`;
   s+=`<path d="M${x1-w1/2} 40 V${base} H${x2+w2/2} V40 M${x2-w2/2} 40 V${base-24} H${x1+w1/2} V40" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
   // pistons
   s+=`<rect x="${x1-w1/2+1}" y="${lev1-10}" width="${w1-2}" height="10" style="fill:var(--ink)"/><rect x="${x2-w2/2+1}" y="${lev2-10}" width="${w2-2}" height="10" style="fill:var(--ink)"/>`;
   // arrows
   const aL=14+F/80;s+=`<line x1="${x1}" y1="${lev1-12-aL}" x2="${x1}" y2="${lev1-14}" style="stroke:var(--cold);stroke-width:4"/><path d="M${x1-6} ${lev1-20}L${x1} ${lev1-12}L${x1+6} ${lev1-20}" style="fill:var(--cold)"/>`;
   const aR=Math.min(60,10+F2/400);s+=`<line x1="${x2}" y1="${lev2-12}" x2="${x2}" y2="${lev2-12-aR}" style="stroke:var(--good);stroke-width:${Math.min(10,3+F2/4000)}"/><path d="M${x2-8} ${lev2-6-aR}L${x2} ${lev2-18-aR}L${x2+8} ${lev2-6-aR}" style="fill:var(--good)"/>`;
   s+=`<text class="lbl" x="${x1+w1/2+6}" y="${lev1-24}">F₁ ${Math.round(F)} N</text><text class="lbl" x="${x2-w2/2-6}" y="${Math.max(14,lev2-24-aR/2)}" text-anchor="end">F₂ ${U.fmtN(F2)} N</text>`;
   // pressure tags everywhere
   [[x1,base-8],[170,base-12],[x2,base-8],[x2,lev2+20]].forEach(([x,y])=>s+=`<text class="lbl2" x="${x}" y="${y}" text-anchor="middle" style="fill:var(--ink)">${U.fmtN(pbar)} bar</text>`);
   s+=`<text class="lbl2" x="${x1}" y="196" text-anchor="middle">A₁ ${A1} cm²</text><text class="lbl2" x="${x2}" y="196" text-anchor="middle">A₂ ${A2} cm²</text>`;
   if(push>0)s+=`<text class="lbl2" x="${x1-w1/2-4}" y="${90+d1/2}" text-anchor="end">↓${Math.round(d1)}</text><text class="lbl2" x="${x2+w2/2+4}" y="${90-d2/2}">↑${U.fmtN(d2,1)}</text>`;
   f.innerHTML=s;
   const pw=pbar*1e5*flow/60000/1000;
   k.innerHTML=`<div><small>Pressure p = F/A</small><b>${U.fmtN(pbar,1)}<i>bar</i></b></div><div><small>Output force</small><b>×${U.fmtN(A2/A1,1)}</b></div><div><small>Power p × Q</small><b>${U.fmtN(pw,2)}<i>kW</i></b></div>`;
   say.innerHTML=push>0?`The small piston moved ${Math.round(d1)} mm, the big one only ${U.fmtN(d2,1)} mm: <b>force × ${U.fmtN(A2/A1,1)}, travel ÷ ${U.fmtN(A2/A1,1)}</b>. Work in = work out.`
    :`The same <b>${U.fmtN(pbar,1)} bar</b> acts everywhere in the fluid. On the big piston it gives ${U.fmtN(F2)} N. Flow ${flow} L/min sets how fast it moves.`}
  const c=root.querySelector('#hp-c');
  const sF=U.slider(c,{label:'Input force F₁',min:200,max:3000,step:50,val:F,fmt:v=>v+' N',on:v=>{F=v;draw()}});
  const sA1=U.slider(c,{label:'Input piston area A₁',min:2,max:20,val:A1,fmt:v=>v+' cm²',on:v=>{A1=v;draw()}});
  const sA2=U.slider(c,{label:'Output piston area A₂',min:10,max:100,val:A2,fmt:v=>v+' cm²',on:v=>{A2=v;draw()}});
  const sP=U.slider(c,{label:'Push the input piston down',min:0,max:1,step:.01,val:0,fmt:v=>Math.round(v*60)+' mm',on:v=>{push=v;draw()}});
  const sQ=U.slider(c,{label:'Flow (speed of movement)',min:0,max:60,val:flow,fmt:v=>v+' L/min',on:v=>{flow=v;draw()}});
  draw();
  /* actuator */
  const a=root.querySelector('#hp-a'),ak=root.querySelector('#hp-ak'),as=root.querySelector('#hp-as');
  let pL=3000,pR=3000,pos=.5,v=0;const Abore=10,Arod=4;
  function dA(){
   const fNet=pL*Abore-pR*(Abore-Arod);// lbf (psi × in²)
   let s=`<rect x="40" y="30" width="220" height="60" rx="4" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
   const px=50+pos*180;
   s+=`<rect x="42" y="32" width="${px-42}" height="56" style="fill:var(--hot);opacity:${.15+pL/3000*.35}"/><rect x="${px+10}" y="32" width="${258-px-10}" height="56" style="fill:var(--hot);opacity:${.15+pR/3000*.35}"/>`;
   s+=`<rect x="${px}" y="32" width="10" height="56" style="fill:var(--ink)"/><rect x="${px+10}" y="53" width="${340-px-10}" height="14" style="fill:var(--mute)"/>`;
   s+=`<text class="lbl2" x="${(42+px)/2}" y="106" text-anchor="middle">full bore ${Abore} in²</text><text class="lbl2" x="${(px+268)/2}" y="106" text-anchor="middle">annulus ${Abore-Arod} in²</text>`;
   s+=`<text class="lbl" x="${(42+px)/2}" y="64" text-anchor="middle">${pL}</text><text class="lbl" x="${Math.min(240,(px+268)/2)}" y="48" text-anchor="middle">${pR}</text><text class="lbl2" x="300" y="48">rod</text>`;
   a.innerHTML=s;
   ak.innerHTML=`<div><small>Force → (full bore)</small><b>${U.fmtN(pL*Abore/1000)}<i>klbf</i></b></div><div><small>Force ← (annulus)</small><b>${U.fmtN(pR*(Abore-Arod)/1000)}<i>klbf</i></b></div><div><small>Net</small><b class="${Math.abs(fNet)<500?'':'up'}">${Math.abs(fNet)<500?'0':(fNet>0?'→ ':'← ')+U.fmtN(Math.abs(fNet)/1000)}<i>klbf</i></b></div>`;
   as.innerHTML=Math.abs(fNet)<500?'Forces balanced: the piston holds still (hydraulic lock).':pL===pR&&pL>0?'<b>Equal pressures, unequal areas</b>: the rod side has less area, so the piston <b>extends</b>.':fNet>0?'Net force towards the rod side: the actuator extends.':'Net force towards the full-bore side: the actuator retracts.';
   return fNet}
  U.loop(dt=>{const fN=dA();const tgt=Math.abs(fN)<500?0:Math.sign(fN)*.25;v=tgt;pos=Math.max(0,Math.min(1,pos+v*dt));});
  const ac=root.querySelector('#hp-ac');
  const sL=U.slider(ac,{label:'Pressure on the full-bore side',min:0,max:3000,step:100,val:pL,fmt:v=>v+' psi',on:x=>{pL=x}});
  const sR=U.slider(ac,{label:'Pressure on the rod (annulus) side',min:0,max:3000,step:100,val:pR,fmt:v=>v+' psi',on:x=>{pR=x}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Recentre piston</button>';ac.appendChild(bt);bt.firstChild.addEventListener('click',()=>{pos=.5});
  return{
   areas(){sP.set(0);sF.set(1000);sA1.set(10);sA2.set(20);U.later(()=>sA2.to(100,2500),500)},
   stroke(){sF.set(1000);sA1.set(10);sA2.set(100);sP.set(0);U.later(()=>sP.to(1,2500),500)},
   power(){sP.set(0);sQ.set(0);U.later(()=>sQ.to(60,2000),400);U.later(()=>sF.to(3000,1500),2800)},
   equal(){U.later(()=>a.scrollIntoView({behavior:'smooth',block:'center'}),150);pos=.15;sL.set(3000);sR.set(3000)}
  };
 }
});
}
