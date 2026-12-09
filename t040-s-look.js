/* 040-02-02 Lookout and vision in flight: scanning (10 deg sectors, ~1 s each), constant-bearing collision course
   (target does not move in the windscreen, grows slowly then very fast), empty-field myopia (focus ~1-2 m),
   blind spot with one eye obstructed, sunglasses (neutral grey ~15 % transmission; avoid polarised, photochromic,
   strongly coloured), depth cues (binocular for near: stereopsis + convergence; monocular for far). */
{
const U=ATPL.U;
ATPL.add({id:'hp-look',subj:'040',sub:'040-02-02',n:3,
 title:'Lookout: scanning, empty field, blind spot, sunglasses',
 short:'A collision target does not move; scan 10\u00b0 blocks; empty-field myopia; polarised lenses; depth cues',
 weight:'~10%',
 expl:'Only the small central area of the eye sees sharply, so the sky must be searched in small blocks: move the eyes about <b>10\u00b0</b>, stop about <b>1 second</b>, repeat. An aircraft on a <b>collision course</b> stays at the <b>same spot</b> on the windscreen and hardly grows until the last seconds, so it does not attract the eye. In an empty sky (haze, above a cloud layer) the eyes relax and focus about 1\u20132 m away (<b>empty-field myopia</b>): look at a wingtip or a cloud edge to reset them.',
 traps:[
  {q:'An aircraft on a collision course shows NO relative movement on the windscreen and grows slowly, then suddenly (\u201cblossom effect\u201d).',
   a:'Peripheral vision is good at movement, so a non-moving target is easily missed: only a deliberate scan finds it.',
   show:s=>s.run('stare')},
  {q:'Daytime scan: blocks of about 10\u00b0, at least about 1 second each, so the fovea can focus and detect.',
   a:'Large fast sweeps see nothing: the eye is blind while it moves (saccade).',
   show:s=>s.run('scan')},
  {q:'Empty-field myopia: with nothing to look at (haze, clear sky above fog/cloud), the eye focuses 1\u20132 m ahead. Fix: focus regularly on a DISTANT object (wingtip, cloud edge).',
   a:'Even perfect eyes become \u201cshort-sighted\u201d without visual cues. Not an eye disease, no doctor needed.',
   show:s=>s.run('empty')},
  {q:'Blind spot: normally each eye covers the other\u2019s. If one eye is blocked (window post) and the gaze is fixed, a target on a constant bearing can sit in the blind spot of the other eye.',
   a:'Move the head and eyes; scan.',
   show:s=>s.run('blind')},
  {q:'Sunglasses: neutral GREY, absorbing about 85 % of light (good optics, UV protection). Avoid POLARISED (dark LCD screens, stress patterns in the windshield, hide glints of other aircraft), photochromic (the windshield blocks the UV that darkens them; slow) and strongly coloured lenses.',
   a:'Avoid: yellow, polarised, photochromic.',
   show:s=>s.glasses('pol')},
  {q:'Depth: binocular cues (STEREOPSIS + convergence) work only for NEAR objects (up to roughly 200 m); far away we use monocular cues: size, overlap/obscuration, texture, linear and atmospheric perspective, motion parallax.',
   a:'So a pilot who loses one eye loses only SOME depth cues (monocular cues stay). Medical: monocular Class 1 applicants are normally unfit.',
   show:s=>s.glasses('grey')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="lk-f" viewBox="0 0 360 200" role="img" aria-label="Windscreen view"></svg></div>
  <div class="kv" id="lk-k"></div><p class="say" id="lk-say"></p><div class="ctls" id="lk-c"></div>`;
  const f=root.querySelector('#lk-f'),k=root.querySelector('#lk-k'),say=root.querySelector('#lk-say'),c=root.querySelector('#lk-c');
  let msg='',T=60,run=false,cell=0,ct=0,seen=null,refocus=0;
  const TX=250,TY=78;
  function draw(dt){
   if(run){T=Math.max(0,T-dt*4);ct+=dt;if(ct>0.9){ct=0;cell=(cell+1)%10}}
   if(refocus>0)refocus-=dt;
   const mode=sM.get(),gl=sG.get(),fld=sF.get();
   const size=Math.min(40,1.2+90/(T+2));
   // fovea position
   const fx=mode==='scan'?30+cell*30+15:180,fy=mode==='scan'?TY:100;
   const inFov=Math.abs(fx-TX)<22&&Math.abs(fy-TY)<30;
   const blindHit=fld==='post'&&mode==='stare';
   const needSize=(fld==='empty'&&refocus<=0)?14:3;
   const detect=!blindHit&&inFov&&size>needSize;
   if(detect&&seen===null&&run)seen=T;
   let s='';
   const sky=gl==='yel'?'#d9c15a':gl==='grey'?'#5d7f9d':'#8fc3ea';
   s+=`<rect x="0" y="0" width="360" height="200" rx="10" style="fill:${sky}"/>`;
   if(fld!=='empty')s+=`<path d="M0 150 L60 140 L120 152 L200 138 L280 150 L360 142 V200 H0z" style="fill:#6b8f5a"/><ellipse cx="80" cy="50" rx="30" ry="10" style="fill:#fff;opacity:.8"/>`;
   else s+=`<rect x="0" y="0" width="360" height="200" rx="10" style="fill:#e9eef2;opacity:.75"/>`;
   if(mode==='scan')for(let i=0;i<10;i++)s+=`<rect x="${30+i*30}" y="${TY-30}" width="30" height="60" style="fill:${i===cell?'rgba(255,255,255,.35)':'none'};stroke:rgba(0,0,0,.25)"/>`;
   // target
   const blur=(fld==='empty'&&refocus<=0)?'opacity:.45':'';
   s+=`<g style="${blur}"><rect x="${TX-size/2}" y="${TY-size/8}" width="${size}" height="${size/4+1}" rx="2" style="fill:#333"/><rect x="${TX-size/10}" y="${TY-size/3}" width="${size/5+1}" height="${size/1.5}" rx="2" style="fill:#333"/></g>`;
   if(blindHit)s+=`<circle cx="${TX}" cy="${TY}" r="24" style="fill:${sky};opacity:.95"/><text x="${TX}" y="${TY+42}" text-anchor="middle" class="lbl2">blind spot</text>`;
   if(fld==='post')s+=`<rect x="40" y="0" width="26" height="200" style="fill:#2b2f36"/><text x="53" y="196" text-anchor="middle" style="font:600 10px Barlow;fill:#fff">post</text>`;
   s+=`<circle cx="${fx}" cy="${fy}" r="20" style="fill:none;stroke:var(--hot);stroke-width:2.5;stroke-dasharray:4 3"/><text x="${fx}" y="${fy+34}" text-anchor="middle" style="font:600 10px Barlow;fill:#000">fovea</text>`;
   if(gl==='pol')s+=`<rect x="250" y="150" width="90" height="40" rx="4" style="fill:#111"/><text x="295" y="174" text-anchor="middle" style="font:600 10px Barlow;fill:#444">LCD: dark</text><path d="M110 20 q20 30 0 60 q-20 30 0 60 M160 10 q25 40 0 80" style="fill:none;stroke:#b7a3e8;stroke-width:3;opacity:.7"/>`;
   if(gl==='photo')s+=`<text x="180" y="190" text-anchor="middle" style="font:600 12px Barlow;fill:#000">lenses stay clear: no UV behind the windshield</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Time to collision</small><b>${T.toFixed(0)}<i>s</i></b></div><div><small>Image size</small><b>${(size/1.2).toFixed(1)}<i>x</i></b></div><div><small>Spotted</small><b style="color:${seen!==null?'var(--good)':'var(--bad)'}">${seen!==null?Math.round(seen)+' s':'not yet'}</b></div>`;
   if(T<=0&&run){run=false;if(!msg||msg.endsWith('\u2026'))msg=seen===null?'Never spotted.':'Spotted '+Math.round(seen)+' s before impact.'}
   say.innerHTML=msg||'Press Run. The other aircraft stays in the same place; only its size grows.'}
  const sM=U.seg(c,{label:'Eyes',opts:[['stare','Fixed ahead'],['scan','Scan 10\u00b0 blocks']],val:'scan'});
  const sF=U.seg(c,{label:'Situation',opts:[['clear','Clear day'],['empty','Empty field (haze)'],['post','One eye behind a post']],val:'clear'});
  const sG=U.seg(c,{label:'Sunglasses',opts:[['none','None'],['grey','Neutral grey'],['pol','Polarised'],['photo','Photochromic'],['yel','Yellow']],val:'none',on:()=>{msg=''}});
  const b=document.createElement('div');b.className='seg';b.innerHTML='<button type="button" class="btn">Run</button><button type="button" class="btn">Focus on wingtip</button>';c.appendChild(b);
  const [bR,bF]=b.querySelectorAll('button');
  const start=()=>{T=60;run=true;seen=null;cell=0;ct=0};
  bR.onclick=()=>{msg='';start()};bF.onclick=()=>{refocus=6;msg='Eyes refocused at a distance for a few seconds.'};
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  return{
   run(m){clr();sG.set('none',false);refocus=0;
    if(m==='stare'){sM.set('stare',false);sF.set('clear',false);msg='Eyes fixed ahead: the target never moves into the fovea\u2026'}
    if(m==='scan'){sM.set('scan',false);sF.set('clear',false);msg='Scanning 10\u00b0 blocks, ~1 s each\u2026'}
    if(m==='empty'){sM.set('scan',false);sF.set('empty',false);msg='Empty field: eyes focus 1\u20132 m away, the target is spotted late\u2026';L(()=>{refocus=6;msg='Focus on the wingtip or a cloud edge: now it is seen.'},2600)}
    if(m==='blind'){sM.set('stare',false);sF.set('post',false);msg='Left eye blocked by the post, gaze fixed: the target sits in the right eye\u2019s blind spot\u2026'}
    start()},
   glasses(g){clr();run=false;T=30;sG.set(g,false);sF.set('clear',false);msg=g==='pol'?'Polarised lenses: LCD displays go dark and the windshield shows stress patterns.':'Neutral grey lenses: colours unchanged, glare reduced. Far away, depth is judged from size, overlap, texture and haze.'}
  };
 }
});
}
