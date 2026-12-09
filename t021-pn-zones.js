/* 021-06-03 \u00b7 Cabin temperature control: packs set the mix-manifold temperature for the coldest zone demand,
   hot trim air (bleed air tapped before the packs) added per zone through trim valves, recirculation fans,
   zone/duct sensors and controller (auto) vs direct valve control (manual). Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'pn-zones',subj:'021',sub:'021-06-03',n:2,
 title:'Cabin temperature: mix manifold, trim air and recirculation',
 short:'Packs cool for the coldest zone, hot trim air warms each zone, recirculation fans, sensors and controller, auto vs manual',
 weight:'~10%',
 expl:'The packs deliver cold air into a <b>mix manifold</b>, where it is mixed with <b>recirculated</b> cabin air (filtered, blown by recirculation fans: this saves bleed air and fuel). Each <b>zone</b> (flight deck, forward cabin, aft cabin) wants a different temperature, but there is only one mix manifold. So the packs are told to cool enough for the <b>coldest</b> zone, and every other zone gets a little <b>hot trim air</b> (bleed air taken before the packs) added in its duct through its own <b>trim valve</b>. In <b>auto</b>, the controller compares the selected temperature with <b>zone and duct temperature sensors</b> and moves the valves. In <b>manual</b>, the pilot moves the valve directly.',
 traps:[
  {q:'Individual zone temperature is obtained by adding hot (trim) bleed air to the conditioned air coming from the mix manifold.',
   a:'<span class="no">Trap:</span> ram air, recirculated air only, avionics cooling air. Make one zone warmer and watch only its trim valve open.',
   show:s=>s.zone()},
  {q:'The packs are driven by the zone that needs the coldest air; the other zones are warmed with trim air.',
   a:'Lower the flight-deck selector below the others: the pack outlet goes down and the cabin trim valves open more.',
   show:s=>s.coldest()},
  {q:'Automatic temperature control = temperature selector + cabin (zone) and duct sensors + temperature controller modulating the valves.',
   a:'The selector alone does nothing: the controller needs the sensors to compare actual with selected temperature.',
   show:s=>s.auto()},
  {q:'If automatic control fails, the pilot selects manual and positions the temperature control valve directly to any required setting.',
   a:'<span class="no">Trap:</span> \u201cmanual is limited to full hot or full cold\u201d or \u201cthe system must be shut down\u201d. In manual nothing corrects for passenger heat: watch the zone drift.',
   show:s=>s.manual()},
  {q:'Recirculation fans return part of the cabin air to the mix manifold: less bleed air needed (fuel saving) and better cabin air circulation.',
   a:'Recirculated air is filtered and mixed with fresh pack air; it never replaces the fresh air completely.',
   show:s=>s.recirc()}
 ],
 build(root){
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  root.innerHTML=`<div class="fig eng"><svg id="zn-f" viewBox="0 0 360 230" role="img" aria-label="Zone temperature control"></svg></div>
  <div class="kv" id="zn-k"></div><p class="say" id="zn-say"></p><div class="ctls" id="zn-c"></div>`;
  const f=root.querySelector('#zn-f'),k=root.querySelector('#zn-k'),say=root.querySelector('#zn-say');
  const Z=[{n:'Flight deck',sel:22,t:22,load:.3},{n:'Fwd cabin',sel:24,t:24,load:1},{n:'Aft cabin',sel:24,t:24,load:1}];
  let mode='auto',rec=true,pax=1,manPack=10,ph=0,trims=[0,0,0],tip='';
  const TB=180;
  function step(dt){
   // each zone needs supply temp = sel - heatload
   const need=Z.map(z=>z.sel-(4+10*z.load*pax));
   let mix,pack;
   if(mode==='auto'){
    mix=Math.min(...need);
    pack=rec?(mix-.4*24)/.6:mix; // mix = .6 pack + .4 recirc (~24\u00b0C)
    pack=Math.max(-2,pack);mix=rec?.6*pack+.4*24:pack;
    trims=need.map(n=>Math.max(0,Math.min(1,(n-mix)/(TB-mix)*6)));
   }else{pack=manPack;mix=rec?.6*pack+.4*24:pack;}
   Z.forEach((z,i)=>{const sup=mix+trims[i]/6*(TB-mix);const eq=sup+4+10*z.load*pax;z.t+=(eq-z.t)*Math.min(1,dt*.6)});
   return{pack,mix}}
  let r={pack:10,mix:15};
  function draw(){
   const col=t=>t>26?'var(--hot)':t<20?'var(--cold)':'var(--good)';
   let s=`<path d="M14 70 Q14 30 60 30 H320 Q352 34 352 70 Q352 106 320 110 H60 Q14 110 14 70Z" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
   const xs=[[18,95],[95,225],[225,350]];
   Z.forEach((z,i)=>{const [a,b]=xs[i];s+=`<rect x="${a}" y="${i?34:40}" width="${b-a-4}" height="${i?72:60}" rx="8" style="fill:${col(z.t)};fill-opacity:.25"/><text class="lbl" x="${(a+b)/2}" y="64" text-anchor="middle">${z.n}</text><text class="lbl" x="${(a+b)/2}" y="84" text-anchor="middle" style="fill:${col(z.t)}">${z.t.toFixed(1)}\u00b0</text><text class="lbl2" x="${(a+b)/2}" y="100" text-anchor="middle">set ${z.sel}\u00b0</text>`;
    // duct from mix manifold
    const x=(a+b)/2;s+=`<line x1="${x}" y1="180" x2="${x}" y2="110" style="stroke:var(--cold);stroke-width:5;stroke-dasharray:8 6;stroke-dashoffset:${-(ph*25)%14}"/>`;
    // trim valve
    const tv=trims[i];s+=`<line x1="${x+14}" y1="150" x2="${x+4}" y2="140" style="stroke:var(--hot);stroke-width:${1+tv*6};opacity:${.3+tv*.7}"/><circle cx="${x+18}" cy="153" r="6" style="fill:${tv>.02?'var(--hot)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="${x+26}" y="150">${Math.round(tv*100)}%</text>`;
    s+=`<text class="lbl2" x="${x}" y="125" text-anchor="middle">sensor \u25cf</text>`});
   // trim air line
   s+=`<line x1="20" y1="160" x2="340" y2="160" style="stroke:var(--hot);stroke-width:3"/><text class="lbl2" x="20" y="174">hot trim air (bleed, before packs)</text>`;
   s+=`<rect x="40" y="182" width="280" height="18" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="180" y="195" text-anchor="middle">mix manifold ${Math.round(r.mix)}\u00b0C</text>`;
   s+=`<rect x="60" y="208" width="90" height="18" rx="5" style="fill:var(--cold);fill-opacity:.35;stroke:var(--ink)"/><text class="lbl2" x="105" y="221" text-anchor="middle">packs ${Math.round(r.pack)}\u00b0C</text>`;
   s+=`<rect x="210" y="208" width="100" height="18" rx="5" style="fill:${rec?'var(--good)':'var(--card)'};fill-opacity:.4;stroke:var(--ink)"/><text class="lbl2" x="260" y="221" text-anchor="middle">recirc fans ${rec?'ON':'OFF'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Pack outlet</small><b>${Math.round(r.pack)}<i>\u00b0C</i></b></div><div><small>Fresh air share</small><b>${rec?60:100}<i>%</i></b></div><div><small>Bleed used</small><b class="${rec?'':'dn'}">${rec?'normal':'higher'}</b></div>`;
   let m=tip||'';
   if(!m){if(mode==='manual')m='Manual: the controller and sensors are bypassed; you set the pack temperature valve yourself and nothing corrects for heat from passengers.';
    else m='Auto: packs cool for the zone that needs the coldest air; every other zone gets trim air until its sensor matches the selector.'}
   say.innerHTML=m}
  const c=root.querySelector('#zn-c');
  const sz=Z.map((z,i)=>U.slider(c,{label:z.n+' selector',min:18,max:30,step:1,val:z.sel,fmt:v=>v+' \u00b0C',on:v=>{z.sel=v;tip=''}}));
  const sPx=U.slider(c,{label:'Passengers on board (heat load)',min:0,max:100,step:10,val:100,fmt:v=>v+' %',on:v=>{pax=v/100}});
  const sM=U.seg(c,{label:'Temperature control',opts:[['auto','Auto'],['manual','Manual']],val:'auto',on:v=>{mode=v;if(v==='manual')trims=[0,0,0]}});
  const sMp=U.slider(c,{label:'Manual pack temperature valve',min:-2,max:30,step:1,val:manPack,fmt:v=>v+' \u00b0C',on:v=>{manPack=v;if(mode!=='manual')sM.set('manual')}});
  const sR=U.seg(c,{label:'Recirculation fans',opts:[['1','On'],['0','Off']],val:'1',on:v=>{rec=v==='1'}});
  U.loop(dt=>{ph+=dt;r=step(dt*3);draw()});
  const base=()=>{clr();sM.set('auto');sR.set('1');sPx.set(100);sz[0].set(22);sz[1].set(24);sz[2].set(24);tip=''};
  return{
   zone(){base();L(()=>{sz[2].set(28);tip='Aft cabin set warmer: only the <b>aft trim valve</b> opens more; packs and the other zones do not change.'},800)},
   coldest(){base();L(()=>{sz[0].set(18);tip='Flight deck now wants the coldest air: the <b>packs</b> go colder and the cabin trim valves open to keep the cabin zones where they were.'},800)},
   auto(){base();L(()=>{sPx.set(30);tip='Fewer passengers = less heat: the <b>zone sensors</b> see it and the controller opens the trim valves; temperatures stay at the selected values.'},800)},
   manual(){base();L(()=>{sM.set('manual');sMp.set(Math.round(r.pack))},600);L(()=>{sPx.set(20);tip='Manual: you set the valve, but nothing reacts when the heat load changes: the cabin drifts colder until you move the valve again.'},1500)},
   recirc(){base();L(()=>{sR.set('0');tip='Recirculation off: all the air must now come from the packs, so <b>more bleed air</b> (more fuel) is needed for the same ventilation.'},800)}
  };
 }
});
}
