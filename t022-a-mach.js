/* 022-02-07 \u00b7 Machmeter: airspeed capsule (Pt-Ps) + altitude aneroid (Ps) -> ratio (Pt-Ps)/Ps, no temperature input.
   Climb/descent profiles: hold CAS / hold Mach / hold TAS vs altitude (ISA + deviation), VMO 340 kt / MMO 0.82 (indicative),
   crossover altitude; OAT changes at constant level. Uses the same compressible-flow relations as the speed calculator. */
{
const U=ATPL.U;
const A0=661.47,P0=1013.25,VMO=340,MMO=.82;
const isa=h=>h<=36089?288.15-.0019812*h:216.65;
const pres=h=>h<=36089?P0*Math.pow((288.15-.0019812*h)/288.15,5.25588):226.32*Math.exp(-(h-36089)/20806);
const mFromQ=(qc,P)=>Math.sqrt(5*(Math.pow(qc/P+1,2/7)-1));
const qFromM=(M,P)=>P*(Math.pow(1+.2*M*M,3.5)-1);
const casFromQ=qc=>A0*Math.sqrt(5*(Math.pow(qc/P0+1,2/7)-1));
const qFromCas=c=>P0*(Math.pow(1+.2*(c/A0)**2,3.5)-1);
function state(mode,val,h,dev){const P=pres(h),T=isa(h)+dev,a=38.9678*Math.sqrt(T);let M;
 if(mode==='cas')M=mFromQ(qFromCas(val),P);else if(mode==='mach')M=val;else M=val/a;
 return{M,cas:casFromQ(qFromM(M,P)),tas:M*a,T,a}}
ATPL.add({id:'a-mach',subj:'022',sub:'022-02-07',n:4,adv:true,
 title:'Machmeter, CAS / Mach / TAS in climbs and descents',
 short:'Machmeter = (Pt \u2212 Ps)/Ps, no temperature; climb at constant CAS: Mach and TAS increase; climb at constant Mach: CAS and TAS decrease; VMO/MMO crossover',
 weight:'~35%',
 expl:'A <b>Machmeter</b> is an ASI capsule (fed with <b>Pt \u2212 Ps</b>) plus an <b>altimeter capsule</b> (fed with <b>Ps</b>). A <b>ratio arm</b> combines them, so the needle shows <b>(Pt \u2212 Ps) / Ps</b>, which depends only on Mach number. It needs <b>no temperature</b>. Below, choose what the autopilot holds (CAS, Mach or TAS) and climb or change the temperature: the other two speeds follow from pressure and temperature. Going up at constant CAS the air is thinner (TAS up) and colder (speed of sound down), so Mach rises towards <b>MMO</b>; coming down at constant Mach, CAS rises towards <b>VMO</b>.',
 traps:[
  {q:'Machmeter principle: (Pt \u2212 Ps) / Ps. It uses dynamic and static pressure only: it is independent of temperature (and of density). It has position error (pitot and static), varying with Mach number and angle of attack, but no temperature error.',
   a:'<span class="no">Trap:</span> \u201cneeds OAT\u201d, \u201cneeds density\u201d. Its error comes from the static and pitot sources, so it varies with Mach and AoA.',
   show:s=>s.mm()},
  {q:'Below the tropopause, climbing at constant CAS: TAS increases, Mach increases (speed of sound decreases). Descending at constant CAS: TAS and Mach decrease. This holds whatever the temperature, even through an isothermal layer.',
   a:'Climb at constant CAS: the margin to MMO decreases \u2014 MMO is the limit you reach. The autothrottle holding CAS in a steady climb gives increasing Mach even if TAT stays constant.',
   show:s=>s.cas()},
  {q:'Climbing at constant Mach below the tropopause: CAS decreases and TAS decreases. Above the tropopause (isothermal): TAS constant, CAS decreases. Descending at constant Mach: CAS and TAS increase \u2014 the margin to VMO decreases.',
   a:'Switching from constant CAS to constant Mach in a climb: the aircraft gives up CAS, so the rate of climb increases and TAS decreases. Descending from FL390 at max speed: MMO first, then VMO below the crossover.',
   show:s=>s.mach()},
  {q:'Constant flight level, the temperature changes: at constant CAS, Mach stays the same and TAS changes with \u221aT (warmer: TAS up). At constant Mach, CAS stays the same and TAS changes with \u221aT (colder front: TAS down). At constant TAS, warmer air means a lower Mach.',
   a:'<span class="no">Trap:</span> \u201cMach changes with OAT at constant CAS\u201d. Mach depends only on Pt and Ps; TAS = M \u00d7 a depends on temperature.',
   show:s=>s.oat()},
  {q:'Maximum TAS (with these limits) is at the crossover altitude, where CAS = VMO and M = MMO at the same time. Above it MMO limits, below it VMO limits.',
   a:'MMO must not be exceeded in any phase of flight, even below VMO. In a mechanical ASI the barber-pole (VMO/MMO) pointer is driven by an altitude (aneroid) capsule, so it moves down as you climb.',
   show:s=>s.cross()},
  {adv:true,q:'The crossover altitude of a climb schedule (e.g. 300 kt / M 0.78 \u2248 FL290) depends ONLY on pressure altitude: CAS and Mach are both computed from Pt and Ps. A warmer or colder day changes the TAS at the crossover, not its altitude.',
   a:'Same reason the Machmeter needs no temperature. Higher CAS for the same Mach = lower crossover (340/0.82 \u2248 FL260); higher Mach for the same CAS = higher crossover.',
   show:s=>s.advX()},
  {adv:true,q:'Speed of sound depends only on temperature: a = 38.94\u221aT kt (T in kelvin). ISA sea level 661 kt; above the ISA tropopause (\u221256.5\u00b0C) 573 kt. So TAS = M \u00d7 a: at the same Mach, colder air = lower TAS.',
   a:'M 0.80 at FL350 ISA: a \u2248 576 kt, TAS \u2248 461 kt. ISA \u221210: a \u2248 563 kt, TAS \u2248 450 kt, CAS unchanged.',
   show:s=>s.advA()}
 ],
 build(root){
  root.innerHTML=`<div class="graph" id="mc-g" style="height:300px"></div>
  <div class="kv" id="mc-k"></div><p class="say" id="mc-say"></p><div class="ctls" id="mc-c"></div>
  <div class="fig eng"><svg id="mc-f" viewBox="0 0 360 120" role="img" aria-label="Machmeter mechanism"></svg></div>`;
  const g=root.querySelector('#mc-g'),k=root.querySelector('#mc-k'),say=root.querySelector('#mc-say'),fm=root.querySelector('#mc-f');
  let mode='cas',cas=280,mach=.78,tas=450,h=20000,dev=0,ref=null;
  const val=()=>mode==='cas'?cas:mode==='mach'?mach:tas;
  function draw(){const W=g.clientWidth||340,H=g.clientHeight||300,l=40,r=W-38,t=14,b=H-30;
   const X=v=>l+v/45000*(r-l),Y=kt=>b-kt/600*(b-t),YM=m=>b-m/1*(b-t);
   let s=`<svg viewBox="0 0 ${W} ${H}">`;
   for(let kt=0;kt<=600;kt+=100)s+=`<path d="M${l} ${Y(kt)} H${r}" style="stroke:var(--line)"/><text class="lbl2" x="${l-4}" y="${Y(kt)+4}" text-anchor="end">${kt}</text>`;
   for(let m=0;m<=1;m+=.2)s+=`<text class="lbl2" x="${r+4}" y="${YM(m)+4}" style="fill:var(--ip)">${m.toFixed(1)}</text>`;
   for(let a=0;a<=45000;a+=10000)s+=`<text class="lbl2" x="${X(a)}" y="${H-12}" text-anchor="middle">FL${a/100}</text>`;
   s+=`<path d="M${X(36089)} ${t} V${b}" style="stroke:var(--mute);stroke-dasharray:3 4"/><text class="lbl2" x="${X(36089)-4}" y="${t+10}" text-anchor="end">tropopause</text>`;
   s+=`<path d="M${l} ${Y(VMO)} H${r}" style="stroke:var(--bad);stroke-dasharray:6 4"/><text class="lbl2" x="${l+4}" y="${Y(VMO)-4}" style="fill:var(--bad)">VMO ${VMO} (CAS)</text>`;
   s+=`<path d="M${l} ${YM(MMO)} H${r}" style="stroke:var(--ip);stroke-dasharray:6 4"/><text class="lbl2" x="${r-4}" y="${YM(MMO)-4}" text-anchor="end" style="fill:var(--ip)">MMO ${MMO}</text>`;
   const pts={cas:[],tas:[],M:[]};for(let a=0;a<=45000;a+=500){const st=state(mode,val(),a,dev);pts.cas.push(`${X(a).toFixed(1)},${Y(st.cas).toFixed(1)}`);pts.tas.push(`${X(a).toFixed(1)},${Y(st.tas).toFixed(1)}`);pts.M.push(`${X(a).toFixed(1)},${YM(st.M).toFixed(1)}`)}
   s+=`<polyline points="${pts.cas.join(' ')}" style="fill:none;stroke:var(--cold);stroke-width:3"/><polyline points="${pts.tas.join(' ')}" style="fill:none;stroke:var(--hot);stroke-width:3"/><polyline points="${pts.M.join(' ')}" style="fill:none;stroke:var(--ip);stroke-width:3;stroke-dasharray:8 3"/>`;
   const st=state(mode,val(),h,dev);
   s+=`<path d="M${X(h)} ${t} V${b}" style="stroke:var(--ink);stroke-width:1.5"/>`;
   [[Y(st.cas),'var(--cold)'],[Y(st.tas),'var(--hot)'],[YM(st.M),'var(--ip)']].forEach(([y,c])=>s+=`<circle cx="${X(h)}" cy="${y}" r="5" style="fill:${c};stroke:var(--bg);stroke-width:2"/>`);
   s+=`<text class="lbl" x="${l+4}" y="${b-6}" style="fill:var(--cold)">CAS</text><text class="lbl" x="${l+38}" y="${b-6}" style="fill:var(--hot)">TAS</text><text class="lbl" x="${l+72}" y="${b-6}" style="fill:var(--ip)">Mach (right)</text>`;
   g.innerHTML=s+'</svg>';
   if(!ref)ref=st;
   const over=st.cas>VMO+.5||st.M>MMO+.002;
   k.innerHTML=`<div><small>CAS</small><b>${Math.round(st.cas)}<i>kt</i></b></div><div><small>TAS</small><b>${Math.round(st.tas)}<i>kt</i></b></div><div><small>Mach</small><b>${st.M.toFixed(3)}</b></div>`;
   const arr=(n,o,th)=>U.arrow(o,n,th);
   say.innerHTML=(over?`<span class="no">${st.cas>VMO?'VMO':'MMO'} exceeded!</span> `:'')+`Holding <b>${mode==='cas'?'CAS '+cas+' kt':mode==='mach'?'M '+mach.toFixed(2):'TAS '+tas+' kt'}</b> at FL${String(Math.round(h/100)).padStart(3,'0')}, ISA ${dev>0?'+':''}${dev}. Since your last pick: CAS ${arr(st.cas,ref.cas,.6)} TAS ${arr(st.tas,ref.tas,.6)} Mach ${arr(st.M,ref.M,.001)}. Speed of sound ${Math.round(st.a)} kt.`;
   // mechanism
   const d=Math.min(1,st.M);let m=`<rect x="6" y="10" width="348" height="100" rx="10" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="12" y="24">case = Ps</text>`;
   m+=`<path d="M0 70 H30" style="stroke:var(--hot);stroke-width:4"/><text class="lbl2" x="10" y="102">Pt</text>`;
   const w1=8+d*14;m+=`<path d="M30 70 Q${55+w1} ${50} 80 70 Q${55-w1} 90 30 70" style="fill:rgba(214,77,23,.18);stroke:var(--hot);stroke-width:2"/><text class="lbl2" x="36" y="44">airspeed capsule (Pt\u2212Ps)</text>`;
   const pr=Math.min(1,pres(h)/P0),w2=6+(1-pr)*16;m+=`<path d="M150 80 Q175 ${80-w2} 200 80 Q175 ${80+w2} 150 80" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="140" y="106">altitude capsule (Ps)</text>`;
   const rx=210+d*40;m+=`<path d="M80 70 L${rx} 52" style="stroke:var(--mute);stroke-width:2"/><path d="M200 80 L${rx} 52" style="stroke:var(--mute);stroke-width:2"/><circle cx="${rx}" cy="52" r="4" style="fill:var(--ip)"/><text class="lbl2" x="${rx-20}" y="40" style="fill:var(--ip)">ratio arm</text>`;
   m+=`<text class="lbl" x="300" y="70" text-anchor="middle" style="font-size:20px;fill:var(--ip)">M ${st.M.toFixed(2)}</text><text class="lbl2" x="300" y="88" text-anchor="middle">no temp. input</text>`;
   fm.innerHTML=m}
  const c=root.querySelector('#mc-c');
  const sMo=U.seg(c,{label:'Autopilot holds',opts:[['cas','Constant CAS'],['mach','Constant Mach'],['tas','Constant TAS']],val:'cas',on:v=>{const st=state(mode,val(),h,dev);cas=Math.round(st.cas);mach=Math.round(st.M*100)/100;tas=Math.round(st.tas);mode=v;sS.el.style.display='none';showSel();ref=null;draw()}});
  const sS=U.slider(c,{label:'Held value',min:150,max:360,val:cas,fmt:v=>v+' kt',on:v=>{cas=v;ref=null;draw()}});
  const sM2=U.slider(c,{label:'Held value',min:.4,max:.9,step:.01,val:mach,fmt:v=>'M '+v.toFixed(2),on:v=>{mach=v;ref=null;draw()}});
  const sT2=U.slider(c,{label:'Held value',min:200,max:560,val:tas,fmt:v=>v+' kt TAS',on:v=>{tas=v;ref=null;draw()}});
  function showSel(){sS.el.style.display=mode==='cas'?'':'none';sM2.el.style.display=mode==='mach'?'':'none';sT2.el.style.display=mode==='tas'?'':'none';sS.set(cas,false);sM2.set(mach,false);sT2.set(tas,false)}
  const sH=U.slider(c,{label:'Pressure altitude',min:0,max:45000,step:500,val:h,fmt:v=>'FL'+String(v/100).padStart(3,'0'),on:v=>{h=v;draw()}});
  const sD=U.slider(c,{label:'Temperature vs ISA',min:-20,max:20,val:0,fmt:v=>'ISA '+(v>0?'+':'')+v+' \u00b0C',on:v=>{dev=v;draw()}});
  showSel();U.observe(g,draw);
  /* ADVANCED: same ISA/compressible model, shown step by step:
     Ps = 1013.25 (T/288.15)^5.25588 (troposphere), 226.32 e^-(h-36089)/20806 (above);  qc = Pt - Ps = Ps[(1+0.2M^2)^3.5 - 1]
     CAS = a0 sqrt(5[(qc/P0+1)^(2/7) - 1]), a0 = 661.47 kt;  M = sqrt(5[(qc/Ps+1)^(2/7) - 1]);  a = 38.9678 sqrt(T) kt;  TAS = M a
     EAS = TAS sqrt(rho/rho0) (rho from Ps and T).  Crossover h: M(CAS_sched, Ps(h)) = M_sched (bisection) -> pressure only.
     Checks: 300/0.78 -> ~FL293, 340/0.82 -> ~FL260, max TAS at 340/0.82 ISA ~492 kt. VMO/MMO indicative (B737/A320 class). */
  let cS=300,mS=.78,gv='env';
  const xo=(c,M)=>{let lo=0,hi=60000;for(let i=0;i<40;i++){const m=(lo+hi)/2;mFromQ(qFromCas(c),pres(m))<M?lo=m:hi=m}return lo};
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="kv" id="ma-k"></div><p class="formula" id="ma-f" style="font-size:12.5px"></p>
  <div class="ctls" id="ma-c"></div><div class="graph" id="ma-g" style="height:310px"></div><p class="say" id="ma-say">Advanced: the climb schedule and envelope below use the same pressure/temperature model. Change altitude and ISA deviation above.</p><div class="card" id="ma-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const ak=av.querySelector('#ma-k'),af=av.querySelector('#ma-f'),ag=av.querySelector('#ma-g'),asay=av.querySelector('#ma-say'),apc=av.querySelector('#ma-pc'),ac=av.querySelector('#ma-c');
  const sV=U.seg(ac,{label:'Graph',opts:[['env','VMO/MMO envelope (TAS)'],['sch','Climb schedule CAS/Mach']],val:'env',on:v=>{gv=v;graph()}});
  const sCs=U.slider(ac,{label:'Schedule CAS',min:250,max:340,step:5,val:cS,fmt:v=>v+' kt',on:v=>{cS=v;graph()}});
  const sMs=U.slider(ac,{label:'Schedule Mach',min:.7,max:.84,step:.01,val:mS,fmt:v=>'M '+v.toFixed(2),on:v=>{mS=v;graph()}});
  function graph(){const W=ag.clientWidth,H=ag.clientHeight;if(!W)return;const l=40,r=W-36,t=22,b=H-48;let g='';
   const X=a=>l+a/45000*(r-l);
   for(let a=0;a<=40000;a+=10000)g+=`<text class="lbl2" x="${X(a)}" y="${b+14}" text-anchor="middle">FL${a/100}</text>`;
   g+=`<path d="M${X(36089)} ${t} V${b}" style="stroke:#5d6f88;stroke-dasharray:3 4"/>`;
   const tasAt=(md,v,a)=>state(md,v,a,dev).tas;
   if(gv==='env'){const Y=k=>b-(k-150)/450*(b-t);
    for(let k=200;k<=600;k+=100)g+=`<path d="M${l} ${Y(k)} H${r}" style="stroke:#1e2b40"/><text class="lbl2" x="${l-4}" y="${Y(k)+4}" text-anchor="end">${k}</text>`;
    let dv='',dm='',de='';const hx=xo(VMO,MMO);
    for(let a=0;a<=45000;a+=500){const tv=tasAt('cas',VMO,a),tmx=tasAt('mach',MMO,a);dv+=(a?'L':'M')+X(a).toFixed(1)+' '+Y(tv).toFixed(1);dm+=(a?'L':'M')+X(a).toFixed(1)+' '+Y(tmx).toFixed(1);de+=(a?'L':'M')+X(a).toFixed(1)+' '+Y(Math.min(tv,tmx)).toFixed(1)}
    g+=`<path d="${dv}" style="fill:none;stroke:#3fc8f4;stroke-width:1.5;stroke-dasharray:5 4"/><path d="${dm}" style="fill:none;stroke:#e27af0;stroke-width:1.5;stroke-dasharray:5 4"/><path d="${de}" style="fill:none;stroke:#44e07f;stroke-width:3.2"/>`;
    const tx=tasAt('cas',VMO,hx);g+=`<path d="M${X(hx)} ${t} V${b}" style="stroke:#ffb23f;stroke-dasharray:2 3"/><circle cx="${X(hx)}" cy="${Y(tx)}" r="6" style="fill:#ffb23f"/><text class="lbl2" x="${X(hx)+6}" y="${Y(tx)-8}" style="fill:#ffb23f">crossover FL${Math.round(hx/100)}, TAS ${Math.round(tx)}</text>`;
    const st=state(mode,val(),h,dev);g+=`<circle cx="${X(h)}" cy="${Y(Math.min(600,Math.max(150,st.tas)))}" r="6" style="fill:#fff;stroke:${st.cas>VMO+.5||st.M>MMO+.002?'#ff5a50':'#3fc8f4'};stroke-width:3"/>`;
    g+=`<text class="lbl2" x="${l}" y="14">TAS kt vs altitude at ISA ${dev>0?'+':''}${dev}: max allowed speed</text>`;
    g+=`<text class="lbl2" x="${l}" y="${b+30}"><tspan style="fill:#3fc8f4">- - TAS at VMO ${VMO}</tspan>  <tspan style="fill:#e27af0">- - TAS at MMO ${MMO}</tspan></text><text class="lbl2" x="${l}" y="${b+42}"><tspan style="fill:#44e07f">\u2014 limit (lower of the two)</tspan>  white dot = you</text>`}
   else{const Y=k=>b-(k-100)/450*(b-t),YM=m=>b-(m-.2)/.8*(b-t);const hx=xo(cS,mS);
    for(let k=100;k<=500;k+=100)g+=`<path d="M${l} ${Y(k)} H${r}" style="stroke:#1e2b40"/><text class="lbl2" x="${l-4}" y="${Y(k)+4}" text-anchor="end">${k}</text>`;
    for(let m=.2;m<=1.01;m+=.2)g+=`<text class="lbl2" x="${r+4}" y="${YM(m)+4}" style="fill:#e27af0">${m.toFixed(1)}</text>`;
    let dc='',dt='',dm='';for(let a=0;a<=45000;a+=500){const st=a<hx?state('cas',cS,a,dev):state('mach',mS,a,dev);dc+=(a?'L':'M')+X(a).toFixed(1)+' '+Y(st.cas).toFixed(1);dt+=(a?'L':'M')+X(a).toFixed(1)+' '+Y(st.tas).toFixed(1);dm+=(a?'L':'M')+X(a).toFixed(1)+' '+YM(st.M).toFixed(1)}
    g+=`<path d="${dc}" style="fill:none;stroke:#3fc8f4;stroke-width:3"/><path d="${dt}" style="fill:none;stroke:#ff8a3d;stroke-width:3"/><path d="${dm}" style="fill:none;stroke:#e27af0;stroke-width:3;stroke-dasharray:8 3"/>`;
    g+=`<path d="M${X(hx)} ${t} V${b}" style="stroke:#ffb23f;stroke-dasharray:2 3"/><text class="lbl2" x="${X(hx)+4}" y="${t+10}" style="fill:#ffb23f">crossover FL${Math.round(hx/100)}</text>`;
    const st=h<hx?state('cas',cS,h,dev):state('mach',mS,h,dev);[[Y(st.cas),'#3fc8f4'],[Y(st.tas),'#ff8a3d'],[YM(st.M),'#e27af0']].forEach(([y,c])=>g+=`<circle cx="${X(h)}" cy="${y}" r="5" style="fill:${c};stroke:#0a111b;stroke-width:2"/>`);
    g+=`<text class="lbl2" x="${l}" y="14">climb ${cS} kt then M ${mS.toFixed(2)}, ISA ${dev>0?'+':''}${dev}</text>`;
    g+=`<text class="lbl2" x="${l}" y="${b+30}"><tspan style="fill:#3fc8f4">\u2014 CAS kt</tspan>  <tspan style="fill:#ff8a3d">\u2014 TAS kt</tspan>  <tspan style="fill:#e27af0">- - Mach (right)</tspan></text><text class="lbl2" x="${l}" y="${b+42}">below crossover hold CAS, above hold Mach</text>`}
   ag.innerHTML=`<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${g}</svg>`}
  function advPaint(){const st=state(mode,val(),h,dev),P=pres(h),qc=qFromM(st.M,P),rho=P*100/(287.05*st.T),eas=st.tas*Math.sqrt(rho/1.225);
   ak.innerHTML=`<div><small>Static Ps</small><b>${Math.round(P)}<i>hPa</i></b></div><div><small>Pt\u2212Ps (qc)</small><b>${Math.round(qc)}<i>hPa</i></b></div><div><small>Sound a</small><b>${Math.round(st.a)}<i>kt</i></b></div>`;
   af.innerHTML=`qc/Ps = ${(qc/P).toFixed(3)} \u2192 M = \u221a(5[(qc/Ps+1)^(2/7)\u22121]) = <span style="color:#e27af0">${st.M.toFixed(3)}</span><br>qc/P\u2080 = ${(qc/P0).toFixed(3)} \u2192 CAS = 661.5\u221a(5[(qc/P\u2080+1)^(2/7)\u22121]) = <span style="color:#3fc8f4">${Math.round(st.cas)} kt</span><br>a = 38.94\u221a${Math.round(st.T)} K = ${Math.round(st.a)} kt \u2192 TAS = M\u00b7a = <span style="color:#ff8a3d">${Math.round(st.tas)} kt</span> \u00b7 EAS ${Math.round(eas)} kt`;
   graph()}
  let tk=0;U.loop(dt=>{if(!root.classList.contains('adv-on'))return;tk+=dt;if(tk>.12){tk=0;advPaint()}});
  U.observe(ag,graph);
  const PC=[
   {q:'Climb schedule 300 kt / M 0.78 on an ISA +15 day instead of ISA. The crossover altitude...',o:['Stays ~FL290','Goes higher','Goes lower'],k:0,run:()=>api.advX(),why:'CAS and Mach both come from Pt and Ps only. Temperature changes TAS (warmer = higher TAS), not the crossover altitude.'},
   {q:'Holding M 0.78, you climb from FL370 to FL410 (ISA). TAS...',o:['Stays the same','Increases','Decreases'],k:0,run:()=>{api.go2('mach',.78,37000,0);U.later(()=>sH.to(41000,2500),500)},why:'Above the ISA tropopause the temperature is constant (\u221256.5\u00b0C), so a is constant and TAS = M\u00b7a does not change. CAS keeps falling.'},
   {q:'Descending at M 0.82 from FL390 (ISA), which limit do you meet first, and where?',o:['VMO near FL260','MMO at FL390','VMO at FL100'],k:0,run:()=>{api.go2('mach',.82,39000,0);U.later(()=>sH.to(26000,3000),500)},why:'At constant Mach the CAS rises as you descend. With VMO 340 / MMO 0.82 they meet at about FL260: below it you must hold VMO, not Mach.'},
   {q:'Same CAS, same level, the air gets 10\u00b0C colder. Mach number...',o:['Unchanged','Increases','Decreases'],k:0,run:()=>{api.go2('cas',280,25000,0);U.later(()=>sD.to(-10,1500),500)},why:'Same CAS and same Ps = same Pt, so same (Pt\u2212Ps)/Ps = same Mach. Only TAS changes (lower in colder air).'}];
  let pi=0;
  function card(){const c=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${x}</button>`).join('')}</div><p class="legend" id="ma-why"></p><button type="button" class="btn" id="ma-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===c.k)x.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    apc.querySelector('#ma-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   apc.querySelector('#ma-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const go=(md,v,alt,dv)=>{clr();mode=md;if(md==='cas')cas=v;else if(md==='mach')mach=v;else tas=v;sMo.set(md,false);h=alt;dev=dv;sH.set(alt,false);sD.set(dv,false);showSel();ref=null;draw()};
  const api={
   go2(md,v,alt,dv){go(md,v,alt,dv)},
   advX(){go('cas',300,29000,0);sV.set('sch');sCs.set(300);sMs.set(.78);asay.innerHTML='Climb schedule 300 kt / M 0.78: crossover at about FL290 on an ISA day. Now the air warms to ISA +15: the TAS curve moves up, the crossover line does not move.';L(()=>sD.to(15,2000),1200);L(()=>sD.to(-15,2500),4200);U.later(()=>ag.scrollIntoView({behavior:'smooth',block:'center'}),150)},
   advA(){go('mach',.8,35000,0);sV.set('env');asay.innerHTML='M 0.80 at FL350: watch the speed of sound tile and TAS as the temperature changes from ISA to ISA \u221215. Mach and CAS stay the same.';L(()=>sD.to(-15,2000),1000)},
   mode(on){if(!on){sCs.set(300);sMs.set(.78);sV.set('env')}else advPaint();U.observe(ag,graph)},
   mm(){go('mach',.78,30000,0);L(()=>sD.to(15,1800),600)},
   cas(){go('cas',300,5000,0);L(()=>sH.to(33000,3500),600)},
   mach(){go('mach',.78,24000,0);L(()=>sH.to(43000,3500),600);L(()=>{ref=null;sH.to(26000,3000)},4800)},
   oat(){go('cas',280,25000,0);L(()=>sD.to(15,1500),500);L(()=>{go('mach',.75,31000,0);L(()=>sD.to(-15,1500),500)},3500)},
   cross(){go('cas',VMO,20000,0);L(()=>sH.to(36000,4000),500);const chk=()=>{if(mode!=='cas')return;if(state('cas',VMO,h,dev).M>=MMO){mode='mach';mach=MMO;sMo.set('mach',false);showSel();ref=null;draw()}else if(h<36000)L(chk,80)};L(chk,600)}
  };
  return api;
 }
});
}
