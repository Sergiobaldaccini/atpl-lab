/* 022-13-01/03 EFIS: symbol generator + display units + control panel. PFD layout (speed tape left with trend arrow,
   selected speed, VMO barber pole, V1; attitude + FD bars + FPV; altitude tape right with selected altitude and baro
   setting; V/S scale with ONE pointer; heading scale bottom; FMA top; ILS LOC/GS magenta pointers on scales; radio height;
   TCAS RA on the V/S scale). Colours per AMC 25-11: red = warnings, flight envelope and system limits; amber/yellow =
   cautions, abnormal sources; green = engaged modes; white = armed modes, scales, current data; cyan = sky / selected
   data; magenta = command information, ILS deviation pointers, FD bars; brown = earth. PFD screen failure: automatic
   transfer to the onside ND. LCD vs CRT: LCD lighter, less power and heat; CRT heavy, hot, needs cooling. */
{
const U=ATPL.U;
ATPL.add({id:'ds-pfd',subj:'022',sub:'022-13-03',n:1,
 title:'EFIS PFD: layout, colours, failures',
 short:'Speed tape left, altitude right, one V/S pointer, FMA on top; trend arrow; AMC 25-11 colours; PFD fails \u2192 onside ND',
 weight:'~40%',
 expl:'The <b>Electronic Flight Instrument System (EFIS)</b> is made of a <b>symbol generator</b> (computer), <b>display units</b> and a <b>control panel</b>. The <b>Primary Flight Display (PFD)</b> is the main instrument to fly the aircraft: attitude in the middle, <b>speed tape on the left</b>, <b>altitude tape on the right</b> with the vertical speed beside it, heading at the bottom and the <b>Flight Mode Annunciator (FMA)</b> on top. Colours always mean the same thing: red danger, amber caution, green engaged, white armed, magenta commands. If a PFD screen fails, its picture moves <b>automatically</b> to the same pilot\u2019s ND.',
 traps:[
  {q:'The green speed TREND arrow shows the speed the aircraft will reach in about 10 seconds at the present acceleration. It is not the target speed (that is the selected speed bug).',
   a:'VMO/MMO = red-and-black barber pole at the TOP of the speed tape. V1 is shown on the speed tape. With a Mach target, the bug shows the corresponding IAS.',
   show:s=>s.trend()},
  {q:'The PFD shows: IAS/CAS, attitude, FD bars, flight path vector, altitude with selected altitude and baro setting, vertical speed (ONE pointer), heading, FMA, ILS deviation pointers, radio height, DA/DH, TCAS RA, failure flags.',
   a:'NOT on the PFD: engine parameters, system pages, the navigation map, weather radar. TAS, ground speed and wind are on the ND.',
   show:s=>s.parts()},
  {q:'Colours (AMC 25-11): RED = warnings, flight envelope and system limits; AMBER/YELLOW = cautions, abnormal sources; GREEN = engaged modes; WHITE = armed modes (recommended); CYAN = sky; MAGENTA = command information, ILS deviation pointer; BROWN = earth.',
   a:'Weather radar returns by increasing intensity: green, yellow, red, magenta.',
   show:s=>s.cols()},
  {q:'Captain\u2019s PFD screen fails: the PFD picture is AUTOMATICALLY transferred to the captain\u2019s own ND (onside), not to the copilot\u2019s.',
   a:'Standby instruments use independent sources and must be available without crew action. A failed VOR receiver simply removes its magenta deviation pointer/bar (plus a flag).',
   show:s=>s.fail()},
  {q:'LCD vs CRT: LCDs are lighter, use less power and produce less heat. CRTs are heavy, hot and need active cooling. Modern aircraft use LCDs.',
   a:'The PFD must be in each pilot\u2019s primary field of view and the modes must be easily distinguishable (colour).',
   show:s=>s.parts()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pf-f" viewBox="0 0 360 250" role="img" aria-label="Primary flight display"></svg></div>
  <div class="kv" id="pf-k"></div><p class="say" id="pf-say"></p><div class="ctls" id="pf-c"></div>`;
  const f=root.querySelector('#pf-f'),k=root.querySelector('#pf-k'),say=root.querySelector('#pf-say');
  let ias=250,acc=0,pitch=2,fail=false,hl='',msg='',ph=0,cols=false;
  const C={red:'#ff3b30',amb:'#ffb000',grn:'#2fd35b',wht:'#f2f4f7',cy:'#5fd4ff',mag:'#ff4fd8',brn:'#8a5a2b'};
  function pfd(x0,y0,w,h){let s=`<rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="6" style="fill:#05080c"/>`;
   const cx=x0+w/2,cy=y0+h*0.52,ad=w*0.26;
   s+=`<clipPath id="pfc"><rect x="${cx-ad}" y="${cy-ad*0.95}" width="${2*ad}" height="${ad*1.9}"/></clipPath><g clip-path="url(#pfc)"><rect x="${cx-ad*2}" y="${cy-ad*3+pitch*3}" width="${ad*4}" height="${ad*3}" style="fill:#1d6fa5"/><rect x="${cx-ad*2}" y="${cy+pitch*3}" width="${ad*4}" height="${ad*3}" style="fill:${C.brn}"/></g>`;
   s+=`<path d="M${cx-30} ${cy}h18v5M${cx+30} ${cy}h-18v5" style="fill:none;stroke:#ffd000;stroke-width:3"/><line x1="${cx-26}" y1="${cy-6}" x2="${cx+26}" y2="${cy-6}" style="stroke:${C.mag};stroke-width:2"/><line x1="${cx+4}" y1="${cy-34}" x2="${cx+4}" y2="${cy+34}" style="stroke:${C.mag};stroke-width:2"/>`;
   // speed tape
   const sx=x0+6,sw=w*0.16,st=y0+28,sh=h-62,mid=st+sh/2,ps=1.2;
   s+=`<rect x="${sx}" y="${st}" width="${sw}" height="${sh}" style="fill:#2a3440"/>`;
   for(let v=Math.ceil((ias-60)/20)*20;v<=ias+60;v+=20){const y=mid-(v-ias)*ps;if(y>st+4&&y<st+sh-2)s+=`<text x="${sx+sw-8}" y="${y+4}" text-anchor="end" style="font:600 10px Barlow;fill:#fff">${v}</text>`}
   const vmo=340,yv=mid-(vmo-ias)*ps;if(yv>st)s+=`<rect x="${sx+sw-5}" y="${st}" width="5" height="${Math.max(0,yv-st)}" style="fill:url(#bp)"/>`;
   const tr=acc*10;s+=`<line x1="${sx+sw+2}" y1="${mid}" x2="${sx+sw+2}" y2="${mid-tr*ps}" style="stroke:${C.grn};stroke-width:2.5"/>${Math.abs(tr)>2?`<path d="M${sx+sw-2} ${mid-tr*ps+(tr>0?5:-5)}l4 ${tr>0?-6:6}l4 ${tr>0?6:-6}" style="fill:${C.grn}"/>`:''}`;
   s+=`<path d="M${sx+sw} ${mid-6}l-5 6l5 6" style="fill:#ffd000"/><rect x="${sx}" y="${mid-8}" width="${sw-6}" height="16" style="fill:#000;stroke:#fff"/><text x="${sx+sw-9}" y="${mid+5}" text-anchor="end" style="font:700 12px Barlow;fill:#fff">${Math.round(ias)}</text>`;
   const sel=280,ysel=mid-(sel-ias)*ps;if(ysel>st&&ysel<st+sh)s+=`<path d="M${sx+sw} ${ysel-5}h5v10h-5z" style="fill:${C.cy}"/>`;
   // altitude + VS
   const axx=x0+w-sw-24,ah=sh;s+=`<rect x="${axx}" y="${st}" width="${sw}" height="${ah}" style="fill:#2a3440"/>`;
   [-200,-100,0,100,200].forEach(d=>{const y=mid-d*0.45;s+=`<text x="${axx+4}" y="${y+4}" style="font:600 10px Barlow;fill:#fff">${(15000+d)/100}</text>`});
   s+=`<rect x="${axx}" y="${mid-8}" width="${sw}" height="16" style="fill:#000;stroke:#fff"/><text x="${axx+4}" y="${mid+5}" style="font:700 11px Barlow;fill:#fff">15000</text><text x="${axx}" y="${st-4}" style="font:600 10px Barlow;fill:${C.cy}">16000</text><text x="${axx}" y="${st+ah+12}" style="font:600 10px Barlow;fill:${C.cy}">1013</text>`;
   const vx=x0+w-18;s+=`<rect x="${vx}" y="${st+10}" width="12" height="${ah-20}" style="fill:#2a3440"/><line x1="${vx}" y1="${mid}" x2="${vx+12}" y2="${mid-12}" style="stroke:#fff;stroke-width:2"/>`;
   // FMA
   s+=`<rect x="${x0+4}" y="${y0+4}" width="${w-8}" height="18" style="fill:#0b1118"/>`;
   [['SPEED',C.grn],['VOR',C.grn],['LOC',C.wht],['ALT',C.grn],['G/S',C.wht]].forEach(([t,c],i)=>s+=`<text x="${x0+18+i*(w-28)/5}" y="${y0+17}" style="font:700 10px Barlow;fill:${c}">${t}</text>`);
   // heading + ILS
   s+=`<rect x="${cx-ad}" y="${y0+h-26}" width="${2*ad}" height="20" style="fill:#2a3440"/><text x="${cx}" y="${y0+h-11}" text-anchor="middle" style="font:700 11px Barlow;fill:#fff">272</text>`;
   s+=`<path d="M${cx+14} ${y0+h-36}l5 6l-5 6l-5 -6z" style="fill:${C.mag}"/><path d="M${cx+ad+6} ${cy+10}l5 6l-5 6l-5 -6z" style="fill:${C.mag}"/>`;
   s+=`<text x="${cx}" y="${cy+ad*0.85}" text-anchor="middle" style="font:700 10px Barlow;fill:#fff">RA 2350</text>`;
   return s}
  function draw(dt){ph+=dt;let s=`<defs><pattern id="bp" width="5" height="8" patternUnits="userSpaceOnUse"><rect width="5" height="4" fill="#ff3b30"/><rect y="4" width="5" height="4" fill="#000"/></pattern></defs>`;
   if(!fail){s+=pfd(8,8,214,234);s+=`<rect x="228" y="8" width="124" height="234" rx="6" style="fill:#05080c"/><text x="290" y="125" text-anchor="middle" style="font:600 11px Barlow;fill:#7f8b97">ND</text>`}
   else{s+=`<rect x="8" y="8" width="214" height="234" rx="6" style="fill:#111"/><text x="115" y="125" text-anchor="middle" style="font:700 12px Barlow;fill:#7f8b97">PFD screen failed</text>`;
    s+=`<g transform="translate(228,8) scale(0.58)">${pfd(0,0,214,404)}</g><text x="290" y="236" text-anchor="middle" style="font:600 10px Barlow;fill:${C.amb}">PFD moved to onside ND</text>`}
   if(hl){const bx={trend:[48,30,12,190],fma:[12,12,206,18],vs:[202,40,18,170],alt:[160,36,42,180],spd:[12,36,40,180]}[hl];if(bx&&Math.sin(ph*6)>-0.2&&!fail)s+=`<rect x="${bx[0]}" y="${bx[1]}" width="${bx[2]}" height="${bx[3]}" style="fill:none;stroke:#ffd000;stroke-width:2.5"/>`}
   if(cols){const L=[['red','Warnings, limits'],['amb','Cautions, abnormal'],['grn','Engaged modes'],['wht','Armed modes, scales'],['cy','Sky, selected'],['mag','Commands, ILS ptr']];
    L.forEach(([c,t],i)=>s+=`<rect x="232" y="${20+i*34}" width="116" height="28" rx="4" style="fill:#0b1118"/><circle cx="244" cy="${34+i*34}" r="6" style="fill:${C[c]}"/><text x="256" y="${38+i*34}" style="font:600 10px Barlow;fill:#e8ecf1">${t}</text>`)}
   f.innerHTML=s;
   k.innerHTML=`<div><small>IAS</small><b>${Math.round(ias)}<i>kt</i></b></div><div><small>In 10 s</small><b>${Math.round(ias+acc*10)}<i>kt</i></b></div><div><small>PFD screen</small><b style="color:${fail?'var(--bad)':'var(--good)'}">${fail?'failed':'OK'}</b></div>`;
   say.innerHTML=msg||'Change the acceleration and watch the green trend arrow; fail the PFD screen.'}
  const c=root.querySelector('#pf-c');
  const sI=U.slider(c,{label:'Indicated airspeed',min:150,max:330,step:1,val:250,fmt:v=>Math.round(v)+' kt',on:v=>{ias=v},start:()=>{msg=''}});
  const sA=U.slider(c,{label:'Acceleration',min:-3,max:3,step:0.1,val:0,fmt:v=>(v>0?'+':'')+v.toFixed(1)+' kt/s',on:v=>{acc=v},start:()=>{msg=''}});
  const sF=U.seg(c,{label:'Captain PFD screen',opts:[['ok','Working'],['fail','Failed']],val:'ok',on:v=>{fail=v==='fail'}});
  const sC=U.seg(c,{label:'Colour key',opts:[['off','Hide'],['on','Show']],val:'off',on:v=>{cols=v==='on'}});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{gen++;tm.forEach(clearTimeout);tm=[];msg='';hl=''};
  const base=()=>{clr();sF.set('ok');sC.set('off');sA.set(0);sI.set(250)};
  return{
   trend(){base();hl='trend';L(()=>{sA.set(2.5);msg='Accelerating 2.5 kt/s: the green arrow points to <b>275 kt</b> = speed in about 10 s. The cyan bug is the selected (target) speed.'},400)},
   parts(){base();hl='fma';msg='FMA on top';L(()=>{hl='spd';msg='Speed tape LEFT (IAS, trend, selected speed, barber pole).'},1200);L(()=>{hl='alt';msg='Altitude tape RIGHT with selected altitude (top) and baro setting (bottom).'},2400);L(()=>{hl='vs';msg='Vertical speed: ONE pointer. Engines, systems and the map are NOT on the PFD.'},3600)},
   cols(){base();sC.set('on');msg='Engaged modes green, armed modes white, ILS pointers and FD bars magenta, selected values cyan, limits red.'},
   fail(){base();L(()=>{sF.set('fail');msg='Captain PFD screen fails: the PFD picture moves <b>automatically</b> to the captain\u2019s own ND.'},400)}
  };
 }
});
}
