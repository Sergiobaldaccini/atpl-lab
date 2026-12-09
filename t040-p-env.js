/* 040-02-01 Cabin environment: radiation, humidity, ozone.
   Cosmic radiation: galactic (from outside the solar system: steady, predictable) + solar particle events (flares:
   unsteady, unpredictable). Dose rate increases with ALTITUDE and LATITUDE (weaker magnetic shielding near the poles);
   order of importance: altitude, latitude, solar activity. Typical cruise dose rate a few uSv/h; aircrew ~1-6 mSv/yr,
   same order as natural background (~2-3 mSv/yr). Effects: cancer risk, harm to the unborn child. Alpha stopped by
   paper, beta by a few mm of aluminium/plastic, gamma/X need lead/concrete. Dose-rate model indicative.
   Humidity: cold outside air holds little water; heated in the cabin its RH falls to ~5-15 %. RH_cabin =
   RH_out x es(Tout)/es(Tcabin) + small additions from people. Drink water before thirst, avoid coffee/alcohol,
   eye drops, aqua-based creams. Ozone: concentrated in the stratosphere (higher at high latitudes, spring);
   toxic (irritation, cough); catalytic converters turn O3 into O2. */
{
const U=ATPL.U;
const es=t=>6.112*Math.exp(17.62*t/(243.12+t));
ATPL.add({id:'hp-env',subj:'040',sub:'040-02-01',n:8,
 title:'Cabin environment: radiation, humidity, ozone',
 short:'Radiation grows with altitude and latitude; cabin air is very dry; ozone converters',
 weight:'~10%',
 expl:'High up there is less air above you to shield you. <b>Cosmic radiation</b> comes mostly from deep space (<b>galactic</b>, steady and predictable) and sometimes in bursts from <b>solar flares</b> (unpredictable). It grows with <b>altitude</b> and <b>latitude</b>, because near the poles the Earth\u2019s magnetic field shields less. The air brought in at cruise is very cold and holds almost no water; heated to cabin temperature it becomes <b>very dry</b> (5\u201315 % humidity), so you dehydrate. <b>Ozone</b> from the stratosphere is toxic and is removed by <b>converters</b>.',
 traps:[
  {q:'Cosmic radiation increases with altitude and with latitude. Order of importance: altitude, latitude, solar activity (normal, then random flares).',
   a:'Galactic radiation is steady and predictable; solar flares are unsteady and unpredictable.',
   show:s=>s.rad(39000,70,'n')},
  {q:'Risks of excessive radiation: cancer and genetic damage, including harm to an unborn child. Aircrew doses are of the same order as the natural background.',
   a:'Not burns, not permanent changes to vision or skin colour.',
   show:s=>s.rad(39000,70,'f')},
  {q:'Alpha radiation is stopped by a sheet of paper; beta passes paper but is stopped by a thin metal/plastic sheet; gamma and X-rays need lead or concrete.',
   a:'Paper stops alpha only.',
   show:s=>s.shield()},
  {q:'Cabin relative humidity is about 5\u201315 %. It is lowest with very cold air outside and warm air inside.',
   a:'Drink water regularly before you feel thirsty; avoid coffee/tea/alcohol as fluid; eye drops, water-based (aqua) skin creams.',
   show:s=>s.hum(-55,24)},
  {q:'Ozone is toxic and concentrated in the stratosphere; aircraft flying there use catalytic converters that turn ozone into oxygen.',
   a:'Converters do not add oxygen \u201cpressure\u201d and do not make ozone.',
   show:s=>s.oz()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ev-f" viewBox="0 0 360 210" role="img" aria-label="Cabin environment"></svg></div>
  <div class="kv" id="ev-k"></div><p class="say" id="ev-say"></p><div class="ctls" id="ev-c"></div>`;
  const f=root.querySelector('#ev-f'),k=root.querySelector('#ev-k'),say=root.querySelector('#ev-say'),c=root.querySelector('#ev-c');
  let msg='',t=0,shield=false,conv=true;
  function rate(){const h=sH.get(),la=sL.get();return 0.03*Math.pow(2,h/6500)*(1+1.6*Math.pow(Math.sin(Math.min(90,la)*Math.PI/180),4))*(sS.get()==='f'?2.5:1)}
  function draw(dt){t+=dt;const v=sV.get();let s='';let kv='';
   if(v==='rad'){const r=rate(),h=sH.get(),la=sL.get();
    s+=`<path d="M10 200 Q180 170 350 200 V210 H10z" style="fill:var(--pt);opacity:.5"/>`;
    s+=`<path d="M60 195 C60 40 300 40 300 195" style="fill:none;stroke:var(--ip);stroke-dasharray:4 4"/><path d="M110 195 C110 90 250 90 250 195" style="fill:none;stroke:var(--ip);stroke-dasharray:4 4"/><text x="180" y="72" text-anchor="middle" class="lbl2">magnetic field (weak at the poles)</text>`;
    const ax=20+la/90*150,ay=190-h/45000*150;s+=`<path d="M${ax-10} ${ay} h20 M${ax} ${ay-4} v8" style="stroke:var(--ink);stroke-width:3"/>`;
    const n=Math.min(30,Math.round(r*4));for(let i=0;i<n;i++){const x=(i*53+t*40)%340+10,y=((i*37+t*90)%(ay-10));s+=`<line x1="${x}" y1="${y}" x2="${x-4}" y2="${y+10}" style="stroke:${sS.get()==='f'&&i%2?'var(--hot)':'var(--bad)'};stroke-width:2"/>`}
    s+=`<text x="10" y="18" class="lbl">${sS.get()==='f'?'Solar flare: unpredictable burst':'Galactic radiation: steady'}</text>`;
    kv=`<div><small>Dose rate</small><b>${r.toFixed(1)}<i>\u00b5Sv/h</i></b></div><div><small>700 h a year</small><b>${(r*0.7).toFixed(1)}<i>mSv</i></b></div><div><small>Background</small><b>2\u20133<i>mSv/yr</i></b></div>`;
   }else if(v==='hum'){const to=sH2.get(),tc=sT.get();const rhOut=Math.min(100,100);const rh=Math.min(100,rhOut*es(to)/es(tc)+8);
    s+=`<rect x="20" y="40" width="120" height="120" rx="10" style="fill:var(--cold);opacity:.25"/><text x="80" y="30" text-anchor="middle" class="lbl">outside ${to} \u00b0C</text>`;
    s+=`<rect x="220" y="40" width="120" height="120" rx="10" style="fill:var(--hot);opacity:.2"/><text x="280" y="30" text-anchor="middle" class="lbl">cabin ${tc} \u00b0C</text>`;
    const wd=Math.max(1,Math.round(es(to)/es(tc)*40));for(let i=0;i<40;i++){const x=30+(i%8)*13,y=55+Math.floor(i/8)*20;s+=`<circle cx="${x}" cy="${y}" r="3" style="fill:${i<Math.round(es(to)/es(40)*40)?'var(--cold)':'none'};stroke:var(--line)"/>`}
    for(let i=0;i<40;i++){const x=230+(i%8)*13,y=55+Math.floor(i/8)*20;s+=`<circle cx="${x}" cy="${y}" r="3" style="fill:${i<Math.round(rh/100*40)?'var(--cold)':'none'};stroke:var(--line)"/>`}
    s+=`<path d="M145 100 h70" style="stroke:var(--ink);stroke-width:3"/><path d="M207 92 l10 8 l-10 8z" style="fill:var(--ink)"/><text x="180" y="90" text-anchor="middle" class="lbl2">heated</text>`;
    s+=`<text x="280" y="185" text-anchor="middle" style="font:700 18px 'Barlow Condensed';fill:${rh<20?'var(--bad)':'var(--good)'}">RH ${Math.round(rh)} %</text><text x="80" y="185" text-anchor="middle" class="lbl2">same water, saturated</text>`;
    kv=`<div><small>Outside</small><b>${to}<i>\u00b0C</i></b></div><div><small>Cabin</small><b>${tc}<i>\u00b0C</i></b></div><div><small>Cabin RH</small><b class="${rh<20?'dn':''}">${Math.round(rh)}<i>%</i></b></div>`;
   }else{
    s+=`<rect x="10" y="60" width="90" height="50" rx="8" style="fill:var(--cold);opacity:.3"/><text x="55" y="90" text-anchor="middle" class="lbl">outside O\u2083</text>`;
    s+=`<rect x="135" y="55" width="90" height="60" rx="8" style="fill:${conv?'var(--good)':'var(--line)'}"/><text x="180" y="82" text-anchor="middle" style="font:700 11px Barlow;fill:#fff">${conv?'converter':'no converter'}</text><text x="180" y="97" text-anchor="middle" style="font:600 10px Barlow;fill:#fff">${conv?'O\u2083 \u2192 O\u2082':''}</text>`;
    s+=`<rect x="260" y="60" width="90" height="50" rx="8" style="fill:var(--hot);opacity:.2"/><text x="305" y="90" text-anchor="middle" class="lbl">cabin</text>`;
    for(let i=0;i<8;i++){const p=(t*0.3+i/8)%1,x=20+p*320,o3=x<135||!conv;s+=`<text x="${x}" y="${140+(i%2)*14}" style="font:700 10px Barlow;fill:${o3?'var(--bad)':'var(--cold)'}">${o3?'O\u2083':'O\u2082'}</text>`}
    kv=`<div><small>Ozone</small><b>high up</b></div><div><small>Effect</small><b>irritant</b></div><div><small>Cabin O\u2083</small><b class="${conv?'up':'dn'}">${conv?'low':'high'}</b></div>`;
   }
   if(shield&&v==='rad'){s+=`<rect x="20" y="20" width="320" height="170" rx="10" style="fill:var(--card);stroke:var(--ink)"/>`;
    [['alpha',1,'paper'],['beta',2,'thin metal'],['gamma / X',3,'lead']].forEach(([n,st,m],i)=>{const y=60+i*45;s+=`<text x="30" y="${y+4}" class="lbl">${n}</text>`;
     [['paper',120],['metal',190],['lead',260]].forEach(([w,x],j)=>{s+=`<rect x="${x}" y="${y-14}" width="${j===2?14:j===1?8:3}" height="28" style="fill:${j===2?'#666':j===1?'#9aa5b2':'#ddd'}"/>`});
     const stop=[123,198,274][st-1];const p=(t*0.6)%1;s+=`<line x1="90" y1="${y}" x2="${Math.min(stop,90+p*220)}" y2="${y}" style="stroke:var(--bad);stroke-width:3"/><text x="300" y="${y+4}" class="lbl2">${m}</text>`})}
   f.innerHTML=s;k.innerHTML=kv;
   say.innerHTML=msg||(v==='rad'?'Raise altitude and latitude, or trigger a solar flare.':v==='hum'?'Colder outside air carries less water: heated in the cabin it is very dry.':'Tap the converter button.')}
  const sV=U.seg(c,{label:'View',opts:[['rad','Radiation'],['hum','Humidity'],['oz','Ozone']],val:'rad',on:()=>{msg='';shield=false}});
  const sH=U.slider(c,{label:'Altitude (radiation)',min:0,max:45000,step:1000,val:35000,fmt:v=>U.fmtN(v)+' ft'});
  const sL=U.slider(c,{label:'Latitude (radiation)',min:0,max:90,val:30,fmt:v=>v+'\u00b0'});
  const sS=U.seg(c,{label:'Sun',opts:[['n','Normal'],['f','Solar flare']],val:'n'});
  const sH2=U.slider(c,{label:'Outside air temp (humidity)',min:-60,max:30,val:-50,fmt:v=>v+' \u00b0C'});
  const sT=U.slider(c,{label:'Cabin temp (humidity)',min:15,max:30,val:24,fmt:v=>v+' \u00b0C'});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Ozone converter on/off</button>';c.appendChild(bt);
  bt.querySelector('button').addEventListener('click',()=>{sV.set('oz');conv=!conv});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++;shield=false};
  const to=(sl,v,ms,done)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(Math.round(x))},()=>{if(g===gen&&done)done()})};
  return{
   rad(h,la,sun){clr();sV.set('rad');sS.set('n');sH.set(10000);sL.set(0);msg='Climbing and flying toward the pole\u2026';to(sH,h,1500,()=>to(sL,la,1500,()=>{msg='Higher and closer to the pole: much more radiation.';if(sun==='f')L(()=>{sS.set('f');msg='A solar flare: an unpredictable burst on top of the steady galactic dose.'},800)}))},
   shield(){clr();sV.set('rad');shield=true;msg='Alpha: stopped by paper. Beta: by thin metal. Gamma/X: needs lead.'},
   hum(o,cb){clr();sV.set('hum');sH2.set(10);sT.set(cb);msg='Mild outside air\u2026';to(sH2,o,2000,()=>{msg='Very cold outside, warm inside: relative humidity in the cabin falls below 10 %. Drink water before you are thirsty.'})},
   oz(){clr();sV.set('oz');conv=false;msg='Without a converter, stratospheric ozone reaches the cabin.';L(()=>{conv=true;msg='Catalytic converter: ozone turned into oxygen.'},2500)}
  };
 }
});
}
