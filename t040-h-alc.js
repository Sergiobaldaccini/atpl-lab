/* 040-02-03 Alcohol. Widmark: peak BAC (per mille) ~ grams / (r x kg), r ~0.68 men / 0.55 women (0.6 used).
   1 unit = 10 g (UK 8 g). Absorption: ~45 min fasting, slower and lower peak with food. Elimination roughly constant
   ~0.1-0.2 per mille per hour (0.15 used; textbook 0.015 %/h), cannot be sped up (coffee, oxygen, exercise, sleep).
   EU rules for crew: no alcohol in the 8 h before reporting for duty/standby; BAC not above 0.2 per mille
   (20 mg/100 ml = 0.02 %) at the start of and during duty; operator may be stricter; none during duty.
   Effects: overconfidence, loss of caution even with small amounts, less hypoxia tolerance (histotoxic), vestibular
   effects for hours (positional alcohol nystagmus), disturbed sleep, intensifies medicines.
   Dependence signs: rising tolerance, withdrawal, morning shakes, drinking alone, gulping first drinks, anger when
   criticised; social isolation. */
{
const U=ATPL.U;
ATPL.add({id:'hh-alc',subj:'040',sub:'040-02-03',n:4,
 title:'Alcohol: limits and elimination',
 short:'0.2 \u2030 and 8 h before reporting; elimination ~0.15 \u2030/h, nothing speeds it up; signs of dependence',
 weight:'~15%',
 expl:'Alcohol goes from the stomach and gut into the blood in about an hour (slower if you have eaten). The liver then removes it at a <b>fixed rate</b>, roughly <b>0.1\u20130.2 \u2030 per hour</b>; coffee, oxygen, exercise or sleep do <b>not</b> speed it up. For crew the rules are two at once: <b>no drink in the 8 hours before reporting</b>, and a blood level <b>not above 0.2 \u2030</b> (20 mg per 100 ml, 0.02 %) at the start of and during duty. After a heavy evening the level can still be over the limit next morning, and the hangover effects last even longer.',
 traps:[
  {q:'EU limit for flight and cabin crew: 0.2 per mille (0.2 g/l = 20 mg/100 ml = 0.02 %) when reporting and during duty, AND no alcohol in the 8 h before reporting. The operator may be stricter.',
   a:'<span class="no">Not</span> 2 \u2030 and not 0.2 %. Both rules apply together: 8 h is a minimum, not a guarantee.',
   show:s=>s.set(6,0,10)},
  {q:'Alcohol leaves the blood at a roughly constant rate (about 0.15 \u2030 per hour): 0.6 \u2030 takes about 4 hours to clear. Coffee, cold showers or oxygen do not speed it up.',
   a:'Eating while drinking slows absorption and lowers the peak; it does not speed up elimination.',
   show:s=>s.coffee()},
  {q:'A pilot who has been drinking heavily for days and is called out early can rightly declare himself unfit: blood alcohol and hangover effects can remain well into the next day.',
   a:'Being under the legal number is not the same as being fit (EU rules: do not fly if you know you are not fit).',
   show:s=>s.set(12,0,14)},
  {q:'Even small amounts reduce caution and give over-confidence; alcohol makes the brain more sensitive to hypoxia, upsets the inner ear for hours and intensifies the side effects of medicines.',
   a:'<span class="no">No</span> better vision, no protection against hypoxia; the first feeling is relaxation.',
   show:s=>s.set(2,1,4)},
  {q:'Signs of developing dependence: rising tolerance, withdrawal symptoms such as morning shakes, drinking alone, gulping the first drinks, anger when the habit is criticised.',
   a:'A crew member suspected of alcohol misuse must not fly and needs medical help; one who is visibly under the influence must be stopped from operating.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="graph" id="al-g" style="height:250px"></div>
  <div class="kv" id="al-k"></div><p class="say" id="al-say"></p><div class="ctls" id="al-c"></div>`;
  const g=root.querySelector('#al-g'),k=root.querySelector('#al-k'),say=root.querySelector('#al-say'),c=root.querySelector('#al-c');
  let msg='',cof=0;const EL=0.15;
  function curve(units,food,mass){const A=units*10,r=0.6,peak=A/(r*mass)*(food?0.8:1),ta=food?1.6:0.75;const pts=[];let b=0;
   for(let t=0;t<=24;t+=0.1){const inn=t<ta?peak*(0.1/ta):0;b=Math.max(0,b+inn-EL*0.1*(t>0.2?1:0));pts.push([t,b])}return pts}
  function draw(){const u=sU.get(),food=sF.get()==='1',m=sM.get(),rep=sR.get();
   const W=g.clientWidth||340,H=g.clientHeight||250,x0=36,x1=W-10,y0=H-28,y1=14;
   const pts=curve(u,food,m),mx=Math.max(1.2,...pts.map(p=>p[1]))*1.1;
   const sx=t=>x0+(x1-x0)*t/24,sy=b=>y0-(y0-y1)*b/mx;
   let s='';for(let t=0;t<=24;t+=4)s+=`<text x="${sx(t)}" y="${y0+16}" text-anchor="middle" class="lbl2">${t} h</text>`;
   for(let b=0;b<=mx;b+=mx>2?0.5:0.2)s+=`<text x="${x0-4}" y="${sy(b)+4}" text-anchor="end" class="lbl2">${b.toFixed(1)}</text><line x1="${x0}" x2="${x1}" y1="${sy(b)}" y2="${sy(b)}" style="stroke:var(--line)"/>`;
   s+=`<line x1="${x0}" x2="${x1}" y1="${sy(0.2)}" y2="${sy(0.2)}" style="stroke:var(--bad);stroke-width:2;stroke-dasharray:6 4"/><text x="${x1}" y="${sy(0.2)-4}" text-anchor="end" style="font:700 11px Barlow;fill:var(--bad)">0.2 \u2030 limit</text>`;
   s+=`<rect x="${sx(0)}" y="${y1}" width="${sx(8)-sx(0)}" height="${y0-y1}" style="fill:var(--ip);opacity:.07"/><text x="${sx(8)}" y="${y1+12}" text-anchor="end" class="lbl2" style="fill:var(--ip)">8 h rule</text>`;
   s+=`<path d="${pts.map((p,i)=>(i?'L':'M')+sx(p[0]).toFixed(1)+' '+sy(p[1]).toFixed(1)).join('')}" style="fill:none;stroke:var(--hot);stroke-width:2.5"/>`;
   const br=(pts.find(p=>Math.abs(p[0]-rep)<0.05)||[0,0])[1];
   s+=`<line x1="${sx(rep)}" x2="${sx(rep)}" y1="${y1}" y2="${y0}" style="stroke:var(--ink);stroke-width:2"/><circle cx="${sx(rep)}" cy="${sy(br)}" r="5" style="fill:var(--ink)"/><text x="${sx(rep)+(rep>16?-4:4)}" y="${y0-6}" text-anchor="${rep>16?'end':'start'}" class="lbl">report</text>`;
   if(cof)s+=`<text x="${x0+8}" y="${y1+28}" style="font:700 12px Barlow;fill:var(--mute)">\u2615 coffee: curve unchanged</text>`;
   g.innerHTML=`<svg viewBox="0 0 ${W} ${H}">${s}</svg>`;
   const peak=Math.max(...pts.map(p=>p[1])),clear=(pts.find((p,i)=>i>10&&p[1]<=0.2&&pts[i-1][1]>0)||pts.find((p,i)=>i>10&&p[1]<=0.2)||[0])[0];
   const ok=br<=0.2&&rep>=8;
   k.innerHTML=`<div><small>Peak</small><b>${peak.toFixed(2)}<i>\u2030</i></b></div><div><small>At report</small><b class="${br>0.2?'dn':''}">${br.toFixed(2)}<i>\u2030</i></b></div><div><small>Legal?</small><b class="${ok?'up':'dn'}">${ok?'yes':'NO'}</b></div>`;
   say.innerHTML=msg||(rep<8?'Reporting less than 8 h after drinking: not allowed, whatever the level.':br>0.2?'Still above 0.2 \u2030 at report time.':`Below 0.2 \u2030 after about ${clear.toFixed(1)} h. Fit is a separate question.`)}
  const sU=U.slider(c,{label:'Drinks (units of 10 g alcohol)',min:0,max:12,step:1,val:4,on:draw});
  const sR=U.slider(c,{label:'Report for duty, hours after the last drink',min:0,max:24,step:0.5,val:10,fmt:v=>v+' h',on:draw});
  const sM=U.slider(c,{label:'Body mass',min:50,max:110,step:5,val:75,fmt:v=>v+' kg',on:draw});
  const sF=U.seg(c,{label:'Stomach',opts:[['0','Empty'],['1','With a meal']],val:'0',on:draw});
  U.observe(g,draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';cof=0};
  return{
   set(u,f,r){clr();sU.set(u);sF.set(String(f));sR.set(r);sM.set(75);msg=u===6?'6 drinks, report 10 h later: 8 h respected, but is the level below 0.2 \u2030?':u===12?'Days of heavy drinking, called out early: still over the limit and hung over.':'Just 2 drinks: small level, but caution and judgement already reduced.';draw();if(u===6)L(()=>{msg='';draw()},4000)},
   coffee(){clr();sU.set(5);sF.set('0');sR.set(6);sM.set(75);cof=1;msg='Coffee, oxygen, a shower: the slope stays the same, about 0.15 \u2030 per hour.';draw()}
  };
 }
});
}
