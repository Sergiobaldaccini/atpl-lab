/* 022-12-08 \u00b7 Radio altimeter: self-contained, FMCW (frequency-modulated continuous wave) in 4200-4400 MHz (SHF,
   centimetric, ~7 cm); two separate antennas under the fuselage (one transmits, one receives continuously). Height from
   the frequency difference between the transmitted sweep and the echo (delay = 2h/c). Range typically 0-2500 ft; the
   reading is the true height of the aircraft (calibrated to the main wheels) above the ground directly below, not
   above the airport. Residual height (antenna-to-wheel) and cable length are compensated so it reads 0 at touchdown.
   Users: (E)GPWS, AFCS autoland (flare/retard), autothrust RETARD, TCAS (RA inhibition near the ground), DH/minimums
   and callouts, PFD. Failure: flag, height removed. Spurious low reading in cruise can cause a RETARD/idle.
   Sweep numbers are indicative. */
{
const U=ATPL.U;
ATPL.add({id:'al-ra',subj:'022',sub:'022-12-08',n:5,
 title:'Radio altimeter',
 short:'FMCW 4.2\u20134.4 GHz, two antennas, frequency difference = height 0\u20132500 ft; feeds GPWS, autoland, A/THR retard, TCAS',
 weight:'~20%',
 expl:'The <b>radio altimeter</b> needs no ground station. One antenna under the fuselage <b>transmits continuously</b> a wave whose frequency sweeps up and down between <b>4200 and 4400 MHz</b>; a second antenna <b>receives</b> the echo from the ground. The echo is late, so when it comes back the transmitter is already on a different frequency: the <b>frequency difference</b> grows with <b>height</b>. It works from 0 to about <b>2500 ft</b> and gives the real height above whatever is directly below \u2014 a hill, the sea, a runway. Many systems use it: <b>GPWS</b>, <b>autoland</b>, <b>autothrust retard</b>, <b>TCAS</b>.',
 traps:[
  {q:'Principle: frequency-modulated continuous wave; the frequency DIFFERENCE between transmitted and received wave is measured. Not pulses, not Doppler, not amplitude, not VHF, not QFE.',
   a:'Band 4200\u20134400 MHz = SHF, wavelength about 7 cm (centimetric). Two separate antennas, far enough apart to avoid direct coupling.',
   show:s=>s.fmcw()},
  {q:'Range 0 to about 2500 ft. It measures TRUE HEIGHT (above the ground below), so it is self-contained and not \u201ctrue altitude\u201d or height above the airport.',
   a:'Over rising ground the RA drops while the baro altitude stays constant. 950 ft on the RA on approach = height of the (main) wheels above the ground below.',
   show:s=>s.terrain()},
  {q:'To read zero exactly at main-wheel touchdown the installation compensates for residual height (antenna above the wheels, in the landing attitude) and cable length.',
   a:'It is not adjusted for pitch angle in flight, and no special RA is needed for autoland.',
   show:s=>s.zero()},
  {q:'RA failure affects: (E)GPWS (most modes), autoland (flare, retard, roll-out), autothrust RETARD, TCAS RA inhibition near the ground, DH alerts. NOT the ADC, altitude alert, ISIS, DME or autobrake.',
   a:'Both RAs failed: GPWS cannot be relied on for terrain clearance and CAT II/III with DH is lost. On most RAs a failure on approach removes the height indication (flag).',
   show:s=>s.fail()},
  {q:'A spurious RA reading (e.g. 0 ft or negative in cruise) can make the autothrust think the aircraft is in the flare: unexpected RETARD and thrust to idle, without any warning.',
   a:'TCAS uses the RA to progressively inhibit RAs (first \u201cdescend\u201d, then all) as the aircraft gets close to the ground.',
   show:s=>s.spur()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ra-f" viewBox="0 0 360 250" role="img" aria-label="Radio altimeter"></svg></div>
  <div class="kv" id="ra-k"></div><p class="say" id="ra-say"></p><div class="ctls" id="ra-c"></div>`;
  const f=root.querySelector('#ra-f'),k=root.querySelector('#ra-k'),say=root.querySelector('#ra-say');
  let h=1000,ter=0,fail='none',comp=true,ph=0,msg='';
  const B=200e6,FM=150,SL=2*B*FM,C=299792458;   // Hz/s
  function ra(){if(fail==='fail')return null;if(fail==='spur')return -4;const g=Math.max(0,h-ter);const r=g+(comp?0:9);return r>2500?'hi':r}
  function draw(dt){ph+=dt;const r=ra(),g=Math.max(0,h-ter),tau=2*g*0.3048/C,df=SL*tau/1000;
   let s='';
   // chart: transmitted vs received frequency
   const X0=30,W=150,Y0=14,H=90,per=1/FM,d=Math.min(per*0.45,tau*2500);  // visual delay exaggerated
   const fq=t=>{const p=((t%per)+per)%per/per;return p<.5?p*2:2-p*2};
   let pT='',pR='';for(let i=0;i<=120;i++){const t=i/120*2*per,x=X0+i/120*W;pT+=(i?'L':'M')+x.toFixed(1)+' '+(Y0+H-fq(t)*H).toFixed(1);pR+=(i?'L':'M')+x.toFixed(1)+' '+(Y0+H-fq(t-d)*H).toFixed(1)}
   s+=`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" style="fill:var(--card)"/><path d="${pT}" style="fill:none;stroke:var(--hot);stroke-width:2"/>${fail==='fail'?'':`<path d="${pR}" style="fill:none;stroke:var(--cold);stroke-width:2"/>`}`;
   s+=`<text class="lbl2" x="${X0-4}" y="${Y0+8}" text-anchor="end">4400</text><text class="lbl2" x="${X0-4}" y="${Y0+H}" text-anchor="end">4200</text><text class="lbl2" x="${X0}" y="${Y0+H+12}">time \u2192 (MHz on the left)</text>`;
   s+=`<text class="lbl" x="190" y="26" style="fill:var(--hot)">transmitted</text><text class="lbl" x="190" y="42" style="fill:var(--cold)">received echo</text><text class="lbl" x="190" y="66">\u0394f = ${fail==='fail'?'\u2014':Math.round(df)+' kHz'}</text><text class="lbl2" x="190" y="80">grows with height</text>`;
   // side view
   const gy=x=>236-ter*0.03-(x>200?Math.min(40,(x-200)*0.6)*(ter>0?1:0):0),ay=236-h*0.03;
   s+=`<path d="M0 250L0 ${236-ter*0.03}L360 ${236-ter*0.03}L360 250Z" style="fill:#8a5a2b55"/>`;
   s+=`<line x1="0" y1="236" x2="360" y2="236" style="stroke:var(--mute);stroke-dasharray:4 4"/><text class="lbl2" x="356" y="232" text-anchor="end">airport level</text>`;
   const axp=120;s+=`<path d="M${axp-34} ${ay}h60l10 -6h-8l-6 -6h-6l6 6h-56z" style="fill:var(--ink)"/><line x1="${axp-6}" y1="${ay+2}" x2="${axp-6}" y2="${ay+8}" style="stroke:var(--ink);stroke-width:2"/>`;
   if(fail!=='fail'){const gg=236-ter*0.03;const on=Math.sin(ph*6)>0;s+=`<line x1="${axp-14}" y1="${ay+3}" x2="${axp-14}" y2="${gg}" style="stroke:var(--hot);stroke-width:2;stroke-dasharray:${on?'5 4':'2 6'}"/><line x1="${axp+2}" y1="${gg}" x2="${axp+2}" y2="${ay+3}" style="stroke:var(--cold);stroke-width:2;stroke-dasharray:${on?'2 6':'5 4'}"/>`}
   s+=`<text class="lbl2" x="${axp+10}" y="${Math.min(ay+24,226)}">Tx / Rx antennas</text>`;
   // users
   const users=[['GPWS',1],['Autoland flare',1],['A/THR retard',1],['TCAS RA inh.',1],['DH / callouts',1],['ADC',0],['Alt alert',0]];
   users.forEach(([u,uses],i)=>{const x=232+(i%2)*64,yy=96+Math.floor(i/2)*22,bad=uses&&fail!=='none';s+=`<rect x="${x}" y="${yy}" width="60" height="18" rx="4" style="fill:${!uses?'var(--card)':bad?'var(--bad)':'var(--good)'};opacity:${uses?1:.6}"/><text x="${x+30}" y="${yy+12.5}" text-anchor="middle" style="font:600 8px Barlow;fill:${uses?'#fff':'var(--mute)'}">${u}</text>`});
   s+=`<text class="lbl2" x="232" y="90">users (green = uses RA)</text>`;
   if(fail==='spur')s+=`<rect x="232" y="178" width="124" height="20" rx="4" style="fill:#d1242f"/><text x="294" y="192" text-anchor="middle" style="font:700 12px 'Barlow Condensed';fill:#fff">FMA: RETARD \u2192 idle!</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>RA reads</small><b>${r===null?'<span style="color:var(--bad)">RA flag</span>':r==='hi'?'blank':Math.round(r)+'<i>ft</i>'}</b></div><div><small>Baro (AAL)</small><b>${Math.round(h)}<i>ft</i></b></div><div><small>Ground below</small><b>${Math.round(ter)}<i>ft</i></b></div>`;
   say.innerHTML=msg||'Move the height: the echo shifts and \u0394f grows. Above ~2500 ft the RA shows nothing.'}
  const c=root.querySelector('#ra-c');
  const sH=U.slider(c,{label:'Aircraft height above airport (baro)',min:0,max:3500,step:10,val:1000,fmt:v=>Math.round(v)+' ft',on:v=>{h=v},start:()=>{msg=''}});
  const sT=U.slider(c,{label:'Terrain below the aircraft',min:0,max:1500,step:10,val:0,fmt:v=>Math.round(v)+' ft',on:v=>{ter=Math.min(v,h)}});
  const sF=U.seg(c,{label:'Condition',opts:[['none','Normal'],['fail','RA failed'],['spur','Spurious 0 ft']],val:'none',on:v=>{fail=v}});
  const sC=U.seg(c,{label:'Residual height + cable compensation',opts:[['on','Applied'],['off','Not applied']],val:'on',on:v=>{comp=v==='on'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=(hh)=>{clr();sF.set('none');sC.set('on');sT.set(0);sH.set(hh)};
  return{
   fmcw(){base(200);L(()=>sH.to(2400,2600,()=>{msg='Higher \u2192 echo arrives later \u2192 bigger frequency difference. Two antennas: one transmits, one receives, continuously.'}),200)},
   terrain(){base(1500);L(()=>sT.to(1000,2600,()=>{msg='Same baro altitude, rising ground: RA now reads <b>500 ft</b> \u2014 true height above the ground below, not above the airport.'}),200)},
   zero(){base(60);sC.set('off');L(()=>sH.to(0,1800,()=>{msg='Wheels on the runway but RA reads 9 ft without compensation for antenna height and cable length\u2026'}),200);L(()=>{sC.set('on');msg='\u2026with residual height and cable length compensated it reads <b>0</b> at touchdown.'},3600)},
   fail(){base(900);L(()=>{sF.set('fail');msg='RA failed: flag, height removed; GPWS, autoland, A/THR retard, TCAS inhibition and DH alerts affected. ADC and altitude alert are not.'},400)},
   spur(){base(3500);L(()=>{sF.set('spur');msg='In cruise a spurious RA of about 0 ft: autothrust thinks it is flaring \u2192 <b>RETARD</b>, thrust to idle without warning.'},400)}
  };
 }
});
}
