/* 022-13-04 ECAM (Electronic Centralised Aircraft Monitor) and EICAS (Engine Indication and Crew Alerting System).
   Upper display: engine parameters + alert messages (E/WD); lower display: system pages (SD) e.g. ENG, BLEED, HYD,
   ELEC, FUEL, WHEEL, DOOR; EICAS status page selected manually on the lower screen. Engine indications: actual N1,
   commanded N1, max N1 limit; EGT actual + max continuous + max take-off limit (no "commanded EGT").
   Display failure: upper fails -> its content moves to the lower; lower lost -> compact pages / manual.
   Electronic checklists: confirm the failure, follow methodically, cross-check (PF "confirm") irreversible actions
   (thrust lever, engine master, fire push button), keep judgement: a leak + crossfeed can pump fuel overboard; a
   damaged engine should not be relit even if the checklist offers it. */
{
const U=ATPL.U;
ATPL.add({id:'ds-ecam',subj:'022',sub:'022-13-04',n:1,
 title:'ECAM / EICAS and electronic checklists',
 short:'Upper engine/warning display, lower system pages; N1/EGT markers; reconfiguration; confirm irreversible actions; think before crossfeed',
 weight:'~10%',
 expl:'<b>ECAM</b> (Electronic Centralised Aircraft Monitor, Airbus) and <b>EICAS</b> (Engine Indication and Crew Alerting System, Boeing) use two screens in the middle of the panel. The <b>upper</b> one shows the <b>engine parameters</b> and the <b>alert messages</b>; the <b>lower</b> one shows <b>system pages</b> (hydraulics, electrics, fuel, wheels\u2026) and, after a failure, the affected system. The computer also displays the <b>electronic checklist</b>. It is a help, not a brain: it cannot see damage or leaks, so the crew still has to think.',
 traps:[
  {q:'N1 can be shown as: actual N1, commanded N1 and the maximum N1 limit. EGT: actual EGT plus the maximum continuous and maximum take-off limits \u2014 there is no \u201ccommanded EGT\u201d.',
   a:'The fuel page can show quantity in each tank, total quantity and temperature.',
   show:s=>s.eng()},
  {q:'System pages are on the LOWER display (e.g. ENG, BLEED, HYD, ELEC, FUEL, WHEEL, DOOR). The EICAS STATUS page is selected manually and appears on the lower screen.',
   a:'If the upper display fails, the engine/warning display moves automatically to the lower screen.',
   show:s=>s.fail()},
  {q:'Irreversible actions (thrust lever to idle, engine master off, fire push button, IDG disconnect) are CONFIRMED by both pilots before acting, to avoid acting on the wrong engine or misreading the failure.',
   a:'Good order: confirm the failure, follow the checklist slowly and methodically, assess the implications, get confirmation before guarded switches.',
   show:s=>s.confirm()},
  {q:'Fuel imbalance checklist says FUEL X-FEED ON: first consider a FUEL LEAK. With a leak, opening the crossfeed can pump the good side\u2019s fuel overboard.',
   a:'Same idea: an engine shut down after visible damage (e.g. cowling lost) should not be relit just because the checklist ends with a relight \u2014 the computer cannot assess damage.',
   show:s=>s.leak()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ec-f" viewBox="0 0 360 280" role="img" aria-label="ECAM displays"></svg></div>
  <div class="kv" id="ec-k"></div><p class="say" id="ec-say"></p><div class="ctls" id="ec-c"></div>`;
  const f=root.querySelector('#ec-f'),k=root.querySelector('#ec-k'),say=root.querySelector('#ec-say');
  let thr=80,upper=true,page='ENG',ck='none',L1=3500,R1=3500,leak=false,xf=false,msg='',ph=0,t=0;
  function dial(x,y,v,mx,lim,cmd,lab,u){let s=`<path d="M${x-26} ${y}A26 26 0 1 1 ${x+18} ${y+18}" style="fill:none;stroke:#cfd6de;stroke-width:2"/>`;
   const a=v=>Math.PI*(1+1.25*Math.min(1,v/mx)),P=(v,r)=>[x+Math.cos(a(v))*r,y+Math.sin(a(v))*r];
   const[lx,ly]=P(lim,30);s+=`<circle cx="${lx}" cy="${ly}" r="3" style="fill:#ff3b30"/>`;
   if(cmd!=null){const[cx2,cy2]=P(cmd,30);s+=`<circle cx="${cx2}" cy="${cy2}" r="3" style="fill:#5fd4ff"/>`}
   const[nx,ny]=P(v,24);s+=`<line x1="${x}" y1="${y}" x2="${nx}" y2="${ny}" style="stroke:#fff;stroke-width:2.5"/><text x="${x}" y="${y+40}" text-anchor="middle" style="font:700 12px Barlow;fill:#2fd35b">${Math.round(v)}${u}</text><text x="${x}" y="${y-32}" text-anchor="middle" style="font:600 9px Barlow;fill:#7f8b97">${lab}</text>`;return s}
  function draw(dt){ph+=dt;t+=dt;
   if(leak){L1=Math.max(0,L1-dt*20);R1=Math.max(0,R1-dt*(xf?20:0))}
   const n1=20+thr*0.8,eg=400+thr*4.2;let s=`<rect x="0" y="0" width="360" height="280" rx="10" style="fill:#05080c"/>`;
   const box=(y,h,on)=>`<rect x="40" y="${y}" width="280" height="${h}" rx="5" style="fill:${on?'#0b1118':'#151515'};stroke:#2a3440"/>`;
   s+=box(6,132,upper)+box(144,130,true);
   const drawEW=y=>{let q=dial(90,y+50,n1,110,104,n1+4,'N1 %','')+dial(180,y+50,n1-0.6,110,104,n1+4,'N1 %','')+dial(265,y+50,eg,1000,950,null,'EGT \u00b0C','');
    q+=`<text x="50" y="${y+108}" style="font:600 10px Barlow;fill:#5fd4ff">\u25cf commanded N1</text><text x="160" y="${y+108}" style="font:600 10px Barlow;fill:#ff3b30">\u25cf max limit</text>`;
    if(leak)q+=`<text x="50" y="${y+124}" style="font:700 11px Barlow;fill:#ffb000">FUEL IMBALANCE \u00b7 X FEED ON?</text>`;
    if(ck==='fire')q+=`<text x="50" y="${y+124}" style="font:700 11px Barlow;fill:#ff3b30">ENG 2 FIRE \u00b7 THR LEVER 2 IDLE</text>`;return q};
   if(upper)s+=drawEW(8);else s+=`<text x="180" y="72" text-anchor="middle" style="font:700 12px Barlow;fill:#7f8b97">upper display failed</text>`;
   if(!upper)s+=drawEW(146);
   else if(page==='FUEL'){s+=`<text x="50" y="164" style="font:700 11px Barlow;fill:#fff">FUEL</text>`;
    s+=`<rect x="60" y="190" width="80" height="40" style="fill:none;stroke:#fff"/><text x="100" y="215" text-anchor="middle" style="font:700 13px Barlow;fill:#2fd35b">${Math.round(L1)}</text><rect x="220" y="190" width="80" height="40" style="fill:none;stroke:#fff"/><text x="260" y="215" text-anchor="middle" style="font:700 13px Barlow;fill:#2fd35b">${Math.round(R1)}</text>`;
    s+=`<line x1="140" y1="210" x2="220" y2="210" style="stroke:${xf?'#2fd35b':'#7f8b97'};stroke-width:3"/><text x="180" y="204" text-anchor="middle" style="font:600 10px Barlow;fill:#fff">X FEED ${xf?'OPEN':'SHUT'}</text>`;
    if(leak&&Math.sin(ph*5)>0)s+=`<circle cx="66" cy="236" r="4" style="fill:#ffb000"/><text x="74" y="252" style="font:600 10px Barlow;fill:#ffb000">leak, left wing</text>`}
   else{s+=`<text x="50" y="164" style="font:700 11px Barlow;fill:#fff">${page}</text><text x="180" y="215" text-anchor="middle" style="font:600 11px Barlow;fill:#7f8b97">system page: ${page}</text>`}
   if(ck==='fire'&&upper){s+=`<rect x="200" y="236" width="112" height="30" rx="5" style="fill:#1b232c"/><text x="256" y="250" text-anchor="middle" style="font:700 10px Barlow;fill:#ffd000">PM: \u201cTHR LEVER 2 IDLE\u201d</text><text x="256" y="262" text-anchor="middle" style="font:700 10px Barlow;fill:#2fd35b">PF: \u201cCONFIRM\u201d</text>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>N1</small><b>${n1.toFixed(1)}<i>%</i></b></div><div><small>EGT</small><b>${Math.round(eg)}<i>\u00b0C</i></b></div><div><small>Fuel L / R</small><b style="font-size:17px">${Math.round(L1)}/${Math.round(R1)}</b></div>`;
   say.innerHTML=msg||'Move the thrust, pick a system page, fail the upper display.'}
  const c=root.querySelector('#ec-c');
  const sT=U.slider(c,{label:'Thrust lever',min:0,max:100,step:1,val:80,fmt:v=>v+' %',on:v=>{thr=v}});
  const sP=U.seg(c,{label:'Lower display page',opts:[['ENG','ENG'],['HYD','HYD'],['FUEL','FUEL'],['WHEEL','WHEEL']],val:'ENG',on:v=>{page=v}});
  const sU=U.seg(c,{label:'Upper display',opts:[['ok','Working'],['fail','Failed']],val:'ok',on:v=>{upper=v==='ok'}});
  const sX=U.seg(c,{label:'Fuel crossfeed',opts:[['shut','Shut'],['open','Open']],val:'shut',on:v=>{xf=v==='open'}});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{gen++;tm.forEach(clearTimeout);tm=[];msg='';ck='none';leak=false;L1=3500;R1=3500};
  const base=()=>{clr();sU.set('ok');sX.set('shut');sP.set('ENG');sT.set(80)};
  return{
   eng(){base();L(()=>sT.set(95),300);L(()=>{msg='N1: white needle = actual, cyan = commanded, red = max limit. EGT: actual and red limit \u2014 no commanded EGT.'},500)},
   fail(){base();sP.set('HYD');L(()=>{sU.set('fail');msg='Upper display failed: engine parameters and alerts move <b>automatically</b> to the lower screen; system pages then on request.'},800)},
   confirm(){base();ck='fire';msg='Irreversible item: PM reads it, PF <b>confirms</b> the correct engine before the action.'},
   leak(){base();sP.set('FUEL');leak=true;L1=2600;R1=3500;msg='Imbalance with a LEAK in the left wing. If you open the crossfeed\u2026';L(()=>{sX.set('open');msg='\u2026the right wing\u2019s fuel now also flows to the leak: <b>check for a leak before X FEED</b>.'},2500)}
  };
 }
});
}
