/* 021-01 · Fatigue (cycles) and corrosion (environment, stress corrosion, identification). Indicative values. */
{
const U=ATPL.U;
const ENV=[['arctic','Arctic / polar',.2],['desert','Hot dry desert',.35],['cont','Temperate continental',.5],['med','Mediterranean coast',.8],['trop','Warm oceanic / low level over sea',1],['rain','Tropical rainforest',1]];
ATPL.add({id:'a-fatica',subj:'021',sub:'021-01',n:3,
 title:'Fatigue and corrosion',
 short:'Fatigue from load cycles, short flights vs long flights, stress corrosion, environments, how corrosion looks, corrosive fluids, prevention',
 weight:'~15%',
 expl:'<b>Fatigue</b> is damage caused by <b>repeated load cycles</b>, even if every single load is well below the breaking load: tiny cracks start and grow a little with each cycle until the part breaks. For an airliner, every flight is one big cycle (take-off, pressurisation, landing), so what counts is the <b>number of flights</b>, not the hours. <b>Corrosion</b> is the metal reacting with its environment and losing thickness and strength; warm, humid, salty air is the worst. <b>Stress corrosion</b> = corrosion plus a steady <b>tensile</b> load: cracks grow much faster.',
 traps:[
  {q:'Fatigue = structural damage due to load cycles.',
   a:'The fatigue life is reached sooner with many short flights (6 × 30 min) than with one long flight of the same total time. That is why a long-haul aircraft cannot simply be moved to short-haul: its fatigue life is based on a given load spectrum. <span class="no">Trap:</span> “damage due to corrosion”, “ageing” or “high mass”.',
   show:s=>s.flights(6,.5)},
  {q:'Stress corrosion (cracking) = tensile stress + corrosive environment.',
   a:'<span class="no">Trap:</span> “improper cleaning”, “extreme weather”, “hard landings”, “creep”.',
   show:s=>s.env('trop',true)},
  {q:'Most corrosive: warm, humid, salty air (low level over warm sea, tropical coasts). Least: cold and dry.',
   a:'Order from worst to best: rainforest / tropical oceanic, Mediterranean, desert, arctic. Operators near the sea wash the aircraft, gear and engines more often and use covers.',
   show:s=>s.env('trop',false)},
  {q:'How corrosion looks: aluminium → white or grey powder, white spots, pitting; steel → red-brown rust; paint → blisters, bubbles, worm-like trails (filiform), discolouration, flaking.',
   a:'Corrosion reduces material thickness and can lead to sudden failure. Treat it by removing it, repairing, priming and painting; painting over it is not enough.',
   show:s=>s.env('med',false)},
  {q:'Highly corrosive substances: mercury (also toxic fumes), battery acid (sulphuric acid, potassium hydroxide), toilet waste, de-icing and anti-icing fluids, window washer.',
   a:'Metals have a high strength-to-weight ratio but are the materials most susceptible to corrosion.',
   show:null},
  {q:'Signs of overstress on the walk-around: wrinkled or rippled skin, popped or missing rivet heads, loose screws, cracks, buckling.',
   a:'Typical cause: hard landing or excessive manoeuvring loads. Pay attention to the wing roots and fasteners. A faulty attachment shows as missing rivets, bolts or screws.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="card" style="margin-top:0"><h3>Fatigue: cycles, not hours</h3><div class="kv" id="fa-k"></div><div class="bars" id="fa-b"></div><div class="ctls" id="fa-c"></div></div>
  <div class="card"><h3>Corrosion</h3><div class="fig"><svg id="fa-s" viewBox="0 0 360 140" aria-label="Metal section"></svg></div><div class="kv" id="fa-ck"></div><p class="say" id="fa-say"></p><div class="ctls" id="fa-cc"></div></div>`;
  const k=root.querySelector('#fa-k'),b=root.querySelector('#fa-b');let fl=2,dur=3;const LIFE=60000;
  function fat(){const cyc=fl*365,hrs=fl*dur*365,yrs=LIFE/cyc;k.innerHTML=`<div><small>Cycles per year</small><b>${U.fmtN(cyc)}</b></div><div><small>Hours per year</small><b>${U.fmtN(hrs)}</b></div><div><small>Years to fatigue life</small><b class="${yrs<20?'dn':''}">${U.fmtN(yrs,1)}</b></div>`;
   b.innerHTML=`<div class="bar"><span><span>Fatigue life used per year (design ${U.fmtN(LIFE)} cycles)</span><b>${U.fmtN(cyc/LIFE*100,1)}%</b></span><div><s style="width:${Math.min(100,cyc/LIFE*100*10)}%;background:var(--hot)"></s></div></div>`}
  const c=root.querySelector('#fa-c');
  const sF=U.slider(c,{label:'Flights per day',min:1,max:8,val:fl,on:v=>{fl=v;fat()}});
  const sD=U.slider(c,{label:'Flight duration',min:.5,max:12,step:.5,val:dur,fmt:v=>U.fmtN(v,1)+' h',on:v=>{dur=v;fat()}});fat();
  /* corrosion */
  const sv=root.querySelector('#fa-s'),ck=root.querySelector('#fa-ck'),say=root.querySelector('#fa-say');let E='cont',wash=false,tens=false,yrs=5,MAT='al';
  function cor(){const rate=ENV.find(e=>e[0]===E)[2]*(wash?.45:1);let loss=Math.min(60,rate*yrs*6*(tens?1.8:1));
   let s=`<rect x="20" y="40" width="320" height="60" style="fill:${MAT==='al'?'#b8c2cc':'#7d8791'}"/>`;
   const pits=Math.round(loss/3);for(let i=0;i<pits;i++){const x=30+(i*37)%300,d=4+loss*.35*((i*7)%5)/5;s+=`<ellipse cx="${x}" cy="40" rx="${4+d/3}" ry="${d}" style="fill:${MAT==='al'?'#eef1f3':'#9b4a1f'}"/>`;if(MAT==='al')s+=`<circle cx="${x+3}" cy="${34}" r="2" fill="#ffffff"/>`}
   if(tens&&loss>8)s+=`<path d="M170 40 l4 14 l-3 8 l5 12" style="stroke:var(--bad);stroke-width:2.5;fill:none"/><text class="lbl2" x="180" y="120">stress corrosion crack</text>`;
   if(tens)s+=`<path d="M8 70 h10 M352 70 h-10" style="stroke:var(--ink);stroke-width:3"/><text class="lbl2" x="8" y="62">← tension</text><text class="lbl2" x="352" y="62" text-anchor="end">tension →</text>`;
   s+=`<text class="lbl2" x="20" y="132">${MAT==='al'?'aluminium: white/grey powder, pitting':'steel: red-brown rust'}</text>`;sv.innerHTML=s;
   ck.innerHTML=`<div><small>Thickness lost</small><b class="${loss>25?'dn':''}">${U.fmtN(loss,0)}<i>%</i></b></div><div><small>Environment</small><b style="font-size:15px;white-space:normal">${ENV.find(e=>e[0]===E)[1]}</b></div><div><small>Washing</small><b style="font-size:17px">${wash?'frequent':'normal'}</b></div>`;
   say.innerHTML=(tens?'<b>Tensile stress + corrosive environment</b> = stress corrosion cracking: cracks grow much faster. ':'')+(E==='trop'||E==='rain'?'Warm, humid, salty air: the worst case. Frequent washing (including gear and engines) and covers help.':E==='arctic'||E==='desert'?'Dry air: slow corrosion.':'Moderate corrosion.')}
  const cc=root.querySelector('#fa-cc');
  const sE=U.seg(cc,{label:'Environment',opts:ENV.map(e=>[e[0],e[1]]),val:E,on:v=>{E=v;cor()}});
  const sY=U.slider(cc,{label:'Years in service',min:0,max:20,val:yrs,on:v=>{yrs=v;cor()}});
  const sW=U.seg(cc,{label:'Washing',opts:[['0','Normal'],['1','Frequent (gear, engines, after sea flights)']],val:'0',on:v=>{wash=v==='1';cor()}});
  const sT=U.seg(cc,{label:'Steady tensile load',opts:[['0','No'],['1','Yes']],val:'0',on:v=>{tens=v==='1';cor()}});
  const sMa=U.seg(cc,{label:'Metal',opts:[['al','Aluminium alloy'],['st','Steel']],val:MAT,on:v=>{MAT=v;cor()}});cor();
  return{
   flights(n,d){sF.set(1);sD.set(3);U.later(()=>{sF.to(n,1500);sD.to(d,1500)},500)},
   env(e,t){sE.set(e);sT.set(t?'1':'0');sW.set('0');sY.set(0);U.later(()=>sY.to(15,2500),400);U.later(()=>sv.scrollIntoView({behavior:'smooth',block:'center'}),300)}
  };
 }
});
}
