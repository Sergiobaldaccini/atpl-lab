/* 040-02-02 Retina: rods and cones, fovea, blind spot, day vs night vision, dark/light adaptation, hypoxia.
   Indicative model: cone density peaks at the fovea (0 deg), rods are absent there and peak ~15-20 deg out;
   optic disc (blind spot) ~13-18 deg nasal. Dark adaptation: cones plateau ~7 min, rods ~30 min (rod-cone break).
   Light adaptation ~10 s. Night vision begins to degrade with hypoxia from ~5000 ft (indicative -25 % at 10 000 ft). */
{
const U=ATPL.U;
ATPL.add({id:'hp-retina',subj:'040',sub:'040-02-02',n:2,
 title:'Rods, cones and night vision',
 short:'Fovea = cones only; rods for night; look 10-15\u00b0 off-centre; 30 min dark adaptation; hypoxia from 5000 ft',
 weight:'~14%',
 expl:'The retina has two kinds of light cells. <b>Cones</b> work in good light, see <b>colour</b> and fine detail, and are packed in the centre (<b>fovea</b>). <b>Rods</b> are very sensitive, see only grey, and sit around the centre, in the periphery. At night only the rods work, so the fovea becomes a <b>night blind spot</b>: look slightly to the side of a dim light. Rods need about <b>30 minutes</b> in the dark to reach full sensitivity, and one bright light ruins it. Night vision is the first thing hypoxia spoils.',
 traps:[
  {q:'The fovea contains ONLY cones: best acuity and colour by day, but useless at night. Stare straight at a dim light and it can vanish.',
   a:'Night vision is done by the rods, which are absent from the fovea.',
   show:s=>s.night(0)},
  {q:'At night look about 10\u201315\u00b0 to the SIDE of the object and keep the eyes moving in small steps; scan more slowly than by day.',
   a:'Off-centre vision puts the image on the rod-rich area.',
   show:s=>s.night(15)},
  {q:'Full dark adaptation takes about 30 MINUTES (cones done in ~7 min, rods ~30). Adapting to bright light takes only about 10 SECONDS.',
   a:'A single bright light (or lightning) undoes the dark adaptation; that is why the cockpit lights are turned UP in a thunderstorm (to reduce flash blindness).',
   show:s=>s.adapt()},
  {q:'Night vision is the function MOST sensitive to hypoxia: it starts to degrade from about 5000 ft, well inside the \u201cindifferent zone\u201d. Smoking (CO) makes it worse.',
   a:'Supplemental oxygen at night improves it; vitamin A is needed for the rod pigment.',
   show:s=>s.alt()},
  {q:'Cones = colour, centre, daylight. Colour blindness = a missing or faulty type of CONE; it can be subtle and found only with special tests; no cure.',
   a:'Rods do not see colour; colour needs enough light.',
   show:s=>s.day()},
  {q:'The blind spot (optic disc, where the optic nerve leaves) has NO receptors at all, ~15\u00b0 to the nose side.',
   a:'It is not the fovea. The other eye normally covers it.',
   show:s=>s.blind()}
 ],
 build(root){
  root.innerHTML=`<div class="graph" style="height:240px"><svg id="rt-f" role="img" aria-label="Receptor density across the retina"></svg></div>
  <div class="kv" id="rt-k"></div><p class="say" id="rt-say"></p><div class="ctls" id="rt-c"></div>`;
  const box=root.querySelector('.graph'),f=root.querySelector('#rt-f'),k=root.querySelector('#rt-k'),say=root.querySelector('#rt-say'),c=root.querySelector('#rt-c');
  let msg='';
  const cone=e=>Math.abs(e)<0.1?1:0.06+0.94*Math.exp(-Math.abs(e)/2.2);
  const rod=e=>{const a=Math.abs(e);if(e>=13&&e<=18)return 0;if(a<1)return 0;return a<18?a/18:Math.exp(-(a-18)/45)};
  const cone2=e=>(e>=13&&e<=18)?0:cone(e);
  const adapt=t=>Math.min(1,0.18*Math.min(1,t/7)+0.82*Math.max(0,Math.min(1,(t-7)/23)));
  const hyp=a=>1-Math.max(0,a-5000)/5000*0.25;
  function draw(){
   const W=box.clientWidth,H=box.clientHeight;f.setAttribute('viewBox',`0 0 ${W} ${H}`);
   const l=12,r=W-12,t=26,b=H-36,X=e=>l+(e+40)/80*(r-l),Y=v=>b-v*(b-t);
   const light=sLi.get(),off=sO.get(),tm=sT.get(),alt=sAl.get();
   let s=`<line x1="${l}" y1="${b}" x2="${r}" y2="${b}" style="stroke:var(--line)"/>`;
   s+=`<rect x="${X(13)}" y="${t}" width="${X(18)-X(13)}" height="${b-t}" style="fill:var(--line);opacity:.6"/><text x="${X(15.5)}" y="${t-6}" text-anchor="middle" class="lbl2">blind spot</text>`;
   let pc='',pr='';for(let e=-40;e<=40;e+=0.5){pc+=(pc?'L':'M')+X(e).toFixed(1)+' '+Y(cone2(e)).toFixed(1);pr+=(pr?'L':'M')+X(e).toFixed(1)+' '+Y(rod(e)*0.8).toFixed(1)}
   s+=`<path d="${pc}" style="fill:none;stroke:var(--hot);stroke-width:2.5;opacity:${light==='night'?.35:1}"/><path d="${pr}" style="fill:none;stroke:var(--cold);stroke-width:2.5;opacity:${light==='day'?.45:1}"/>`;
   s+=`<text x="${X(2)}" y="${Y(0.95)}" class="lbl" style="fill:var(--hot)">cones</text><text x="${X(-30)}" y="${Y(0.72)}" class="lbl" style="fill:var(--cold)">rods</text>`;
   s+=`<text x="${X(0)}" y="${b+16}" text-anchor="middle" class="lbl2">fovea 0\u00b0</text><text x="${l}" y="${b+30}" class="lbl2">temporal</text><text x="${r}" y="${b+30}" text-anchor="end" class="lbl2">nasal side</text>`;
   // target
   const tx=X(off);s+=`<line x1="${tx}" y1="${t}" x2="${tx}" y2="${b}" style="stroke:var(--ink);stroke-dasharray:4 4"/>`;
   let sens,vis,colour;
   if(light==='day'){sens=cone2(off);vis=sens>0.02;colour=vis}else{sens=rod(off)*adapt(tm)*hyp(alt);vis=sens>0.55;colour=false}
   s+=`<circle cx="${tx}" cy="${t+10}" r="7" style="fill:${vis?(colour?'#e2b100':'#bbb'):'none'};stroke:var(--ink)"/>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>${light==='day'?'Acuity':'Sensitivity'}</small><b>${Math.round(sens*100)}<i>%</i></b></div><div><small>Dim light seen?</small><b style="color:${vis?'var(--good)':'var(--bad)'}">${vis?'yes':'no'}</b></div><div><small>Colour</small><b>${colour?'yes':'no'}</b></div>`;
   say.innerHTML=msg||(light==='day'?'Daylight (photopic): cones work, sharpest at the fovea.':'Night (scotopic): only rods. Time in dark '+tm.toFixed(0)+' min.')}
  const sLi=U.seg(c,{label:'Light',opts:[['day','Day (cones)'],['night','Night (rods)']],val:'day',on:()=>{msg='';draw()}});
  const sO=U.slider(c,{label:'Where the image falls (from the fovea)',min:-40,max:40,val:0,fmt:v=>v+'\u00b0',on:()=>{msg='';draw()}});
  const sT=U.slider(c,{label:'Time in the dark',min:0,max:35,step:0.5,val:35,fmt:v=>v.toFixed(0)+' min',on:()=>{msg='';draw()}});
  const sAl=U.slider(c,{label:'Altitude without oxygen',min:0,max:15000,step:500,val:0,fmt:v=>U.fmtN(v)+' ft',on:()=>{msg='';draw()}});
  U.observe(box,draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++};
  const to=(sl,v,ms,done)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)},()=>{if(g===gen&&done)done()})};
  return{
   night(o){clr();sLi.set('night',false);sT.set(35,false);sAl.set(0,false);sO.set(0,false);draw();
    if(o){msg='Staring at it: the light falls on the fovea (no rods) and vanishes\u2026';draw();L(()=>to(sO,-15,1500,()=>{msg='Looking 15\u00b0 to the side: the rods pick it up.';draw()}),1500)}
    else{msg='Night, fully adapted, looking straight at a dim light: invisible on the fovea.';draw()}},
   adapt(){clr();sLi.set('night',false);sAl.set(0,false);sO.set(-15,false);sT.set(0,false);msg='Bright light just switched off: rods not adapted.';draw();
    to(sT,30,4000,()=>{msg='Cones are done after ~7 min, rods only after ~30 min. A flash would reset this to zero.';draw()})},
   alt(){clr();sLi.set('night',false);sT.set(35,false);sO.set(-15,false);sAl.set(0,false);draw();
    to(sAl,15000,3500,()=>{msg='Hypoxia cuts rod sensitivity from ~5000 ft upward: the faint light disappears.';draw()})},
   day(){clr();sLi.set('day',false);sO.set(0,false);msg='Day: full acuity and colour at the fovea, from the cones.';draw();
    L(()=>to(sO,-30,1500,()=>{msg='30\u00b0 out: acuity is a fraction; detail and colour need the centre.';draw()}),1200)},
   blind(){clr();sLi.set('day',false);sO.set(0,false);draw();to(sO,15.5,1500,()=>{msg='Optic disc: no receptors at all, so nothing is seen with this eye here.';draw()})}
  };
 }
});
}
