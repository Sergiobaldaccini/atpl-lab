/* 021-10 · Fixed pitch and constant speed propellers, feathering, synchrophaser. Indicative model. */
{
const U=ATPL.U;
const R=.95,FINE=12;
ATPL.add({id:'p-elica',subj:'021',sub:'021-10',n:7,
 title:'Propeller: fixed pitch and constant speed',
 short:'Blade angle, throttle and prop lever, TAS effect, efficiency, take-off settings, feathering, windmilling, synchrophaser',
 weight:'~16%',
 expl:'<b>Blade angle</b> is the angle between the blade chord and the plane of rotation. A <b>fixed pitch</b> propeller has one blade angle, chosen for <b>cruise</b>: it is inefficient at take-off and at high speed, and its RPM changes with throttle and airspeed. A <b>constant speed</b> propeller has a governor that changes the blade angle (with engine-oil pressure) to hold the RPM set with the <b>prop lever</b>; the <b>throttle</b> sets manifold pressure. More power or more airspeed → the governor <b>increases</b> the blade angle; RPM stays the same.',
 traps:[
  {q:'Blade angle = angle between chord line and plane of rotation.',
   a:'Angle of attack is between chord line and relative airflow. <span class="no">Trap:</span> swapping the two.',
   show:null},
  {q:'Constant speed: throttle forward (MAP ↑) → blade angle ↑, RPM unchanged; throttle back → blade angle ↓, RPM unchanged.',
   a:'<span class="no">Trap:</span> “pitch decreases and RPM decreases”. Increasing MAP does not reduce the blade angle.',
   show:s=>s.thr(18,28)},
  {q:'Constant speed: TAS ↑ → blade angle ↑ (RPM constant). Acceleration is followed by coarsening the pitch.',
   a:'<span class="no">Trap:</span> “blade angle decreases with TAS” or “independent of TAS”. For any prop at constant RPM, lower airspeed means higher blade angle of attack and more thrust.',
   show:s=>s.tas(60,170)},
  {q:'Reducing power in cruise: lower MAP and reduce RPM with the prop lever (blade angle increases).',
   a:'To avoid overboost / excessive cylinder pressure: when increasing power, RPM first then MAP; when reducing power, MAP first then RPM.',
   show:s=>s.cruise()},
  {q:'Take-off: low pitch (fine), prop lever fully forward (max RPM).',
   a:'Compared with a fixed pitch prop (designed for cruise), a constant speed prop gives more thrust and faster acceleration at take-off, and keeps near-maximum efficiency over a much wider speed range. Fixed pitch thrust falls as speed increases, eventually to zero.',
   show:s=>s.to()},
  {q:'Feathering: prop lever fully back → blades about 90°, edge-on to the airflow, minimum drag, no windmilling.',
   a:'From high pitch the blades go directly to feather. Unfeather: prop lever forward into the normal range, blades take a thrust-producing angle. Reverse is selected with the power lever and the blades go from low pitch directly to reverse.',
   show:s=>s.feather()},
  {q:'No feathering system: after an engine failure the blades go to FINE pitch (centrifugal twisting moment and/or spring), so the prop windmills.',
   a:'Centrifugal twisting moment moves blades towards fine. Pitch is changed by a piston and cylinder using engine oil pressure. The governor prevents overspeed by increasing the blade angle.',
   show:s=>s.fail()},
  {q:'Synchrophaser: matches RPM AND keeps a set phase angle between the blades of the propellers → less noise and vibration.',
   a:'A synchroniser only matches RPM. Neither equalises thrust. After start, prop operation is checked by moving the prop lever and watching the tachometer (and MAP).',
   show:s=>s.sync()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pe-f" viewBox="0 0 360 170" role="img" aria-label="Propeller blade section"></svg></div>
  <div class="kv" id="pe-k"></div><p class="say" id="pe-say"></p><div class="ctls" id="pe-c"></div>
  <div class="card"><h3>Propeller efficiency vs airspeed</h3><div class="spark" style="height:130px"><svg id="pe-e"></svg></div></div>
  <div class="card"><h3>Synchrophaser (twin)</h3><div class="fig"><svg id="pe-s" viewBox="0 0 360 120" aria-label="Two propellers"></svg></div><p class="say" id="pe-ss"></p><div class="ctls" id="pe-sc"></div></div>`;
  const f=root.querySelector('#pe-f'),k=root.querySelector('#pe-k'),say=root.querySelector('#pe-say');
  let TYPE='cs',map=24,rpmSet=2400,tas=120,eng='run';
  function st(){if(eng==='feather')return{beta:88,rpm:0,note:'feathered'};
   if(eng==='fail')return{beta:FINE,rpm:1500+tas*4,note:'windmilling at fine pitch'};
   if(TYPE==='fp'){const beta=22,rpm=Math.min(2750,1250+map*38+tas*3.2);return{beta,rpm,note:''}}
   const rpm=rpmSet,phi=Math.atan(tas*.5144/(.75*R*rpm*Math.PI/30))*180/Math.PI,P=map/29*rpm/2700,alpha=3+9*P,b=phi+alpha;
   if(b<FINE)return{beta:FINE,rpm:Math.round(rpmSet-(FINE-b)*60),note:'on the fine pitch stop'};return{beta:b,rpm,note:''}}
  function draw(){const s0=st(),cx=180,cy=95;let s=`<line x1="20" y1="${cy}" x2="340" y2="${cy}" style="stroke:var(--mute);stroke-dasharray:4 4"/><text class="lbl2" x="20" y="${cy+16}">plane of rotation</text><text class="lbl2" x="300" y="20">airflow ↓</text>`;
   s+=`<g transform="rotate(${-s0.beta} ${cx} ${cy})"><path d="M${cx-70} ${cy} Q${cx-20} ${cy-16} ${cx+70} ${cy} Q${cx-20} ${cy-4} ${cx-70} ${cy}Z" style="fill:var(--ink)"/></g>`;
   s+=`<path d="M${cx+60} ${cy} A60 60 0 0 0 ${cx+60*Math.cos(s0.beta*Math.PI/180)} ${cy-60*Math.sin(s0.beta*Math.PI/180)}" style="fill:none;stroke:var(--hot);stroke-width:2"/><text class="lbl" x="${cx+66}" y="${cy-8}" style="fill:var(--hot)">${Math.round(s0.beta)}°</text>`;
   f.innerHTML=s;
   const P=eng!=='run'?0:Math.round(map/29*s0.rpm/2700*100);
   k.innerHTML=`<div><small>Blade angle</small><b>${Math.round(s0.beta)}<i>°</i></b></div><div><small>RPM</small><b>${Math.round(s0.rpm/10)*10}</b></div><div><small>Power</small><b>${P}<i>%</i></b></div>`;
   say.innerHTML=eng==='feather'?'<b>Feathered:</b> blades edge-on to the airflow, propeller stopped, minimum drag.':eng==='fail'?'<span class="no">Engine failed, no feathering:</span> centrifugal twisting moment drives the blades to <b>fine pitch</b>; the prop windmills and makes a lot of drag.':TYPE==='fp'?'Fixed pitch: blade angle never changes; RPM follows throttle <b>and</b> airspeed. Power is read on the tachometer.':`Constant speed: governor holds ${rpmSet} RPM by changing the blade angle${s0.note?' — <b>'+s0.note+'</b>':''}. Throttle sets MAP.`;
   eff()}
  const ef=root.querySelector('#pe-e');
  function eff(){const W=ef.clientWidth,H=ef.clientHeight;if(!W)return;const sx=v=>30+(W-40)*v/220,sy=e=>H-14-(H-26)*e;let a='',b='';
   for(let v=0;v<=220;v+=4){const fp=Math.max(0,.82*Math.exp(-(((v-125)/55)**2))),cs=Math.max(0,.84*(1-Math.exp(-v/35))*(v>190?1-(v-190)/120:1));a+=`${v?'L':'M'}${sx(v)} ${sy(fp)}`;b+=`${v?'L':'M'}${sx(v)} ${sy(cs)}`}
   ef.innerHTML=`<path d="${a}" style="fill:none;stroke:var(--hot);stroke-width:2.4"/><path d="${b}" style="fill:none;stroke:var(--good);stroke-width:2.4"/><text class="lbl2" x="${sx(125)}" y="${sy(.82)-6}" text-anchor="middle" style="fill:var(--hot)">fixed pitch (designed for cruise)</text><text class="lbl2" x="${sx(40)}" y="${sy(.66)}" style="fill:var(--good)">constant speed</text><line x1="${sx(tas)}" y1="6" x2="${sx(tas)}" y2="${H-14}" style="stroke:var(--ink);stroke-dasharray:4 3"/><text class="lbl2" x="${W-10}" y="${H-2}" text-anchor="end">TAS (kt) →</text>`}
  const c=root.querySelector('#pe-c');
  const sTy=U.seg(c,{label:'Propeller',opts:[['cs','Constant speed'],['fp','Fixed pitch']],val:TYPE,on:v=>{TYPE=v;draw()}});
  const sM=U.slider(c,{label:'Throttle (manifold pressure)',min:12,max:29,step:.5,val:map,fmt:v=>U.fmtN(v,1)+' inHg',on:v=>{map=v;draw()}});
  const sR=U.slider(c,{label:'Prop lever: RPM (forward = high RPM, fine)',min:2000,max:2700,step:50,val:rpmSet,fmt:v=>v+' RPM',on:v=>{rpmSet=v;if(eng==='feather')eng='run',sE.set('run',false);draw()}});
  const sV=U.slider(c,{label:'True airspeed',min:0,max:220,step:5,val:tas,fmt:v=>v+' kt',on:v=>{tas=v;draw()}});
  const sE=U.seg(c,{label:'Engine',opts:[['run','Running'],['fail','Failed (no feathering)'],['feather','Feathered']],val:eng,on:v=>{eng=v;draw()}});
  U.observe(ef,draw);
  /* synchrophaser */
  const ss=root.querySelector('#pe-s'),sst=root.querySelector('#pe-ss');let SY='none',a1=0,a2=0;
  U.loop(dt=>{const r1=2400,r2=SY==='none'?2430:2400;a1=(a1+dt*r1/60*360*.05)%360;if(SY==='phase'){a2+= (((a1+40)-a2+540)%360-180)*Math.min(1,dt*2)}else a2=(a2+dt*r2/60*360*.05)%360;
   const prop=(cx,a)=>`<g transform="rotate(${a} ${cx} 60)"><line x1="${cx}" y1="18" x2="${cx}" y2="102" style="stroke:var(--ink);stroke-width:6;stroke-linecap:round"/></g><circle cx="${cx}" cy="60" r="7" style="fill:var(--hot)"/>`;
   const diff=((a2-a1)%180+180)%180;ss.innerHTML=prop(90,a1)+prop(270,a2)+`<text class="lbl2" x="180" y="114" text-anchor="middle">phase difference ${Math.round(diff)}°</text>`});
  const sSy=U.seg(root.querySelector('#pe-sc'),{opts:[['none','Off'],['sync','Synchroniser'],['phase','Synchrophaser']],val:SY,on:v=>{SY=v;sst.innerHTML=v==='none'?'RPM slightly different: the phase keeps drifting, giving a beating noise and vibration.':v==='sync'?'Synchroniser: same RPM, but the phase angle between the blades is whatever it happens to be.':'Synchrophaser: same RPM <b>and</b> a chosen phase angle between the blades → lowest noise and vibration.'}});
  sSy.set('none');
  return{
   thr(a,b){sTy.set('cs');sE.set('run');sR.set(2400);sV.set(120);sM.set(a);U.later(()=>sM.to(b,2000),400)},
   tas(a,b){sTy.set('cs');sE.set('run');sR.set(2400);sM.set(24);sV.set(a);U.later(()=>sV.to(b,2500),400)},
   cruise(){sTy.set('cs');sE.set('run');sV.set(150);sM.set(27);sR.set(2600);U.later(()=>sM.to(22,1500),600);U.later(()=>sR.to(2200,1500),2300)},
   to(){sE.set('run');sTy.set('cs');sM.set(29);sR.set(2700);sV.set(0);U.later(()=>sV.to(90,2500),500)},
   feather(){sTy.set('cs');sE.set('run');U.later(()=>sE.set('feather'),900)},
   fail(){sTy.set('cs');sE.set('run');U.later(()=>sE.set('fail'),900)},
   sync(){sSy.set('none');U.later(()=>sSy.set('sync'),2000);U.later(()=>sSy.set('phase'),4500);U.later(()=>ss.scrollIntoView({behavior:'smooth',block:'center'}),300)}
  };
 }
});
}
