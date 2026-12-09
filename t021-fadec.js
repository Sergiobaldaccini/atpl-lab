/* 021-11-03 · FADEC and fuel control. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'fadec',subj:'021',sub:'021-11-03',n:2,
 title:'FADEC and fuel control',
 short:'Dual channel EEC, inputs and outputs, own alternator, failures, protections; fuel system items',
 weight:'~20%',
 expl:'<b>FADEC (Full Authority Digital Engine Control)</b> = the electronic engine control unit (EEC/ECU) <b>plus its peripherals</b>: sensors, wiring, fuel metering unit, actuators. The pilot only sets the thrust lever; the EEC meters the fuel and moves bleed valves and variable stators to get the thrust asked for while keeping N1, N2 and EGT within limits. It has <b>two identical channels</b>: one in control, the other in standby, ready to take over. It is powered by its own <b>permanent magnet alternator</b> on the gearbox, with aircraft power as back-up. In every gas turbine, <b>power is changed by changing the fuel flow</b>.',
 traps:[
  {q:'Dual channel FADEC: one channel active, the other in standby, taking over automatically if the active one fails.',
   a:'The system is single-fault tolerant. After a single channel fault the crew simply continues: the healthy channel has full control. <span class="no">Trap:</span> “both share control equally”, “one channel per engine side”, “take manual control”.',
   show:s=>s.failA()},
  {q:'Purpose of the redundancy: uninterrupted engine operation (no loss of thrust) if one channel fails.',
   a:'Not to keep displays or recordings alive. Thrust lever angle (TLA) goes to <b>both</b> channels, and each channel checks <b>all</b> input and output data.',
   show:s=>s.failA()},
  {q:'Single input data failure: the engine continues to operate normally.',
   a:'Each sensor is duplicated and the channels share data across the cross-channel data link, so a single bad input is ignored.',
   show:s=>s.failSensor()},
  {q:'In normal flight the FADEC (and its sensors) is powered by its own permanent magnet alternator.',
   a:'Aircraft electrical power is only the back-up (and is used for start until the alternator turns fast enough). <span class="no">Trap:</span> battery, IDG or APU generator.',
   show:s=>s.pma()},
  {q:'FADEC inputs: its own engine sensors and aircraft systems (air data, TLA, temperatures). Not the cockpit displays or other engines’ EECs.',
   a:'Example of correct inputs: thrust lever angle, EGT, ambient temperature. Not angle of attack, stabiliser position or IDG temperature. Inside the EEC, analogue sensor values are converted into digital signals for processing.',
   show:null},
  {q:'FADEC functions: automatic start, thrust rating control, keeping the engine within limits (N1/N2 overspeed and EGT protection by limiting fuel), thrust reverser control.',
   a:'It does <b>not</b> shut the engine down automatically if N1 or EGT is exceeded, change airspeed, or counter yaw after an engine failure. EGT protection works by regulating the fuel flow.',
   show:s=>s.limit()},
  {q:'Hydromechanical fuel control inputs: N2, compressor discharge pressure, compressor inlet temperature, fuel shut-off, thrust lever angle.',
   a:'Not bypass ratio, EPR or generator. If a twin spool engine is governed on N2 and the LP shaft breaks, the LP turbine loses its load and <b>overspeeds</b>.',
   show:null},
  {q:'Fuel system details: flow measured between the fuel control unit and the burners; pressurising and dump valve lets fuel to the nozzles only at a pressure high enough for good atomisation.',
   a:'At shutdown the dump function drains the manifold so fuel does not drip into the hot combustion chamber.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="fd-f" viewBox="0 0 360 230" role="img" aria-label="FADEC block diagram"></svg></div>
  <div class="kv" id="fd-k"></div>
  <p class="say" id="fd-say"></p>
  <div class="ctls" id="fd-c"></div>`;
  const f=root.querySelector('#fd-f'),k=root.querySelector('#fd-k'),say=root.querySelector('#fd-say');
  let A='ok',B='ok',sens='ok',pma='ok',tla=60,act='A',lim=false;
  function upd(){
   act=A==='ok'?'A':B==='ok'?'B':'none';
   const n1Cmd=25+.75*tla,n1=act==='none'?null:Math.min(n1Cmd,lim?96:104),egtLimHit=lim&&n1Cmd>96;
   const col=s=>s==='ok'?'var(--good)':'var(--bad)';
   let s=`<rect x="10" y="10" width="90" height="34" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl" x="55" y="31" text-anchor="middle">Thrust lever</text>`;
   s+=`<rect x="10" y="60" width="90" height="34" rx="6" style="fill:var(--card);stroke:${col(sens)}"/><text class="lbl" x="55" y="81" text-anchor="middle">Sensors ×2</text>`;
   s+=`<rect x="10" y="110" width="90" height="34" rx="6" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl" x="55" y="125" text-anchor="middle">Aircraft data</text><text class="lbl2" x="55" y="138" text-anchor="middle">air data, OAT</text>`;
   s+=`<rect x="10" y="168" width="90" height="34" rx="6" style="fill:var(--card);stroke:${col(pma)}"/><text class="lbl" x="55" y="183" text-anchor="middle">Own alternator</text><text class="lbl2" x="55" y="196" text-anchor="middle">${pma==='ok'?'powering EEC':'failed → A/C power'}</text>`;
   ['A','B'].forEach((ch,i)=>{const ok=(ch==='A'?A:B)==='ok',on=act===ch,y=30+i*96;
    s+=`<rect x="140" y="${y}" width="90" height="74" rx="8" style="fill:${on?'var(--good)':'var(--card)'};opacity:${on?.25:1}"/><rect x="140" y="${y}" width="90" height="74" rx="8" style="fill:none;stroke:${ok?'var(--ink)':'var(--bad)'};stroke-width:${on?3:1.5}"/>`;
    s+=`<text class="lbl" x="185" y="${y+30}" text-anchor="middle">Channel ${ch}</text><text class="lbl2" x="185" y="${y+48}" text-anchor="middle">${!ok?'FAILED':on?'IN CONTROL':'standby'}</text>`;
    [27,77,127,185].forEach(yy=>{s+=`<line x1="100" y1="${yy}" x2="140" y2="${y+37}" style="stroke:var(--mute);opacity:.5"/>`})});
   s+=`<line x1="185" y1="104" x2="185" y2="126" style="stroke:var(--ip);stroke-width:3;stroke-dasharray:4 3"/><text class="lbl2" x="192" y="119">cross-link</text>`;
   ['Fuel metering','VSV / bleeds','Ignition / start','Reverser'].forEach((o,i)=>{const y=14+i*52;s+=`<rect x="262" y="${y}" width="92" height="34" rx="6" style="fill:var(--card);stroke:${act==='none'?'var(--bad)':'var(--ink)'}"/><text class="lbl2" x="308" y="${y+21}" text-anchor="middle">${o}</text><line x1="230" y1="${act==='B'?163:67}" x2="262" y2="${y+17}" style="stroke:${act==='none'?'transparent':'var(--good)'};stroke-width:2"/>`});
   f.innerHTML=s;
   k.innerHTML=`<div><small>N1 commanded</small><b>${Math.round(n1Cmd)}<i>%</i></b></div><div><small>N1 actual</small><b class="${n1==null?'dn':''}">${n1==null?'—':Math.round(n1)+'<i>%</i>'}</b></div><div><small>Control</small><b style="font-size:18px">${act==='none'?'lost':'channel '+act}</b></div>`;
   let m='';
   if(act==='none')m='<span class="no">Both channels failed.</span> Behaviour depends on the engine design (fail-safe fuel position or shutdown): this is why two independent channels are fitted.';
   else if(A!=='ok')m='Channel A failed: <b>channel B took over automatically</b>. Thrust unchanged. The crew continues normally.';
   else if(sens!=='ok')m='One sensor input on channel A failed: the EEC uses the same parameter from the other channel through the cross-link. <b>Engine operates normally.</b>';
   else if(pma!=='ok')m='Own alternator failed: the EEC switches to <b>aircraft electrical power</b> as back-up. Normal operation continues.';
   else if(egtLimHit)m='Thrust lever pushed beyond the limit: the EEC <b>limits the fuel</b> so N1/EGT stay within limits. It does not shut the engine down.';
   else m='Normal: channel A in control, channel B in standby. Both receive the thrust lever angle and all sensor data.';
   say.innerHTML=m}
  const c=root.querySelector('#fd-c');
  const sTla=U.slider(c,{label:'Thrust lever angle',min:0,max:100,val:tla,fmt:v=>Math.round(v)+'%',on:v=>{tla=v;upd()}});
  const sA=U.seg(c,{label:'Channel A',opts:[['ok','Healthy'],['fail','Failed']],val:A,on:v=>{A=v;upd()}});
  const sB=U.seg(c,{label:'Channel B',opts:[['ok','Healthy'],['fail','Failed']],val:B,on:v=>{B=v;upd()}});
  const sSn=U.seg(c,{label:'One sensor input',opts:[['ok','Healthy'],['fail','Failed']],val:sens,on:v=>{sens=v;upd()}});
  const sP=U.seg(c,{label:'Own alternator (PMA)',opts:[['ok','Healthy'],['fail','Failed']],val:pma,on:v=>{pma=v;upd()}});
  const sL=U.seg(c,{label:'N1 / EGT limit protection',opts:[['1','Active'],['0','Ignore']],val:'1',on:v=>{lim=v==='1';upd()}});
  lim=true;upd();
  const reset=()=>{sA.set('ok');sB.set('ok');sSn.set('ok');sP.set('ok');sL.set('1')};
  return{failA(){reset();U.later(()=>sA.set('fail'),900)},failSensor(){reset();U.later(()=>sSn.set('fail'),900)},pma(){reset();U.later(()=>sP.set('fail'),900)},limit(){reset();sTla.set(60);U.later(()=>sTla.to(100,1800),400)}};
 }
});
}
