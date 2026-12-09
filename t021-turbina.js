/* 021-11-02 · Turbine: impulse, reaction, impulse-reaction; temperature limits, creep, active clearance control. Indicative values. */
{
const U=ATPL.U;
const sm=u=>u*u*(3-2*u);
ATPL.add({id:'turbina',subj:'021',sub:'021-11-02',n:6,
 title:'Turbine: impulse vs reaction',
 short:'Pressure and velocity across nozzle guide vanes and rotor, blade root and tip, temperature limits, creep, active clearance control',
 weight:'~24%',
 expl:'A <b>turbine stage = nozzle guide vanes (NGV, fixed) followed by a rotor</b>. In an <b>impulse</b> stage all the pressure drop happens in the convergent NGVs: the gas comes out fast and “kicks” the rotor blades, whose passages have constant area, so pressure stays the same across the rotor. In a pure <b>reaction</b> stage the NGVs only guide the gas, and the pressure drop happens in the convergent passages between the rotor blades, which work like aerofoils (lift) and are pushed by the reaction of the accelerating gas. Real turbines are <b>impulse-reaction</b>: pressure drops across both, impulse at the blade root, reaction at the tip. Pressure <b>never rises</b> anywhere in a turbine.',
 traps:[
  {q:'Impulse: pressure DROPS across the nozzle guide vanes and stays CONSTANT across the rotor.',
   a:'<span class="no">Trap:</span> any combination with “rises”, or “constant across the NGV”.',
   show:s=>s.type('imp')},
  {q:'Reaction (pure): pressure CONSTANT across the nozzle guide vanes, DROPS across the rotor.',
   a:'The NGVs only turn the flow; the rotor passages are convergent, the gas accelerates relative to the blades and the reaction plus aerodynamic lift turn the rotor. <span class="no">Trap:</span> “constant across the rotor”, or anything “rises”.',
   show:s=>s.type('rea')},
  {q:'Impulse-reaction: pressure drops across BOTH the NGVs and the rotor blades.',
   a:'The NGVs also give uniform, well-directed flow into the rotor. <span class="no">Trap:</span> “pressure remains constant across both stator and rotor”.',
   show:s=>s.type('ir')},
  {q:'Impulse-reaction blade: impulse at the root (inner half), reaction at the tip (outer half).',
   a:'Blade speed is higher at the tip, so the tip is shaped to take more reaction. <span class="no">Trap:</span> the reverse, or “leading edge / trailing edge”.',
   show:s=>s.span()},
  {q:'Through the turbine stator (NGV): velocity ↑, static pressure ↓.',
   a:'The NGVs are convergent nozzles: pressure energy becomes velocity. The turbine then turns the energy of the expanding hot gas into mechanical work. <span class="no">Trap:</span> “velocity decreases”, “pressure increases”.',
   show:s=>s.type('ir',.3)},
  {q:'Reaction blades work on the aerodynamic principle of an aerofoil.',
   a:'Rotation results from aerodynamic action in the convergent passages between the blades. Both stator vanes and rotor blades of a reaction stage behave like aerofoils.',
   show:s=>s.type('rea',.75)},
  {q:'Engine temperature limits exist because of the turbine (NGVs and blades): exceeding them causes creep.',
   a:'Turbine blades are loaded by very high temperatures, rapid temperature changes and centrifugal force. Above the EGT limit the blades stretch permanently (creep) and life drops sharply. <span class="no">Trap:</span> “jet pipe”, “combustion chamber casing”, “compressor”.',
   show:s=>s.egt()},
  {q:'Active clearance control: cool air on the turbine OUTER CASE to keep blade-tip clearance to a minimum.',
   a:'The casing shrinks onto the blades in cruise, reducing tip leakage and improving efficiency. <span class="no">Trap:</span> cooling the blades, heating the case, using fuel, or “enhanced (bigger) clearances”.',
   show:s=>s.acc()},
  {q:'Several turbine stages are used because one stage cannot produce enough shaft power. Tip shrouds increase efficiency.',
   a:'Tip shrouds reduce gas leakage over the blade tips and damp vibration.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tb-f" viewBox="0 0 360 170" role="img" aria-label="Turbine stage"></svg></div>
  <div class="ctls" id="tb-c"></div>
  <div class="kv" id="tb-kv"></div>
  <p class="say" id="tb-say"></p>
  <div class="graph" style="height:200px"><svg id="tb-g"></svg></div>
  <div class="card"><h3>Temperature limit and tip clearance</h3><div class="fig"><svg id="tb-a" viewBox="0 0 360 110" aria-label="Turbine blade and casing"></svg></div><div class="kv" id="tb-ak"></div><div class="ctls" id="tb-ac"></div></div>`;
  const f=root.querySelector('#tb-f'),g=root.querySelector('#tb-g'),kv=root.querySelector('#tb-kv'),say=root.querySelector('#tb-say');
  let T='imp',X=.3,SP=.5,ph=0;
  // frazione di caduta di pressione nell'NGV
  const ngvShare=()=>T==='imp'?1:T==='rea'?0:.85-.6*SP;
  function prof(x){const sh=ngvShare(),pIn=100,pOut=40,pMid=pIn-(pIn-pOut)*sh;
   const vIn=120,vMid=120+380*sh,vOut=130;
   if(x<.1)return{p:pIn,v:vIn};
   if(x<.45){const u=sm((x-.1)/.35);return{p:pIn+(pMid-pIn)*u,v:vIn+(vMid-vIn)*u}}
   if(x<.55)return{p:pMid,v:vMid};
   if(x<.9){const u=sm((x-.55)/.35);return{p:pMid+(pOut-pMid)*u,v:vMid+(vOut-vMid)*u}}
   return{p:pOut,v:vOut}}
  function draw(){let s='';const sh=ngvShare();
   s+=`<rect x="10" y="18" width="340" height="124" rx="8" style="fill:var(--hot);opacity:.06"/>`;
   for(let k=0;k<4;k++){const y=30+k*30;
    // NGV: convergent if sh>0
    s+=`<path d="M${50} ${y} Q${95} ${y+4} ${130} ${y+16+ (sh>0?6:0)}" style="fill:none;stroke:var(--cold);stroke-width:5;stroke-linecap:round"/>`;
    // rotor blade: impulse symmetric bucket, reaction aerofoil
    const ry=y+((ph*40)%30);const yy=ry>150?ry-120:ry;
    if(T==='imp')s+=`<path d="M200 ${yy} Q225 ${yy+14} 250 ${yy}" style="fill:none;stroke:var(--hot);stroke-width:5;stroke-linecap:round"/>`;
    else s+=`<path d="M200 ${yy+10} Q230 ${yy-2} 262 ${yy-12}" style="fill:none;stroke:var(--hot);stroke-width:5;stroke-linecap:round"/>`}
   s+=`<text class="lbl" x="90" y="160" text-anchor="middle">NGV (fixed)</text><text class="lbl" x="230" y="160" text-anchor="middle">rotor ↓ moves</text><text class="lbl2" x="10" y="12">gas →</text>`;
   s+=`<line x1="${10+340*X}" y1="18" x2="${10+340*X}" y2="142" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:5 4"/>`;
   f.innerHTML=s}
  function graph(){const W=g.clientWidth,H=g.clientHeight;if(!W)return;const L=10,R=W-10,sx=x=>L+(R-L)*x;let s=`<rect x="${sx(.1)}" y="4" width="${sx(.45)-sx(.1)}" height="${H-8}" style="fill:var(--cold);opacity:.08"/><rect x="${sx(.55)}" y="4" width="${sx(.9)-sx(.55)}" height="${H-8}" style="fill:var(--hot);opacity:.08"/>`;
   [['p','Static pressure','--cold',30,110,8],['v','Absolute velocity','--ip',80,520,H/2+4]].forEach(([k,n,c,mn,mx,y0])=>{const h=H/2-14,sy=v=>y0+h-(h-18)*(v-mn)/(mx-mn);let d='';for(let i=0;i<=100;i++){const x=i/100;d+=`${i?'L':'M'}${sx(x).toFixed(1)} ${sy(prof(x)[k]).toFixed(1)}`}
    s+=`<text class="lbl2" x="${L+2}" y="${y0+12}">${n}</text><path d="${d}" style="fill:none;stroke:var(${c});stroke-width:2.6"/><circle cx="${sx(X)}" cy="${sy(prof(X)[k])}" r="5" style="fill:var(${c})"/>`});
   s+=`<text class="lbl2" x="${sx(.275)}" y="${H-8}" text-anchor="middle">NGV</text><text class="lbl2" x="${sx(.725)}" y="${H-8}" text-anchor="middle">rotor</text>`;g.innerHTML=s}
  const NAME={imp:'Impulse',rea:'Reaction (pure)',ir:'Impulse-reaction'};
  function upd(){const sh=ngvShare(),pr=v=>v>.98?'drops':v<.02?'constant':'drops';
   kv.innerHTML=`<div><small>Across NGV</small><b style="font-size:18px">p ${sh>.02?'↓':'='} · V ${sh>.02?'↑':'='}</b></div><div><small>Across rotor</small><b style="font-size:18px">p ${sh<.98?'↓':'='}</b></div><div><small>Pressure ever rises?</small><b class="dn" style="font-size:18px">never</b></div>`;
   say.innerHTML=`<b>${NAME[T]}</b>${T==='ir'?` at ${SP<.2?'the root':SP>.8?'the tip':'mid-span'} (${Math.round((1-sh)*100)}% of the drop in the rotor)`:''}: pressure ${sh>.02?'drops':'stays constant'} across the NGV and ${sh<.98?'drops':'stays constant'} across the rotor.`+(T==='imp'?' Rotor passages have constant area: the fast jet from the NGVs pushes on the blades.':T==='rea'?' Convergent rotor passages: the gas accelerates between the blades, which work like aerofoils.':'');
   draw();graph()}
  const c=root.querySelector('#tb-c');
  const sT=U.seg(c,{label:'Stage type',opts:[['imp','Impulse'],['rea','Reaction'],['ir','Impulse-reaction']],val:T,on:v=>{T=v;spanEl.hidden=v!=='ir';upd()}});
  const sX=U.slider(c,{label:'Position through the stage (drag)',min:0,max:1000,val:X*1000,fmt:v=>v<100?'before NGV':v<550?'NGV':'rotor',on:v=>{X=v/1000;upd()}});
  const sS=U.slider(c,{label:'Blade span: root → tip (impulse-reaction)',min:0,max:100,val:50,fmt:v=>v<20?'root (impulse)':v>80?'tip (reaction)':'mid-span',on:v=>{SP=v/100;upd()}});
  const spanEl=sS.el;spanEl.hidden=true;
  U.observe(g,upd);
  U.loop(dt=>{ph+=dt;draw()});
  /* EGT / ACC */
  const asv=root.querySelector('#tb-a'),ak=root.querySelector('#tb-ak');let egt=880,acc='off';
  function aDraw(){const gap=acc==='on'?2:9,life=egt<=900?100:Math.max(1,100*Math.exp(-(egt-900)/18));
   asv.innerHTML=`<rect x="20" y="10" width="320" height="${16-gap/3}" style="fill:${acc==='on'?'var(--cold)':'var(--mute)'};opacity:.7"/><text class="lbl2" x="24" y="${44-gap}">outer case${acc==='on'?' (cooled by fan air)':''}</text>
    ${[60,130,200,270].map(x=>`<rect x="${x}" y="${26+gap}" width="30" height="${70-gap}" rx="4" style="fill:${egt>900?'var(--bad)':'var(--hot)'};opacity:.85"/>`).join('')}<text class="lbl2" x="24" y="104">blade tips; gap = tip clearance</text>`;
   ak.innerHTML=`<div><small>Tip clearance</small><b>${acc==='on'?'minimum':'large'}</b></div><div><small>EGT</small><b class="${egt>900?'dn':''}">${egt}<i>°C</i></b></div><div><small>Blade life (creep)</small><b class="${life<50?'dn':''}">${Math.round(life)}<i>%</i></b></div>`}
  const ac=root.querySelector('#tb-ac');
  const sE=U.slider(ac,{label:'EGT (limit 900 °C)',min:700,max:1000,step:5,val:egt,fmt:v=>v+' °C',on:v=>{egt=v;aDraw()}});
  const sA=U.seg(ac,{label:'Active clearance control',opts:[['off','Off'],['on','On (cruise)']],val:acc,on:v=>{acc=v;aDraw()}});aDraw();
  return{
   type(t,x){sT.set(t);sX.set(x!=null?x*1000:0);U.later(()=>sX.to(999,3000),400)},
   span(){sT.set('ir');sX.set(500);sS.set(0);U.later(()=>sS.to(100,3000),400)},
   egt(){sE.set(860);U.later(()=>sE.to(980,2500),400);U.later(()=>asv.scrollIntoView({behavior:'smooth',block:'center'}),300)},
   acc(){sA.set('off');U.later(()=>sA.set('on'),1500);U.later(()=>asv.scrollIntoView({behavior:'smooth',block:'center'}),300)}
  };
 }
});
}
