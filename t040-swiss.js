/* 040-01-03 Reason's Swiss-cheese model + SMS. Slices = defences/safeguards (organisation, supervision, preconditions,
   crew, technical barriers); holes = failures: latent conditions (decisions far from the event: e.g. dropping
   mandatory stall training, poor scheduling) and active failures (unsafe acts at the sharp end). Accident when the
   holes line up. SMS (ICAO Doc 9859): 4 components safety policy, safety risk management, safety assurance, safety
   promotion (training + communication). Risk management starts with hazard identification, then risk assessment
   (probability x severity) and mitigation; risk cannot be eliminated: reduce it as low as reasonably practicable.
   Spending on a risk already acceptable gives little safety gain (safety space: protection vs production). */
{
const U=ATPL.U;
ATPL.add({id:'hf-swiss',subj:'040',sub:'040-01-03',n:2,
 title:'Swiss-cheese model and SMS',
 short:'Slices = defences, holes = latent conditions and active failures; SMS: policy, risk management, assurance, promotion',
 weight:'~25%',
 expl:'James Reason drew the defences of a system as <b>slices of Swiss cheese</b>: management decisions, supervision, working conditions, the crew, technical barriers. Each slice has <b>holes</b>, its weaknesses. <b>Latent conditions</b> are holes made long before, far from the cockpit (a training gap, poor rostering); <b>active failures</b> are the unsafe acts at the \u201csharp end\u201d. An accident happens only when the holes <b>line up</b> and a hazard passes through every slice. A <b>Safety Management System (SMS)</b> is how an operator keeps finding and closing holes.',
 traps:[
  {q:'Slices = safeguards (defences) designed to prevent accidents. Holes = failures/errors in those defences: latent conditions and active failures.',
   a:'Line the holes up and watch the hazard reach the end.',
   show:s=>s.align()},
  {q:'An operator that leaves out mandatory stall training creates a LATENT condition: it lies dormant, for every pilot, until the day a stall happens.',
   a:'<span class="no">Not</span> an active failure (that is the unsafe act at the moment of the event).',
   show:s=>s.latent()},
  {q:'SMS has four components: safety policy, safety risk management, safety assurance, safety promotion (education + communication).',
   a:'TEM, quality control and quality assurance are not the four SMS components.',
   show:s=>s.sms(0)},
  {q:'Safety risk management starts with HAZARD IDENTIFICATION, then risk assessment (probability \u00d7 severity) and mitigation. Risk can never be eliminated: it is reduced as low as reasonably practicable.',
   a:'Spending big money on a hazard whose risk is already \u201cacceptable\u201d costs profit with minimal safety gain.',
   show:s=>s.sms(1)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="sw-f" viewBox="0 0 360 220" role="img" aria-label="Swiss cheese"></svg></div>
  <div class="kv" id="sw-k"></div><p class="say" id="sw-say"></p><div class="ctls" id="sw-c"></div>`;
  const f=root.querySelector('#sw-f'),k=root.querySelector('#sw-k'),say=root.querySelector('#sw-say');
  const N=['Management','Supervision','Conditions','Crew','Barriers'];
  let off=[30,-40,20,-25,35],big=[0,0,0,0,0],t=0,p=-1,msg='',smsv=-1;
  const holeY=i=>100+off[i];
  const pass=()=>{for(let i=1;i<5;i++)if(Math.abs(holeY(i)-holeY(0))>14+big[i]*12+big[0]*12)return false;return true};
  function draw(dt){t+=dt;let s='';
   for(let i=0;i<5;i++){const x=50+i*62;s+=`<path d="M${x} 30 l18 -12 v170 l-18 12 Z" style="fill:#f6c945;stroke:#a88416"/>`;
    const hy=holeY(i),r=10+big[i]*12;s+=`<ellipse cx="${x+9}" cy="${hy}" rx="${5+big[i]*2}" ry="${r}" style="fill:var(--bg);stroke:#a88416"/>`;
    s+=`<ellipse cx="${x+9}" cy="${hy>110?55:160}" rx="4" ry="7" style="fill:var(--bg);stroke:#a88416"/>`;
    s+=`<text x="${x+9}" y="214" text-anchor="middle" style="font:600 9px Barlow;fill:${big[i]?'var(--bad)':'var(--ink)'}">${N[i]}</text>`}
   s+=`<text x="8" y="${holeY(0)+4}" style="font:700 11px Barlow;fill:var(--bad)">hazard</text>`;
   const ok=pass();
   if(p>=0){const bi=[1,2,3,4].find(i=>Math.abs(holeY(i)-holeY(0))>14+big[i]*12+big[0]*12);const xe=ok?350:50+bi*62;const xx=Math.min(xe,10+p*340);
    s+=`<line x1="40" y1="${holeY(0)}" x2="${xx}" y2="${holeY(0)}" style="stroke:var(--bad);stroke-width:3"/><circle cx="${xx}" cy="${holeY(0)}" r="5" style="fill:var(--bad)"/>`;
    if(ok&&xx>=345)s+=`<text x="345" y="${holeY(0)-10}" text-anchor="end" style="font:700 12px Barlow;fill:var(--bad)">ACCIDENT</text>`;
    else if(xx>=xe-1&&!ok)s+=`<text x="${xe}" y="${holeY(0)-12}" text-anchor="middle" style="font:700 11px Barlow;fill:var(--good)">stopped</text>`;
    p=Math.min(1.2,p+dt*.35)}
   if(smsv>=0){const L=smsv===0?['Safety policy','Safety risk mgmt','Safety assurance','Safety promotion']:['1 Hazard identification','2 Risk assessment','3 Mitigation','4 Monitor (ALARP)'];
    s+=`<rect x="20" y="40" width="320" height="140" rx="10" style="fill:var(--card);stroke:var(--ink);opacity:.96"/><text x="180" y="62" text-anchor="middle" class="lbl">${smsv===0?'SMS: four components':'Safety risk management'}</text>`;
    L.forEach((n,i)=>{s+=`<rect x="${30+(i%2)*155}" y="${74+Math.floor(i/2)*50}" width="145" height="40" rx="7" style="fill:${smsv===1&&i===0?'var(--hot)':'var(--ip)'}"/><text x="${102+(i%2)*155}" y="${99+Math.floor(i/2)*50}" text-anchor="middle" style="font:700 11.5px Barlow;fill:#fff">${n}</text>`})}
   f.innerHTML=s;
   k.innerHTML=`<div><small>Holes lined up</small><b class="${ok?'dn':'up'}">${ok?'yes':'no'}</b></div><div><small>Latent</small><b>${big.some(b=>b)?'present':'none'}</b></div><div><small>Outcome</small><b>${ok?'accident':'safe'}</b></div>`;
   say.innerHTML=msg||'Move the holes with the slider, then send a hazard through.'}
  const c=root.querySelector('#sw-c');
  const sA=U.slider(c,{label:'Alignment of the holes',min:0,max:100,val:0,fmt:v=>v+' %',on:v=>{const base=[30,-40,20,-25,35];off=base.map(b=>b*(1-v/100))}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Send a hazard</button><button type="button" class="btn">Latent condition</button>';c.appendChild(bt);
  const [bH,bL]=bt.querySelectorAll('button');
  bH.addEventListener('click',()=>{p=0;smsv=-1});
  bL.addEventListener('click',()=>{big[0]=big[0]?0:1;msg=big[0]?'Latent condition at management level (e.g. mandatory stall training dropped): a bigger hole that waits, unseen, for other holes to line up.':''});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';smsv=-1;gen++;big=[0,0,0,0,0];p=-1};
  const to=(v,ms,done)=>{const g=gen;U.tween(sA.get(),v,ms,x=>{if(g===gen)sA.set(x)},()=>{if(g===gen&&done)done()})};
  return{
   align(){clr();sA.set(0);L(()=>bH.click(),300);L(()=>{msg='Holes not aligned: one defence stops the hazard.';to(100,1800,()=>{bH.click();msg='Every hole lined up: the hazard passes all the defences.'})},3200)},
   latent(){clr();sA.set(55);big[0]=1;msg='Latent condition: a large hole made by a management decision long before the flight.';L(()=>{big[3]=1;msg='Add an active failure at the crew level\u2026';},1800);L(()=>bH.click(),3000)},
   sms(v){clr();sA.set(0);smsv=v;msg=v===0?'Policy, risk management, assurance, promotion. Promotion = training and safety communication.':'First identify the hazard; then assess and mitigate. Risk is reduced, never eliminated.'}
  };
 }
});
}
