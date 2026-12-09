/* 021-11-02 · Centrifugal vs axial compressor. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'centrifugo',subj:'021',sub:'021-11-02',n:4,
 title:'Centrifugal vs axial compressor',
 short:'Impeller and diffuser, pressure ratio per stage, diameter, mass flow, FOD, cost',
 weight:'~6%',
 expl:'A <b>centrifugal compressor</b> takes the air in at the centre and flings it outwards with a spinning <b>impeller</b>, which raises both its velocity and pressure. A divergent <b>diffuser</b> around the impeller exit then slows the air down and turns the speed into more pressure. One stage gives a big pressure rise (about 4 : 1 or more), but the engine gets wide and the air path gets bulky. An <b>axial compressor</b> moves the air straight along the engine: each stage gives only about 1.1–1.4 : 1, but you can stack many stages, pass a huge mass flow through a small frontal area and reach a very high overall pressure ratio.',
 traps:[
  {q:'Centrifugal: high pressure ratio per stage, large engine diameter compared with the inlet.',
   a:'<span class="no">Trap:</span> “low pressure ratio per stage” or “small engine diameter compared with the inlet diameter”.',
   show:s=>s.type('cf')},
  {q:'Axial (same engine diameter): low pressure ratio per stage, but it can compress a large mass airflow.',
   a:'That is why big airliner engines are axial. <span class="no">Trap:</span> “high pressure ratio per stage”, “inability to compress a large mass airflow”.',
   show:s=>s.type('ax')},
  {q:'Disadvantages of axial compared with centrifugal: more expensive to manufacture and more vulnerable to foreign object damage (FOD).',
   a:'Thin axial blades are easily damaged; a centrifugal impeller is sturdy and cheap. <span class="no">Trap:</span> “lower airflow” or “lower pressure ratio” (axial engines have higher overall ratios and much more airflow).',
   show:s=>s.type('ax')},
  {q:'Impeller = rotating part that accelerates the air and increases its pressure.',
   a:'<span class="no">Trap:</span> “stationary part that straightens the flow” or “reduces velocity before the compressor”.',
   show:s=>s.pos(.35)},
  {q:'Centrifugal diffuser = divergent passage at the impeller exit: velocity ↓, pressure ↑ (temperature ↑).',
   a:'<span class="no">Trap:</span> “velocity rises and pressure falls”, “pressure rises at constant velocity”, “convergent area”.',
   show:s=>s.pos(.8)},
  {q:'Centrifugal compressors rarely have more than two stages.',
   a:'Turning the flow back inwards to feed a second impeller makes the ducting mechanically complex, bulky and lossy.',
   show:s=>s.target(16)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="cf-f" viewBox="0 0 360 200" role="img" aria-label="Compressor drawing"></svg></div>
  <div class="ctls" id="cf-c"></div>
  <div class="kv" id="cf-kv"></div>
  <p class="say" id="cf-say"></p>
  <div class="card"><h3>Same overall pressure ratio, two ways</h3><div class="kv" id="cf-k2"></div><div class="ctls" id="cf-c2"></div></div>`;
  const f=root.querySelector('#cf-f'),kv=root.querySelector('#cf-kv'),say=root.querySelector('#cf-say'),k2=root.querySelector('#cf-k2');
  let T='cf',X=.35,ph=0,PR=12;
  const DATA={cf:{n:'Centrifugal',st:'about 4 : 1 to 8 : 1',dia:'large vs inlet',mf:'limited',fod:'robust',cost:'cheap'},
   ax:{n:'Axial',st:'about 1.1 to 1.4 : 1',dia:'small frontal area',mf:'very large',fod:'vulnerable',cost:'expensive'}};
  function prof(x){// cf: impeller 0-.6, diffuser .6-1
   if(T==='cf'){if(x<.6){const u=x/.6;return{V:120+260*u,p:100+180*u,T:15+120*u,z:'Impeller (rotating): velocity ↑, pressure ↑, temperature ↑'}}
    const u=(x-.6)/.4;return{V:380-260*u,p:280+150*u,T:135+35*u,z:'Diffuser (fixed, divergent): velocity ↓, pressure ↑, temperature ↑'}}
   const st=Math.floor(x*4),u=x*4-st,rot=u<.5,base=100*1.3**st;return{V:rot?150+120*u:210-120*(u-.5),p:rot?base*(1+.28*u):base*1.14*(1+.28*(u-.5)),T:15+st*24+(rot?30*u:15+18*(u-.5)),z:rot?'Rotor: velocity ↑, pressure ↑':'Stator: velocity ↓, pressure ↑'}}
  function draw(){let s='';
   if(T==='cf'){const cx=150,cy=100;
    s+=`<circle cx="${cx}" cy="${cy}" r="86" style="fill:none;stroke:var(--ink);stroke-width:2"/><circle cx="${cx}" cy="${cy}" r="62" style="fill:none;stroke:var(--mute);stroke-dasharray:3 3"/>`;
    for(let i=0;i<12;i++){const a=i*30*Math.PI/180;s+=`<path d="M${cx+64*Math.cos(a)} ${cy+64*Math.sin(a)} L${cx+84*Math.cos(a+.35)} ${cy+84*Math.sin(a+.35)}" style="stroke:var(--cold);stroke-width:2.5"/>`}
    s+=`<g id="cf-imp">`;for(let i=0;i<10;i++){const a=i*36*Math.PI/180;s+=`<path d="M${cx+14*Math.cos(a)} ${cy+14*Math.sin(a)} Q${cx+40*Math.cos(a-.15)} ${cy+40*Math.sin(a-.15)} ${cx+58*Math.cos(a-.45)} ${cy+58*Math.sin(a-.45)}" style="fill:none;stroke:var(--hot);stroke-width:4;stroke-linecap:round"/>`}s+=`</g>`;
    s+=`<circle cx="${cx}" cy="${cy}" r="14" style="fill:var(--hot)"/><text class="lbl" x="${cx}" y="${cy+4}" text-anchor="middle" style="fill:#fff">in</text>`;
    s+=`<text class="lbl" x="262" y="56">impeller</text><line x1="258" y1="52" x2="${cx+40}" y2="${cy-28}" style="stroke:var(--mute)"/><text class="lbl" x="262" y="150">diffuser</text><line x1="258" y1="146" x2="${cx+72}" y2="${cy+38}" style="stroke:var(--mute)"/>`;
    s+=`<text class="lbl2" x="262" y="72">air in at centre,</text><text class="lbl2" x="262" y="86">flung outwards</text>`;
    const r=X<.6?14+44*X/.6:62+24*(X-.6)/.4;s+=`<circle cx="${cx}" cy="${cy}" r="${r}" style="fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/>`}
   else{const y=100;s+=`<path d="M30 ${y-60} L330 ${y-40} M30 ${y+60} L330 ${y+40}" style="stroke:var(--ink);stroke-width:2"/><rect x="30" y="${y-9}" width="300" height="18" style="fill:var(--mute);opacity:.35"/>`;
    for(let i=0;i<8;i++){const x0=30+i*37.5,rot=i%2===0,h=60-20*(i/8);for(let k=0;k<4;k++){const yy=y-h+8+k*((2*h-16)/3);if(Math.abs(yy-y)<12)continue;s+=`<path d="M${x0+6} ${yy+(rot?5:-5)} Q${x0+19} ${yy} ${x0+31} ${yy+(rot?-5:5)}" style="fill:none;stroke:var(${rot?'--hot':'--cold'});stroke-width:3"/>`}}
    s+=`<text class="lbl2" x="30" y="190">air flows straight along the axis →</text><line x1="${30+300*X}" y1="20" x2="${30+300*X}" y2="180" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/>`}
   f.innerHTML=s;
   const v=prof(X),d=DATA[T];
   kv.innerHTML=`<div><small>Velocity</small><b>${Math.round(v.V)}<i>m/s</i></b></div><div><small>Pressure</small><b>${Math.round(v.p)}<i>kPa</i></b></div><div><small>Temperature</small><b>${Math.round(v.T)}<i>°C</i></b></div><div><small>Ratio per stage</small><b style="font-size:16px;white-space:normal">${d.st}</b></div><div><small>Diameter</small><b style="font-size:16px;white-space:normal">${d.dia}</b></div><div><small>FOD / cost</small><b style="font-size:16px;white-space:normal">${d.fod}, ${d.cost}</b></div>`;
   say.innerHTML=`<b>${d.n}.</b> ${v.z}. Mass flow capability: ${d.mf}.`}
  const c=root.querySelector('#cf-c');
  const sT=U.seg(c,{label:'Compressor type',opts:[['cf','Centrifugal'],['ax','Axial']],val:T,on:v=>{T=v;draw()}});
  const sX=U.slider(c,{label:'Position along the air path (drag)',min:0,max:1000,val:X*1000,fmt:v=>T==='cf'?(v<600?'Impeller':'Diffuser'):'Stage '+Math.min(4,Math.floor(v/250)+1),on:v=>{X=v/1000;draw()}});
  draw();
  function calc(){const ax=Math.ceil(Math.log(PR)/Math.log(1.3)),cf=Math.ceil(Math.log(PR)/Math.log(4.5));
   k2.innerHTML=`<div><small>Axial stages (1.3 : 1 each)</small><b>${ax}</b></div><div><small>Centrifugal stages (~4.5 : 1)</small><b>${cf}</b></div><div><small>Practical?</small><b style="font-size:16px;white-space:normal">${cf>2?'centrifugal: too bulky':'both possible'}</b></div>`}
  const sP=U.slider(root.querySelector('#cf-c2'),{label:'Target overall pressure ratio',min:2,max:40,val:PR,fmt:v=>v+' : 1',on:v=>{PR=v;calc()}});calc();
  U.loop(dt=>{ph=(ph+dt*120)%360;const g=f.querySelector('#cf-imp');if(g)g.setAttribute('transform',`rotate(${ph.toFixed(1)} 150 100)`)});
  return{type(t){sT.set(t)},pos(x){sT.set('cf');sX.to(x*1000,1000)},target(p){sP.to(p,1200);U.later(()=>k2.scrollIntoView({behavior:'smooth',block:'center'}),300)}};
 }
});
}
