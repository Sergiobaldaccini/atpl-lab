/* 021-09-01 \u00b7 Static electricity: bonding (same potential, lightning path, less EMI, safety), static dischargers/wicks
   (precipitation static -> radio noise, CDL/MEL), earthing during refuelling, screened (braided) cables. */
{
const U=ATPL.U;
ATPL.add({id:'e-static',subj:'021',sub:'021-09-01',n:6,
 title:'Bonding, static wicks, refuelling earth, screening',
 short:'Bonding keeps every part at the same potential; static wicks bleed charge quietly at the trailing edges so radios stay clear; earth the aircraft before refuelling',
 weight:'~15%',
 expl:'An aeroplane flying through rain, snow or dust picks up <b>static charge</b> (precipitation static). <b>Bonding</b> straps join every metal part (control surfaces, panels, pipes) so the whole airframe sits at the <b>same electrical potential</b>: no sparks jumping across hinges, a clear path for lightning current, less interference and safety for people touching it. <b>Static dischargers (wicks)</b> on the trailing edges of wings and tail let the charge leak off into the air gently, in many tiny discharges at points where they disturb the radio least. If several are missing, the charge leaves in noisy bursts: <b>crackling on VHF and HF</b>. Before <b>refuelling</b>, a low-resistance <b>earth cable</b> equalises the charge between aircraft, fuel truck and ground.',
 traps:[
  {q:'Bonding connects the metallic parts so that they are all at the same electrical potential. It reduces electromagnetic interference, gives lightning current a path and protects people. It is not the same as earthing (grounding) and does not stop lightning strikes.',
   a:'<span class="no">Trap:</span> \u201cisolates components\u201d, \u201cincreases resistance\u201d, \u201celiminates all interference\u201d, \u201cprevents lightning\u201d. Remove the aileron bond strap and watch the spark.',
   show:s=>s.bond()},
  {q:'Static dischargers (wicks) at wing and tail tips/trailing edges bleed the charge to the air with minimum radio interference.',
   a:'They do not bring the aircraft to exactly 0 V and do not protect against lightning; they cut precipitation-static noise.',
   show:s=>s.wicks(100)},
  {q:'Several missing static wicks: VHF and HF static interference, especially in precipitation. Whether you may fly depends on the CDL / maintenance data (e.g. a minimum percentage serviceable and correctly distributed).',
   a:'Example: 3 of 14 missing = 79% serviceable, below an 80% limit.',
   show:s=>s.wicks(55)},
  {q:'During refuelling an earth (bonding) cable is connected even with conductive tyres: it equalises the charge between aircraft and ground through a low-resistance path.',
   a:'Nothing to do with the aircraft being \u201cpositively\u201d or \u201cnegatively\u201d charged.',
   show:s=>s.refuel()},
  {q:'Braided (screened) wire: the metal braid protects the conductor from electromagnetic induction from other systems, and stops it radiating into them.',
   a:'It is not there to lower the wire\u2019s resistance. Insulation keeps the current on its path (protects people and avoids shorts).',
   show:s=>s.screen()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="st-f" viewBox="0 0 360 200" role="img" aria-label="Aircraft static"></svg></div>
  <div class="kv" id="st-k"></div><p class="say" id="st-say"></p><div class="ctls" id="st-c"></div>`;
  const f=root.querySelector('#st-f'),k=root.querySelector('#st-k'),say=root.querySelector('#st-say');
  let prec=.6,wk=100,bond=true,earth=true,mode='fly',scr=true,ph=0,q=0,spark=0;
  function step(dt){ph+=dt;const inflow=mode==='fly'?prec*1.2:mode==='ref'?.8:0;const out=(mode==='ref'&&earth)?q*4:mode==='fly'?q*wk/100*1.4+(wk<100?q*.25:0):q*.05;
   q=Math.max(0,q+(inflow-out)*dt);spark=Math.max(0,spark-dt*2.5);
   if(mode==='fly'&&!bond&&Math.random()<dt*q*1.5)spark=1;if(mode==='ref'&&!earth&&q>1.2&&Math.random()<dt)spark=1}
  function noise(){if(mode!=='fly')return 0;return Math.min(1,Math.max(0,prec*(1-wk/100)*2.2+(bond?0:.35)))}
  function draw(){let s='';
   if(mode==='fly'||mode==='scr'){
    if(mode==='fly')for(let i=0;i<24*prec;i++){const x=(i*47+ph*160)%360,y=(i*29+ph*60)%200;s+=`<path d="M${360-x} ${y} l-6 3" style="stroke:var(--cold);opacity:.6"/>`}
    s+=`<path d="M40 100 Q60 86 110 86 L300 90 Q330 92 340 100 Q330 108 300 110 L110 114 Q60 114 40 100Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/>`;
    s+=`<path d="M150 112 L210 175 L245 175 L195 112Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><path d="M216 175 L245 175 L240 168 L214 168Z" style="fill:var(--line);stroke:var(--ink)"/><text class="lbl2" x="250" y="168">aileron</text>`;
    s+=`<path d="M226 168 L232 160" style="stroke:${bond?'var(--good)':'var(--bad)'};stroke-width:3${bond?'':';stroke-dasharray:2 3'}"/><text class="lbl2" x="60" y="196">${bond?'bond strap fitted':'bond strap MISSING'}</text>`;
    if(spark>0&&!bond)s+=`<path d="M226 168 l4 -5 l-3 0 l5 -6" style="stroke:#ffd24a;stroke-width:3"/>`;
    const n=7;for(let i=0;i<n;i++){const ok=i<Math.round(n*wk/100);const x=214+i*4.5,y=176;s+=`<line x1="${x}" y1="${y}" x2="${x+3}" y2="${y+10}" style="stroke:${ok?'var(--ink)':'var(--bad)'};stroke-width:2${ok?'':';opacity:.25'}"/>`;
     if(ok&&q>.2&&Math.sin(ph*20+i)>.6)s+=`<circle cx="${x+3}" cy="${y+11}" r="2" style="fill:#b48cff"/>`}
    s+=`<line x1="330" y1="92" x2="344" y2="84" style="stroke:var(--ink);stroke-width:2"/>`;
    const nz=noise();let p='';for(let i=0;i<=60;i++)p+=(i?'L':'M')+(20+i*2)+' '+(40+(Math.random()-.5)*nz*36+Math.sin(i/2)*3);
    s+=`<rect x="14" y="14" width="132" height="52" rx="6" style="fill:#0a0e13"/><path d="${p}" style="fill:none;stroke:#43d27a;stroke-width:1.5"/><text class="lbl2" x="80" y="78" text-anchor="middle">VHF audio</text>`;
    if(mode==='scr'){s=`<rect x="20" y="60" width="320" height="30" rx="14" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
     if(scr)for(let i=0;i<30;i++)s+=`<path d="M${24+i*10.5} 62 l8 26 M${32+i*10.5} 62 l-8 26" style="stroke:var(--mute)"/>`;
     s+=`<line x1="20" y1="75" x2="340" y2="75" style="stroke:#c07a2c;stroke-width:5"/><text class="lbl2" x="24" y="52">${scr?'braided screen (earthed)':'no screen'}</text>`;
     s+=`<line x1="20" y1="150" x2="340" y2="150" style="stroke:var(--hot);stroke-width:4"/><text class="lbl2" x="24" y="170">nearby AC wire</text>`;
     for(let i=0;i<5;i++)s+=`<path d="M${60+i*60} 140 q10 -20 0 -40" style="fill:none;stroke:var(--hot);opacity:${.3+.3*Math.sin(ph*6+i)};stroke-dasharray:3 3"/>`;
     const ind=scr?0:1;s+=`<text class="lbl" x="180" y="120" text-anchor="middle" style="fill:${ind?'var(--bad)':'var(--good)'}">${ind?'interference induced in the signal wire':'field stopped by the screen'}</text>`}
   }else{
    s+=`<path d="M30 110 Q50 96 100 96 L230 100 Q250 102 255 110 Q250 118 230 120 L100 124 Q50 124 30 110Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><circle cx="90" cy="150" r="12" style="fill:var(--ink)"/><circle cx="200" cy="150" r="12" style="fill:var(--ink)"/>`;
    s+=`<rect x="270" y="110" width="76" height="40" rx="5" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="308" y="134" text-anchor="middle">fuel truck</text><path d="M270 120 Q250 80 200 100" style="fill:none;stroke:var(--ink);stroke-width:5"/>`;
    s+=`<line x1="0" y1="164" x2="360" y2="164" style="stroke:var(--mute);stroke-width:2"/>`;
    if(earth)s+=`<path d="M150 120 Q160 150 170 164" style="fill:none;stroke:var(--good);stroke-width:3"/><text class="lbl2" x="130" y="186">earth cable (low resistance)</text>`;
    if(spark>0)s+=`<path d="M240 110 l8 -8 l-4 0 l8 -9" style="stroke:#ffd24a;stroke-width:4"/><text class="lbl" x="250" y="80" style="fill:var(--bad)">spark near fuel vapour!</text>`}
   f.innerHTML=s;
   k.innerHTML=mode==='fly'?`<div><small>Static charge</small><b>${Math.round(Math.min(1,q/2)*100)}<i>%</i></b></div><div><small>Wicks OK</small><b class="${wk<80?'dn':''}">${wk}<i>%</i></b></div><div><small>Radio noise</small><b class="${noise()>.3?'dn':''}">${noise()<.1?'none':noise()<.4?'some':'heavy'}</b></div>`
    :mode==='ref'?`<div><small>Charge difference</small><b class="${q>1?'dn':''}">${Math.round(Math.min(1,q/2)*100)}<i>%</i></b></div><div><small>Earth cable</small><b>${earth?'on':'off'}</b></div><div><small>Tyres</small><b>conduct.</b></div>`
    :`<div><small>Screen</small><b>${scr?'braided':'none'}</b></div><div><small>Pick-up</small><b class="${scr?'':'dn'}">${scr?'low':'high'}</b></div><div><small>Purpose</small><b>EMI</b></div>`;
   let m='';
   if(mode==='fly'){m=wk<100?`${100-wk}% of the wicks missing: the charge leaves in bursts from sharp edges: <b>crackling on VHF/HF</b>, worst in precipitation. `:'All wicks fitted: charge bleeds off quietly from the wick tips. ';if(!bond)m+='<span class="no">Bond strap missing</span>: the aileron is at a different potential: sparks across the hinge, more interference.'}
   else if(mode==='ref')m=earth?'Earth cable fitted: aircraft, truck and ground at the same potential, no spark.':'<span class="no">No earth cable</span>: charge from the fuel flow is not equalised; a spark can jump near the vapour, even with conductive tyres.';
   else m=scr?'The earthed braid catches the field of nearby wires: no interference induced in the signal wire.':'Without a screen, the changing field of the AC wire <b>induces</b> noise in the signal wire.';
   say.innerHTML=m}
  const c=root.querySelector('#st-c');
  const sM=U.seg(c,{label:'Show',opts:[['fly','In flight'],['ref','Refuelling'],['scr','Screened cable']],val:mode,on:v=>{mode=v;q=0}});
  const sP=U.slider(c,{label:'Precipitation',min:0,max:1,step:.1,val:prec,fmt:v=>v==0?'none':v<.5?'light':'heavy',on:v=>{prec=v}});
  const sW=U.slider(c,{label:'Static wicks serviceable',min:0,max:100,step:5,val:wk,fmt:v=>v+' %',on:v=>{wk=v}});
  const sB=U.seg(c,{label:'Aileron bond strap',opts:[['1','Fitted'],['0','Missing']],val:'1',on:v=>{bond=v==='1'}});
  const sE=U.seg(c,{label:'Refuelling earth cable',opts:[['1','Connected'],['0','Not connected']],val:'1',on:v=>{earth=v==='1'}});
  const sS=U.seg(c,{label:'Cable screen',opts:[['1','Braided'],['0','None']],val:'1',on:v=>{scr=v==='1'}});
  U.loop(dt=>{step(dt);draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   bond(){clr();sM.set('fly');sW.set(100);sP.set(.8);sB.set('1');L(()=>sB.set('0'),1500)},
   wicks(w){clr();sM.set('fly');sB.set('1');sP.set(.9);sW.set(100);if(w<100)L(()=>sW.to(w,2000),1000)},
   refuel(){clr();sM.set('ref');sE.set('1');L(()=>sE.set('0'),2500)},
   screen(){clr();sM.set('scr');sS.set('1');L(()=>sS.set('0'),2500)}
  };
 }
});
}
