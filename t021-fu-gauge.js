/* 021-08 \u00b7 Fuel quantity: float/resistance (volume), capacitance probes + density compensator (mass),
   failure to zero, magnetic dripstick + tables + SG, low-level sensor in feed tank, pressure refuelling
   with automatic shut-off at preselected quantity. Indicative values (dielectric constant kerosene ~2.1). */
{
const U=ATPL.U;
ATPL.add({id:'fu-gauge',subj:'021',sub:'021-08',n:7,
 title:'Fuel quantity: capacitance, float, dripstick, refuelling',
 short:'Capacitance probes read the dielectric of fuel vs air and, with a density compensator, give mass; a float gives volume; failure reads empty; automatic shut-off at the preselected quantity',
 weight:'~15%',
 expl:'A <b>float</b> moving a variable resistor (light aircraft) only knows the fuel <b>level</b>, so it gives <b>volume</b>. Airliners use <b>capacitance probes</b>: tubes standing in the tank, each a small capacitor. Fuel conducts electric fields better than air (higher <b>dielectric constant</b>, about 2.1 vs 1), so the more of the probe is wet, the higher its capacitance. Because the dielectric of fuel also changes with its density, a <b>compensator</b> (reference probe always under fuel) or densitometer corrects for it and the gauge shows <b>mass</b>, which is what you need. On the ground the quantity can be checked with <b>magnetic dripsticks</b> under the wing. Refuelling is by pressure through a single point; each tank\u2019s valve <b>shuts automatically</b> at the preselected quantity.',
 traps:[
  {q:'Capacitance gauging measures the difference in dielectric between fuel and air along each probe.',
   a:'<span class="no">Trap:</span> resistance change, resistivity, \u201cdensity variation of the fuel\u201d. Raise the level and watch the capacitance follow.',
   show:s=>s.level()},
  {q:'The compensator in a capacitance system compensates for changes in fuel density (temperature, fuel batch), so the indication is mass.',
   a:'Warm the fuel: volume grows, mass stays. With the compensator the gauge stays right; without it, it drifts.',
   show:s=>s.comp()},
  {q:'A float with a variable resistor measures volume (level); a compensated capacitance system measures mass.',
   a:'Same tank, two gauges: switch the method and watch the unit change.',
   show:s=>s.method()},
  {q:'A failed capacitance gauging channel (open circuit, failed probe) drives the indication to zero/empty, not to full. If the indication is lost in flight, follow the checklist (e.g. reset a circuit breaker only if the procedure says so).',
   a:'Reading empty is the safe direction: you never think you have fuel that is not there.',
   show:s=>s.fail()},
  {q:'Magnetic dripstick: a float with a magnet rides on the fuel; the stick is pulled down from under the wing until its magnet latches. The reading plus the aircraft\u2019s tables (corrected for attitude) give the volume; multiplied by the specific gravity, the mass.',
   a:'The stick alone does not give the quantity: you always need the tables.',
   show:s=>s.drip()},
  {q:'Pressure refuelling: the automatic shut-off valve closes when the preselected quantity (or the maximum level, high-level sensor) is reached in that tank.',
   a:'<span class="no">Trap:</span> \u201cwhen a pressure is reached\u201d, \u201cwhen the surge tank fills\u201d, \u201cin case of fire\u201d. Low-level warnings come from separate sensors in the feed tanks, independent of the gauging.',
   show:s=>s.refuel()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fq-f" viewBox="0 0 360 210" role="img" aria-label="Fuel quantity indication"></svg></div>
  <div class="kv" id="fq-k"></div><p class="say" id="fq-say"></p><div class="ctls" id="fq-c"></div>`;
  const f=root.querySelector('#fq-f'),k=root.querySelector('#fq-k'),say=root.querySelector('#fq-say');
  const CAP=10000;let lv=.5,T=15,meth='cap',comp=true,fail=false,ref=false,pre=8000,drip=0,ph=0,shut=false;
  const dens=()=>.80-0.00072*(T-15);
  function step(dt){if(ref&&!shut){const vol=lv*CAP;if(vol*dens()>=pre||lv>=.97){shut=true;ref=false}else{lv=Math.min(.97,lv+dt*.06);sL.set(lv,false)}}
   if(meth==='drip')drip=Math.min(1,drip+dt*.5)}
  function draw(){let s='';const vol=lv*CAP,mass=vol*dens();
   s+=`<rect x="20" y="30" width="200" height="150" rx="8" style="fill:none;stroke:var(--ink);stroke-width:2"/><rect x="22" y="${178-lv*146}" width="196" height="${lv*146}" rx="6" style="fill:#e8d79a"/>`;
   if(meth==='cap'){[60,120,180].forEach((x,i)=>{s+=`<rect x="${x-5}" y="36" width="10" height="142" rx="3" style="fill:none;stroke:${fail&&i===0?'var(--bad)':'var(--cold)'};stroke-width:2.5"/>`});
    if(comp)s+=`<rect x="140" y="164" width="24" height="12" rx="2" style="fill:var(--ip)"/><text class="lbl2" x="152" y="196" text-anchor="middle">compensator</text>`;
    s+=`<text class="lbl2" x="60" y="196" text-anchor="middle">probes</text>`}
   if(meth==='float'){const y=178-lv*146;s+=`<rect x="140" y="${y-8}" width="30" height="12" rx="4" style="fill:var(--ip)"/><path d="M155 ${y-8} L80 40" style="stroke:var(--ink);stroke-width:2"/><circle cx="80" cy="40" r="7" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="92" y="30">variable resistor</text>`}
   if(meth==='drip'){const y=178-lv*146,stickTop=180-(180-y)*drip;s+=`<rect x="95" y="${y-6}" width="30" height="10" rx="4" style="fill:var(--ip)"/><rect x="106" y="${stickTop}" width="8" height="${200-stickTop}" style="fill:var(--mute)"/><text class="lbl2" x="130" y="${stickTop+4}">${drip>=1?'latched: reading '+Math.round(lv*146)+' cm':'pulling stick down\u2026'}</text>`}
   s+=`<rect x="196" y="150" width="20" height="26" style="fill:none;stroke:var(--pt);stroke-dasharray:3 2"/><circle cx="206" cy="170" r="4" style="fill:${lv<.12?'var(--bad)':'var(--good)'}"/><text class="lbl2" x="226" y="192">\u2190 low-level sensor</text>`;
   s+=`<path d="M220 60 H300 V120" style="fill:none;stroke:${ref?'#b8901a':'var(--line)'};stroke-width:5"/><circle cx="300" cy="130" r="10" style="fill:${shut?'var(--bad)':ref?'var(--good)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="232" y="50">refuel valve ${shut?'SHUT (preselect)':ref?'open':''}</text><text class="lbl2" x="300" y="156" text-anchor="middle">single-point</text><text class="lbl2" x="300" y="169" text-anchor="middle">coupling</text>`;
   f.innerHTML=s;
   let ind,unit;
   if(meth==='float'){ind=vol;unit='l'}
   else if(meth==='cap'){ind=fail?0:(comp?mass:vol*.80);unit='kg'}
   else{ind=drip>=1?vol:0;unit='l'}
   const cap=Math.round(50+lv*146*(1.1+(dens()-.8)*2));
   k.innerHTML=`<div><small>True mass</small><b>${U.fmtN(mass)}<i>kg</i></b></div><div><small>Indicated</small><b class="${Math.abs((unit==='kg'?mass:vol)-ind)>60?'dn':''}">${U.fmtN(ind)}<i>${unit}</i></b></div><div><small>${meth==='cap'?'Probe capac.':'Volume'}</small><b>${meth==='cap'?cap+'<i>pF</i>':U.fmtN(vol)+'<i>l</i>'}</b></div>`;
   let m='';
   if(meth==='cap')m=fail?'<span class="no">Gauging failure</span>: the indication goes to <b>zero</b> (empty).':comp?'Capacitance + compensator: indication in <b>mass</b>, correct whatever the fuel temperature.':'<span class="no">No compensator</span>: the system assumes a fixed density; as the fuel warms or cools the mass shown drifts from the truth.';
   if(meth==='float')m='Float + resistor: it can only see the level, so it shows <b>volume</b> (litres). For mass you need the density.';
   if(meth==='drip')m=drip>=1?`Dripstick reading \u2192 tables (with attitude) \u2192 <b>${U.fmtN(vol)} l</b> \u2192 \u00d7 SG ${dens().toFixed(3)} = <b>${U.fmtN(mass)} kg</b>.`:'The stick is lowered until its magnet latches onto the float magnet.';
   if(shut)m+=' Refuel valve closed automatically: <b>preselected quantity</b> reached.';else if(ref)m+=' Pressure refuelling in progress\u2026';
   if(lv<.12)m+=' <span class="no">LOW LEVEL</span>: separate sensor in the feed area, independent of the gauge.';
   say.innerHTML=m}
  const c=root.querySelector('#fq-c');
  const sM=U.seg(c,{label:'Method',opts:[['cap','Capacitance'],['float','Float + resistor'],['drip','Magnetic dripstick']],val:meth,on:v=>{meth=v;drip=0}});
  const sL=U.slider(c,{label:'Fuel level',min:.05,max:.97,step:.01,val:lv,fmt:v=>Math.round(v*100)+' %',on:v=>{lv=v;shut=false;ref=false;drip=0}});
  const sT=U.slider(c,{label:'Fuel temperature',min:-30,max:45,step:1,val:T,fmt:v=>v+' \u00b0C',on:v=>{T=v}});
  const sC=U.seg(c,{label:'Compensator',opts:[['1','Fitted'],['0','None']],val:'1',on:v=>{comp=v==='1'}});
  const sF=U.seg(c,{label:'Gauging',opts:[['0','Normal'],['1','Failed']],val:'0',on:v=>{fail=v==='1'}});
  const sP=U.slider(c,{label:'Refuel preselect',min:2000,max:8000,step:100,val:pre,fmt:v=>U.fmtN(v)+' kg',on:v=>{pre=v}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Start pressure refuelling</button>';c.appendChild(bt);
  bt.firstChild.addEventListener('click',()=>{shut=false;ref=true});
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=m=>{clr();sF.set('0');sC.set('1');sM.set(m);ref=false;shut=false};
  return{
   level(){base('cap');sL.set(.2);L(()=>sL.to(.9,3000),800)},
   comp(){base('cap');sT.set(-20);sL.set(.6);L(()=>sT.to(40,2500),800);L(()=>{sC.set('0');sT.to(-20,2500)},4500)},
   method(){base('float');sL.set(.6);L(()=>sM.set('cap'),2500)},
   fail(){base('cap');sL.set(.6);L(()=>sF.set('1'),1500)},
   drip(){base('drip');sL.set(.55)},
   refuel(){base('cap');sL.set(.1);sP.set(6000);L(()=>bt.firstChild.click(),1500)}
  };
 }
});
}
