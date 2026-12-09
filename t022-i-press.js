/* 022-01-01 \u00b7 Pressure sensors: aneroid capsule (low, absolute), bellows (medium, differential), Bourdon tube (high),
   remote transducer (electrical signal). Units psi / bar / hPa / inHg. Leaking MAP line reads ambient. Indicative ranges. */
{
const U=ATPL.U;
const S={
 cap:{n:'Aneroid capsule',min:10,max:40,u:'inHg',use:'manifold pressure (MAP) / altimeter: LOW pressure, ABSOLUTE (evacuated, sealed capsule)'},
 bel:{n:'Bellows',min:0,max:50,u:'psi',use:'MEDIUM pressure, often DIFFERENTIAL (two pressures, one each side): fuel, oil on light types'},
 bou:{n:'Bourdon tube',min:0,max:4000,u:'psi',use:'HIGH pressure: hydraulics, oxygen. A C-shaped tube that straightens'},
 trx:{n:'Remote transducer',min:0,max:4000,u:'psi',use:'Sensor near the fluid, ELECTRICAL signal to the cockpit display (large aircraft hydraulics)'}};
const toHpa=(v,u)=>u==='inHg'?v*33.8639:v*68.9476;
ATPL.add({id:'i-press',subj:'022',sub:'022-01-01',n:1,
 title:'Pressure sensors: capsule, bellows, Bourdon tube',
 short:'Capsule = low and absolute, bellows = medium and differential, Bourdon tube = high; 1 bar = 100 000 Pa = 14.5 psi; 3000 psi = about 200 bar',
 weight:'~13%',
 expl:'Pressure is a <b>force per unit area</b>. Instruments turn it into a movement. An <b>aneroid capsule</b> is a thin metal box with the air taken out and sealed: it measures <b>low, absolute</b> pressure (altimeter, manifold pressure). A <b>bellows</b> is a stack of capsules like an accordion, often fed with a pressure on each side: <b>medium</b> and <b>differential</b> pressure. A <b>Bourdon tube</b> is a C-shaped tube closed at one end: high pressure inside tries to <b>straighten</b> it and a linkage moves the pointer: <b>high</b> pressure (hydraulics, oxygen). On large aircraft the sensor is a <b>remote transducer</b> that sends an electrical signal to the display.',
 traps:[
  {q:'In order of increasing pressure: aneroid capsule (low) \u2192 bellows (medium) \u2192 Bourdon tube (high).',
   a:'<span class="no">Trap:</span> putting the Bourdon tube first, or calling the capsule a high-pressure sensor. Watch the range of each sensor.',
   show:s=>s.tour()},
  {q:'Aneroid capsule: evacuated and sealed, so it measures ABSOLUTE pressure; used for LOW pressures. A differential pressure needs a pressure on both sides (bellows, or an open capsule as in the ASI).',
   a:'<span class="no">Trap:</span> \u201ccapsule = differential\u201d or \u201cfor very high pressure\u201d.',
   show:s=>s.sel('cap',30)},
  {q:'Bourdon tube: a curved (C-shaped) tube sealed at one end that straightens when pressure rises. Large-aircraft hydraulic pressure is usually sensed by a remote transducer that sends an electrical signal.',
   a:'<span class="no">Trap:</span> \u201cbellows receiving a mechanical signal from a Bourdon tube\u201d, \u201ccapsule fed from the reservoir\u201d.',
   show:s=>s.bou()},
  {q:'Units: 1 bar = 100 000 Pa = 1000 hPa \u2248 14.5 psi. So 3000 psi \u2248 200 bar and 6000 psi \u2248 400 bar. ISA sea level 1013.25 hPa = 14.7 psi = 29.92 inHg.',
   a:'Divide psi by 14.5 to get bar. Set 3000 psi on the Bourdon tube and read the bar box.',
   show:s=>s.sel('bou',3000)},
  {q:'Manifold pressure gauge always reading atmospheric pressure (about 30 inHg) even at idle: leak in the gauge sensing line. Oil pressure suddenly zero with everything else normal and no vibration: most likely an indication fault (wiring/transmitter), not the pump.',
   a:'Cross-check other parameters before believing a single gauge.',
   show:s=>s.leak()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pp-f" viewBox="0 0 360 210" role="img" aria-label="Pressure sensor mechanism"></svg></div>
  <div class="kv" id="pp-k"></div><p class="say" id="pp-say"></p><div class="ctls" id="pp-c"></div>`;
  const f=root.querySelector('#pp-f'),k=root.querySelector('#pp-k'),say=root.querySelector('#pp-say');
  let typ='cap',pct=.4,leak=false,ph=0;
  const val=()=>{const d=S[typ];return d.min+(d.max-d.min)*pct};
  const sensed=()=>typ==='cap'&&leak?29.9:val();
  function draw(dt){ph+=dt;const d=S[typ],v=sensed(),q=(v-d.min)/(d.max-d.min);let s='';
   s+=`<text class="lbl" x="12" y="20">${d.n}</text>`;
   if(typ==='cap'){const h=26-q*16; // higher outside pressure squeezes the capsule
    s+=`<rect x="20" y="40" width="200" height="150" rx="10" style="fill:var(--bg);stroke:var(--mute);stroke-dasharray:5 4"/><text class="lbl2" x="28" y="56">case: manifold pressure${leak?' (line leaking!)':''}</text>`;
    s+=`<path d="M60 ${115-h} Q120 ${115-h-14} 180 ${115-h} L180 ${115+h} Q120 ${115+h+14} 60 ${115+h} Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="120" y="119" text-anchor="middle">vacuum</text>`;
    s+=`<path d="M120 ${115-h-7} V40" style="stroke:var(--ink);stroke-width:2"/>`;
    for(let i=0;i<6;i++){const a=i*60+ph*20;s+=`<circle cx="${120+80*Math.cos(a*Math.PI/180)}" cy="${115+55*Math.sin(a*Math.PI/180)}" r="3" style="fill:var(--cold)"/>`}
    if(leak)s+=`<path d="M220 80 h40" style="stroke:var(--cold);stroke-width:3"/><text class="lbl2" x="262" y="76" style="fill:var(--bad)">air leaks in</text>`;}
   else if(typ==='bel'){const L=60+q*80;
    s+=`<text class="lbl2" x="20" y="58">P1</text><path d="M20 110 H50" style="stroke:var(--cold);stroke-width:6"/>`;
    let z='M50 85';for(let i=0;i<8;i++){const x=50+L*(i+.5)/8,x2=50+L*(i+1)/8;z+=` L${x} 80 L${x2} 85`}z+=` V135`;for(let i=7;i>=0;i--){const x=50+L*(i+.5)/8,x2=50+L*i/8;z+=` L${x} 140 L${x2} 135`}z+='Z';
    s+=`<path d="${z}" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><path d="M${50+L} 110 H${50+L+40}" style="stroke:var(--ink);stroke-width:3"/>`;
    s+=`<rect x="20" y="64" width="240" height="92" rx="8" style="fill:none;stroke:var(--mute);stroke-dasharray:5 4"/><text class="lbl2" x="200" y="174">P2 around it</text>`;}
   else{const r=42*(1+q*.7),sw=(250-q*70);const cx=115,cy=170,a0=200,a1=a0+sw;
    const pt=a=>[cx+r*Math.cos(a*Math.PI/180),cy-60+r*Math.sin(a*Math.PI/180)*.85];
    let z='';for(let i=0;i<=20;i++){const [x,y]=pt(a0+sw*i/20);z+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)}
    const[ex,ey]=pt(a1),[sx,sy]=pt(a0);
    s+=`<path d="${z}" style="fill:none;stroke:var(--ink);stroke-width:7;stroke-linecap:round"/><path d="${z}" style="fill:none;stroke:var(--hot);stroke-width:3"/>`;
    s+=`<rect x="${sx-14}" y="${sy}" width="28" height="22" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="${sx}" y="${sy+40}" text-anchor="middle">fluid in</text>`;
    s+=`<circle cx="${ex}" cy="${ey}" r="5" style="fill:var(--ink)"/><text class="lbl2" x="${ex+8}" y="${ey-8}">sealed tip</text>`;
    if(typ==='trx')s+=`<rect x="230" y="70" width="110" height="60" rx="8" style="fill:var(--panel)"/><text x="285" y="108" text-anchor="middle" style="font:700 22px 'Barlow Condensed';fill:#43d27a">${Math.round(v)}</text><path d="M${ex} ${ey} C 200 30 210 100 230 100" style="fill:none;stroke:var(--pt);stroke-width:2;stroke-dasharray:6 4"/><text class="lbl2" x="232" y="146">electric signal</text>`;
    else{const ang=-120+q*240;s+=`<circle cx="290" cy="100" r="46" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/><path d="M290 100 L${290+38*Math.sin(ang*Math.PI/180)} ${100-38*Math.cos(ang*Math.PI/180)}" style="stroke:var(--hot);stroke-width:3"/><path d="M${ex} ${ey} L250 110" style="stroke:var(--mute);stroke-width:2"/><text class="lbl2" x="290" y="166" text-anchor="middle">linkage + pointer</text>`}}
   f.innerHTML=s;
   const hpa=toHpa(v,d.u);
   k.innerHTML=`<div><small>Indicated</small><b>${d.u==='inHg'?v.toFixed(1):Math.round(v)}<i>${d.u}</i></b></div><div><small>In bar</small><b>${(hpa/1000).toFixed(hpa<2000?2:0)}<i>bar</i></b></div><div><small>In hPa</small><b>${Math.round(hpa)}</b></div>`;
   say.innerHTML=(typ==='cap'&&leak?'<span class="no">Sensing line leaking</span>: the case fills with outside air, so the gauge shows <b>atmospheric pressure</b> (~30 inHg) whatever the engine does. ':'')+'Use: '+d.use+'.'}
  const c=root.querySelector('#pp-c');
  const sS=U.seg(c,{label:'Sensor',opts:Object.entries(S).map(([a,b])=>[a,b.n]),val:typ,on:v=>{typ=v;if(v!=='cap')sL.set('0')}});
  const sP=U.slider(c,{label:'Pressure applied (% of the sensor range)',min:0,max:100,val:40,fmt:v=>v+' %',on:v=>{pct=v/100}});
  const sL=U.seg(c,{label:'MAP sensing line',opts:[['0','Sealed'],['1','Leaking']],val:'0',on:v=>{leak=v==='1'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const setV=(t,v)=>{const d=S[t];sS.set(t);sP.set(Math.round((v-d.min)/(d.max-d.min)*100))};
  return{
   sel(t,v){clr();sL.set('0');setV(t,v)},
   tour(){clr();sL.set('0');setV('cap',30);L(()=>setV('bel',25),1800);L(()=>setV('bou',3000),3600)},
   bou(){clr();setV('bou',400);L(()=>sP.to(90,1800),600);L(()=>sS.set('trx'),3200)},
   leak(){clr();setV('cap',14);L(()=>sL.set('1'),1500)}
  };
 }
});
}
