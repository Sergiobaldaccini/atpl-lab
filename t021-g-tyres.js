/* 021-04 · Tyres: inflation and wear pattern, hydroplaning speed 9·√p, creep and creep marks, walk-around
   damage (bulge, exposed carcass, cuts), retreading, ply rating. Indicative values. */
{
const U=ATPL.U;
const DEF={
 none:['No defect','Serviceable.','ok'],
 cut:['Small cut in the tread, within limits','Acceptable if within the maintenance limits (depth/length) and no cords showing.','ok'],
 obj:['Foreign object embedded in the tread','Must be reported/assessed: it is removed and the damage measured against limits. Never just ignored.','warn'],
 bulge:['Bulge on the sidewall','Sign of ply separation inside the carcass: tyre replaced before the next flight.','bad'],
 carcass:['Tread detached, carcass (cords) exposed','Tyre replaced before the next flight.','bad'],
 worn:['Tread worn down to the limit','Tyre removed; if the carcass is sound it can be retreaded, several times.','warn'],
 creep:['Creep marks out of line','The tyre has slipped round on the rim. Small creep is normal; beyond the limit the tyre (and valve/tube) must be checked.','warn']};
ATPL.add({id:'g-tyres',subj:'021',sub:'021-04',n:7,
 title:'Tyres: pressure, wear, hydroplaning, creep, damage',
 short:'Under-inflation wears the shoulders and lowers the hydroplaning speed (9√p), over-inflation wears the centre; creep marks; bulges and exposed cords = replace; retreading; ply rating',
 weight:'~10%',
 expl:'Tyre pressure decides the shape of the footprint. <b>Under-inflated</b>: the tyre flattens, the <b>shoulders</b> carry the load and wear out, the sidewalls flex and heat up, and the tyre <b>hydroplanes at a lower speed</b>. <b>Over-inflated</b>: it rides on the <b>centre</b> of the tread, wears there and grips less. A rule of thumb for the dynamic hydroplaning speed is <b>9 × √(tyre pressure in psi)</b> knots (about 7.7 × √p for a tyre that is not yet turning at touchdown). Tyres also <b>creep</b> (slowly rotate on the rim): paint <b>creep marks</b> on tyre and rim show it on the walk-around, together with cuts, embedded objects, <b>bulges</b> and <b>exposed cords</b>.',
 traps:[
  {q:'Under-inflated tyre: increased wear at the SHOULDERS, more heat, and a LOWER hydroplaning speed.',
   a:'<span class="no">Trap:</span> “higher hydroplaning speed” or “reduced shoulder wear”. Over-inflation wears the centre of the tread.',
   show:s=>s.infl(70)},
  {q:'Dynamic hydroplaning speed ≈ 9·√p (kt, p in psi).',
   a:'200 psi → about 127 kt; 36 psi light-aircraft tyre → 54 kt. Pressure is the only variable in the rule of thumb.',
   show:s=>s.infl(100)},
  {q:'Creep: the circumferential movement (slip) of the tyre relative to the wheel rim. Checked with creep marks on the walk-around.',
   a:'Not a pressure change with temperature.',
   show:s=>s.defect('creep')},
  {q:'Replace before the next flight: a bulge on the sidewall, tread detached with the carcass exposed. A small cut within limits is acceptable.',
   a:'Measuring tread depth and pressure with instruments is maintenance work; the pilot’s walk-around is visual (cuts, objects, bulges, creep marks, obvious under-inflation).',
   show:s=>s.defect('bulge')},
  {q:'Worn tread: the tyre can be retreaded, usually several times, as long as the carcass is sound.',
   a:'<span class="no">Trap:</span> “can never be retreaded”.',
   show:s=>s.defect('worn')},
  {q:'Ply rating: an index of the tyre’s strength (load capacity), not the actual number of plies.',
   a:'A higher ply rating means a stronger tyre that can carry more load at its rated pressure.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ty-f" viewBox="0 0 360 200" role="img" aria-label="Tyre cross-section and footprint"></svg></div>
  <div class="kv" id="ty-k"></div><p class="say" id="ty-say"></p><div class="ctls" id="ty-c"></div>`;
  const f=root.querySelector('#ty-f'),k=root.querySelector('#ty-k'),say=root.querySelector('#ty-say');
  let nom=200,inf=100,def='none';
  function draw(){
   const p=nom*inf/100,vp=9*Math.sqrt(p),vp2=7.7*Math.sqrt(p);
   const under=inf<90,over=inf>110;const fl=Math.max(-1,Math.min(1,(100-inf)/40));
   let s='';
   // cross-section
   const cx=100,top=30,w=110+fl*24,h=120-fl*22;
   s+=`<path d="M${cx-38} ${top+h} Q${cx-w/2} ${top+h*.6} ${cx-w/2+10} ${top+14} Q${cx} ${top-6+fl*6} ${cx+w/2-10} ${top+14} Q${cx+w/2} ${top+h*.6} ${cx+38} ${top+h}" style="fill:var(--card);stroke:var(--ink);stroke-width:4"/>`;
   s+=`<rect x="${cx-40}" y="${top+h}" width="80" height="14" style="fill:var(--mute)"/><text class="lbl2" x="${cx}" y="${top+h+30}" text-anchor="middle">rim</text><text class="lbl2" x="${cx}" y="18" text-anchor="middle">cross-section</text>`;
   // footprint & wear
   const fx=270,fy=100,fw=60+fl*20,fh=70+fl*30;
   s+=`<text class="lbl2" x="${fx}" y="18" text-anchor="middle">footprint · wear</text><rect x="${fx-fw/2}" y="${fy-fh/2}" width="${fw}" height="${fh}" rx="${fw/3}" style="fill:var(--card);stroke:var(--ink)"/>`;
   for(let i=0;i<5;i++){const x=fx-fw/2+fw*(i+.5)/5;const sh=i===0||i===4;const wr=under?(sh?.9:.2):over?(i===2?.9:i===1||i===3?.4:.1):.3;s+=`<rect x="${x-4}" y="${fy-fh/2+6}" width="8" height="${fh-12}" style="fill:var(--hot);opacity:${wr}"/>`}
   s+=`<text class="lbl2" x="${fx}" y="${fy+fh/2+16}" text-anchor="middle">${under?'shoulders wear':over?'centre wears':'even wear'}</text>`;
   // defect overlay
   const d=DEF[def];
   if(def==='bulge')s+=`<circle cx="${cx-w/2+6}" cy="${top+h*.5}" r="12" style="fill:var(--bad);opacity:.8"/>`;
   if(def==='carcass')s+=`<path d="M${cx-24} ${top+4} h48" style="stroke:var(--bad);stroke-width:8"/><path d="M${cx-20} ${top+4} l6 6 l6 -6 l6 6 l6 -6 l6 6 l6 -6" style="fill:none;stroke:var(--ink);stroke-width:1.5"/>`;
   if(def==='cut')s+=`<line x1="${cx-4}" y1="${top+2}" x2="${cx+6}" y2="${top+8}" style="stroke:var(--bad);stroke-width:3"/>`;
   if(def==='obj')s+=`<path d="M${cx+8} ${top-4} l4 12 l4 -12z" style="fill:var(--bad)"/>`;
   if(def==='worn')s+=`<rect x="${cx-30}" y="${top+2}" width="60" height="6" style="fill:var(--bg)"/>`;
   if(def==='creep'||def==='none'){const off=def==='creep'?16:0;s+=`<rect x="${cx-3+off}" y="${top+h-20}" width="6" height="16" style="fill:#e0322a"/><rect x="${cx-3}" y="${top+h}" width="6" height="14" style="fill:#e0322a"/><text class="lbl2" x="${cx+44}" y="${top+h+10}">creep marks</text>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>Pressure</small><b class="${under||over?'dn':''}">${Math.round(p)}<i>psi</i></b></div><div><small>Hydroplaning 9√p</small><b>${Math.round(vp)}<i>kt</i></b></div><div><small>Non-rotating 7.7√p</small><b>${Math.round(vp2)}<i>kt</i></b></div>`;
   say.innerHTML=(def!=='none'?`<b>${d[0]}</b>: <span class="${d[2]==='bad'?'no':''}">${d[1]}</span><br>`:'')+(under?'<span class="no">Under-inflated</span>: shoulders carry the load and wear, sidewalls overheat, hydroplaning starts at a <b>lower</b> speed.':over?'Over-inflated: smaller footprint, centre of the tread wears, less grip.':'Correct pressure: even wear.')}
  const c=root.querySelector('#ty-c');
  const sN=U.seg(c,{label:'Aircraft',opts:[['200','Jet main tyre (200 psi)'],['36','Light aircraft (36 psi)']],val:'200',on:v=>{nom=+v}});
  const sI=U.slider(c,{label:'Inflation (% of correct pressure)',min:50,max:140,step:5,val:inf,fmt:v=>v+' %',on:v=>{inf=v}});
  const sD=U.seg(c,{label:'Walk-around finding',opts:Object.entries(DEF).map(([a,b])=>[a,b[0].split(',')[0].replace('Small cut in the tread','Small cut').replace('Foreign object embedded in the tread','Embedded object').replace('Tread worn down to the limit','Tread worn').replace('Tread detached','Carcass exposed').replace('Creep marks out of line','Creep marks').replace('Bulge on the sidewall','Sidewall bulge')]),val:'none',on:v=>{def=v}});
  U.loop(()=>draw());
  return{
   infl(v){sD.set('none');sN.set('200');sI.set(100);U.later(()=>sI.to(v,1500),400)},
   defect(t){sI.set(100);sD.set(t)}
  };
 }
});
}
