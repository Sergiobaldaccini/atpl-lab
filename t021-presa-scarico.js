/* 021-11-02 · Intake (divergent subsonic) and exhaust (convergent / convergent-divergent nozzle, exhaust cone, reversers).
   Intake: incompressible approximation, area ratio 1.8, rho 0.6 kg/m3 (cruise). Nozzle: isentropic, gamma 1.33. Indicative values. */
{
const U=ATPL.U;
const G=1.33;
ATPL.add({id:'presa-scarico',subj:'021',sub:'021-11-02',n:1,
 title:'Intake and exhaust nozzle',
 short:'Divergent intake: static, dynamic and total pressure and temperature; convergent and C-D nozzles, exhaust cone, noise, reversers',
 weight:'~25%',
 expl:'The subsonic <b>intake is divergent</b>: it slows the air down before the fan or compressor and turns that speed into static pressure (ram recovery). Velocity and dynamic pressure fall, static pressure and static temperature rise, while <b>total pressure and total temperature stay constant</b> (ideally: no energy is added, it just changes form). At the back, the <b>exhaust</b> does the opposite: a <b>convergent propelling nozzle</b> turns the remaining pressure into jet velocity. If the gas must become supersonic, the nozzle needs a convergent section followed by a divergent one (C-D nozzle).',
 traps:[
  {q:'Divergent subsonic intake: speed ↓, dynamic pressure ↓, static pressure ↑, static temperature ↑.',
   a:'<span class="no">Trap:</span> “dynamic pressure increases”, “static pressure remains constant”, “static temperature decreases”, “speed increases/remains constant”.',
   show:s=>s.intake()},
  {q:'Divergent intake: total temperature CONSTANT, total pressure CONSTANT (ideal).',
   a:'No work or heat is added in the intake, so total temperature cannot change. Ideally total pressure is constant too; in reality friction makes it fall very slightly, but it never increases. <span class="no">Trap:</span> “total temperature increases/decreases”, “total pressure increases”.',
   show:s=>s.intake()},
  {q:'Purpose of the divergent intake: decrease airflow velocity and increase static pressure (ram recovery) in front of the fan/compressor.',
   a:'<span class="no">Trap:</span> “increase airflow velocity”, “increase total pressure”, “increase density at low density altitudes”, “prevent flame-out”. As airspeed increases, dynamic pressure at the inlet increases (and specific thrust decreases).',
   show:s=>s.tas()},
  {q:'Intake problems: airflow separation (strong crosswind, turbulence) → compressor stall; ice is prevented with hot compressor bleed air.',
   a:'Turbofan intake lips are anti-iced with compressor bleed air, not boots or turbine air. Ice building up in the intake restricts airflow: EGT rises with no thrust lever movement. FOD is most likely near the ground.',
   show:null},
  {q:'Subsonic exhaust: the propelling nozzle is CONVERGENT, turning pressure into speed.',
   a:'It increases exhaust gas velocity and so thrust. In the exhaust, temperature decreases, pressure becomes ambient and volume increases. <span class="no">Trap:</span> “divergent section to increase velocity” (only for supersonic), “speed into pressure”, “fins to decelerate”.',
   show:s=>s.noz('c',1.6)},
  {q:'Supersonic exhaust: convergent-divergent (C-D) nozzle.',
   a:'Above a nozzle pressure ratio of about 1.85 a convergent nozzle chokes at Mach 1 and the extra pressure is wasted outside the nozzle. Adding a divergent section after the throat lets the gas expand and accelerate beyond Mach 1.',
   show:s=>s.noz('cd',3.5)},
  {q:'Exhaust cone + jet pipe (just behind the turbine): a divergent duct that REDUCES gas velocity and straightens the flow.',
   a:'Lower velocity in the jet pipe reduces friction losses; the propelling nozzle then accelerates the gas. Parts of the exhaust section: exhaust cone, jet pipe, propelling nozzle (the diffuser is not one of them). The main function of the exhaust cone is to optimise the flow of the expelled hot gases.',
   show:s=>s.noz('c',1.6)},
  {q:'Exhaust noise is reduced by lowering the jet exhaust velocity.',
   a:'That is why high-bypass engines are quieter. <span class="no">Trap:</span> “increasing jet velocity”, “lowering bypass ratio and raising exhaust temperature”.',
   show:null},
  {q:'Thrust reversers: hot (core) stream → clamshell or bucket (target) doors; cold (bypass) stream → cascade vanes with blocker doors.',
   a:'On high-bypass engines usually only the cold stream is reversed, with a translating cowl that uncovers cascade vanes.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="card" style="margin-top:0"><h3>Divergent intake (subsonic, cruise)</h3><div class="fig"><svg id="ps-i" viewBox="0 0 360 120" aria-label="Intake"></svg></div><div class="bars" id="ps-ib"></div><div class="ctls" id="ps-ic"></div></div>
  <div class="card"><h3>Exhaust: propelling nozzle</h3><div class="fig"><svg id="ps-n" viewBox="0 0 360 130" aria-label="Nozzle"></svg></div><div class="kv" id="ps-nk"></div><p class="say" id="ps-say"></p><div class="ctls" id="ps-nc"></div></div>`;
  const isv=root.querySelector('#ps-i'),ib=root.querySelector('#ps-ib');let tas=450;
  const dots=Array.from({length:24},()=>({x:Math.random(),y:Math.random()*2-1}));
  function intake(){const V1=tas*.5144,V2=V1/1.8,rho=.6,q1=.5*rho*V1*V1/1000,q2=.5*rho*V2*V2/1000,p1=30,P=p1+q1,p2=P-q2,T1=-40,Tt=T1+V1*V1/2010,T2=Tt-V2*V2/2010;
   const rows=[['Velocity',V1,V2,'m/s',0],['Dynamic pressure q',q1,q2,'kPa',1],['Static pressure p',p1,p2,'kPa',1],['Total pressure P = p + q',P,P,'kPa',1],['Static temperature',T1,T2,'°C',1],['Total temperature',Tt,Tt,'°C',1]];
   ib.innerHTML=rows.map(([n,a,b,u,d])=>`<div class="bar"><span><span>${n}</span><b>${U.fmtN(a,d)} → ${U.fmtN(b,d)} ${u} ${U.arrow(a,b,Math.abs(a)*.003+.01)}</b></span></div>`).join('');
   return{V1,V2}}
  function idraw(){let top='',bot='';for(let i=0;i<=30;i++){const x=i/30,h=22+18*x*x*(3-2*x);top+=`${i?'L':'M'}${40+260*x} ${60-h}`;bot+=`${i?'L':'M'}${40+260*x} ${60+h}`}
   let s=`<path d="${top}" style="fill:none;stroke:var(--ink);stroke-width:2.5"/><path d="${bot}" style="fill:none;stroke:var(--ink);stroke-width:2.5"/><line x1="306" y1="14" x2="306" y2="106" style="stroke:var(--cold);stroke-width:5"/><text class="lbl2" x="300" y="118" text-anchor="end">fan / compressor face</text><text class="lbl2" x="40" y="118">inlet</text>`;
   dots.forEach(d=>{const h=22+18*d.x*d.x*(3-2*d.x);s+=`<circle cx="${(40+260*d.x).toFixed(1)}" cy="${(60+d.y*(h-5)).toFixed(1)}" r="3" style="fill:var(--cold)"/>`});isv.innerHTML=s}
  const sTas=U.slider(root.querySelector('#ps-ic'),{label:'Airspeed (TAS)',min:250,max:500,step:5,val:tas,fmt:v=>v+' kt',on:v=>{tas=v;intake()}});
  intake();
  /* nozzle */
  const nsv=root.querySelector('#ps-n'),nk=root.querySelector('#ps-nk'),say=root.querySelector('#ps-say');let NT='c',NPR=1.6;
  const crit=((G+1)/2)**(G/(G-1));
  function nozzle(){let M,pe,choked;const pa=1;
   if(NT==='c'){if(NPR<crit){M=Math.sqrt(2/(G-1)*(NPR**((G-1)/G)-1));pe=pa;choked=false}else{M=1;pe=NPR/crit;choked=true}}
   else{M=Math.sqrt(2/(G-1)*(NPR**((G-1)/G)-1));pe=pa;choked=NPR>=crit}
   const Tt=900,Te=Tt/(1+(G-1)/2*M*M),V=M*Math.sqrt(G*287*Te);
   nk.innerHTML=`<div><small>Exit Mach</small><b>${M.toFixed(2)}</b></div><div><small>Exit velocity</small><b>${Math.round(V)}<i>m/s</i></b></div><div><small>Exit pressure / ambient</small><b class="${pe>1.02?'dn':''}">${pe.toFixed(2)}</b></div>`;
   say.innerHTML=NT==='c'?(choked?`<b>Convergent nozzle choked</b> (pressure ratio above ${crit.toFixed(2)}): the exit stays at Mach 1 and leaves at ${pe.toFixed(2)}× ambient pressure. That extra pressure gives pressure thrust but is not turned into speed: a C-D nozzle would do better.`:'<b>Convergent nozzle, subsonic:</b> pressure falls to ambient, velocity rises. Pressure → speed.')
    :(choked?`<b>C-D nozzle:</b> Mach 1 at the throat, then the divergent section keeps accelerating the gas to Mach ${M.toFixed(2)} with exit pressure at ambient.`:'<b>C-D nozzle at low pressure ratio:</b> the flow never reaches Mach 1, so the divergent part just slows it down again. C-D only pays off for supersonic flow.');
   return M}
  function ndraw(){const M=nozzle();let s=`<path d="M10 25 L60 25 Q70 22 80 22 L140 28" style="fill:none;stroke:var(--ink);stroke-width:2.5"/><path d="M10 105 L60 105 Q70 108 80 108 L140 102" style="fill:none;stroke:var(--ink);stroke-width:2.5"/><path d="M12 48 L12 82 L62 65Z" style="fill:var(--mute);opacity:.6"/><text class="lbl2" x="12" y="18">exhaust cone + jet pipe (divergent: V ↓)</text>`;
   if(NT==='c')s+=`<path d="M140 28 L230 44 M140 102 L230 86" style="stroke:var(--ink);stroke-width:2.5"/><text class="lbl2" x="150" y="124">propelling nozzle (convergent)</text>`;
   else s+=`<path d="M140 28 L210 46 L270 32 M140 102 L210 84 L270 98" style="stroke:var(--ink);stroke-width:2.5;fill:none"/><text class="lbl2" x="150" y="124">convergent → throat → divergent</text>`;
   const ex=NT==='c'?230:270,L=Math.min(85,25+M*35);s+=`<line x1="${ex}" y1="65" x2="${ex+L}" y2="65" style="stroke:var(--hot);stroke-width:6"/><path d="M${ex+L+8} 65 l-12 -8 v16z" style="fill:var(--hot)"/><text class="lbl" x="${Math.min(352,ex+L+8)}" y="52" text-anchor="end">M ${M.toFixed(2)}</text>`;
   nsv.innerHTML=s}
  const nc=root.querySelector('#ps-nc');
  const sN=U.seg(nc,{label:'Nozzle',opts:[['c','Convergent'],['cd','Convergent-divergent']],val:NT,on:v=>{NT=v;ndraw()}});
  const sR=U.slider(nc,{label:'Nozzle pressure ratio (jet pipe / ambient)',min:1.1,max:4,step:.05,val:NPR,fmt:v=>U.fmtN(v,2),on:v=>{NPR=v;ndraw()}});
  ndraw();
  U.loop(dt=>{dots.forEach(d=>{const h=22+18*d.x*d.x*(3-2*d.x),v=tas*.5144*22/h;d.x+=dt*v/900;if(d.x>1){d.x=0;d.y=Math.random()*2-1}});idraw()});
  return{
   intake(){sTas.set(450);U.later(()=>ib.scrollIntoView({behavior:'smooth',block:'center'}),300)},
   tas(){sTas.set(260);U.later(()=>sTas.to(500,2500),400)},
   noz(t,r){sN.set(t);sR.set(1.2);U.later(()=>sR.to(r,2000),400);U.later(()=>nsv.scrollIntoView({behavior:'smooth',block:'center'}),300)}
  };
 }
});
}
