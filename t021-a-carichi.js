/* 021-01 · Stress, strain, elastic/plastic deformation, limit and ultimate load, load factor, load types. Indicative aluminium alloy values. */
{
const U=ATPL.U;
const E=70000,SY=300,SU=450;// MPa
ATPL.add({id:'a-carichi',subj:'021',sub:'021-01',n:1,
 title:'Stress, strain and load factor',
 short:'Stress = force/area, strain, elastic vs plastic deformation, limit and ultimate load, load factor in turns, static, dynamic and cyclic loads',
 weight:'~16%',
 expl:'<b>Stress</b> is how hard a material is being pulled or pushed: <b>force ÷ area</b>. <b>Strain</b> is how much it deforms: <b>change in length ÷ original length</b>. Up to the elastic limit the deformation is <b>elastic</b>: remove the load and the part returns to its shape. Beyond it the deformation is <b>plastic</b>: a permanent set remains. The structure is designed for the <b>limit load</b> (the highest load expected in service) without permanent deformation, and for the <b>ultimate load = 1.5 × limit load</b> without breaking. In flight, stress and strain are never zero: they change with every load.',
 traps:[
  {q:'Stress = force ÷ area. Strain = change in length ÷ original length (a measure of deformation).',
   a:'<span class="no">Trap:</span> swapping the two, “force × area”, or “stress and strain are interchangeable”.',
   show:s=>s.load(50,2)},
  {q:'Elastic deformation: temporary, fully reversed when the load is removed. Plastic deformation: permanent.',
   a:'Push the load past the yield point and release it: the bar does not come back to its original length. Damage from excessive stress shows up as plastic deformation (wrinkled skin, popped rivets).',
   show:s=>s.plastic()},
  {q:'Ultimate load = 1.5 × limit load. Limit load = the maximum load expected in service.',
   a:'At limit load: no permanent deformation. Between limit and ultimate: permanent deformation allowed, no failure. <span class="no">Trap:</span> “limit load is 150% of the ultimate”, “they are the same”.',
   show:s=>s.limits()},
  {q:'Stress and strain change in proportion to the forces, and are never zero.',
   a:'Even parked in a hangar the wing hangs under its own weight. A steep level turn raises the load factor (n = 1/cos bank), so both stress and strain increase.',
   show:s=>s.bank(0,60)},
  {q:'Maximum load factor with flaps extended is lower than clean.',
   a:'Typical large aeroplane: +2.5 g clean, +2.0 g with flaps, because the flap structure and its attachments are not as strong. Flying below VA, avoiding steep bank and extreme turbulence reduces the risk of overloading.',
   show:s=>s.flaps()},
  {q:'Load types: static (steady), dynamic (changing: gusts, landing, manoeuvres), cyclic (similar loads repeated: every pressurisation, every flight).',
   a:'Cyclic loads are dynamic and reversible: they cause fatigue. Each pressurisation cycle is a cyclic load. <span class="no">Trap:</span> “dynamic loads only in flight”, “static loads only on the apron”.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ac-f" viewBox="0 0 360 150" role="img" aria-label="Bar under load"></svg></div>
  <div class="graph" style="height:210px"><svg id="ac-g"></svg></div>
  <div class="kv" id="ac-k"></div><p class="say" id="ac-say"></p><div class="ctls" id="ac-c"></div>
  <div class="card"><h3>Load factor in a level turn</h3><div class="bars" id="ac-n"></div><div class="ctls" id="ac-nc"></div></div>`;
  const f=root.querySelector('#ac-f'),g=root.querySelector('#ac-g'),k=root.querySelector('#ac-k'),say=root.querySelector('#ac-say');
  let F=40,A=2,maxS=0,released=false,broken=false;
  const strainOf=s=>s<=SY?s/E:SY/E+.1*((s-SY)/(SU-SY))**2;
  function cur(){const s=released?0:F*1000/(A*100);return s}
  function upd(){let s=cur();if(!released){maxS=Math.max(maxS,s);if(s>=SU)broken=true}
   const perm=maxS>SY?strainOf(maxS)-maxS/E:0;const st=broken?NaN:released?perm:strainOf(s);
   const L=150*(1+(isNaN(st)?0:st)*4);let p=`<rect x="20" y="58" width="10" height="34" style="fill:var(--ink)"/>`;
   if(broken)p+=`<rect x="30" y="66" width="100" height="18" style="fill:var(--mute)"/><rect x="${150}" y="66" width="100" height="18" style="fill:var(--mute)"/><text class="lbl" x="140" y="110" text-anchor="middle" style="fill:var(--bad)">FAILED (ultimate exceeded)</text>`;
   else p+=`<rect x="30" y="66" width="${L}" height="18" rx="2" style="fill:${maxS>SY?'var(--hot)':'var(--cold)'};opacity:.85"/><line x1="${30+L}" y1="75" x2="${30+L+(released?0:20+F/3)}" y2="75" style="stroke:var(--ink);stroke-width:4"/>${released?'':`<text class="lbl" x="${36+L+20+F/3}" y="79">F</text>`}<line x1="180" y1="100" x2="180" y2="110" style="stroke:var(--mute)"/><text class="lbl2" x="180" y="124" text-anchor="middle">original length</text>`;
   f.innerHTML=p;
   k.innerHTML=`<div><small>Stress = F/A</small><b>${broken?'—':Math.round(s)}<i>MPa</i></b></div><div><small>Strain = ΔL/L</small><b>${isNaN(st)?'—':(st*100).toFixed(2)}<i>%</i></b></div><div><small>Deformation</small><b style="font-size:17px" class="${maxS>SY?'dn':''}">${broken?'failure':released?(perm>0?'permanent set':'none (elastic)'):s>SY?'plastic':'elastic'}</b></div>`;
   say.innerHTML=broken?'The stress reached the ultimate strength: the part breaks.':released?(perm>0?'Load removed but the bar stays longer: <b>plastic (permanent) deformation</b>.':'Load removed: the bar is back to its original length: <b>elastic</b>.'):s>SY?'<span class="no">Past the yield (elastic limit):</span> extra deformation is now permanent.':'Elastic region: strain is proportional to stress.';
   graph()}
  function graph(){const W=g.clientWidth,H=g.clientHeight;if(!W)return;const sx=e=>34+(W-44)*e/.12,sy=s=>H-20-(H-34)*s/SU;let d='';for(let s=0;s<=SU;s+=5)d+=`${s?'L':'M'}${sx(strainOf(s)).toFixed(1)} ${sy(s).toFixed(1)}`;
   let t=`<line x1="34" y1="${H-20}" x2="${W-8}" y2="${H-20}" style="stroke:var(--mute)"/><line x1="34" y1="${H-20}" x2="34" y2="8" style="stroke:var(--mute)"/><text class="lbl2" x="38" y="14">stress</text><text class="lbl2" x="${W-8}" y="${H-6}" text-anchor="end">strain →</text>`;
   t+=`<path d="${d}" style="fill:none;stroke:var(--ink);stroke-width:2.4"/><line x1="34" y1="${sy(SY)}" x2="${W-8}" y2="${sy(SY)}" style="stroke:var(--hot);stroke-dasharray:4 4"/><text class="lbl2" x="${W-10}" y="${sy(SY)-4}" text-anchor="end">elastic limit (yield)</text><text class="lbl2" x="${W-10}" y="${sy(SU)+12}" text-anchor="end">ultimate strength</text>`;
   const s=cur();if(!broken){const st=released?(maxS>SY?strainOf(maxS)-maxS/E:0):strainOf(s);t+=`<circle cx="${sx(st)}" cy="${sy(s)}" r="6" style="fill:var(--hot)"/>`;if(released&&maxS>SY)t+=`<line x1="${sx(strainOf(maxS))}" y1="${sy(maxS)}" x2="${sx(st)}" y2="${sy(0)}" style="stroke:var(--hot);stroke-dasharray:3 3"/>`}
   g.innerHTML=t}
  const c=root.querySelector('#ac-c');
  const sF=U.slider(c,{label:'Force',min:0,max:100,val:F,fmt:v=>v+' kN',on:v=>{F=v;released=false;upd()}});
  const sA=U.slider(c,{label:'Cross-section area',min:1,max:5,step:.1,val:A,fmt:v=>U.fmtN(v,1)+' cm²',on:v=>{A=v;released=false;upd()}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn" id="ac-r">Remove the load</button><button type="button" class="btn" id="ac-n0">New bar</button>';c.appendChild(bt);
  bt.querySelector('#ac-r').addEventListener('click',()=>{released=true;upd()});bt.querySelector('#ac-n0').addEventListener('click',()=>{maxS=0;broken=false;released=false;upd()});
  U.observe(g,upd);
  /* load factor */
  const nb=root.querySelector('#ac-n');let bank=30,flaps=false;
  function nf(){const n=1/Math.cos(bank*Math.PI/180),lim=flaps?2:2.5,ult=1.5*lim,mx=4;
   nb.innerHTML=[['Load factor n = 1/cos(bank)',n,'--hot'],[`Limit load factor (${flaps?'flaps':'clean'})`,lim,'--ink'],['Ultimate = 1.5 × limit',ult,'--bad']].map(([t,v,cl])=>`<div class="bar"><span><span>${t}</span><b>${v.toFixed(2)} g</b></span><div><s style="width:${Math.min(100,v/mx*100)}%;background:var(${cl})"></s></div></div>`).join('')+(n>lim?`<p class="say"><span class="no">Above the limit load factor</span> at ${bank}° bank${flaps?' with flaps':''}: risk of permanent deformation.</p>`:'')}
  const nc=root.querySelector('#ac-nc');
  const sB=U.slider(nc,{label:'Bank angle (level turn)',min:0,max:70,val:bank,fmt:v=>v+'°',on:v=>{bank=v;nf()}});
  const sFl=U.seg(nc,{label:'Configuration',opts:[['0','Clean'],['1','Flaps extended']],val:'0',on:v=>{flaps=v==='1';nf()}});nf();
  const fresh=()=>{maxS=0;broken=false;released=false};
  return{
   load(f0,a0){fresh();sA.set(a0);sF.set(0);U.later(()=>sF.to(f0,1500),300)},
   plastic(){fresh();sA.set(2);sF.set(40);U.later(()=>sF.to(75,1800),400);U.later(()=>{released=true;upd()},3000)},
   limits(){U.later(()=>nb.scrollIntoView({behavior:'smooth',block:'center'}),200);sFl.set('0');sB.set(0);U.later(()=>sB.to(66,2500),400)},
   bank(a,b){sFl.set('0');sB.set(a);U.later(()=>sB.to(b,2500),400);U.later(()=>nb.scrollIntoView({behavior:'smooth',block:'center'}),200)},
   flaps(){sB.set(62);sFl.set('0');U.later(()=>sFl.set('1'),1600);U.later(()=>nb.scrollIntoView({behavior:'smooth',block:'center'}),200)}
  };
 }
});
}
