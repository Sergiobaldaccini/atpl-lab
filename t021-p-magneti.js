/* 021-10 · Magneto ignition, mag check, impulse coupling; piston FADEC. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'p-magneti',subj:'021',sub:'021-10',n:5,
 title:'Magneto ignition and piston FADEC',
 short:'Primary and secondary circuits, contact breaker, capacitor, distributor, switch OFF = primary grounded, broken P-lead, mag check, impulse coupling, dual ignition, FADEC',
 weight:'~9%',
 expl:'A magneto is a small self-contained generator: a <b>rotating permanent magnet</b> induces current in the <b>primary coil</b>. When the <b>contact breaker</b> opens, the primary current is suddenly interrupted, the magnetic field collapses and a <b>very high voltage</b> is induced in the <b>secondary coil</b>; the <b>distributor</b> sends it to the right spark plug. It needs <b>no aircraft electrical power</b> once the engine turns. Two magnetos, each firing its own plug in every cylinder, give <b>dual ignition</b>: more reliable and better combustion.',
 traps:[
  {q:'High voltage is produced when the contact breaker points OPEN, interrupting the primary current.',
   a:'The collapsing field induces a low-current, high-voltage pulse in the secondary. <span class="no">Trap:</span> “when the points close” or “a capacitor fed by the battery”.',
   show:s=>s.slow()},
  {q:'The capacitor (condenser) across the points prevents arcing.',
   a:'It also helps the primary field collapse faster, giving a stronger spark. A faulty capacitor: burnt points, weak spark.',
   show:s=>s.cap()},
  {q:'Switching a magneto OFF = grounding its PRIMARY circuit (through the P-lead).',
   a:'<span class="no">Trap:</span> “opening the primary”, “grounding the secondary”. The magneto check before take-off verifies that the primary of each magneto can be grounded (and that the engine runs on each one).',
   show:s=>s.check()},
  {q:'Broken (disconnected) P-lead: the engine cannot be shut down with the ignition switch. Stop it with the mixture (idle cut-off) / fuel.',
   a:'That magneto is “live”: turning the propeller by hand is dangerous. <span class="no">Trap:</span> “the engine will stop” or “power greatly reduced”.',
   show:s=>s.plead()},
  {q:'One magneto fails in cruise: small RPM drop (about 100 RPM) and the engine keeps running on the other.',
   a:'Combustion is a bit slower with one plug per cylinder.',
   show:s=>s.fail()},
  {q:'Impulse coupling: at start it retards the spark and gives a hotter (stronger) spark; it disengages by centrifugal force at higher RPM.',
   a:'At cranking speed the magneto turns too slowly for a good spark, so a spring winds up and snaps the magnet round quickly.',
   show:s=>s.start()},
  {q:'Piston FADEC controls mixture and ignition timing (timing varying with RPM); redundancy from two channels and two power supplies.',
   a:'Variable ignition timing with RPM is the new feature compared with magnetos (fixed timing). The pilot typically has a single power lever (plus a prop lever where fitted) and no mixture lever.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="mg-f" viewBox="0 0 360 200" role="img" aria-label="Magneto circuit"></svg></div>
  <div class="kv" id="mg-k"></div><p class="say" id="mg-say"></p><div class="ctls" id="mg-c"></div>`;
  const f=root.querySelector('#mg-f'),k=root.querySelector('#mg-k'),say=root.querySelector('#mg-say');
  let sw='both',plead='ok',cap='ok',lfail=false,running=true,ang=0,spd=1,starting=false,rpm=2400,spark=0;
  const live=m=>{if(m==='L'&&lfail)return false;const on=sw==='both'||sw===m;return on||(m==='L'&&plead==='broken')};
  function draw(){let s='';const a=ang*Math.PI/180;const open=(ang%180)>150;
   s+=`<circle cx="60" cy="100" r="34" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><g transform="rotate(${ang} 60 100)"><rect x="40" y="92" width="40" height="16" rx="3" style="fill:var(--bad)"/><rect x="60" y="92" width="20" height="16" style="fill:var(--cold)"/></g><text class="lbl2" x="60" y="150" text-anchor="middle">rotating magnet</text>`;
   s+=`<rect x="110" y="60" width="40" height="80" rx="6" style="fill:var(--bg);stroke:var(--ink)"/><text class="lbl2" x="130" y="54" text-anchor="middle">coils</text><text class="lbl2" x="130" y="96" text-anchor="middle">P</text><text class="lbl2" x="130" y="118" text-anchor="middle">S</text>`;
   s+=`<path d="M150 80 H190" style="stroke:var(--ink);stroke-width:2"/><line x1="190" y1="80" x2="${open?204:212}" y2="${open?68:80}" style="stroke:var(--ink);stroke-width:3"/><text class="lbl2" x="200" y="64" text-anchor="middle">points ${open?'OPEN':'closed'}</text>`;
   s+=`<path d="M190 92 h22 M196 88 v8 M206 88 v8" style="stroke:${cap==='ok'?'var(--ink)':'var(--bad)'};stroke-width:2"/><text class="lbl2" x="200" y="110" text-anchor="middle">capacitor</text>`;
   if(open&&cap!=='ok')s+=`<circle cx="204" cy="74" r="5" fill="#ffd27a"/>`;
   s+=`<path d="M150 120 H240" style="stroke:var(--hot);stroke-width:${spark>0?4:2}"/><circle cx="260" cy="120" r="18" style="fill:var(--bg);stroke:var(--ink)"/><text class="lbl2" x="260" y="150" text-anchor="middle">distributor</text>`;
   for(let i=0;i<4;i++){const y=30+i*42;s+=`<line x1="278" y1="120" x2="320" y2="${y}" style="stroke:var(--mute)"/><rect x="320" y="${y-6}" width="22" height="12" rx="3" style="fill:var(--card);stroke:var(--ink)"/>${spark>0&&Math.floor(ang/90)%4===i?`<circle cx="346" cy="${y}" r="5" fill="#ffd27a"/>`:''}`}
   s+=`<path d="M170 80 V30 H90" style="fill:none;stroke:${plead==='broken'?'var(--bad)':'var(--mute)'};stroke-width:2;stroke-dasharray:${plead==='broken'?'6 6':'none'}"/><rect x="40" y="18" width="50" height="24" rx="5" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="65" y="34" text-anchor="middle">switch</text><text class="lbl2" x="96" y="24">P-lead (to ground when OFF)</text>`;
   f.innerHTML=s}
  function upd(){const nL=live('L'),nR=live('R'),n=(nL?1:0)+(nR?1:0);
   if(!running)rpm=0;else if(starting)rpm=200;else rpm=n===0?0:n===2?2400:2300;
   if(n===0&&running&&!starting){running=false}
   k.innerHTML=`<div><small>Left magneto</small><b class="${nL?'up':'dn'}" style="font-size:18px">${nL?'firing':'grounded / off'}</b></div><div><small>Right magneto</small><b class="${nR?'up':'dn'}" style="font-size:18px">${nR?'firing':'grounded / off'}</b></div><div><small>RPM</small><b>${Math.round(rpm)}</b></div>`;
   let m='';
   if(starting)m='<b>Cranking:</b> the impulse coupling holds the magnet, then snaps it round: <b>retarded, stronger spark</b> at low speed. Above cranking speed centrifugal force disengages it.';
   else if(plead==='broken'&&sw==='off'&&running)m='<span class="no">Switch OFF but the engine keeps running:</span> the left P-lead is broken, so the left magneto cannot be grounded. Stop the engine with the <b>mixture (idle cut-off)</b>. Treat the propeller as live.';
   else if(!running)m='Engine stopped: both magnetos grounded (primary circuits to earth).';
   else if(lfail)m='Left magneto failed: engine runs on the right one, <b>about 100 RPM less</b>.';
   else if(sw==='L'||sw==='R')m=`Magneto check on <b>${sw}</b>: the other magneto's primary is grounded. Small RPM drop, smooth running = OK.`;
   else if(cap!=='ok')m='<span class="no">Faulty capacitor:</span> arcing at the points (burning them) and a weaker spark.';
   else m='Both magnetos firing (dual ignition). When the points open, the primary current stops, the field collapses and the secondary gives a high-voltage spark.';
   say.innerHTML=m}
  const c=root.querySelector('#mg-c');
  const sSw=U.seg(c,{label:'Ignition switch',opts:[['off','OFF'],['R','R'],['L','L'],['both','BOTH']],val:sw,on:v=>{sw=v;if(v!=='off'&&!running&&!starting)running=true;upd()}});
  const sPl=U.seg(c,{label:'Left P-lead',opts:[['ok','Connected'],['broken','Broken']],val:plead,on:v=>{plead=v;upd()}});
  const sCap=U.seg(c,{label:'Capacitor',opts:[['ok','OK'],['bad','Faulty']],val:cap,on:v=>{cap=v;upd()}});
  const sF=U.seg(c,{label:'Left magneto',opts:[['ok','OK'],['fail','Failed']],val:'ok',on:v=>{lfail=v==='fail';upd()}});
  const sS=U.seg(c,{label:'Animation',opts:[['1','Normal'],['0.15','Slow']],val:'1',on:v=>{spd=+v}});
  upd();
  U.loop(dt=>{const r=starting?200:running?2400:0;const prev=ang;ang=(ang+dt*r/60*360*.08*spd/(spd<1?.6:1))%360;spark=running&&(live('L')||live('R'))&&((prev%180)<150&&(ang%180)>=150)?1:Math.max(0,spark-dt*6);draw()});
  const reset=()=>{sPl.set('ok');sCap.set('ok');sF.set('ok');running=true;starting=false;sSw.set('both')};
  return{
   slow(){reset();sS.set('0.15')},
   cap(){reset();sS.set('0.15');sCap.set('bad')},
   check(){reset();sS.set('1');U.later(()=>sSw.set('L'),900);U.later(()=>sSw.set('both'),2600);U.later(()=>sSw.set('R'),3400);U.later(()=>sSw.set('both'),5000)},
   plead(){reset();sPl.set('broken');U.later(()=>sSw.set('off'),1200)},
   fail(){reset();U.later(()=>sF.set('fail'),900)},
   start(){reset();sS.set('1');running=false;starting=true;upd();U.later(()=>{starting=false;running=true;upd()},3500)}
  };
 }
});
}
