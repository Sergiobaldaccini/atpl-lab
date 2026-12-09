/* 021-02 · Fuselage structure, pressurisation loads, cross-section shape, plug doors, blow-out panels. Indicative values. */
{
const U=ATPL.U;
const PART={skin:'<b>Skin</b>: gives the aerodynamic shape and carries the <b>pressurisation loads as tension</b> (hoop stress), plus shear and torsion in a stressed-skin design.',
 frame:'<b>Frames (formers)</b>: rings that give the fuselage its <b>cross-sectional shape</b>. Pressure <b>bulkheads</b> close the pressurised cabin at the ends.',
 stringer:'<b>Stringers / longerons</b>: run fore and aft. They carry <b>longitudinal</b> (bending) loads and stabilise the skin against buckling under compression. With non-stressed skin, longerons carry the longitudinal loads.'};
ATPL.add({id:'s-fusoliera',subj:'021',sub:'021-02',n:2,
 title:'Fuselage, pressurisation and doors',
 short:'Monocoque vs semi-monocoque, skin, frames, stringers, hoop tension from pressurisation, best cross-section, plug doors, floor blow-out panels',
 weight:'~12%',
 expl:'A transport fuselage is <b>semi-monocoque</b>: a thin <b>skin</b> held in shape by ring <b>frames</b> and stiffened by fore-and-aft <b>stringers</b>. (In a pure monocoque the skin alone carries everything.) When the cabin is pressurised the fuselage is blown up like a balloon: the skin is in <b>tension</b>. A <b>circular</b> section carries this as pure tension; flat sides would bend. Every flight is one <b>pressurisation cycle</b>, a cyclic load that causes fatigue. Doors are <b>plug type</b>: bigger than the opening, so cabin pressure pushes them into the frame and they cannot be opened in flight.',
 traps:[
  {q:'Pressurisation loads on the cylindrical fuselage are carried mainly by the skin, as TENSION.',
   a:'<span class="no">Trap:</span> “stringers”, “ribs”, “spars”, “compression” or “bending”.',
   show:s=>s.press()},
  {q:'Semi-monocoque fuselage = skin + frames + stringers. Stringers support the skin; frames and bulkheads give the cross-section shape.',
   a:'<span class="no">Trap:</span> “skin, spars and ribs” (that is a wing). In a monocoque the skin alone carries the loads.',
   show:s=>s.part('frame')},
  {q:'Circular cross-section = best for pressurisation (pure hoop tension). Flat or square sides bend and need heavy reinforcement.',
   a:'Many fuselages are made of circular arcs (double bubble) for this reason.',
   show:s=>s.shape()},
  {q:'Each pressurisation is a CYCLIC load (fatigue).',
   a:'It is repeated with similar amplitude every flight. <span class="no">Trap:</span> “pressurisation is a dynamic load because it increases mass”.',
   show:s=>s.cycle()},
  {q:'Plug type door: pressure pushes it into the frame. It opens by moving inwards first, then outwards.',
   a:'Features that stop it being opened in flight: plug design, redundant locking, locking operable from inside. A pressurised door is the essential safety feature.',
   show:s=>s.door()},
  {q:'Floor blow-out panels (vents) prevent floor distortion in a rapid decompression.',
   a:'If the cargo hold suddenly loses pressure, the panels open so the pressure on both sides of the floor equalises and the floor (with the control cables inside it) does not collapse.',
   show:s=>s.decomp()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="sf-f" viewBox="0 0 360 200" role="img" aria-label="Fuselage section: tap a part"></svg></div>
  <div class="kv" id="sf-k"></div><p class="say" id="sf-say"></p><div class="ctls" id="sf-c"></div>
  <div class="card"><h3>Plug door</h3><div class="fig"><svg id="sf-d" viewBox="0 0 360 130"></svg></div><p class="say" id="sf-ds"></p><div class="ctls" id="sf-dc"></div></div>`;
  const f=root.querySelector('#sf-f'),k=root.querySelector('#sf-k'),say=root.querySelector('#sf-say');
  let dp=8,SH='circle',cyc=0,decomp=false,msg='';
  function shapePath(sc){if(SH==='circle')return`M${180-70*sc} 95 A${70*sc} ${70*sc} 0 1 1 ${180+70*sc} 95 A${70*sc} ${70*sc} 0 1 1 ${180-70*sc} 95Z`;
   if(SH==='oval')return`M${180-80*sc} 95 A${80*sc} ${58*sc} 0 1 1 ${180+80*sc} 95 A${80*sc} ${58*sc} 0 1 1 ${180-80*sc} 95Z`;
   const r=18;return`M${180-65} ${95-65} h130 v130 h-130Z`}
  function upd(){const bulge=dp/9*(SH==='square'?10:3);let s='';
   s+=`<path data-p="skin" d="${shapePath(1)}" style="fill:var(--card);stroke:var(--ink);stroke-width:5"/>`;
   if(SH==='square')s+=`<path d="M115 30 Q180 ${30-bulge} 245 30 M245 30 Q${245+bulge} 95 245 160 M245 160 Q180 ${160+bulge} 115 160 M115 160 Q${115-bulge} 95 115 30" style="fill:none;stroke:var(--bad);stroke-width:2.5;stroke-dasharray:5 3"/>`;
   s+=`<g data-p="frame"><path d="${shapePath(.9)}" style="fill:none;stroke:var(--hot);stroke-width:4;opacity:.8"/></g>`;
   for(let i=0;i<12;i++){const a=i*Math.PI/6,R=SH==='square'?62:66;const X=180+R*Math.cos(a)*(SH==='oval'?1.15:1),Y=95+R*Math.sin(a)*(SH==='oval'?.85:1);s+=`<g data-p="stringer"><circle cx="${X}" cy="${Y}" r="4.5" style="fill:var(--ip)"/><circle cx="${X}" cy="${Y}" r="10" fill="transparent"/></g>`}
   s+=`<line x1="${SH==='square'?118:115}" y1="118" x2="${SH==='square'?242:245}" y2="118" style="stroke:var(--ink);stroke-width:4"/><text class="lbl2" x="180" y="112" text-anchor="middle">floor</text>`;
   if(decomp)s+=`<rect x="150" y="116" width="16" height="5" style="fill:var(--good)"/><text class="lbl2" x="180" y="136" text-anchor="middle" style="fill:var(--good)">blow-out panels open</text>`;
   if(dp>0)for(let i=0;i<8;i++){const a=i*Math.PI/4,r1=40,r2=40+dp*2.2;s+=`<line x1="${180+r1*Math.cos(a)}" y1="${95+r1*Math.sin(a)*.8}" x2="${180+r2*Math.cos(a)}" y2="${95+r2*Math.sin(a)*.8}" style="stroke:var(--cold);stroke-width:2"/>`}
   s+=`<text class="lbl2" x="10" y="184">orange = frame · purple = stringers</text><text class="lbl2" x="10" y="198">black = skin · blue = cabin pressure</text>`;
   f.innerHTML=s;f.querySelectorAll('[data-p]').forEach(g=>g.addEventListener('click',()=>{msg=PART[g.dataset.p];upd()}));
   const hoop=dp*6.9*1.9/.0016/1000;// MPa: p r / t, r 1.9 m, t 1.6 mm
   k.innerHTML=`<div><small>Pressure differential</small><b>${U.fmtN(dp,1)}<i>psi</i></b></div><div><small>Skin hoop stress</small><b>${SH==='circle'?Math.round(hoop)+'<i>MPa</i>':'+ bending!'}</b></div><div><small>Pressurisation cycles</small><b>${U.fmtN(cyc)}</b></div>`;
   say.innerHTML=msg||(SH==='circle'?'Cabin pressure pushes outwards everywhere: in a circle the skin carries it as <b>pure tension</b> (hoop stress = pressure × radius ÷ thickness).':'<span class="no">Non-circular section:</span> the flat parts are pushed outwards and <b>bend</b>, so they need much heavier frames and stiffeners.')}
  const c=root.querySelector('#sf-c');
  const sP=U.slider(c,{label:'Cabin pressure differential',min:0,max:9,step:.1,val:dp,fmt:v=>U.fmtN(v,1)+' psi',on:v=>{dp=v;msg='';upd()}});
  const sS=U.seg(c,{label:'Cross-section',opts:[['circle','Circular'],['oval','Oval'],['square','Square']],val:SH,on:v=>{SH=v;msg='';upd()}});
  const bc=document.createElement('div');bc.className='seg';bc.innerHTML='<button type="button" class="btn" id="sf-cy">Fly one flight (1 cycle)</button><button type="button" class="btn red" id="sf-dc0">Rapid decompression in hold</button>';c.appendChild(bc);
  bc.querySelector('#sf-cy').addEventListener('click',()=>api.cycle());bc.querySelector('#sf-dc0').addEventListener('click',()=>api.decomp());
  upd();
  /* door */
  const ds=root.querySelector('#sf-d'),dt=root.querySelector('#sf-ds');let pos=0,pr=true;
  function door(){let s=`<rect x="140" y="10" width="14" height="110" style="fill:var(--ink)"/><rect x="206" y="10" width="14" height="110" style="fill:var(--ink)"/><text class="lbl2" x="60" y="20">cabin (inside)</text><text class="lbl2" x="250" y="20">outside</text>`;
   const x=pos<1?150-pos*40:110+(pos-1)*160;s+=`<rect x="${x}" y="22" width="60" height="86" rx="4" style="fill:var(--hot);opacity:.85"/><rect x="${x+56}" y="30" width="8" height="10" style="fill:var(--ink)"/><rect x="${x+56}" y="90" width="8" height="10" style="fill:var(--ink)"/>`;
   if(pr)for(let i=0;i<4;i++)s+=`<line x1="${x-24}" y1="${36+i*20}" x2="${x-4}" y2="${36+i*20}" style="stroke:var(--cold);stroke-width:2.5"/><path d="M${x-4} ${36+i*20} l-7 -4 v8z" style="fill:var(--cold)"/>`;
   ds.innerHTML=s;dt.innerHTML=pr&&pos>0?'<span class="no">Pressurised:</span> the cabin pressure presses the door against its stops, so it cannot move inwards and cannot be opened.':pos>=1?'Unpressurised: the door moves <b>inwards</b> first, then turns and swings <b>outwards</b>.':'Plug door: larger than the opening, held against stops on the frame by cabin pressure.'}
  const sDP=U.seg(root.querySelector('#sf-dc'),{label:'Cabin',opts:[['1','Pressurised'],['0','Depressurised']],val:'1',on:v=>{pr=v==='1';door()}});
  const ob=document.createElement('button');ob.type='button';ob.className='btn';ob.textContent='Try to open the door';root.querySelector('#sf-dc').appendChild(ob);
  ob.addEventListener('click',()=>{if(pr){pos=.05;door();U.later(()=>{pos=0;door()},900)}else U.tween(0,2,2500,v=>{pos=v;door()},()=>U.later(()=>{pos=0;door()},1500))});
  door();
  const api={
   press(){msg='';sS.set('circle');sP.set(0);U.later(()=>sP.to(8.6,2000),400)},
   part(p){msg=PART[p];upd()},
   shape(){msg='';sP.set(8);sS.set('circle');U.later(()=>sS.set('square'),1500)},
   cycle(){msg='';U.tween(0,8.6,900,v=>{dp=v;sP.set(v,false);upd()},()=>U.later(()=>U.tween(8.6,0,900,v=>{dp=v;sP.set(v,false);upd()},()=>{cyc++;upd()}),600))},
   door(){sDP.set('1');U.later(()=>ds.scrollIntoView({behavior:'smooth',block:'center'}),300);U.later(()=>ob.click(),900);U.later(()=>sDP.set('0'),2500);U.later(()=>ob.click(),3200)},
   decomp(){msg='';decomp=false;sS.set('circle');sP.set(8);U.later(()=>{decomp=true;msg='Rapid decompression in the cargo hold: the <b>floor blow-out panels</b> open so the pressure equalises across the floor; it does not collapse.';upd();U.later(()=>{decomp=false;msg='';upd()},4000)},800)}
  };
  return api;
 }
});
}
