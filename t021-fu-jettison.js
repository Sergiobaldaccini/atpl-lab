/* 021-08 \u00b7 Fuel jettison (CS 25.1001 logic, automatic stop at preselected mass / standpipe) and
   tail trim tank for in-flight CG control (trim drag) with trapped-fuel aft-CG risk. Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'fu-jettison',subj:'021',sub:'021-08',n:5,
 title:'Fuel jettison and trim tank',
 short:'Jettison when MTOW is far above MLW, to get down to landing mass; tail trim tank moves the CG aft to cut trim drag; trapped trim fuel = aft CG out of limits',
 weight:'~10%',
 expl:'A long-range aeroplane can take off much heavier than it may land. If it must come back soon after take-off, it can pump fuel overboard through <b>jettison (dump) valves</b> and nozzles near the wing tips, down to about the <b>maximum landing mass</b>. The system stops by itself at the mass the crew preselects, and a <b>standpipe</b> in the tank makes sure it can never dump the last reserve. Certification requires a jettison system only when the aeroplane could not meet its approach and landing climb requirements at take-off mass (minus about 15 minutes of fuel), i.e. when <b>MTOW is well above MLW</b>. Some aeroplanes also have a <b>trim tank</b> in the horizontal stabiliser: moving fuel there in cruise shifts the <b>CG aft</b>, the tail needs less download and <b>trim drag</b> falls.',
 traps:[
  {q:'A fuel jettison system is required on aeroplanes whose maximum take-off mass is significantly higher than the maximum landing mass (they could not meet the landing climb requirements otherwise).',
   a:'<span class="no">Trap:</span> \u201cMTOW above 5.7 t\u201d, \u201cmore than 150 seats\u201d, \u201call transport category aeroplanes\u201d.',
   show:s=>s.dump()},
  {q:'The purpose of jettison is to reduce the mass to (about) the maximum landing mass, e.g. engine failure after take-off on a long-haul flight when an immediate landing is not required.',
   a:'It is not for balancing, not for removing unburnt fuel from combustion chambers.',
   show:s=>s.dump()},
  {q:'Jettison stops automatically at the preselected mass, and a standpipe/low-level cut-off always leaves a minimum quantity in the tanks.',
   a:'Keep the valves open: the gauge stops at the reserve and does not go to zero.',
   show:s=>s.lowstop()},
  {q:'Trim tanks are in the tail (horizontal stabiliser or fin) and control the CG position in flight; an aft CG reduces trim drag and fuel burn.',
   a:'<span class="no">Trap:</span> near the CG, in the nose, in the wing tips.',
   show:s=>s.trim()},
  {q:'Main risk of a trim tank: if the fuel is trapped there (transfer failure), the CG can move behind the aft limit as the other tanks empty.',
   a:'Normally the trim fuel is moved forward before landing or automatically on a failure.',
   show:s=>s.trapped()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="jt-f" viewBox="0 0 360 200" role="img" aria-label="Jettison and trim tank"></svg></div>
  <div class="kv" id="jt-k"></div><p class="say" id="jt-say"></p><div class="ctls" id="jt-c"></div><div class="ctls" id="jt-c2"></div>`;
  const f=root.querySelector('#jt-f'),k=root.querySelector('#jt-k'),say=root.querySelector('#jt-say'),c2=root.querySelector('#jt-c2');
  const MTOW=230,MLW=182,ZF=140,RES=7;let mode='dump',fuel=88,dump=false,pre=182,trim=0,trimTgt=0,stuck=false,ph=0;
  // CG model: %MAC
  function cg(){const main=fuel-trim;return (ZF*25+main*20+trim*300)/(ZF+fuel)}
  function step(dt){
   if(mode==='dump'&&dump){const m=ZF+fuel;const minF=RES;if(m>pre+.05&&fuel>minF)fuel=Math.max(minF,Math.max(pre-ZF,fuel-dt*2.5));else dump=false}
   if(mode==='trim'){fuel=Math.max(trim+8,fuel-dt*1.2);if(!stuck)trim+=Math.sign(trimTgt-trim)*Math.min(Math.abs(trimTgt-trim),dt*.6);if(!stuck&&cg()>35.5)trim=Math.max(0,trim-dt*1.5);trim=Math.min(trim,fuel)}}
  function draw(){let s='';const m=ZF+fuel;
   s+=`<path d="M20 100 Q40 80 90 82 L300 86 Q330 88 345 70 L352 70 L350 104 L90 112 Q40 112 20 100Z" style="fill:var(--card);stroke:var(--ink)"/>`;
   s+=`<path d="M300 86 L340 76 L345 92 L300 96Z" style="fill:${trim>0?'#e8d79a':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="348" y="122" text-anchor="end">trim tank (stabiliser)</text>`;
   s+=`<path d="M140 100 L200 160 L230 160 L190 100Z" style="fill:#e8d79a;opacity:${.3+.7*Math.min(1,fuel/100)};stroke:var(--ink)"/><text class="lbl2" x="205" y="176">wing tanks</text>`;
   if(dump&&mode==='dump')for(let i=0;i<10;i++){const t=(ph*.8+i/10)%1;s+=`<circle cx="${226+t*110}" cy="${160+t*30}" r="${1.5+t*3}" style="fill:#e8d79a;opacity:${1-t}"/>`}
   if(mode==='dump')s+=`<text class="lbl2" x="232" y="150">jettison nozzle</text>`;
   // mass bar
   if(mode==='dump'){const X=20,W=320,sc=v=>X+(v-ZF)/(MTOW+10-ZF)*W;
    s+=`<rect x="${X}" y="20" width="${W}" height="16" rx="4" style="fill:var(--line)"/><rect x="${X}" y="20" width="${sc(m)-X}" height="16" rx="4" style="fill:${m>MLW?'var(--hot)':'var(--good)'}"/>`;
    [[MLW,'MLW',10],[MTOW,'MTOW',10],[pre,'preselect',56],[ZF+RES,'min',10]].forEach(([v,l,yy])=>s+=`<line x1="${sc(v)}" x2="${sc(v)}" y1="14" y2="42" style="stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="${Math.max(X+4,sc(v))}" y="${yy}" text-anchor="${sc(v)<X+30?'start':'middle'}">${l}</text>`)}
   else{const X=20,W=320,sc=v=>X+(v-15)/25*W,lim=37;
    s+=`<rect x="${X}" y="20" width="${W}" height="16" rx="4" style="fill:var(--line)"/><rect x="${sc(lim)}" y="20" width="${X+W-sc(lim)}" height="16" style="fill:var(--bad);opacity:.4"/><circle cx="${sc(cg())}" cy="28" r="9" style="fill:${cg()>lim?'var(--bad)':'var(--cold)'}"/><text class="lbl2" x="${sc(lim)}" y="54" text-anchor="middle">aft limit</text><text class="lbl2" x="${X}" y="54">CG fwd</text>`}
   f.innerHTML=s;
   if(mode==='dump')k.innerHTML=`<div><small>Mass</small><b class="${m>MLW?'dn':'up'}">${m.toFixed(1)}<i>t</i></b></div><div><small>Fuel</small><b>${fuel.toFixed(1)}<i>t</i></b></div><div><small>Above MLW</small><b>${Math.max(0,m-MLW).toFixed(1)}<i>t</i></b></div>`;
   else k.innerHTML=`<div><small>CG</small><b class="${cg()>37?'dn':''}">${cg().toFixed(1)}<i>%MAC</i></b></div><div><small>Trim tank</small><b>${trim.toFixed(1)}<i>t</i></b></div><div><small>Trim drag</small><b>${cg()>31?'low':cg()>27?'medium':'high'}</b></div>`;
   let msg='';
   if(mode==='dump')msg=dump?'Jettison valves open: about 2.5 t/min going overboard through the nozzles.':m>MLW+.1?`Mass ${m.toFixed(0)} t is above MLW ${MLW} t: an overweight landing would be needed. Open the jettison valves.`:fuel<=RES+.01?'<b>Stopped by the standpipe</b>: the minimum fuel can never be jettisoned.':'Jettison stopped automatically at the preselected mass.';
   else msg=!stuck&&cg()>35?'CG approaching the aft limit: the system automatically pumps trim fuel <b>forward</b>.':stuck&&cg()>37?'<span class="no">Trim fuel trapped</span>: as the wing fuel burns, the CG moves behind the <b>aft limit</b>.':trim>.5?'Fuel in the tail: CG aft, less tail download, <b>less trim drag</b>, lower fuel burn.':'Trim tank empty: CG further forward, more tail download, more trim drag.';
   say.innerHTML=msg}
  const c=root.querySelector('#jt-c');let ctl={};
  function controls(){c2.innerHTML='';ctl={};
   if(mode==='dump'){ctl.v=U.seg(c2,{label:'Jettison valves',opts:[['0','Closed'],['1','Open']],val:dump?'1':'0',on:v=>{dump=v==='1'}});
    ctl.p=U.slider(c2,{label:'Preselected mass',min:140,max:230,step:1,val:pre,fmt:v=>v+' t',on:v=>{pre=v}})}
   else{ctl.t=U.seg(c2,{label:'Trim transfer',opts:[['0','Forward (empty tail)'],['8','Aft: 8 t to tail']],val:String(trimTgt),on:v=>{trimTgt=+v}});
    ctl.s=U.seg(c2,{label:'Transfer pump',opts:[['0','Working'],['1','Failed (fuel trapped)']],val:stuck?'1':'0',on:v=>{stuck=v==='1'}})}}
  const sM=U.seg(c,{label:'Show',opts:[['dump','Jettison'],['trim','Trim tank']],val:mode,on:v=>{mode=v;dump=false;fuel=v==='dump'?88:60;trim=0;trimTgt=0;stuck=false;controls()}});
  controls();
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   dump(){clr();sM.set('dump');ctl.p.set(182);L(()=>ctl.v.set('1'),1500)},
   lowstop(){clr();sM.set('dump');fuel=20;ctl.p.set(140);L(()=>ctl.v.set('1'),1000)},
   trim(){clr();sM.set('trim');L(()=>ctl.t.set('8'),1000)},
   trapped(){clr();sM.set('trim');trim=8;trimTgt=8;ctl.t.set('8');L(()=>{ctl.s.set('1');ctl.t.set('0')},1200)}
  };
 }
});
}
