/* 022-12-10 TCAS II traffic display and advisories. Symbols: other traffic = hollow white/cyan diamond; proximate
   traffic (within 6 NM and +/-1200 ft) = solid white/cyan diamond; TA = solid amber circle + "TRAFFIC, TRAFFIC";
   RA = solid red square + vertical command ("CLIMB, CLIMB"...), end "CLEAR OF CONFLICT". Data tag: relative altitude in
   hundreds of feet, + above / - below, arrow when the intruder's vertical rate is 500 fpm or more.
   Alerts are based on TIME to closest approach (tau = range / closure rate), with vertical thresholds. Indicative values
   for the middle altitude band (sensitivity level 5, about 5000-10000 ft): TA at tau 40 s, RA at 25 s
   (whole range TA 20-48 s, RA 15-35 s). Low-altitude inhibits (radio altimeter): below ~1450 ft no "increase descent",
   below ~1100 ft no "descend" RAs, below ~1000 ft AGL no RAs at all (TA only), below ~500 ft aural alerts inhibited. */
{
const U=ATPL.U;
ATPL.add({id:'al-tcasdisp',subj:'022',sub:'022-12-10',n:2,
 title:'TCAS display: symbols, TA and RA timing',
 short:'Hollow/solid diamond, amber circle TA, red square RA; data tag; tau 40 s / 25 s; inhibits below 1000 ft',
 weight:'~35%',
 expl:'TCAS shows each aircraft around you with a <b>symbol</b> that changes as the threat grows: <b>other traffic</b> (hollow diamond), <b>proximate traffic</b> (solid diamond, within 6 NM and 1200 ft), <b>Traffic Advisory (TA)</b> (amber circle, \u201cTRAFFIC, TRAFFIC\u201d) and <b>Resolution Advisory (RA)</b> (red square plus a vertical command). The trigger is <b>time</b> to the closest point of approach, not distance: roughly 35\u201345 s for a TA and 20\u201330 s for an RA. Close to the ground RAs are switched off and only TAs remain.',
 traps:[
  {q:'Four symbols: hollow diamond = other traffic; solid diamond = proximate (inside 6 NM and \u00b11200 ft); solid amber circle = TA; solid red square = RA.',
   a:'Colours of the diamonds are white or cyan depending on the display. A TA is a potential threat; an RA is a serious collision threat with a manoeuvre to fly.',
   show:s=>s.seq()},
  {q:'Data tag: \u201c+08\u201d above the symbol = 800 ft ABOVE you; \u201c\u221203\u201d below it = 300 ft BELOW. An arrow appears only when the intruder climbs or descends at 500 fpm or more.',
   a:'The number is RELATIVE altitude in hundreds of feet, not a flight level. No arrow = level or slower than 500 fpm.',
   show:s=>s.tag()},
  {q:'Alerts are based on TIME (tau), not distance: TA about 35\u201345 s before closest approach (\u201cTRAFFIC, TRAFFIC\u201d), RA about 20\u201330 s (\u201cCLIMB, CLIMB\u201d etc.). The faster the closure, the farther away the alert.',
   a:'The thresholds grow with altitude (TA 20\u201348 s, RA 15\u201335 s overall). A TA is not an instruction: prepare for a possible RA, look outside, do not manoeuvre on a TA alone.',
   show:s=>s.tau()},
  {q:'Near the ground: below about 1000 ft AGL no RAs (TA only); below about 1100 ft no \u201cdescend\u201d RAs; below about 1450 ft no \u201cincrease descent\u201d. Below about 500 ft the aural alerts are inhibited too.',
   a:'So at 400 ft on approach a threat shows as an amber circle (TA) without voice. These limits use the radio altimeter.',
   show:s=>s.low()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="td-f" viewBox="0 0 360 260" role="img" aria-label="TCAS traffic display"></svg></div>
  <div class="kv" id="td-k"></div><p class="say" id="td-say"></p><div class="ctls" id="td-c"></div>`;
  const f=root.querySelector('#td-f'),k=root.querySelector('#td-k'),say=root.querySelector('#td-say');
  let rng=9,rel=800,vs=0,clo=400,ra=5000,msg='',ph=0,run=false;
  function lvl(){const tau=rng/clo*3600,vm=Math.abs(rel+vs*tau/60);
   if(ra>1000&&tau<=25&&vm<600)return[3,tau];if(tau<=40&&vm<850)return[2,tau];if(rng<=6&&Math.abs(rel)<=1200)return[1,tau];return[0,tau]}
  function draw(dt){ph+=dt;if(run){rng=Math.max(0.3,rng-clo/3600*dt*10);sR.set(rng,false)}
   const [z,tau]=lvl();const cx=180,cy=222,sc=19;
   let s=`<rect x="0" y="0" width="360" height="260" rx="10" style="fill:#05080c"/>`;
   s+=`<path d="M${cx-190} ${cy}A190 190 0 0 1 ${cx+190} ${cy}" style="fill:none;stroke:#3b4652"/>`;
   [3,6,10].forEach(r=>s+=`<circle cx="${cx}" cy="${cy}" r="${r*sc}" style="fill:none;stroke:#3b4652;stroke-dasharray:${r===6?'0':'2 5'}"/><text x="${cx+r*sc*0.71+3}" y="${cy-r*sc*0.71}" style="font:500 10px Barlow;fill:#7f8b97">${r}</text>`);
   s+=`<path d="M${cx} ${cy-12}l7 14l-7 -4l-7 4z" style="fill:#fff"/>`;
   const ix=cx+rng*sc*0.42,iy=cy-rng*sc*0.9;
   const colr=['#7fe7ff','#7fe7ff','#ffb000','#ff3b30'][z];
   if(z===0)s+=`<path d="M${ix} ${iy-8}l8 8l-8 8l-8 -8z" style="fill:none;stroke:${colr};stroke-width:2"/>`;
   if(z===1)s+=`<path d="M${ix} ${iy-8}l8 8l-8 8l-8 -8z" style="fill:${colr}"/>`;
   if(z===2)s+=`<circle cx="${ix}" cy="${iy}" r="8" style="fill:${colr}"/>`;
   if(z===3)s+=`<rect x="${ix-8}" y="${iy-8}" width="16" height="16" style="fill:${colr}"/>`;
   const tg=(rel>=0?'+':'\u2212')+String(Math.round(Math.abs(rel)/100)).padStart(2,'0'),ty=rel>=0?iy-14:iy+24;
   s+=`<text x="${ix}" y="${ty}" text-anchor="middle" style="font:700 13px 'Barlow Condensed';fill:${colr}">${tg}</text>`;
   if(Math.abs(vs)>=500)s+=`<path d="M${ix+14} ${iy+(vs>0?7:-7)}v${vs>0?-14:14}m-4 ${vs>0?4:-4}l4 ${vs>0?-4:4}l4 ${vs>0?4:-4}" style="fill:none;stroke:${colr};stroke-width:2"/>`;
   const au=ra<500?'':z===3?(rel+vs*tau/60>=0?'DESCEND, DESCEND':'CLIMB, CLIMB'):z===2?'TRAFFIC, TRAFFIC':'';
   if(au&&Math.sin(ph*6)>-0.3)s+=`<text x="10" y="22" style="font:700 15px 'Barlow Condensed';fill:${colr}">\u266a ${au}</text>`;
   if(ra<=1000&&z>=2)s+=`<text x="350" y="22" text-anchor="end" style="font:600 11px Barlow;fill:#f2b630">RA inhibited (RA ${Math.round(ra)} ft)${ra<500?', no aural':''}</text>`;
   s+=`<text x="10" y="250" style="font:500 10px Barlow;fill:#7f8b97">TA at \u03c4 \u2248 40 s \u00b7 RA at \u03c4 \u2248 25 s (indicative, 5000\u201310000 ft)</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Time to CPA (\u03c4)</small><b>${Math.round(tau)}<i>s</i></b></div><div><small>Range</small><b>${rng.toFixed(1)}<i>NM</i></b></div><div><small>Symbol</small><b style="font-size:16px;color:${z===3?'var(--bad)':z===2?'#c89000':'var(--ink)'}">${['other','proximate','TA','RA'][z]}</b></div>`;
   say.innerHTML=msg||'Press \u201cClose in\u201d or move the sliders: the symbol changes with time to closest approach.'}
  const c=root.querySelector('#td-c');
  const sR=U.slider(c,{label:'Range to intruder',min:0.3,max:10,step:0.1,val:9,fmt:v=>v.toFixed(1)+' NM',on:v=>{rng=v},start:()=>{run=false;msg=''}});
  const sA=U.slider(c,{label:'Intruder relative altitude',min:-2000,max:2000,step:100,val:800,fmt:v=>(v>0?'+':'')+v+' ft',on:v=>{rel=v},start:()=>{msg=''}});
  const sV=U.slider(c,{label:'Intruder vertical speed',min:-2000,max:2000,step:100,val:0,fmt:v=>(v>0?'+':'')+v+' fpm',on:v=>{vs=v}});
  const sC=U.slider(c,{label:'Closure speed',min:200,max:900,step:10,val:400,fmt:v=>v+' kt',on:v=>{clo=v}});
  const sH=U.slider(c,{label:'Own radio height',min:200,max:5000,step:50,val:5000,fmt:v=>v>=5000?'> 2500 ft':Math.round(v)+' ft',on:v=>{ra=v}});
  const b=document.createElement('button');b.className='btn';b.textContent='Close in (play)';b.onclick=()=>{run=!run;msg=''};c.appendChild(b);
  U.loop(draw);
  let tm=[],gen=0;const to=(sl,v,ms,done)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)},()=>{if(g===gen&&done)done()})};const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{gen++;tm.forEach(clearTimeout);tm=[];msg='';run=false};
  const base=(r,a,v,cl,h)=>{clr();sR.set(r);sA.set(a);sV.set(v);sC.set(cl);sH.set(h)};
  return{
   seq(){base(9,300,0,400,5000);L(()=>{run=true},300);L(()=>{msg='Hollow \u2192 solid diamond (inside 6 NM / 1200 ft) \u2192 amber circle TA \u2192 red square RA.'},1500)},
   tag(){base(5,800,-1000,400,5000);L(()=>{msg='<b>+08</b> with a down arrow: 800 ft ABOVE you and descending at 500 fpm or more.'},300);L(()=>{sA.set(-300);sV.set(300);msg='<b>\u221203</b>, no arrow: 300 ft BELOW, vertical speed under 500 fpm.'},3500)},
   tau(){base(4.4,0,0,400,5000);L(()=>{msg='4.4 NM at 400 kt closure: \u03c4 = 40 s \u2192 TA.'},300);L(()=>{sR.set(4.4);sC.set(250);msg='Same 4.4 NM but slower closure (250 kt): \u03c4 = 63 s \u2192 no TA yet. Time decides, not distance.'},3200)},
   low(){base(2.5,0,0,400,3000);L(()=>{msg='At 3000 ft radio height this is an RA.'},300);L(()=>{sH.set(800);msg='Below 1000 ft AGL: RAs inhibited, the same intruder is only a TA.'},2600);L(()=>{sH.set(400);msg='Below ~500 ft: amber circle TA, and no aural alert.'},5200)}
  };
 }
});
}
