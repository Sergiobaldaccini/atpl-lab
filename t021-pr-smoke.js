/* 021-12-01 \u00b7 Smoke detectors: optical (light scattering in a labyrinth chamber, the light source shielded from the
   photocell; smoke scatters light onto it), ionisation (alpha source ionises the air, smoke lowers the ion current).
   Locations: cargo holds, lavatories, avionics bays, crew rests (engines/APU use fire/overheat detectors).
   Cargo smoke -> red master warning + aural; lavatory smoke -> cabin alerts. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'pr-smoke',subj:'021',sub:'021-12-01',n:1,
 title:'Smoke detectors: optical and ionisation',
 short:'Optical: smoke scatters light onto a shielded photocell; ionisation: smoke reduces the ion current; fitted in cargo, lavatories, avionics bays and crew rests',
 weight:'~5%',
 expl:'A smoke detector sucks or lets cabin air into a small dark chamber. In the <b>optical</b> type a light shines across a <b>labyrinth</b>: the photocell is placed out of the beam, <b>shielded</b> from the source. Clean air: no light reaches it. Smoke particles <b>reflect and scatter</b> the light onto the cell, its signal rises and the alarm trips. In the <b>ionisation</b> type a tiny radioactive source makes the air conduct; smoke particles catch the ions and the <b>current drops</b>. Smoke detectors sit where people cannot see a fire: <b>cargo holds, lavatories, avionics bays, crew rests</b>. Engines and the APU use fire/overheat loops instead. Cargo smoke is a <b>red warning</b> with an aural alert on the flight deck.',
 traps:[
  {q:'Optical smoke detector: smoke particles reflect and scatter light onto a photoelectric cell that is normally shielded from the light source (labyrinth type).',
   a:'<span class="no">Trap:</span> \u201cparticles are charged\u201d, \u201cvisible through lenses\u201d, \u201csmoke refracts the light away from the sensor\u201d.',
   show:s=>s.run('opt')},
  {q:'Ionisation smoke detector: works on a change of current: smoke reduces the ionisation current between the electrodes. It detects smoke, not heat.',
   a:'<span class="no">Trap:</span> \u201cchange of voltage\u201d, \u201cdetects over-temperature\u201d, \u201cscattering light\u201d.',
   show:s=>s.run('ion')},
  {q:'Smoke detectors are fitted in cargo compartments, lavatories, avionics/electronic bays and crew rest areas. Engines and APU compartments use fire detection loops.',
   a:'<span class="no">Trap:</span> lists that include engines or the APU bay.',
   show:s=>s.run('opt')},
  {q:'Cargo smoke in flight: red master warning with its aural alert, plus the cargo fire/smoke light (then arm and discharge the cargo extinguisher).',
   a:'<span class="no">Trap:</span> \u201cmaster caution\u201d, \u201cno flight-deck indication\u201d, \u201cadvisory only\u201d.',
   show:s=>s.run('opt')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="sm-f" viewBox="0 0 360 200" role="img" aria-label="Smoke detector chamber"></svg></div>
  <div class="kv" id="sm-k"></div><p class="say" id="sm-say"></p><div class="ctls" id="sm-c"></div>`;
  const f=root.querySelector('#sm-f'),k=root.querySelector('#sm-k'),say=root.querySelector('#sm-say');
  let typ='opt',smoke=0,ph=0;const P=[];for(let i=0;i<40;i++)P.push([Math.random(),Math.random(),Math.random()]);
  function draw(dt){ph+=dt;let s='';const n=Math.round(smoke/100*40),alarm=smoke>35;
   s+=`<rect x="40" y="30" width="220" height="120" rx="10" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="150" y="22" text-anchor="middle">${typ==='opt'?'dark labyrinth chamber':'ionisation chamber'}</text>`;
   if(typ==='opt'){
    s+=`<rect x="48" y="80" width="20" height="16" rx="3" style="fill:#f2b630"/><text class="lbl2" x="58" y="112" text-anchor="middle" style="font-size:9px">LED</text>`;
    s+=`<path d="M68 88 H250" style="stroke:#f2b630;stroke-width:6;opacity:.5"/><rect x="250" y="80" width="8" height="16" style="fill:var(--ink)"/><text class="lbl2" x="240" y="74" text-anchor="end" style="font-size:9px">beam trap</text>`;
    s+=`<rect x="150" y="40" width="40" height="14" rx="3" style="fill:var(--pt)"/><text class="lbl2" x="200" y="51" style="font-size:9px">photocell</text><rect x="140" y="56" width="60" height="6" style="fill:var(--ink)"/><text class="lbl2" x="205" y="64" style="font-size:9px">shield</text>`;
    for(let i=0;i<n;i++){const p=P[i],x=80+((p[0]+ph*.05*(1+p[2]))%1)*160,y=70+p[1]*50;s+=`<circle cx="${x}" cy="${y}" r="3" style="fill:var(--mute)"/>`;
     if(Math.abs(y-88)<14&&i%2===0)s+=`<path d="M${x} ${y} L${Math.min(185,Math.max(155,x))} 54" style="stroke:#f2b630;stroke-width:1.5;opacity:.8"/>`}
   }else{
    s+=`<rect x="60" y="45" width="10" height="90" style="fill:var(--hot)"/><rect x="230" y="45" width="10" height="90" style="fill:var(--cold)"/><text class="lbl2" x="65" y="146" text-anchor="middle" style="font-size:9px">+</text><text class="lbl2" x="235" y="146" text-anchor="middle" style="font-size:9px">\u2212</text>`;
    const ions=Math.round(30*(1-smoke/110));for(let i=0;i<ions;i++){const p=P[i],x=75+((p[0]+ph*.25)%1)*150,y=50+p[1]*80;s+=`<circle cx="${x}" cy="${y}" r="2.5" style="fill:var(--cold)"/>`}
    for(let i=0;i<n;i++){const p=P[i],x=80+((p[2]+ph*.03)%1)*140,y=55+p[0]*70;s+=`<circle cx="${x}" cy="${y}" r="4" style="fill:var(--mute);opacity:.7"/>`}
    s+=`<text class="lbl2" x="150" y="140" text-anchor="middle" style="font-size:9px">alpha source ionises the air \u2192 ion current</text>`}
   s+=`<rect x="276" y="60" width="72" height="34" rx="6" style="fill:${alarm?'var(--bad)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="312" y="81" text-anchor="middle" style="fill:${alarm?'#fff':'var(--mute)'};font-weight:600">SMOKE</text>`;
   s+=`<text class="lbl2" x="20" y="180">fitted in: cargo \u00b7 lavatories \u00b7 avionics bay \u00b7 crew rest</text><text class="lbl2" x="20" y="194" style="font-size:9px">(engines and APU: fire/overheat loops instead)</text>`;
   f.innerHTML=s;
   const sig=typ==='opt'?(smoke*1.0).toFixed(0)+'%':(100-smoke*.8).toFixed(0)+'%';
   k.innerHTML=`<div><small>${typ==='opt'?'Photocell light':'Ion current'}</small><b class="${alarm?'dn':''}">${sig}</b></div><div><small>Smoke</small><b>${Math.round(smoke)}<i>%</i></b></div><div><small>Alarm</small><b class="${alarm?'dn':''}">${alarm?'SMOKE':'none'}</b></div>`;
   say.innerHTML=typ==='opt'?(smoke<5?'Clean air: the beam goes straight into the trap; the shielded photocell sees <b>nothing</b>.':`Smoke particles <b>scatter</b> light around the shield onto the photocell: signal ${alarm?'over the alarm level: <b>SMOKE</b> (cargo: red warning + aural).':'rising\u2026'}`):(smoke<5?'Clean air is ionised and a small steady <b>current</b> flows between the plates.':`Smoke particles capture ions: the <b>current drops</b>${alarm?' below the alarm level: <b>SMOKE</b>.':'\u2026'}`)}
  const c=root.querySelector('#sm-c');
  const sT=U.seg(c,{label:'Detector type',opts:[['opt','Optical (photoelectric)'],['ion','Ionisation']],val:'opt',on:v=>{typ=v}});
  const sS=U.slider(c,{label:'Smoke in the air',min:0,max:100,val:0,fmt:v=>v+'%',on:v=>{smoke=v}});
  U.loop(draw);
  return{run(t){sT.set(t);sS.set(0);U.later(()=>sS.to(70,2500),600)}};
 }
});
}
