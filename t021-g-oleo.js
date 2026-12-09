/* 021-04 · Landing gear leg: oleo-pneumatic shock strut (nitrogen spring, oil through orifice = damping),
   torsion links, side stay, retraction actuator, axle, bogie beam; low nitrogen. Indicative model. */
{
const U=ATPL.U;
const PARTS={strut:['Main leg (oleo strut)','Outer cylinder fixed to the structure, inner piston (sliding tube) carrying the axle. Inside: nitrogen above, oil below.'],
 torsion:['Torsion links (scissor links)','Two hinged arms joining the cylinder and the piston: the piston can slide up and down but cannot rotate. Highest load in tight turns on the ground.'],
 side:['Side stay / drag strut','Diagonal brace that holds the leg against side and fore-aft loads; it folds when the gear retracts. Its overcentre joint is the downlock.'],
 act:['Retraction actuator','Hydraulic jack that swings the leg up into the wheel well and back down.'],
 axle:['Axle','Carries the wheels (and brakes) at the bottom of the piston.'],
 bogie:['Bogie beam','On multi-wheel gear: the beam carrying two or more axles, pivoted on the bottom of the leg.']};
ATPL.add({id:'g-oleo',subj:'021',sub:'021-04',n:1,
 title:'Gear leg and oleo-pneumatic strut',
 short:'Nitrogen = spring, oil through an orifice = damping; torsion links stop the piston rotating; side stay, retraction actuator, axle, bogie; strut too low = too little nitrogen',
 weight:'~12%',
 expl:'The main leg is a big <b>shock absorber</b>: a piston slides inside a cylinder. The top is filled with <b>nitrogen</b>, the bottom with <b>hydraulic oil</b>. On touchdown the piston is pushed up: the <b>nitrogen is compressed and works as the spring</b> (it carries the weight and gives back energy), while the <b>oil is forced through a small orifice</b>, which turns the energy into heat: that is the <b>damping</b> (no bouncing). <b>Torsion links</b> (scissors) let the piston slide but stop it <b>rotating</b>, so the wheels stay aligned. A <b>side stay</b> braces the leg and a <b>retraction actuator</b> swings it into the wheel well.',
 traps:[
  {q:'Oleo-pneumatic strut: nitrogen supplies the SPRING function, oil supplies the DAMPING function (through an orifice).',
   a:'<span class="no">Trap:</span> swapping the two, or “damping by nitrogen/springs”. Drop the aircraft onto the strut with and without the orifice.',
   show:s=>s.drop()},
  {q:'Torsion (scissor) links: prevent the piston (and axle) from rotating relative to the outer cylinder.',
   a:'They do not damp, lock or steer. The highest torsion-link load comes when turning on a small radius.',
   show:s=>s.part('torsion')},
  {q:'Strut extension shorter than normal with a correct load → too little nitrogen (or too much oil, more rarely). The first check is the nitrogen charge.',
   a:'With less gas, the same weight compresses the strut further.',
   show:s=>s.lowN2()},
  {q:'Know the parts on a gear drawing: oleo strut, torsion link, side stay (drag strut), retraction actuator, axle, bogie beam.',
   a:'Tap each part in the drawing to see its name and job.',
   show:s=>s.tour()},
  {q:'The side stay’s overcentre joint is the downlock: once past centre, loads push it further into lock.',
   a:'Covered in the next topic (retraction, locks and emergency extension).',
   show:s=>s.part('side')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="go-f" viewBox="0 0 360 290" role="img" aria-label="Main landing gear leg"></svg></div>
  <p class="say" id="go-say"></p><div class="kv" id="go-k"></div><div class="graph" style="height:140px"><svg id="go-g"></svg></div><div class="ctls" id="go-c"></div>`;
  const f=root.querySelector('#go-f'),say=root.querySelector('#go-say'),k=root.querySelector('#go-k'),g=root.querySelector('#go-g');
  let W=60,n2=100,orifice=true,sel=null,x=0,v=0,hist=[];
  // x = stroke 0..1 (1 = fully compressed); gas spring F = P0*A/(1-x*0.85)
  const Fgas=xx=>(n2/100)*35/(1-Math.min(.97,xx)*.82);// t
  const xStatic=()=>{let lo=0,hi=.97;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(Fgas(m)<W)lo=m;else hi=m}return(lo+hi)/2};
  function step(dt){
   const c=orifice?260:6;// damping
   const Fs=Fgas(x),Fd=c*v*Math.abs(v)*.05+ c*v*.3;
   const a=(W-Fs-Fd)*9.81/W*3;
   v+=a*dt;x+=v*dt*.25;
   if(x<0){x=0;v=Math.max(0,v)}if(x>.97){x=.97;v=Math.min(0,v)}
   hist.push(x);if(hist.length>300)hist.shift()}
  function draw(){
   const cx=180,top=40,cylH=120,stroke=x*70;
   let s='';const hl=p=>sel===p?'var(--hot)':'var(--ink)';
   // structure
   s+=`<rect x="60" y="14" width="240" height="18" rx="4" style="fill:var(--card);stroke:var(--mute)"/><text class="lbl2" x="66" y="27">wing / gear beam</text>`;
   // retraction actuator
   s+=`<g data-k="act"><line x1="250" y1="32" x2="${cx+22}" y2="${top+34}" style="stroke:${hl('act')};stroke-width:7;stroke-linecap:round"/><line x1="250" y1="32" x2="${(250+cx+22)/2}" y2="${(32+top+34)/2}" style="stroke:${hl('act')};stroke-width:11;stroke-linecap:round"/></g>`;
   // side stay
   s+=`<g data-k="side"><line x1="300" y1="32" x2="262" y2="80" style="stroke:${hl('side')};stroke-width:6"/><line x1="262" y1="80" x2="${cx+20}" y2="${top+90}" style="stroke:${hl('side')};stroke-width:6"/><circle cx="262" cy="80" r="5" style="fill:var(--bg);stroke:${hl('side')};stroke-width:2"/></g>`;
   // cylinder
   const gasH=40-stroke*.5,oilTop=top+gasH;
   s+=`<g data-k="strut"><rect x="${cx-20}" y="${top}" width="40" height="${cylH}" rx="6" style="fill:var(--card);stroke:${hl('strut')};stroke-width:3"/>`;
   s+=`<rect x="${cx-17}" y="${top+3}" width="34" height="${Math.max(4,gasH-stroke*.2)}" style="fill:var(--ip);opacity:${.25+Math.min(.6,x*.7)}"/><rect x="${cx-17}" y="${top+3+Math.max(4,gasH-stroke*.2)}" width="34" height="${cylH-6-Math.max(4,gasH-stroke*.2)}" style="fill:#c9a227;opacity:.55"/>`;
   // orifice plate
s+=`<rect x="${cx-17}" y="${top+cylH-46-stroke}" width="34" height="6" style="fill:var(--ink)"/>${orifice?`<rect x="${cx-3}" y="${top+cylH-46-stroke}" width="6" height="6" style="fill:#c9a227"/>`:`<rect x="${cx-14}" y="${top+cylH-46-stroke}" width="28" height="6" style="fill:#c9a227"/>`}`;
   // piston tube
   const pTop=top+cylH-40-stroke;s+=`<rect x="${cx-13}" y="${pTop}" width="26" height="${110}" rx="3" style="fill:var(--mute);stroke:${hl('strut')};stroke-width:1.5"/></g>`;
   const axY=pTop+110;
   // torsion links
   const a1=[cx+22,top+cylH-12],a2=[cx+22,axY-14],mid=[cx+22+Math.sqrt(Math.max(0,34*34-((a2[1]-a1[1])/2)**2)),(a1[1]+a2[1])/2];
   s+=`<g data-k="torsion"><polyline points="${a1} ${mid} ${a2}" style="fill:none;stroke:${hl('torsion')};stroke-width:6;stroke-linejoin:round"/><circle cx="${mid[0]}" cy="${mid[1]}" r="4" style="fill:var(--bg);stroke:${hl('torsion')};stroke-width:2"/></g>`;
   // bogie + axle + wheels
   s+=`<g data-k="bogie"><rect x="${cx-70}" y="${axY-5}" width="140" height="10" rx="5" style="fill:${hl('bogie')}"/></g>`;
   [-50,50].forEach(dx=>{s+=`<circle cx="${cx+dx}" cy="${axY+20}" r="24" style="fill:var(--ink);opacity:.85"/><circle cx="${cx+dx}" cy="${axY+20}" r="10" style="fill:var(--card)"/>`});
   s+=`<g data-k="axle"><circle cx="${cx-50}" cy="${axY+20}" r="5" style="fill:${sel==='axle'?'var(--hot)':'var(--mute)'}"/><circle cx="${cx+50}" cy="${axY+20}" r="5" style="fill:${sel==='axle'?'var(--hot)':'var(--mute)'}"/><rect x="${cx-58}" y="${axY+14}" width="16" height="12" fill="transparent"/></g>`;
   s+=`<line x1="20" x2="340" y1="${axY+44}" y2="${axY+44}" style="stroke:var(--mute);stroke-width:2"/>`;
   s+=`<text class="lbl2" x="${cx-24}" y="${top+18}" text-anchor="end">N₂ (spring)</text><text class="lbl2" x="${cx-24}" y="${top+cylH-30}" text-anchor="end">oil (damping)</text><text class="lbl2" x="${cx-24}" y="${top+cylH-42-stroke}" text-anchor="end">orifice</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Stroke</small><b>${Math.round(x*100)}<i>%</i></b></div><div><small>Strut force</small><b>${Math.round(Fgas(x))}<i>t</i></b></div><div><small>Nitrogen charge</small><b class="${n2<80?'dn':''}">${n2}<i>%</i></b></div>`;
   const Wd=g.clientWidth,Hd=g.clientHeight;if(Wd){let d='';hist.forEach((h,i)=>d+=`${i?'L':'M'}${(8+(Wd-16)*i/299).toFixed(1)} ${(Hd-14-(Hd-26)*h).toFixed(1)}`);g.innerHTML=`<text class="lbl2" x="10" y="14">strut compression, last 5 s</text><path d="${d}" style="fill:none;stroke:var(--hot);stroke-width:2.2"/><line x1="8" x2="${Wd-8}" y1="${Hd-14-(Hd-26)*xStatic()}" y2="${Hd-14-(Hd-26)*xStatic()}" style="stroke:var(--mute);stroke-dasharray:4 4"/><text class="lbl2" x="${Wd-10}" y="${Hd-18-(Hd-26)*xStatic()}" text-anchor="end">static position</text>`}}
  function info(){if(sel){const[p,t]=PARTS[sel];say.innerHTML=`<b>${p}</b>: ${t}`;return}
   say.innerHTML=!orifice?'<span class="no">No orifice restriction</span>: the gas spring alone bounces the aircraft up and down: no damping.':n2<80?'<span class="no">Low nitrogen</span>: the strut sits lower than normal for the same weight, and may bottom on a hard landing.':'Gas spring holds the weight; oil squeezed through the orifice kills the bounce. Tap a part of the drawing.'}
  const c=root.querySelector('#go-c');
  const sW=U.slider(c,{label:'Weight on this leg',min:30,max:110,val:W,fmt:v=>v+' t',on:v=>{W=v;sel=null;info()}});
  const sN=U.slider(c,{label:'Nitrogen charge',min:50,max:120,step:5,val:n2,fmt:v=>v+' %',on:v=>{n2=v;sel=null;info()}});
  const sO=U.seg(c,{label:'Orifice (oil damping)',opts:[['1','Normal'],['0','Removed']],val:'1',on:v=>{orifice=v==='1';sel=null;info()}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn red">Touchdown (hit the strut)</button>';c.appendChild(bt);
  const hit=()=>{x=0;v=6;sel=null;info()};bt.firstChild.addEventListener('click',hit);
  f.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-k]');if(el){sel=el.dataset.k;info()}});
  x=xStatic();info();
  U.loop(dt=>{step(dt);draw()});U.observe(g,draw);
  return{
   drop(){sO.set('1');sN.set(100);sW.set(60);U.later(hit,500);U.later(()=>{sO.set('0');hit()},3500)},
   part(p){sO.set('1');sel=p;info()},
   lowN2(){sO.set('1');sel=null;sN.set(100);sW.set(60);U.later(()=>sN.to(60,2500),600)},
   tour(){sO.set('1');['strut','torsion','side','act','axle','bogie'].forEach((p,i)=>U.later(()=>{sel=p;info()},i*1800))}
  };
 }
});
}
