/* 021-04 · Anti-skid: wheel speed vs aircraft speed, slip ratio and the friction–slip curve, pressure release
   on the wheel that slows too fast, touchdown and locked-wheel protection, failure → longer distances.
   Tyre model: mu = D·sin(1.5·atan(14.4·s)), peak near 12 % slip. Indicative. */
{
const U=ATPL.U;
const RW={dry:[.8,'Dry'],wet:[.45,'Wet'],ice:[.15,'Icy']};
const mu=(s,D)=>D*Math.sin(1.5*Math.atan(14.4*Math.max(0,s)));
ATPL.add({id:'g-antiskid',subj:'021',sub:'021-04',n:4,
 title:'Anti-skid: slip ratio and pressure release',
 short:'Wheel speed compared with aircraft speed, best braking at small slip, brake pressure released on a wheel that slows too fast, touchdown and locked-wheel protection, failure increases take-off and landing distances',
 weight:'~15%',
 expl:'A tyre brakes best when it still <b>rolls a little slower</b> than the aircraft moves: about 10–20 % <b>slip</b>. If the wheel <b>locks</b> (100 % slip) friction drops, the tyre skids and can burst, and you lose directional control. The <b>anti-skid</b> has a speed sensor on every wheel. When a wheel <b>slows down too fast</b> compared with the others / the aircraft, the controller <b>releases brake pressure</b> on that wheel, lets it spin up again, then reapplies, many times a second. It also keeps the brakes <b>off until the wheels have spun up</b> after touchdown (touchdown protection) and releases a <b>locked wheel</b>. It cannot create grip: it only keeps you at the best point of the curve.',
 traps:[
  {q:'Anti-skid DECREASES the brake pressure on the wheel that is slowing too quickly (turning slower than it should).',
   a:'<span class="no">Trap:</span> “increases pressure on the faster wheels”. Watch the pressure trace drop each time the wheel speed dips.',
   show:s=>s.run('wet',true,1)},
  {q:'Regulating the slip ratio gives the optimum braking: maximum friction near 10–20 % slip, not at a locked wheel.',
   a:'Locked wheel = sliding friction, lower than the peak, plus flat-spotted / burst tyres.',
   show:s=>s.curve()},
  {q:'Anti-skid failure: braking distance increases on ANY runway (dry and wet). Take-off (accelerate-stop) and landing performance must both be recomputed.',
   a:'Manual braking is still possible but must be applied carefully; distances are longer. Run the same stop with anti-skid OFF.',
   show:s=>s.run('dry',false,1)},
  {q:'Touchdown protection: brakes cannot be applied until the wheels have spun up (or a few seconds after touchdown), even if the pedals are pressed.',
   a:'Without it, pedals pressed at touchdown would keep the wheels locked from the start.',
   show:s=>s.touch()},
  {q:'Auto-brake needs a working anti-skid: no anti-skid → no auto-brake. The pilot can still brake manually.',
   a:'The auto-brake sets the target deceleration; the anti-skid still controls each wheel’s slip.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="graph" style="height:170px"><svg id="as-g"></svg></div><div class="graph" style="height:150px"><svg id="as-c"></svg></div>
  <div class="kv" id="as-k"></div><p class="say" id="as-say"></p><div class="ctls" id="as-ct"></div>`;
  const g=root.querySelector('#as-g'),cv=root.querySelector('#as-c'),k=root.querySelector('#as-k'),say=root.querySelector('#as-say');
  let rw='wet',as=true,ped=1,V=0,u=0,p=0,dist=0,running=false,spun=false,hist=[],res={},t=0;
  const V0=70;
  function start(){V=V0;u=0;p=0;dist=0;running=true;spun=false;hist=[];t=0}
  function step(dt){if(!running)return;const D=RW[rw][0];const n=24,h=dt/n;
   for(let i=0;i<n;i++){
    const s=V>.5?(V-u)/V:0,m=mu(s,D);
    if(!spun&&u>.85*V)spun=true;
    let pc=ped;
    if(as){if(!spun)pc=0;else if(s>.2)p=Math.max(0,p-14*h);else if(s<.09)p=Math.min(pc,p+3*h);else p=Math.min(p,pc)}
    else p=pc;
    const du=m*9.81*22-p*9.81*22*.95;u=Math.max(0,Math.min(V,u+du*h));
    V=Math.max(0,V-m*9.81*.9*h-0.15*h);dist+=V*h;t+=h;
    if(V<=1){running=false;res[(as?'AS on':'AS off')+' · '+RW[rw][1]]=dist;break}}
   hist.push([t,V,u,p]);if(hist.length>800)hist.shift()}
  function draw(){
   const W=g.clientWidth,H=g.clientHeight;if(W){const tm=Math.max(10,t);const sx=x=>36+(W-46)*x/tm,sy=v=>H-20-(H-34)*v/V0;
    let a='',b='',c='';hist.forEach(([tt,v,uu,pp],i)=>{a+=`${i?'L':'M'}${sx(tt).toFixed(1)} ${sy(v).toFixed(1)}`;b+=`${i?'L':'M'}${sx(tt).toFixed(1)} ${sy(uu).toFixed(1)}`;c+=`${i?'L':'M'}${sx(tt).toFixed(1)} ${(H-20-(H-34)*pp*.35).toFixed(1)}`});
    g.innerHTML=`<line x1="36" y1="${H-20}" x2="${W-8}" y2="${H-20}" style="stroke:var(--mute)"/><text class="lbl2" x="40" y="14">speed</text><text class="lbl2" x="${W-8}" y="${H-6}" text-anchor="end">time →</text>
    <path d="${c}" style="fill:none;stroke:var(--ip);stroke-width:1.6;opacity:.8"/><path d="${a}" style="fill:none;stroke:var(--ink);stroke-width:2.4"/><path d="${b}" style="fill:none;stroke:var(--hot);stroke-width:2"/>
    <text class="lbl2" x="${W-10}" y="28" text-anchor="end" style="fill:var(--ink)">aircraft</text><text class="lbl2" x="${W-10}" y="42" text-anchor="end" style="fill:var(--hot)">wheel</text><text class="lbl2" x="${W-10}" y="56" text-anchor="end" style="fill:var(--ip)">brake pressure</text>`}
   const W2=cv.clientWidth,H2=cv.clientHeight;if(W2){const D=RW[rw][0];const sx=s=>36+(W2-46)*s,sy=m=>H2-20-(H2-34)*m/.85;let d='';for(let i=0;i<=100;i++){const s=i/100;d+=`${i?'L':'M'}${sx(s).toFixed(1)} ${sy(mu(s,D)).toFixed(1)}`}
    const s=V>.5?(V-u)/V:0;
    cv.innerHTML=`<rect x="${sx(.09)}" y="10" width="${sx(.2)-sx(.09)}" height="${H2-30}" style="fill:var(--good);opacity:.15"/><line x1="36" y1="${H2-20}" x2="${W2-8}" y2="${H2-20}" style="stroke:var(--mute)"/><text class="lbl2" x="40" y="14">friction μ (${RW[rw][1].toLowerCase()})</text><text class="lbl2" x="${W2-8}" y="${H2-6}" text-anchor="end">slip: 0 = free rolling … 100 % = locked</text><path d="${d}" style="fill:none;stroke:var(--ink);stroke-width:2.2"/><text class="lbl2" x="${sx(.145)}" y="${H2-24}" text-anchor="middle" style="fill:var(--good)">best</text>${running?`<circle cx="${sx(s)}" cy="${sy(mu(s,D))}" r="7" style="fill:var(--hot)"/>`:''}`}
   const s=V>.5?(V-u)/V:0;
   k.innerHTML=`<div><small>Speed</small><b>${Math.round(V*1.944)}<i>kt</i></b></div><div><small>Slip</small><b class="${s>.5?'dn':''}">${Math.round(s*100)}<i>%</i></b></div><div><small>Distance</small><b>${U.fmtN(dist)}<i>m</i></b></div>`;
   const r=Object.entries(res).map(([kk,v])=>`${kk}: <b>${U.fmtN(v)} m</b>`).join(' · ');
   say.innerHTML=(running?(s>.6?'<span class="no">Wheel locked</span>: sliding friction only, tyre skidding.':as&&!spun?'Touchdown protection: brakes held off until the wheel spins up.':as?'Anti-skid cycling: pressure released whenever the wheel slows too fast, reapplied when it spins up.':'Anti-skid OFF: pressure = pedal pressure.'):'Press “Touchdown and brake”.')+(r?'<br>'+r:'')}
  const ct=root.querySelector('#as-ct');
  const sR=U.seg(ct,{label:'Runway',opts:Object.entries(RW).map(([a,b])=>[a,b[1]]),val:rw,on:v=>{rw=v}});
  const sA=U.seg(ct,{label:'Anti-skid',opts:[['1','ON'],['0','OFF (failed)']],val:'1',on:v=>{as=v==='1'}});
  const sPd=U.slider(ct,{label:'Brake pedal pressure',min:.2,max:1,step:.05,val:ped,fmt:v=>Math.round(v*100)+' %',on:v=>{ped=v}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn red">Touchdown and brake</button><button type="button" class="btn">Clear results</button>';ct.appendChild(bt);
  bt.children[0].addEventListener('click',start);bt.children[1].addEventListener('click',()=>{res={}});
  U.loop(dt=>{step(dt*1.5);draw()});U.observe(g,draw);U.observe(cv,draw);
  return{
   run(r,a,pd){res={};sR.set(r);sA.set('1');sPd.set(pd);start();if(!a)U.later(()=>{sA.set('0');start()},8500)},
   curve(){res={};sR.set('dry');sA.set('1');sPd.set(1);U.later(()=>cv.scrollIntoView({behavior:'smooth',block:'center'}),150);start();U.later(()=>{sA.set('0');start()},12000)},
   touch(){res={};sR.set('wet');sA.set('1');sPd.set(1);start()}
  };
 }
});
}
