/* 021-12-02 \u00b7 Engine fire warning and extinguishing on a twin: red ENG FIRE light in the handle + red master warning +
   continuous bell; pulling the handle closes fuel (LP/HP), bleed, hydraulic shut-off, trips the generator (GCR+GCB) and
   arms the bottle squibs; discharge is a manual crew action: an electrically fired cartridge (squib) ruptures the bottle
   seal; two bottles cross-fed = two discharges per engine (CS-25); agent halon (chemical chain-breaking). Generic. */
{
const U=ATPL.U;
ATPL.add({id:'pr-ext',subj:'021',sub:'021-12-02',n:2,
 title:'Engine fire warning, fire handle and extinguishers',
 short:'Fire = red light in the handle + red master warning + continuous bell; pulling the handle isolates the engine and arms the bottles; the crew fires a squib to discharge; two shots per engine',
 weight:'~30%',
 expl:'An engine fire gives a <b>red light in that engine\u2019s fire handle</b>, a red <b>master warning</b> and a <b>continuous bell</b> (one visual warning per engine, one common bell). Pulling (or turning) the <b>fire handle</b> isolates the engine: it closes the <b>fuel</b> shut-off valves, the <b>bleed</b> and <b>hydraulic</b> shut-off valves, trips the <b>generator</b>, and <b>arms</b> the extinguisher bottles for that engine. Nothing is discharged yet. The crew then <b>discharges</b> a bottle: an electrically fired <b>cartridge (squib)</b> ruptures a seal in the bottle head and the agent (usually <b>halon</b>, which stops the chemical chain reaction of the fire) floods the nacelle. On a twin the two bottles are <b>cross-connected</b>: each engine can receive <b>two discharges</b>. Discharge is always a <b>pilot action</b>, never automatic.',
 traps:[
  {q:'Engine fire indication: red light in the fire handle/switch of that engine, red master warning and a continuous bell. Visual warning for each engine, aural alert common to all.',
   a:'<span class="no">Trap:</span> amber light, beeper, master caution, \u201crise in EGT\u201d, \u201caural only\u201d.',
   show:s=>s.fire(1)},
  {q:'Pulling the fire handle: closes the fuel (LP/HP) valves, the bleed-air and hydraulic shut-off valves, de-energises the generator (GCR and GCB open) and arms the extinguisher squibs. It does NOT discharge the agent.',
   a:'<span class="no">Trap:</span> \u201cimmediate discharge\u201d, \u201copens the bleed valves\u201d, \u201cbleed valves stay where they are\u201d. The engine must be shut down: the bottles cannot put out a fire in a running engine.',
   show:s=>s.pull(1)},
  {q:'Discharge: manual, by the flight crew. An electrically fired cartridge (squib) ruptures the seal in the bottle head. The button you press selects the BOTTLE; the agent goes to the engine whose handle was pulled.',
   a:'<span class="no">Trap:</span> \u201cautomatic when a fire is detected\u201d, \u201cbleed-driven pump\u201d, \u201cspring plunger with safety pin\u201d. Right engine handle pulled + bottle 1 button = bottle 1 into engine 2.',
   show:s=>s.cross()},
  {q:'CS-25: two discharges for each engine installation (twin: two cross-fed bottles; four-engine: eight discharges in total). Halon works mainly by breaking the chemical chain reaction of the fire, not by cooling.',
   a:'<span class="no">Trap:</span> \u201cone per engine\u201d, \u201ctwo per fire zone\u201d, \u201chalon works by cooling through a venturi\u201d. Fire still burning after the first shot: fire the second bottle.',
   show:s=>s.two()},
  {q:'First action after an engine fire warning (in flight): confirm the warning, then follow the drill: thrust lever idle, fuel off, pull the handle, discharge, second shot if the fire persists.',
   a:'The handle isolates; the bottle extinguishes. Never discharge first and isolate later.',
   show:s=>s.drill()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fx-f" viewBox="0 0 360 230" role="img" aria-label="Engine fire extinguishing"></svg></div>
  <div class="kv" id="fx-k"></div><p class="say" id="fx-say"></p><div class="ctls" id="fx-c"></div>`;
  const f=root.querySelector('#fx-f'),k=root.querySelector('#fx-k'),say=root.querySelector('#fx-say');
  let fire=[0,0],pulled=[0,0],bot=[1,1],into=[0,0],flood=[0,0],ph=0,msgx='',hits=[0,0];
  function step(dt){for(let e=0;e<2;e++){flood[e]=Math.max(0,flood[e]-dt*.35);
    if(fire[e]>0&&flood[e]>.5&&pulled[e]){fire[e]=Math.max(0,fire[e]-dt*(hits[e]>=2?1.2:.35));if(hits[e]===1&&fire[e]<.45&&fire[e]>0&&flood[e]<.6)fire[e]=.45}}}
  function draw(dt){ph+=dt;step(dt);let s='';
   const eng=(x,e)=>{const on=fire[e]>0;let g=`<rect x="${x}" y="20" width="120" height="56" rx="20" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl" x="${x+60}" y="15" text-anchor="middle">ENG ${e+1}</text>`;
    if(on){for(let i=0;i<5;i++){const fx=x+25+i*18,fh=10+fire[e]*22*(0.7+0.3*Math.sin(ph*9+i*2));g+=`<path d="M${fx-7} 70 Q${fx} ${70-fh*1.6} ${fx+7} 70 Z" style="fill:var(--hot);opacity:.85"/>`}}
    if(flood[e]>0)g+=`<rect x="${x+4}" y="24" width="112" height="48" rx="18" style="fill:var(--cold);opacity:${flood[e]*.45}"/>`;
    const v=pulled[e];g+=`<text class="lbl2" x="${x+60}" y="${on?44:52}" text-anchor="middle" style="font-size:9px">${v?'fuel \u00b7 bleed \u00b7 hyd \u00b7 gen OFF':'running'}</text>`;return g};
   s+=eng(10,0)+eng(230,1);
   // bottles
   const bt=(x,b)=>`<rect x="${x}" y="110" width="40" height="56" rx="16" style="fill:${bot[b]?'var(--bad)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="${x+20}" y="142" text-anchor="middle" style="fill:${bot[b]?'#fff':'var(--mute)'};font-weight:600">BTL ${b+1}</text><text class="lbl2" x="${x+20}" y="180" text-anchor="middle" style="font-size:9px">${bot[b]?'full':'empty'}</text>`;
   s+=bt(120,0)+bt(200,1);
   const pipe=(d,on)=>`<path d="${d}" style="fill:none;stroke:${on?'var(--cold)':'var(--line)'};stroke-width:${on?4:2};${on?`stroke-dasharray:6 5;stroke-dashoffset:${-ph*30}`:''}"/>`;
   s+=pipe('M140 110 V96 H70 V76',into[0]===1&&flood[0]>.2)+pipe('M140 110 V100 H290 V76',into[0]===2&&flood[1]>.2);
   s+=pipe('M220 110 V92 H80 V76',into[1]===1&&flood[0]>.2)+pipe('M220 110 V88 H280 V76',into[1]===2&&flood[1]>.2);
   s+=`<text class="lbl2" x="180" y="200" text-anchor="middle" style="font-size:9px">each bottle can go to either engine (squib per outlet)</text>`;
   // handles
   const hd=(x,e)=>{const lit=fire[e]>0;return`<rect x="${x}" y="${pulled[e]?118:126}" width="74" height="30" rx="6" style="fill:${lit?'var(--bad)':'var(--card)'};stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="${x+37}" y="${pulled[e]?137:145}" text-anchor="middle" style="fill:${lit?'#fff':'var(--ink)'};font-weight:600">FIRE ${e+1}</text><text class="lbl2" x="${x+37}" y="170" text-anchor="middle" style="font-size:9px">${pulled[e]?'PULLED: armed':'handle in'}</text>`};
   s+=hd(14,0)+hd(272,1);
   const any=fire[0]>0||fire[1]>0,bl=Math.floor(ph*3)%2===0;
   s+=`<rect x="60" y="208" width="110" height="20" rx="5" style="fill:${any&&bl?'var(--bad)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="115" y="222" text-anchor="middle" style="fill:${any&&bl?'#fff':'var(--mute)'};font-weight:600">MASTER WARNING</text>`;
   s+=`<text class="lbl2" x="190" y="222" style="fill:${any?'var(--bad)':'var(--mute)'};font-weight:600">${any?'\u266a continuous bell':'bell silent'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>ENG 1</small><b class="${fire[0]>0?'dn':''}">${fire[0]>0?'FIRE':'no fire'}</b></div><div><small>ENG 2</small><b class="${fire[1]>0?'dn':''}">${fire[1]>0?'FIRE':'no fire'}</b></div><div><small>Bottles</small><b>${bot[0]+bot[1]}<i>/2 full</i></b></div>`;
   let m=msgx;if(!m){if(!any)m='No fire. Each handle isolates its own engine; the two bottles are shared.';
    else if(!pulled[0]&&fire[0]||!pulled[1]&&fire[1])m='Fire warning: <b>red light in the handle</b>, red master warning, continuous bell. Next: pull the handle of the engine on fire.';
    else m='Handle pulled: engine isolated and squibs <b>armed</b>, but <b>nothing discharged yet</b>. Press a bottle button.'}
   say.innerHTML=m}
  const c=root.querySelector('#fx-c');
  const b1=document.createElement('div');b1.className='seg';b1.innerHTML='<button type="button" class="btn red">Fire in ENG 1</button><button type="button" class="btn red">Fire in ENG 2</button>';c.appendChild(b1);
  const b2=document.createElement('div');b2.className='seg';b2.innerHTML='<button type="button" class="btn">Pull FIRE 1</button><button type="button" class="btn">Pull FIRE 2</button>';c.appendChild(b2);
  const b3=document.createElement('div');b3.className='seg';b3.innerHTML='<button type="button" class="btn">DISCH bottle 1</button><button type="button" class="btn">DISCH bottle 2</button><button type="button" class="btn">Reset</button>';c.appendChild(b3);
  const [f1,f2]=b1.querySelectorAll('button'),[p1,p2]=b2.querySelectorAll('button'),[d1,d2,rs]=b3.querySelectorAll('button');
  const reset=()=>{fire=[0,0];pulled=[0,0];bot=[1,1];into=[0,0];flood=[0,0];hits=[0,0];msgx=''};
  f1.addEventListener('click',()=>{fire[0]=1});f2.addEventListener('click',()=>{fire[1]=1});
  p1.addEventListener('click',()=>{pulled[0]=1});p2.addEventListener('click',()=>{pulled[1]=1});
  const dis=b=>{if(!bot[b]){msgx='That bottle is already empty.';U.later(()=>msgx='',2500);return}
   const e=pulled[1]&&!pulled[0]?1:pulled[0]&&!pulled[1]?0:pulled[0]?0:-1;
   if(e<0){msgx='<span class="no">Nothing armed</span>: no handle pulled, so the squib circuit is not armed and the bottle stays full.';U.later(()=>msgx='',3000);return}
   bot[b]=0;into[b]=e+1;flood[e]=1;hits[e]++;msgx=`Squib fired: <b>bottle ${b+1}</b> discharged into <b>ENG ${e+1}</b> (the engine whose handle is pulled).${hits[e]>=2?' Second shot: fire out.':''}`;U.later(()=>msgx='',4500)};
  d1.addEventListener('click',()=>dis(0));d2.addEventListener('click',()=>dis(1));rs.addEventListener('click',reset);
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   fire(e){clr();reset();L(()=>{fire[e-1]=1},600)},
   pull(e){clr();reset();fire[e-1]=1;L(()=>{pulled[e-1]=1},1500);L(()=>{msgx='Handle pulled: fuel, bleed, hydraulics and generator of ENG '+e+' cut off, squibs armed. The fire still burns: <b>no agent has been discharged</b>.'},1600)},
   cross(){clr();reset();fire[1]=1;L(()=>{pulled[1]=1},1000);L(()=>d1.click(),2500)},
   two(){clr();reset();fire[0]=1;pulled[0]=1;L(()=>d1.click(),800);L(()=>d2.click(),4800)},
   drill(){clr();reset();fire[0]=1;L(()=>{msgx='1. Confirm the warning (which engine?). 2. Thrust lever idle, fuel control off.'},500);L(()=>{pulled[0]=1;msgx='3. Pull the FIRE 1 handle: engine isolated, bottles armed.'},2600);L(()=>{msgx='';d1.click()},4600)}
  };
 }
});
}
