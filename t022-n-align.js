/* 022-05-02 \u00b7 IRS alignment and modes. Mode selector OFF / ALIGN / NAV / ATT. Alignment on the ground, aircraft
   stationary: levelling (senses gravity -> local vertical) and gyrocompassing (senses Earth rotation -> true north and
   latitude). Pilot enters present position (lat/long) on the CDU/MCDU: the IRS compares the entered latitude with the
   one it computed and uses the entered longitude. About 10 min at mid latitudes, longer at high latitudes (Earth-rate
   horizontal component small). Moving the aircraft restarts alignment. Lost NAV in flight cannot be realigned
   (ATT = attitude + heading only, heading entered manually). ON BAT/ON DC = running on battery. Indicative. */
{
const U=ATPL.U;const D=Math.PI/180;
ATPL.add({id:'n-align',subj:'022',sub:'022-05-02',n:4,adv:true,
 title:'IRS alignment and the mode selector',
 short:'Align on the ground, stationary: levelling by gravity, true north and latitude by Earth rotation; enter lat/long; ~10 min, longer near the poles; NAV normal, ATT backup; no realignment in flight',
 weight:'~45%',
 expl:'Before flight the IRS must find out how it is sitting. With the selector at <b>ALIGN</b> (or straight to NAV) and the aircraft <b>completely still</b>, it first <b>levels</b>: the accelerometers feel <b>gravity</b>, which gives the local vertical. Then it <b>gyrocompasses</b>: the laser gyros feel the <b>Earth\u2019s rotation</b> (15\u00b0/h), which points to <b>true north</b> and also reveals the <b>latitude</b>. The pilot types the <b>present position</b> into the CDU/MCDU; the IRS checks the latitude against its own and takes the longitude, which it cannot sense. It takes about <b>10 minutes</b>, longer near the poles. Then <b>NAV</b> is the normal mode.',
 traps:[
  {q:'Alignment senses GRAVITY (levelling, local vertical) and EARTH ROTATION (true north + latitude). The pilot must enter the present position: latitude is compared with the computed one, longitude is used as given.',
   a:'A wrong latitude entry is detected (mismatch message) and the alignment does not complete; magnetic heading, elevation or true heading are not needed.',
   show:s=>s.phases()},
  {q:'The aircraft must be STATIONARY for the whole alignment. If pushback or towing is requested during alignment, the ground crew must wait \u2014 any movement restarts the alignment.',
   a:'Passengers and cargo loading (small rocking) are tolerated; taxiing or towing is not.',
   show:s=>s.move()},
  {q:'Alignment time: about 10 minutes at mid latitudes; LONGER at high latitudes (near the poles the horizontal part of Earth rate is tiny, so north is hard to find). Strapdown systems align faster than stable platforms.',
   a:'<span class="no">Trap:</span> \u201clonger near the equator\u201d or \u201cdepends on longitude/variation\u201d.',
   show:s=>s.lat()},
  {q:'Mode selector: NAV is the normal mode (navigation AND attitude). If navigation is lost in flight, ATT gives attitude only, with heading set manually \u2014 navigation cannot be recovered until a new alignment on the ground.',
   a:'An \u201cON BAT / ON DC\u201d light means the normal AC supply is lost and the IRS runs on battery.',
   show:s=>s.att()},
  {adv:true,q:'Gyrocompassing splits Earth rate (15.04\u00b0/h) into a HORIZONTAL part, 15.04 \u00d7 cos(lat), which always points to TRUE north, and a VERTICAL part, 15.04 \u00d7 sin(lat). North = direction of the horizontal part; latitude = atan(vertical \u00f7 horizontal).',
   a:'At the equator the horizontal part is largest (15\u00b0/h) and the vertical part zero: north is easiest to find. At 78\u00b0 the horizontal part is only ~3\u00b0/h, so the same gyro bias gives ~5 times the heading error and the IRS must average longer; near the poles it cannot align (typical limit about 78\u00b0N/S, type-dependent).',
   show:s=>s.advLat()},
  {adv:true,q:'After alignment, accelerometer and levelling errors do NOT grow: they oscillate with the Schuler period, 84.4 min (2\u03c0\u221a(R/g)). Gyro drift DOES make the position error grow with time: roughly R \u00d7 drift, ~0.6 NM/h for 0.01\u00b0/h. That is why an IRS is quoted as \u201cabout 1\u20132 NM per hour\u201d.',
   a:'This is the reason INS errors are \u201cbounded\u201d for accelerometers but \u201cunbounded\u201d (time-growing) for gyros, and why the FMS blends IRS with GPS/DME.',
   show:s=>s.advErr()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="al-f" viewBox="0 0 360 210" role="img" aria-label="IRS alignment"></svg></div>
  <div class="kv" id="al-k"></div><p class="say" id="al-say"></p><div class="ctls" id="al-c"></div>`;
  const f=root.querySelector('#al-f'),k=root.querySelector('#al-k'),say=root.querySelector('#al-say');
  let mode='align',lat=45,prog=0,pos=false,wrong=false,moved=0,inAir=false,ph=0,msg='',navLost=false,bat=false;
  const total=()=>Math.abs(lat)<=60?10:10+7*(Math.abs(lat)-60)/18;
  function draw(dt){ph+=dt;
   const T=total();
   if((mode==='align'||mode==='nav')&&!inAir&&prog<1&&!navLost){prog+=dt*0.6/T;if(prog>=1&&(!pos||wrong))prog=0.99}
   if(moved>0){moved-=dt;prog=0}
   const lev=Math.min(1,prog/0.25),gc=Math.max(0,(prog-0.25)/0.75);
   const aligned=prog>=1;
   let s='';
   // mode knob
   const kx=60,ky=80,modes=['off','align','nav','att'],ang={off:-60,align:-20,nav:20,att:60};
   s+=`<circle cx="${kx}" cy="${ky}" r="34" style="fill:#0a0e13"/>`;
   modes.forEach(m=>{const a=(ang[m]-90)*D;s+=`<text x="${(kx+50*Math.cos(a)).toFixed(1)}" y="${(ky+50*Math.sin(a)+4).toFixed(1)}" text-anchor="middle" class="lbl" style="${m===mode?'fill:var(--hot)':''}">${m.toUpperCase()}</text>`});
   const a=(ang[mode]-90)*D;s+=`<path d="M${kx} ${ky} L${(kx+28*Math.cos(a)).toFixed(1)} ${(ky+28*Math.sin(a)).toFixed(1)}" style="stroke:#fff;stroke-width:6;stroke-linecap:round"/>`;
   const lamp=(x,y,t,on,col)=>`<rect x="${x}" y="${y}" width="66" height="22" rx="4" style="fill:${on?col:'var(--card)'};stroke:var(--line)"/><text x="${x+33}" y="${y+15}" text-anchor="middle" style="font:700 11px Barlow;fill:${on?'#fff':'var(--mute)'}">${t}</text>`;
   s+=lamp(8,150,'ALIGN',(mode==='align'||mode==='nav')&&!aligned&&!navLost&&!inAir&&Math.sin(ph*4)>-0.2,'#d68a00')+lamp(80,150,'FAULT',navLost||(wrong&&prog>.9),'#d1242f')+lamp(8,178,'ON BAT',bat,'#d68a00');
   // progress bars
   const bx=150;
   s+=`<text class="lbl2" x="${bx}" y="18">alignment (aircraft stationary)</text>`;
   const bar=(y,t,sub,v,col)=>`<text class="lbl" x="${bx}" y="${y}">${t}</text><text class="lbl2" x="${bx}" y="${y+14}">${sub}</text><rect x="${bx}" y="${y+20}" width="200" height="10" rx="5" style="fill:var(--line)"/><rect x="${bx}" y="${y+20}" width="${Math.max(0,200*v).toFixed(1)}" height="10" rx="5" style="fill:${col}"/>`;
   s+=bar(40,'1 Levelling','accelerometers sense gravity \u2192 vertical',lev,'var(--cold)');
   s+=bar(92,'2 Gyrocompassing','gyros sense Earth rate \u2192 true N + latitude',gc,'var(--good)');
   s+=`<text class="lbl" x="${bx}" y="150">3 Present position: ${pos?(wrong?'<tspan style="fill:var(--bad)">lat wrong</tspan>':'entered'):'<tspan style="fill:var(--hot)">not entered</tspan>'}</text>`;
   s+=`<text class="lbl2" x="${bx}" y="170">${moved>0?'AIRCRAFT MOVED \u2014 alignment restarts':inAir?'in flight':'time needed here: ~'+Math.round(T)+' min'}</text>`;
   f.innerHTML=s;
   const navOK=mode==='nav'&&aligned&&!navLost;
   k.innerHTML=`<div><small>Attitude</small><b>${navOK||(mode==='att'&&prog>=1)?'OK':'none'}</b></div><div><small>Navigation</small><b>${navOK?'OK':'none'}</b></div><div><small>Aligned</small><b>${Math.round(prog*100)}<i>%</i></b></div>`;
   say.innerHTML=msg||(mode==='off'?'IRS off: no attitude, no navigation.':navLost&&mode==='att'?'ATT mode: attitude (pitch/roll) available, heading must be set manually; no navigation until re-aligned on the ground.':navLost?'Navigation lost in flight: it cannot be realigned in the air. Select ATT for attitude.':moved>0?'The aircraft moved: alignment restarts from zero.':prog>=0.99&&!pos?'Alignment cannot finish: enter the present position (lat/long) on the CDU.':prog>=0.99&&wrong?'Entered latitude disagrees with the computed latitude: re-enter the position.':aligned?(mode==='nav'?'Aligned, NAV: full navigation and attitude.':'Aligned: select NAV.'):'Aligning\u2026 keep the aircraft still.')}
  const c=root.querySelector('#al-c');
  const sM=U.seg(c,{label:'Mode selector',opts:[['off','OFF'],['align','ALIGN'],['nav','NAV'],['att','ATT']],val:'align',on:v=>{mode=v;if(v==='off'){prog=0}}});
  const sL=U.slider(c,{label:'Latitude of the airport',min:0,max:78,val:lat,fmt:v=>v+'\u00b0',on:v=>{lat=v}});
  const sP=U.seg(c,{label:'Present position entry (CDU)',opts:[['0','Not yet'],['1','Correct'],['2','Wrong latitude']],val:'0',on:v=>{pos=v!=='0';wrong=v==='2'}});
  const mk=(t,fn)=>{const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=t;b.onclick=fn;c.appendChild(b)};
  mk('Pushback during alignment',()=>{if(!inAir)moved=2});
  mk('In flight: navigation fails',()=>{if(prog>=1){inAir=true;navLost=true}});
  /* ADVANCED (indicative values, navigation-grade RLG IRS):
     Earth rate Omega = 15.041 deg/h. Horizontal (north) component Oh = Omega cos(lat); vertical Ov = Omega sin(lat).
     Latitude found = atan(Ov/Oh). Gyrocompassing heading error ~ gyro bias / Oh (rad) ; levelling tilt ~ accel bias / g.
     Schuler: ws = sqrt(g/R) -> period 2 pi sqrt(R/g) = 84.4 min.
     Position error after alignment (single channel, classic results):
       accel bias b:  dx = (b/ws^2)(1 - cos ws t) = R (b/g)(1 - cos ws t)        -> bounded
       gyro drift e:  dx = R e (t - sin(ws t)/ws)                                -> grows ~ R e per hour
       initial heading error dpsi at groundspeed V: dx ~ V t dpsi (cross-track)  -> grows
     Alignment time: 10 min up to 60 deg, rising to ~17 min at 78 deg (B737-type FCOM: alignment possible to 78 deg 15').*/
  const OM=15.041,RNM=3440,ws=Math.sqrt(9.81/6371000)*3600; // rad per hour
  let gb=.01,abu=50,gview='lat',gs=450;
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="kv" id="aa-k"></div><p class="formula" id="aa-f" style="font-size:13px"></p>
  <div class="fig eng"><svg id="aa-e" viewBox="0 0 360 200" role="img" aria-label="Earth rate components at the airport"></svg></div>
  <p class="legend">Earth spins at 15.04\u00b0/h about its axis (<span style="color:#ffb23f">amber</span>). At the airport the gyros feel it as a <span style="color:#3fc8f4">horizontal part pointing to true north</span> and a <span style="color:#e27af0">vertical part</span>. Gravity (<span style="color:#44e07f">green</span>) gives the local vertical during levelling.</p>
  <div class="ctls" id="aa-c"></div><div class="graph" id="aa-g"></div><p class="say" id="aa-say">Change the latitude above, the sensor errors here, and switch the graph.</p><div class="card" id="aa-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const ak=av.querySelector('#aa-k'),afm=av.querySelector('#aa-f'),ae=av.querySelector('#aa-e'),agr=av.querySelector('#aa-g'),asay=av.querySelector('#aa-say'),apc=av.querySelector('#aa-pc'),ac=av.querySelector('#aa-c');
  const sGb=U.slider(ac,{label:'Gyro bias (drift)',min:-3,max:-1,step:.05,val:Math.log10(gb),fmt:v=>Math.pow(10,v).toFixed(Math.pow(10,v)<.01?4:3)+'\u00b0/h',on:v=>{gb=Math.pow(10,v)}});
  const sAb=U.slider(ac,{label:'Accelerometer bias',min:10,max:200,step:5,val:abu,fmt:v=>v+' \u00b5g',on:v=>{abu=v}});
  const sGv=U.seg(ac,{label:'Graph',opts:[['lat','Earth rate vs latitude'],['err','Position error over 10 h']],val:'lat',on:v=>{gview=v;graph()}});
  const comp=la=>{const r=la*D;return{h:OM*Math.cos(r),v:OM*Math.sin(r)}};
  const hdgErr=(la,b)=>{const h=Math.max(.05,comp(la).h);return b/h/D};   // deg
  const tAlign=la=>Math.abs(la)<=60?10:10+7*(Math.abs(la)-60)/18;
  const posErr=t=>{const e=gb*D,b=abu*1e-6;return{a:RNM*b*(1-Math.cos(ws*t)),g:RNM*e*(t-Math.sin(ws*t)/ws),h:gs*t*hdgErr(lat,gb)*D}};
  function earth(){const la=lat,cx=95,cy=105,R=72;let s='';
   s+=`<circle cx="${cx}" cy="${cy}" r="${R}" style="fill:#0f2236;stroke:#3a5a80;stroke-width:1.5"/><path d="M${cx-R} ${cy} H${cx+R}" style="stroke:#2c4766;stroke-dasharray:4 3"/><text class="lbl2" x="${cx-R+2}" y="${cy-4}">equator</text>`;
   s+=`<path d="M${cx} ${cy+R+12} V${cy-R-22}" style="stroke:#ffb23f;stroke-width:2.5"/><path d="M${cx} ${cy-R-26} l-6 10 h12z" style="fill:#ffb23f"/><text x="${cx-8}" y="${cy-R-16}" text-anchor="end" style="font:700 11px B612,sans-serif;fill:#ffb23f">\u03a9 15.04\u00b0/h</text>`;
   const a=la*D,px=cx+R*Math.cos(a),py=cy-R*Math.sin(a);
   s+=`<path d="M${cx} ${cy} L${px.toFixed(1)} ${py.toFixed(1)}" style="stroke:#5d6f88;stroke-dasharray:3 3"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="5" style="fill:#fff"/>`;
   const nx=-Math.sin(a),ny=-Math.cos(a),ux=Math.cos(a),uy=-Math.sin(a),c=comp(la),k=3.4;
   const ar=(x1,y1,x2,y2,col,w)=>{const t=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1);if(L<4)return'';return`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" style="stroke:${col};stroke-width:${w}"/><path d="M${x2.toFixed(1)} ${y2.toFixed(1)} l${(-8*Math.cos(t-.45)).toFixed(1)} ${(-8*Math.sin(t-.45)).toFixed(1)} l${(8*Math.cos(t-.45)-8*Math.cos(t+.45)).toFixed(1)} ${(8*Math.sin(t-.45)-8*Math.sin(t+.45)).toFixed(1)}z" style="fill:${col}"/>`};
   // horizontal (north, tangent) and vertical (up) components; their sum is parallel to the axis
   s+=ar(px,py,px+nx*c.h*k,py+ny*c.h*k,'#3fc8f4',3);
   s+=ar(px,py,px+ux*c.v*k,py+uy*c.v*k,'#e27af0',3);
   s+=ar(px,py,px-ux*26,py-uy*26,'#44e07f',2);
   s+=`<text x="190" y="30" style="font:700 12px B612,sans-serif;fill:#e6edf6">latitude ${Math.abs(la)}\u00b0${la<0?'S':'N'}</text>`;
   s+=`<text x="190" y="56" style="font:700 12px B612,sans-serif;fill:#3fc8f4">horiz. ${c.h.toFixed(2)}\u00b0/h</text><text x="190" y="72" class="lbl2">= 15.04 cos lat \u2192 TRUE N</text>`;
   s+=`<text x="190" y="98" style="font:700 12px B612,sans-serif;fill:#e27af0">vert. ${Math.abs(c.v).toFixed(2)}\u00b0/h</text><text x="190" y="114" class="lbl2">= 15.04 sin lat</text>`;
   s+=`<text x="190" y="140" style="font:700 12px B612,sans-serif;fill:#44e07f">g 9.81 m/s\u00b2 \u2192 vertical</text>`;
   s+=`<text x="190" y="166" style="font:700 12px B612,sans-serif;fill:#ffb23f">lat = atan(v/h) = ${Math.abs(la)}\u00b0</text>`;
   s+=`<text x="190" y="186" class="lbl2">${Math.abs(la)>=78?'too close to the pole: no alignment':'align time ~'+Math.round(tAlign(la))+' min (indicative)'}</text>`;
   ae.innerHTML=s}
  function graph(){const W=agr.clientWidth,Hh=agr.clientHeight;if(!W)return;const l=40,r=W-12,tp=24,b=Hh-46;let s='';
   if(gview==='lat'){const xs=v=>l+(r-l)*v/90,ys=v=>b-(b-tp)*v/16;
    for(let v=0;v<=15;v+=5)s+=`<path d="M${l} ${ys(v)} H${r}" style="stroke:#1e2b40"/><text class="lbl2" x="${l-5}" y="${ys(v)+4}" text-anchor="end">${v}</text>`;
    for(let v=0;v<=90;v+=15)s+=`<text class="lbl2" x="${xs(v)}" y="${b+14}" text-anchor="middle">${v}\u00b0</text>`;
    s+=`<rect x="${xs(78.25)}" y="${tp}" width="${(xs(90)-xs(78.25)).toFixed(1)}" height="${b-tp}" style="fill:rgba(255,90,80,.15)"/><text class="lbl2" x="${xs(84)}" y="${b-6}" text-anchor="middle" style="fill:#ff5a50">no align</text>`;
    const ln=(f,c,w,da)=>{let d='';for(let i=0;i<=90;i++)d+=(i?'L':'M')+xs(i).toFixed(1)+' '+ys(Math.min(16,f(i))).toFixed(1);return`<path d="${d}" style="fill:none;stroke:${c};stroke-width:${w};${da?'stroke-dasharray:5 4':''}"/>`};
    s+=ln(i=>comp(i).h,'#3fc8f4',3)+ln(i=>comp(i).v,'#e27af0',2)+ln(i=>hdgErr(i,gb)*10,'#44e07f',2.4,1)+ln(i=>i<=78.25?tAlign(i):99,'#ffb23f',1.8,1);
    const L=Math.abs(lat);s+=`<path d="M${xs(L)} ${tp} V${b}" style="stroke:#e6edf6;stroke-dasharray:2 3"/><circle cx="${xs(L)}" cy="${ys(comp(L).h)}" r="6" style="fill:#fff;stroke:#3fc8f4;stroke-width:3"/><circle cx="${xs(L)}" cy="${ys(Math.min(16,hdgErr(L,gb)*10))}" r="5" style="fill:#fff;stroke:#44e07f;stroke-width:3"/>`;
    s+=`<text class="lbl2" x="${l}" y="15">\u00b0/h (blue, magenta) \u00b7 min (amber) \u00b7 heading error \u00d710 \u00b0 (green)</text>`;
    s+=`<text class="lbl2" x="${l}" y="${b+29}"><tspan style="fill:#3fc8f4">\u2014 horizontal Earth rate</tspan>  <tspan style="fill:#e27af0">\u2014 vertical</tspan></text><text class="lbl2" x="${l}" y="${b+41}"><tspan style="fill:#44e07f">- - heading error (bias/horiz.)</tspan>  <tspan style="fill:#ffb23f">- - align time</tspan></text>`}
   else{const T=10,P=[];for(let i=0;i<=200;i++){const t=T*i/200;P.push([t,posErr(t)])}
    const mx=Math.max(2,...P.map(([t,e])=>e.a+e.g+e.h))*1.1,xs=t=>l+(r-l)*t/T,ys=v=>b-(b-tp)*v/mx;
    const st=mx>40?10:mx>15?5:mx>6?2:1;for(let v=0;v<=mx;v+=st)s+=`<path d="M${l} ${ys(v)} H${r}" style="stroke:#1e2b40"/><text class="lbl2" x="${l-5}" y="${ys(v)+4}" text-anchor="end">${v}</text>`;
    for(let t=0;t<=10;t+=2)s+=`<text class="lbl2" x="${xs(t)}" y="${b+14}" text-anchor="middle">${t} h</text>`;
    const ln=(f,c,w,da)=>`<path d="${P.map(([t,e],i)=>(i?'L':'M')+xs(t).toFixed(1)+' '+ys(f(e)).toFixed(1)).join('')}" style="fill:none;stroke:${c};stroke-width:${w};${da?'stroke-dasharray:5 4':''}"/>`;
    s+=ln(e=>e.a,'#ffb23f',2,1)+ln(e=>e.g,'#e27af0',2,1)+ln(e=>e.h,'#3fc8f4',2,1)+ln(e=>e.a+e.g+e.h,'#44e07f',3);
    const t1=84.4/60;s+=`<path d="M${xs(t1)} ${tp} V${b}" style="stroke:#5d6f88;stroke-dasharray:2 3"/><text class="lbl2" x="${xs(t1)+3}" y="${tp+10}">84.4 min</text>`;
    s+=`<text class="lbl2" x="${l}" y="15">position error NM (indicative worst case, ${gs} kt)</text>`;
    s+=`<text class="lbl2" x="${l}" y="${b+29}"><tspan style="fill:#ffb23f">- - accel bias (Schuler, bounded)</tspan>  <tspan style="fill:#e27af0">- - gyro drift</tspan></text><text class="lbl2" x="${l}" y="${b+41}"><tspan style="fill:#3fc8f4">- - align heading error</tspan>  <tspan style="fill:#44e07f">\u2014 total</tspan></text>`}
   agr.innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}">${s}</svg>`}
  function advPaint(){const c=comp(lat),he=hdgErr(lat,gb),e1=posErr(1);
   ak.innerHTML=`<div><small>Horiz. Earth rate</small><b>${c.h.toFixed(1)}<i>\u00b0/h</i></b></div><div><small>Heading error</small><b class="${he>.3?'dn':''}">${he<.1?he.toFixed(3):he.toFixed(2)}<i>\u00b0</i></b></div><div><small>Error at 1 h</small><b>${(e1.a+e1.g+e1.h).toFixed(1)}<i>NM</i></b></div>`;
   afm.innerHTML=`\u03a9h = 15.04\u00b7cos ${Math.abs(lat)}\u00b0 = ${c.h.toFixed(2)}\u00b0/h; \u03a9v = ${Math.abs(c.v).toFixed(2)}\u00b0/h<br>\u0394\u03c8 \u2248 bias/\u03a9h = ${gb.toFixed(3)}/${c.h.toFixed(2)} rad = <span style="color:#44e07f">${he.toFixed(3)}\u00b0</span><br>tilt \u2248 b/g = ${abu} \u00b5rad = ${(abu*1e-6/D).toFixed(4)}\u00b0 \u00b7 Schuler 2\u03c0\u221a(R/g) = 84.4 min`;
   earth();graph()}
  let tk=0;U.loop(dt=>{if(!root.classList.contains('adv-on'))return;tk+=dt;if(tk>.15){tk=0;advPaint()}});
  U.observe(agr,graph);
  const PC=[
   {q:'Two airports: 30\u00b0N and 70\u00b0N. Where does the IRS need longer to align?',o:['70\u00b0N','30\u00b0N','Same time'],k:0,run:()=>api.advLat(),why:'Horizontal Earth rate: 13.0\u00b0/h at 30\u00b0 but only 5.1\u00b0/h at 70\u00b0. A weaker north signal needs more averaging for the same heading accuracy.'},
   {q:'At the equator, what does the IRS feel of the Earth\u2019s rotation?',o:['All 15\u00b0/h horizontal','All 15\u00b0/h vertical','Nothing'],k:0,run:()=>{gen0();sL.set(0);sGv.set('lat')},why:'Vertical part = 15.04 sin 0 = 0; horizontal = 15.04. The computed latitude atan(0/15) = 0\u00b0, and north is found most easily.'},
   {q:'Gyro drift 0.01\u00b0/h, flying 5 h after alignment. Position error from the drift alone is about...',o:['3 NM, growing','0.3 NM, oscillating','30 NM'],k:0,run:()=>api.advErr(),why:'R \u00d7 drift = 3440 NM \u00d7 0.000175 rad/h \u2248 0.6 NM/h \u2192 ~3 NM after 5 h, and still growing (unbounded).'},
   {q:'Accelerometer bias 100 \u00b5g. Over a long flight its position error...',o:['Oscillates, 84.4 min period','Grows steadily','Doubles each hour'],k:0,run:()=>{gen0();sGv.set('err');sGb.set(-3);sAb.set(100)},why:'Schuler tuning: the platform/computed vertical follows the Earth\u2019s curvature, so accelerometer errors swing with an 84.4 min period: R\u00b7b/g \u2248 0.3 NM amplitude, bounded.'}];
  let pi=0;
  function card(){const c=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${x}</button>`).join('')}</div><p class="legend" id="aa-why"></p><button type="button" class="btn" id="aa-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===c.k)x.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    apc.querySelector('#aa-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   apc.querySelector('#aa-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  const gen0=()=>{clr();U.later(()=>agr.scrollIntoView({behavior:'smooth',block:'center'}),150)};
  card();
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();sM.set('align');sL.set(45);sP.set('0');prog=0;moved=0;inAir=false;navLost=false;bat=false};
  const api={
   advLat(){gen0();sGv.set('lat');sL.set(30);asay.innerHTML='From 30\u00b0 to 78\u00b0: the horizontal Earth rate (north signal) shrinks as cos(lat), the heading error from the same gyro bias grows as 1/cos(lat), and alignment takes longer until it is no longer possible near the pole.';L(()=>sL.to(78,3000),500);L(()=>sL.to(30,1500),4800)},
   advErr(){gen0();sGv.set('err');sGb.set(-2);sAb.set(50);asay.innerHTML='Gyro drift 0.01\u00b0/h: the magenta line grows (~0.6 NM/h). The amber accelerometer error only swings with the 84.4 min Schuler period. Blue: an alignment heading error turns into cross-track error that grows with distance flown.'},
   mode(on){if(!on){sGb.set(-2);sAb.set(50);sGv.set('lat')}else advPaint();U.observe(agr,graph)},
   phases(){base();prog=0.2;L(()=>{prog=Math.max(prog,0.9)},1200);L(()=>sP.set('2'),2400);L(()=>sP.set('1'),5000);L(()=>sM.set('nav'),6500)},
   move(){base();prog=0.6;sP.set('1');L(()=>{moved=2},1200)},
   lat(){base();L(()=>sL.to(78,2000),300);L(()=>sL.to(10,1500),3500)},
   att(){base();sP.set('1');prog=1;sM.set('nav');L(()=>{inAir=true;navLost=true},800);L(()=>sM.set('att'),3200)}
  };
  return api;
 }
});
}
