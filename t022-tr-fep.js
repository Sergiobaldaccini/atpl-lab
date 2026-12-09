/* 022-08-03 \u00b7 Flight envelope protection (FBW normal law): keeps angle of attack, speed (VMO/MMO), pitch and bank
   attitude and load factor inside limits whatever the stick input ("hard" protection). Overspeed protection: nose-up
   pitch order, (type-dependent) thrust to idle / speed brakes, nose-down trim inhibited; positive speed stability so the
   pilot must hold forward stick. Inputs: AoA, airspeed, configuration, attitude, load factor. In direct law / mechanical
   backup there is no protection: only warnings ("soft" protection such as stick shaker, overspeed clacker). It does not
   include GPWS or ACAS. Limits typical of an Airbus-type normal law; indicative. */
{
const U=ATPL.U;
ATPL.add({id:'tr-fep',subj:'022',sub:'022-08-03',n:3,
 title:'Flight envelope protection',
 short:'Hard protection in FBW normal law keeps AoA, speed, pitch, bank and g inside limits; soft protection only warns; nothing in direct law or mechanical backup',
 weight:'~25%',
 expl:'On a fly-by-wire aircraft the stick does not move the surfaces directly: it asks the computers for a manoeuvre. In <b>normal law</b> the computers refuse to go past the limits: <b>angle of attack</b> (no stall by pilot input), <b>speed</b> (VMO/MMO), <b>pitch</b> and <b>bank</b> attitude and <b>load factor</b>. That is <b>hard</b> protection. A <b>soft</b> protection only warns, like the <b>stick shaker</b>. In <b>direct law</b> or <b>mechanical backup</b> there is <b>no protection</b>, only the warnings. The protections use AoA, speed, configuration and attitude \u2014 not GPWS or TCAS.',
 traps:[
  {q:'Flight envelope protection prevents the aircraft from exceeding aerodynamic/structural limits: AoA (stall), speed (overspeed), pitch and bank angle, load factor. It is NOT collision avoidance (ACAS) or terrain warning (GPWS), N1, cabin altitude or flight level.',
   a:'Typical inputs: angle of attack, airspeed, configuration (and attitude, load factor).',
   show:s=>s.bank()},
  {q:'Overspeed protection (above VMO/MMO), depending on type: pitch-up order, thrust to idle, speed brakes, inhibit nose-DOWN trim. It overrides the inputs until the speed is back below the threshold.',
   a:'<span class="no">Trap:</span> \u201cinhibit nose-up trim\u201d. In FBW normal law it prevents a sustained overspeed even with full forward stick.',
   show:s=>s.over()},
  {q:'High-AoA protection: in normal law the aircraft cannot be stalled by pilot input (full back stick holds max AoA). In alternate/direct law or mechanical backup this protection is lost.',
   a:'FBW side-stick aircraft do not use a stick pusher or shaking sidesticks in normal law; in other laws a stall warning (aural, shaker on some types) remains.',
   show:s=>s.aoa()},
  {q:'Soft protection = warning only (e.g. stick shaker, overspeed warning): the pilot can still exceed the limit. Hard protection = the computer limits the manoeuvre.',
   a:'Conventional aircraft use soft protections; FBW adds hard limits on pitch/bank which would be hard to build mechanically.',
   show:s=>s.direct()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fe-f" viewBox="0 0 360 200" role="img" aria-label="Envelope protection"></svg></div>
  <div class="kv" id="fe-k"></div><p class="say" id="fe-say"></p><div class="ctls" id="fe-c"></div>`;
  const f=root.querySelector('#fe-f'),k=root.querySelector('#fe-k'),say=root.querySelector('#fe-say');
  let law='normal',sx=0,sy=0,bank=0,pitch=2,spd=280,aoa=3,msg='',ph=0;
  const VMO=340,AMAX=15,AWARN=11;
  function step(dt){ph+=dt;const N=law==='normal';
   // roll
   const tb=N?(Math.abs(sx)<0.05?bank:Math.max(-67,Math.min(67,bank+sx*25*dt*2))):bank+sx*25*dt*2;
   bank=N?(Math.abs(sx)<0.05&&Math.abs(bank)>33?bank-Math.sign(bank)*8*dt:tb):Math.max(-120,Math.min(120,tb));
   // pitch / AoA
   let dp=sy*6*dt;
   if(N&&spd>VMO-5&&sy<=0)dp=dp*Math.max(0,1-(spd-VMO+5)/12)+Math.max(0,spd-VMO+5)*0.3*dt;      // overspeed: pitch up order
   pitch+=dp; if(N)pitch=Math.max(-15,Math.min(30,pitch));
   aoa=Math.max(-2,Math.min(25,3+(pitch-2)*0.6-(spd-280)*0.04));
   if(N&&aoa>AMAX){pitch-=(aoa-AMAX)/0.6;aoa=AMAX}
   spd+=(-(pitch-2)*1.6-(aoa>AMAX+2?6:0)+(N&&spd>VMO?-(spd-VMO)*0.7:0))*dt*3;
   spd=Math.max(120,Math.min(420,spd));
  }
  function draw(dt){step(dt);const N=law==='normal';
   let s='';const cx=90,cy=96,R=78;
   s+=`<defs><clipPath id="fe-cl"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath></defs><g clip-path="url(#fe-cl)"><g transform="rotate(${-bank} ${cx} ${cy}) translate(0 ${Math.max(-60,Math.min(60,pitch*3))})"><rect x="${cx-200}" y="${cy-300}" width="400" height="300" style="fill:#2f86c9"/><rect x="${cx-200}" y="${cy}" width="400" height="300" style="fill:#8a5a2b"/><line x1="${cx-200}" y1="${cy}" x2="${cx+200}" y2="${cy}" style="stroke:#fff;stroke-width:2"/></g></g><circle cx="${cx}" cy="${cy}" r="${R}" style="fill:none;stroke:var(--ink);stroke-width:2"/><path d="M${cx-46} ${cy}h22l6 6M${cx+46} ${cy}h-22l-6 6" style="fill:none;stroke:#ffd21f;stroke-width:4"/>`;
   // bank scale marks 33 / 67
   [33,67].forEach(a=>[1,-1].forEach(sg=>{const r1=R-2,r2=R+6,an=(-90+sg*a)*Math.PI/180;s+=`<line x1="${cx+r1*Math.cos(an)}" y1="${cy+r1*Math.sin(an)}" x2="${cx+r2*Math.cos(an)}" y2="${cy+r2*Math.sin(an)}" style="stroke:${a===67?'var(--bad)':'var(--good)'};stroke-width:3"/>`}));
   // speed + AoA bars
   const bx=200;
   const bar=(y,lbl,v,min,max,lim,warn,u)=>{const w=150,xv=bx+(v-min)/(max-min)*w,xl=bx+(lim-min)/(max-min)*w;return`<text class="lbl2" x="${bx}" y="${y-6}">${lbl}</text><rect x="${bx}" y="${y}" width="${w}" height="12" rx="6" style="fill:var(--line)"/><rect x="${bx}" y="${y}" width="${Math.max(0,Math.min(w,xv-bx))}" height="12" rx="6" style="fill:${v>lim?'var(--bad)':v>warn?'#d9a400':'var(--good)'}"/><line x1="${xl}" y1="${y-4}" x2="${xl}" y2="${y+16}" style="stroke:var(--bad);stroke-width:2"/><text class="lbl" x="${bx}" y="${y+30}">${Math.round(v)} ${u}</text>`};
   s+=bar(30,'speed (VMO red line)',spd,150,420,VMO,VMO-10,'kt')+bar(100,'angle of attack (max red line)',aoa,0,25,AMAX,AWARN,'\u00b0');
   const shaker=aoa>AWARN&&!N,clack=spd>VMO;
   if(shaker||clack){const on=Math.sin(ph*14)>0;s+=`<rect x="${bx}" y="160" width="150" height="26" rx="4" style="fill:${on?'#d1242f':'#5a1014'}"/><text x="${bx+75}" y="178" text-anchor="middle" style="font:700 13px 'Barlow Condensed';fill:#fff">${shaker?'STALL WARNING (soft)':'OVERSPEED WARNING'}</text>`}
   s+=`<text class="lbl" x="6" y="194" style="fill:${N?'var(--good)':'var(--bad)'}">${N?'NORMAL LAW: hard protections':'DIRECT LAW: no protection, warnings only'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Bank</small><b>${Math.round(bank)}<i>\u00b0</i></b></div><div><small>Pitch</small><b>${pitch.toFixed(0)}<i>\u00b0</i></b></div><div><small>Speed</small><b>${Math.round(spd)}<i>kt</i></b></div>`;
   say.innerHTML=msg||(N?'Normal law: try full stick \u2014 the computers stop at the limits.':'Direct law: the stick moves the surfaces, nothing stops you.')}
  const c=root.querySelector('#fe-c');
  const sL=U.seg(c,{label:'Control law',opts:[['normal','Normal law'],['direct','Direct / mech backup']],val:'normal',on:v=>{law=v}});
  const sX=U.slider(c,{label:'Side-stick roll',min:-1,max:1,step:0.05,val:0,fmt:v=>Math.abs(v)<0.05?'neutral':(v>0?'right ':'left ')+Math.round(Math.abs(v)*100)+'%',on:v=>{sx=v}});
  const sY=U.slider(c,{label:'Side-stick pitch',min:-1,max:1,step:0.05,val:0,fmt:v=>Math.abs(v)<0.05?'neutral':(v>0?'pull ':'push ')+Math.round(Math.abs(v)*100)+'%',on:v=>{sy=v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=l=>{clr();sL.set(l);sX.set(0);sY.set(0);bank=0;pitch=2;spd=280;aoa=3};
  return{
   bank(){base('normal');L(()=>{sX.set(1);msg='Full roll input in normal law: bank stops at 67\u00b0.'},300);L(()=>{sX.set(0);msg='Stick released: bank goes back to 33\u00b0.'},3500)},
   over(){base('normal');L(()=>{sY.set(-0.6);msg='Holding forward stick: speed rises above VMO \u2192 overspeed protection orders nose-UP.'},300)},
   aoa(){base('normal');spd=200;L(()=>{sY.set(1);msg='Full back stick at low speed: AoA held at the maximum \u2014 no stall by pilot input.'},300)},
   direct(){base('direct');spd=200;L(()=>{sY.set(1);msg='Direct law, full back stick: AoA passes the limit \u2014 only a STALL WARNING (soft protection).'},300)}
  };
 }
});
}
