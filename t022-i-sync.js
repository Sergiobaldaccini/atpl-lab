/* 022-01-08 \u00b7 Synchroscope: compares the frequencies of the master and slave tacho-generators; one dial, rotating
   disc speed = speed difference, direction = slave fast/slow, stationary = synchronised. Purpose: reduce beat noise
   and vibration. Indicative numbers. */
{
const U=ATPL.U;
ATPL.add({id:'i-sync',subj:'022',sub:'022-01-08',n:6,
 title:'Synchroscope',
 short:'One dial comparing the FREQUENCIES of the master and slave tacho-generators; disc stops when the slave matches the master; purpose: less noise and vibration',
 weight:'~7%',
 expl:'Two propellers turning at slightly different speeds make a throbbing <b>beat</b> (wah-wah-wah) that tires passengers and shakes the structure. The <b>synchroscope</b> helps the pilot set both engines to the <b>same RPM</b>. Each engine drives a tacho-generator; the instrument compares their <b>frequencies</b>: the <b>master</b> engine feeds one winding, the engine to be synchronised (<b>slave</b>) the other. The difference turns a small disc or pointer: the faster it turns, the bigger the difference; its direction shows whether the slave is <b>fast or slow</b>. When the disc <b>stops</b>, the slave is synchronised with the master.',
 traps:[
  {q:'A synchroscope shows the difference in SPEED (RPM) between engines, so they can be set to the same speed: this reduces noise and vibration.',
   a:'<span class="no">Trap:</span> \u201csame power / torque / EGT\u201d, \u201csymmetrical thrust and fuel consumption\u201d, \u201creduces induced drag\u201d.',
   show:s=>s.beat()},
  {q:'Principle: it measures the difference in output frequencies of the two engine-driven generators (master feeds one winding, slave the other). There is ONE dial.',
   a:'<span class="no">Trap:</span> \u201csubtracts the RPM values mathematically\u201d, \u201ccompares vibrations with piezo sensors\u201d, \u201cvoltmeter\u201d.',
   show:s=>s.dir()},
  {q:'A stationary disc/needle means the slave engine is synchronised with the master engine. Rotation one way = slave fast, the other way = slave slow.',
   a:'It is the slave that is adjusted to the master, never the other way round.',
   show:s=>s.sync()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="sy-f" viewBox="0 0 360 200" role="img" aria-label="Synchroscope"></svg></div>
  <div class="kv" id="sy-k"></div><p class="say" id="sy-say"></p><div class="ctls" id="sy-c"></div>`;
  const f=root.querySelector('#sy-f'),k=root.querySelector('#sy-k'),say=root.querySelector('#sy-say');
  let m=2200,sl=2240,ang=0,ph=0;
  function draw(dt){const d=sl-m;ang+=dt*d*6;ph+=dt;let s='';
   s+=`<circle cx="90" cy="95" r="70" style="fill:var(--panel)"/><text x="90" y="40" text-anchor="middle" style="font:600 11px Barlow;fill:#b4bec8">SYNCHROSCOPE</text><text x="30" y="160" style="font:600 11px Barlow;fill:#ff6a5f">SLOW</text><text x="150" y="160" text-anchor="end" style="font:600 11px Barlow;fill:#43d27a">FAST</text>`;
   for(let i=0;i<4;i++){const a=(ang+i*90)*Math.PI/180;s+=`<path d="M90 95 L${90+42*Math.cos(a)} ${95+42*Math.sin(a)}" style="stroke:#fff;stroke-width:6;stroke-linecap:round"/>`}
   s+=`<circle cx="90" cy="95" r="8" style="fill:#fff"/>`;
   if(Math.abs(d)>0)s+=`<text x="90" y="186" text-anchor="middle" class="lbl2">${d>0?'clockwise: slave FAST':'anticlockwise: slave SLOW'}</text>`;else s+=`<text x="90" y="186" text-anchor="middle" class="lbl2" style="fill:var(--good)">stationary: synchronised</text>`;
   // beat envelope
   const bf=Math.abs(d)/60;let z='';for(let x=0;x<=150;x++){const t=x/150*3+ph*.2;const env=Math.abs(Math.cos(Math.PI*bf*t));const y=95+30*env*Math.sin(t*60);z+=(x?'L':'M')+(195+x)+' '+y.toFixed(1)}
   s+=`<path d="${z}" style="fill:none;stroke:var(--hot);stroke-width:1.3"/><text class="lbl2" x="270" y="50" text-anchor="middle">combined propeller noise</text><text class="lbl2" x="270" y="150" text-anchor="middle">${Math.abs(d)<1?'steady: no beat':'beat: '+bf.toFixed(2)+' throbs/s'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Master</small><b>${Math.round(m)}<i>rpm</i></b></div><div><small>Slave</small><b>${Math.round(sl)}<i>rpm</i></b></div><div><small>Difference</small><b class="${Math.abs(d)>=1?'dn':'up'}">${d>0?'+':''}${Math.round(d)}<i>rpm</i></b></div>`;
   say.innerHTML=Math.abs(d)<1?'Same speed: the disc <b>stops</b>, the beat disappears: less noise and vibration. Power, torque or fuel flow may still differ.':`The disc spins at a speed proportional to the <b>frequency difference</b> between the two generators. Adjust the <b>slave</b> RPM until it stops.`}
  const c=root.querySelector('#sy-c');
  const sM=U.slider(c,{label:'Master engine (left)',min:2000,max:2400,step:5,val:m,fmt:v=>v+' rpm',on:v=>{m=v}});
  const sS=U.slider(c,{label:'Slave engine (right)',min:2000,max:2400,step:5,val:sl,fmt:v=>v+' rpm',on:v=>{sl=v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   beat(){clr();sM.set(2200);sS.set(2260);L(()=>sS.to(2200,2500),2000)},
   dir(){clr();sM.set(2200);sS.set(2240);L(()=>sS.set(2160),3000)},
   sync(){clr();sM.set(2200);sS.set(2150);L(()=>sS.to(2200,2500),800)}
  };
 }
});
}
