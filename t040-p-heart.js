/* 040-02-01 Circulation, blood, blood pressure, heart disease.
   Right heart -> pulmonary ARTERY (deoxygenated) -> lungs -> pulmonary VEINS (oxygenated) -> left heart -> aorta ->
   arteries -> capillaries (gas exchange) -> veins -> right heart. Blood: red cells (haemoglobin, O2), white cells
   (immunity), platelets (clotting), plasma (liquid, no cells). Pulse 60-80 at rest (normal range 60-100); cardiac
   output = stroke volume x heart rate ~ 5 L/min. BP in mmHg: systolic (contraction, highest) / diastolic (between
   beats, arteries); normal ~120/80; hypertension >= 140/90; EASA Class 1: > 160 systolic or > 95 diastolic is
   disqualifying. Angina = partial coronary blockage, pain passes, no muscle death; infarction = total blockage,
   muscle dies. Hypertension -> stroke, heart attack, kidney damage. Exercise >= 20 min, 3 x week. */
{
const U=ATPL.U;
const BP=[['120/80','Normal (ideal)'],['135/85','High-normal'],['150/92','Hypertension'],['165/80','Too high for Class 1'],['90/60','Low: may faint']];
ATPL.add({id:'hp-heart',subj:'040',sub:'040-02-01',n:3,
 title:'Heart, blood and blood pressure',
 short:'Pulmonary artery = blue blood; red cells carry O2; 120/80 mmHg; angina vs heart attack',
 weight:'~15%',
 expl:'The heart is two pumps. The <b>right side</b> sends used, blue blood through the <b>pulmonary artery</b> to the lungs; it comes back red through the <b>pulmonary veins</b> to the <b>left side</b>, which pumps it through the <b>aorta</b> to the whole body. Gases are exchanged in the thin <b>capillaries</b>. Oxygen rides on <b>haemoglobin</b> in the red cells. Blood pressure is measured in <b>mmHg</b>: the high number (<b>systolic</b>) while the heart squeezes, the low one (<b>diastolic</b>) between beats. If a coronary artery narrows, the heart muscle starves: chest pain.',
 traps:[
  {q:'The pulmonary ARTERY carries DEoxygenated blood from the heart to the lungs; the pulmonary VEINS bring oxygenated blood back. Exchange happens in the capillaries.',
   a:'Arteries = away from the heart, whatever the colour of the blood.',
   show:s=>s.view('circ','pa')},
  {q:'Red cells (haemoglobin) carry oxygen; white cells fight infection; platelets make blood clot; plasma is the liquid part with no cells.',
   a:'A lack of haemoglobin = anaemia (less oxygen carried).',
   show:s=>s.view('circ','cells')},
  {q:'Resting pulse about 60\u201380 /min (normal 60\u2013100); cardiac output = stroke volume \u00d7 heart rate \u2248 5 L/min.',
   a:'Adrenaline, stress, exercise, heat, obesity and hypoxia raise the pulse.',
   show:s=>s.hr()},
  {q:'Normal blood pressure \u2248 120/80 mmHg. Hypertension from 140/90; above 160 systolic or 95 diastolic is a problem for a Class 1 medical.',
   a:'So 160/95, 165/80 and 190/65 are all hypertension (systolic too high); 90/60 is low and may cause fainting.',
   show:s=>s.bp()},
  {q:'Angina: partial blockage, chest pain on effort or stress that eases within minutes, no muscle death. Heart attack: total blockage, a piece of heart muscle dies.',
   a:'Chest pain radiating to the left arm: tell the other pilot at once and hand over.',
   show:s=>s.cor()},
  {q:'Risk factors: hypertension, smoking, obesity, lack of exercise, stress, family history. Hypertension can cause stroke, heart attack and kidney damage.',
   a:'To lower BP: regular exercise (\u226520 min, 3\u00d7 a week), less salt and alcohol, no smoking, lose weight. Not stopping all exercise.',
   show:s=>s.view('cor','2')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ht-f" viewBox="0 0 360 230" role="img" aria-label="Circulation"></svg></div>
  <div class="kv" id="ht-k"></div><p class="say" id="ht-say"></p><div class="ctls" id="ht-c"></div>`;
  const f=root.querySelector('#ht-f'),k=root.querySelector('#ht-k'),say=root.querySelector('#ht-say'),c=root.querySelector('#ht-c');
  let t=0,msg='',hl='',bpi=0,cor=0;
  const red='#d1242f',blue='#3b6fd8';
  const path=(d,col,w,on)=>`<path d="${d}" style="fill:none;stroke:${col};stroke-width:${on?9:6};opacity:${on?1:.75};stroke-linecap:round"/>`;
  function draw(dt){t+=dt;const v=sV.get(),hr=sH.get(),beat=(Math.sin(t*hr/60*2*Math.PI)+1)/2;let s='';
   if(v==='circ'){
    s+=`<ellipse cx="180" cy="38" rx="70" ry="22" style="fill:var(--cold);opacity:.2"/><text x="180" y="42" text-anchor="middle" class="lbl">LUNGS</text>`;
    s+=`<rect x="110" y="188" width="140" height="32" rx="10" style="fill:var(--hot);opacity:.15"/><text x="180" y="208" text-anchor="middle" class="lbl">BODY (capillaries)</text>`;
    s+=path('M150 112 C110 100 110 70 130 52',blue,6,hl==='pa')+path('M230 52 C250 70 250 100 210 112',red,6,hl==='pv');
    s+=path('M210 140 C290 150 300 180 250 200',red,6,hl==='ao')+path('M110 200 C60 180 70 150 150 140',blue,6,hl==='vc');
    const sc=1+beat*0.06;s+=`<g transform="translate(180 125) scale(${sc}) translate(-180 -125)"><rect x="140" y="100" width="40" height="50" rx="10" style="fill:${blue}"/><rect x="180" y="100" width="40" height="50" rx="10" style="fill:${red}"/></g>`;
    s+=`<text x="160" y="130" text-anchor="middle" style="font:700 10px Barlow;fill:#fff">RIGHT</text><text x="200" y="130" text-anchor="middle" style="font:700 10px Barlow;fill:#fff">LEFT</text>`;
    s+=`<text x="98" y="86" text-anchor="end" style="font:600 11px Barlow;fill:${hl==='pa'?'var(--hot)':'var(--ink)'}">pulmonary artery</text><text x="98" y="99" text-anchor="end" class="lbl2">(blue blood)</text>`;
    s+=`<text x="262" y="86" class="lbl">pulmonary veins</text><text x="262" y="99" class="lbl2">(red blood)</text><text x="290" y="160" class="lbl">aorta</text><text x="70" y="160" text-anchor="end" class="lbl">veins</text>`;
    if(hl==='cells'){s+=`<rect x="20" y="60" width="320" height="110" rx="10" style="fill:var(--card);stroke:var(--ink);opacity:.97"/>`;
     [['Red cells','O\u2082 on haemoglobin',red],['White cells','immunity','#8a96a3'],['Platelets','clotting','#b07d14'],['Plasma','liquid, no cells','#c9a227']].forEach((x,i)=>{const X=30+i*80;s+=`<circle cx="${X+32}" cy="95" r="${i===2?7:i===3?0:14}" style="fill:${x[2]}"/>${i===3?`<rect x="${X+12}" y="82" width="40" height="26" rx="6" style="fill:${x[2]};opacity:.5"/>`:''}<text x="${X+32}" y="130" text-anchor="middle" class="lbl">${x[0]}</text><text x="${X+32}" y="146" text-anchor="middle" class="lbl2">${x[1]}</text>`})}
   }else if(v==='bp'){
    const [sy,di]=BP[bpi][0].split('/').map(Number);const y=p=>210-(p-40)/170*180;
    s+=`<rect x="40" y="${y(210)}" width="40" height="${y(40)-y(210)}" rx="6" style="fill:var(--line)"/>`;
    [[140,'140'],[160,'160'],[90,'90'],[95,'95']].forEach(([p,l])=>{s+=`<line x1="34" x2="86" y1="${y(p)}" y2="${y(p)}" style="stroke:var(--mute);stroke-dasharray:3 2"/><text x="30" y="${y(p)+4}" text-anchor="end" class="lbl2">${l}</text>`});
    s+=`<rect x="44" y="${y(sy)}" width="32" height="${y(di)-y(sy)}" style="fill:${sy>=140||di>=90?'var(--bad)':sy<100?'var(--cold)':'var(--good)'}"/>`;
    s+=`<text x="96" y="${y(sy)+4}" class="lbl">systolic ${sy} (heart squeezes)</text><text x="96" y="${y(di)+4}" class="lbl">diastolic ${di} (between beats)</text>`;
    s+=`<text x="200" y="40" text-anchor="middle" style="font:700 22px 'Barlow Condensed';fill:var(--hot)">${BP[bpi][0]} mmHg</text><text x="200" y="60" text-anchor="middle" class="lbl">${BP[bpi][1]}</text>`;
    s+=`<text x="96" y="196" class="lbl2">dashed lines: hypertension from 140/90;</text><text x="96" y="210" class="lbl2">Class 1 limit 160 systolic / 95 diastolic</text>`;
   }else{
    s+=`<g transform="translate(0 20) scale(.6)">`;s+=`<path d="M60 60 C120 20 240 20 300 60 C320 120 260 190 180 210 C100 190 40 120 60 60Z" style="fill:var(--hot);opacity:.25;stroke:var(--hot)"/>`;
    s+=`<path d="M180 30 C150 80 130 120 120 170" style="fill:none;stroke:${red};stroke-width:10;stroke-linecap:round"/>`;
    if(cor>0){s+=`<rect x="128" y="${cor===1?92:84}" width="30" height="${cor===1?12:26}" rx="5" style="fill:#e8c35a"/>`}
    if(cor===2)s+=`<ellipse cx="110" cy="150" rx="32" ry="24" style="fill:#555;opacity:.75"/><text x="110" y="154" text-anchor="middle" style="font:700 10px Barlow;fill:#fff">dead muscle</text>`;
    if(cor===1&&beat>.5)s+=`<ellipse cx="110" cy="150" rx="32" ry="24" style="fill:var(--bad);opacity:.35"/>`;
    s+=`</g>`;const T=cor===0?['Coronary artery','open','muscle well supplied','']:cor===1?['Partly blocked:','ANGINA','pain on effort or stress,','eases in minutes']:['Totally blocked:','HEART ATTACK','myocardial infarction:','heart muscle dies'];s+=`<text x="200" y="70" class="lbl">${T[0]}</text><text x="200" y="94" style="font:700 18px 'Barlow Condensed';fill:${cor?'var(--bad)':'var(--good)'}">${T[1]}</text><text x="200" y="116" class="lbl2">${T[2]}</text><text x="200" y="130" class="lbl2">${T[3]}</text>`;
   }
   f.innerHTML=s;
   k.innerHTML=`<div><small>Pulse</small><b>${hr}<i>/min</i></b></div><div><small>Stroke vol.</small><b>70<i>ml</i></b></div><div><small>Cardiac output</small><b>${(hr*0.07).toFixed(1)}<i>L/min</i></b></div>`;
   say.innerHTML=msg||'Pick a view. In the circulation, follow the colours: blue = low oxygen, red = oxygenated.'}
  const sV=U.seg(c,{label:'View',opts:[['circ','Circulation'],['bp','Blood pressure'],['cor','Coronary']],val:'circ',on:()=>{msg=''}});
  const sH=U.slider(c,{label:'Heart rate',min:40,max:180,val:70,fmt:v=>v+' /min'});
  const bb=document.createElement('div');bb.className='seg';bb.innerHTML='<button type="button" class="btn">Next BP reading</button><button type="button" class="btn">Coronary: next stage</button>';c.appendChild(bb);
  const [b1,b2]=bb.querySelectorAll('button');
  b1.addEventListener('click',()=>{sV.set('bp');bpi=(bpi+1)%BP.length;msg=''});
  b2.addEventListener('click',()=>{sV.set('cor');cor=(cor+1)%3;msg=''});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hl='';gen++};
  const to=(v,ms,done)=>{const g=gen;U.tween(sH.get(),v,ms,x=>{if(g===gen)sH.set(Math.round(x))},()=>{if(g===gen&&done)done()})};
  return{
   view(v,h){clr();sV.set(v);if(v==='cor'){cor=+h;msg='Total blockage: a piece of heart muscle dies (myocardial infarction). Risk factors: hypertension, smoking, obesity, inactivity, stress, family history.'}else{hl=h;msg=h==='pa'?'Pulmonary artery: heart \u2192 lungs, carrying BLUE (deoxygenated) blood.':'Red cells carry oxygen, white cells immunity, platelets clotting, plasma = liquid.'}},
   hr(){clr();sV.set('circ');sH.set(70);msg='Rest: 70 \u00d7 70 ml \u2248 5 L/min.';L(()=>{msg='Stress or exercise: pulse up, cardiac output up.';to(130,1500)},2000)},
   bp(){clr();sV.set('bp');bpi=0;msg='Normal: 120/80 mmHg.';[1,2,3,4].forEach((i,j)=>L(()=>{bpi=i;msg=['','135/85: high-normal.','150/92: hypertension.','165/80: systolic above 160: outside Class 1 limits.','90/60: low pressure, risk of fainting.'][i]},1600*(j+1)))},
   cor(){clr();sV.set('cor');cor=0;msg='Coronary artery open.';L(()=>{cor=1;msg='Partly blocked: chest pain on effort, passes after a few minutes, no muscle death = ANGINA.'},1500);L(()=>{cor=2;msg='Totally blocked: heart muscle dies = HEART ATTACK. Tell the other pilot immediately.'},4200)}
  };
 }
});
}
