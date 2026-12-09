/* 022-12-10 Responding to a TCAS II Resolution Advisory. RA guidance on the vertical speed scale of the PFD / IVSI
   (red = forbidden vertical speeds, green = fly-to band) or pitch cues. Corrective RA (e.g. CLIMB, DESCEND, ADJUST
   VERTICAL SPEED) requires a change of vertical speed: start within about 5 s, about 0.25 g, to the green band
   (typically 1500 fpm). Preventive RA (MONITOR VERTICAL SPEED) requires no change if the needle is out of the red.
   Reversal: "CLIMB, CLIMB NOW" after a descend RA (or DESCEND NOW); "INCREASE CLIMB" if more rate needed (2500 fpm).
   RAs are vertical only. Follow the RA even against an ATC instruction; report "TCAS RA" to ATC; after "CLEAR OF
   CONFLICT" return promptly to the last clearance and report. Never manoeuvre opposite to an RA. Stall warning,
   windshear and GPWS warnings take precedence; TCAS does not compute the stall speed. Disconnect AP and FD and fly
   manually (unless the type has an AP/FD TCAS mode). */
{
const U=ATPL.U;
const RA={
 none:{t:'',red:[],green:null,k:'none'},
 climb:{t:'CLIMB, CLIMB',red:[[-6000,1500]],green:[1500,2000],k:'corrective'},
 desc:{t:'DESCEND, DESCEND',red:[[-1500,6000]],green:[-2000,-1500],k:'corrective'},
 adj:{t:'ADJUST VERTICAL SPEED, ADJUST',red:[[0,6000]],green:[-500,0],k:'corrective'},
 mon:{t:'MONITOR VERTICAL SPEED',red:[[1000,6000]],green:null,k:'preventive'},
 rev:{t:'CLIMB, CLIMB NOW',red:[[-6000,1500]],green:[1500,2000],k:'reversal'},
 inc:{t:'INCREASE CLIMB',red:[[-6000,2500]],green:[2500,3000],k:'corrective'},
 coc:{t:'CLEAR OF CONFLICT',red:[],green:null,k:'end'}
};
ATPL.add({id:'al-tcasra',subj:'022',sub:'022-12-10',n:3,
 title:'Flying a TCAS RA',
 short:'Red/green bands on the VSI; corrective vs preventive; follow the RA not ATC; vertical only; reversal; clear of conflict',
 weight:'~30%',
 expl:'A <b>Resolution Advisory (RA)</b> tells you how to move <b>vertically</b> and shows it on the <b>vertical speed scale</b>: <b>red</b> = vertical speeds you must avoid, <b>green</b> = where to put the needle. A <b>corrective</b> RA asks you to change your vertical speed now (within about 5 s, smoothly, about 0.25 g). A <b>preventive</b> RA only asks you to keep the needle out of the red. You follow the RA even if ATC has just said the opposite, then tell ATC. When TCAS says <b>\u201cCLEAR OF CONFLICT\u201d</b>, go back to your clearance.',
 traps:[
  {q:'Corrective RA: the vertical speed must be changed promptly into the green band. Preventive RA (\u201cMONITOR VERTICAL SPEED\u201d): if the needle is already out of the red, change nothing.',
   a:'Never manoeuvre in the opposite sense to the RA. If you are slow to react, a coordinated RA may fail because the other aircraft is manoeuvring in a direction that assumes you are complying.',
   show:s=>s.corr()},
  {q:'TCAS II gives commands in the VERTICAL plane only: no heading, no speed, no thrust orders. The guidance is on the vertical speed scale (or pitch cues) of the PFD, not on the speed or heading scale.',
   a:'Never turn because of what you see on the traffic display: bearing accuracy is poor.',
   show:s=>s.vert()},
  {q:'RA says DESCEND, ATC says CLIMB: follow the RA, then report \u201cTCAS RA\u201d to ATC as soon as possible. After \u201cCLEAR OF CONFLICT\u201d return promptly to the last ATC clearance and report it.',
   a:'ATC is not responsible for separation while you follow an RA. Do not stay at the RA altitude or go direct to the next waypoint on your own.',
   show:s=>s.atc()},
  {q:'\u201cCLIMB, CLIMB NOW\u201d (or DESCEND NOW) = REVERSAL: the earlier sense is no longer good (e.g. the intruder is not following its own RA). \u201cINCREASE CLIMB\u201d = more rate needed (about 2500 fpm).',
   a:'Reversals and increases come after a first RA. \u201cADJUST VERTICAL SPEED, ADJUST\u201d asks to reduce vertical speed (in TCAS 7.1 towards level off).',
   show:s=>s.rev()},
  {q:'Stall warning, windshear and GPWS warnings have priority over TCAS. TCAS does not compute the stall speed; it only inhibits climb RAs when the aircraft cannot climb (performance limit, configuration).',
   a:'Disconnect the autopilot and flight directors and fly the RA manually, unless the aircraft has an AP/FD TCAS mode. Against several threats TCAS gives TAs for each and one combined RA at a time.',
   show:s=>s.prio()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tr-f" viewBox="0 0 360 260" role="img" aria-label="Vertical speed indicator with RA bands"></svg></div>
  <div class="kv" id="tr-k"></div><p class="say" id="tr-say"></p><div class="ctls" id="tr-c"></div>`;
  const f=root.querySelector('#tr-f'),k=root.querySelector('#tr-k'),say=root.querySelector('#tr-say');
  let ra='none',v=0,msg='',ph=0,atc='';
  const vy=x=>{const s=Math.sign(x),a=Math.min(6000,Math.abs(x));const r=a<=1000?a/1000*0.45:a<=2000?0.45+(a-1000)/1000*0.25:0.7+(a-2000)/4000*0.3;return 130-s*r*110};
  function inRed(){return RA[ra].red.some(([a,b])=>v>a&&v<b)}
  function inGreen(){const g=RA[ra].green;return g&&v>=g[0]-50&&v<=g[1]+50}
  function draw(dt){ph+=dt;const r=RA[ra];let s=`<rect x="0" y="0" width="360" height="260" rx="10" style="fill:#05080c"/>`;
   const X=150;s+=`<rect x="${X}" y="16" width="34" height="228" rx="4" style="fill:#1b232c"/>`;
   r.red.forEach(([a,b])=>{const y1=vy(Math.min(b,6000)),y2=vy(Math.max(a,-6000));s+=`<rect x="${X+20}" y="${y1}" width="14" height="${y2-y1}" style="fill:#ff3b30"/>`});
   if(r.green){const y1=vy(r.green[1]),y2=vy(r.green[0]);s+=`<rect x="${X+20}" y="${y1}" width="14" height="${y2-y1}" style="fill:#2fd35b"/>`}
   [-6,-2,-1,0,1,2,6].forEach(t=>{const y=vy(t*1000);s+=`<line x1="${X}" y1="${y}" x2="${X+8}" y2="${y}" style="stroke:#cfd6de"/><text x="${X-4}" y="${y+4}" text-anchor="end" style="font:500 11px Barlow;fill:#cfd6de">${Math.abs(t)}</text>`});
   const ny=vy(v);s+=`<line x1="${X+4}" y1="130" x2="${X+34}" y2="${ny}" style="stroke:#fff;stroke-width:3;stroke-linecap:round"/>`;
   s+=`<text x="${X+17}" y="12" text-anchor="middle" style="font:500 10px Barlow;fill:#7f8b97">V/S \u00d71000 fpm</text>`;
   // aural
   if(r.t&&Math.sin(ph*5)>-0.4)r.t.split(', ').forEach((ln,q)=>{s+=`<text x="196" y="${32+q*17}" style="font:700 14px 'Barlow Condensed';fill:${ra==='coc'?'#2fd35b':'#ff3b30'}">${q?'':'\u266a '}${ln}${q<r.t.split(', ').length-1?',':''}</text>`});
   if(atc)s+=`<rect x="196" y="62" width="158" height="38" rx="6" style="fill:#1b232c"/><text x="204" y="78" style="font:600 11px Barlow;fill:#7fe7ff">ATC:</text><text x="204" y="93" style="font:600 12px Barlow;fill:#fff">${atc}</text>`;
   const st=!r.t||ra==='coc'?'':inRed()?'IN THE RED':r.green?(inGreen()?'in the green \u2713':'out of the green'):'out of the red \u2713';
   if(st)s+=`<text x="200" y="${atc?120:76}" style="font:700 14px 'Barlow Condensed';fill:${/\u2713/.test(st)?'#2fd35b':'#ff9f0a'}">${st}</text>`;
   // side picture
   s+=`<text x="10" y="30" style="font:600 11px Barlow;fill:#cfd6de">${r.k==='none'?'no RA':r.k}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Your V/S</small><b>${v>0?'+':''}${Math.round(v)}<i>fpm</i></b></div><div><small>RA type</small><b style="font-size:16px">${r.k}</b></div><div><small>Plane of RA</small><b style="font-size:16px">vertical</b></div>`;
   say.innerHTML=msg||'Pick an RA and fly the needle with the vertical speed slider.'}
  const c=root.querySelector('#tr-c');
  const sR=U.seg(c,{label:'TCAS RA',opts:[['none','None'],['climb','CLIMB'],['desc','DESCEND'],['mon','MONITOR V/S'],['adj','ADJUST V/S'],['rev','CLIMB NOW'],['inc','INCREASE'],['coc','CLEAR']],val:'none',on:x=>{ra=x;msg=''}});
  const sV=U.slider(c,{label:'Your vertical speed',min:-3000,max:3000,step:100,val:0,fmt:x=>(x>0?'+':'')+x+' fpm',on:x=>{v=x},start:()=>{msg=''}});
  U.loop(draw);
  let tm=[],gen=0;const to=(sl,v,ms,done)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)},()=>{if(g===gen&&done)done()})};const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{gen++;tm.forEach(clearTimeout);tm=[];msg='';atc=''};
  const base=(r,vv)=>{clr();sR.set(r);sV.set(vv)};
  return{
   corr(){base('climb',-500);L(()=>{msg='Corrective <b>CLIMB</b>: needle in the red \u2192 change V/S promptly (within ~5 s, ~0.25 g) to the green, about +1500 fpm.'},300);L(()=>to(sV,1600,2000),1500);L(()=>{sR.set('mon');sV.set(0);msg='Preventive <b>MONITOR VERTICAL SPEED</b>: needle already out of the red \u2192 do NOT change anything.'},5200)},
   vert(){base('desc',0);L(()=>{msg='All RA guidance is on the <b>vertical speed</b> scale: no heading or speed commands. Follow the green, never turn on the traffic picture.'},300);L(()=>to(sV,-1600,2000),1200)},
   atc(){base('desc',0);atc='Climb FL120 immediately';L(()=>{msg='ATC says climb, RA says DESCEND: <b>follow the RA</b> and report \u201cTCAS RA\u201d.'},300);L(()=>to(sV,-1600,1800),1200);L(()=>{sR.set('coc');atc='';msg='<b>CLEAR OF CONFLICT</b>: return promptly to the last ATC clearance and report it.'},4600)},
   rev(){base('desc',-1500);L(()=>{sR.set('rev');msg='<b>CLIMB, CLIMB NOW</b>: a reversal \u2014 the descend sense no longer works. Reverse to +1500 fpm.'},1200);L(()=>to(sV,1500,2200),2000);L(()=>{sR.set('inc');msg='<b>INCREASE CLIMB</b>: more rate needed, about 2500 fpm.'},4800);L(()=>to(sV,2600,1500),5600)},
   prio(){base('climb',0);L(()=>{msg='Climb RA, but the stall warning sounds: <b>stall, windshear and GPWS have priority</b>. TCAS does not know your stall speed. Fly manually, AP and FD off (unless an AP/FD TCAS mode exists).'},300)}
  };
 }
});
}
