/* 022-12-03/04/05 \u00b7 Stall warning (SWS), stall protection (SPS) and overspeed warning.
   SWS: AoA sensors + flap/slat position transmitters -> computer -> stick shaker + unique aural. Warning must start at
   a speed exceeding the stall speed by not less than 5 kt or 5 % CAS, whichever is greater (CS 25.207), in every normal
   flap/gear configuration; inhibited on the ground. The computer needs the configuration because the stall AoA changes
   with flaps/slats. Frozen AoA vanes -> no warning. Light aircraft: vane/reed near the leading edge closing a microswitch.
   SPS: acts without pilot action just before the critical AoA if the crew does not recover: stick pusher (typical on
   T-tail aircraft), on some types also thrust increase, speed-brake retraction, nose-up trim inhibited; FBW: part of
   flight-envelope protection (AoA limiting). Overspeed warning: VMO/MMO exceeded -> aural clacker + master warning;
   device = airspeed capsule (dynamic + static) and aneroid altitude capsule (static) to switch VMO -> MMO.
   Speeds are indicative (one mass), behaviour per CS-25 and typical transport aircraft. */
{
const U=ATPL.U;
const CFG={clean:{vs:140,a:15,t:'Clean'},f15:{vs:118,a:16,t:'Flaps 15'},f30:{vs:108,a:17,t:'Flaps 30'}};
const VMO=340;
ATPL.add({id:'al-stall',subj:'022',sub:'022-12-03',n:2,
 title:'Stall warning, stall protection and overspeed warning',
 short:'AoA + flap/slat position \u2192 stick shaker 5 kt / 5 % above stall; stick pusher acts by itself; VMO/MMO clacker',
 weight:'~45%',
 expl:'A wing stalls at a fixed <b>angle of attack</b>, not at a fixed speed, and that angle changes when <b>flaps and slats</b> move. So the <b>stall warning system</b> uses <b>AoA sensors</b> plus the <b>flap/slat position</b>, and a computer starts the <b>stick shaker</b> and a unique aural <b>before</b> the stall, with a margin of at least <b>5 kt or 5 %</b>. It only <b>warns</b>. The <b>stall protection system</b> goes one step further: if the crew does nothing it <b>acts by itself</b>, typically with a <b>stick pusher</b> that pushes the nose down. At the top of the speed range the <b>overspeed warning</b> sounds a clacker above <b>VMO/MMO</b>.',
 traps:[
  {q:'Stall warning must begin at a speed exceeding the stall speed by not less than 5 kt or 5 % CAS, WHICHEVER IS GREATER \u2014 to warn BEFORE the stall, so it can be prevented.',
   a:'Required with flaps and gear in any normal position. Typical inputs: AoA + flap/slat position (some types add CAS, thrust). Not weight, bank, TAT or altitude: the AoA already contains the weight effect.',
   show:s=>s.warn()},
  {q:'Stall warning = alerts the pilot (stick shaker = part of the SWS). Stall protection = prevents the stall without pilot input (stick pusher), activated just BEFORE the critical AoA if the crew does not take corrective action.',
   a:'An aircraft with a stall protection system also has a stall warning system. Depending on type the SPS may also increase thrust, retract speed brakes and inhibit nose-up trim. In FBW it is part of flight-envelope protection.',
   show:s=>s.push()},
  {q:'Training flight, T-tail: no shaker, no aural, only natural buffet \u2014 then the pusher fires. Log: stall WARNING inoperative, stall PROTECTION working.',
   a:'Natural buffet is not the warning system. The shaker simulates buffet before the real one.',
   show:s=>s.ttail()},
  {q:'All AoA vanes frozen at the level-flight angle: as speed falls the computers still see a small AoA \u2014 stall warning and protection do NOT trigger.',
   a:'They have no alternate source from the ADC: AoA is the main input of both systems.',
   show:s=>s.frozen()},
  {q:'Stall warning is inhibited on the ground (it would shake during taxi / at rotation), not when flaps are retracted, not in windshear, not with a GPWS alert.',
   a:'In priority the stall alert is the highest of all.',
   show:s=>s.ground()},
  {q:'Overspeed warning = alerts an excursion beyond VMO/MMO (not VD, not an engine overspeed): aural clacker + master warning. A stick shaker is NOT used for overspeed.',
   a:'The device combines an airspeed capsule (pitot inside, static outside) with an aneroid capsule under static pressure (switches VMO to MMO with altitude). On a speed tape VMO is the BOTTOM of the red/black striped bar at the TOP of the tape. Recovery: thrust to idle and nose-up (do not use trim to pitch down).',
   show:s=>s.over()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="sw-f" viewBox="0 0 360 230" role="img" aria-label="Stall warning and protection"></svg></div>
  <div class="kv" id="sw-k"></div><p class="say" id="sw-say"></p><div class="ctls" id="sw-c"></div>`;
  const f=root.querySelector('#sw-f'),k=root.querySelector('#sw-k'),say=root.querySelector('#sw-say');
  let cfg='clean',V=220,gnd=false,frz=false,swsOK=true,spsOK=true,ph=0,msg='',pushing=false;
  const sp=()=>CFG[cfg],shV=()=>Math.round(Math.max(sp().vs+5,sp().vs*1.05)+3),puV=()=>Math.round(sp().vs*1.02);
  const aoaT=v=>Math.min(24,sp().a*Math.pow(sp().vs/v,2));
  function draw(dt){ph+=dt;const vs=sp().vs,at=aoaT(V),am=frz?4:at,aSh=sp().a*Math.pow(vs/shV(),2),aPu=sp().a*Math.pow(vs/puV(),2);
   const shake=!gnd&&swsOK&&am>=aSh,push=!gnd&&spsOK&&am>=aPu,stall=V<=vs&&!gnd,ovs=V>VMO;
   if(push&&!pushing){pushing=true;msg='<b>Stick pusher</b>: the column is pushed forward by itself \u2014 AoA reduced, speed recovers.';sV.to(shV()+12,1800,()=>{pushing=false})}
   // speed tape
   const ty=v=>115-(v-V)*0.9;let s=`<rect x="10" y="10" width="70" height="210" rx="4" style="fill:#0a0e13"/><g clip-path="url(#sw-cl)">`;
   for(let v=Math.floor((V-130)/20)*20;v<V+130;v+=20){const y=ty(v);if(v>0)s+=`<line x1="66" y1="${y}" x2="80" y2="${y}" style="stroke:#dfe6ec"/><text x="62" y="${y+4}" text-anchor="end" style="font:600 11px 'Barlow Condensed';fill:#dfe6ec">${v}</text>`}
   // barber pole top (VMO) and shaker strip bottom
   const yv=ty(VMO),ys=ty(shV());
   for(let y=yv-200;y<yv;y+=8)s+=`<rect x="70" y="${y}" width="10" height="4" style="fill:#ff4a3d"/>`;
   for(let y=ys;y<ys+200;y+=8)s+=`<rect x="70" y="${y}" width="10" height="4" style="fill:#ff4a3d"/>`;
   s+=`</g><defs><clipPath id="sw-cl"><rect x="10" y="10" width="70" height="210"/></clipPath></defs><rect x="10" y="104" width="52" height="22" style="fill:#000;stroke:#ffd21f;stroke-width:2"/><text x="36" y="120" text-anchor="middle" style="font:700 15px 'Barlow Condensed';fill:#fff">${Math.round(V)}</text>`;
   // aircraft wing with AoA vane
   const ax=200,ay=92,ang=Math.min(22,at);
   s+=`<g transform="rotate(${-ang} ${ax} ${ay})"><path d="M${ax-80} ${ay}q40 -16 110 -6q18 3 30 6q-40 8 -140 0z" style="fill:var(--line);stroke:var(--ink)"/></g>`;
   s+=`<line x1="${ax-110}" y1="${ay+10}" x2="${ax-50}" y2="${ay+10}" style="stroke:var(--cold);stroke-width:2"/><line x1="${ax-110}" y1="${ay+22}" x2="${ax-50}" y2="${ay+22}" style="stroke:var(--cold);stroke-width:2"/><text class="lbl2" x="${ax-110}" y="${ay+36}">airflow</text>`;
   // vane gauge
   s+=`<circle cx="310" cy="56" r="34" style="fill:var(--card);stroke:var(--ink)"/><line x1="310" y1="56" x2="${310-30*Math.cos(am*Math.PI/45)}" y2="${56-30*Math.sin(am*Math.PI/45)}" style="stroke:${frz?'var(--cold)':'var(--hot)'};stroke-width:4;stroke-linecap:round"/><text class="lbl2" x="310" y="104" text-anchor="middle">AoA vane${frz?' (FROZEN)':''}</text><text class="lbl" x="310" y="80" text-anchor="middle">${am.toFixed(1)}\u00b0</text>`;
   // column
   const jx=shake?Math.sin(ph*60)*2.5:0,cx=push?14:0;
   s+=`<g transform="translate(${130+jx+cx} 150)"><rect x="-4" y="0" width="8" height="60" rx="3" style="fill:var(--mute)"/><path d="M-26 -6h52v12h-52z" style="fill:var(--ink)"/></g><text class="lbl2" x="130" y="224" text-anchor="middle">control column</text>`;
   if(push)s+=`<path d="M170 170h30" style="stroke:var(--bad);stroke-width:4;fill:none"/><path d="M200 162l12 8l-12 8z" style="fill:var(--bad)"/><text class="lbl" x="216" y="174" style="fill:var(--bad)">PUSHER</text>`;
   const st=[];if(shake)st.push(['STICK SHAKER + \u201cSTALL\u201d','#d1242f']);if(stall)st.push(['STALLED: buffet, wing drop','#7a1015']);if(ovs)st.push(['OVERSPEED clacker','#d1242f']);if(gnd)st.push(['ON GROUND: stall warning inhibited','#39424d']);
   st.forEach(([t,c2],i)=>{const on=Math.sin(ph*12)>0||t.startsWith('ON');s+=`<rect x="160" y="${118+i*24}" width="196" height="20" rx="4" style="fill:${on?c2:'#2a1416'}"/><text x="258" y="${132+i*24}" text-anchor="middle" style="font:700 12px 'Barlow Condensed';fill:#fff">${t}</text>`});
   f.innerHTML=s;
   const mg=shV()-vs;
   k.innerHTML=`<div><small>Stall speed</small><b>${vs}<i>kt</i></b></div><div><small>Shaker at</small><b>${shV()}<i>kt</i></b></div><div><small>Margin</small><b>+${mg}<i>kt</i></b></div>`;
   say.innerHTML=msg||`Slow down with the speed slider. Minimum margin here: ${Math.max(5,Math.round(vs*0.05))} kt (5 kt or 5 %, the greater).`}
  const c=root.querySelector('#sw-c');
  const sV=U.slider(c,{label:'Indicated airspeed',min:100,max:360,val:220,fmt:v=>Math.round(v)+' kt',on:v=>{V=v},start:()=>{msg=''}});
  const sC=U.seg(c,{label:'Configuration (flap/slat transmitter \u2192 computer)',opts:[['clean','Clean'],['f15','Flaps 15'],['f30','Flaps 30']],val:'clean',on:v=>{cfg=v;msg=''}});
  const sG=U.seg(c,{label:'Phase',opts:[['air','In flight'],['gnd','On ground']],val:'air',on:v=>{gnd=v==='gnd'}});
  const sF=U.seg(c,{label:'Failures',opts:[['none','None'],['sws','SWS inop'],['sps','Pusher inop'],['frz','AoA vanes frozen']],val:'none',on:v=>{swsOK=v!=='sws';spsOK=v!=='sps';frz=v==='frz';msg=''}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=(cf,fl)=>{clr();pushing=false;sC.set(cf||'clean');sG.set('air');sF.set(fl||'none');sV.set(200)};
  return{
   warn(){base('f30');L(()=>sV.to(114,2600,()=>{msg='Flaps 30: stall 108 kt, shaker at 116 kt \u2014 the margin is 5 kt or 5 %, whichever is greater, plus a little.'}),200)},
   push(){base('clean');L(()=>sV.to(141,4200),200);L(()=>{if(!pushing)msg='Shaker first (warning). Crew does nothing\u2026'},2600)},
   ttail(){base('clean','sws');L(()=>sV.to(141,4200),200);L(()=>{if(!pushing)msg='No shaker, no aural (SWS inop) \u2014 only natural buffet near the stall\u2026'},3000)},
   frozen(){base('clean','frz');L(()=>sV.to(130,4200,()=>{msg='Vanes frozen at level-flight AoA: below the stall speed and <b>no</b> shaker, <b>no</b> pusher.'}),200)},
   ground(){base('f15');sG.set('gnd');L(()=>sV.to(110,2400,()=>{msg='On the ground (air/ground logic) the stall warning is inhibited.'}),200)},
   over(){base('clean');L(()=>sV.to(348,2600,()=>{msg='Above VMO (bottom of the striped bar at the top of the tape): <b>overspeed clacker</b> + master warning. No stick shaker.'}),200)}
  };
 }
});
}
