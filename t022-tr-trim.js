/* 022-08-01 \u00b7 Trim systems: trimmable horizontal stabiliser (THS) moved by a screw jack (hydraulic or electric motors);
   automatic pitch trim off-loads the steady elevator deflection. Conventional aircraft: auto-trim works with the AP
   engaged (in trim at disengagement); FBW: auto-trim also in manual flight (compensates thrust, configuration and speed
   changes; releasing the stick holds the attitude). Manual trim has priority over auto-trim. Runaway: disconnect AP and
   stop the trim (cut-out); the elevator still works but its authority may not be enough against a fully mistrimmed
   stabiliser -> large altitude loss possible. Mach trim: above a set Mach the centre of pressure moves aft (Mach tuck,
   nose-down) and the Mach trim trims nose-UP. Green band on the trim indicator = take-off range. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'tr-trim',subj:'022',sub:'022-08-01',n:1,
 title:'Pitch trim, auto-trim, runaway and Mach trim',
 short:'The stabiliser takes the steady load so the elevator stays neutral; auto-trim with AP (conventional) or always (FBW); runaway; Mach trim against Mach tuck',
 weight:'~45%',
 expl:'On a jet the whole <b>horizontal stabiliser</b> is the trim: a <b>screw jack</b> driven by hydraulic or electric motors changes its angle. Trimming does not change where the aircraft goes; it takes the <b>steady load</b> off the elevator so the controls can be released and the attitude stays. <b>Auto-trim</b> does this by itself: on a conventional aircraft only when the <b>autopilot</b> is engaged (so it hands over an aircraft in trim), on a <b>fly-by-wire</b> aircraft also in manual flight. At high Mach the lift moves aft and the nose drops (<b>Mach tuck</b>): the <b>Mach trim</b> trims nose-up.',
 traps:[
  {q:'Auto-trim with the AP engaged (conventional): it off-loads any steady elevator deflection, so the aircraft is in trim when the AP is disengaged. It moves the stabiliser (THS), not the rudder or ailerons.',
   a:'If auto-trim fails with the AP still flying, nothing seems different \u2014 but expect a big out-of-trim force at disconnection.',
   show:s=>s.ap()},
  {q:'Fly-by-wire: auto-trim works in manual flight too (in flight, normal law): no need to push or pull for thrust, speed or flap changes; release the stick and the attitude is held.',
   a:'Manual trim has priority over auto-trim (and on many types disconnects the AP beyond a threshold). Auto-trim freezes e.g. at low radio height, at low load factor, or when the pilot trims manually.',
   show:s=>s.fbw()},
  {q:'Trim runaway: disconnect the AP and stop the runaway (trim cut-out), hold the column. The elevator still works, but against a stabiliser at full nose-down its authority may be insufficient: a large altitude loss is possible.',
   a:'<span class="no">Trap:</span> \u201celevators no longer effective\u201d and \u201capply full forward trim\u201d are wrong.',
   show:s=>s.runaway()},
  {q:'Mach trim: at high subsonic Mach the centre of pressure moves AFT \u2192 nose-down tendency (Mach tuck). The Mach trim trims nose-UP above a set Mach.',
   a:'<span class="no">Trap:</span> \u201ccounteracts pitch-up\u201d or \u201cforward movement of the CP\u201d. It works automatically above its threshold Mach, not over the full speed range.',
   show:s=>s.mach()},
  {q:'Green band on the stabiliser trim indicator: the range allowed for take-off (set from CG/mass).',
   a:'The trim system relieves control forces while keeping the attitude; it does not fly the aircraft.',
   show:s=>s.green()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tt-f" viewBox="0 0 360 210" role="img" aria-label="Stabiliser and elevator"></svg></div>
  <div class="kv" id="tt-k"></div><p class="say" id="tt-say"></p><div class="ctls" id="tt-c"></div>`;
  const f=root.querySelector('#tt-f'),k=root.querySelector('#tt-k'),say=root.querySelector('#tt-say');
  let type='conv',ap=true,atr=true,need=0.5,stab=0.5,el=0,th=2,M=0.70,run=false,cut=false,msg='',kick=0,ph=0,green=false;
  const tuck=()=>M>0.78?(M-0.78)*12:0;           // Mach tuck: extra nose-up control needed
  const reqd=()=>need+tuck();
  let mtrimOn=true;
  function step(dt){ph+=dt;
   if(run&&!cut)stab=Math.max(-4,stab-dt*0.9);
   const mt=mtrimOn?tuck():0;                      // Mach trim output (nose-up)
   const holder=ap||type==='fbw'||cut;
   if(holder){el+=(Math.max(-3,Math.min(3,reqd()-stab-mt))-el)*Math.min(1,dt*3)} else el+=(0-el)*Math.min(1,dt*3);
   const autoOn=atr&&!run&&(type==='fbw'||ap);
   if(autoOn){const d=Math.max(-1,Math.min(1,el))*dt*0.7;stab+=d;el-=d}
   const net=stab+el+mt-reqd();
   th+=Math.max(-3,Math.min(3,net))*dt*2.5;
   th=Math.max(-15,Math.min(15,th));
  }
  function draw(dt){step(dt);
   let s='';const px=210,py=100;
   s+=`<line x1="6" y1="${py}" x2="354" y2="${py}" style="stroke:var(--line);stroke-dasharray:3 5"/>`;
   s+=`<path d="M40 ${py}Q40 ${py-12} 70 ${py-12}H290Q318 ${py-8} 330 ${py}Q318 ${py+8} 290 ${py+9}H70Q40 ${py+9} 40 ${py}Z" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5" transform="rotate(${(-th*1.5).toFixed(1)} ${px} ${py})"/>`;
   // tail zoom
   const tx=96,ty=168;
   s+=`<text class="lbl2" x="6" y="138">tail (zoom)</text><circle cx="${tx}" cy="${ty}" r="4" style="fill:var(--ink)"/>`;
   s+=`<g transform="rotate(${(-(stab+(mtrimOn?tuck():0))*5).toFixed(1)} ${tx} ${ty})"><path d="M${tx+50} ${ty}H${tx-40}" style="stroke:var(--cold);stroke-width:7;stroke-linecap:round"/><g transform="rotate(${(-el*9).toFixed(1)} ${tx-40} ${ty})"><path d="M${tx-40} ${ty}h-34" style="stroke:var(--hot);stroke-width:6;stroke-linecap:round"/></g></g>`;
   s+=`<path d="M${tx+50} ${ty+4}v24" style="stroke:var(--mute);stroke-width:3"/><text class="lbl2" x="${tx+56}" y="${ty+24}">screw jack</text>`;
   // trim indicator
   const ix=250,iy=124;
   s+=`<text class="lbl2" x="${ix}" y="${iy-6}">stab trim</text><rect x="${ix}" y="${iy}" width="22" height="80" rx="4" style="fill:#0a0e13"/><rect x="${ix+2}" y="${iy+30}" width="18" height="22" style="fill:#178a45;opacity:${green?1:.6}"/>`;
   const yy=iy+40-(stab+(mtrimOn?tuck():0))*9;s+=`<path d="M${ix+22} ${Math.max(iy,Math.min(iy+80,yy))}l10 -5v10z" style="fill:var(--ink)"/><text class="lbl2" x="${ix+34}" y="${iy+10}">nose up</text><text class="lbl2" x="${ix+34}" y="${iy+78}">nose dn</text>`;
   if(run&&!cut){const on=Math.sin(ph*10)>0;s+=`<rect x="6" y="6" width="150" height="26" rx="4" style="fill:${on?'#d1242f':'#5a1014'}"/><text x="81" y="24" text-anchor="middle" style="font:700 14px 'Barlow Condensed';fill:#fff">STAB TRIM RUNAWAY</text>`}
   s+=`<text class="lbl" x="200" y="24">${type==='fbw'?'FBW':'Conventional'} \u00b7 AP ${ap?'ON':'OFF'}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Elevator load</small><b>${Math.abs(el)<0.08?'none':el.toFixed(1)}</b></div><div><small>Pitch</small><b>${th.toFixed(1)}<i>\u00b0</i></b></div><div><small>Mach</small><b>${M.toFixed(2)}</b></div>`;
   say.innerHTML=msg||((type==='conv'&&!ap)?'Conventional, AP off: no auto-trim \u2014 the pilot holds the load and trims manually.':Math.abs(el)<0.1?'Elevator neutral: the stabiliser carries the steady load.':'The elevator is carrying a load\u2026')}
  const c=root.querySelector('#tt-c');
  const sT=U.seg(c,{label:'Aircraft',opts:[['conv','Conventional'],['fbw','Fly-by-wire']],val:'conv',on:v=>{type=v}});
  const sA=U.seg(c,{label:'Autopilot',opts:[['1','Engaged'],['0','Off']],val:'1',on:v=>{const was=ap;ap=v==='1';}});
  const sR=U.seg(c,{label:'Auto-trim',opts:[['1','Working'],['0','Failed']],val:'1',on:v=>{atr=v==='1'}});
  const sF=U.slider(c,{label:'Thrust / configuration change (trim needed)',min:-1.5,max:2.5,step:0.1,val:0.5,fmt:v=>v.toFixed(1),on:v=>{need=v}});
  const sM=U.slider(c,{label:'Mach',min:0.6,max:0.86,step:0.01,val:0.7,fmt:v=>'M '+v.toFixed(2),on:v=>{M=v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';run=false;cut=false;green=false;kick=0};
  const base=(t,a)=>{clr();sT.set(t);sA.set(a?'1':'0',false);ap=a;sR.set('1');sF.set(0.5);sM.set(0.7);stab=0.5;el=0;th=2;mtrimOn=true};
  return{
   ap(){base('conv',true);L(()=>{sF.set(2);msg='Thrust change with AP: auto-trim moves the stabiliser, elevator back to neutral.'},300);
    L(()=>{sR.set('0');sF.set(-1);msg='Auto-trim FAILED: the AP holds the attitude with the elevator \u2014 a hidden load.'},4000);L(()=>{sA.set('0');msg='AP disconnected: the hidden load is released \u2014 the aircraft pitches.'},7000)},
   fbw(){base('fbw',false);L(()=>{sF.set(2.2);msg='FBW, manual flight: flaps/thrust change \u2014 auto-trim compensates, no stick force needed.'},300)},
   runaway(){base('conv',true);L(()=>{run=true;msg='Runaway nose-down: the elevator fights back but runs out of authority.'},300);L(()=>{sA.set('0',false);ap=false;cut=true;msg='AP off + trim cut-out: runaway stopped. Elevator still effective, but with the stabiliser far nose-down the altitude loss can be large.'},4500)},
   mach(){base('conv',false);mtrimOn=false;L(()=>{sM.set(0.84);msg='Mach 0.84 without Mach trim: centre of pressure aft \u2192 nose-down (Mach tuck).'},300);L(()=>{mtrimOn=true;th=2;msg='Mach trim active: trims nose-UP to cancel the tuck.'},3500)},
   green(){base('conv',false);green=true;msg='Green band = stabiliser range for take-off.'}
  };
 }
});
}
