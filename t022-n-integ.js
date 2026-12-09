/* 022-05-01 \u00b7 Inertial navigation principle: accelerometers measure linear acceleration; first integration over time
   (plus the initial speed) gives speed, second integration (plus the initial position) gives distance/position.
   Errors (gyro drift, accelerometer bias, initial misalignment, computation) make the position error grow with time:
   typically about 1-2 NM/h for a stand-alone unit; small just after alignment. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'n-integ',subj:'022',sub:'022-05-01',n:2,
 title:'From acceleration to position: integration and drift',
 short:'Integrate acceleration once (+ initial speed) = speed; again (+ initial position) = position; small sensor errors make the position error grow with time (~1\u20132 NM/h)',
 weight:'~15%',
 expl:'An inertial system only feels <b>accelerations</b>. Its computer turns them into speed and position by <b>integration</b> (adding up over time, a multiplication by time). <b>Acceleration \u00d7 time = change of speed</b>, so to know the actual speed you also need the <b>starting speed</b>. <b>Speed \u00d7 time = distance</b>, so to know where you are you need the <b>starting position</b> (entered during alignment). Nothing outside the aircraft is used: it is <b>self-contained</b>. But tiny sensor errors are integrated too, so the <b>position error grows</b> the longer you fly.',
 traps:[
  {q:'Speed = acceleration integrated ONCE + initial speed. Position = acceleration integrated TWICE + initial speed + initial position. Distance travelled = speed integrated once (+ initial position to get a position).',
   a:'Integration = multiplying by time (summing), not dividing. Latitude comes from double integration of the north\u2013south accelerations.',
   show:s=>s.chain()},
  {q:'A stand-alone inertial system is self-contained: no external signals or radio aids. Its position error is small just after alignment and GROWS with flight time (about 1\u20132 NM per hour).',
   a:'Error sources: gyro drift, accelerometer bias, initial misalignment, computation \u2014 not wind or pilot handling. Three IRSs on one aircraft will show slightly different positions.',
   show:s=>s.drift()},
  {q:'At the gate after the flight, a small groundspeed reading (e.g. 2 kt) on a stationary aircraft is just accumulated error. The drift rate = position error (IRS vs known ramp position) / hours of operation, in NM/h.',
   a:'<span class="no">Trap:</span> \u201cthe IRS has lost alignment\u201d or \u201cthe wind is moving the aircraft\u201d.',
   show:s=>s.gate()},
  {q:'Wind needs TAS from the ADC: the IRS knows groundspeed and true heading/track, the ADC gives TAS and heading, the difference is the wind. If the ADC fails, the wind readout is lost (groundspeed and drift stay).',
   a:'The IRS itself needs no external input to give attitude and position.',
   show:s=>s.wind()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="in-f" viewBox="0 0 360 210" role="img" aria-label="Integration chain"></svg></div>
  <div class="kv" id="in-k"></div><p class="say" id="in-say"></p><div class="ctls" id="in-c"></div>`;
  const f=root.querySelector('#in-f'),k=root.querySelector('#in-k'),say=root.querySelector('#in-say');
  let acc=0,bias=0,t=0,v=0,x=0,vi=0,xi=0,hrs=0,adc=true,run=true,park=false,msg='',hist=[];
  function draw(dt){
   if(run){const a=park?0:acc;t+=dt;v+=a*dt*20;xi+=0;vi+=(a+bias*0.15)*dt*20;x+=v*dt*0.05;xi=xi+vi*dt*0.05;hrs+=dt/8;
    if(park){v=0}
    hist.push([x,xi]);if(hist.length>160)hist.shift()}
   const err=Math.abs(xi-x)*1.4+ (bias?hrs*1.2:0)*0; // NM (indicative)
   const errNM=Math.abs(vi-v)>0||bias?Math.abs(xi-x):0;
   let s='';
   const box=(x0,t1,t2,col)=>`<rect x="${x0}" y="22" width="90" height="46" rx="8" style="fill:var(--bg);stroke:${col};stroke-width:2"/><text class="lbl" x="${x0+45}" y="42" text-anchor="middle">${t1}</text><text class="lbl2" x="${x0+45}" y="58" text-anchor="middle">${t2}</text>`;
   s+=box(4,'Acceleration','accelerometers','var(--hot)')+box(134,'Speed','\u222b once','var(--cold)')+box(264,'Position','\u222b twice','var(--good)');
   s+=`<path d="M94 45 H134 M224 45 H264" style="stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="96" y="84">+ initial speed</text><text class="lbl2" x="226" y="84">+ initial position</text>`;
   s+=`<text class="lbl" x="49" y="104" text-anchor="middle">${(acc).toFixed(1)}</text><text class="lbl" x="179" y="104" text-anchor="middle">${Math.round(vi)} kt</text><text class="lbl" x="309" y="104" text-anchor="middle">${xi.toFixed(1)} NM</text>`;
   // plot true vs computed position
   const gx=10,gy=118,gw=340,gh=84;s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="6" style="fill:var(--card)"/><text class="lbl2" x="${gx+6}" y="${gy+14}">position error vs time</text>`;
   const mx=Math.max(0.5,...hist.map(h=>Math.abs(h[1]-h[0])));
   s+=`<path d="${hist.map((h,i)=>(i?'L':'M')+(gx+i*gw/160).toFixed(1)+' '+(gy+gh-4-Math.abs(h[1]-h[0])/mx*(gh-22)).toFixed(1)).join(' ')}" style="fill:none;stroke:var(--bad);stroke-width:2.5"/>`;
   s+=`<text class="lbl2" x="${gx+gw-120}" y="${gy+14}">${adc?'':'ADC failed: no wind'}</text>`;
   f.innerHTML=s;
   const rate=hrs>0.05?errNM/hrs:0;
   k.innerHTML=`<div><small>Shown GS</small><b>${Math.round(Math.abs(vi))}<i>kt</i></b></div><div><small>Position error</small><b>${errNM.toFixed(1)}<i>NM</i></b></div><div><small>Wind</small><b>${adc?'shown':'lost'}</b></div>`;
   say.innerHTML=msg||(park?`Parked: the real speed is zero, but the computed groundspeed shows ${Math.round(Math.abs(vi-v))} kt of accumulated error.`:bias?`A tiny accelerometer bias is integrated twice: the position error keeps growing (${errNM.toFixed(1)} NM after ${hrs.toFixed(1)} h \u2248 ${rate.toFixed(1)} NM/h).`:'Perfect sensors: computed speed and position follow the real ones.')}
  const c=root.querySelector('#in-c');
  const sA=U.slider(c,{label:'Acceleration (along track)',min:-1,max:1,step:.1,val:0,fmt:v=>(v>0?'+':'')+v.toFixed(1),on:v=>{acc=v}});
  const sB=U.seg(c,{label:'Accelerometer bias',opts:[['0','None'],['1','Small']],val:'0',on:v=>{bias=+v}});
  const sD=U.seg(c,{label:'Air data computer (TAS)',opts:[['1','Working'],['0','Failed']],val:'1',on:v=>{adc=v==='1'}});
  const reset=()=>{t=0;v=0;x=0;vi=0;xi=0;hrs=0;hist=[];park=false};
  const b=document.createElement('button');b.className='btn';b.type='button';b.textContent='Re-start (new alignment)';b.onclick=reset;c.appendChild(b);
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sA.set(0);sB.set('0');sD.set('1');reset();v=0};
  return{
   chain(){base();sA.set(1);L(()=>sA.set(0),1500);L(()=>{msg='Acceleration integrated once = speed (it stays after the push); integrated again = distance, which keeps growing.'},1700)},
   drift(){base();v=10;vi=10;L(()=>sB.set('1'),300)},
   gate(){base();v=10;vi=10;sB.set('1');L(()=>{park=true;vi-=v;v=0},3000)},
   wind(){base();v=10;vi=10;L(()=>sD.set('0'),400)}
  };
 }
});
}
