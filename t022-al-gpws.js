/* 022-12-09 GPWS basic modes 1-7 (radio-altimeter based, about 50-2500 ft). Envelopes are indicative shapes
   (Honeywell Mk V/VII style): Mode 1 excessive descent rate (barometric vertical speed from the ADC) SINK RATE -> PULL UP;
   Mode 2 excessive terrain closure rate (rate of change of radio height) TERRAIN -> PULL UP; Mode 3 altitude loss after
   take-off/go-around DON'T SINK (no pull up); Mode 4 unsafe terrain clearance not in landing configuration
   TOO LOW GEAR / TOO LOW FLAPS / TOO LOW TERRAIN; Mode 5 below glideslope GLIDESLOPE (soft, then loud);
   Mode 6 advisory callouts (MINIMUMS, FIVE HUNDRED, BANK ANGLE); Mode 7 reactive windshear (AoA, accelerations). */
{
const U=ATPL.U;
const M={
 '1':{t:'Mode 1 \u00b7 Excessive descent rate',x:'Descent rate (baro, ADC)',xu:'fpm',xmax:8000,ymax:2500,inp:'RA + baro vertical speed',
   z:(x,h)=>h<50||h>2450?0:x>1700+h*2.2?2:x>1000+h*1.6?1:0,au:['','SINK RATE','WHOOP WHOOP PULL UP']},
 '2':{t:'Mode 2 \u00b7 Excessive terrain closure rate',x:'Terrain closure rate (RA rate)',xu:'fpm',xmax:8000,ymax:2500,inp:'RA rate of change + CAS',
   z:(x,h)=>h<50||h>1650?0:x>2600+h*2.4?2:x>2000+h*2.2?1:0,au:['','TERRAIN TERRAIN','WHOOP WHOOP PULL UP']},
 '3':{t:'Mode 3 \u00b7 Altitude loss after take-off / go-around',x:'Altitude lost since climb began',xu:'ft',xmax:250,ymax:1600,inp:'RA + baro altitude loss',
   z:(x,h)=>h<50||h>1500?0:x>10+h*0.09?1:0,au:['','DON\u2019T SINK','']},
 '4':{t:'Mode 4 \u00b7 Too low, not in landing configuration',x:'Airspeed',xu:'kt',xmax:300,ymax:1200,inp:'RA + CAS + gear/flaps',
   z:(x,h,c)=>{if(c==='land')return 0;const lo=c==='gear'?500:245,vs=c==='gear'?190:159;if(h>=1000)return 0;
    if(x<vs)return h<lo?1:0;return h<lo+(1000-lo)*Math.min(1,(x-vs)/(250-vs))?3:0},au:['','','','TOO LOW TERRAIN']},
 '5':{t:'Mode 5 \u00b7 Below the glideslope',x:'Dots BELOW the glideslope',xu:'dot',xmax:4,ymax:1200,inp:'RA + ILS G/S deviation + gear down',
   z:(x,h,c)=>c==='nogs'||h<30||h>1000?0:(x>2&&h<300)?2:x>1.3?1:0,au:['','glideslope (soft)','GLIDESLOPE (loud)']},
 '6':{t:'Mode 6 \u00b7 Advisory callouts',x:'Bank angle',xu:'\u00b0',xmax:60,ymax:1200,inp:'RA + roll + DH/MDA',
   z:(x,h)=>x>35?2:(Math.abs(h-500)<25)?1:(h<=200&&h>170)?3:0,au:['','FIVE HUNDRED','BANK ANGLE, BANK ANGLE','MINIMUMS']},
 '7':{t:'Mode 7 \u00b7 Windshear (reactive)',x:'Headwind lost (shear)',xu:'kt',xmax:40,ymax:1600,inp:'AoA + accelerations + CAS + RA',
   z:(x,h)=>h>1500?0:x>15?2:x>8?1:0,au:['','CAUTION WINDSHEAR','WINDSHEAR WINDSHEAR WINDSHEAR']}
};
ATPL.add({id:'al-gpws',subj:'022',sub:'022-12-09',n:1,
 title:'GPWS: the 7 basic modes',
 short:'Radio altimeter + ADC + ILS + gear/flaps; envelopes, aural alerts per mode, what GPWS does NOT warn about',
 weight:'~40%',
 expl:'The basic <b>Ground Proximity Warning System (GPWS)</b> only looks <b>down</b>. Its computer compares the <b>radio height</b> (about 50\u20132500 ft) with the <b>descent rate</b> from the air data computer, the <b>rate of change of radio height</b>, the <b>ILS glideslope</b> deviation and the <b>gear and flap</b> position. Each <b>mode</b> is an envelope: when the aircraft point enters it, a spoken <b>aural alert</b> sounds (a light may be added). It cannot see a cliff ahead: that needs the terrain database of the <b>EGPWS</b> (next topic).',
 traps:[
  {q:'Learn the aural alerts by mode: 1 SINK RATE \u2192 PULL UP; 2 TERRAIN \u2192 PULL UP; 3 DON\u2019T SINK (only, repeated); 4 TOO LOW GEAR / TOO LOW FLAPS / TOO LOW TERRAIN; 5 GLIDESLOPE; 6 MINIMUMS, FIVE HUNDRED, BANK ANGLE; 7 WINDSHEAR.',
   a:'Mode 3 is the trap: after take-off or go-around a loss of altitude gives \u201cDON\u2019T SINK\u201d, never \u201cPULL UP\u201d. \u201cTOO LOW TERRAIN\u201d is Mode 4, not Mode 2.',
   show:s=>s.m3()},
  {q:'Where do the rates come from? Mode 1 sink rate = barometric vertical speed from the ADC. Mode 2 closure rate = how fast the RADIO height is decreasing.',
   a:'Inputs: radio altimeter, ADC (vertical speed, CAS), ILS glideslope, gear and flap positions, and for windshear AoA and accelerations. Not the transponder, TCAS, FADEC or autothrottle.',
   show:s=>s.m1()},
  {q:'GPWS warns about: descent rate, terrain closure, altitude loss after take-off/GA, unsafe clearance not in landing configuration, glideslope deviation below, and (Mode 7) windshear.',
   a:'It does NOT warn about stall, deviation from the selected altitude (that is the altitude alert), traffic (TCAS) or excessive climb rate.',
   show:s=>s.m7()},
  {q:'Mode 4 depends on configuration AND speed: gear up below about 500 ft at low speed \u2192 TOO LOW GEAR; gear down but flaps not in landing position below about 245 ft \u2192 TOO LOW FLAPS; at higher speed the envelope rises to 1000 ft \u2192 TOO LOW TERRAIN.',
   a:'For a non-standard landing flap setting the crew uses the FLAP override (inhibit) switch; Mode 5 can be cancelled or inhibited too (e.g. visual approach with a working ILS, or below 1000 ft when the G/S is not used).',
   show:s=>s.m4()},
  {q:'Mode 5 sounds only below the glideslope, with the ILS tuned and the gear down: soft \u201cglideslope\u201d beyond about 1.3 dots, loud below about 300 ft beyond 2 dots. Above the glideslope there is no alert.',
   a:'Mode 6: \u201cMINIMUMS\u201d at the selected DH/MDA (200 ft here) and height callouts such as \u201cFIVE HUNDRED\u201d come from the radio altimeter.',
   show:s=>s.m5()},
  {q:'Every mode starts from the RADIO altimeter: a faulty RA in cruise can trigger a false alert (e.g. \u201cTOO LOW TERRAIN\u201d with the RA reading 400 ft over flat ground far below).',
   a:'A mandatory GPWS must always give an aural alert; a visual alert can be added. The basic GPWS has no forward look: rising terrain ahead is seen only when the closure rate builds up.',
   show:s=>s.spur()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="gp-f" viewBox="0 0 360 250" role="img" aria-label="GPWS mode envelope"></svg></div>
  <div class="kv" id="gp-k"></div><p class="say" id="gp-say"></p><div class="ctls" id="gp-c"></div>`;
  const f=root.querySelector('#gp-f'),k=root.querySelector('#gp-k'),say=root.querySelector('#gp-say');
  let mode='1',x=1500,h=1200,cfg='gear',msg='',ph=0;
  const X0=44,Y0=12,W=300,H=196;
  function lvl(){return M[mode].z(x,h,cfg)}
  function draw(dt){ph+=dt;const m=M[mode],sx=v=>X0+v/m.xmax*W,sy=v=>Y0+H-v/m.ymax*H;
   let s=`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" style="fill:var(--bg)"/>`;
   const nx=40,ny=30;for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const xv=(i+.5)/nx*m.xmax,hv=(j+.5)/ny*m.ymax,z=m.z(xv,hv,cfg);
    if(z)s+=`<rect x="${(X0+i*W/nx).toFixed(1)}" y="${(Y0+H-(j+1)*H/ny).toFixed(1)}" width="${(W/nx+.4).toFixed(1)}" height="${(H/ny+.4).toFixed(1)}" style="fill:${z===2||z===3&&mode!=='6'?'var(--bad)':'#e0a000'};opacity:${z===1?.45:.6}"/>`}
   for(let g=0;g<=4;g++){const yv=m.ymax*g/4,xv=m.xmax*g/4;
    s+=`<text class="lbl2" x="${X0-4}" y="${sy(yv)+4}" text-anchor="end">${Math.round(yv)}</text><text class="lbl2" x="${sx(xv)}" y="${Y0+H+13}" text-anchor="middle">${mode==='5'?xv.toFixed(0):Math.round(xv)}</text>`}
   s+=`<text class="lbl2" x="${X0}" y="${Y0+H+27}">${m.x} (${m.xu}) \u2192</text><text class="lbl2" x="4" y="${Y0+8}">RA ft</text>`;
   s+=`<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" style="fill:none;stroke:var(--line)"/>`;
   const z=lvl(),px=sx(Math.min(x,m.xmax)),py=sy(Math.min(h,m.ymax)),blink=z&&Math.sin(ph*8)>0;
   s+=`<circle cx="${px}" cy="${py}" r="${blink?9:7}" style="fill:${z?'var(--bad)':'var(--ink)'};stroke:var(--bg);stroke-width:2"/>`;
   const au=!z?'':mode==='4'&&z===1?(cfg==='gear'?'TOO LOW GEAR':'TOO LOW FLAPS'):m.au[z];
   if(au){const tw=Math.min(298,au.length*8.6+30);s+=`<rect x="${X0+W/2-tw/2}" y="${Y0+6}" width="${tw}" height="24" rx="5" style="fill:#111"/><text x="${X0+W/2}" y="${Y0+23}" text-anchor="middle" style="font:700 14px 'Barlow Condensed';fill:${z===1&&mode!=='4'||mode==='6'?'#f2b630':'#ff5a50'}">\u266a ${au}</text>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>Mode</small><b>${mode}</b></div><div><small>Radio height</small><b>${Math.round(h)}<i>ft</i></b></div><div><small>Alert</small><b style="color:${z?'var(--bad)':'var(--good)'}">${z?(z===1&&'1257'.includes(mode)?'caution':mode==='6'?'callout':'ALERT'):'none'}</b></div>`;
   say.innerHTML=msg||`<b>${m.t}</b>. Inputs: ${m.inp}. Move the point into the coloured envelope.`}
  const c=root.querySelector('#gp-c');
  const sM=U.seg(c,{label:'GPWS mode',opts:[['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6'],['7','7']],val:'1',on:v=>{mode=v;msg='';sX.input.max=M[v].xmax;sX.input.step=M[v].xmax/100;sH.input.max=M[v].ymax;sX.set(Math.min(x,M[v].xmax),false);sH.set(Math.min(h,M[v].ymax),false);x=sX.get();h=sH.get();sC.el.style.display=v==='4'||v==='5'?'':'none'}});
  const sX=U.slider(c,{label:'X parameter (see graph axis)',min:0,max:8000,step:80,val:1500,fmt:v=>(mode==='5'?v.toFixed(1):Math.round(v))+' '+M[mode].xu,on:v=>{x=v},start:()=>{msg=''}});
  const sH=U.slider(c,{label:'Radio height',min:0,max:2500,step:10,val:1200,fmt:v=>Math.round(v)+' ft',on:v=>{h=v},start:()=>{msg=''}});
  const sC=U.seg(c,{label:'Configuration / ILS',opts:[['gear','Gear up'],['flaps','Gear dn, flaps up'],['land','Landing config'],['nogs','G/S inhibited']],val:'gear',on:v=>{cfg=v}});
  sC.el.style.display='none';
  U.loop(draw);
  let tm=[],gen=0;const to=(sl,v,ms,done)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)},()=>{if(g===gen&&done)done()})};const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{gen++;tm.forEach(clearTimeout);tm=[];msg=''};
  const go=(m,xv,hv,cf)=>{clr();sM.set(m);if(cf)sC.set(cf);sX.set(xv);sH.set(hv)};
  return{
   m3(){go('3',0,600);L(()=>to(sX,110,2200,()=>{msg='Climbing after take-off, the aircraft starts losing height: <b>DON\u2019T SINK</b> \u2014 Mode 3 never says PULL UP.'}),300)},
   m1(){go('1',1500,1200);L(()=>to(sX,4200,1600),300);L(()=>to(sX,5000,1200,()=>{msg='Mode 1 uses the <b>barometric descent rate (ADC)</b>: SINK RATE, then deeper in the envelope PULL UP.'}),2100)},
   m7(){go('7',0,800);L(()=>to(sX,20,2400,()=>{msg='Mode 7 (on aircraft that have it) uses AoA, accelerations and airspeed: <b>WINDSHEAR</b>. Stall, altitude deviation and traffic are NOT GPWS functions.'}),300)},
   m4(){go('4',150,700,'gear');L(()=>to(sH,400,1800,()=>{msg='Gear up, low speed, below ~500 ft: <b>TOO LOW GEAR</b>.'}),300);L(()=>{sC.set('flaps');sH.set(200);msg='Gear down but flaps not in landing position, below ~245 ft: <b>TOO LOW FLAPS</b> (flap override switch for a non-standard flap landing).'},3200);L(()=>{sC.set('land');msg='Landing configuration: no Mode 4 alert.'},6400)},
   m5(){go('5',0.5,800,'gear');L(()=>to(sX,1.8,1500,()=>{msg='More than ~1.3 dots BELOW the glideslope: soft \u201cglideslope\u201d.'}),300);L(()=>{to(sH,250,1200);to(sX,2.6,1200,()=>{msg='Below ~300 ft and more than 2 dots low: loud <b>GLIDESLOPE</b>. Above the glideslope there is never an alert.'})},2800)},
   spur(){go('4',300,2000,'gear');L(()=>to(sH,400,1500,()=>{msg='Cruising high above flat ground, but a <b>faulty radio altimeter</b> reads 400 ft: false <b>TOO LOW TERRAIN</b>. The basic GPWS believes the RA.'}),300)}
  };
 }
});
}
