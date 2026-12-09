/* 021-07-01 \u00b7 Pneumatic de-icing boots (inflatable tubes, bleed air from the engine compressor, sequenced few-second
   inflations, vacuum holds them flat, de-icing only) and fluid (weeping wing) systems. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'i-boots',subj:'021',sub:'021-07-01',n:2,
 title:'De-icing boots and fluid systems',
 short:'Rubber boots inflate in sequence with compressed air to crack the ice off; de-icing only; fluid (weeping wing) systems',
 weight:'~20%',
 expl:'Many turboprops and light twins use <b>pneumatic de-icing boots</b>: rubber strips glued on the leading edges with <b>tubes inside</b>. Normally a <b>vacuum</b> holds them flat. When the crew selects them (with ice already present), a timer sends <b>compressed air</b> (bleed air from the engine compressor, or an engine-driven pump) into the tubes in a <b>sequence</b>, each for a few seconds. The boot swells, the ice shell <b>cracks</b> and the airflow blows it away. The boot does nothing until it inflates, so it is a <b>de-icing</b> device only. Some aircraft use a <b>fluid system</b> instead: glycol is pumped out through tiny holes in porous leading-edge panels (\u201cweeping wing\u201d).',
 traps:[
  {q:'Pneumatic boots are de-icing devices only: they remove ice that has formed, by mechanical expansion. They do not prevent it.',
   a:'<span class="no">Trap:</span> \u201canti-icing and de-icing\u201d, \u201chot air melts the ice\u201d, \u201cengine oil\u201d. The air in the boot is not there to heat anything.',
   show:s=>s.cycle()},
  {q:'The boots are inflated with compressed air (bleed air) in a timed, alternating sequence, each tube for a few seconds, then deflated and held flat by vacuum.',
   a:'Not more than ten times per second, and not continuously. They are triggered from the flight deck once ice is visible.',
   show:s=>s.cycle()},
  {q:'Fluid ice protection (where installed) is mainly used on wing leading edges (and propellers/windscreens of smaller aircraft): fluid seeps out through a porous surface.',
   a:'It is pumped out, not sucked in.',
   show:s=>s.fluid()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ib-f" viewBox="0 0 360 200" role="img" aria-label="Leading edge with de-icing boot"></svg></div>
  <div class="kv" id="ib-k"></div><p class="say" id="ib-say"></p><div class="ctls" id="ib-c"></div>`;
  const f=root.querySelector('#ib-f'),k=root.querySelector('#ib-k'),say=root.querySelector('#ib-say');
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  let mode='boot',icing=true,ice=0,cyc=-1,tc=0,inf=[0,0,0],shed=0,flu=false,ph=0,cracked=false;
  function step(dt){
   if(icing&&!(mode==='fluid'&&flu))ice=Math.min(1,ice+dt*.05);
   if(mode==='fluid'&&flu)ice=Math.max(0,ice-dt*.15);
   const tgt=[0,0,0];
   if(cyc>=0&&mode==='boot'){tc+=dt;const ph2=Math.floor(tc/2);if(ph2===0)tgt[1]=1;else if(ph2===1){tgt[0]=1;tgt[2]=1}else if(tc>5){cyc=-1}
    if(ph2<=1&&ice>.15)cracked=true}
   inf=inf.map((v,i)=>v+(tgt[i]-v)*Math.min(1,dt*6));
   if(cracked&&cyc<0){shed=1;ice=Math.max(0,ice*.1);cracked=false}
   shed=Math.max(0,shed-dt*.7)}
  function draw(){
   let s='';
   if(icing)for(let i=0;i<7;i++){const y=50+i*18,x=(ph*90+i*40)%130;s+=`<circle cx="${x}" cy="${y}" r="2" style="fill:var(--cold)"/>`}
   s+=`<path d="M350 60 H190 Q130 60 130 105 Q130 150 190 150 H350" style="fill:var(--card);stroke:var(--ink);stroke-width:3"/>`;
   if(mode==='boot'){
    // three spanwise tubes seen in section: upper, nose, lower
    const tubes=[[150,78],[132,105],[150,132]];
    tubes.forEach(([x,y],i)=>{const r=4+inf[i]*8;s+=`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*1.1}" style="fill:${inf[i]>.3?'var(--ip)':'#333'};fill-opacity:.85"/>`});
    s+=`<text class="lbl2" x="200" y="100">rubber boot, tubes inside</text><text class="lbl2" x="200" y="114">${cyc>=0?'inflating in sequence':'held flat by vacuum'}</text>`;
   }else{
    for(let i=0;i<9;i++){const a=(-70+i*17.5)*Math.PI/180;s+=`<circle cx="${190-58*Math.cos(a)}" cy="${105+45*Math.sin(a)}" r="1.8" style="fill:var(--pt)"/>`}
    if(flu)s+=`<path d="M132 105 Q132 70 190 64 M132 105 Q132 140 190 146" style="fill:none;stroke:var(--pt);stroke-width:3;opacity:.6"/>`;
    s+=`<text class="lbl2" x="200" y="100">porous panel</text><text class="lbl2" x="200" y="114">${flu?'glycol fluid seeping out':'pump off'}</text>`;
   }
   if(ice>0){const t=3+ice*20,cr=cracked?'stroke-dasharray:3 2':'';s+=`<path d="M195 60 Q126 ${58-ice*4} ${128-t} 105 Q126 ${152+ice*4} 195 150 L195 146 Q134 146 132 105 Q134 64 195 64Z" style="fill:#bfe6ff;stroke:var(--cold);${cr}"/>`}
   if(shed>0)for(let i=0;i<5;i++)s+=`<rect x="${140+(1-shed)*200+i*12}" y="${70+i*15+(1-shed)*20}" width="8" height="5" style="fill:#bfe6ff;opacity:${shed}" transform="rotate(${i*30} ${140+i*12} ${70+i*15})"/>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Ice thickness</small><b class="${ice>.4?'dn':''}">${(ice*12).toFixed(0)}<i>mm</i></b></div><div><small>${mode==='boot'?'Boot':'Fluid'}</small><b>${mode==='boot'?(cyc>=0?'CYCLING':'flat'):(flu?'ON':'OFF')}</b></div><div><small>Type</small><b>${mode==='boot'?'de-ice':'fluid'}</b></div>`;
   say.innerHTML=mode==='fluid'?(flu?'Fluid seeps out of the porous leading edge, mixes with the water and lowers its freezing point: ice cannot stick.':'Fluid system off: ice builds up.')
    :cyc>=0?'Compressed air inflates the tubes <b>in sequence</b> (centre, then upper and lower) for a few seconds: the ice shell cracks.'
    :shed>0?'The cracked ice is blown away by the airflow; the boot deflates and the vacuum holds it flat again.'
    :ice>.15?'Ice has formed on the flat boot: the boot did <b>not</b> prevent it. Now select a de-ice cycle.':'Boot flat (vacuum). Ice is starting to form.'}
  const c=root.querySelector('#ib-c');
  const sM=U.seg(c,{label:'System',opts:[['boot','Pneumatic boots'],['fluid','Fluid (weeping wing)']],val:'boot',on:v=>{mode=v;cyc=-1}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn red">Boots: one de-ice cycle</button>';c.appendChild(bt);
  const go=()=>{if(mode!=='boot'){sM.set('boot')}cyc=0;tc=0};bt.firstChild.addEventListener('click',go);
  const sF=U.seg(c,{label:'Fluid pump',opts:[['0','Off'],['1','On']],val:'0',on:v=>{flu=v==='1';if(flu&&mode!=='fluid')sM.set('fluid')}});
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  const base=()=>{clr();sM.set('boot');sF.set('0');ice=0;cyc=-1;cracked=false;shed=0};
  return{
   cycle(){base();L(go,7000)},
   fluid(){base();sM.set('fluid');L(()=>sF.set('1'),5000)}
  };
 }
});
}
