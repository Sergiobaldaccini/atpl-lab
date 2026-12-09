/* 040-02-02 Hearing: outer ear (canal, eardrum) -> middle ear (air-filled, ossicles malleus/incus/stapes,
   Eustachian tube equalises pressure) -> inner ear (fluid-filled cochlea with hair cells -> auditory nerve).
   Conductive loss = outer/middle ear (wax, fluid, ruptured drum, ossicles). Sensorineural: NIHL (hair cells,
   intensity x duration; risk from ~85 dB(A) over 8 h, 3 dB exchange rate; impulse noise ~>120-140 dB; permanent,
   high frequencies ~4 kHz first) and presbycusis (age, high frequencies, not preventable). Audiograms indicative. */
{
const U=ATPL.U;
ATPL.add({id:'hp-ear',subj:'040',sub:'040-02-02',n:7,
 title:'Hearing and hearing loss; adaptation vs habituation',
 short:'Cochlea hair cells; conductive vs noise-induced vs presbycusis; 85 dB; adaptation and habituation',
 weight:'~12%',
 expl:'Sound goes down the ear canal and shakes the <b>eardrum</b>; three tiny bones (<b>ossicles</b>) in the air-filled <b>middle ear</b> pass the vibration to the fluid-filled <b>cochlea</b> in the inner ear, where <b>hair cells</b> turn it into nerve signals. If something blocks the way to the cochlea (wax, fluid, torn eardrum, stiff ossicles) it is <b>conductive</b> loss, often curable. If loud noise kills the hair cells, it is <b>noise-induced hearing loss</b>: permanent, and it depends on <b>how loud</b> and <b>how long</b>. Ageing does the same slowly (<b>presbycusis</b>).',
 traps:[
  {q:'Noise-induced hearing loss (NIHL) = damage to the HAIR CELLS of the COCHLEA. It depends on noise LEVEL (intensity) and DURATION; risk starts with prolonged exposure above about 85 dB; it is permanent and hits selected (high) frequencies first.',
   a:'Not the eardrum, not the ossicles, not temporary. It raises the hearing threshold.',
   show:s=>s.noise()},
  {q:'Conductive hearing loss = outer or middle ear: ear wax, fluid, a ruptured eardrum, damaged ossicles. Auditory-nerve damage is NOT conductive.',
   a:'Conductive: sound cannot reach the cochlea. Sensorineural: cochlea or nerve.',
   show:s=>s.fault('wax')},
  {q:'Presbycusis = gradual hearing loss with AGE (high frequencies first). Ear protection reduces NIHL, but nothing prevents presbycusis.',
   a:'Presbyopia is the eye, presbycusis the ear.',
   show:s=>s.fault('age')},
  {q:'Prevention of NIHL: ear plugs, noise-cancelling (ANR) headsets, less time in noise (e.g. walk-arounds next to running engines).',
   a:'\u201cTraining\u201d the ears with loud noise does nothing good.',
   show:s=>s.prot()},
  {q:'Sensory ADAPTATION: a receptor stops reporting a constant stimulus (the smell of smoke fades after ~30 s). HABITUATION: the brain stops paying attention to a repeated stimulus (a warning horn that keeps sounding is no longer noticed).',
   a:'Dangerous: an aural alarm is more likely to be ignored over time than a visual one, through habituation.',
   show:s=>s.habit()},
  {q:'Nervous system: CNS (brain + spinal cord) processes and sends commands; PNS connects the CNS to the body (sensory in, motor out); the AUTONOMIC system controls vital functions involuntarily (heart rate, breathing, digestion, sweating, temperature, stress response).',
   a:'The ANS is not under conscious control.',
   show:s=>s.fault('none')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="er-f" viewBox="0 0 360 150" role="img" aria-label="Ear"></svg></div>
  <div class="graph" style="height:150px"><svg id="er-g"></svg></div>
  <div class="kv" id="er-k"></div><p class="say" id="er-say"></p><div class="ctls" id="er-c"></div>`;
  const f=root.querySelector('#er-f'),box=root.querySelector('.graph'),g=root.querySelector('#er-g'),k=root.querySelector('#er-k'),say=root.querySelector('#er-say'),c=root.querySelector('#er-c');
  let msg='',ph=0;
  const FR=[250,500,1000,2000,4000,8000];
  const AUD={none:[0,0,0,0,0,0],wax:[30,30,30,30,30,30],drum:[35,30,30,25,25,30],oss:[40,40,35,35,30,30],nihl:[5,5,10,30,55,30],age:[5,10,15,30,45,60],nerve:[50,55,60,60,65,70]};
  const TYPE={none:'normal',wax:'conductive',drum:'conductive',oss:'conductive',nihl:'sensorineural',age:'sensorineural',nerve:'sensorineural'};
  const WHERE={none:'',wax:'outer ear',drum:'eardrum',oss:'middle ear',nihl:'cochlea',age:'cochlea',nerve:'nerve'};
  function draw(){
   ph+=0.15;const flt=sF.get(),lvl=sL.get(),hr=sT.get(),pr=sP.get();
   const att=pr==='plug'?20:pr==='anr'?25:0,eff=lvl-att;
   const dose=hr*Math.pow(2,(eff-85)/3)/8*100;
   let s='';
   const block=x=>`<path d="M${x-8} 52 L${x+8} 72 M${x+8} 52 L${x-8} 72" style="stroke:var(--bad);stroke-width:4"/>`;
   s+=`<rect x="0" y="0" width="120" height="150" style="fill:var(--card)"/><rect x="120" y="0" width="90" height="150" style="fill:var(--bg)"/><rect x="210" y="0" width="150" height="150" style="fill:var(--card)"/>`;
   s+=`<text x="60" y="14" text-anchor="middle" class="lbl2">outer ear</text><text x="165" y="14" text-anchor="middle" class="lbl2">middle (air)</text><text x="285" y="14" text-anchor="middle" class="lbl2">inner (fluid)</text>`;
   s+=`<path d="M10 48 H118 M10 76 H118" style="stroke:var(--ink);stroke-width:2"/><text x="40" y="96" class="lbl2">ear canal</text>`;
   for(let i=0;i<4;i++){const x=20+((ph*12+i*25)%90);s+=`<path d="M${x} 54 q4 8 0 16" style="fill:none;stroke:var(--cold);stroke-width:2"/>`}
   s+=`<line x1="120" y1="40" x2="120" y2="84" style="stroke:${flt==='drum'?'var(--bad)':'var(--hot)'};stroke-width:4;${flt==='drum'?'stroke-dasharray:6 6':''}"/><text x="98" y="112" class="lbl2">eardrum</text>`;
   s+=`<path d="M124 62 L150 52 L170 66 L196 60 L208 62" style="fill:none;stroke:var(--ip);stroke-width:5;stroke-linejoin:round"/><text x="140" y="44" class="lbl2">ossicles</text>`;
   s+=`<path d="M160 90 L190 140" style="stroke:var(--mute);stroke-width:5"/><text x="196" y="144" class="lbl2">Eustachian tube</text>`;
   s+=`<path d="M215 62 C250 20 300 40 290 70 C282 95 245 92 255 70 C262 55 280 62 272 72" style="fill:none;stroke:${flt==='nihl'||flt==='age'?'var(--bad)':'var(--cold)'};stroke-width:7"/><text x="222" y="112" class="lbl2">cochlea + hair cells</text>`;
   s+=`<path d="M290 70 L350 74" style="stroke:${flt==='nerve'?'var(--bad)':'var(--good)'};stroke-width:4"/><text x="356" y="92" text-anchor="end" class="lbl2">auditory nerve</text>`;
   s+=`<path d="M326 44 a12 12 0 1 1 1 0 M342 36 a10 10 0 1 1 1 0" style="fill:none;stroke:var(--mute);stroke-width:2"/><text x="356" y="64" text-anchor="end" class="lbl2">canals</text>`;
   if(flt==='wax')s+=`<rect x="92" y="50" width="22" height="24" rx="6" style="fill:#b58a2a"/>`;
   if(flt==='oss')s+=block(165);
   f.innerHTML=s;
   // audiogram
   const W=box.clientWidth,H=box.clientHeight;g.setAttribute('viewBox',`0 0 ${W} ${H}`);
   const l=40,r=W-10,t=12,b=H-22,X=i=>l+i/5*(r-l),Y=v=>t+v/80*(b-t);
   let nl=AUD[flt].slice();
   if(dose>100){const extra=Math.min(40,10*Math.log2(dose/100+1));nl=nl.map((v,i)=>v+(i===4?extra:i===3||i===5?extra*0.6:extra*0.15))}
   let p='';nl.forEach((v,i)=>p+=(i?'L':'M')+X(i)+' '+Y(Math.min(80,v)));
   g.innerHTML=`<rect x="${l}" y="${Y(25)}" width="${r-l}" height="${b-Y(25)}" style="fill:var(--bad);opacity:.07"/><line x1="${l}" y1="${Y(25)}" x2="${r}" y2="${Y(25)}" style="stroke:var(--line)"/>${FR.map((fq,i)=>`<text x="${X(i)}" y="${H-6}" text-anchor="middle" class="lbl2">${fq>=1000?fq/1000+'k':fq}</text>`).join('')}<text x="2" y="${Y(0)+4}" class="lbl2">0 dB</text><text x="2" y="${Y(60)+4}" class="lbl2">60</text><path d="${p}" style="fill:none;stroke:var(--hot);stroke-width:2.5"/>${nl.map((v,i)=>`<circle cx="${X(i)}" cy="${Y(Math.min(80,v))}" r="4" style="fill:var(--hot)"/>`).join('')}<text x="${r}" y="${t+10}" text-anchor="end" class="lbl2">audiogram: hearing loss (down = worse)</text>`;
   k.innerHTML=`<div><small>Type</small><b style="font-size:14px">${TYPE[flt]}</b></div><div><small>At the ear</small><b>${Math.round(eff)}<i>dB</i></b></div><div><small>Noise dose</small><b style="color:${dose>100?'var(--bad)':'var(--good)'}">${dose>999?'>999':Math.round(dose)}<i>%</i></b></div>`;
   say.innerHTML=msg||(flt==='none'?'Healthy ear. Try the noise dose: 85 dB for 8 h = 100 %; every +3 dB halves the safe time.':TYPE[flt]+' loss, problem in the '+WHERE[flt]+'.')}
  const re=()=>{msg='';draw()};
  const sF=U.seg(c,{label:'Problem',opts:[['none','None'],['wax','Ear wax'],['drum','Ruptured drum'],['oss','Ossicles'],['nihl','Noise (NIHL)'],['age','Age (presbycusis)'],['nerve','Nerve']],val:'none',on:re});
  const sL=U.slider(c,{label:'Noise level',min:70,max:115,val:85,fmt:v=>v+' dB',on:re});
  const sT=U.slider(c,{label:'Exposure per day',min:0.5,max:12,step:0.5,val:8,fmt:v=>v+' h',on:re});
  const sP=U.seg(c,{label:'Protection',opts:[['none','None'],['plug','Ear plugs'],['anr','ANR headset']],val:'none',on:re});
  U.loop(draw);U.observe(box,draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  return{
   noise(){clr();sF.set('none',false);sP.set('none',false);sL.set(85,false);sT.set(8,false);msg='85 dB for 8 h: 100 % of the daily dose, the limit.';
    L(()=>{sL.set(97,false);msg='97 dB (engine run-up nearby) for 8 h: 1600 %: hair cells die, the 4 kHz notch appears. Permanent.'},2200)},
   fault(x){clr();sF.set(x,false);sL.set(80,false);sT.set(2,false);sP.set('none',false);
    msg=x==='wax'?'Ear wax blocks the canal: CONDUCTIVE loss, all frequencies, curable.':x==='age'?'Presbycusis: hair cells wear out with age, high frequencies first; cannot be prevented.':'Healthy ear: CNS processes, PNS carries signals, ANS runs the vital functions by itself.'},
   prot(){clr();sF.set('none',false);sL.set(100,false);sT.set(2,false);sP.set('none',false);msg='100 dB for 2 h without protection: far over the dose.';
    L(()=>{sP.set('anr',false);msg='With an ANR headset (~25 dB less at the ear): inside the safe dose.'},2200)},
   habit(){clr();sF.set('none',false);msg='Adaptation = the receptor itself fades (smell of smoke). Habituation = the brain learns to ignore a repeated signal (a horn that keeps sounding).';U.toast('Horn sounding\u2026 still sounding\u2026 no longer noticed (habituation)',4000)}
  };
 }
});
}
