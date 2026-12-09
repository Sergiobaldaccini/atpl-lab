/* 022-03-04 \u00b7 Flux valve (flux detector): three-spoke soft-iron core, one excitation (primary) coil fed with AC
   (e.g. 400 Hz) saturating the core twice per cycle; three pick-off (secondary) coils, one per spoke at 120 deg,
   give second-harmonic outputs proportional to the H component along each spoke; pendulous so it senses only H;
   mounted in the wingtip/fin; output feeds the remote-indicating (gyromagnetic) compass error detector which slaves
   the DG; free mode = decoupled from the flux valve. Indicative values. */
{
const U=ATPL.U;
const n3=v=>String(Math.round(((v%360)+360)%360)).padStart(3,'0');
ATPL.add({id:'c-flux',subj:'022',sub:'022-03-04',n:4,
 title:'Flux valve and the slaved (remote) compass',
 short:'Three-spoke soft-iron core, AC excitation coil, three pick-off coils sense the horizontal component H; fitted in the wingtip; feeds the error detector that slaves the gyro; free mode = gyro only',
 weight:'~10%',
 expl:'The <b>flux valve (flux detector)</b> is a fixed magnetic sensor with no moving needle. A <b>three-spoke soft-iron core</b> carries one <b>excitation coil</b> fed with AC, which saturates the core twice per cycle, and three <b>pick-off coils</b>, one on each spoke. The Earth\u2019s <b>horizontal component H</b> shifts the saturation, so each pick-off coil gives a signal proportional to H along its spoke. The three signals together give the magnetic heading. The unit hangs <b>pendulously</b> so it senses only H, and sits in the <b>wingtip or fin</b>, away from aircraft magnetism. Its output goes to the <b>error detector</b> of the remote-indicating compass, which slowly corrects (slaves) the directional gyro.',
 traps:[
  {q:'The flux valve electronically senses the HORIZONTAL component H of the Earth\u2019s field (direction and strength). The sensing parts are the three pick-off (secondary) coils; the single excitation (primary) coil only drives the core.',
   a:'<span class="no">Trap:</span> \u201csenses the vertical component\u201d, \u201caligns itself with H\u201d (it does not move), \u201cthe excitation coil is the sensor\u201d.',
   show:s=>s.spin()},
  {q:'Its signal goes to the remote-indicating (gyromagnetic) compass: flux valve \u2192 error detector \u2192 amplifier \u2192 precession of the gyro. The flux valve is more accurate than the DRC (no turning/acceleration swinging of a magnet, mounted far from aircraft fields).',
   a:'The flux valve feeds the error detector, not the heading indicator directly. Data shown on the ND/RMI as magnetic heading.',
   show:s=>s.slave()},
  {q:'FREE (DG) mode: the gyro is decoupled from the flux valve \u2014 used near the magnetic poles or when the flux valve fails. The gyro then drifts and must be reset manually. SLAVED mode: the flux valve slowly corrects the gyro drift.',
   a:'Mounting in the wingtip minimises the influence of the aircraft\u2019s own magnetic fields (deviation).',
   show:s=>s.free()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fx-f" viewBox="0 0 360 210" role="img" aria-label="Flux valve"></svg></div>
  <div class="kv" id="fx-k"></div><p class="say" id="fx-say"></p><div class="ctls" id="fx-c"></div>`;
  const f=root.querySelector('#fx-f'),k=root.querySelector('#fx-k'),say=root.querySelector('#fx-say');
  let hdg=40,lat=40,mode='slaved',gyro=40,ph=0,drift=0;
  function draw(dt){ph+=dt;
   const H=Math.cos(Math.atan(2*Math.tan(lat*Math.PI/180)))*Math.sqrt(1+3*Math.sin(lat*Math.PI/180)**2);
   const v=[0,120,240].map(a=>H*Math.cos((a+hdg)*Math.PI/180)); // field along each spoke (aircraft-fixed spokes)
   const fluxH=(Math.atan2(-(v[1]-v[2])/Math.sqrt(3),v[0])*180/Math.PI+360)%360; // recovered heading
   gyro=(gyro+drift*dt+360)%360;
   if(mode==='slaved'&&H>.08){let e=((fluxH-gyro+540)%360)-180;gyro=(gyro+e*Math.min(1,dt*1.5)+360)%360}
   let s='';const cx=100,cy=105,R=70;
   s+=`<circle cx="${cx}" cy="${cy}" r="${R+14}" style="fill:var(--bg);stroke:var(--line)"/><text class="lbl2" x="${cx-80}" y="16">flux valve (top view, aircraft nose up)</text>`;
   // Earth's H arrow (rotates with -hdg)
   const ar=(-hdg)*Math.PI/180,len=20+H*45;
   s+=`<path d="M${cx-len*Math.sin(ar)} ${cy+len*Math.cos(ar)} L${cx+len*Math.sin(ar)} ${cy-len*Math.cos(ar)}" style="stroke:var(--good);stroke-width:${2+H*3};opacity:.55"/><text class="lbl" x="${(cx+(len+10)*Math.sin(ar)).toFixed(1)}" y="${(cy-(len+10)*Math.cos(ar)+4).toFixed(1)}" text-anchor="middle" style="fill:var(--good)">H</text>`;
   ['A','B','C'].forEach((n,i)=>{const a=i*120*Math.PI/180,x=cx+R*Math.sin(a),y=cy-R*Math.cos(a),val=v[i];
    s+=`<path d="M${cx} ${cy} L${x.toFixed(1)} ${y.toFixed(1)}" style="stroke:var(--mute);stroke-width:10;stroke-linecap:round"/>`;
    const mx=cx+R*.62*Math.sin(a),my=cy-R*.62*Math.cos(a);
    s+=`<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="11" style="fill:${val>0?'var(--hot)':'var(--cold)'};opacity:${(.25+Math.abs(val)*.7).toFixed(2)};stroke:var(--ink)"/><text class="lbl" x="${(cx+(R+10)*Math.sin(a)).toFixed(1)}" y="${(cy-(R+10)*Math.cos(a)+4).toFixed(1)}" text-anchor="middle">${n}</text>`});
   const pulse=.5+.5*Math.sin(ph*12);s+=`<circle cx="${cx}" cy="${cy}" r="14" style="fill:var(--ip);opacity:${(.4+pulse*.5).toFixed(2)}"/><text class="lbl2" x="${cx-90}" y="204" style="fill:var(--ip)">centre: excitation coil (AC)</text>`;
   // pick-off bars
   const bx=215;['A','B','C'].forEach((n,i)=>{const y=40+i*34,w=v[i]*55;s+=`<text class="lbl" x="${bx}" y="${y+12}">${n}</text><path d="M${bx+70} ${y} V${y+18}" style="stroke:var(--line)"/><rect x="${Math.min(bx+70,bx+70+w).toFixed(1)}" y="${y+2}" width="${Math.abs(w).toFixed(1)}" height="14" rx="3" style="fill:${w>0?'var(--hot)':'var(--cold)'}"/>`});
   s+=`<text class="lbl2" x="${bx}" y="26">pick-off coil outputs</text><text class="lbl" x="${bx}" y="160">flux heading ${H>.08?n3(fluxH):'---'}</text><text class="lbl" x="${bx}" y="182" style="fill:${mode==='free'?'var(--hot)':'var(--good)'}">gyro (HDG) ${n3(gyro)} ${mode==='free'?'FREE':'SLAVED'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Real mag. hdg</small><b>${n3(hdg)}<i>\u00b0</i></b></div><div><small>Displayed</small><b>${n3(gyro)}<i>\u00b0</i></b></div><div><small>H strength</small><b>${Math.round(H/1*100)}<i>%</i></b></div>`;
   const e=((gyro-hdg+540)%360)-180;
   say.innerHTML=H<.08?`Near the magnetic pole H is almost zero: no usable flux signal \u2014 use <b>FREE</b> (gyro) mode.`:
    mode==='free'?`FREE mode: the gyro is decoupled from the flux valve; with drift it is now ${Math.abs(Math.round(e))}\u00b0 off \u2014 reset it manually.`:
    `The three pick-off voltages are H along each spoke; together they give ${n3(fluxH)}\u00b0. The error detector slaves the gyro to it.`}
  const c=root.querySelector('#fx-c');
  const sH=U.slider(c,{label:'Aircraft magnetic heading',min:0,max:359,val:hdg,fmt:v=>n3(v)+'\u00b0',on:v=>{hdg=v}});
  const sL=U.slider(c,{label:'Magnetic latitude',min:0,max:89,val:lat,fmt:v=>v+'\u00b0',on:v=>{lat=v}});
  const sM=U.seg(c,{label:'Compass mode',opts:[['slaved','Slaved'],['free','Free (DG)']],val:'slaved',on:v=>{mode=v}});
  const sD=U.seg(c,{label:'Gyro drift',opts:[['0','None'],['4','Drifting']],val:'0',on:v=>{drift=+v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();sM.set('slaved');sD.set('0');sL.set(40);sH.set(40)};
  return{
   spin(){base();L(()=>sH.to(320,3500),400)},
   slave(){base();sD.set('4');L(()=>sH.to(130,2000),500)},
   free(){base();L(()=>{sM.set('free');sD.set('4')},500);L(()=>sM.set('slaved'),5000);L(()=>sL.to(89,1500),6500)}
  };
 }
});
}
