/* 021-08 \u00b7 Feeding the engine: gravity vs pressure feed (piston), booster pumps (electric centrifugal, submerged),
   suction feed and its altitude limit, vapour lock / HP-pump cavitation, centre tank unusable, jet pumps.
   Indicative pressures: inlet = ambient + boost - line loss; vapour/air release rises with fuel temperature. */
{
const U=ATPL.U;
const pAmb=a=>14.696*Math.pow(1-6.8756e-6*a,5.2559);
ATPL.add({id:'fu-feed',subj:'021',sub:'021-08',n:3,
 title:'Feeding the engine: gravity, booster pumps, suction feed',
 short:'Gravity feed needs the tank above the carburettor; submerged electric booster pumps push fuel; with pumps off, suction feed only at lower altitude; centre tank fuel becomes unusable',
 weight:'~20%',
 expl:'Fuel must arrive at the engine under <b>positive pressure</b>, or it starts to boil and release air in the line (<b>vapour lock</b>) and the engine pump <b>cavitates</b>. A high-wing light aircraft simply puts the tank <b>above the carburettor</b> (<b>gravity feed</b>). Everything else uses pumps (<b>pressure feed</b>): in an airliner each tank has <b>electric (115 V AC) centrifugal booster pumps</b> sitting <b>in the fuel</b>, which cools them and lets them <b>push</b> fuel up the line instead of sucking it. If a wing tank\u2019s pumps fail, the engine pump can still <b>suck</b> fuel through a bypass (<b>suction feed</b>), but only while outside pressure is high enough: at high altitude, especially with warm fuel, the fuel vaporises. The <b>centre tank</b> has no suction path: with its pumps off, its fuel is unusable.',
 traps:[
  {q:'Low-pressure (booster) pumps on transport aeroplanes are electrically driven (115 V AC) centrifugal pumps, submerged in the tanks.',
   a:'Being submerged cools them and lets them push fuel. Their job: prevent vapour lock and prevent cavitation of the engine HP pump. <span class="no">Trap:</span> gear, piston or swash-plate pumps, 28 V DC, \u201cincrease refuelling pressure\u201d.',
   show:s=>s.jet(true,25000,20,'wing')},
  {q:'All booster pumps of a wing tank inoperative: the engine can suction-feed, but at high altitude cavitation / vapour lock become likely: the MEL imposes a maximum altitude.',
   a:'<span class="no">Trap:</span> \u201cspeed limitation\u201d, \u201ccavitation at low altitude\u201d, \u201cno fuel at all\u201d. Climb with the pumps off and watch the inlet pressure meet the vapour line.',
   show:s=>s.climb('wing')},
  {q:'All centre-tank pumps failed: part or all of the centre-tank fuel is unusable; the engines keep running on the wing tanks.',
   a:'<span class="no">Trap:</span> \u201cengine flame-out\u201d. The centre tank has no suction-feed bypass.',
   show:s=>s.jet(false,25000,20,'centre')},
  {q:'Jet (ejector) pumps have no moving parts: they use motive flow from the booster pumps. If the booster pumps fail, the jet pumps stop too.',
   a:'They are used to scavenge water and fuel into the feed area. Switch the pumps off and look at the jet pump.',
   show:s=>s.jet(false,10000,20,'wing')},
  {q:'Vapour lock: when fuel pressure is low (high altitude, suction) and the fuel is warm, the fuel boils; the vapour bubble blocks the flow.',
   a:'<span class="no">Trap:</span> \u201chigh pressure\u201d, \u201csolidify\u201d. Warm the fuel at FL300 with the pumps off.',
   show:s=>s.warm()},
  {q:'Gravity feed: the tank must be above the carburettor; no pump is needed. Pressure feed: more consistent flow, freedom to place the tanks anywhere and better manoeuvrability; it needs pumps (and power).',
   a:'Neither is required by engine type: a low-wing piston aircraft is pressure-fed (engine-driven pump plus electric boost pump).',
   show:s=>s.piston()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fd-f" viewBox="0 0 360 210" role="img" aria-label="Fuel feed"></svg></div>
  <div class="kv" id="fd-k"></div><p class="say" id="fd-say"></p><div class="ctls" id="fd-c"></div><div class="ctls" id="fd-c2"></div>`;
  const f=root.querySelector('#fd-f'),k=root.querySelector('#fd-k'),say=root.querySelector('#fd-say'),c2=root.querySelector('#fd-c2');
  let mode='jet',pumps=true,alt=10000,T=20,tank='wing',eboost=false,ph=0;
  const dots=(pts,on,sp=1)=>{if(!on)return'';let s='';for(let i=0;i<6;i++){const t=((ph*sp+i/6)%1);const n=pts.length-1,u=t*n,j=Math.min(n-1,Math.floor(u)),r=u-j;
   const x=pts[j][0]+(pts[j+1][0]-pts[j][0])*r,y=pts[j][1]+(pts[j+1][1]-pts[j][1])*r;s+=`<circle cx="${x}" cy="${y}" r="3.5" style="fill:#b8901a"/>`}return s};
  function jetState(){const amb=pAmb(alt),loss=3.2,boost=pumps?22:0,suction=!pumps&&tank==='wing';
   const pin=pumps?amb+boost-1:(suction?amb-loss:0);const vap=1.2+Math.max(0,T)*.07;
   const flow=pumps||suction;const cav=flow&&pin<vap;return{amb,pin,vap,flow,cav,suction}}
  function draw(){let s='',m='';
   if(mode==='jet'){const st=jetState();
    s+=`<rect x="20" y="120" width="150" height="70" rx="6" style="fill:#e8d79a;opacity:.85;stroke:var(--ink)"/><text class="lbl" x="165" y="138" text-anchor="end">${tank==='wing'?'Wing tank':'Centre tank'}</text>`;
    s+=`<circle cx="60" cy="168" r="14" style="fill:${pumps?'var(--good)':'var(--mute)'}"/><path d="M60 168 l${8*Math.cos(ph*40)} ${8*Math.sin(ph*40)}" style="stroke:#fff;stroke-width:3;${pumps?'':'display:none'}"/><text class="lbl2" x="40" y="200">booster pump (submerged)</text>`;
    s+=`<path d="M125 176 h30 l-6 -5 v10 z" style="fill:${pumps?'var(--pt)':'var(--mute)'}"/><text class="lbl2" x="165" y="160" text-anchor="end">jet pump${pumps?'':' (stopped)'}</text>`;
    s+=`<path d="M60 154 V60 H300" style="fill:none;stroke:var(--ink);stroke-width:6;opacity:.25"/>`;
    if(tank==='wing')s+=`<path d="M36 158 V100 H60" style="fill:none;stroke:var(--ink);stroke-width:3;stroke-dasharray:5 3;opacity:.6"/><text class="lbl2" x="66" y="96" style="fill:var(--mute)">suction bypass (check valve)</text>`;
    s+=dots([[60,154],[60,60],[300,60]],st.flow&&!st.cav,pumps?1:.5);
    if(st.cav)for(let i=0;i<7;i++)s+=`<circle cx="${80+i*30}" cy="${60+Math.sin(ph*8+i)*3}" r="${5+i%3}" style="fill:#fff;stroke:var(--bad)"/>`;
    s+=`<rect x="290" y="40" width="56" height="40" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="318" y="58" text-anchor="middle">engine</text><text class="lbl2" x="318" y="72" text-anchor="middle">HP pump</text>`;
    // pressure bars
    const sc=v=>Math.max(0,Math.min(1,v/38))*100;
    s+=`<rect x="250" y="100" width="20" height="100" style="fill:var(--line)"/><rect x="250" y="${200-sc(st.pin)}" width="20" height="${sc(st.pin)}" style="fill:${st.cav?'var(--bad)':'var(--good)'}"/><line x1="244" x2="276" y1="${200-sc(st.vap)}" y2="${200-sc(st.vap)}" style="stroke:var(--hot);stroke-width:2.5"/><text class="lbl2" x="280" y="${204-sc(st.vap)}" style="fill:var(--hot)">vapour line</text><text class="lbl2" x="244" y="${Math.min(196,204-sc(st.pin))}" text-anchor="end">inlet pressure</text>`;
    k.innerHTML=`<div><small>Outside air</small><b>${st.amb.toFixed(1)}<i>psi</i></b></div><div><small>Pump inlet</small><b class="${st.cav||!st.flow?'dn':''}">${st.flow?st.pin.toFixed(1):'0'}<i>psi</i></b></div><div><small>Feed</small><b class="${st.cav||!st.flow?'dn':''}">${!st.flow?'none':st.cav?'vapour':st.suction?'suction':'pressure'}</b></div>`;
    m=pumps?'Booster pumps <b>push</b> fuel: the line pressure is well above the point where fuel boils, at any altitude.':
     tank==='centre'?'<span class="no">Centre tank pumps off</span>: no suction path from this tank: its fuel is <b>unusable</b>. The engines feed from the wing tanks.':
     st.cav?`<span class="no">Suction feed at ${U.fmtN(alt)} ft</span>: inlet pressure below the vapour line: fuel boils and releases air: vapour lock, HP pump cavitation, possible flame-out. Descend or restore the pumps.`:
     'Pumps off: the engine-driven pump <b>sucks</b> fuel through the bypass. It works here because the outside pressure is still high enough.';
    if(!pumps)m+=' The jet pump has no motive flow and stops.'}
   else{const grav=mode==='grav';
    s+=grav?`<rect x="30" y="30" width="120" height="40" rx="6" style="fill:#2f7fe0;opacity:.7;stroke:var(--ink)"/><text class="lbl2" x="34" y="24">tank in the high wing</text><path d="M90 70 V150 H230" style="fill:none;stroke:var(--ink);stroke-width:5;opacity:.25"/>`+dots([[90,70],[90,150],[230,150]],true,.6)
     :`<rect x="30" y="160" width="120" height="34" rx="6" style="fill:#2f7fe0;opacity:.7;stroke:var(--ink)"/><text class="lbl2" x="34" y="154">tank in the low wing</text><path d="M90 160 V110 H230" style="fill:none;stroke:var(--ink);stroke-width:5;opacity:.25"/><circle cx="90" cy="135" r="10" style="fill:${eboost?'var(--good)':'var(--mute)'}"/><text class="lbl2" x="104" y="138">electric boost pump</text><circle cx="200" cy="110" r="10" style="fill:var(--good)"/><text class="lbl2" x="160" y="96">engine-driven pump</text>`+dots([[90,160],[90,110],[230,110]],true,.8);
    s+=`<rect x="230" y="${grav?120:80}" width="100" height="60" rx="8" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="280" y="${grav?154:114}" text-anchor="middle">carburettor</text>`;
    k.innerHTML=`<div><small>System</small><b>${grav?'gravity':'pressure'}</b></div><div><small>Pumps</small><b>${grav?'none':'2'}</b></div><div><small>Tank position</small><b>${grav?'above':'below'}</b></div>`;
    m=grav?'<b>Gravity feed</b>: the tank is above the carburettor, the weight of the fuel column is the pressure. Simple, no pump, no power needed.':
     '<b>Pressure feed</b>: the tank is below the engine, so an engine-driven pump supplies the fuel; the <b>electric boost pump</b> is used for start, take-off and landing, to prevent vapour lock and as a back-up.'}
   f.innerHTML=s;say.innerHTML=m}
  const c=root.querySelector('#fd-c');let ctl={};
  function controls(){c2.innerHTML='';ctl={};
   if(mode==='jet'){ctl.p=U.seg(c2,{label:'Booster pumps',opts:[['1','ON'],['0','OFF']],val:pumps?'1':'0',on:v=>{pumps=v==='1'}});
    ctl.t=U.seg(c2,{label:'Tank',opts:[['wing','Wing tank'],['centre','Centre tank']],val:tank,on:v=>{tank=v}});
    ctl.a=U.slider(c2,{label:'Altitude',min:0,max:41000,step:500,val:alt,fmt:v=>v<1000?'SL':'FL'+Math.round(v/100),on:v=>{alt=v}});
    ctl.T=U.slider(c2,{label:'Fuel temperature',min:-30,max:50,step:1,val:T,fmt:v=>v+' \u00b0C',on:v=>{T=v}})}
   else if(mode==='pres')ctl.e=U.seg(c2,{label:'Electric boost pump',opts:[['0','OFF'],['1','ON']],val:eboost?'1':'0',on:v=>{eboost=v==='1'}})}
  const sM=U.seg(c,{label:'Aircraft',opts:[['jet','Airliner (booster pumps)'],['grav','High-wing piston'],['pres','Low-wing piston']],val:mode,on:v=>{mode=v;controls()}});
  controls();
  U.loop(dt=>{ph=(ph+dt*.5)%1000;draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const J=()=>{if(mode!=='jet')sM.set('jet')};
  return{
   jet(p,a,t,tk){clr();J();ctl.t.set(tk);ctl.a.set(a);ctl.T.set(t);ctl.p.set('1');if(!p)L(()=>ctl.p.set('0'),1500)},
   climb(tk){clr();J();ctl.t.set(tk);ctl.T.set(20);ctl.a.set(5000);ctl.p.set('0');L(()=>ctl.a.to(39000,5000),1000)},
   warm(){clr();J();ctl.t.set('wing');ctl.a.set(30000);ctl.T.set(-20);ctl.p.set('0');L(()=>ctl.T.to(45,4000),1000)},
   piston(){clr();sM.set('grav');L(()=>{sM.set('pres');L(()=>ctl.e&&ctl.e.set('1'),1500)},3500)}
  };
 }
});
}
