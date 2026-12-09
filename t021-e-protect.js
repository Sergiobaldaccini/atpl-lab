/* 021-09-01 \u00b7 Circuit protection: fuse (rating = current carried continuously), wrong (oversized) fuse,
   thermal CB (bimetal, inverse-time, tolerates inrush), magnetic CB (instant), current limiter (slow, short-term overload),
   wire temperature, reset rules. Indicative thermal model. */
{
const U=ATPL.U;
const DEV={fuse5:{n:'Fuse 5 A',r:5,k:'fuse'},fuse30:{n:'Fuse 30 A (wrong)',r:30,k:'fuse'},th:{n:'Thermal CB 5 A',r:5,k:'th'},mg:{n:'Magnetic CB 5 A',r:5,k:'mg'},lim:{n:'Current limiter 5 A',r:5,k:'lim'}};
ATPL.add({id:'e-protect',subj:'021',sub:'021-09-01',n:2,
 title:'Fuses and circuit breakers',
 short:'Fuse rating = current it carries continuously; never fit a bigger one; thermal CB = bimetal with delay, magnetic CB = instant; reset once only, after the cause is gone',
 weight:'~25%',
 expl:'Protection devices are there to save the <b>wire</b>: too much current heats it (I\u00b2R) until the insulation burns. A <b>fuse</b> is a thin link that melts; its <b>rating</b> is the current it can carry <b>continuously</b>, and it blows faster the bigger the overload. It cannot be reset: you replace it with one of the <b>same rating</b>. A <b>thermal circuit breaker</b> uses a <b>bimetallic strip</b> that bends as it warms: it trips after a <b>delay</b> that gets shorter as the overload grows, so it rides through the short surge when a motor starts. A <b>magnetic</b> breaker trips almost <b>instantly</b> on the magnetic pull of the current. A <b>current limiter</b> is a slow fuse that accepts a short overload. Breakers are protective devices, not switches.',
 traps:[
  {q:'Fuse rating: the current the fuse can carry continuously without blowing (in amperes). Above it, the fuse melts after a time that gets shorter as the overload grows.',
   a:'<span class="no">Trap:</span> \u201cthe current at which it melts instantly\u201d, ratings in volts or watts, \u201cprotects against overvoltage\u201d.',
   show:s=>s.run('fuse5',8)},
  {q:'A fuse with a higher rating than specified (e.g. 30 A instead of 5 A): an overcurrent is not detected, the wiring overheats: fire hazard. Always replace a fuse with one of the same rating.',
   a:'The system still works, but it is unprotected. Same for a breaker of a higher rating.',
   show:s=>s.run('fuse30',12)},
  {q:'Thermal circuit breaker: bimetallic strip, delayed (inverse-time) trip; it tolerates the short overcurrent of starting a motor or switching on a heater. Magnetic circuit breaker: trips almost immediately.',
   a:'Watch the motor start surge: the thermal CB holds, the magnetic CB trips.',
   show:s=>s.inrush()},
  {q:'Current limiter: a slow-blow fuse in DC distribution that allows a short-term overload before rupturing.',
   a:'It protects heavy feeders without blowing on every brief surge.',
   show:s=>s.lim()},
  {q:'Resetting a tripped CB in flight: not immediately, and normally only once (unless the aircraft documentation says otherwise), when the cause has been removed or the procedure calls for it. Never use CBs as switches, e.g. to reset computers, unless an approved procedure says so.',
   a:'A fault that is still there trips it again and the damage gets worse. Press RESET with the short still present.',
   show:s=>s.reset()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pr-f" viewBox="0 0 360 200" role="img" aria-label="Protected circuit"></svg></div>
  <div class="kv" id="pr-k"></div><p class="say" id="pr-say"></p><div class="ctls" id="pr-c"></div>`;
  const f=root.querySelector('#pr-f'),k=root.querySelector('#pr-k'),say=root.querySelector('#pr-say');
  let D='th',load=3,surge=0,tripped=false,heatD=0,wireT=20,ph=0,resets=0,fault=false,msgx='';
  const Ieff=()=>tripped?0:(fault?40:load)+surge;
  function step(dt){if(surge>0)surge=Math.max(0,surge-dt*80);
   const d=DEV[D],I=Ieff(),ratio=I/d.r;
   if(!tripped){
    if(d.k==='mg'&&ratio>1.6)tripped=true;
    const rate=d.k==='fuse'?1.4:d.k==='lim'?.35:.8;
    heatD+=(ratio>1?(ratio*ratio-1)*rate:-.6)*dt*.25;heatD=Math.max(0,heatD);
    if(heatD>1)tripped=true}
   else heatD=Math.max(0,heatD-dt*.3);
   const wt=20+Math.pow(I/5,2)*25;wireT+=(wt-wireT)*Math.min(1,dt*.4)}
  function draw(){const d=DEV[D];let s='';const I=Ieff();
   const wc=wireT>150?'var(--bad)':wireT>80?'var(--hot)':'var(--ink)';
   s+=`<path d="M40 60 H320 V150 H40 Z" style="fill:none;stroke:${wc};stroke-width:${wireT>150?7:4}"/>`;
   s+=`<rect x="22" y="80" width="36" height="50" rx="4" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="40" y="146" text-anchor="middle">28 V</text>`;
   // device
   s+=`<rect x="120" y="40" width="80" height="40" rx="6" style="fill:${tripped?'var(--bad)':'var(--card)'};stroke:var(--ink);stroke-width:2"/>`;
   if(d.k==='fuse'||d.k==='lim'){s+=`<path d="M128 60 ${tripped?'H150 M170 60':''} H192" style="stroke:var(--hot);stroke-width:${d.r>10?5:2.5}"/>`}
   else if(d.k==='th'){const b=Math.min(1,heatD)*10;s+=`<path d="M130 70 Q160 ${70-b} 190 ${70-b*1.6}" style="fill:none;stroke:var(--ip);stroke-width:4"/><path d="M130 73 Q160 ${73-b} 190 ${73-b*1.6}" style="fill:none;stroke:var(--cold);stroke-width:3"/>`}
   else{s+=`<rect x="140" y="48" width="40" height="22" rx="3" style="fill:none;stroke:var(--ink)"/>${[0,1,2,3].map(i=>`<path d="M${144+i*9} 48 v22" style="stroke:var(--pt);stroke-width:2"/>`).join('')}`}
   s+=`<text class="lbl" x="160" y="30" text-anchor="middle">${d.n}${tripped?' \u2014 TRIPPED':''}</text>`;
   s+=`<rect x="250" y="130" width="60" height="40" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="280" y="154" text-anchor="middle">load</text>`;
   if(fault)s+=`<path d="M230 60 L238 100 L226 100 L236 150" style="fill:none;stroke:var(--bad);stroke-width:3"/><text class="lbl2" x="200" y="120" text-anchor="end" style="fill:var(--bad)">short to structure</text>`;
   const n=10;for(let i=0;i<n&&I>0;i++){const t=(ph*Math.min(4,I/4)*.12+i/n)%1,L=2*(280+90),dd=t*L;let x,y;
    if(dd<280){x=40+dd;y=60}else if(dd<370){x=320;y=60+dd-280}else if(dd<650){x=320-(dd-370);y=150}else{x=40;y=150-(dd-650)}
    s+=`<circle cx="${x}" cy="${y}" r="3" style="fill:var(--cold)"/>`}
   // heat bar
   s+=`<rect x="120" y="86" width="80" height="6" rx="3" style="fill:var(--line)"/><rect x="120" y="86" width="${Math.min(1,heatD)*80}" height="6" rx="3" style="fill:var(--hot)"/><text class="lbl2" x="160" y="104" text-anchor="middle">${d.k==='mg'?'trip at 1.6\u00d7 rating':'heat to trip'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Current</small><b class="${I>DEV[D].r?'dn':''}">${I.toFixed(1)}<i>A</i></b></div><div><small>Wire temp.</small><b class="${wireT>150?'dn':''}">${Math.round(wireT)}<i>\u00b0C</i></b></div><div><small>Device</small><b>${tripped?'open':'closed'}</b></div>`;
   let m=msgx||'';
   if(!m){if(tripped)m=d.k==='fuse'||d.k==='lim'?'Fuse blown: replace it with one of the <b>same rating</b> (it cannot be reset).':'Breaker tripped: the circuit is open, the wire is protected.';
    else if(wireT>150)m='<span class="no">Wire overheating</span>: the current is far above what this wire can take, but the protection has not opened. Fire hazard.';
    else if(D==='fuse30'&&I>5)m=`${I.toFixed(1)} A in a wire designed for a 5 A circuit, but the 30 A fuse sees nothing wrong: the wire keeps heating up, <span class="no">undetected</span>.`;
    else if(I>d.r)m=`Overcurrent ${I.toFixed(1)} A on a ${d.r} A device: ${d.k==='mg'?'below the magnetic trip level: no trip':'heating towards the trip point'}\u2026`;
    else m='Normal current: the device stays closed.'}
   say.innerHTML=m}
  const c=root.querySelector('#pr-c');
  const sD=U.seg(c,{label:'Protection device',opts:Object.entries(DEV).map(([a,b])=>[a,b.n]),val:D,on:v=>{D=v;tripped=false;heatD=0;msgx=''}});
  const sL=U.slider(c,{label:'Load current',min:0,max:15,step:.5,val:load,fmt:v=>v+' A',on:v=>{load=v}});
  const sF=U.seg(c,{label:'Wiring',opts:[['0','Healthy'],['1','Short circuit']],val:'0',on:v=>{fault=v==='1'}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Start motor (inrush surge)</button><button type="button" class="btn">RESET / replace</button>';c.appendChild(bt);
  const [bS,bR]=bt.querySelectorAll('button');
  bS.addEventListener('click',()=>{surge=25});
  bR.addEventListener('click',()=>{resets++;tripped=false;heatD=fault?.9:0;msgx=fault?'Reset with the fault still there: it trips again at once and the wiring takes another hit. One reset at most, and only if the cause is gone.':'';U.later(()=>msgx='',4000)});
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=d=>{clr();sF.set('0');msgx='';sD.set(d);sL.set(3);wireT=20};
  return{
   run(d,I){base(d);L(()=>sL.to(I,1500),800)},
   inrush(){base('th');L(()=>bS.click(),1000);L(()=>sD.set('mg'),4000);L(()=>bS.click(),5000)},
   lim(){base('lim');L(()=>sL.set(7),800);L(()=>sL.set(3),3500)},
   reset(){base('th');L(()=>sF.set('1'),800);L(()=>bR.click(),4500)}
  };
 }
});
}
