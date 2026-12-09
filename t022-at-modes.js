/* 022-09-01 \u00b7 Autothrust: THRUST modes (fixed thrust: TOGA/N1, THR CLB, THR IDLE) vs SPEED mode (thrust varied to hold IAS/Mach).
   The pair autopilot pitch mode + autothrust mode always shares two jobs: one holds the SPEED, the other the PATH.
   Simple energy model (indicative numbers): dV/dt = 0.25 (T - Treq(V)) - VS/250, thrust in % of max. */
{
const U=ATPL.U;
ATPL.add({id:'at-modes',subj:'022',sub:'022-09-01',n:1,
 title:'Autothrust modes: THRUST vs SPEED',
 short:'Who holds the speed and who holds the path in each phase: take-off, climb, cruise, V/S, descent, approach, flare (RETARD)',
 weight:'~60%',
 expl:'The autothrust (autothrottle, A/THR or A/T) only moves the <b>thrust</b>. It works in two families of modes. In a <b>THRUST mode</b> (TOGA/N1, THR CLB, THR IDLE) it sets a <b>fixed</b> thrust and the autopilot pitch holds the <b>speed</b>: used for take-off, go-around, climb and idle descent. In <b>SPEED mode</b> (SPD/MACH) it <b>varies</b> thrust to hold the selected IAS or Mach while the autopilot pitch holds the <b>path</b> (altitude, V/S, glide slope). The rule: one of the two holds the speed, the other holds the trajectory. In the flare the thrust goes to idle: <b>RETARD</b>.',
 traps:[
  {q:'Cruise with AP + A/THR in ALT HOLD: the AUTOTHRUST holds the IAS (SPEED mode, varying thrust), the AUTOPILOT holds the altitude with varying pitch.',
   a:'<span class="no">Trap:</span> options that give \u201cconstant thrust\u201d or \u201cconstant pitch\u201d in cruise, or that swap the roles, or say TAS: it is IAS/Mach.',
   show:s=>s.phase('crz',true)},
  {q:'Take-off: a THRUST mode (TOGA / N1): a pre-set, computed, FIXED thrust is set and held during the take-off roll. A headwind gust in the initial climb: thrust stays CONSTANT, the pitch increases to hold the speed.',
   a:'The pitch (FD/AP) controls the speed, so the extra IAS becomes a steeper climb, not less thrust.',
   show:s=>s.phase('to',true)},
  {q:'Level change / OP CLB / OP DES: the A/THR holds a constant thrust (climb or idle), the AP pitch holds the selected IAS/Mach, and the vertical speed is what results: a wind change alters the V/S.',
   a:'Cruise \u2192 descent in level change: SPEED (cruise) becomes THRUST/IDLE (descent). The autothrottle reduces thrust when the descent starts.',
   show:s=>s.phase('des',true)},
  {q:'V/S mode: the autopilot holds the vertical speed and the A/THR is in SPEED mode. If the selected V/S needs more than climb thrust, the speed cannot be held (outside the aircraft\u2019s performance).',
   a:'This is the classic hazard of SPEED mode: the selected speed cannot be maintained if it is beyond the performance capability. It does NOT exceed engine limits.',
   show:s=>s.vsHigh()},
  {q:'Approach on the glide slope: A/THR in SPEED (IAS) mode, AP pitch on the G/S. In the flare (around 20\u201330 ft) the thrust goes to idle: \u201cRETARD\u201d appears/is called in the LANDING phase.',
   a:'TOGA, THR CLB, N1, THR IDLE are thrust modes; SPEED/MACH is the speed mode; V/S is a PITCH mode, not an autothrust mode.',
   show:s=>s.phase('app',true)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="am-f" viewBox="0 0 360 230" role="img" aria-label="FMA, thrust bar, speed and path"></svg></div>
  <div class="kv" id="am-k"></div><p class="say" id="am-say"></p><div class="ctls" id="am-c"></div>`;
  const f=root.querySelector('#am-f'),k=root.querySelector('#am-k'),say=root.querySelector('#am-say');
  const P={
   to:{at:'TOGA',fam:'THRUST',pm:'TO/GA',pj:'SPEED',Vt:160,T:100,alt:400},
   clb:{at:'THR CLB',fam:'THRUST',pm:'LVL CHG',pj:'SPEED',Vt:250,T:90,alt:8000},
   crz:{at:'SPEED',fam:'SPEED',pm:'ALT HOLD',pj:'ALT',Vt:250,alt:10000},
   vs:{at:'SPEED',fam:'SPEED',pm:'V/S',pj:'VS',Vt:250,alt:8000},
   des:{at:'THR IDLE',fam:'THRUST',pm:'LVL CHG',pj:'SPEED',Vt:250,T:5,alt:12000},
   app:{at:'SPEED',fam:'SPEED',pm:'G/S',pj:'VS',Vt:140,alt:1500,vsT:-700},
   flr:{at:'RETARD',fam:'THRUST',pm:'FLARE',pj:'FLARE',Vt:135,T:5,alt:30}
  };
  let ph='crz',V=250,T=55,vs=0,alt=10000,altT=10000,vsSel=1500,msg='',trail=[],tt=0;
  const Treq=v=>55+0.15*(v-250)+(ph==='app'||ph==='flr'?-5:0);
  const CLB=90;
  function set(p){ph=p;const c=P[p];alt=c.alt;altT=c.alt;V=c.Vt;vs=p==='app'?-700:0;T=c.T!=null?c.T:Treq(V);if(p==='vs')vs=0;trail=[];msg=''}
  function step(dt){const c=P[ph];tt+=dt;
   // autothrust
   if(c.fam==='THRUST'){T+=(c.T-T)*Math.min(1,dt*1.2)}
   else{const want=Treq(V)+vs/62.5-2.2*(V-c.Vt);const lim=Math.max(5,Math.min(CLB,want));T+=(lim-T)*Math.min(1,dt*1.5)}
   // pitch
   let vsT;
   if(c.pj==='SPEED')vsT=62.5*(T-Treq(V))+90*(V-c.Vt);
   else if(c.pj==='ALT')vsT=Math.max(-1500,Math.min(1500,(altT-alt)*3));
   else if(c.pj==='VS')vsT=ph==='vs'?vsSel:c.vsT;
   else vsT=-150;
   vsT=Math.max(-3500,Math.min(4500,vsT));
   vs+=(vsT-vs)*Math.min(1,dt*1.6);
   V+=(0.25*(T-Treq(V))-vs/250)*dt;
   if(ph==='to')V=Math.max(V,120);
   alt+=vs/60*dt*4;if(ph==='flr'&&alt<0)alt=0;
   trail.push([tt,V]);if(trail.length>300)trail.shift();
  }
  function draw(dt){step(dt);const c=P[ph];
   let s='';
   const box=(x,w,t1,t2,col)=>`<rect x="${x}" y="4" width="${w}" height="44" style="fill:#0a0e13"/><text x="${x+w/2}" y="22" text-anchor="middle" style="font:700 15px 'Barlow Condensed';fill:${col}">${t1}</text><text x="${x+w/2}" y="40" text-anchor="middle" style="font:600 11px Barlow;fill:#9aa6b3">${t2}</text>`;
   s+=box(4,170,c.at,'A/THR \u00b7 '+(c.fam==='THRUST'?'thrust FIXED':'thrust VARIES'),c.fam==='THRUST'?'#f2b630':'#43d27a');
   s+=box(186,170,c.pm,'AP pitch \u00b7 holds '+(c.pj==='SPEED'?'SPEED':c.pj==='ALT'?'ALTITUDE':c.pj==='VS'?(ph==='app'?'GLIDE SLOPE':'V/S'):'flare path'),'#43d27a');
   // thrust bar
   s+=`<text class="lbl2" x="8" y="70">thrust (% max)</text><rect x="20" y="78" width="34" height="130" rx="6" style="fill:var(--line)"/>`;
   const ty=v=>208-v/100*130;
   s+=`<rect x="20" y="${ty(T).toFixed(1)}" width="34" height="${(T/100*130).toFixed(1)}" rx="6" style="fill:${c.fam==='THRUST'?'#d9a400':'var(--good)'}"/>`;
   s+=`<line x1="14" y1="${ty(CLB)}" x2="60" y2="${ty(CLB)}" style="stroke:var(--cold);stroke-width:2;stroke-dasharray:4 3"/><text class="lbl2" x="62" y="${ty(CLB)+4}">CLB limit</text>`;
   // speed trace
   const gx=120,gy=70,gw=232,gh=138;
   s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" style="fill:var(--bg);stroke:var(--line)"/><text class="lbl2" x="${gx+4}" y="${gy+13}">IAS trace (target dashed)</text>`;
   const vmin=c.Vt-40,vmax=c.Vt+40,Y=v=>gy+gh-(Math.max(vmin,Math.min(vmax,v))-vmin)/(vmax-vmin)*gh;
   s+=`<line x1="${gx}" y1="${Y(c.Vt)}" x2="${gx+gw}" y2="${Y(c.Vt)}" style="stroke:var(--cold);stroke-width:2;stroke-dasharray:6 4"/>`;
   if(trail.length>1){const t0=trail[0][0],tm=Math.max(12,tt-t0);s+=`<path d="${trail.map((p,i)=>(i?'L':'M')+(gx+(p[0]-t0)/tm*gw).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('')}" style="fill:none;stroke:var(--hot);stroke-width:2.5"/>`}
   s+=`<text class="lbl2" x="${gx+4}" y="${gy+gh-6}">${vmin} kt</text><text class="lbl2" x="${gx+4}" y="${gy+24}">${vmax} kt</text>`;
   s+=`<text class="lbl" x="8" y="224">${c.fam==='THRUST'?'Thrust fixed \u2192 PITCH holds the speed':'Thrust holds the speed \u2192 PITCH holds the path'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>IAS</small><b>${Math.round(V)}<i>kt</i></b></div><div><small>Thrust</small><b>${Math.round(T)}<i>%</i></b></div><div><small>V/S</small><b>${U.fmtN(Math.round(vs/10)*10)}<i>fpm</i></b></div>`;
   say.innerHTML=msg||({to:'Take-off: TOGA/N1 = fixed computed thrust; FD/AP pitch holds the speed.',clb:'Climb in level change: THR CLB fixed, pitch holds 250 kt; V/S results.',crz:'Cruise: A/THR SPEED varies thrust for IAS; AP holds altitude with pitch.',vs:'V/S: AP holds the rate; A/THR (SPEED) tries to hold IAS, up to the CLB limit.',des:'Descent in level change: THR IDLE fixed; pitch holds the speed.',app:'Approach: A/THR SPEED holds the approach IAS; AP follows the glide slope.',flr:'Flare: RETARD \u2014 thrust to idle for touchdown.'})[ph];
  }
  const c=root.querySelector('#am-c');
  const sP=U.seg(c,{label:'Flight phase',opts:[['to','Take-off'],['clb','Climb'],['crz','Cruise'],['vs','V/S climb'],['des','Descent'],['app','Approach'],['flr','Flare']],val:'crz',on:v=>set(v)});
  const sV=U.slider(c,{label:'Selected V/S (V/S climb)',min:500,max:4000,step:100,val:vsSel,fmt:v=>v+' fpm',on:v=>{vsSel=v}});
  const g=document.createElement('button');g.className='btn';g.type='button';g.textContent='Headwind gust (+15 kt IAS)';c.appendChild(g);
  g.addEventListener('click',()=>{V+=15;msg=P[ph].fam==='THRUST'?'Gust: thrust stays <b>constant</b>; the <b>pitch</b> rises to bring the speed back (more V/S).':'Gust: the A/THR <b>reduces thrust</b> to bring the speed back; the AP keeps the path.'});
  set('crz');U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   phase(p,gust){clr();sP.set(p);if(gust)L(()=>g.click(),1800)},
   vsHigh(){clr();sV.set(3800);sP.set('vs');L(()=>{msg='V/S 3800 fpm: thrust is at the CLB limit and the <b>speed decays</b> \u2014 the selected speed is beyond the performance.'},4000)}
  };
 }
});
}
