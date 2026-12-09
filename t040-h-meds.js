/* 040-02-03 Medicines, smoking, caffeine. Self-medication: the pilot is responsible; reasons medicines matter: the
   illness itself may be disqualifying, flight conditions can change the body's response, effects can outlast the
   course; prescribed medicine is not automatically prohibited -> ask an AME. Antihistamines: drowsiness, dizziness.
   Aspirin in excess: gastric bleeding. Regular nasal decongestant spray: damages the mucosa (rebound congestion).
   Alcohol intensifies side effects. Sleep aids/melatonin: expert aeromedical advice first.
   Smoking: CO binds haemoglobin (~200x O2): about 5-10 % COHb for a pack a day (bank: 5-8 %), less O2 carried,
   lower hypoxia tolerance (physiological altitude higher), worse night vision; nicotine = addictive substance,
   tar = carcinogen; CHD, stroke, cancers of lung, bladder, kidney. Caffeine: coffee ~80-100 mg/cup, tea ~40, cola
   ~35/can, energy drink ~80, chocolate ~10-20; peppermint tea and fruit juice none. Textbook: >250 mg/day
   excessive; EFSA: up to 400 mg/day safe for healthy adults. */
{
const U=ATPL.U;
ATPL.add({id:'hh-meds',subj:'040',sub:'040-02-03',n:5,
 title:'Medicines, smoking and caffeine',
 short:'You are responsible for self-medication; antihistamines = drowsiness; smoking CO raises your physiological altitude',
 weight:'~15%',
 expl:'Many medicines bought <b>without prescription</b> still affect flying: <b>antihistamines</b> (hay fever, colds) make you <b>drowsy</b>, aspirin in excess can make the stomach bleed, and alcohol <b>intensifies</b> side effects. The <b>pilot</b> is responsible for judging this, and an aeromedical examiner (AME) is the one to ask. <b>Smoking</b> puts <b>carbon monoxide</b> on your haemoglobin, so your blood carries less oxygen: at 8 000 ft a heavy smoker\u2019s blood is like a non-smoker\u2019s several thousand feet higher. <b>Caffeine</b> is in coffee, tea, cola, energy drinks and chocolate; too much gives a racing heart, nervousness and poor sleep.',
 traps:[
  {q:'Self-medication: the PILOT is responsible for making sure it does not affect safe performance. If unsure, consult an AME. Feeling ill enough to need medication is itself a warning sign.',
   a:'Why medicines matter: the illness may be disqualifying, flight may change the body\u2019s reaction, and effects can continue after you stop. Prescribed medicine is NOT automatically forbidden.',
   show:s=>s.med(0)},
  {q:'Antihistamines: drowsiness, dizziness, loss of coordination. Too much aspirin: gastric bleeding. Regular nasal-spray use damages the nasal lining.',
   a:'Sleeping aids or melatonin: only after expert aeromedical advice.',
   show:s=>s.med(1)},
  {q:'Smoking: CO in the smoke binds to haemoglobin ~200 times more strongly than O2, so a smoker has less oxygen-carrying capacity (a pack a day: roughly 5\u201310 %) and a lower tolerance to hypoxia.',
   a:'At 10 000 ft a smoker\u2019s blood oxygen is like a non-smoker\u2019s ABOVE 10 000 ft. Night vision suffers first.',
   show:s=>s.smoke(20,10000)},
  {q:'Nicotine is the addictive substance; tar is the carcinogen; CO causes the oxygen problem. Smokers have more heart disease, strokes and cancers of the lung and of other organs (bladder, kidney).',
   a:'Stopping smoking is worthwhile at any age.',
   show:s=>s.smoke(20,0)},
  {q:'Caffeine is in coffee, tea (black and green), cola, energy drinks and chocolate, not in peppermint tea or fruit juice. Textbooks call more than about 250 mg a day excessive (2\u20133 cups of coffee).',
   a:'Too much: faster heart rate, nervousness, insomnia, anxiety, upset gut.',
   show:s=>s.caf()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="md-f" viewBox="0 0 360 210" role="img" aria-label="Medicines, smoking, caffeine"></svg></div>
  <div class="kv" id="md-k"></div><p class="say" id="md-say"></p><div class="ctls" id="md-c"></div>`;
  const f=root.querySelector('#md-f'),k=root.querySelector('#md-k'),say=root.querySelector('#md-say'),c=root.querySelector('#md-c');
  let msg='',sel=-1;
  const MED=[['Cold / hay-fever tablet (antihistamine)','drowsiness, dizziness'],['Aspirin, large doses','stomach bleeding'],['Decongestant nose spray, daily','damaged nasal lining'],['Sleeping pill / melatonin','residual sleepiness: AME advice'],['Antibiotics','the infection itself matters'],['Any medicine + alcohol','side effects intensified']];
  const DR=[['Coffee (cup)',90],['Black tea',45],['Green tea',30],['Cola (can)',35],['Energy drink',80],['Chocolate bar',15],['Peppermint tea',0],['Fruit juice',0]];
  const cups=DR.map(()=>0);
  const P=h=>1013.25*Math.pow(1-6.8756e-6*h,5.2559);
  const sat=po=>100/(23400/(po*po*po+150*po)+1);
  const O2=(h,co)=>{const pb=P(h)*0.750062,pa=0.21*(pb-47)-40*1.2;return sat(Math.max(1,pa))/100*(1-co)};
  const eqAlt=v=>{let lo=0,hi=40000;for(let i=0;i<30;i++){const m=(lo+hi)/2;if(O2(m,0.005)>v)lo=m;else hi=m}return lo};
  function draw(){const m=mode.get();let s='';
   if(m==='med'){MED.forEach((x,i)=>{const y=12+i*32,on=i===sel;s+=`<rect data-k="${i}" x="10" y="${y}" width="340" height="28" rx="8" style="fill:${on?'var(--hot)':'var(--card)'};stroke:var(--line)"/><text data-k="${i}" x="20" y="${y+18}" style="font:600 12px Barlow;fill:${on?'#fff':'var(--ink)'}">${x[0]}</text>${on?`<text x="340" y="${y+18}" text-anchor="end" style="font:700 11.5px Barlow;fill:#fff">${x[1]}</text>`:''}`});
    k.innerHTML=`<div><small>Who decides</small><b>pilot</b></div><div><small>Ask</small><b>AME</b></div><div><small>Sold freely</small><b>\u2260 safe</b></div>`;
    say.innerHTML=msg||'Tap a medicine to see the flying-relevant side effect.'}
   else if(m==='smk'){const n=sN.get(),h=sH.get(),co=0.005+n*0.0025,v=O2(h,co),ea=eqAlt(v);
    const seats=20,cs=Math.round(co*seats*3),os=Math.round((seats-cs)*O2(h,0)/ (1-0.005));
    for(let i=0;i<seats;i++){const x=28+(i%10)*33,y=40+Math.floor(i/10)*46,st=i<cs?'co':i<cs+os?'o2':'';s+=`<rect x="${x-13}" y="${y-11}" width="26" height="22" rx="11" style="fill:#d1242f;opacity:.8"/>`;if(st)s+=`<circle cx="${x}" cy="${y}" r="6.5" style="fill:${st==='co'?'#555':'#55baf3'};stroke:#fff"/>`}
    s+=`<text x="14" y="140" class="lbl2">red = haemoglobin \u00b7 blue = O\u2082 \u00b7 grey = CO (shown \u00d73)</text>`;
    s+=`<text x="14" y="172" class="lbl">Real altitude ${U.fmtN(h)} ft \u2192 blood like a non-smoker at ${U.fmtN(Math.round(ea/100)*100)} ft</text>`;
    f.innerHTML=s;k.innerHTML=`<div><small>CO-Hb</small><b class="${co>0.04?'dn':''}">${(co*100).toFixed(1)}<i>%</i></b></div><div><small>O\u2082 carried</small><b>${Math.round(v*100)}<i>%</i></b></div><div><small>Physiol. alt.</small><b>${U.fmtN(Math.round(ea/100)*100)}<i>ft</i></b></div>`;
    say.innerHTML=msg||'More cigarettes: more seats taken by CO, higher physiological altitude (model values are indicative).';return}
   else{const tot=DR.reduce((a,d,i)=>a+d[1]*cups[i],0);DR.forEach((d,i)=>{const x=10+(i%2)*175,y=10+Math.floor(i/2)*34;s+=`<rect data-k="${i}" x="${x}" y="${y}" width="165" height="30" rx="8" style="fill:var(--card);stroke:var(--line)"/><text data-k="${i}" x="${x+10}" y="${y+19}" style="font:600 12px Barlow;fill:var(--ink)">${d[0]} \u00d7${cups[i]}</text><text x="${x+158}" y="${y+19}" text-anchor="end" class="lbl2">${d[1]} mg</text>`});
    const bw=330,mx=500;s+=`<rect x="15" y="156" width="${bw}" height="16" rx="8" style="fill:var(--line)"/><rect x="15" y="156" width="${bw*Math.min(1,tot/mx)}" height="16" rx="8" style="fill:${tot>250?'var(--bad)':'var(--good)'}"/><line x1="${15+bw*250/mx}" x2="${15+bw*250/mx}" y1="150" y2="178" style="stroke:var(--ink);stroke-width:2"/><text x="${15+bw*250/mx}" y="194" text-anchor="middle" class="lbl2">250 mg</text><text x="${15+bw*400/mx}" y="194" text-anchor="middle" class="lbl2">400 (EFSA)</text>`;
    k.innerHTML=`<div><small>Caffeine</small><b class="${tot>250?'dn':''}">${tot}<i>mg</i></b></div><div><small>Textbook</small><b>${tot>250?'excess':'ok'}</b></div><div><small>Effects</small><b style="font-size:16px">${tot>250?'heart, nerves':'none'}</b></div>`;
    say.innerHTML=msg||'Tap a drink to add one. Tap the reset button to clear.'}
   f.innerHTML=s;
   f.querySelectorAll('[data-k]').forEach(e=>e.addEventListener('click',()=>{const i=+e.dataset.k;if(mode.get()==='med')sel=i;else cups[i]++;msg='';draw()}))}
  const mode=U.seg(c,{label:'Show',opts:[['med','Medicines'],['smk','Smoking'],['caf','Caffeine']],val:'med',on:()=>{msg='';draw()}});
  const sN=U.slider(c,{label:'Cigarettes a day',min:0,max:40,step:1,val:0,on:()=>{if(mode.get()==='smk')draw()}});
  const sH=U.slider(c,{label:'Altitude (unpressurised)',min:0,max:15000,step:500,val:8000,fmt:v=>U.fmtN(v)+' ft',on:()=>{if(mode.get()==='smk')draw()}});
  const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Reset caffeine';c.appendChild(b);b.addEventListener('click',()=>{cups.fill(0);msg='';draw()});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';sel=-1};
  return{
   med(i){clr();mode.set('med',false);sel=i?0:-1;msg=i?'Hay-fever tablet: drowsy and slow, even if you feel fine.':'Over-the-counter does not mean harmless: the pilot decides, the AME advises.';draw();if(i)L(()=>{sel=1;draw()},2500)},
   smoke(n,h){clr();mode.set('smk',false);sN.set(0);sH.set(h);draw();U.tween(0,n,2000,x=>{sN.set(Math.round(x))},()=>{msg=h?'A pack a day at 10 000 ft: the blood carries oxygen as if you were higher.':'At sea level the CO is already there: less reserve for any later climb.';draw()})},
   caf(){clr();mode.set('caf',false);cups.fill(0);cups[6]=2;draw();let n=0;const add=()=>{if(n>=3)return;cups[0]++;n++;msg=n===3?'3 coffees: about 270 mg, over the textbook 250 mg. Peppermint tea added nothing.':'';draw();L(add,900)};L(add,800)}
  };
 }
});
}
