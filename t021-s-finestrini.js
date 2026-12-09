/* 021-02 · Flight deck windows and heating, eye reference, composites and sandwich structures, materials. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'s-finestrini',subj:'021',sub:'021-02',n:4,
 title:'Windshields, materials and composites',
 short:'Laminated windshield (glass + vinyl), why it is heated, controller cycling, side windows, eye reference, composites, sandwich panels, firewalls',
 weight:'~12%',
 expl:'An airliner windshield is <b>laminated</b>: layers of toughened glass bonded with <b>vinyl</b> interlayers. A thin conductive coating heats it electrically. The main reason is <b>impact resistance</b>: warm vinyl stays flexible and absorbs a bird strike; cold vinyl becomes brittle. Heating also prevents ice and fog, and it is left on all flight because steady temperature avoids thermal stress. A <b>composite</b> is <b>fibres</b> (carbon, glass, aramid) in a <b>matrix</b> (resin): strong along the fibres, so the layers are oriented to follow the loads. A <b>sandwich</b> panel (two thin skins + light core) is light and very stiff.',
 traps:[
  {q:'Main purpose of windshield heating: impact (bird strike) resistance, by keeping the vinyl interlayer flexible.',
   a:'It also prevents ice and fog. On some aircraft an inoperative windshield heat brings a speed restriction (bird impact). <span class="no">Trap:</span> “cabin temperature”, “scratch resistance”, “only when demisting is insufficient”, “not required above FL360”.',
   show:s=>s.bird()},
  {q:'Windshield heat is used continuously; a controller cycles it on and off to keep the glass within a temperature band.',
   a:'Continuous use reduces thermal gradients that would shorten the life of the panels. Windshield: toughened glass and vinyl layers. Side windows are usually only defogged.',
   show:s=>s.heat()},
  {q:'Composite = fibres in a matrix. Strength depends on fibre direction and can be tailored to the load.',
   a:'Composites give a higher strength-to-weight ratio than metals. <span class="no">Trap:</span> “tensile strength the same in all directions”, “metals chosen for higher strength-to-weight ratio”.',
   show:s=>s.fibre()},
  {q:'Sandwich structures: low mass and high stiffness.',
   a:'Two thin face sheets separated by a light core (honeycomb or foam) are much stiffer than one sheet of the same weight.',
   show:s=>s.sandwich()},
  {q:'Engine firewalls and compartment decking: titanium or stainless steel.',
   a:'They must resist fire; aluminium and composites would not. Joining methods: riveting, bolting, screwing, pinning, welding and adhesive bonding.',
   show:null},
  {q:'Eye reference indicator (two white balls and a red ball): sit so the balls align, to get the designed view outside and of the instruments with minimal head movement.',
   a:'Instruments are arranged to minimise head movement. The correct seating position matters especially in low visibility approaches.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="card" style="margin-top:0"><h3>Heated laminated windshield</h3><div class="fig"><svg id="sv-w" viewBox="0 0 360 170"></svg></div><div class="kv" id="sv-wk"></div><p class="say" id="sv-ws"></p><div class="ctls" id="sv-wc"></div></div>
  <div class="card"><h3>Composite fibre direction</h3><div class="fig"><svg id="sv-c" viewBox="0 0 360 130"></svg></div><div class="kv" id="sv-ck"></div><div class="ctls" id="sv-cc"></div></div>`;
  const w=root.querySelector('#sv-w'),wk=root.querySelector('#sv-wk'),ws=root.querySelector('#sv-ws');let heat=true,oat=-50,T=38,on=true,bird=0,res='';
  function wd(){const layers=[['outer glass',10,'#cfe3f2'],['heating film',2,'#e8a33c'],['vinyl',10,T<10?'#9aa8b6':'#d9c6f0'],['glass',16,'#cfe3f2'],['vinyl',10,T<10?'#9aa8b6':'#d9c6f0'],['inner glass',16,'#cfe3f2']];
   let x=90,s=`<text class="lbl2" x="20" y="20">outside ${oat} °C</text><text class="lbl2" x="340" y="20" text-anchor="end">cockpit</text>`;
   layers.forEach(([n,th,col],i)=>{s+=`<rect x="${x}" y="30" width="${th*2.4}" height="110" style="fill:${col}"/>`;x+=th*2.4});s+=`<text class="lbl2" x="10" y="160">layers, out → in: glass · heater · vinyl · glass · vinyl · glass</text>`;
   if(bird){const bx=20+bird*60;s+=`<circle cx="${bx}" cy="80" r="12" style="fill:var(--mute)"/>`;if(res==='pen')s+=`<path d="M90 70 l40 6 l30 -8 l60 10" style="stroke:var(--bad);stroke-width:3;fill:none"/>`;else if(res==='ok')s+=`<path d="M90 72 q12 8 0 16" style="stroke:var(--good);stroke-width:3;fill:none"/>`}
   s+=`<circle cx="${x+10}" cy="40" r="6" style="fill:${on&&heat?'#e8a33c':'var(--line)'}"/><text class="lbl2" x="${x+20}" y="44">${heat?(on?'heat ON':'heat off (cycling)'):'heat OFF'}</text>`;
   w.innerHTML=s;wk.innerHTML=`<div><small>Glass temperature</small><b class="${T<10?'dn':''}">${Math.round(T)}<i>°C</i></b></div><div><small>Vinyl</small><b style="font-size:17px">${T<10?'stiff, brittle':'flexible'}</b></div><div><small>Bird strike</small><b style="font-size:17px" class="${res==='pen'?'dn':res==='ok'?'up':''}">${res==='pen'?'cracked through':res==='ok'?'absorbed':'—'}</b></div>`;
   ws.innerHTML=res==='pen'?'<span class="no">Cold windshield:</span> the vinyl is stiff and cannot stretch to absorb the impact.':res==='ok'?'Warm, flexible vinyl stretches and absorbs the impact energy; the inner layers stay intact.':heat?'Controller keeps the glass between about 35 and 43 °C, switching the heater on and off.':'Heat off: the glass cools towards outside temperature.'}
  const wc=root.querySelector('#sv-wc');
  const sH=U.seg(wc,{label:'Windshield heat',opts:[['1','On'],['0','Off (inoperative)']],val:'1',on:v=>{heat=v==='1';res=''}});
  const sO=U.slider(wc,{label:'Outside air temperature',min:-60,max:20,val:oat,fmt:v=>v+' °C',on:v=>{oat=v}});
  const bb=document.createElement('button');bb.type='button';bb.className='btn red';bb.textContent='Bird strike';bb.addEventListener('click',()=>{res='';U.tween(0,1,600,v=>{bird=v},()=>{res=T<10?'pen':'ok';U.later(()=>{bird=0},2500)})});wc.appendChild(bb);
  U.loop(dt=>{if(heat){if(T<35)on=true;if(T>43)on=false}else on=false;const tg=on?60:oat;T+=(tg-T)*Math.min(1,dt*.25);wd()});
  /* composite */
  const cs=root.querySelector('#sv-c'),ck=root.querySelector('#sv-ck');let ang=0,SW='laminate';
  function cd(){let s='';if(SW==='laminate'){s+=`<defs><clipPath id="cpb"><rect x="40" y="25" width="200" height="80"/></clipPath></defs><rect x="40" y="25" width="200" height="80" style="fill:var(--card);stroke:var(--ink)"/><g clip-path="url(#cpb)"><g transform="rotate(${-ang} 140 65)">`;for(let i=-12;i<=12;i++)s+=`<line x1="-60" y1="${65+i*8}" x2="340" y2="${65+i*8}" style="stroke:var(--hot);stroke-width:2;opacity:.8"/>`;s+=`</g></g>`;
    s+=`<path d="M250 65 h60 M20 65 h-10" style="stroke:var(--ink);stroke-width:4"/><path d="M314 65 l-10 -6 v12z" style="fill:var(--ink)"/><text class="lbl2" x="300" y="56" text-anchor="middle">load</text>`;
    const eff=Math.max(.06,Math.cos(ang*Math.PI/180)**4);ck.innerHTML=`<div><small>Fibres vs load</small><b>${ang}°</b></div><div><small>Strength in load direction</small><b class="${eff<.4?'dn':''}">${Math.round(eff*100)}<i>%</i></b></div><div><small>Lesson</small><b style="font-size:15px;white-space:normal">orient fibres along the load</b></div>`}
   else{s+=`<rect x="40" y="30" width="120" height="6" style="fill:var(--ink)"/><text class="lbl2" x="100" y="24" text-anchor="middle">single sheet</text><rect x="200" y="30" width="120" height="3" style="fill:var(--ink)"/><rect x="200" y="33" width="120" height="30" style="fill:#e9d8a6"/><rect x="200" y="63" width="120" height="3" style="fill:var(--ink)"/><text class="lbl2" x="260" y="24" text-anchor="middle">sandwich (same mass)</text>`;
    for(let i=0;i<8;i++)s+=`<path d="M${204+i*15} 33 l7 7 v16 l-7 7" style="fill:none;stroke:#b89c4a"/>`;
    s+=`<text class="lbl2" x="100" y="110" text-anchor="middle">bends a lot</text><text class="lbl2" x="260" y="110" text-anchor="middle">about 30× stiffer</text>`;
    ck.innerHTML=`<div><small>Mass</small><b style="font-size:18px">same</b></div><div><small>Stiffness</small><b style="font-size:18px" class="up">much higher</b></div><div><small>Core</small><b style="font-size:16px">honeycomb / foam</b></div>`}
   cs.innerHTML=s}
  const cc=root.querySelector('#sv-cc');
  const sW=U.seg(cc,{opts:[['laminate','Fibre direction'],['sandwich','Sandwich panel']],val:SW,on:v=>{SW=v;cd()}});
  const sA=U.slider(cc,{label:'Fibre angle to the load',min:0,max:90,step:5,val:0,fmt:v=>v+'°',on:v=>{ang=v;cd()}});cd();
  const sc=el=>U.later(()=>el.scrollIntoView({behavior:'smooth',block:'center'}),300);
  return{
   bird(){sH.set('0');sO.set(-50);T=-35;U.later(()=>bb.click(),800);U.later(()=>{sH.set('1');T=40},4200);U.later(()=>bb.click(),4800)},
   heat(){sH.set('1');sO.set(-50)},
   fibre(){sW.set('laminate');sA.set(0);U.later(()=>sA.to(90,2500),400);sc(cs)},
   sandwich(){sW.set('sandwich');sc(cs)}
  };
 }
});
}
