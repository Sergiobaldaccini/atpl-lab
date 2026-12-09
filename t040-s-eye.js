/* 040-02-02 The eye: optics, accommodation, refractive errors, eye diseases, lenses.
   Model (indicative): demand D = 1/distance (dioptres). Refractive error E (+ = too strong, myopia).
   Need N = D - E; accommodation used = clamp(N,0,A); residual R = used - N (R>0 focus in front, R<0 behind).
   Average amplitude of accommodation A = max(0.5, 18.5 - 0.3 x age) (Hofstetter mean). */
{
const U=ATPL.U;
ATPL.add({id:'hp-eye',subj:'040',sub:'040-02-02',n:1,
 title:'The eye: focusing, defects and diseases',
 short:'Cornea, pupil, lens, retina; myopia, hypermetropia, presbyopia, astigmatism, cataract, glaucoma; contact lenses',
 weight:'~12%',
 expl:'Light passes the <b>cornea</b> (it does most of the bending), the <b>pupil</b> in the iris (it sets how much light gets in), and the <b>lens</b>, which the <b>ciliary muscle</b> makes rounder to focus on near things (<b>accommodation</b>). The image must land exactly on the <b>retina</b>; the sharpest spot is the <b>fovea</b>. If it lands in front, you are short-sighted (<b>myopia</b>); behind, long-sighted (<b>hypermetropia</b>). With age the lens stiffens and near focus is lost (<b>presbyopia</b>).',
 traps:[
  {q:'Short-sighted (myopia): the image forms IN FRONT of the retina when looking far. Long-sighted (hypermetropia): BEHIND it.',
   a:'Myopia = eye too long or too strong; corrected with a concave (minus) lens.',
   show:s=>s.set('myo','far',30,false)},
  {q:'Presbyopia = loss of ELASTICITY of the lens with age (typically from the mid-40s, almost everyone over 50). Near objects blur; it cannot be prevented.',
   a:'It is long-sightedness linked to age, not a cornea or eyeball-length problem. Reading glasses fix it.',
   show:s=>s.age()},
  {q:'The CORNEA does most of the refraction; the LENS fine-tunes it (accommodation, by the ciliary muscle); the PUPIL controls the amount of light.',
   a:'For a near object the lens becomes more spherical (fatter).',
   show:s=>s.set('norm','near',25,false)},
  {q:'Astigmatism = the cornea is not evenly curved, so lines in one direction focus at a different place than lines in the other.',
   a:'Corrected with cylindrical lenses.',
   show:s=>s.set('ast','far',30,false)},
  {q:'Cataract = CLOUDING of the lens (age, UV exposure), treated by surgery. Glaucoma = raised PRESSURE inside the eyeball: the visual field shrinks without you noticing, can end in blindness; found by measuring eye pressure.',
   a:'Glaucoma is high, not low, pressure. Oxygen does not restore the lost field.',
   show:s=>s.set('glau','far',55,false)},
  {q:'Contact lenses: allowed for DISTANT vision (monofocal, non-tinted, well tolerated; no orthokeratology lenses), with spare glasses carried. Risk: dry, oxygen-starved cornea in the dry, low-pressure cabin.',
   a:'Not for near vision only; not \u201cany type\u201d.',
   show:s=>s.set('myo','far',30,true)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ey-f" viewBox="0 0 360 200" role="img" aria-label="Eye cross-section"></svg></div>
  <div class="kv" id="ey-k"></div><p class="say" id="ey-say"></p><div class="ctls" id="ey-c"></div>`;
  const f=root.querySelector('#ey-f'),k=root.querySelector('#ey-k'),say=root.querySelector('#ey-say'),c=root.querySelector('#ey-c');
  let msg='';
  function draw(){
   const cond=sC.get(),dist=sD.get(),age=sA.get(),cor=sK.get()==='on';
   const A=Math.max(0.5,18.5-0.3*age),D=dist==='near'?2.5:0;
   let E=cond==='myo'?2:cond==='hyp'?-2:0;
   let lensAdd=0;
   if(cor){if(cond==='myo'||cond==='hyp')lensAdd=-E;else if(D>0&&A<2.5+0.5)lensAdd=2.5}
   const N=D-E-lensAdd,used=Math.max(0,Math.min(A,N)),R=used-N;
   const fx=Math.max(120,Math.min(268,238-R*14));
   const lensW=8+used*1.6,pup=sL.get()==='dim'?14:6;
   let s='';
   // eyeball
   s+=`<circle cx="170" cy="100" r="70" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/>`;
   s+=`<path d="M238 70 A70 70 0 0 1 238 130" style="fill:none;stroke:var(--hot);stroke-width:6"/>`;
   s+=`<path d="M112 60 Q90 100 112 140" style="fill:none;stroke:var(--cold);stroke-width:4"/>`;
   s+=`<line x1="122" y1="58" x2="122" y2="${100-pup}" style="stroke:var(--ip);stroke-width:5"/><line x1="122" y1="${100+pup}" x2="122" y2="142" style="stroke:var(--ip);stroke-width:5"/>`;
   const cl=cond==='cat'?'opacity:.9;fill:#c9c2a8':'opacity:.55;fill:var(--cold)';
   s+=`<ellipse cx="134" cy="100" rx="${lensW/2+3}" ry="26" style="${cl};stroke:var(--ink)"/>`;
   s+=`<line x1="134" y1="70" x2="134" y2="60" style="stroke:var(--mute);stroke-width:3"/><line x1="134" y1="130" x2="134" y2="140" style="stroke:var(--mute);stroke-width:3"/>`;
   s+=`<path d="M238 92 L300 86 M238 108 L300 114" style="stroke:var(--mute);stroke-width:5;fill:none"/>`;
   // rays
   const ys=dist==='far'?[82,118]:[86,114];
   const srcX=dist==='far'?0:40;
   const blurA=cond==='cat'?0.35:1;
   ys.forEach(y=>{const sy=dist==='far'?y:100;
    s+=`<path d="M${srcX} ${sy} L112 ${y} L134 ${y+(y<100?2:-2)} L${fx} 100 L${fx+(238-fx)} ${100+(100-y)*(238-fx)/(fx-134)}" style="fill:none;stroke:var(--hot);stroke-width:1.6;opacity:${blurA}"/>`});
   if(cond==='ast')s+=`<path d="M112 100 L${fx-26} 100" style="stroke:var(--hot);stroke-width:1.6"/><circle cx="${fx-26}" cy="100" r="4" style="fill:var(--pt)"/>`;
   s+=`<circle cx="${fx}" cy="100" r="4" style="fill:var(--hot)"/>`;
   if(dist==='near')s+=`<path d="M40 88 V112" style="stroke:var(--ink);stroke-width:4"/><text x="40" y="132" text-anchor="middle" class="lbl2">40 cm</text>`;
   else s+=`<text x="4" y="70" class="lbl2">from far</text>`;
   if(cor&&lensAdd!==0)s+=`<path d="M86 66 Q${lensAdd<0?96:78} 100 86 134" style="fill:none;stroke:var(--good);stroke-width:4"/><text x="70" y="160" class="lbl2" style="fill:var(--good)">${lensAdd<0?'concave':'convex'} lens</text>`;
   if(cond==='glau'){s+=`<text x="170" y="110" text-anchor="middle" style="font:700 22px Barlow;fill:var(--bad)">P \u2191</text>`}
   s+=`<text x="100" y="40" class="lbl2">cornea</text><text x="124" y="190" class="lbl2">lens + ciliary m.</text><text x="244" y="58" class="lbl2">retina</text><text x="242" y="104" class="lbl2">fovea</text><text x="296" y="80" class="lbl2">optic nerve</text><text x="104" y="166" class="lbl2">iris/pupil</text>`;
   f.innerHTML=s;
   const where=cond==='ast'&&!cor?'2 foci':cond==='cat'?'hazy':Math.abs(R)<0.25?'on retina':R>0?'in front':'behind';
   k.innerHTML=`<div><small>Focus needed</small><b>${D.toFixed(1)}<i>D</i></b></div><div><small>Lens can add</small><b>${A.toFixed(1)}<i>D</i></b></div><div><small>Image</small><b style="color:${where==='on retina'?'var(--good)':'var(--bad)'}">${where}</b></div>`;
   const t={norm:'Normal eye.',myo:'Myopia: eye too strong/long. Far images fall in front of the retina.',hyp:'Hypermetropia: eye too weak/short. The lens must work even for far objects; near ones fall behind.',ast:'Astigmatism: uneven cornea, two focal lines: never fully sharp.',cat:'Cataract: the lens is clouded, light is scattered: dim, hazy vision, glare.',glau:'Glaucoma: high pressure inside the eye slowly kills nerve fibres: the visual field shrinks unnoticed.'}[cond];
   say.innerHTML=msg||t+(where==='on retina'?'':' <b>Blurred.</b>')}
  const sC=U.seg(c,{label:'Eye',opts:[['norm','Normal'],['myo','Myopia'],['hyp','Hypermetropia'],['ast','Astigmatism'],['cat','Cataract'],['glau','Glaucoma']],val:'norm',on:()=>{msg='';draw()}});
  const sD=U.seg(c,{label:'Looking at',opts:[['far','Far (horizon)'],['near','Near (chart, 40 cm)']],val:'far',on:()=>{msg='';draw()}});
  const sA=U.slider(c,{label:'Age',min:20,max:70,val:30,fmt:v=>v+' yr',on:()=>{msg='';draw()}});
  const sL=U.seg(c,{label:'Light',opts:[['bright','Bright: small pupil'],['dim','Dim: wide pupil']],val:'bright',on:draw});
  const sK=U.seg(c,{label:'Correction',opts:[['off','None'],['on','Glasses / lenses']],val:'off',on:()=>{msg='';draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  return{
   set(cond,d,age,cor){clr();sC.set(cond,false);sD.set(d,false);sA.set(age,false);sK.set(cor?'on':'off',false);draw();
    if(cor){L(()=>{msg='Concave lens (contact lens or glasses) moves the image back onto the retina.';draw()},200)}},
   age(){clr();sC.set('norm',false);sD.set('near',false);sK.set('off',false);sA.set(30,false);msg='Age 30: plenty of accommodation, the chart is sharp.';draw();
    L(()=>{sA.set(60,false);msg='Age 60: the stiff lens cannot add 2.5 D any more: presbyopia, the chart is blurred.';draw()},2000);
    L(()=>{sK.set('on',false);msg='Reading glasses (convex) supply the missing power.';draw()},4000)}
  };
 }
});
}
