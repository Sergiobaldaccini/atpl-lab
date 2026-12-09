/* 022-04-06 \u00b7 AHRS: solid-state (MEMS) sensors: 3 rate gyros, 3 accelerometers, 3-axis magnetometer (measures the
   horizontal AND vertical components of the Earth's field) -> computer -> attitude (pitch, roll), heading, body
   rates and accelerations, on electronic displays. Accelerometers give the gravity reference that removes gyro
   attitude drift (like an erection system); magnetometer removes heading drift (like slaving). No position, track,
   groundspeed or air data. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'g-ahrs',subj:'022',sub:'022-04-06',n:6,
 title:'AHRS: solid-state attitude and heading',
 short:'Three MEMS rate gyros + three accelerometers + a 3-axis magnetometer; gives attitude, heading and rates on electronic displays; not position or air data',
 weight:'~6%',
 expl:'An <b>AHRS (Attitude and Heading Reference System)</b> replaces the spinning gyros of the attitude indicator, DG and turn indicator with tiny <b>solid-state (MEMS) sensors</b>: <b>three rate gyros</b> (roll, pitch, yaw rates), <b>three accelerometers</b> and a <b>three-axis magnetometer</b>. A computer adds up the rates to get attitude and heading. On their own these drift, so the <b>accelerometers</b> (which feel gravity) correct pitch and roll, and the <b>magnetometer</b> corrects heading. The result goes to the <b>electronic displays</b> (PFD, ND).',
 traps:[
  {q:'AHRS sensors: rate gyros (MEMS), accelerometers and magnetometers \u2014 in 3 axes. It has 3 gyros. Output: pitch and roll attitude, heading, and pitch/roll/yaw rates, shown on electronic screens.',
   a:'<span class="no">Trap:</span> \u201cflux valve + DG\u201d, \u201cADC + IRS\u201d, \u201cgimballed gyros\u201d, \u201c2 axes\u201d.',
   show:s=>s.all()},
  {q:'An AHRS does NOT give position, track or groundspeed (that needs an IRS or GNSS) and does NOT give air data (that is the ADC).',
   a:'It replaces the attitude indicator, the directional gyro and the turn-and-balance indicator.',
   show:s=>s.not()},
  {q:'The three-axis magnetometer measures both the horizontal AND the vertical components of the Earth\u2019s field. With the attitude known, the computer resolves them into magnetic heading.',
   a:'If the magnetometer fails, heading comes from the gyros alone and slowly drifts (like a free DG).',
   show:s=>s.mag()},
  {q:'The accelerometers sense gravity and keep pitch and roll from drifting away \u2014 the solid-state equivalent of the erection system.',
   a:'Without them, the integrated gyro rates drift and attitude becomes unreliable.',
   show:s=>s.acc()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ah-f" viewBox="0 0 360 215" role="img" aria-label="AHRS"></svg></div>
  <div class="kv" id="ah-k"></div><p class="say" id="ah-say"></p><div class="ctls" id="ah-c"></div>`;
  const f=root.querySelector('#ah-f'),k=root.querySelector('#ah-k'),say=root.querySelector('#ah-say');
  let ok={g:true,a:true,m:true},eA=0,eH=0,ph=0,hl='',msg='';
  function draw(dt){ph+=dt;
   if(ok.g){if(!ok.a)eA+=dt*1.5;else eA-=eA*dt*.8;if(!ok.m)eH+=dt*2;else eH-=eH*dt*.8}
   const att=ok.g||ok.a?(ok.g?(ok.a?'ok':'drift'):'lost'):'lost';
   const hd=ok.g?(ok.m?'ok':'drift'):'lost';
   const rates=ok.g?'ok':'lost';
   let s='';
   const box=(x,y,w,t,st,hlk)=>`<rect x="${x}" y="${y}" width="${w}" height="34" rx="7" style="fill:var(--bg);stroke:${st==='ok'?'var(--good)':st==='drift'?'var(--hot)':'var(--bad)'};stroke-width:${hl===hlk?4:2}"/><text class="lbl" x="${x+w/2}" y="${y+21}" text-anchor="middle">${t}</text>`;
   s+=`<text class="lbl2" x="8" y="14">sensors (solid state)</text>`;
   s+=box(8,22,112,'3 rate gyros',ok.g?'ok':'lost','g')+box(8,66,112,'3 accelerometers',ok.a?'ok':'lost','a')+box(8,110,112,'3-axis magnetom.',ok.m?'ok':'lost','m');
   s+=`<rect x="140" y="40" width="70" height="100" rx="10" style="fill:var(--card);stroke:var(--ip);stroke-width:2.5"/><text class="lbl" x="175" y="88" text-anchor="middle">AHRS</text><text class="lbl2" x="175" y="104" text-anchor="middle">computer</text>`;
   [39,83,127].forEach((y,i)=>{const on=[ok.g,ok.a,ok.m][i];s+=`<path d="M120 ${y} L140 ${Math.min(130,Math.max(50,y))}" style="stroke:${on?'var(--good)':'var(--line)'};stroke-width:3"/>`});
   s+=`<text class="lbl2" x="232" y="14">outputs \u2192 PFD / ND</text>`;
   s+=box(232,22,120,'Pitch & roll',att,'att')+box(232,66,120,'Heading',hd,'hdg')+box(232,110,120,'Body rates p,q,r',rates,'r');
   [39,83,127].forEach(y=>{s+=`<path d="M210 ${Math.min(130,Math.max(50,y))} L232 ${y}" style="stroke:var(--line);stroke-width:3"/>`});
   s+=`<g style="opacity:${hl==='not'?1:.45}"><text class="lbl2" x="8" y="168">NOT from AHRS:</text>`+[['Position / track / GS','IRS, GNSS'],['Air data (IAS, alt)','ADC']].map(([a,b],i)=>`<rect x="${8+i*176}" y="176" width="168" height="32" rx="7" style="fill:none;stroke:var(--line);stroke-dasharray:4 3"/><text class="lbl" x="${16+i*176}" y="190">${a}</text><text class="lbl2" x="${16+i*176}" y="203">from ${b}</text>`).join('')+`</g>`;
   f.innerHTML=s;
   const st=v=>v==='ok'?'OK':v==='drift'?'drifts':'lost';
   k.innerHTML=`<div><small>Attitude</small><b>${st(att)}${att==='drift'?'<i>'+eA.toFixed(0)+'\u00b0</i>':''}</b></div><div><small>Heading</small><b>${st(hd)}${hd==='drift'?'<i>'+eH.toFixed(0)+'\u00b0</i>':''}</b></div><div><small>Rates</small><b>${st(rates)}</b></div>`;
   say.innerHTML=msg||(!ok.g?'Rate gyros failed: no attitude, heading or rates can be computed.':!ok.a&&!ok.m?'Gyros alone: attitude AND heading drift.':!ok.a?'No accelerometers: nothing corrects the gyro drift in pitch and roll \u2014 attitude drifts.':!ok.m?'No magnetometer: heading from the gyros only, it drifts like a free DG.':'All sensors OK: gyros give fast, smooth changes; accelerometers and magnetometer remove the slow drift.')}
  const c=root.querySelector('#ah-c');
  const mk=(key,lab)=>U.seg(c,{label:lab,opts:[['1','Working'],['0','Failed']],val:'1',on:v=>{ok[key]=v==='1'}});
  const sG=mk('g','Rate gyros'),sA=mk('a','Accelerometers'),sM=mk('m','Magnetometer');
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hl=''};
  const base=()=>{clr();sG.set('1');sA.set('1');sM.set('1');eA=0;eH=0};
  return{
   all(){base();hl='g';L(()=>hl='a',1000);L(()=>hl='m',2000);L(()=>hl='att',3000);L(()=>hl='hdg',4000);L(()=>hl='r',5000);L(()=>hl='',6000)},
   not(){base();hl='not';msg='Position, track, groundspeed and air data come from other systems, not the AHRS.';L(()=>{hl='';msg=''},6000)},
   mag(){base();hl='m';L(()=>sM.set('0'),400);L(()=>{sM.set('1');hl=''},7000)},
   acc(){base();hl='a';L(()=>sA.set('0'),400);L(()=>{sA.set('1');hl=''},7000)}
  };
 }
});
}
