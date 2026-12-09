/* 040-02-03 Barotrauma. Middle ear linked to the nasopharynx (throat) by the Eustachian tube, which acts like a flutter
   valve: air OUT of the middle ear escapes easily (climb, middle-ear pressure higher), air IN needs active opening
   (swallow, yawn, Valsalva) and the lower pressure in the middle ear during descent pulls the soft walls shut. With a
   cold the tissue is swollen: equalisation fails -> pain, hearing loss, possible ruptured eardrum, worst in FAST
   descents (largest pressure change per 1000 ft near the ground). Remedy: stop descent, climb back, Valsalva, then
   descend slowly. Sinuses: same physics, pain around eyes/forehead/cheeks. Teeth (barodontalgia): gas near the root
   of a damaged/filled tooth. GI tract: trapped gas expands in the climb (Boyle). Indicative thresholds. */
{
const U=ATPL.U;
ATPL.add({id:'hh-baro',subj:'040',sub:'040-02-03',n:1,
 title:'Barotrauma: ears, sinuses, teeth, gut',
 short:'Eustachian tube vents easily in the climb, shuts in the descent; a cold blocks it; stop, climb back, descend slowly',
 weight:'~22%',
 expl:'Your body has small air pockets: the <b>middle ear</b>, the <b>sinuses</b>, gaps near tooth roots, gas in the gut. When the outside pressure changes, the air inside must follow. The middle ear is connected to the <b>throat</b> by the <b>Eustachian tube</b>. In the <b>climb</b> the extra air pushes its way out by itself. In the <b>descent</b> the tube stays shut: you must swallow, yawn or blow against a pinched nose (Valsalva) to let air in. With a <b>cold</b> the tube is swollen and will not open: the eardrum is pushed in, it hurts and can tear. That pain from an unequal pressure is <b>barotrauma</b>.',
 traps:[
  {q:'The Eustachian tube connects the MIDDLE ear with the back of the throat (nasopharynx). It equalises the pressure on the two sides of the eardrum.',
   a:'<span class="no">Not</span> the inner ear and there is no \u201cotolith tube\u201d. Swallowing or yawning opens it.',
   show:s=>s.go('des',1500,0)},
  {q:'Ear barotrauma is most likely in the DESCENT: the middle ear is at a lower pressure than the cabin and that pulls the tube walls shut. In the climb the air vents out by itself.',
   a:'Barotrauma = pressure difference between a gas-filled body cavity and the surroundings.',
   show:s=>s.cmp()},
  {q:'Do not fly with a cold: the swollen tube cannot equalise, giving severe ear (or sinus) pain, hearing loss and even a ruptured eardrum, worst in FAST descents.',
   a:'Antibiotics or \u201ccold remedies before every flight\u201d do not make it safe. Sinus pain sits around eyes, nose and forehead.',
   show:s=>s.go('des',3000,1)},
  {q:'If it hurts in the descent: stop the descent, climb back until the pain eases, equalise (Valsalva, swallow, yawn), then descend again at a lower rate.',
   a:'<span class="no">Never</span> increase the rate of descent and do not stop swallowing.',
   show:s=>s.fix()},
  {q:'Gut gas EXPANDS in the climb (Boyle: at 18 000 ft it is about double, at 25 000 ft about 2.7\u00d7): pain, even fainting after a decompression. Avoid fizzy drinks and gassy food before flight.',
   a:'Barodontalgia (tooth pain) comes from a damaged or badly filled tooth, near the root; healthy teeth do not give it.',
   show:s=>s.gut()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="bo-f" viewBox="0 0 360 230" role="img" aria-label="Middle ear and Eustachian tube"></svg></div>
  <div class="kv" id="bo-k"></div><p class="say" id="bo-say"></p><div class="ctls" id="bo-c"></div>`;
  const f=root.querySelector('#bo-f'),k=root.querySelector('#bo-k'),say=root.querySelector('#bo-say'),c=root.querySelector('#bo-c');
  const P=h=>1013.25*Math.pow(1-6.8756e-6*Math.max(0,h),5.2559);
  let alt=8000,pm=P(8000),msg='',run=false,sw=0,open=0,lockd=false,hold=0,maxA=8000;
  const ph=U.seg(c,{label:'Phase',opts:[['cl','Climb'],['lv','Level'],['des','Descent']],val:'lv',on:()=>{run=true}});
  const sR=U.slider(c,{label:'Cabin rate of climb / descent',min:300,max:3000,step:100,val:1500,fmt:v=>U.fmtN(v)+' ft/min'});
  const cold=U.seg(c,{label:'Nose and throat',opts:[['0','Healthy'],['1','Cold (swollen)']],val:'0'});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Swallow / Valsalva</button><button type="button" class="btn">Level off, climb back</button>';c.appendChild(bt);
  const [bV,bC]=bt.querySelectorAll('button');
  const tryOpen=active=>{const d=P(alt)-pm,cl=cold.get()==='1';const lim=cl?12:(active?90:0);
   if(d>0&&d<=lim){pm=P(alt);open=.6;lockd=false;return true}
   if(d>lim&&d>0)lockd=true;return false};
  bV.addEventListener('click',()=>{if(!tryOpen(true))msg=cold.get()==='1'?'Valsalva fails: the swollen tube will not open.':'Too late: the difference is so large that the tube is sucked shut. Climb back first.';else msg='Click: the tube opens and the middle ear equalises.'});
  bC.addEventListener('click',()=>{ph.set('cl');hold=1});
  function draw(dt){const rate=sR.get()/60,p=ph.get(),cl=cold.get()==='1';
   if(p==='cl')alt=Math.min(25000,alt+rate*dt*6);else if(p==='des')alt=Math.max(0,alt-rate*dt*6);
   if(hold&&p==='cl'&&P(alt)-pm<8){ph.set('lv');hold=0;msg='Pressure matched again: equalise, then descend more slowly.'}
   const pa=P(alt);
   if(pm-pa>(cl?40:12)){pm=pa+ (cl?40:12)*.5;open=.4}
   sw+=dt;if(!cl&&sw>1.6){sw=0;if(p==='des'&&pa-pm<25)tryOpen(true)}
   open=Math.max(0,open-dt);
   const d=pa-pm,ad=Math.abs(d);
   const pain=ad<10?'none':ad<22?'pressure':ad<60?'PAIN':'drum at risk';
   const bulge=Math.max(-14,Math.min(14,d*.14));
   let s=`<path d="M10 70 C40 60 70 62 100 70 L100 150 C70 158 40 160 10 150 Z" style="fill:var(--line)"/>`;
   s+=`<text x="16" y="62" class="lbl2">outer ear canal</text>`;
   s+=`<path d="M100 60 Q${100+bulge} 110 100 160" style="fill:none;stroke:${ad>22?'var(--bad)':'var(--ink)'};stroke-width:4"/>`;
   s+=`<text x="104" y="52" class="lbl2">eardrum</text>`;
   s+=`<path d="M104 70 L190 70 Q210 70 210 95 L210 140 Q210 158 190 158 L104 158 Z" style="fill:var(--card);stroke:var(--ink)"/>`;
   s+=`<text x="120" y="100" class="lbl">middle ear</text><text x="120" y="116" class="lbl2">${U.fmtN(pm,0)} hPa</text>`;
   const w=open>0?9:(lockd||cl?1.5:4);
   s+=`<path d="M200 150 Q250 175 300 200" style="fill:none;stroke:${cl?'var(--bad)':'var(--pt)'};stroke-width:${w*2+6};stroke-linecap:round;opacity:.35"/><path d="M200 150 Q250 175 300 200" style="fill:none;stroke:var(--bg);stroke-width:${w};stroke-linecap:round"/>`;
   s+=`<text x="232" y="160" class="lbl2" transform="rotate(26 232 160)">Eustachian tube</text>`;
   s+=`<rect x="290" y="196" width="66" height="26" rx="8" style="fill:var(--line)"/><text x="323" y="213" text-anchor="middle" class="lbl2">throat</text>`;
   s+=`<text x="14" y="190" class="lbl">cabin ${U.fmtN(pa,0)} hPa</text><text x="14" y="206" class="lbl2">cabin altitude ${U.fmtN(alt,0)} ft</text>`;
   const arrow=d>8?'\u2192 drum pushed IN':d<-8?'\u2190 drum pushed OUT':'equal';
   s+=`<text x="14" y="30" style="font:700 13px Barlow;fill:${ad>40?'var(--bad)':'var(--ink)'}">${arrow}</text>`;
   s+=`<text x="230" y="30" class="lbl2">gut gas \u00d7${(1013.25/pa).toFixed(1)}</text><ellipse cx="300" cy="54" rx="${10*Math.sqrt(1013.25/pa)}" ry="${8*Math.sqrt(1013.25/pa)}" style="fill:var(--hot);opacity:.5"/>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>\u0394P on eardrum</small><b class="${ad>40?'dn':''}">${U.fmtN(ad,0)}<i>hPa</i></b></div><div><small>Tube</small><b>${open>0?'open':lockd||cl?'shut':'closed'}</b></div><div><small>Feeling</small><b class="${ad>22?'dn':''}" style="font-size:17px">${pain}</b></div>`;
   say.innerHTML=msg||(p==='cl'?'Climbing: the middle-ear air pushes the tube open by itself, little puffs out.':p==='des'?(cl?'Descending with a cold: no air gets back in, the drum is pushed inwards.':'Descending: air must be let IN by swallowing; healthy you do it without noticing.'):'Choose Climb or Descent.')}
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++;hold=0;lockd=false};
  const reset=a=>{alt=a;pm=P(a)};
  return{
   go(p,r,cd){clr();cold.set(String(cd));sR.set(r);reset(p==='des'?8000:0);ph.set(p);msg=cd?'Cold + fast descent: the tube stays shut and the pressure difference grows quickly.':'';L(()=>msg='',4000)},
   cmp(){clr();cold.set('1');sR.set(1500);reset(0);ph.set('cl');msg='Climb with a cold: air still escapes outwards, only small differences.';L(()=>{reset(8000);ph.set('des');msg='Now descend: the lower middle-ear pressure sucks the tube shut. Much worse.'},4500)},
   fix(){clr();cold.set('0');sR.set(3000);reset(8000);pm=P(8000);ph.set('des');lockd=true;sw=-99;msg='Fast descent without equalising\u2026';
    L(()=>{msg='Pain: stop the descent and climb back.';bC.click()},3500);
    L(()=>{sw=0;sR.set(600);ph.set('des');msg='Equalised: now descend at a gentle rate, swallowing often.'},8500)},
   gut(){clr();cold.set('0');sR.set(3000);reset(0);ph.set('cl');msg='Unpressurised climb: watch the gut gas grow (Boyle\u2019s law).';L(()=>{reset(18000);ph.set('lv');msg='18 000 ft: the trapped gas has about doubled.'},4000)}
  };
 }
});
}
