/* 022-04-04 \u00b7 Directional gyro (DGI): free gyro, 2 degrees of freedom, horizontal spin axis, no north-seeking;
   set to the magnetic compass in straight, level, unaccelerated flight (about every 15 min).
   Errors: Earth-rate apparent wander 15 x sin(lat) deg/h (NH: spin axis drifts right/clockwise, reading decreases;
   SH opposite), transport wander = E-W groundspeed x tan(lat)/60 deg/h (zero on N-S tracks and at the equator),
   real wander (friction, imbalance), gimballing errors in banked/pitched attitudes. Latitude nut = fixed correction
   of Earth rate for one latitude. Indicative values. */
{
const U=ATPL.U;const D=Math.PI/180;
const n3=v=>String(Math.round(((v%360)+360)%360)).padStart(3,'0');
ATPL.add({id:'g-dg',subj:'022',sub:'022-04-04',n:4,
 title:'Directional gyro: drift and realignment',
 short:'Horizontal-axis free gyro with no magnetic sensing; Earth rate 15\u00b0 sin lat per hour, transport wander only on E\u2013W tracks, real wander; reset to the compass every ~15 min',
 weight:'~10%',
 expl:'The <b>directional gyro (DG)</b> is a free gyro with a <b>horizontal spin axis</b> and <b>two degrees of freedom</b>. It has <b>no magnet</b>: it just holds the heading you set, so you set it to the <b>magnetic compass</b> in steady, straight and level flight. It is steady in turns and accelerations, unlike the compass, but it slowly drifts. Three causes: the <b>Earth turning</b> under it (15\u00b0 \u00d7 sin latitude per hour), the <b>aircraft moving</b> east or west over the curved Earth (transport wander), and <b>mechanical defects</b> (real wander). So it is only accurate for a <b>short time</b> and must be re-set about every 15 minutes.',
 traps:[
  {q:'The DG shows whatever heading the pilot sets. It is set (manually) to the magnetic compass, only in straight, level, unaccelerated flight, and stays accurate for a short time.',
   a:'If DG and compass disagree in steady flight, re-align the DG with the compass. <span class="no">Trap:</span> \u201cthe DG has failed\u201d or \u201cit corrects itself automatically\u201d.',
   show:s=>s.reset()},
  {q:'Earth-rate (apparent) wander = 15\u00b0 \u00d7 sin(latitude) per hour: 15\u00b0/h at the poles, 10.6\u00b0/h at 45\u00b0, 7.5\u00b0/h at 30\u00b0, 0 at the equator. It depends ONLY on latitude. Northern Hemisphere: drift to the right (reading decreases); Southern: to the left.',
   a:'<span class="no">Trap:</span> \u201c15\u00b0/h everywhere\u201d or \u201cdepends on longitude\u201d.',
   show:s=>s.earth()},
  {q:'Transport wander depends on groundspeed, track and latitude: it comes from the east\u2013west part of the movement. It is zero on a north\u2013south (meridional) track and at the equator, and largest flying east or west at high latitude.',
   a:'Flying due north between 5\u00b0S and 5\u00b0N: Earth rate averages zero and transport wander is zero \u2192 practically no drift.',
   show:s=>s.transport()},
  {q:'Main DG errors: Earth rotation, transport wander (movement over the Earth), real wander (bearing friction, imbalance) and gimballing errors in bank or pitch. Accelerations and the Earth\u2019s magnetic field do NOT cause DG errors.',
   a:'A latitude nut (small fixed torque) can cancel the Earth-rate drift for one chosen latitude; elsewhere a residual remains.',
   show:s=>s.nut()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="dg-f" viewBox="0 0 360 210" role="img" aria-label="Directional gyro"></svg></div>
  <div class="kv" id="dg-k"></div><p class="say" id="dg-say"></p><div class="ctls" id="dg-c"></div>`;
  const f=root.querySelector('#dg-f'),k=root.querySelector('#dg-k'),say=root.querySelector('#dg-say');
  let lat=50,gs=300,trk=90,nut=false,real=false,err=0,hrs=0,run=true,msg='';
  const rates=()=>{const e=-15*Math.sin(lat*D),t=-(gs*Math.sin(trk*D)/60)*Math.tan(Math.min(85,Math.abs(lat))*D)*Math.sign(lat),n=nut?15*Math.sin(50*D):0,r=real?2:0;return{e,t,n,r,tot:e+t+n+r}};
  function draw(dt){
   const R=rates();
   if(run){const dh=dt/6;hrs+=dh;err+=R.tot*dh} // 6 s = 1 h
   const shown=trk+err;
   let s='';const cx=100,cy=105,Rr=80;
   s+=`<circle cx="${cx}" cy="${cy}" r="${Rr+6}" style="fill:#0a0e13;stroke:var(--line);stroke-width:2"/>`;
   s+=`<g transform="rotate(${(-shown).toFixed(2)} ${cx} ${cy})">`;
   for(let a=0;a<360;a+=10){const aa=(a-90)*D,r2=Rr-(a%30?7:13);s+=`<path d="M${(cx+Rr*Math.cos(aa)).toFixed(1)} ${(cy+Rr*Math.sin(aa)).toFixed(1)} L${(cx+r2*Math.cos(aa)).toFixed(1)} ${(cy+r2*Math.sin(aa)).toFixed(1)}" style="stroke:#e9eef3;stroke-width:1.6"/>`;
    if(!(a%30)){const t=a===0?'N':a===90?'E':a===180?'S':a===270?'W':String(a/10);s+=`<text x="${cx}" y="${cy-Rr+28}" transform="rotate(${a} ${cx} ${cy})" text-anchor="middle" style="font:600 12px Barlow;fill:#e9eef3">${t}</text>`}}
   s+=`</g><path d="M${cx} ${cy-Rr-4} v14" style="stroke:#ffb020;stroke-width:3"/><path d="M${cx} ${cy-26} l-12 34 h24z" style="fill:#ffb020;opacity:.9"/><path d="M${cx-24} ${cy} h48" style="stroke:#ffb020;stroke-width:4"/>`;
   // compass + bars
   const bx=210;
   s+=`<text class="lbl2" x="${bx}" y="18">magnetic compass</text><text class="lbl" x="${bx}" y="38" style="font-size:20px">${n3(trk)}</text><text class="lbl2" x="${bx}" y="62">DG shows</text><text class="lbl" x="${bx}" y="82" style="font-size:20px;fill:${Math.abs(err)>3?'var(--bad)':'var(--good)'}">${n3(shown)}</text>`;
   const rowd=[['Earth rate',R.e],['Transport',R.t],['Latitude nut',R.n],['Real wander',R.r]];
   rowd.forEach(([n,v],i)=>{const y=104+i*22,w=Math.max(-60,Math.min(60,v*3));s+=`<text class="lbl2" x="${bx}" y="${y+10}">${n}</text><path d="M${bx+110} ${y-2} v16" style="stroke:var(--line)"/><rect x="${(bx+110+Math.min(0,w)).toFixed(1)}" y="${y}" width="${Math.abs(w).toFixed(1)}" height="12" rx="3" style="fill:${v<0?'var(--cold)':'var(--hot)'}"/>`});
   s+=`<text class="lbl2" x="${bx}" y="200">\u00b0/h; blue = reading falls</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Total drift</small><b>${R.tot>=0?'+':''}${R.tot.toFixed(1)}<i>\u00b0/h</i></b></div><div><small>Error now</small><b>${err>=0?'+':''}${err.toFixed(1)}<i>\u00b0</i></b></div><div><small>Time since set</small><b>${Math.floor(hrs)}<i>h</i> ${String(Math.floor(hrs%1*60)).padStart(2,'0')}<i>m</i></b></div>`;
   say.innerHTML=msg||`At ${Math.abs(lat)}\u00b0${lat<0?'S':lat>0?'N':''}, Earth rate ${Math.abs(R.e).toFixed(1)}\u00b0/h${Math.abs(R.t)>.05?`, transport ${Math.abs(R.t).toFixed(1)}\u00b0/h (E\u2013W movement)`:', no transport wander on this track'}. ${Math.abs(err)>3?'The DG is now '+Math.abs(err).toFixed(0)+'\u00b0 off: re-set it to the compass.':'DG and compass agree.'}`}
  const c=root.querySelector('#dg-c');
  const sL=U.slider(c,{label:'Latitude',min:-80,max:80,val:lat,fmt:v=>Math.abs(v)+'\u00b0'+(v<0?'S':v>0?'N':''),on:v=>{lat=v}});
  const sT=U.seg(c,{label:'Track (= heading, no wind)',opts:[['0','N'],['90','E'],['180','S'],['270','W']],val:'90',on:v=>{trk=+v}});
  const sG=U.slider(c,{label:'Groundspeed',min:0,max:500,step:10,val:gs,fmt:v=>v+' kt',on:v=>{gs=v}});
  const sN=U.seg(c,{label:'Latitude nut (set for 50\u00b0N)',opts:[['0','None'],['1','Fitted']],val:'0',on:v=>{nut=v==='1'}});
  const sR=U.seg(c,{label:'Bearing friction / imbalance',opts:[['0','None'],['1','Present']],val:'0',on:v=>{real=v==='1'}});
  const b=document.createElement('button');b.className='btn';b.type='button';b.textContent='Re-set DG to the compass';b.onclick=()=>{err=0;hrs=0};c.appendChild(b);
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sL.set(50);sT.set('90');sG.set(300);sN.set('0');sR.set('0');err=0;hrs=0};
  return{
   reset(){base();L(()=>{msg='Re-set: DG and compass agree again (do it in steady, straight and level flight).';err=0;hrs=0},6000);L(()=>{msg=''},9000)},
   earth(){base();sG.set(0);sL.set(90);L(()=>sL.to(45,1200),2000);L(()=>sL.to(30,800),4200);L(()=>sL.to(0,800),6000);L(()=>sL.to(-30,800),7800)},
   transport(){base();sT.set('0');L(()=>{msg='Flying north: no transport wander, only Earth rate.'},300);L(()=>{msg='Now east at 300 kt: transport wander adds to the drift.';sT.set('90');err=0;hrs=0},3500);L(()=>{msg='Near the equator flying north: almost no drift at all.';sT.set('0');sL.set(3);err=0;hrs=0},7000)},
   nut(){base();sG.set(0);L(()=>{sN.set('1');err=0;hrs=0;msg='Latitude nut set for 50\u00b0N: Earth rate cancelled here.'},300);L(()=>{msg='';sL.to(20,1500)},3500);L(()=>{sR.set('1')},6000)}
  };
 }
});
}
