/* 040-02-01 Carbon monoxide. Incomplete combustion; light aircraft: exhaust leak into the heater muff. Colourless,
   odourless, tasteless. Haemoglobin affinity ~200-250 x O2 (Haldane): COHb/O2Hb = M x pCO/pO2, M ~ 220.
   Cumulative (half-life ~4-5 h on air, ~1 h on 100 % O2). Anaemic hypoxia; worse with altitude. Symptoms by COHb
   (indicative): 10-20 % throbbing headache; 20-30 % dizziness, nausea, weakness, impaired judgement; 30-50 % confusion,
   collapse; > 50 % unconsciousness. Skin cherry-red, not blue; no fever. Smokers 5-10 % COHb.
   Actions: heater off, fresh air max, windows open, oxygen, land. Treatment: 100 % O2. Sim time: 1 s = 1 h. */
{
const U=ATPL.U;
ATPL.add({id:'hp-co',subj:'040',sub:'040-02-01',n:6,
 title:'Carbon monoxide',
 short:'Sticks to haemoglobin ~200\u00d7 better than O2, invisible and odourless, cumulative; heater off, fresh air, oxygen',
 weight:'~12%',
 expl:'<b>Carbon monoxide (CO)</b> comes from <b>incomplete combustion</b>. In a light aircraft the cabin heat is often taken from around the exhaust, so a cracked exhaust can blow CO into the cabin. CO grabs the <b>seats on haemoglobin</b> about <b>200 times</b> more readily than oxygen and lets go only slowly, so the blood carries less oxygen (anaemic hypoxia). You cannot see, smell or taste it, and it <b>builds up</b> over time.',
 traps:[
  {q:'CO combines with haemoglobin about 200\u2013250 times more readily than oxygen and pushes oxygen off: the blood carries less oxygen (anaemic hypoxia).',
   a:'A short exposure to a high concentration is already serious; the effect is cumulative.',
   show:s=>s.go(200,0)},
  {q:'CO is colourless, odourless and tasteless. Source: incomplete combustion; in a light aircraft an exhaust leak into the cabin heater.',
   a:'<span class="no">Not</span> \u201ceasily recognised by its smell\u201d and not grey smoke.',
   show:s=>s.go(100,0)},
  {q:'Symptoms: throbbing headache, dizziness, nausea, weakness, impaired judgement, then unconsciousness. No fever and no blue lips (blood looks cherry-red).',
   a:'Effects get worse as altitude increases (less oxygen to start with).',
   show:s=>s.go(200,10000)},
  {q:'Suspected CO: cabin heat OFF, fresh air ventilation MAX, windows open if possible, oxygen if available, land as soon as possible.',
   a:'Treatment = oxygen: it pushes CO off faster and adds oxygen dissolved in the plasma.',
   show:s=>s.fix()},
  {q:'Smokers carry 5\u201310 % CO-haemoglobin: their \u201cphysiological altitude\u201d is several thousand feet above the real one.',
   a:'After a cigarette, climbing stairs feels harder: CO sits on the haemoglobin instead of oxygen.',
   show:s=>s.smoke()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="co-f" viewBox="0 0 360 200" role="img" aria-label="Haemoglobin seats"></svg></div>
  <div class="kv" id="co-k"></div><p class="say" id="co-say"></p><div class="ctls" id="co-c"></div>`;
  const f=root.querySelector('#co-f'),k=root.querySelector('#co-k'),say=root.querySelector('#co-say'),c=root.querySelector('#co-c');
  let msg='',cohb=0,min=0,o2=false,smk=0;
  const P=h=>1013.25*Math.pow(1-6.8756e-6*h,5.2559);
  const sat=po=>100/(23400/(po*po*po+150*po)+1);
  function draw(dt){const ppm=sC.get(),h=sH.get();min+=dt*60;
   const pO2=o2?1:0.21,eq=Math.min(.9,220*ppm*1e-6/(220*ppm*1e-6+pO2))+smk;const tau=o2?60:270;
   cohb+=(eq-cohb)*Math.min(1,dt*60/tau);
   const pb=P(h)*0.750062,pa=o2?pb-87:0.21*(pb-47)-40*1.2,sO=sat(Math.max(1,pa))/100;
   const avail=Math.max(0,(1-cohb)*sO);
   let s='';const N=24,on=Math.round(cohb*N),ox=Math.round((N-on)*sO);
   for(let i=0;i<N;i++){const x=30+(i%8)*40,y=30+Math.floor(i/8)*48;const st=i<on?'co':i<on+ox?'o2':'';
    s+=`<rect x="${x-14}" y="${y-12}" width="28" height="24" rx="12" style="fill:#d1242f;opacity:.8"/>`;
    if(st)s+=`<circle cx="${x}" cy="${y}" r="7" style="fill:${st==='co'?'#555':'#55baf3'};stroke:#fff"/><text x="${x}" y="${y+3}" text-anchor="middle" style="font:700 7px Barlow;fill:#fff">${st==='co'?'CO':'O\u2082'}</text>`}
   s+=`<text x="10" y="180" class="lbl2">red = haemoglobin seat \u00b7 blue = O\u2082 \u00b7 grey = CO</text>`;
   f.innerHTML=s;
   const sy=cohb<.1?'none':cohb<.2?'headache':cohb<.3?'dizzy, nausea':cohb<.5?'confusion':'unconscious';
   k.innerHTML=`<div><small>CO-Hb</small><b class="${cohb>.1?'dn':''}">${Math.round(cohb*100)}<i>%</i></b></div><div><small>O\u2082 carried</small><b>${Math.round(avail*100)}<i>%</i></b></div><div><small>Effect</small><b style="font-size:16px">${sy}</b></div>`;
   say.innerHTML=msg||`Exposure time ${Math.floor(min/60)} h ${Math.floor(min%60)} min. ${ppm?'CO keeps building up.':'No CO in the cabin.'}`}
  const sC=U.slider(c,{label:'CO in the cabin air',min:0,max:400,step:10,val:0,fmt:v=>v+' ppm'});
  const sH=U.slider(c,{label:'Altitude',min:0,max:15000,step:500,val:0,fmt:v=>U.fmtN(v)+' ft'});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Heat off, fresh air, O\u2082</button><button type="button" class="btn">Reset</button>';c.appendChild(bt);
  const [bF,bR]=bt.querySelectorAll('button');
  bF.addEventListener('click',()=>{sC.set(0);o2=true;msg='Heater off, fresh air, 100 % oxygen: CO comes off the haemoglobin much faster.'});
  bR.addEventListener('click',()=>{cohb=0;min=0;o2=false;smk=0;msg=''});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++;cohb=0;min=0;o2=false;smk=0};
  return{
   go(p,h){clr();sH.set(h);sC.set(p);msg=h?'Same CO at 10 000 ft: the free seats also carry less oxygen. Worse with altitude.':p===100?'Invisible, odourless: just a slow rise of CO-Hb\u2026':'CO takes the seats one by one and does not let go.';L(()=>msg='',5000)},
   fix(){clr();sH.set(3000);sC.set(300);msg='Exhaust leak into the heater\u2026';L(()=>{bF.click()},4500)},
   smoke(){clr();sH.set(8000);sC.set(0);smk=0.08;cohb=0.08;msg='Smoker: about 8 % of the seats already taken by CO, before take-off.'}
  };
 }
});
}
