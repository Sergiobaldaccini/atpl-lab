/* 021-12-02 \u00b7 Engine fire/overheat detection: continuous loops. Resistive (eutectic salt: heat -> resistance falls ->
   current rises -> alarm), gas-filled (pneumatic: heat -> gas pressure rises -> pressure switch -> alarm; broken tube
   -> pressure loss -> FAULT). Dual loop AND logic (both must detect -> fewer false alarms; a faulty loop is dropped and
   the other works alone). Test = loop continuity + warning circuit. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'pr-loop',subj:'021',sub:'021-12-02',n:1,
 title:'Fire detection loops: resistive and gas-filled',
 short:'Resistive loop: heat lowers the resistance, current rises; gas loop: heat raises the pressure, a leak gives a FAULT not a fire; two loops in AND logic avoid false warnings',
 weight:'~30%',
 expl:'Around each engine runs a <b>continuous loop</b>: a thin steel tube, sensitive along its <b>whole length</b>. In the <b>resistive</b> type an inner wire sits in a salt-filled insulator; when heated the insulator conducts, so the <b>resistance falls</b> and the <b>current rises</b> until the control unit says FIRE. In the <b>gas-filled</b> (pneumatic) type the tube holds a gas: heat makes the <b>pressure rise</b> and closes a <b>pressure switch</b> (alarm). If the tube breaks, the gas escapes and a second switch gives a <b>FAULT</b>, never a fire warning. Engines have <b>two loops</b> (A and B) in <b>AND</b> logic: both must agree before the fire warning, which avoids false alarms. If one loop fails it is dropped and the other works alone. The <b>TEST</b> checks the loops\u2019 continuity and the warnings (red lights and bell).',
 traps:[
  {q:'Resistive continuous loop: when heated its resistance decreases and the current increases. That current rise triggers the warning.',
   a:'<span class="no">Trap:</span> \u201cresistance increases\u201d, \u201ccurrent decreases\u201d, \u201ctension/pressure decreases\u201d. Heat a spot and watch R fall and I rise.',
   show:s=>s.heat('res')},
  {q:'Gas-filled detector: heat increases the internal pressure, which operates a pressure switch: fire warning. If the tube is broken or becomes permeable, pressure is lost: loop FAULT indication (not a fire).',
   a:'<span class="no">Trap:</span> \u201cdecrease in pressure \u2192 fire warning\u201d, \u201cthe gas becomes a conductor\u201d, \u201cthe gas changes translucence\u201d. A FAULT is caused by low pressure.',
   show:s=>s.gas()},
  {q:'Two loops (A and B) in AND logic: both must detect to give a fire warning. This prevents false warnings. With one loop failed, the system reverts to the healthy loop (FAULT shown) and fire detection continues.',
   a:'<span class="no">Trap:</span> \u201ctwo loops increase capacitance / reduce resistance\u201d, \u201cone crushed loop gives a fire bell\u201d. Dispatch with one loop inoperative depends on the MEL.',
   show:s=>s.crush()},
  {q:'Fire detection TEST: checks loop continuity (fault detection) and the warning circuits: the red fire lights and the bell come on. A broken loop gives no test indication (or a fault light) for that loop.',
   a:'<span class="no">Trap:</span> \u201cthe loop is heated\u201d, \u201cno light is normal because there is no real fire\u201d. Test loop B with loop B broken.',
   show:s=>s.test()},
  {q:'Single resistive loop without fault protection: if crushed so that the inner wire touches the outer tube, it reads as a very low resistance: false fire warning.',
   a:'That is why modern systems use dual loops or fault-detecting logic. Continuous loops have uniform sensitivity along their whole length; spot detectors (bimetal) only at their point, often with a time delay against vibration.',
   show:s=>s.single()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="lp-f" viewBox="0 0 360 230" role="img" aria-label="Engine fire detection loops"></svg></div>
  <div class="kv" id="lp-k"></div><p class="say" id="lp-say"></p><div class="ctls" id="lp-c"></div>`;
  const f=root.querySelector('#lp-f'),k=root.querySelector('#lp-k'),say=root.querySelector('#lp-say');
  let typ='res',heat=0,fault='none',logic='and',testing=null,ph=0,msgx='';
  const T=()=>20+heat*7; // spot temperature degC (indicative)
  function loopState(L){const broken=fault==='brk'+L,crushed=fault==='cr'+L;
   if(typ==='res'){if(broken)return{v:'open',det:false,flt:true,r:Infinity};if(crushed)return{v:'short',det:true,flt:false,r:0.5};
    const r=Math.max(.4,5000*Math.exp(-(T()-20)/60));return{v:'ok',det:r<250,flt:false,r}}
   else{if(broken)return{v:'leak',det:false,flt:true,p:0};const p=50+(T()-20)*.2;return{v:'ok',det:p>110,flt:false,p}}}
  function sys(){const A=loopState('A'),B=loopState('B');
   let fire;const okA=!A.flt,okB=!B.flt;
   if(logic==='single')fire=A.det;
   else if(okA&&okB)fire=A.det&&B.det;else fire=(okA&&A.det)||(okB&&B.det);
   const flt=A.flt||B.flt||(logic==='and'&&typ==='res'&&(A.det!==B.det)&&(A.v==='short'||B.v==='short'));
   let tf=false;if(testing){const L=testing==='A'?A:B;tf=L.v==='ok'||L.v==='short'}
   return{A,B,fire:fire||tf,flt,tf}}
  function draw(dt){ph+=dt;const s0=sys();let s='';
   // nacelle
   s+=`<path d="M30 60 H250 L300 85 V145 L250 170 H30 Z" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="40" y="54">engine nacelle (fire zone)</text>`;
   s+=`<rect x="80" y="95" width="160" height="40" rx="10" style="fill:var(--card);stroke:var(--mute)"/><text class="lbl2" x="160" y="119" text-anchor="middle">engine core</text>`;
   const hx=190;if(heat>0)s+=`<circle cx="${hx}" cy="80" r="${8+heat*.25}" style="fill:var(--hot);opacity:${Math.min(.85,.2+heat/60)}"/><text class="lbl2" x="${hx}" y="44" text-anchor="middle" style="fill:var(--hot)">${Math.round(T())} \u00b0C</text>`;
   const lp=(y1,y2,col,L)=>{const st=s0[L];const br=st.v==='open'||st.v==='leak',cr=st.v==='short';
    let d=`M40 ${y1} H260 V${y2} H40 Z`;return`<path d="${d}" style="fill:none;stroke:${col};stroke-width:3.5;${br?'stroke-dasharray:22 10':''}"/>${br?`<text class="lbl2" x="140" y="${y1-4}" style="fill:var(--bad)">broken</text>`:''}${cr?`<path d="M${100} ${y1-6} l6 12 6-12" style="fill:none;stroke:var(--bad);stroke-width:3"/><text class="lbl2" x="118" y="${y1-4}" style="fill:var(--bad)">crushed</text>`:''}<text class="lbl" x="268" y="${y1+4}" style="fill:${col}">${L}</text>`};
   s+=lp(72,158,'var(--cold)','A')+lp(82,148,'var(--ip)','B');
   // control unit + lights
   s+=`<rect x="14" y="186" width="96" height="36" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="62" y="202" text-anchor="middle" style="font-weight:600">detection unit</text><text class="lbl2" x="62" y="215" text-anchor="middle" style="font-size:9px">${logic==='and'?'AND logic (A+B)':'single loop'}</text>`;
   const lt=(x,on,col,t)=>`<rect x="${x}" y="186" width="70" height="36" rx="6" style="fill:${on?col:'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="${x+35}" y="208" text-anchor="middle" style="fill:${on?'#fff':'var(--mute)'};font-weight:600">${t}</text>`;
   const blink=Math.floor(ph*3)%2===0;
   s+=lt(122,s0.fire&&blink,'var(--bad)','ENG FIRE')+lt(200,s0.fire,'var(--bad)','BELL')+lt(278,s0.flt,'#c98a00','LOOP FAULT');
   f.innerHTML=s;
   const fmtA=st=>typ==='res'?(st.r===Infinity?'open':st.r<1?'~0 \u03a9':Math.round(st.r)+' \u03a9'):(st.p.toFixed(0)+' psi');
   const I=st=>typ==='res'&&st.r!==Infinity?(28/(st.r+50)*1000).toFixed(0)+' mA':'';
   k.innerHTML=typ==='res'?`<div><small>Loop A resistance</small><b>${fmtA(s0.A)}</b></div><div><small>Loop A current</small><b>${I(s0.A)||'0'}</b></div>`:`<div><small>Loop A pressure</small><b>${fmtA(s0.A)}</b></div><div><small>Loop B pressure</small><b>${fmtA(s0.B)}</b></div>`;k.innerHTML+=`<div><small>Warning</small><b class="${s0.fire?'dn':''}">${s0.fire?'FIRE':s0.flt?'FAULT':'none'}</b></div>`;
   let m=msgx;
   if(!m){if(testing)m=s0.tf?`TEST loop ${testing}: loop continuous, <b>red lights and bell</b> work.`:`TEST loop ${testing}: <span class="no">no fire indication</span>: loop ${testing} is broken (fault).`;
    else if(s0.fire)m=typ==='res'?'Heat makes the salt conduct: <b>resistance falls, current rises</b> past the alarm level on both loops: FIRE.':'Heat raises the <b>gas pressure</b> in both tubes: the pressure switches close: FIRE.';
    else if(s0.flt&&typ==='gas')m='Tube broken: the gas leaks out, <b>pressure drops</b>: the integrity switch gives a <b>LOOP FAULT</b>. No fire warning; the other loop protects alone.';
    else if(s0.flt)m='One loop disagrees or is open: the unit flags <b>LOOP FAULT</b> and keeps watching with the healthy loop. No false fire warning.';
    else if(heat>0)m=typ==='res'?'Warming: the loop resistance is falling (current rising) but not yet at the alarm level.':'Warming: the gas pressure is rising, not yet at the switch setting.';
    else m='Two loops, A and B, run all around the fire zone: sensitive along their <b>whole length</b>.'}
   say.innerHTML=m}
  const c=root.querySelector('#lp-c');
  const sT=U.seg(c,{label:'Loop type',opts:[['res','Resistive (electrical)'],['gas','Gas-filled (pneumatic)']],val:'res',on:v=>{typ=v}});
  const sH=U.slider(c,{label:'Heat at one spot',min:0,max:60,val:0,fmt:v=>Math.round(20+v*7)+' \u00b0C',on:v=>{heat=v}});
  const sF=U.seg(c,{label:'Loop condition',opts:[['none','Both healthy'],['brkB','Loop B broken'],['crA','Loop A crushed']],val:'none',on:v=>{fault=v}});
  const sL=U.seg(c,{label:'Logic',opts:[['and','Dual loop AND'],['single','Single loop A, no fault protection']],val:'and',on:v=>{logic=v}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">TEST loop A</button><button type="button" class="btn">TEST loop B</button>';c.appendChild(bt);
  const [tA,tB]=bt.querySelectorAll('button');
  const tst=L=>{testing=L;U.later(()=>{if(testing===L)testing=null},2800)};
  tA.addEventListener('click',()=>tst('A'));tB.addEventListener('click',()=>tst('B'));
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];testing=null;msgx=''};
  const base=t=>{clr();sT.set(t);sH.set(0);sF.set('none');sL.set('and')};
  return{
   heat(t){base(t);L(()=>sH.to(55,3000),600)},
   gas(){base('gas');L(()=>sH.to(55,2200),500);L(()=>sH.to(0,800),3600);L(()=>sF.set('brkB'),4600)},
   crush(){base('res');L(()=>sF.set('crA'),900);L(()=>sH.to(55,2000),3600)},
   test(){base('res');L(()=>tA.click(),700);L(()=>sF.set('brkB'),3800);L(()=>tB.click(),4300)},
   single(){base('res');sL.set('single');L(()=>sF.set('crA'),1200)}
  };
 }
});
}
