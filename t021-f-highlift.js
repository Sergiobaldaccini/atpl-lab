/* 021-05 · High-lift devices: flap/slat drive (PDU, torque shafts, screw jacks), VFE, flap load relief, auto-slat,
   asymmetry protection (wingtip brakes), effect of a one-sided flap. Generic jet, indicative values. */
{
const U=ATPL.U;
const POS=[0,1,5,15,30],VFE={0:999,1:250,5:230,15:210,30:175};
ATPL.add({id:'f-highlift',subj:'021',sub:'021-05',n:4,
 title:'Flaps and slats: drive and protections',
 short:'Power drive unit, torque shafts and screw jacks, VFE, flap load relief, auto-slat at high AoA, asymmetry protection, Krueger flaps',
 weight:'~20%',
 expl:'On a jet the flaps are driven by a central <b>power drive unit (PDU)</b> (hydraulic motor, often with an electric backup) that turns <b>torque shafts</b> running along both wings to <b>screw (ball-screw) jacks</b> at each flap: one shaft drives both sides together. Position sensors at the shaft ends compare left and right. If they differ (<b>asymmetry</b>), the system stops the drive and applies <b>wingtip brakes</b>: both sides freeze, so the aircraft stays controllable. <b>Flap load relief</b> retracts the flaps to a smaller setting if the speed goes above the placard speed (VFE) and puts them back when you slow down. <b>Auto-slat</b> runs the slats to full extension at high angle of attack. <b>Krueger flaps</b> are leading-edge devices hinged out from the lower surface, usually inboard.',
 traps:[
  {q:'Flap load relief: above the limit speed of the selected position, it retracts the flaps to a smaller setting; when the speed drops, they re-extend.',
   a:'<span class="no">Trap:</span> “spoilers deploy”, “AoA is increased”, “flaps are blocked on asymmetry”. Select 30 and accelerate.',
   show:s=>s.relief()},
  {q:'VFE (max flap extended speed) is a structural limit: above it the air loads on the extended flaps and their tracks become too high.',
   a:'Not a roll-control or fuel-efficiency limit.',
   show:s=>s.relief()},
  {q:'Asymmetry protection: it monitors both sides; on asymmetry it removes drive power / locks both sides where they are, avoiding a large roll.',
   a:'It does not use the yaw damper and does not retract everything. Jam the right flap with the protection on, then off.',
   show:s=>s.asym(true)},
  {q:'Only one wing’s flaps extend: that wing gets more lift and more drag → the aircraft rolls towards the clean wing and yaws towards the flapped wing.',
   a:'With the right flap jammed up: roll right, yaw left.',
   show:s=>s.asym(false)},
  {q:'Auto-slat: with slats partly extended (take-off settings), when AoA approaches the stall the slats run to full extension automatically.',
   a:'<span class="no">Trap:</span> “retracts at high AoA”, “for icing”, “only on the ground”.',
   show:s=>s.aslat()},
  {q:'Krueger flap: a leading-edge device. Large-aircraft flaps are normally driven by screw jacks, powered hydraulically (often with electric alternate).',
   a:'Not trailing-edge, not pneumatic.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fh-f" viewBox="0 0 360 230" role="img" aria-label="Wing high-lift system"></svg></div>
  <div class="kv" id="fh-k"></div><p class="say" id="fh-say"></p><div class="ctls" id="fh-c"></div>`;
  const f=root.querySelector('#fh-f'),k=root.querySelector('#fh-k'),say=root.querySelector('#fh-say');
  let relTo=0,sel=5,ias=180,aoa=4,jam=false,prot=true,L=5,R=5,slat=1,relief=false,locked=false,bank=0,yaw=0,jamAt=null,ph=0;
  function step(dt){
   let tgt=sel;relief=false;
   if(!locked&&ias>VFE[sel]&&sel>=15){let i=POS.indexOf(sel);while(i>0&&ias>VFE[POS[i]])i--;tgt=POS[i];relief=true;relTo=tgt}
   const mv=(a,b)=>a+Math.sign(b-a)*Math.min(Math.abs(b-a),dt*6);
   if(!locked){L=mv(L,tgt);R=jam?R:mv(R,tgt)}
   if(prot&&Math.abs(L-R)>1.5){locked=true}
   const sT=sel===0?0:aoa>12&&sel<=15?2:sel>=15?2:1;slat+=(sT-slat)*.08;
   const d=(L-R);bank+=((d*1.5)-bank)*dt*1.5;yaw+=((-d*.6)-yaw)*dt*1.5;
   ph+=dt}
  function draw(){
   let s='';
   // top view wings
   const cx=180;
   s+=`<rect x="${cx-8}" y="20" width="16" height="90" rx="8" style="fill:var(--ink)"/>`;
   const wing=(sg)=>`<path d="M${cx} 50 L${cx+sg*165} 66 L${cx+sg*165} 76 L${cx} 82Z" style="fill:var(--card);stroke:var(--ink)"/>`;
   s+=wing(-1)+wing(1);
   const flap=(sg,v)=>`<rect x="${sg<0?cx-110:cx+30}" y="${80}" width="80" height="${4+v*.5}" style="fill:${Math.abs(L-R)>1.5?'var(--bad)':'var(--ip)'}"/>`;
   s+=flap(-1,L)+flap(1,R);
   // torque shaft + PDU
   s+=`<rect x="${cx-12}" y="96" width="24" height="14" rx="3" style="fill:var(--hot)"/><text class="lbl2" x="${cx}" y="124" text-anchor="middle">PDU</text><line x1="${cx-150}" y1="102" x2="${cx+150}" y2="102" style="stroke:var(--hot);stroke-width:2;stroke-dasharray:${locked?'0':'6 4'};stroke-dashoffset:${locked?0:-ph*20}"/>`;
   [-130,-70,60,120].forEach(x=>s+=`<rect x="${cx+x-4}" y="96" width="8" height="12" style="fill:var(--ink)"/>`);
   s+=`<text class="lbl2" x="10" y="122">torque shaft → screw jacks</text>`;
   if(locked)s+=`<text class="lbl" x="${cx-160}" y="140" style="fill:var(--bad)">■ brake</text><text class="lbl" x="${cx+160}" y="140" text-anchor="end" style="fill:var(--bad)">brake ■</text>`;
   if(jam)s+=`<text class="lbl2" x="${cx+70}" y="40" style="fill:var(--bad)">R flap drive jammed</text>`;
   // section view
   const sy=185;
   s+=`<path d="M70 ${sy} Q120 ${sy-22} 220 ${sy-6} L240 ${sy} Q140 ${sy+6} 70 ${sy}Z" style="fill:var(--card);stroke:var(--ink)"/>`;
   const sx=-slat*10,sa=slat*12;
   s+=`<g transform="translate(${sx} ${slat*4}) rotate(${sa} 70 ${sy})"><path d="M56 ${sy} Q60 ${sy-14} 76 ${sy-16} L72 ${sy-4}Z" style="fill:var(--pt)"/></g>`;
   s+=`<g transform="translate(${L*.8} ${L*.3}) rotate(${L*.9} 240 ${sy})"><path d="M228 ${sy-4} L290 ${sy+2} L232 ${sy+6}Z" style="fill:var(--ip)"/></g>`;
   s+=`<text class="lbl2" x="40" y="${sy+36}">slat ${slat>1.5?'FULL':slat>.5?'INTERMEDIATE':'RETRACTED'}</text><text class="lbl2" x="230" y="${sy+36}">flap ${L.toFixed(0)}</text>`;
   // attitude
   s+=`<g transform="translate(320 170) rotate(${bank})"><line x1="-26" y1="0" x2="26" y2="0" style="stroke:var(--ink);stroke-width:3"/><circle r="4" style="fill:var(--ink)"/></g><text class="lbl2" x="320" y="205" text-anchor="middle">bank</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Flaps L / R</small><b>${L.toFixed(0)}<i>/</i>${R.toFixed(0)}</b></div><div><small>VFE (sel)</small><b class="${ias>VFE[sel]?'dn':''}">${sel?VFE[sel]:'—'}<i>kt</i></b></div><div><small>Roll / yaw</small><b>${Math.abs(bank)<.5?'—':(bank>0?'R ':'L ')+Math.abs(bank).toFixed(0)+'°'}<i>${Math.abs(yaw)<.5?'':(yaw>0?' yaw R':' yaw L')}</i></b></div>`;
   let m;
   if(locked)m='<b>Asymmetry detected</b>: drive stopped and wingtip brakes on: both sides frozen. Small roll, aircraft controllable.';
   else if(jam&&Math.abs(L-R)>.5)m='<span class="no">No asymmetry protection:</span> left flap keeps going, right stays: more lift and drag on the left → <b>roll right, yaw left</b>.';
   else if(relief)m=`<b>Flap load relief</b>: ${ias} kt is above VFE for ${sel}: flaps retracted to ${relTo}. Slow down and they re-extend.`;
   else if(slat>1.5&&sel<15&&sel>0)m='<b>Auto-slat</b>: high angle of attack with take-off flaps: slats driven from intermediate to <b>full</b> extension to delay the stall.';
   else m='Flap lever drives the PDU; one torque shaft moves both wings’ screw jacks together.';
   say.innerHTML=m}
  const c=root.querySelector('#fh-c');
  const sS=U.seg(c,{label:'Flap lever',opts:POS.map(p=>[String(p),String(p)]),val:'5',on:v=>{sel=+v}});
  const sI=U.slider(c,{label:'Indicated airspeed',min:120,max:280,step:5,val:ias,fmt:v=>v+' kt',on:v=>{ias=v}});
  const sA=U.slider(c,{label:'Angle of attack',min:0,max:16,step:1,val:aoa,fmt:v=>v+'°',on:v=>{aoa=v}});
  const sJ=U.seg(c,{label:'Right flap drive',opts:[['0','Normal'],['1','Jammed']],val:'0',on:v=>{jam=v==='1'}});
  const sP=U.seg(c,{label:'Asymmetry protection',opts:[['1','On'],['0','Off']],val:'1',on:v=>{prot=v==='1'}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Reset system</button>';c.appendChild(bt);
  const reset=()=>{locked=false;L=R=sel;bank=0;yaw=0};
  bt.children[0].addEventListener('click',()=>{sJ.set('0');reset()});
  U.loop(dt=>{step(dt);draw()});
  const base=(p,v)=>{sJ.set('0');sP.set('1');sA.set(4);sS.set(String(p));sI.set(v);L=R=p;locked=false;bank=0;yaw=0};
  return{
   relief(){base(30,160);U.later(()=>sI.to(240,3000),800);U.later(()=>sI.to(160,3000),6000)},
   asym(p){base(0,160);sP.set(p?'1':'0');U.later(()=>{sJ.set('1');sS.set('30')},600)},
   aslat(){base(5,170);U.later(()=>sA.to(15,2500),600)}
  };
 }
});
}
