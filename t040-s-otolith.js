/* 040-02-02 Otoliths (utricle, saccule): crystals on a gel layer sense LINEAR acceleration and GRAVITY and cannot
   tell them apart: they feel the resultant (gravito-inertial) vector. Forward acceleration a -> felt pitch-up
   atan(a/g); deceleration -> felt pitch-down (somatogravic illusion). In a coordinated turn the resultant stays
   along the body axis: the seat-of-the-pants (proprioceptive) sense feels upright and heavier (n = 1/cos bank). */
{
const U=ATPL.U;
ATPL.add({id:'hp-otolith',subj:'040',sub:'040-02-02',n:6,
 title:'Otoliths and seat-of-the-pants: somatogravic illusion, motion sickness',
 short:'Acceleration feels like pitch-up (go-around!), deceleration like pitch-down; a coordinated turn feels level',
 weight:'~14%',
 expl:'The <b>otoliths</b> (utricle and saccule) are little plates of crystals on a jelly layer in the inner ear. Gravity pulls them, and so does any <b>linear acceleration</b>, and they cannot tell the two apart. So when the aircraft <b>accelerates</b> (take-off, go-around) the crystals slide back exactly as if you were <b>pitching up</b>; when it <b>decelerates</b>, you feel <b>nose-down</b>. The <b>seat-of-the-pants</b> sense (pressure in skin, muscles and joints) has the same blindness: in a coordinated turn it only feels heavier, never banked. With no outside view, only the instruments are right.',
 traps:[
  {q:'Somatogravic illusion: linear ACCELERATION (take-off, go-around, low pitch with high speed) feels like a CLIMB / nose-up; the danger is pushing the nose down into the ground.',
   a:'It is the otoliths, not the semicircular canals.',
   show:s=>s.acc(0.35)},
  {q:'DECELERATION in level flight feels like a nose-DOWN / descent; the pilot may pull up toward a stall.',
   a:'Accelerating or decelerating = illusion of climbing or descending.',
   show:s=>s.acc(-0.3)},
  {q:'Otoliths sense LINEAR acceleration AND gravity (they cannot separate them); canals sense ANGULAR acceleration.',
   a:'Vestibular apparatus = 3 semicircular canals + utricle + saccule.',
   show:s=>s.acc(0.2)},
  {q:'Coordinated level turn: the resultant force stays along the spine; seat-of-the-pants feels upright, just pressed harder into the seat (more pressure along the vertical body axis).',
   a:'So the seat-of-the-pants sense is UNRELIABLE without outside view, trained or not; it cannot give the true vertical.',
   show:s=>s.turn(45)},
  {q:'Orientation comes from three systems: VISION (the dominant one, ~80 % of information), VESTIBULAR, and PROPRIOCEPTIVE (seat-of-the-pants). The middle ear and hearing play no part.',
   a:'In a conflict, believe the instruments; keep a good instrument cross-check.',
   show:s=>s.turn(30)},
  {q:'Motion (air) sickness = sensory CONFLICT between vision, vestibular and proprioceptive inputs. Signs: nausea, salivation, pallor, cold sweat, dizziness, hyperventilation, apathy. Help: look at a stable distant horizon, keep the head still, fresh air.',
   a:'Anxiety and fatigue make it more likely. More head movement makes it worse.',
   show:s=>s.sick()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ot-f" viewBox="0 0 360 200" role="img" aria-label="Otolith and felt attitude"></svg></div>
  <div class="kv" id="ot-k"></div><p class="say" id="ot-say"></p><div class="ctls" id="ot-c"></div>`;
  const f=root.querySelector('#ot-f'),k=root.querySelector('#ot-k'),say=root.querySelector('#ot-say'),c=root.querySelector('#ot-c');
  let msg='',vis='off';
  const plane=(x,y,a,col,t)=>`<g transform="translate(${x},${y}) rotate(${-a})"><path d="M-38 0 H34 L42 -3 M-38 0 L-46 -12 M-8 0 L-14 10 H4 z" style="fill:none;stroke:${col};stroke-width:4;stroke-linejoin:round"/></g><text x="${x}" y="${y+44}" text-anchor="middle" class="lbl2">${t}</text>`;
  function draw(){
   const m=sM.get(),a=sA.get(),bk=sB.get();
   let s='';
   // otolith organ
   let tilt,G;
   if(m==='lin'){tilt=Math.atan(a)*180/Math.PI;G=Math.hypot(1,a)}else{tilt=0;G=1/Math.cos(bk*Math.PI/180)}
   const sh=Math.max(-22,Math.min(22,Math.sin(tilt*Math.PI/180)*40));
   s+=`<rect x="20" y="30" width="120" height="70" rx="10" style="fill:var(--bg);stroke:var(--line)"/><rect x="30" y="74" width="100" height="16" rx="4" style="fill:var(--line)"/>`;
   s+=`<rect x="${42-sh}" y="${62}" width="76" height="14" rx="4" style="fill:var(--cold);opacity:.8"/>`;
   for(let i=0;i<9;i++)s+=`<line x1="${36+i*11}" y1="90" x2="${36+i*11-sh*0.7}" y2="74" style="stroke:var(--hot);stroke-width:2"/>`;
   s+=`<text x="80" y="24" text-anchor="middle" class="lbl2">otolith: crystals on hair cells</text><text x="80" y="58" text-anchor="middle" class="lbl2">${Math.abs(sh)>2?'crystals slide back':'at rest'}</text>`;
   // vectors
   const vx=230,vy=60,len=40;
   s+=`<line x1="${vx}" y1="${vy}" x2="${vx}" y2="${vy+len}" style="stroke:var(--mute);stroke-width:3"/><text x="${vx+4}" y="${vy+len+12}" class="lbl2">g</text>`;
   if(m==='lin'&&Math.abs(a)>0.01){s+=`<line x1="${vx}" y1="${vy}" x2="${vx-a*len*2}" y2="${vy}" style="stroke:var(--mute);stroke-width:3"/><text x="${vx-a*len*2}" y="${vy-6}" text-anchor="middle" class="lbl2">inertia</text>`}
   const rx=m==='lin'?-a*len*2:0;s+=`<line x1="${vx}" y1="${vy}" x2="${vx+rx}" y2="${vy+len}" style="stroke:var(--hot);stroke-width:4"/><text x="${vx+rx+6}" y="${vy+len-4}" class="lbl" style="fill:var(--hot)">felt \u201cdown\u201d</text>`;
   // real vs felt
   const realP=0,realB=m==='lin'?0:bk;
   s+=plane(95,150,m==='lin'?realP:0,'var(--ink)',m==='lin'?'real: level':'real: bank '+bk+'\u00b0');
   s+=plane(265,150,m==='lin'?tilt:0,'var(--hot)',m==='lin'?(tilt>2?'felt: nose UP':tilt<-2?'felt: nose DOWN':'felt: level'):'felt: wings level');
   if(m==='turn')s+=`<g transform="translate(95,150) rotate(${-bk})"><line x1="-50" y1="0" x2="50" y2="0" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:3 3"/></g>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Load felt</small><b>${G.toFixed(2)}<i>g</i></b></div><div><small>Felt pitch</small><b>${(m==='lin'?tilt:0).toFixed(0)}<i>\u00b0</i></b></div><div><small>Felt bank</small><b>0<i>\u00b0</i></b></div>`;
   say.innerHTML=msg||(m==='lin'?(a>0.02?'Accelerating: the otoliths feel exactly what a nose-up tilt would give.':a<-0.02?'Decelerating: it feels like nose-down.':'No acceleration: only gravity, true vertical sensed.'):'Coordinated turn: the felt \u201cdown\u201d stays along the spine. You feel heavier, not banked.')}
  const sM=U.seg(c,{label:'Situation',opts:[['lin','Speed change, level'],['turn','Coordinated turn']],val:'lin',on:()=>{msg='';draw()}});
  const sA=U.slider(c,{label:'Linear acceleration',min:-0.4,max:0.4,step:0.05,val:0,fmt:v=>(v>0?'+':'')+v.toFixed(2)+' g',on:()=>{msg='';sM.set('lin',false);draw()}});
  const sB=U.slider(c,{label:'Bank in the turn',min:0,max:60,step:5,val:0,fmt:v=>v+'\u00b0',on:()=>{msg='';sM.set('turn',false);draw()}});
  draw();
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++};
  const to=(sl,v,ms,done)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen){sl.set(Math.round(x*20)/20,false);draw()}},()=>{if(g===gen&&done)done()})};
  return{
   acc(v){clr();sM.set('lin',false);sB.set(0,false);sA.set(0,false);draw();to(sA,v,1500,()=>{msg=v>0?'Go-around / take-off acceleration: feels like ~'+Math.round(Math.atan(v)*57.3)+'\u00b0 nose-up. Pushing to \u201ccorrect\u201d it flies the aircraft into the ground.':'Deceleration: feels like nose-down; the instinct is to pull up.';draw()})},
   turn(b){clr();sM.set('turn',false);sA.set(0,false);sB.set(0,false);draw();to(sB,b,1500,()=>{msg='Bank '+b+'\u00b0, coordinated: you feel '+(1/Math.cos(b*Math.PI/180)).toFixed(2)+' g straight down your spine and nothing else.';draw()})},
   sick(){clr();sM.set('lin',false);sB.set(0,false);msg='Accel/decel cycles in turbulence: the inner ear says \u201cpitching\u201d, the eyes inside the cabin say \u201cstill\u201d: sensory conflict -> motion sickness.';
    const cyc=n=>{if(n<=0)return;to(sA,0.2,700,()=>to(sA,-0.2,700,()=>cyc(n-1)))};cyc(3)}
  };
 }
});
}
