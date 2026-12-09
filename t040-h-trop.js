/* 040-02-03 Tropical hygiene and infectious diseases. Faecal-oral (contaminated water/food): cholera, typhoid,
   dysentery, hepatitis A, travellers' gastroenteritis. Mosquito: malaria (Anopheles, dusk-night), yellow fever and
   dengue (Aedes, bites mainly in daytime); yellow fever vaccination. Animal bite (saliva): rabies. Wounds/soil:
   tetanus. Prevention: bottled/boiled/chemically purified water, hot drinks, freshly cooked hot food, fruit you peel;
   avoid ice cubes, salads/raw vegetables, unpeeled fruit, ice cream, reheated or partly cooked food, swimming in
   rivers/lakes; long clothing + repellent; aircraft disinsection (insecticide spray in the cabin) when leaving areas
   with insect-borne disease. Gastroenteritis: vomiting, diarrhoea, abdominal cramps (fever possible); the most common
   cause of in-flight incapacitation; drink plenty (do not reduce fluids); hand washing. */
{
const U=ATPL.U;
ATPL.add({id:'hh-trop',subj:'040',sub:'040-02-03',n:6,
 title:'Tropical hygiene and infections',
 short:'Water and food: cholera, typhoid, dysentery; mosquitoes: malaria, yellow fever, dengue; ice cubes are the classic trap',
 weight:'~15%',
 expl:'In hot countries the main danger reaches you by <b>water and food</b> contaminated with faeces: cholera, typhoid, dysentery, hepatitis A and the common <b>gastroenteritis</b> (vomiting, diarrhoea, stomach cramps). Boiling or bottling the water is not enough if you then add <b>ice cubes</b> or eat salad washed in tap water. The second route is <b>mosquitoes</b>: malaria, <b>yellow fever</b> (there is a vaccine) and <b>dengue</b>. Cover up, use repellent, and the aircraft cabin is sprayed with insecticide when leaving those areas.',
 traps:[
  {q:'Cholera, typhoid and dysentery come from contaminated water or food (e.g. grapes washed in dirty water), not from mosquitoes, coughs or animal bites.',
   a:'Rabies comes from an animal bite (saliva); tetanus from wounds and soil.',
   show:s=>s.dis(0)},
  {q:'Mosquitoes carry malaria, yellow fever and dengue. The dengue mosquito (Aedes) bites mainly in the DAYTIME. Before flying to yellow-fever areas: vaccination, long clothes, repellent.',
   a:'<span class="no">Not</span> cholera, tetanus or hepatitis A.',
   show:s=>s.dis(1)},
  {q:'Avoid: ice cubes, salads and raw vegetables, unpeeled fruit, ice cream, partly cooked or reheated food, swimming in rivers and lakes. Safe: bottled, boiled or purified water, hot tea or coffee, freshly cooked food, fruit you peel yourself.',
   a:'Boiled water cooled with ice cubes is the classic trap: the ice undoes the boiling.',
   show:s=>s.food()},
  {q:'Gastroenteritis (vomiting, diarrhoea, cramps) is the most frequent cause of in-flight incapacitation. Drink plenty, do not reduce fluids; washing hands is one of the best protections.',
   a:'If symptoms start before take-off: assess your fitness (with a doctor if needed); if in doubt, do not fly.',
   show:s=>s.dis(0)},
  {q:'Leaving an area with insect-borne disease, the cabin is sprayed with insecticide (disinsection) so that insects are not carried to new places.',
   a:'Washing the outside of the aircraft or checking passengers\u2019 records does not do this.',
   show:s=>s.dis(1)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tr-f" viewBox="0 0 360 236" role="img" aria-label="Disease routes"></svg></div>
  <div class="kv" id="tr-k"></div><p class="say" id="tr-say"></p><div class="ctls" id="tr-c"></div>`;
  const f=root.querySelector('#tr-f'),k=root.querySelector('#tr-k'),say=root.querySelector('#tr-say'),c=root.querySelector('#tr-c');
  const R=[['Water & food','var(--cold)','bottled/boiled water, hot cooked food, peel it'],['Mosquito','var(--bad)','vaccine (yellow fever), long clothes, repellent, net'],['Animal bite','var(--ip)','do not touch animals, vaccine'],['Wound / soil','var(--pt)','tetanus vaccination']];
  const D=[['Cholera',0],['Typhoid',0],['Dysentery',0],['Hepatitis A',0],['Gastroenteritis',0],['Malaria',1],['Yellow fever',1],['Dengue',1],['Rabies',2],['Tetanus',3]];
  const F=[['Ice cubes',0],['Bottled water',1],['Salad',0],['Hot tea',1],['Peeled fruit',1],['Unpeeled fruit',0],['Ice cream',0],['Fresh hot meal',1],['Reheated food',0],['Swim in a lake',0],['Purified water',1],['Raw vegetables',0]];
  let msg='',sel=-1,shown=new Set();
  function draw(){let s='';const m=mode.get();
   if(m==='dis'){R.forEach((r,i)=>{const x=8+i*88,on=sel>=0&&D[sel][1]===i;s+=`<rect x="${x}" y="8" width="82" height="44" rx="9" style="fill:${on?r[1]:'var(--bg)'};stroke:${r[1]};stroke-width:2"/><text x="${x+41}" y="35" text-anchor="middle" style="font:700 11.5px Barlow;fill:${on?'#fff':r[1]}">${r[0]}</text>`});
    D.forEach((d,i)=>{const x=10+(i%2)*175,y=64+Math.floor(i/2)*34,on=i===sel;s+=`<rect data-k="${i}" x="${x}" y="${y}" width="165" height="28" rx="8" style="fill:${on?R[d[1]][1]:'var(--card)'};stroke:var(--line)"/><text data-k="${i}" x="${x+82}" y="${y+18}" text-anchor="middle" style="font:600 12.5px Barlow;fill:${on?'#fff':'var(--ink)'}">${d[0]}</text>`;
     if(on){const rx=8+d[1]*88+41;s+=`<line x1="${x+82}" y1="${y}" x2="${rx}" y2="52" style="stroke:${R[d[1]][1]};stroke-width:2"/>`}});
    k.innerHTML=sel<0?'<div><small>Route</small><b>?</b></div><div><small>Disease</small><b>tap one</b></div><div><small>Prevent</small><b>\u2014</b></div>':`<div><small>Route</small><b style="font-size:16px">${R[D[sel][1]][0]}</b></div><div><small>Disease</small><b style="font-size:16px">${D[sel][0]}</b></div><div><small>Prevent</small><b style="font-size:13px;white-space:normal">${R[D[sel][1]][2]}</b></div>`;
    say.innerHTML=msg||'Tap a disease to see how it reaches you.'}
   else{F.forEach((d,i)=>{const x=10+(i%3)*115,y=10+Math.floor(i/3)*50,on=shown.has(i);s+=`<rect data-k="${i}" x="${x}" y="${y}" width="108" height="42" rx="9" style="fill:${on?(d[1]?'var(--good)':'var(--bad)'):'var(--card)'};stroke:var(--line)"/><text data-k="${i}" x="${x+54}" y="${y+20}" text-anchor="middle" style="font:600 12px Barlow;fill:${on?'#fff':'var(--ink)'}">${d[0]}</text>${on?`<text x="${x+54}" y="${y+35}" text-anchor="middle" style="font:700 10.5px Barlow;fill:#fff">${d[1]?'OK':'AVOID'}</text>`:''}`});
    const bad=[...shown].filter(i=>!F[i][1]).length;
    k.innerHTML=`<div><small>Checked</small><b>${shown.size}/12</b></div><div><small>Avoid</small><b class="dn">${bad}</b></div><div><small>Safe</small><b class="up">${shown.size-bad}</b></div>`;
    say.innerHTML=msg||'Tap each item: green = fine, red = avoid in the tropics.'}
   f.innerHTML=s;
   f.querySelectorAll('[data-k]').forEach(e=>e.addEventListener('click',()=>{const i=+e.dataset.k;if(mode.get()==='dis')sel=i;else shown.add(i);msg='';draw()}))}
  const mode=U.seg(c,{label:'Show',opts:[['dis','Disease routes'],['food','Eat or avoid?']],val:'dis',on:()=>{msg='';draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  return{
   dis(r){clr();mode.set('dis',false);const ids=D.map((d,i)=>d[1]===r?i:-1).filter(i=>i>=0);let n=0;const st=()=>{if(n>=ids.length)return;sel=ids[n++];msg=r?'Mosquito-borne: protect the skin, vaccinate for yellow fever; dengue mosquitoes bite by day.':'All by contaminated water or food.';draw();L(st,1100)};st()},
   food(){clr();mode.set('food',false);shown=new Set();draw();let n=0;const st=()=>{if(n>=F.length)return;shown.add(n++);if(n===12)msg='Ice cubes, salad, unpeeled fruit, ice cream, reheated food, lakes: avoid.';draw();L(st,350)};L(st,300)}
  };
 }
});
}
