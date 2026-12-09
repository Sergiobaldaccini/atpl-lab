/* 021-05 · Primary vs secondary flight controls; spoilers: roll (asymmetric), speed brake (symmetric, in flight),
   ground spoilers (armed, deploy at touchdown on weight-on-wheels / wheel spin-up). Generic jet, indicative values. */
{
const U=ATPL.U;
const SURF={ail:['Ailerons','primary'],elev:['Elevator','primary'],rud:['Rudder','primary'],rsp:['Roll spoilers','primary'],
 flap:['Trailing-edge flaps','secondary'],slat:['Slats / Krueger flaps','secondary'],sb:['Speed brakes / ground spoilers','secondary'],ths:['Trim / trimmable stabiliser','secondary']};
ATPL.add({id:'f-spoilers',subj:'021',sub:'021-05',n:5,
 title:'Primary vs secondary controls, spoilers',
 short:'Which surfaces are primary and which secondary, roll spoilers on the down-going wing, speed brakes symmetric, ground spoilers on touchdown',
 weight:'~10%',
 expl:'<b>Primary</b> flight controls move the aircraft about its three axes: <b>ailerons</b> and <b>roll spoilers</b> (roll), <b>elevator</b> (pitch), <b>rudder</b> (yaw). <b>Secondary</b> controls change the configuration or trim: <b>flaps, slats, Krueger flaps, speed brakes, trim and the trimmable stabiliser</b>. <b>Spoilers</b> are panels on the <b>upper</b> wing surface that kill lift and add drag. Used <b>asymmetrically</b> (only on the wing that must go down) they help the ailerons roll the aircraft. Used <b>symmetrically</b> in flight they are <b>speed brakes</b>, with a maximum speed to protect the panels. On the ground, if <b>armed</b>, all panels rise at touchdown (weight on wheels / wheel spin-up): <b>ground spoilers</b> dump lift and put weight on the wheels for braking.',
 traps:[
  {q:'Primary controls: ailerons, elevator, rudder (and roll spoilers, because they control roll). Flaps, slats, Krueger flaps, speed brakes and trim are secondary.',
   a:'<span class="no">Trap:</span> lists that include flaps or the throttle as primary, or the control wheel/pedals (those are cockpit controls, not surfaces). Tap each surface.',
   show:s=>s.cls()},
  {q:'Roll spoilers rise only on the wing that goes down (with the up-going aileron), assisting the aileron.',
   a:'Roll right: right-wing spoilers up, left-wing spoilers down.',
   show:s=>s.roll()},
  {q:'Speed brakes: symmetric deflection in flight. Some aircraft have a maximum speed for deploying them, to protect the panels from excessive air loads.',
   a:'Not because of pitch instability.',
   show:s=>s.sb()},
  {q:'Ground spoilers deploy automatically at touchdown when armed: triggered by weight-on-wheels (squat switch) and/or main wheel spin-up (and thrust levers at idle).',
   a:'<span class="no">Trap:</span> “only with reverse selected” or “manually only”. Arm them and land.',
   show:s=>s.land()},
  {q:'Spoilers are upper wing surface devices; they can be used symmetrically (speed brake, lift dump) or asymmetrically (roll).',
   a:'Not lower-surface, not “always asymmetric”.',
   show:s=>s.roll()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fs-f" viewBox="0 0 360 200" role="img" aria-label="Wing surfaces, top view"></svg></div>
  <div class="kv" id="fs-k"></div><p class="say" id="fs-say"></p><div class="ctls" id="fs-c"></div>`;
  const f=root.querySelector('#fs-f'),k=root.querySelector('#fs-k'),say=root.querySelector('#fs-say');
  let roll=0,sb=0,armed=false,gnd=false,pick=null,spL=0,spR=0,spS=0,ph=0;
  function calc(){
   let l=0,r=0;
   if(gnd&&armed){l=r=60}else{
    const sbd=sb*40;l=sbd;r=sbd;
    if(roll>0)r+=roll*3.5;else if(roll<0)l+=-roll*3.5;
    if(!gnd&&sb>0){/* roll on top of speedbrake: up-wing panels retract */if(roll>0)l=Math.max(0,l-roll*2);if(roll<0)r=Math.max(0,r+roll*2)}}
   return[Math.min(60,l),Math.min(60,r)]}
  function draw(){
   const [l,r]=calc();spL+=(l-spL)*.12;spR+=(r-spR)*.12;const so=gnd&&armed?60:sb*40;spS+=(so-spS)*.12;
   const cx=180;let s='';
   const col=key=>pick===key?'var(--hot)':SURF[key][1]==='primary'?'var(--ip)':'var(--pt)';
   s+=`<rect x="${cx-9}" y="10" width="18" height="180" rx="9" style="fill:var(--ink)"/>`;
   s+=`<path d="M${cx} 70 L${cx-170} 92 L${cx-170} 104 L${cx} 112Z M${cx} 70 L${cx+170} 92 L${cx+170} 104 L${cx} 112Z" style="fill:var(--card);stroke:var(--ink)"/>`;
   s+=`<path d="M${cx} 160 L${cx-60} 172 L${cx-60} 180 L${cx} 182Z M${cx} 160 L${cx+60} 172 L${cx+60} 180 L${cx} 182Z" style="fill:var(--card);stroke:var(--ink)"/>`;
   const R=(key,x,y,w,h)=>`<rect data-k="${key}" x="${x}" y="${y}" width="${w}" height="${h}" rx="2" style="fill:${col(key)}"/>`;
   s+=R('ail',cx-160,100,40,6)+R('ail',cx+120,100,40,6);
   s+=R('flap',cx-110,106,80,6)+R('flap',cx+30,106,80,6);
   s+=R('slat',cx-150,80,120,5)+R('slat',cx+30,80,120,5);
   s+=R('elev',cx-55,180,50,5)+R('elev',cx+5,180,50,5)+R('ths',cx-55,168,50,10)+R('ths',cx+5,168,50,10);
   s+=R('rud',cx-3,140,6,50);
   // spoilers: show raised height
   [0,1,2].forEach(i=>{const kk=i<2?'rsp':'sb',xL=i<2?cx-78+i*22:cx-100,xR=i<2?cx+38+i*22:cx+82,hl=i<2?spL:spS,hr=i<2?spR:spS;s+=`<rect data-k="${kk}" x="${xL}" y="${92-hl*.25}" width="18" height="${5+hl*.25}" style="fill:${hl>2&&pick!==kk?'var(--hot)':col(kk)};opacity:.9"/><rect data-k="${kk}" x="${xR}" y="${92-hr*.25}" width="18" height="${5+hr*.25}" style="fill:${hr>2&&pick!==kk?'var(--hot)':col(kk)};opacity:.9"/>`});
   s+=`<text class="lbl2" x="10" y="20" style="fill:var(--ip)">■ primary</text><text class="lbl2" x="10" y="36" style="fill:var(--pt)">■ secondary</text><text class="lbl2" x="350" y="20" text-anchor="end">tap a surface</text>`;
   s+=`<text class="lbl2" x="${cx-100}" y="62">L spoilers ${Math.round(spL)}°</text><text class="lbl2" x="${cx+30}" y="62">R spoilers ${Math.round(spR)}°</text>`;
   if(gnd)s+=`<text class="lbl" x="350" y="196" text-anchor="end" style="fill:var(--good)">ON GROUND</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Roll input</small><b>${roll?((roll>0?'R ':'L ')+Math.abs(roll)):'—'}</b></div><div><small>Speed brake</small><b>${gnd&&armed?'GND':Math.round(sb*100)+'%'}</b></div><div><small>Ground spoilers</small><b style="font-size:17px" class="${armed?'up':''}">${armed?'ARMED':'OFF'}</b></div>`;
   let m;
   if(pick)m=`<b>${SURF[pick][0]}</b>: <b>${SURF[pick][1]}</b> flight control.`;
   else if(gnd&&armed)m='Touchdown with spoilers armed: weight on wheels / wheel spin-up → <b>all panels fully up</b>: lift dumped, weight on the wheels for braking.';
   else if(gnd)m='On the ground but <b>not armed</b>: no automatic deployment.';
   else if(roll&&sb)m='Roll with speed brake out: the down-going wing’s panels go higher, the other wing’s come down.';
   else if(roll)m=`Roll ${roll>0?'right':'left'}: only the <b>${roll>0?'right':'left'}</b> (down-going) wing’s roll spoilers rise, helping the aileron.`;
   else if(sb)m='Speed brake: panels up <b>symmetrically</b> on both wings: drag up, lift down, no roll.';
   else m='Tap a surface to see if it is primary or secondary. Move the roll input or speed brake to see the spoilers.';
   say.innerHTML=m}
  f.addEventListener('pointerdown',e=>{const t=e.target.closest('[data-k]');if(t)pick=t.dataset.k});
  const c=root.querySelector('#fs-c');
  const sR=U.slider(c,{label:'Roll input (wheel / stick)',min:-10,max:10,step:1,val:0,fmt:v=>v?(v>0?'R ':'L ')+Math.abs(v):'0',on:v=>{roll=v;pick=null}});
  const sB=U.slider(c,{label:'Speed brake lever',min:0,max:1,step:.1,val:0,fmt:v=>Math.round(v*100)+'%',on:v=>{sb=v;pick=null}});
  const sA=U.seg(c,{label:'Ground spoilers',opts:[['0','Disarmed'],['1','Armed']],val:'0',on:v=>{armed=v==='1';pick=null}});
  const sG=U.seg(c,{label:'Aircraft',opts:[['0','In flight'],['1','Touchdown']],val:'0',on:v=>{gnd=v==='1';pick=null}});
  U.loop(dt=>{ph+=dt;draw()});
  const base=()=>{pick=null;sR.set(0);sB.set(0);sA.set('0');sG.set('0')};
  const keys=Object.keys(SURF);
  return{
   cls(){base();keys.forEach((kk,i)=>U.later(()=>{pick=kk},300+i*1300))},
   roll(){base();U.later(()=>sR.to(10,1200),300);U.later(()=>sR.to(-10,2000),2800)},
   sb(){base();U.later(()=>sB.to(1,1500),300)},
   land(){base();sA.set('1');U.later(()=>sG.set('1'),1500)}
  };
 }
});
}
