/* 021-09-01 \u00b7 Ohm's law, series/parallel resistors, power, short circuit. Water-pipe picture of a circuit:
   source pushes charge (V), resistors restrict (R), flow = current (I), heat = I^2 R. */
{
const U=ATPL.U;
ATPL.add({id:'e-ohm',subj:'021',sub:'021-09-01',n:1,
 title:'Ohm\u2019s law, series and parallel, power, short circuit',
 short:'I = U / R; parallel resistance is smaller than the smallest resistor; a short circuit means low resistance, high current, heat; units V, A, \u03a9, W, Hz',
 weight:'~20%',
 expl:'Think of a circuit as water in pipes. The <b>voltage</b> (symbol U, in <b>volts</b>) is the push: a potential difference between two points. The <b>current</b> (I, in <b>amperes</b>) is how much charge flows per second. The <b>resistance</b> (R, in <b>ohms</b>) is how narrow the pipe is. <b>Ohm\u2019s law</b>: I = U / R, so current is proportional to voltage. Resistors in <b>series</b> add up; in <b>parallel</b> you open extra paths, so the total resistance is <b>smaller than the smallest one</b>. <b>Power</b> (watts) is energy per second: P = U \u00d7 I, and the heat in a wire is I\u00b2R. A <b>short circuit</b> (worn insulation) is a path with almost no resistance: the current soars and the wire heats up.',
 traps:[
  {q:'Ohm\u2019s law: the current through a resistor is directly proportional to the voltage across it (I = U / R).',
   a:'<span class="no">Trap:</span> \u201ccurrent proportional to resistance\u201d or \u201cinversely proportional to voltage\u201d. Raise the voltage: the current follows in proportion.',
   show:s=>s.volt()},
  {q:'Parallel resistors: 1/Req = 1/R1 + 1/R2, and Req is always less than the smallest individual resistance. Series: Req = R1 + R2.',
   a:'20 \u03a9 and 30 \u03a9 in parallel give 12 \u03a9, less than 20.',
   show:s=>s.par()},
  {q:'Short circuit (e.g. poor insulation): resistance decreases, so current increases and the wiring overheats: fire risk.',
   a:'<span class="no">Trap:</span> \u201cresistance increases\u201d, \u201ccurrent decreases\u201d. Same for a faulty load with lower resistance than rated: more amps, more heat.',
   show:s=>s.short()},
  {q:'Units: voltage U in volts (V), current I in amperes (A), resistance in ohms (\u03a9), power in watts (W), energy in joules (J), frequency in hertz (Hz = cycles per second).',
   a:'<span class="no">Trap:</span> I in volts, AC measured in RPM, frequency in cycles per minute.',
   show:s=>s.volt()},
  {q:'Power is the rate of doing work: P = E / t = U \u00d7 I (= I\u00b2R).',
   a:'Not \u201cvoltage \u00d7 current \u00d7 time\u201d (that is energy) and not the joule (unit of energy).',
   show:s=>s.power()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="oh-f" viewBox="0 0 360 200" role="img" aria-label="Circuit"></svg></div>
  <div class="kv" id="oh-k"></div><p class="say" id="oh-say"></p><div class="ctls" id="oh-c"></div>`;
  const f=root.querySelector('#oh-f'),k=root.querySelector('#oh-k'),say=root.querySelector('#oh-say');
  let V=28,R1=20,R2=30,cfg='ser',sh=false,ph=0,heat=0;
  const req=()=>sh?.05:cfg==='ser'?R1+R2:cfg==='one'?R1:1/(1/R1+1/R2);
  function step(dt){const I=V/req();heat+=((Math.min(1,I*I*.002))-heat)*Math.min(1,dt*1.5)}
  function draw(){const Rq=req(),I=V/Rq,P=V*I;let s='';
   const wc=heat>.6?'var(--bad)':heat>.25?'var(--hot)':'var(--ink)';
   s+=`<rect x="30" y="70" width="24" height="60" rx="3" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl" x="42" y="62" text-anchor="middle">${V} V</text><line x1="36" x2="48" y1="88" y2="88" style="stroke:var(--ink);stroke-width:3"/><line x1="39" x2="45" y1="96" y2="96" style="stroke:var(--ink);stroke-width:3"/>`;
   s+=`<path d="M42 70 V30 H150 M270 30 H320 V170 H42 V130${cfg==='par'?'':' M150 30 H270'}" style="fill:none;stroke:${wc};stroke-width:${3+heat*4}"/>`;
   const res=(x,y,lab,vert)=>vert?`<rect x="${x-9}" y="${y-22}" width="18" height="44" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="${x+14}" y="${y+4}">${lab}</text>`:`<rect x="${x-22}" y="${y-9}" width="44" height="18" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="${x}" y="${y-14}" text-anchor="middle">${lab}</text>`;
   if(cfg==='ser'){s+=res(140,30,'R1 '+R1+' \u03a9')+res(240,30,'R2 '+R2+' \u03a9')}
   else if(cfg==='one'){s+=res(190,30,'R1 '+R1+' \u03a9')}
   else{s+=`<path d="M150 30 V12 H270 V30 M150 30 V52 H270 V30" style="fill:none;stroke:${wc};stroke-width:3"/>`+res(210,12,'')+res(210,52,'')+`<text class="lbl2" x="144" y="16" text-anchor="end">R1 ${R1} \u03a9</text><text class="lbl2" x="144" y="60" text-anchor="end">R2 ${R2} \u03a9</text>`}
   if(sh)s+=`<path d="M100 30 C110 90 110 120 100 170" style="fill:none;stroke:var(--bad);stroke-width:4;stroke-dasharray:6 3"/><text class="lbl" x="112" y="110" style="fill:var(--bad)">chafed insulation: short</text>`;
   const n=8,sp=Math.min(3,I/3);for(let i=0;i<n;i++){const t=((ph*sp*.15+i/n)%1);const L=2*(278+140),d=t*L;let x,y;
    if(d<278){x=42+d;y=30}else if(d<418){x=320;y=30+d-278}else if(d<696){x=320-(d-418);y=170}else{x=42;y=170-(d-696)}
    if(!(x===42&&y>70&&y<130))s+=`<circle cx="${x}" cy="${y}" r="3" style="fill:var(--cold)"/>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>Total R</small><b>${Rq<1?Rq.toFixed(2):Rq.toFixed(1)}<i>\u03a9</i></b></div><div><small>Current I = U/R</small><b class="${I>20?'dn':''}">${I<10?I.toFixed(2):U.fmtN(I)}<i>A</i></b></div><div><small>Power U\u00d7I</small><b class="${P>1000?'dn':''}">${U.fmtN(P)}<i>W</i></b></div>`;
   let m=sh?'<span class="no">Short circuit</span>: the current bypasses the loads through almost zero resistance. Current and I\u00b2R heating soar: the wire glows, the protection must trip.'
    :cfg==='par'?`Parallel: two paths, so ${R1} and ${R2} \u03a9 make only <b>${Rq.toFixed(1)} \u03a9</b>, less than the smaller one. More current flows.`
    :cfg==='ser'?`Series: one path, the resistances add: ${R1} + ${R2} = <b>${Rq} \u03a9</b>.`:'One resistor: I = U / R.';
   say.innerHTML=m}
  const c=root.querySelector('#oh-c');
  const sC=U.seg(c,{label:'Connection',opts:[['one','R1 only'],['ser','Series'],['par','Parallel']],val:cfg,on:v=>{cfg=v}});
  const sV=U.slider(c,{label:'Source voltage U',min:0,max:115,step:1,val:V,fmt:v=>v+' V',on:v=>{V=v}});
  const s1=U.slider(c,{label:'R1',min:5,max:100,step:1,val:R1,fmt:v=>v+' \u03a9',on:v=>{R1=v}});
  const s2=U.slider(c,{label:'R2',min:5,max:100,step:1,val:R2,fmt:v=>v+' \u03a9',on:v=>{R2=v}});
  const sS=U.seg(c,{label:'Insulation',opts:[['0','Intact'],['1','Chafed (short)']],val:'0',on:v=>{sh=v==='1'}});
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();sS.set('0')};
  return{
   volt(){base();sC.set('one');s1.set(20);sV.set(10);L(()=>sV.to(100,3000),800)},
   par(){base();s1.set(20);s2.set(30);sV.set(28);sC.set('ser');L(()=>sC.set('par'),2500)},
   short(){base();sC.set('ser');sV.set(28);L(()=>sS.set('1'),1500)},
   power(){base();sC.set('one');s1.set(10);sV.set(28);L(()=>sV.to(115,2500),800)}
  };
 }
});
}
