/* 021-10 \u00b7 Constant speed unit (propeller governor): prop lever, speeder spring, flyweights, pilot valve,
   pitch-change piston; non-counterweighted (single engine: oil = coarse) vs counterweighted feathering (twin: oil = fine).
   Indicative dynamic model.
   ADVANCED MODE (2026-12-06): force balance F_fly = 2 m r omega^2 k (m 20 g, r 2 cm, bell-crank 0.5: ~25 N at 2400 RPM, indicative)
   against the speeder-spring force set by the lever; pilot-valve travel, oil flow and blade-angle rate are scaled from the model
   error signal (indicative); governor gear pump boosts engine oil to roughly 300 psi (typical light-aircraft governor relief setting, indicative).
   Sources: FAA Pilot's Handbook of Aeronautical Knowledge ch.7 (governor flyweights, speeder spring, pilot valve), Hartzell/McCauley governor descriptions. */
{
const U=ATPL.U;
const R=.95,FINE=15,COARSE=40,FEATH=85;
ATPL.add({id:'p-governor',subj:'021',sub:'021-10',n:8,adv:true,
 title:'Propeller governor (CSU): flyweights, spring, counterweights',
 short:'Blue lever and speeder spring, flyweights, pilot valve, oil to the hub; on-speed, overspeed, underspeed; single-engine vs counterweighted feathering props; loss of oil, feathering',
 weight:'~6%',
 expl:'The <b>blue lever</b> (prop lever) does not move the blades: it squeezes the <b>speeder spring</b> in the governor, which is the RPM \u201cwanted\u201d. The governor shaft is driven by the engine and carries two <b>flyweights</b>: the faster it spins, the more they swing out, pushing up on the <b>pilot valve</b> against the spring. When the two forces balance the valve is centred, no oil moves: <b>on-speed</b>. If RPM goes too high the flyweights win, the valve moves and oil flows to (or from) the <b>piston in the propeller hub</b> to <b>coarsen</b> the blades until RPM comes back; too low, the spring wins and the blades go <b>finer</b>. Oil pushes only one way: the other way is done by the blade\u2019s <b>centrifugal twisting moment</b> (single-engine props) or by <b>counterweights and a spring</b> (feathering props on twins).',
 traps:[
  {q:'Blue lever forward = more speeder spring compression = higher RPM selected (finer pitch).',
   a:'The lever sets RPM through the spring; the governor finds the blade angle. Lever back = less compression = lower RPM, coarser pitch.',
   show:s=>s.lever(2200,2650)},
  {q:'On-speed: flyweight force = speeder spring force, pilot valve centred, oil locked in the hub, blade angle fixed.',
   a:'The governor only acts when the two forces are out of balance.',
   show:s=>s.calm()},
  {q:'Overspeed: flyweights fly out, pilot valve moves, blades go COARSER until RPM returns. Underspeed: flyweights fall in, blades go FINER.',
   a:'Example: open the throttle or dive \u2192 momentary overspeed \u2192 governor coarsens. Close the throttle or climb \u2192 underspeed \u2192 governor fines.',
   show:s=>s.throttle()},
  {q:'Single-engine (non-counterweighted) prop: oil pressure INCREASES pitch; centrifugal twisting moment (and a spring) DECREASES it.',
   a:'Loss of oil pressure \u2192 blades go to <b>fine pitch</b>, high RPM (possible overspeed, but the engine still gives power). Without a feathering system an engine failure leaves the prop windmilling at fine pitch.',
   show:s=>s.oilLoss('single')},
  {q:'Feathering prop (twins, counterweighted): oil pressure DECREASES pitch; counterweights and a feathering spring (or nitrogen) INCREASE it.',
   a:'The counterweights on the blade roots are pulled outwards by centrifugal force, twisting the blades towards coarse (opposing the centrifugal twisting moment). Loss of oil pressure \u2192 the prop <b>feathers</b> by itself.',
   show:s=>s.oilLoss('twin')},
  {q:'Feathering: blue lever fully aft (past the detent) \u2192 the governor dumps the oil from the hub \u2192 counterweights + spring drive the blades to feather.',
   a:'The engine is shut down and the prop stops edge-on (about 85\u201390\u00b0). Anti-feather (start) latches stop the blades feathering on a normal shutdown on the ground, when RPM falls below about 700\u2013800. Unfeathering needs oil pressure again (accumulator or unfeathering pump).',
   show:s=>s.feather()},
  {q:'Speed change with fixed throttle: dive (TAS \u2191) \u2192 coarser; climb (TAS \u2193) \u2192 finer. RPM stays at the selected value.',
   a:'Each time the governor senses a small over/underspeed and corrects it.',
   show:s=>s.dive()},
  {q:'On-speed RPM is where the flyweight force (proportional to RPM squared) equals the speeder-spring force. The blue lever only moves the spring force; the governor then finds whatever blade angle gives that RPM.',
   a:'So the governor is a closed loop on RPM, not on blade angle. <span class="no">Trap:</span> \u201cthe prop lever sets the blade angle\u201d. Watch the blue spring line move up and the dot follow it on the force graph.',
   show:s=>s.force(),adv:true},
  {q:'The governor can hold RPM only between the pitch stops. At low power and low airspeed the blades sit on the fine stop and RPM falls below the selected value (underspeed the governor cannot correct).',
   a:'Same logic as a fixed-pitch prop: once the stop is reached, RPM follows throttle and airspeed again. <span class="no">Trap:</span> \u201cthe governor keeps RPM constant at any power\u201d.',
   show:s=>s.stop(),adv:true}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="gv-f" viewBox="0 0 360 250" role="img" aria-label="Governor and propeller hub"></svg></div>
  <div class="kv" id="gv-k"></div><p class="say" id="gv-say"></p>
  <div class="adv"><div class="kv" id="gv-k2"></div><p class="formula" id="gv-fm" style="font-size:13.5px"></p>
  <div class="graph" style="height:250px"><svg id="gv-g" aria-label="Governor graph"></svg></div><div class="ctls" id="gv-c3"></div></div>
  <div class="ctls" id="gv-c"></div><div class="adv"><div class="card" id="gv-pc"></div></div>`;
  const f=root.querySelector('#gv-f'),k=root.querySelector('#gv-k'),say=root.querySelector('#gv-say');
  let TYPE='single',lever=2400,map=24,tas=120,oil=true,N=2400,beta=0,ang=0,x=0,dNl=0;
  const Nset=()=>TYPE==='twin'&&lever<1950?0:Math.max(2000,lever);
  const feathering=()=>TYPE==='twin'&&lever<1950;
  const phi=n=>Math.atan(tas*.5144/(.75*R*Math.max(150,n)*Math.PI/30))*180/Math.PI;
  const Peng=n=>feathering()?0:200*(map/29)*Math.min(1.1,Math.max(.2,n/2700));
  const K=25;
  beta=phi(N)+Peng(N)/K;
  function warm(){for(let i=0;i<1800;i++)step(1/60)}
  function step(dt){const h=dt/4;for(let i=0;i<4;i++){
    const Pabs=K*(N/2400)**3*(beta-phi(N));const dN=(Peng(N)-Pabs-40*(N/2700)**6-(N>5?6:0))*1.6;N=Math.max(0,N+dN*h);dNl=dN;
    const maxB=TYPE==='twin'?FEATH:COARSE;
    if(!oil){beta+=(TYPE==='single'?-10:14)*h;x=0}
    else if(feathering()){beta+=16*h;x=-1}
    else{const e=N-Nset();x=Math.max(-1,Math.min(1,e/60));beta+=(.008*e+.012*dN)*h}
    beta=Math.min(maxB,Math.max(FINE,beta))}}
  function draw(){let s='';
   const ns=Nset(),spin=N/2400,fw=Math.max(-1,Math.min(1,(N-(ns||2400))/300));
   // governor body
   s+=`<rect x="20" y="18" width="150" height="214" rx="10" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5"/><text class="lbl2" x="26" y="32">governor (CSU)</text>`;
   // blue lever + spring
   const comp=(Math.max(1900,lever)-1900)/800;
   s+=`<rect x="60" y="38" width="70" height="14" rx="4" style="fill:#1f6feb"/><text class="lbl2" x="134" y="49" style="fill:#1f6feb">blue lever</text>`;
   const sTop=52,sBot=96-10*comp+0;let sp='';for(let i=0;i<=8;i++){const y=sTop+(sBot-sTop)*i/8;sp+=`${i?'L':'M'}${i%2?110:80} ${y}`}
   s+=`<path d="${sp}" style="fill:none;stroke:var(--ink);stroke-width:2.5"/><text class="lbl2" x="118" y="${(sTop+sBot)/2+4}">speeder spring</text>`;
   // pilot valve rod
   const vy=-x*14;s+=`<rect x="90" y="${sBot}" width="10" height="${150-sBot+vy}" style="fill:var(--mute)"/>`;
   // flyweights on rotating head
   const head=150+vy,a=(28+30*fw)*Math.PI/180;
   s+=`<rect x="60" y="${head}" width="70" height="10" rx="3" style="fill:var(--ink)"/>`;
   [-1,1].forEach(sd=>{const px=95+sd*32,py=head+5;s+=`<line x1="${px}" y1="${py}" x2="${px+sd*26*Math.sin(a)}" y2="${py-26*Math.cos(a)}" style="stroke:var(--hot);stroke-width:5;stroke-linecap:round"/><circle cx="${px+sd*26*Math.sin(a)}" cy="${py-26*Math.cos(a)}" r="7" style="fill:var(--hot)"/>`});
   s+=`<text class="lbl2" x="26" y="${head-24}">flyweights</text>`;
   // pilot valve + ports
   s+=`<rect x="80" y="${head+12}" width="30" height="40" rx="3" style="fill:var(--bg);stroke:var(--ink)"/><rect x="83" y="${head+28+vy*.0}" width="24" height="8" style="fill:var(--mute)"/><text class="lbl2" x="26" y="${head+44}">pilot valve</text>`;
   s+=`<g transform="rotate(${ang} 95 222)"><line x1="78" y1="222" x2="112" y2="222" style="stroke:var(--ink);stroke-width:4"/></g><text class="lbl2" x="118" y="226">engine drive</text>`;
   // oil line to hub
   const toHub=oil&&(Math.abs(x)>.35||feathering());const dir=TYPE==='single'?(x>0?1:-1):(x>0?-1:1);// +1 oil into hub
   s+=`<path d="M110 ${head+30} H200 V120 H230" style="fill:none;stroke:#c9a227;stroke-width:${oil?5:2};opacity:${oil?1:.3};stroke-dasharray:${oil?'none':'4 4'}"/>`;
   if(toHub){for(let i=0;i<3;i++){const t=((ang/60+i/3)%1),px=dir>0?110+t*120:230-t*120;s+=`<circle cx="${px}" cy="${px<200?head+30:120}" r="3.5" style="fill:#8a6d0a"/>`}
    s+=`<text class="lbl2" x="150" y="${head+22}" text-anchor="middle">oil ${dir>0?'\u2192 into hub':'\u2190 out of hub'}</text>`}
   // hub & blade
   const pist=(beta-FINE)/(FEATH-FINE);
   s+=`<rect x="230" y="96" width="60" height="48" rx="6" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><rect x="${236+(TYPE==='single'?pist*30:(1-pist)*30)}" y="100" width="8" height="40" style="fill:var(--ink)"/><text class="lbl2" x="260" y="158" text-anchor="middle">hub piston</text>`;
   const bx=318,by=52;s+=`<g transform="rotate(${-beta} ${bx} ${by})"><path d="M${bx-34} ${by} Q${bx-8} ${by-9} ${bx+34} ${by} Q${bx-8} ${by-2} ${bx-34} ${by}Z" style="fill:var(--ink)"/>${TYPE==='twin'?`<line x1="${bx}" y1="${by}" x2="${bx}" y2="${by+18}" style="stroke:var(--ip);stroke-width:3"/><circle cx="${bx}" cy="${by+20}" r="6" style="fill:var(--ip)"/>`:''}</g>`;
   s+=`<line x1="270" y1="${by}" x2="356" y2="${by}" style="stroke:var(--mute);stroke-dasharray:3 3"/><text class="lbl2" x="234" y="30">blade ${Math.round(beta)}\u00b0</text>${TYPE==='twin'?`<text class="lbl2" x="234" y="44" style="fill:var(--ip)">\u25cf counterweight</text>`:''}`;
   s+=`<text class="lbl2" x="232" y="188">${TYPE==='single'?'oil \u2192 coarse':'oil \u2192 fine'}</text><text class="lbl2" x="232" y="202">${TYPE==='single'?'twisting moment \u2192 fine':'counterweights + spring'}</text>${TYPE==='twin'?'<text class="lbl2" x="232" y="216">\u2192 coarse / feather</text>':''}`;
   f.innerHTML=s;
   const stt=!oil?'NO OIL':feathering()?'FEATHERING':x>.35?'OVERSPEED':x<-.35?'UNDERSPEED':'ON-SPEED';
   k.innerHTML=`<div><small>RPM / selected</small><b>${Math.round(N/10)*10}</b><small>${feathering()?'feather':ns}</small></div><div><small>Blade angle</small><b>${Math.round(beta)}<i>\u00b0</i></b></div><div><small>Governor</small><b style="font-size:17px" class="${stt==='ON-SPEED'?'up':'dn'}">${stt}</b></div>`;
   say.innerHTML=!oil?(TYPE==='single'?'<span class="no">Oil pressure lost</span> (single-engine prop): nothing holds the blades coarse, the centrifugal twisting moment drives them to <b>fine pitch</b> \u2192 RPM rises.':'<span class="no">Oil pressure lost</span> (counterweighted prop): counterweights and spring drive the blades to <b>feather</b> \u2192 RPM falls.')
    :feathering()?'Blue lever in FEATHER: the oil is dumped from the hub and counterweights + feathering spring turn the blades edge-on. Engine shut down, prop stops.'
    :stt==='OVERSPEED'?`Flyweights out, pilot valve displaced: oil ${TYPE==='single'?'goes into':'drains from'} the hub \u2192 blades <b>coarser</b> \u2192 RPM comes down.`
    :stt==='UNDERSPEED'?`Spring wins, flyweights in: oil ${TYPE==='single'?'drains from':'goes into'} the hub \u2192 blades <b>finer</b> \u2192 RPM comes up.`
    :'On-speed: flyweight force balances the speeder spring, pilot valve centred, oil locked in the hub.'}
  const c=root.querySelector('#gv-c');
  const sT=U.seg(c,{label:'Propeller type',opts:[['single','Single-engine (non-counterweighted)'],['twin','Twin, feathering (counterweighted)']],val:TYPE,on:v=>{TYPE=v;oil=true;sO.set('1',false);if(v==='single'&&lever<2000)sL.set(2000)}});
  const sL=U.slider(c,{label:'Blue lever (prop RPM)',min:1800,max:2700,step:10,val:lever,fmt:v=>TYPE==='twin'&&v<1950?'FEATHER':Math.max(2000,Math.round(v))+' RPM',on:v=>{lever=TYPE==='single'?Math.max(2000,v):v}});
  const sM=U.slider(c,{label:'Throttle (MAP)',min:12,max:29,step:.5,val:map,fmt:v=>U.fmtN(v,1)+' inHg',on:v=>{map=v}});
  const sV=U.slider(c,{label:'True airspeed',min:60,max:200,step:5,val:tas,fmt:v=>v+' kt',on:v=>{tas=v}});
  const sO=U.seg(c,{label:'Governor oil pressure',opts:[['1','Normal'],['0','Lost']],val:'1',on:v=>{oil=v==='1'}});
  warm();
  U.loop(dt=>{step(dt);ang=(ang+dt*N/2400*360)%360;draw()});
  /* ---------- ADVANCED MODE ---------- */
  const gk2=root.querySelector('#gv-k2'),gfm=root.querySelector('#gv-fm'),gg=root.querySelector('#gv-g'),gpc=root.querySelector('#gv-pc');
  const MW=.02,RW=.02,BC=.5; // flyweight mass kg, radius m, bell-crank ratio (indicative)
  const Ffly=n=>2*MW*RW*(2*Math.PI*n/60)**2*BC; // axial force on the pilot valve, N
  let view='t',hN=[],hB=[],hS=[],acc2=0,tA=0;
  const c3=root.querySelector('#gv-c3');
  const sG=U.seg(c3,{label:'Graph',opts:[['t','RPM and blade angle in time'],['f','Force balance vs RPM']],val:'t',on:v=>{view=v;graph()}});
  function graph(){const W=gg.clientWidth,H=gg.clientHeight;if(!W)return;const l=44,r=W-12,tp=22,b=H-38;let s='';const ns=Nset();
   if(view==='t'){const n=hN.length,xs=i=>l+(r-l)*(i+120-n)/119,yN=v=>b-(b-tp)*(v-1700)/1100,yB=v=>b-(b-tp)*v/90;
    for(let v=1800;v<=2700;v+=300)s+=`<path d="M${l} ${yN(v)} H${r}" style="stroke:#1e2b40"/><text class="lbl2" x="${l-5}" y="${yN(v)+4}" text-anchor="end" style="fill:#3fc8f4">${v}</text>`;
    const pl=(a,f,c,w,da)=>{let d='';a.forEach((v,i)=>{d+=(i?'L':'M')+xs(i).toFixed(1)+' '+Math.max(tp,Math.min(b,f(v))).toFixed(1)});return`<path d="${d}" style="fill:none;stroke:${c};stroke-width:${w};${da?'stroke-dasharray:5 4':''}"/>`};
    for(let v=20;v<=80;v+=30)s+=`<text class="lbl2" x="${r-2}" y="${yB(v)+4}" text-anchor="end" style="fill:#e27af0">${v}\u00b0</text>`;
    if(n>1)s+=pl(hS,yN,'#8d9cb2',1.5,1)+pl(hB,yB,'#e27af0',2)+pl(hN,yN,'#3fc8f4',2.6);
    s+=`<text class="lbl2" x="${l}" y="13">last 12 s \u00b7 dashed = selected RPM</text><text class="lbl2" x="${l}" y="${b+16}" style="fill:#3fc8f4">RPM (left scale)</text><text class="lbl2" x="${l+120}" y="${b+16}" style="fill:#e27af0">blade angle 0\u201390\u00b0</text>`}
   else{const xs=v=>l+(r-l)*(v-1600)/1200,yF=v=>b-(b-tp)*v/45;
    for(let v=0;v<=40;v+=10)s+=`<path d="M${l} ${yF(v)} H${r}" style="stroke:#1e2b40"/><text class="lbl2" x="${l-5}" y="${yF(v)+4}" text-anchor="end">${v}</text>`;
    for(let v=1800;v<=2700;v+=300)s+=`<text class="lbl2" x="${xs(v)}" y="${b+14}" text-anchor="middle">${v}</text>`;
    let d='';for(let i=0;i<=100;i++){const v=1600+12*i;d+=(i?'L':'M')+xs(v).toFixed(1)+' '+Math.max(tp,yF(Ffly(v))).toFixed(1)}
    s+=`<path d="${d}" style="fill:none;stroke:#ff8a3d;stroke-width:2.6"/><text class="lbl2" x="${r}" y="${tp+12}" text-anchor="end" style="fill:#ff8a3d">flyweights \u221d RPM\u00b2</text>`;
    if(ns){const Fs=Ffly(ns);s+=`<path d="M${l} ${yF(Fs)} H${r}" style="stroke:#1f8fff;stroke-width:2.6"/><text class="lbl2" x="${l+4}" y="${yF(Fs)-6}" style="fill:#5aa9ff">speeder spring (set by blue lever) ${Fs.toFixed(1)} N</text><path d="M${xs(ns)} ${yF(Fs)} V${b}" style="stroke:#8d9cb2;stroke-dasharray:3 3"/><text class="lbl2" x="${xs(ns)+4}" y="${b-6}">on-speed ${ns}</text>`}
    s+=`<circle cx="${xs(Math.max(1600,Math.min(2800,N)))}" cy="${Math.max(tp,yF(Ffly(N)))}" r="6" style="fill:#fff;stroke:#ff8a3d;stroke-width:3"/>`;
    s+=`<text class="lbl2" x="${l}" y="13">force on the pilot valve (N) vs RPM</text><text class="lbl2" x="${l}" y="${b+28}">${ns?(N>ns+15?'dot right of the line: OVERSPEED \u2192 coarsen':N<ns-15?'dot left of the line: UNDERSPEED \u2192 fine':'dot on the crossing: on-speed'):'feather: spring force released'}</text>`}
   gg.innerHTML=s}
  function advPaint(){const ns=Nset(),Ff=Ffly(N),Fs=ns?Ffly(ns):0,xv=x*2,q=oil?x*4:0,rate=(hB.length>3?(hB[hB.length-1]-hB[hB.length-4])/.3:0);
   gk2.innerHTML=`<div><small>Flyweight force</small><b>${Ff.toFixed(1)}<i>N</i></b></div><div><small>Spring force</small><b>${ns?Fs.toFixed(1):'0.0'}<i>N</i></b></div><div><small>Pilot valve</small><b class="${Math.abs(xv)>.7?'dn':''}">${(xv>=0?'+':'')+xv.toFixed(1)}<i>mm</i></b></div>`+
    `<div><small>Oil flow</small><b>${Math.abs(q).toFixed(1)}<i>L/min</i></b></div><div><small>Blade rate</small><b>${(rate>=0?'+':'')+rate.toFixed(1)}<i>\u00b0/s</i></b></div><div><small>Gov. pump</small><b class="${oil?'':'dn'}">${oil?'~300':'0'}<i>psi</i></b></div>`;
   gfm.innerHTML=`F = 2\u00b7m\u00b7r\u00b7\u03c9\u00b2\u00b7k = 2\u00b70.02\u00b70.02\u00b7${(2*Math.PI*N/60).toFixed(0)}\u00b2\u00b70.5 = <span style="color:#ff8a3d">${Ff.toFixed(1)} N</span>`;
   graph()}
  const PC=[
   {q:'Throttle opened quickly (blue lever not touched). What happens FIRST?',o:['RPM rises briefly','Blades coarsen before RPM moves','Nothing: RPM never changes'],k:0,run:()=>api.throttle(),why:'The governor can only react to an RPM error: the flyweights must first sense the overspeed, then oil moves and the blades coarsen. Watch the RPM spike and the blade trace follow it.'},
   {q:'Blue lever moved forward. Which line moves on the force graph?',o:['The spring line goes up','The flyweight curve moves','Both'],k:0,run:()=>{sG.set('f');api.lever(2200,2650)},why:'More spring compression = higher force needed from the flyweights = higher on-speed RPM. The flyweight curve (m\u00b7r\u00b7\u03c9\u00b2) is fixed by physics.'},
   {q:'Single-engine prop, governor oil pressure lost. The blades go to\u2026',o:['Fine pitch, RPM up','Feather, RPM down','Stay where they are'],k:0,run:()=>api.oilLoss('single'),why:'Oil was the only thing holding them coarse; the centrifugal twisting moment turns them fine.'},
   {q:'Twin with counterweighted feathering prop, oil pressure lost. The blades go to\u2026',o:['Feather','Fine pitch','Stay where they are'],k:0,run:()=>api.oilLoss('twin'),why:'Here oil drives the blades fine; counterweights + feathering spring take them coarse, all the way to feather.'}];
  let pi=0;
  function card(){const c=PC[pi];gpc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:16px">${x}</button>`).join('')}</div><p class="legend" id="gv-why"></p><button type="button" class="btn" id="gv-nx">Next question \u203a</button>`;
   gpc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;gpc.querySelectorAll('.opts button').forEach(z=>{z.disabled=true;if(+z.dataset.i===c.k)z.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    gpc.querySelector('#gv-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why;c.run()}));
   gpc.querySelector('#gv-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  U.loop((dt,now)=>{acc2+=dt;if(acc2>=.1){acc2=0;hN.push(N);hB.push(beta);hS.push(Nset()||1700);if(hN.length>120){hN.shift();hB.shift();hS.shift()}}
   if(now-tA>110&&root.classList.contains('adv-on')){tA=now;advPaint()}});
  U.observe(gg,graph);
  const reset=t=>{sT.set(t||'single');sO.set('1');sL.set(2400);sM.set(24);sV.set(120);N=2400;beta=phi(N)+Peng(N)/K;warm()};
  const api={
   lever(a,b){reset();sL.set(a);U.later(()=>sL.to(b,2500),800)},
   calm(){reset()},
   throttle(){reset();U.later(()=>sM.to(29,500),700);U.later(()=>sM.to(16,500),5000)},
   oilLoss(t){reset(t);U.later(()=>sO.set('0'),1200)},
   feather(){reset('twin');U.later(()=>sL.to(1820,1500),900)},
   dive(){reset();U.later(()=>sV.to(190,2500),700);U.later(()=>sV.to(80,2500),5500)},
   force(){reset();sG.set('f');sL.set(2100);U.later(()=>sL.to(2650,2500),800);U.later(()=>sL.to(2300,2000),5000)},
   stop(){reset();sG.set('t');U.later(()=>{sM.to(12,1500);sV.to(60,1500)},700)},
   mode(on){if(!on)sG.set('t');U.observe(gg,graph)}
  };
  return api;
 }
});
}
