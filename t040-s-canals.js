/* 040-02-02 Semicircular canals: sense ANGULAR ACCELERATION (3 canals, roll/pitch/yaw). Endolymph lags the canal
   wall and bends the cupula; in a steady rotation the cupula returns in ~15-30 s and the turn is no longer felt.
   Model: felt rate p, dp/dt = a_eff - p/tau, tau = 10 s; a_eff = 0 when |a| < ~2 deg/s^2 (sub-threshold).
   Illusions: leans (slow sub-threshold roll then rapid roll back), graveyard spin/spiral (stop -> opposite felt),
   Coriolis (head movement while rotating: cross-coupled stimulation of several canals -> tumbling). Indicative. */
{
const U=ATPL.U;
ATPL.add({id:'hp-canals',subj:'040',sub:'040-02-02',n:5,adv:true,
 title:'Semicircular canals: the leans, graveyard spin, Coriolis',
 short:'Canals sense angular ACCELERATION only; a steady turn fades in ~20 s; stopping feels like turning the other way',
 weight:'~14%',
 expl:'In each inner ear three <b>semicircular canals</b>, at right angles, are filled with fluid (endolymph). When the head starts to rotate, the fluid lags behind and bends a little gate with hair cells (the <b>cupula</b>): you feel the rotation. If the rotation goes on at a <b>steady rate</b>, the fluid catches up and after about 20 seconds you feel <b>nothing</b>. When the rotation stops, the fluid keeps going and you feel a turn <b>the other way</b>. Very slow rotations (below about 2\u00b0/s\u00b2) are never felt at all. Without outside view, the instruments are the only truth.',
 traps:[
  {q:'The semicircular canals sense ANGULAR acceleration; the otoliths (utricle, saccule) sense LINEAR acceleration and gravity. The cochlea is for hearing.',
   a:'Canals do not sense a constant rate of turn.',
   show:s=>s.turn()},
  {q:'The LEANS: a slow roll below the threshold is not felt; when the pilot (or the autopilot release) rolls back to level quickly, he feels banked the other way and leans toward the original bank.',
   a:'It can last a long time, in IMC and in VMC with poor references. Believe the attitude indicator.',
   show:s=>s.leans()},
  {q:'Rolling out of a long, steady turn gives the sensation of turning in the OPPOSITE direction (somatogyral illusion).',
   a:'After ~20-30 s of constant turn you already feel straight and level.',
   show:s=>s.rollout()},
  {q:'GRAVEYARD SPIN: after a sustained spin the pilot stops the rotation, feels spinning the opposite way, and re-enters the original spin. (Graveyard spiral: same mechanism in a descending turn.)',
   a:'Somatogyral, not somatogravic.',
   show:s=>s.spin()},
  {q:'CORIOLIS illusion: moving the head (nodding, looking down to pick up a pencil) while turning stimulates several canals at once: violent tumbling, vertigo, nausea. The most dangerous vestibular illusion.',
   a:'Avoid head movements in turns, especially in IMC.',
   show:s=>s.coriolis()},
  {q:'Vestibular threshold: a roll rate building slowly (e.g. an IRS/autopilot disconnect) may go unnoticed until the bank is large.',
   a:'Experience does not lower the threshold; monitoring the instruments catches it.',
   show:s=>s.creep()},
  {adv:true,q:'The canals work like a high-pass filter: a sudden change of rotation rate is felt in full, then the feeling decays exponentially (time constant ~10 s). A steady turn is felt for about \u03c4\u00b7ln(rate/threshold), roughly 20\u201330 s, then not at all.',
   a:'A faster turn is felt a little longer, but EVERY steady turn fades \u2014 and stopping it is felt as a turn the other way.',
   show:s=>s.advStep()},
  {adv:true,q:'The ~2\u00b0/s\u00b2 threshold of the exam is a simplification: what counts is the rate change built up within the canal time constant (acceleration \u00d7 time \u2248 2\u00b0/s for short stimuli, Mulder\u2019s law).',
   a:'A weak acceleration can stay below the threshold while the bank builds up to 20\u00b0 or more: only the instruments show it.',
   show:s=>s.advThr()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="cn-f" viewBox="0 0 360 120" role="img" aria-label="Canal and cupula"></svg></div>
  <div class="graph" style="height:170px"><svg id="cn-g"></svg></div>
  <div class="kv" id="cn-k"></div><p class="say" id="cn-say"></p><div class="ctls" id="cn-c"></div>`;
  const f=root.querySelector('#cn-f'),box=root.querySelector('.graph'),g=root.querySelector('#cn-g'),k=root.querySelector('#cn-k'),say=root.querySelector('#cn-say'),c=root.querySelector('#cn-c');
  let msg='',r=0,rPrev=0,p=0,ang=0,fang=0,hist=[],tumble=0,ph=0,script=null,st=0;
  const TAU=10,THR=2;
  function step(dt){
   if(script){st+=dt;const v=script(st);if(v===null)script=null;else{r=v;sR.set(Math.round(r),false)}}
   const a=(r-rPrev)/Math.max(dt,1e-3);rPrev=r;const ae=Math.abs(a)<THR?0:a;
   let felt;if(isA()){stepA(dt);felt=fA}else{p+=(ae-p/TAU)*dt;felt=Math.abs(p)<1.5?0:p}
   ang+=r*dt;fang+=felt*dt;ph+=dt*r*3;if(tumble>0)tumble-=dt;
   hist.push([r,felt]);if(hist.length>900)hist.shift();
   draw(felt)}
  function draw(felt){
   // canal
   let s=`<circle cx="70" cy="60" r="44" style="fill:none;stroke:var(--cold);stroke-width:14;opacity:.45"/><circle cx="70" cy="60" r="44" style="fill:none;stroke:var(--ink);stroke-width:1"/>`;
   const def=Math.max(-1,Math.min(1,p/30));
   s+=`<path d="M114 52 Q${114+def*14} 60 114 68" style="fill:none;stroke:var(--hot);stroke-width:5"/><text x="124" y="64" class="lbl2">cupula</text>`;
   for(let i=0;i<8;i++){const a=(i/8)*Math.PI*2+ph*Math.PI/180*0.2;s+=`<circle cx="${70+44*Math.cos(a)}" cy="${60+44*Math.sin(a)}" r="2" style="fill:var(--cold)"/>`}
   s+=`<text x="70" y="64" text-anchor="middle" class="lbl2">endolymph</text>`;
   // attitude real vs felt
   const box2=(x,t,a,col)=>`<g transform="translate(${x},60)"><circle r="34" style="fill:var(--bg);stroke:var(--line)"/><g transform="rotate(${-a})"><path d="M-26 0 H-8 M8 0 H26 M0 -6 V0" style="stroke:${col};stroke-width:4"/></g><text y="50" text-anchor="middle" class="lbl2">${t}</text></g>`;
   s+=box2(220,'real',ang%360,'var(--ink)')+box2(310,'felt',fang%360,'var(--hot)');
   if(tumble>0)s+=`<text x="265" y="16" text-anchor="middle" style="font:700 14px Barlow;fill:var(--bad)">TUMBLING!</text>`;
   f.innerHTML=s;
   const W=box.clientWidth,H=box.clientHeight;g.setAttribute('viewBox',`0 0 ${W} ${H}`);
   const l=34,rr=W-8,t=10,b=H-22,Y=v=>(t+b)/2-v/40*(b-t)/2;
   let a1='',a2='';hist.forEach((h,i)=>{const x=l+(i/900)*(rr-l);a1+=(a1?'L':'M')+x.toFixed(1)+' '+Y(h[0]).toFixed(1);a2+=(a2?'L':'M')+x.toFixed(1)+' '+Y(h[1]).toFixed(1)});
   g.innerHTML=`<line x1="${l}" y1="${Y(0)}" x2="${rr}" y2="${Y(0)}" style="stroke:var(--line)"/><text x="4" y="${Y(30)+4}" class="lbl2">+30</text><text x="4" y="${Y(-30)+4}" class="lbl2">\u221230</text><path d="${a1}" style="fill:none;stroke:var(--ink);stroke-width:2"/><path d="${a2}" style="fill:none;stroke:var(--hot);stroke-width:2.5"/><text x="${l}" y="${H-6}" class="lbl2">last 15 s \u00b7 black = real rotation, orange = felt (\u00b0/s)</text>`;
   k.innerHTML=`<div><small>Real rate</small><b>${r.toFixed(0)}<i>\u00b0/s</i></b></div><div><small>Felt rate</small><b style="color:${Math.abs(felt-r)>5?'var(--bad)':'var(--good)'}">${felt.toFixed(0)}<i>\u00b0/s</i></b></div><div><small>Real / felt angle</small><b>${Math.round(((ang%360)+540)%360-180)}/${Math.round(((fang%360)+540)%360-180)}<i>\u00b0</i></b></div>`;
   say.innerHTML=msg||'Move the rotation slider and watch the orange \u201cfelt\u201d line.'}
  const sR=U.slider(c,{label:'Rotation rate (roll or yaw)',min:-30,max:30,val:0,fmt:v=>v+'\u00b0/s',on:v=>{script=null;r=v;msg=''}});
  const bb=document.createElement('div');bb.className='seg';bb.innerHTML='<button type="button" class="btn">Move head now</button><button type="button" class="btn">Reset</button>';c.appendChild(bb);
  const [bH,bZ]=bb.querySelectorAll('button');
  const reset=()=>{r=0;rPrev=0;p=0;ang=0;fang=0;hist=[];tumble=0;script=null;sR.set(0,false);resetA()};
  bH.onclick=()=>{if(Math.abs(r)>5){tumble=4;msg='Head moved while rotating: cross-coupled canal stimulation = <b>Coriolis</b> illusion.'}else msg='Not rotating: no Coriolis effect.'};
  bZ.onclick=()=>{reset();msg=''};
  U.loop(step);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const run=(fn,m)=>{clr();reset();script=fn;st=0;msg=m};
  // ---------- ADVANCED MODE ----------
  // Canal = overdamped torsion pendulum. For head angular velocity w the cupula deflection behaves as a first-order
  // high-pass filter: tau s/(tau s+1) (long time constant; the short ~5 ms one is neglected). Mechanical cupula
  // tau ~4-6 s; the brain's velocity storage stretches the PERCEIVED decay to ~10-20 s (indicative; default 10 s,
  // same as the simple model). Threshold: the canals detect a change of rate of about 2 deg/s built up quickly
  // (Mulder's law: acceleration x duration ~2 deg/s for stimuli shorter than tau). ATPL texts quote ~2 deg/s^2 as a
  // simplified acceleration threshold; for long stimuli the threshold acceleration falls to thr/tau (~0.2 deg/s^2).
  // Coriolis (cross-coupled): tilting the head during a sustained turn takes one canal out of the rotation plane
  // (it signals a 'stop': q - Omega) and puts another one in (it signals a 'start': +Omega) -> a phantom rotation
  // about a third axis. Indicative model.
  const isA=()=>root.classList.contains('adv-on');
  const TC=5;let TP=10,THA=2,cu=0,q=0,phn=0,rA=0,fA=0,tA=0,ah=[];
  function stepA(dt){tA+=dt;const d=r-rA;rA=r;cu+=d-cu/TC*dt;q+=d-q/TP*dt;phn-=phn/TP*dt;
   fA=Math.abs(q)<THA?0:q;p=cu;
   ah.push([tA,r,cu,fA,phn]);while(ah.length&&tA-ah[0][0]>20)ah.shift()}
  function headA(){if(Math.abs(r)<5)return;phn=q-r;q=r}
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="kv" id="ca-k"></div><p class="formula" id="ca-f" style="font-size:13px;line-height:1.5"></p>
  <div class="ctls" id="ca-c"></div>
  <div class="graph" id="ca-g1" style="height:220px"></div>
  <div class="graph" id="ca-g2" style="height:200px"></div>
  <div class="graph" id="ca-g3" style="height:220px"></div>
  <div class="card" id="ca-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const ak=av.querySelector('#ca-k'),af=av.querySelector('#ca-f'),ac=av.querySelector('#ca-c'),g1=av.querySelector('#ca-g1'),g2=av.querySelector('#ca-g2'),g3=av.querySelector('#ca-g3'),apc=av.querySelector('#ca-pc');
  const sTP=U.slider(ac,{label:'Perception time constant \u03c4 (cupula ~5 s + brain storage)',min:4,max:20,step:1,val:10,fmt:v=>v+' s',on:v=>{TP=v}});
  const sTH=U.slider(ac,{label:'Threshold (rate change felt, Mulder)',min:0.5,max:4,step:0.5,val:2,fmt:v=>v.toFixed(1)+'\u00b0/s',on:v=>{THA=v}});
  const feltFor=w=>Math.abs(w)>THA?TP*Math.log(Math.abs(w)/THA):0;
  function advPaint(){const ff=feltFor(r);
   ak.innerHTML=`<div><small>Cupula (&tau; ${TC} s)</small><b>${cu.toFixed(1)}<i>&deg;/s</i></b></div><div><small>Perceived</small><b class="${Math.abs(fA-r)>5?'dn':''}">${fA.toFixed(1)}<i>&deg;/s</i></b></div><div><small>Phantom (Coriolis)</small><b class="${Math.abs(phn)>THA?'dn':'eq'}">${phn.toFixed(1)}<i>&deg;/s</i></b></div>
   <div><small>Steady turn felt for</small><b>${ff?ff.toFixed(0):'0'}<i>s</i></b></div><div><small>Min. accel, 1 s</small><b>${(THA/(TP*(1-Math.exp(-1/TP)))).toFixed(1)}<i>&deg;/s&sup2;</i></b></div><div><small>Min. accel, long</small><b>${(THA/TP).toFixed(2)}<i>&deg;/s&sup2;</i></b></div>`;
   af.innerHTML=`perceived(t) = &Delta;&omega; &middot; e<sup>&minus;t/&tau;</sup> &nbsp;(high-pass filter of the real rate)<br>felt until &Delta;&omega;&middot;e<sup>&minus;t/&tau;</sup> &lt; threshold &rarr; t = &tau;&middot;ln(&Delta;&omega;/thr) = ${TP}&middot;ln(${Math.abs(r).toFixed(0)}/${THA}) = <span style="color:#ffb23f">${feltFor(r).toFixed(0)} s</span><br>constant acceleration a for T s: peak felt = a&middot;&tau;&middot;(1&minus;e<sup>&minus;T/&tau;</sup>) &rarr; short T: a&middot;T (Mulder&rsquo;s law)<br><span style="color:#8d9cb2;font-weight:400">exam figure: ~2&deg;/s&sup2; threshold, steady turn fades in ~20 s \u00b7 time constants and threshold vary between people (indicative)</span>`}
  const svgW=g=>[g.clientWidth||340,g.clientHeight||200];
  const gl=(x1,y1,x2,y2,c,d)=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}"${d?` stroke-dasharray="${d}"`:''}/>`;
  const tx=(x,y,s,c,a)=>`<text x="${x}" y="${y}" fill="${c||'#8d9cb2'}" font-size="10"${a?` text-anchor="${a}"`:''}>${s}</text>`;
  function graphs(){
   // 1. time history 20 s
   {const[w,H]=svgW(g1),l=30,r_=8,tp=12,b=26,W=w-l-r_,Hh=H-tp-b,X=tt=>l+W*(1-(tA-tt)/20),Y=v=>tp+Hh/2-Math.max(-1,Math.min(1,v/35))*Hh/2;
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif"><rect x="${l}" y="${Y(THA)}" width="${W}" height="${Y(-THA)-Y(THA)}" fill="#ffb23f" fill-opacity=".12"/>`;
    for(const v of [-30,-15,0,15,30])s+=gl(l,Y(v),l+W,Y(v),v?'#1e2b40':'#33445f')+tx(l-4,Y(v)+4,v,0,'end');
    for(let k=0;k<=20;k+=5)s+=tx(l+W*k/20,tp+Hh+12,k-20+'s',0,'middle');
    const pl=(i,c,wd,d)=>ah.length>1?`<polyline fill="none" stroke="${c}" stroke-width="${wd}"${d?` stroke-dasharray="${d}"`:''} points="${ah.map(z=>X(z[0]).toFixed(1)+','+Y(z[i]).toFixed(1)).join(' ')}"/>`:'';
    s+=pl(1,'#e6edf6',2)+pl(2,'#3fc8f4',1.5,'4 3')+pl(4,'#e27af0',2.5)+pl(3,'#ffb23f',2.5);
    s+=tx(l,H-2,'<tspan fill="#e6edf6">real</tspan> \u00b7 <tspan fill="#3fc8f4">cupula</tspan> \u00b7 <tspan fill="#ffb23f">perceived</tspan> \u00b7 <tspan fill="#e27af0">phantom</tspan> \u00b7 band = threshold');
    g1.innerHTML=s+'</svg>'}
   // 2. step response: what you feel after entering a steady turn at the current rate
   {const[w,H]=svgW(g2),l=30,r_=10,tp=14,b=28,W=w-l-r_,Hh=H-tp-b,Om=Math.max(5,Math.abs(r)||20),X=tt=>l+W*tt/60,Y=v=>tp+Hh*(1-v/32);
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif">`;
    for(const v of [0,10,20,30])s+=gl(l,Y(v),l+W,Y(v),'#1e2b40')+tx(l-4,Y(v)+4,v,0,'end');
    for(let k=0;k<=60;k+=10)s+=tx(X(k),tp+Hh+12,k+'s',0,'middle');
    s+=gl(l,Y(Om),l+W,Y(Om),'#e6edf6')+gl(l,Y(THA),l+W,Y(THA),'#ffb23f','4 3')+tx(l+W,Y(THA)-3,'threshold','#ffb23f','end');
    let pts=[];for(let k=0;k<=60;k+=0.5)pts.push(X(k).toFixed(1)+','+Y(Om*Math.exp(-k/TP)).toFixed(1));
    s+=`<polyline fill="none" stroke="#ffb23f" stroke-width="2.5" points="${pts.join(' ')}"/>`;
    const ff=feltFor(Om);if(ff<60)s+=gl(X(ff),tp,X(ff),tp+Hh,'#44e07f','3 3')+tx(X(ff)+3,tp+10,'feels straight after '+ff.toFixed(0)+' s','#44e07f');
    s+=gl(X(TP),Y(Om*0.368)-6,X(TP),Y(Om*0.368)+6,'#3fc8f4')+tx(X(TP)+3,Y(Om*0.368)-4,'\u03c4: 37 %','#3fc8f4');
    s+=tx(l,H-2,'step into a steady '+Om.toFixed(0)+'\u00b0/s turn: <tspan fill="#ffb23f">perceived rate</tspan>');
    g2.innerHTML=s+'</svg>'}
   // 3. threshold: acceleration needed vs duration (log-log)
   {const[w,H]=svgW(g3),l=36,r_=10,tp=14,b=28,W=w-l-r_,Hh=H-tp-b,lx=v=>Math.log10(v),X=T=>l+W*(lx(T)+1)/3,Y=a=>tp+Hh*(1-(lx(a)+2)/4);
    let s=`<svg viewBox="0 0 ${w} ${H}" width="${w}" height="${H}" font-family="B612,sans-serif"><rect x="${l}" y="${tp}" width="${W}" height="${Hh}" fill="#44e07f" fill-opacity=".04"/>`;
    for(const a of [0.01,0.1,1,10,100])s+=gl(l,Y(a),l+W,Y(a),'#1e2b40')+tx(l-4,Y(a)+4,a,0,'end');
    for(const T of [0.1,1,10,100])s+=tx(X(T),tp+Hh+12,T+'s',0,'middle');
    let pts=[];for(let e=-1;e<=2.001;e+=0.05){const T=10**e,a=THA/(TP*(1-Math.exp(-T/TP)));pts.push(X(T).toFixed(1)+','+Y(a).toFixed(1))}
    s+=`<polyline fill="none" stroke="#ffb23f" stroke-width="2.5" points="${pts.join(' ')}"/>`+gl(l,Y(2),l+W,Y(2),'#8d9cb2','2 4')+tx(l+W,Y(2)-3,'exam rule 2\u00b0/s\u00b2','#8d9cb2','end');
    s+=tx(X(0.12),Y(0.02),'not felt (below the curve)','#ff5a50')+tx(X(0.12),Y(30),'felt','#44e07f');
    for(const[T,a,lb,an,dx,dy] of [[0.5,40,'brisk turn entry','start',7,4],[2,0.75,'leans: slow roll-in','end',-7,14],[12,0.25,'creeping bank','end',-7,16]])s+=`<circle cx="${X(T)}" cy="${Y(a)}" r="5" fill="#3fc8f4" stroke="#0a111b" stroke-width="2"/>`+tx(X(T)+dx,Y(a)+dy,lb,'#3fc8f4',an);
    s+=tx(l,H-2,'acceleration (\u00b0/s\u00b2) needed vs how long it lasts');
    g3.innerHTML=s+'</svg>'}}
  let tk=0;U.loop(dt=>{if(!isA())return;tk+=dt;if(tk>.12){tk=0;advPaint();graphs()}});
  bH.addEventListener('click',()=>{if(isA())headA()});
  const resetA=()=>{cu=0;q=0;phn=0;rA=0;fA=0;ah=[]};
  const pb=()=>{sTP.set(10);sTH.set(2)};
  const PC=[
   {q:'You enter a steady 20\u00b0/s turn with no outside view. After how long do you feel straight and level?',o:['~5 s','~20\u201325 s','it never fades'],k:1,run:()=>{pb();run(t=>t<0.5?t*40:t<30?20:null,'Steady 20\u00b0/s turn: watch the orange perceived line decay.')},why:'Perceived rate decays as 20\u00b7e^(\u2212t/10): it drops below the ~2\u00b0/s threshold after 10\u00b7ln(10) \u2248 23 s.'},
   {q:'The aircraft rolls at a steady 1.5\u00b0/s for 10 s (15\u00b0 of bank). Do the canals notice?',o:['Yes','No'],k:1,run:()=>{pb();run(t=>t<2?t*0.75:t<12?1.5:null,'Slow roll at 1.5\u00b0/s\u2026')},why:'The rate change is only 1.5\u00b0/s, below the ~2\u00b0/s threshold: the perceived line never leaves the threshold band. The bank builds unnoticed (setting up the leans).'},
   {q:'After 20 s of a 30\u00b0/s spin, the rotation stops abruptly. What do you feel?',o:['nothing','spinning the same way','spinning the opposite way'],k:2,run:()=>{pb();run(t=>t<0.6?t*50:t<20?30:t<20.6?30-(t-20)*50:t<35?0:null,'Spinning at 30\u00b0/s\u2026 wait for the stop at 20 s.')},why:'The cupula had almost returned to neutral; stopping is a \u221230\u00b0/s step, so you feel ~26\u00b0/s the OTHER way, fading over ~25 s: the graveyard spin.'},
   {q:'15 s into a steady 20\u00b0/s turn you look down at a chart. What happens?',o:['nothing, the turn is no longer felt','violent tumbling about another axis'],k:1,run:()=>{pb();run(t=>t<0.5?t*40:t<30?20:null,'Steady turn, head still\u2026');L(()=>{tumble=4;headA();msg='Head down: one canal leaves the rotation plane (feels a stop), another enters it (feels a start): <b>Coriolis</b> tumbling (magenta).'},15000)},why:'The adapted canal suddenly signals \u2212(\u03a9 \u2212 residual) and the newly aligned canal signals +\u03a9: a phantom rotation about a third axis.'}];
  let pi=0;
  function card(){const c=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((z,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${z}</button>`).join('')}</div><p class="legend" id="ca-why"></p><button type="button" class="btn" id="ca-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(z=>{z.disabled=true;if(+z.dataset.i===c.k)z.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    apc.querySelector('#ca-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   apc.querySelector('#ca-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  const api={
   turn(){run(t=>t<0.5?t*40:t<14?20:null,'Entering a turn: felt at first, then the feeling fades although the rate stays 20\u00b0/s.')},
   rollout(){run(t=>t<0.5?t*40:t<11?20:t<11.5?20-(t-11)*40:t<15?0:null,'Long steady turn, then roll-out\u2026');L(()=>{msg='Roll-out: the real rotation stops, but you <b>feel turning the other way</b>.'},11500)},
   spin(){run(t=>t<0.6?t*50:t<11?30:t<11.6?30-(t-11)*50:t<15?0:null,'Spinning at 30\u00b0/s: after a while the spin is no longer felt\u2026');L(()=>{msg='Recovery: rotation stopped, but it feels like a spin the <b>opposite</b> way. The pilot \u201ccorrects\u201d into the original spin.'},11700)},
   leans(){run(t=>t<2?t*0.75:t<10?1.5:t<11.2?-12:t<15?0:null,'Slow roll at 1.5\u00b0/s: below the threshold, not felt. Real bank builds up\u2026');L(()=>{msg='Quick roll back to wings level: real 0\u00b0, but you <b>feel banked the other way</b>: the leans.'},11400)},
   coriolis(){run(t=>t<0.5?t*40:t<15?20:null,'Steady turn\u2026');L(()=>{tumble=4;headA();msg='Head moved down in the turn: tumbling sensation = <b>Coriolis</b> illusion.'},4000)},
   creep(){run(t=>t<14?Math.min(3,t*0.25):null,'Bank creeping in at a slowly increasing rate (< 2\u00b0/s\u00b2): the canals report nothing while the real bank passes 20\u00b0.')},
   advStep(){pb();run(t=>t<0.5?t*60:t<30?30:null,'Step into a 30\u00b0/s turn: felt fully at once, then 30\u00b7e^(\u2212t/10). Felt for 10\u00b7ln(30/2) \u2248 27 s (green line on the step-response graph).')},
   advThr(){pb();run(t=>t<14?Math.min(3,t*0.25):null,'Rate creeping up at 0.25\u00b0/s\u00b2: the perceived line stays inside the threshold band while the real bank passes 20\u00b0.')},
   mode(on){if(!on){TP=10;THA=2;sTP.set(10,false);sTH.set(2,false)}reset();U.observe(g1,graphs)}
  };return api;
 }
});
}
