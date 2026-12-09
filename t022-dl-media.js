/* 022-10-01 \u00b7 Datalink chain and media: MCDU/DCDU (HMI) -> CMU/ATSU (router) -> VHF / HF / SATCOM radios -> ground network
   -> ATC or AOC. Uplink = ground to aircraft, downlink = aircraft to ground. VHF: line of sight; HF: long range, reflected by
   the ionosphere, variable quality, slowest; SATCOM: L-band (UHF range) via satellites, no line-of-sight limit to the ground and
   no ionospheric fading; geostationary satellites are not visible near the poles (above ~80 deg). ACARS carries AOC and ATC. */
{
const U=ATPL.U;
ATPL.add({id:'dl-media',subj:'022',sub:'022-10-01',n:1,
 title:'Datalink: uplink/downlink, ACARS, VHF/HF/SATCOM',
 short:'MCDU/DCDU, CMU/ATSU, which radio works where, uplink vs downlink, ACARS for AOC + ATC, D-ATIS, benefits',
 weight:'~55%',
 expl:'Datalink sends <b>text/data</b> instead of voice. On board, the crew types on the <b>MCDU</b> (or reads ATC messages on a dedicated <b>DCDU</b>); the <b>CMU</b> (Communication Management Unit, or ATSU on Airbus) is the router that picks the best radio: <b>VHF</b> (fast, but line of sight), <b>HF</b> (very long range bouncing off the ionosphere, poorer and variable quality) or <b>SATCOM</b> (via satellite, no line-of-sight limit, not affected by the ionosphere). <b>Uplink</b> = ground to aircraft, <b>downlink</b> = aircraft to ground. <b>ACARS</b> carries most messages, for both the airline (<b>AOC</b>) and ATC.',
 traps:[
  {q:'D-ATIS = ATIS received by datalink. Requesting it: the aircraft sends a DOWNLINK (request) and receives an UPLINK (the ATIS).',
   a:'Uplink: from the ground station to the aircraft. Downlink: from the aircraft to the ground. Not aircraft-to-aircraft, not cockpit-to-cabin.',
   show:s=>s.atis()},
  {q:'The CMU/ATSU is connected to the MCDU and to the VHF, HF and SATCOM radios. It is NOT connected to EGPWS, the flight director or the audio control panel.',
   a:'ATSU functions: manage the HMI and select the appropriate ATC centre/medium for datalink. Not engine thrust, not EGPWS warnings.',
   show:s=>s.chain()},
  {q:'HF: usable in remote areas, AFFECTED by the ionosphere, LOWER quality than SATCOM. SATCOM: no line-of-sight limitation and no ionospheric variation; frequency band in the UHF range (L-band).',
   a:'VHF: line of sight only, so not over oceans far from land. All three (VHF, HF, SATCOM) are used for ATS datalink.',
   show:s=>s.ocean()},
  {q:'Polar areas: geostationary satellites sit over the equator and are below the horizon near the poles, so HF is the classic answer for polar voice communication.',
   a:'Note: low-orbit constellations (e.g. Iridium) now cover the poles; exam questions about \u201cgeostationary\u201d SATCOM expect HF.',
   show:s=>s.polar()},
  {q:'Main benefit of datalink: it reduces congestion on the voice frequencies and removes mishearing/interpretation errors. It does not eliminate voice in all situations.',
   a:'AOC (airline) uses datalink via ACARS for flight plan, weather, uplinked winds for the FMS, maintenance data.',
   show:s=>s.wind()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="dm-f" viewBox="0 0 360 240" role="img" aria-label="Datalink chain and radio links"></svg></div>
  <div class="kv" id="dm-k"></div><p class="say" id="dm-say"></p><div class="ctls" id="dm-c"></div>`;
  const f=root.querySelector('#dm-f'),k=root.querySelector('#dm-k'),say=root.querySelector('#dm-say');
  let pos='land',media='auto',pk=null,msg='',hl='',tt=0;
  const avail=()=>({vhf:pos==='land',hf:true,sat:pos!=='polar'});
  const chosen=()=>{const a=avail();if(media!=='auto')return a[media]?media:null;return a.vhf?'vhf':a.sat?'sat':'hf'};
  function send(dir,txt,after){const m=chosen();if(!m){msg='No link on that medium here \u2014 message not sent.';return}pk={dir,t:0,m,txt,after}}
  function draw(dt){tt+=dt;let s='';const a=avail(),m=chosen();
   // ground + ionosphere + satellite
   s+=`<path d="M0 150 Q180 135 360 150" style="fill:none;stroke:var(--line);stroke-width:2"/>`;
   s+=`<path d="M0 32 Q180 14 360 32" style="fill:none;stroke:var(--ip);stroke-width:1.5;stroke-dasharray:3 4"/><text class="lbl2" x="6" y="28">ionosphere</text>`;
   s+=pos==='polar'?`<text class="lbl2" x="250" y="12">satellite below horizon</text>`:`<rect x="292" y="4" width="22" height="12" rx="2" style="fill:var(--cold)"/><line x1="282" y1="10" x2="324" y2="10" style="stroke:var(--cold);stroke-width:3"/><text class="lbl2" x="232" y="14">GEO sat</text>`;
   // aircraft
   s+=`<g transform="translate(70,82)"><path d="M-22 0 L22 0 L28 -3 L22 -5 L-14 -5 L-22 -14 L-26 -14 L-20 -3 Z" style="fill:var(--ink)"/></g>`;
   // ground stations
   const gs=[['vhf',pos==='land'?150:340,'VHF stn'],['hf',300,'HF stn'],['sat',230,'Sat earth stn']];
   for(const [id,x,n] of gs){if(id==='vhf'&&pos!=='land'){s+=`<text class="lbl2" x="104" y="118">VHF stn out of range</text>`;continue}s+=`<path d="M${x-6} 146 L${x} 126 L${x+6} 146" style="fill:none;stroke:var(--mute);stroke-width:2"/><text class="lbl2" x="${x-22}" y="${id==='sat'?160:172}">${n}</text>`}
   const lk=(id,d,ok)=>`<path d="${d}" style="fill:none;stroke:${ok?(m===id?'var(--good)':'var(--mute)'):'var(--bad)'};stroke-width:${m===id?3:1.5};stroke-dasharray:${ok?'none':'4 4'};opacity:${ok?1:.6}"/>`;
   if(pos==='land')s+=lk('vhf','M80 82 L150 126',true);
   s+=lk('hf','M80 80 Q150 22 190 22 Q260 22 300 126',a.hf);
   if(pos!=='polar')s+=lk('sat','M80 78 L300 12 M300 12 L230 126',a.sat);
   // packet
   if(pk){pk.t+=dt/2.2;const p=Math.min(1,pk.t),u=pk.dir==='down'?p:1-p;const pts={vhf:[[80,82],[150,126]],hf:[[80,80],[190,22],[300,126]],sat:[[80,78],[300,12],[230,126]]}[pk.m];
    const seg=(pts.length-1)*u,i=Math.min(pts.length-2,Math.floor(seg)),r=seg-i;const x=pts[i][0]+(pts[i+1][0]-pts[i][0])*r,y=pts[i][1]+(pts[i+1][1]-pts[i][1])*r;
    s+=`<rect x="${x-14}" y="${y-8}" width="28" height="16" rx="4" style="fill:var(--hot)"/><text x="${x}" y="${y+4}" text-anchor="middle" style="font:700 10px Barlow;fill:#fff">${pk.dir==='down'?'DN':'UP'}</text>`;
    if(p>=1){const af=pk.after;pk=null;if(af)af()}}
   // onboard chain
   const ch=[['MCDU/DCDU',8],['CMU/ATSU',100],['VHF \u00b7 HF \u00b7 SATCOM',192]];
   ch.forEach(([n,x],i)=>{s+=`<rect x="${x}" y="194" width="${i==2?160:84}" height="34" rx="8" style="fill:${hl==='chain'?'var(--cold)':'var(--card)'};stroke:var(--line)"/><text x="${x+(i==2?80:42)}" y="216" text-anchor="middle" style="font:600 12px Barlow;fill:${hl==='chain'?'#fff':'var(--ink)'}">${n}</text>`;if(i<2)s+=`<path d="M${x+86} 211 l10 0" style="stroke:var(--mute);stroke-width:2"/>`});
   s+=`<text class="lbl2" x="8" y="188">on board: HMI \u2192 router \u2192 radios (not EGPWS, FD, ACP)</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Link used</small><b>${m?m.toUpperCase():'none'}</b></div><div><small>Quality</small><b>${m==='hf'?'variable':m?'steady':'\u2014'}</b></div><div><small>Range</small><b>${m==='vhf'?'LOS':m==='hf'?'global':m==='sat'?'no LOS':'\u2014'}</b></div>`;
   say.innerHTML=msg||'Move the aircraft and pick the medium; the CMU chooses automatically in AUTO.';
  }
  const c=root.querySelector('#dm-c');
  const sP=U.seg(c,{label:'Aircraft position',opts:[['land','Over land'],['ocean','Mid-ocean'],['polar','Polar']],val:'land',on:v=>{pos=v;msg=''}});
  const sM=U.seg(c,{label:'Medium',opts:[['auto','AUTO (CMU)'],['vhf','VHF'],['hf','HF'],['sat','SATCOM']],val:'auto',on:v=>{media=v;msg=''}});
  const b=document.createElement('button');b.className='btn';b.type='button';b.textContent='Request D-ATIS';c.appendChild(b);
  b.addEventListener('click',()=>{msg='Request sent: <b>downlink</b> (aircraft \u2192 ground)...';send('down','REQ',()=>{msg='ATIS coming back: <b>uplink</b> (ground \u2192 aircraft).';send('up','ATIS',()=>{msg='D-ATIS received: downlink out, uplink in.'})})});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hl='';pk=null};
  return{
   atis(){clr();sP.set('land');sM.set('auto');L(()=>b.click(),300)},
   chain(){clr();hl='chain';msg='MCDU/DCDU (human-machine interface) \u2192 CMU/ATSU (router) \u2192 VHF, HF, SATCOM.'},
   ocean(){clr();sP.set('ocean');sM.set('vhf');msg='Mid-ocean: <b>VHF out of range</b> (line of sight).';L(()=>{sM.set('hf');msg='HF: reaches via the <b>ionosphere</b>, quality variable.'},2500);L(()=>{sM.set('sat');msg='SATCOM: no line-of-sight limit, <b>steady</b> quality.'},5000)},
   polar(){clr();sP.set('polar');sM.set('sat');msg='Polar: the geostationary satellite is <b>below the horizon</b> \u2014 no SATCOM.';L(()=>{sM.set('auto');msg='AUTO picks <b>HF</b>.'},2500)},
   wind(){clr();sP.set('ocean');sM.set('auto');msg='AOC sends updated forecast winds to the FMS: an <b>uplink</b> on the MCDU.';L(()=>send('up','WIND'),400)}
  };
 }
});
}
