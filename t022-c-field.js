/* 022-03-01 \u00b7 Earth's magnetic field: dipole model tan(dip) = 2 tan(magnetic latitude); total field F, H = F cos dip,
   Z = F sin dip; dip 0 at the magnetic equator, 90 at the magnetic poles; H (directive force) maximum at the equator,
   ~0 at the poles; variation = angle true N -> magnetic N; poles wander -> annual change; bar magnet basics. Indicative. */
{
const U=ATPL.U;
ATPL.add({id:'c-field',subj:'022',sub:'022-03-01',n:1,
 title:'Earth\u2019s magnetic field: dip, H and Z, variation',
 short:'Dip 0\u00b0 at the magnetic equator, 90\u00b0 at the magnetic poles; the horizontal component H (directive force) is strongest at the equator and vanishes at the poles; variation = true vs magnetic north',
 weight:'~30%',
 expl:'The Earth behaves like a big <b>bar magnet</b>. Its field lines leave the southern hemisphere, run north and plunge into the ground near the <b>north magnetic pole</b> (in northern Canada). A free needle lines up with the field: the angle it makes with the horizontal is the <b>dip (inclination)</b>. Split the field into a <b>horizontal component H</b>, which turns the needle towards magnetic north (the <b>directive force</b>), and a <b>vertical component Z</b>, which only tilts it. At the magnetic equator the field is all H; at the poles it is all Z, so a compass has nothing to point with. <b>Variation</b> is the angle between true north and magnetic north.',
 traps:[
  {q:'Dip is the angle between the field (a free needle) and the local HORIZONTAL: 0\u00b0 at the magnetic equator, 90\u00b0 at the magnetic poles (north and south). Lines joining equal dip are isoclinals; magnetic latitude = equal dip.',
   a:'<span class="no">Trap:</span> \u201cangle with the vertical\u201d. At a magnetic pole a free needle stands vertical.',
   show:s=>s.dip()},
  {q:'H (directive force) is maximum at the magnetic equator and decreases towards the poles; Z and dip increase. Near a magnetic pole H is too weak: the compass tries to align with the vertical field and becomes unusable. Best use: about midway or near the equator, not at the poles.',
   a:'<span class="no">Trap:</span> \u201cunreliable because variation is large\u201d or \u201cbecause true and magnetic poles coincide\u201d. The reason is the weak horizontal component. H is about the same at 50\u00b0N and 50\u00b0S.',
   show:s=>s.h()},
  {q:'Magnetic north at a place = the direction of H there (the magnetic meridian). Variation = angle between true north and magnetic north (isogonals; agonic line = zero). The poles wander slowly (up to tens of km per year), so charted variation changes every year, up or down depending on the place.',
   a:'Variation 20\u00b0W: magnetic heading = true + 20 (true 095 \u2192 115 M). \u201cWest is best, East is least\u201d going from true to magnetic.',
   show:s=>s.vari()},
  {q:'Bar magnet: like poles repel, unlike poles attract; a north or south pole can never exist alone; the field is strongest near the ends; the force falls with the square of the distance. The north-seeking end of a compass points to the north magnetic pole, which is magnetically a SOUTH pole.',
   a:'An electromagnet is made by an electric current flowing through a coil (usually around soft iron).',
   show:s=>s.dip()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="cf-f" viewBox="0 0 360 210" role="img" aria-label="Earth magnetic field"></svg></div>
  <div class="kv" id="cf-k"></div><p class="say" id="cf-say"></p><div class="ctls" id="cf-c"></div>`;
  const f=root.querySelector('#cf-f'),k=root.querySelector('#cf-k'),say=root.querySelector('#cf-say');
  let lat=45,vari=0;
  function draw(){const dip=Math.atan(2*Math.tan(lat*Math.PI/180)),F=Math.sqrt(1+3*Math.sin(lat*Math.PI/180)**2)/2,H=F*Math.cos(dip),Z=F*Math.sin(dip);
   let s='';const cx=90,cy=105,R=72;
   s+=`<circle cx="${cx}" cy="${cy}" r="${R}" style="fill:var(--card);stroke:var(--cold);stroke-width:2"/>`;
   for(let i=-2;i<=2;i++){if(!i)continue;const w=Math.abs(i)*32;s+=`<path d="M${cx} ${cy-R-18} C${cx+i*w} ${cy-R+10} ${cx+i*w} ${cy+R-10} ${cx} ${cy+R+18}" style="fill:none;stroke:var(--mute);stroke-width:1;stroke-dasharray:3 3"/>`}
   s+=`<path d="M${cx-R} ${cy} H${cx+R}" style="stroke:var(--line);stroke-width:1.5"/><text class="lbl2" x="${cx+R-2}" y="${cy-4}" text-anchor="end">mag. equator</text><text class="lbl" x="${cx}" y="${cy-R-22}" text-anchor="middle">N mag. pole</text>`;
   const a=lat*Math.PI/180,px=cx+R*Math.cos(a),py=cy-R*Math.sin(a);
   s+=`<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6" style="fill:var(--hot)"/>`;
   // local view: horizon + dip needle + H/Z vectors
   const lx=250,ly=80,L=70,sc=90;
   s+=`<text class="lbl2" x="${lx-90}" y="16">at your position (side view, facing north)</text><path d="M${lx-90} ${ly} H${lx+95}" style="stroke:var(--ink);stroke-width:1.5"/><text class="lbl2" x="${lx+95}" y="${ly-4}" text-anchor="end">horizontal</text>`;
   const nx=Math.cos(dip)*L,ny=Math.sin(dip)*L;
   s+=`<path d="M${lx-nx} ${ly-ny} L${lx+nx} ${ly+ny}" style="stroke:var(--bad);stroke-width:6;stroke-linecap:round"/><path d="M${lx-nx} ${ly-ny} L${lx} ${ly}" style="stroke:var(--cold);stroke-width:6;stroke-linecap:round"/><circle cx="${lx}" cy="${ly}" r="4" style="fill:var(--ink)"/>`;
   s+=`<text class="lbl" x="${lx+nx+4}" y="${ly+ny+4}" style="fill:var(--bad)">N</text>`;
   const bx=lx-80,by=170;s+=`<path d="M${bx} ${by} h${(H*sc).toFixed(1)}" style="stroke:var(--good);stroke-width:8"/><text class="lbl" x="${bx}" y="${by+20}" style="fill:var(--good)">H (directive) ${(H*100).toFixed(0)}%</text>`;
   s+=`<path d="M${lx+70} ${by-60} v${(Z*sc*.66).toFixed(1)}" style="stroke:var(--ip);stroke-width:8"/><text class="lbl" x="${lx+60}" y="${by+20}" style="fill:var(--ip)" text-anchor="middle">Z ${(Z*100).toFixed(0)}%</text>`;
   s+=`<path d="M${lx+20} ${ly} A20 20 0 0 1 ${(lx+20*Math.cos(dip)).toFixed(1)} ${(ly+20*Math.sin(dip)).toFixed(1)}" style="fill:none;stroke:var(--hot);stroke-width:2"/><text class="lbl" x="${lx+26}" y="${ly+18}" style="fill:var(--hot)">dip ${Math.round(dip*180/Math.PI)}\u00b0</text>`;
   f.innerHTML=s;
   const deg=Math.round(Math.abs(dip*180/Math.PI));
   k.innerHTML=`<div><small>Dip</small><b>${deg}<i>\u00b0</i></b></div><div><small>H (relative)</small><b>${(H*100).toFixed(0)}<i>%</i></b></div><div><small>Mag. heading</small><b>${String(((90+vari)%360+360)%360).padStart(3,'0')}<i>\u00b0M</i></b></div>`;
   say.innerHTML=(Math.abs(lat)>=78?`Near the magnetic pole: dip ${deg}\u00b0, H almost zero \u2014 the compass has <b>no directive force</b>. `:Math.abs(lat)<5?`Magnetic equator: dip 0\u00b0, all the field is horizontal \u2014 <b>maximum directive force</b>. `:`Magnetic latitude ${Math.abs(lat)}\u00b0${lat<0?'S':'N'}: dip ${deg}\u00b0. `)+`True heading 090\u00b0, variation ${Math.abs(vari)}\u00b0${vari>0?'W':vari<0?'E':''} \u2192 magnetic ${String(((90+vari)%360+360)%360).padStart(3,'0')}\u00b0.`}
  const c=root.querySelector('#cf-c');
  const sL=U.slider(c,{label:'Magnetic latitude',min:-89,max:89,val:lat,fmt:v=>Math.abs(v)+'\u00b0'+(v<0?'S':v>0?'N':''),on:v=>{lat=v;draw()}});
  const sV=U.slider(c,{label:'Variation (W positive)',min:-30,max:30,val:0,fmt:v=>Math.abs(v)+'\u00b0'+(v>0?'W':v<0?'E':''),on:v=>{vari=v;draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   dip(){clr();sV.set(0);sL.set(0);L(()=>sL.to(89,2500),500)},
   h(){clr();sV.set(0);sL.set(85);L(()=>sL.to(0,2500),500);L(()=>sL.set(-50),3600);L(()=>sL.set(50),5000)},
   vari(){clr();sL.set(45);sV.set(0);L(()=>sV.to(20,1500),400)}
  };
 }
});
}
