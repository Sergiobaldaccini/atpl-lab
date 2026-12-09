/* 021-10 · Detonation and pre-ignition. Indicative index model. */
{
const U=ATPL.U;
ATPL.add({id:'p-detonazione',subj:'021',sub:'021-10',n:3,
 title:'Detonation and pre-ignition',
 short:'What causes detonation (MAP, RPM, mixture, CHT, octane, compression ratio), corrective actions, pre-ignition, octane rating',
 weight:'~9%',
 expl:'Normally the spark lights the mixture and a flame front burns smoothly across the cylinder, pushing the piston. In <b>detonation</b> the last part of the mixture (end gas) gets so hot and compressed that it <b>explodes all at once</b>: a sharp pressure spike that hammers pistons and rings and overheats the cylinder. It is helped by <b>high manifold pressure with low RPM</b>, <b>lean mixture</b>, <b>high cylinder head temperature</b>, <b>low octane fuel</b> and a high compression ratio. <b>Pre-ignition</b> is different: a hot spot lights the mixture <b>before</b> the spark.',
 traps:[
  {q:'Detonation: high manifold pressure and LOW RPM (excessive cylinder pressure).',
   a:'<span class="no">Trap:</span> “low MAP and high RPM” or “high MAP and high RPM”. That is why, with a constant speed propeller, you increase RPM before MAP when adding power, and reduce MAP before RPM when reducing power (avoids overboost).',
   show:s=>s.set({map:36,rpm:1900,afr:13,cht:210,oct:100})},
  {q:'A lean mixture, high CHT and too-low octane fuel all increase the risk of detonation.',
   a:'A rich mixture cools the cylinder and lowers the risk. Retarding the ignition slightly or using higher octane fuel reduces it.',
   show:s=>s.set({map:29,rpm:2400,afr:15.5,cht:245,oct:100})},
  {q:'During detonation the complete combustion takes LESS time than normal.',
   a:'The end gas explodes instead of burning progressively. Look at the pressure trace: a sharp spike. It is not the result of pre-ignition.',
   show:s=>s.set({map:33,rpm:2200,afr:15.5,cht:240,oct:100})},
  {q:'Detonation in the climb-out: reduce manifold pressure (retard the throttle) and enrich the mixture.',
   a:'Also: lower the climb rate (more airspeed, more cooling) and open the cowl flaps. <span class="no">Trap:</span> “lean the mixture”, “climb at a higher rate”, “close the cowl flaps”.',
   show:s=>s.fix()},
  {q:'Octane rating = resistance to detonation. Higher compression ratio needs higher octane fuel.',
   a:'A higher grade than recommended may be used, never a lower one. Good anti-knock properties are a desired fuel characteristic.',
   show:s=>s.set({map:29,rpm:2400,afr:13,cht:225,oct:80})},
  {q:'Pre-ignition: the mixture is ignited by heat inside the cylinder (hot spot, glowing carbon) BEFORE the spark.',
   a:'<span class="no">Trap:</span> “spark plug fires too early”. Hot carbon deposits can also keep an engine running after the magnetos are switched off.',
   show:s=>s.pre()},
  {q:'An intercooler between supercharger/turbocharger and inlet manifold minimises the risk of detonation.',
   a:'Compressing the air heats it; cooling it back down makes the charge denser and less prone to detonate.',
   show:null}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="pd-f" viewBox="0 0 360 180" role="img" aria-label="Combustion and pressure trace"></svg></div>
  <div class="kv" id="pd-k"></div><p class="say" id="pd-say"></p><div class="ctls" id="pd-c"></div>`;
  const f=root.querySelector('#pd-f'),k=root.querySelector('#pd-k'),say=root.querySelector('#pd-say');
  let map=25,rpm=2400,afr=12.5,cht=200,oct=100,cr=8.5,pre=false,ph=0;
  const D=()=>(map-20)/12+(2700-rpm)/1500+(afr-12)/4+(cht-180)/60-(oct-80)/25+(cr-7)/3;
  function draw(){const d=D(),det=d>2.2,state=pre?'pre':det?'det':'ok';
   let s=`<rect x="14" y="20" width="120" height="130" rx="10" style="fill:none;stroke:var(--ink);stroke-width:3"/><circle cx="74" cy="24" r="5" style="fill:var(--ink)"/>`;
   const t=(ph%1);
   if(state==='ok'){const r=10+t*80;s+=`<clipPath id="pdc"><rect x="16" y="22" width="116" height="126" rx="9"/></clipPath><circle cx="74" cy="24" r="${r}" clip-path="url(#pdc)" style="fill:#ff8a2a;opacity:.55"/>`}
   else if(state==='det'){const r=10+Math.min(t,.5)*80;s+=`<clipPath id="pdc"><rect x="16" y="22" width="116" height="126" rx="9"/></clipPath><circle cx="74" cy="24" r="${r}" clip-path="url(#pdc)" style="fill:#ff8a2a;opacity:.55"/>`;if(t>.45)s+=`<path d="M90 120 l10 -14 l6 10 l10 -16 l2 20 l12 -4 l-12 14 z" style="fill:var(--bad)"/><text class="lbl" x="74" y="170" text-anchor="middle" style="fill:var(--bad)">end gas explodes</text>`}
   else{s+=`<circle cx="112" cy="120" r="${6+t*40}" style="fill:var(--ip);opacity:.6"/><text class="lbl2" x="112" y="104" text-anchor="middle">hot spot</text>`}
   // pressure trace
   const X=150,Y=150,Wd=196,Hd=120,sx=a=>X+Wd*(a+60)/180,sy=p=>Y-Hd*p/1.6;let pd='';
   for(let a=-60;a<=120;a+=2){let p=.12+.9*Math.exp(-(((a-15)/28)**2));if(state==='det'&&a>18)p+=.55*Math.exp(-(((a-24)/4)**2))*(1+.4*Math.sin(a*1.8));if(state==='pre')p=.12+1.05*Math.exp(-(((a+2)/22)**2));pd+=`${a===-60?'M':'L'}${sx(a).toFixed(1)} ${sy(p).toFixed(1)}`}
   s+=`<line x1="${X}" y1="${Y}" x2="${X+Wd}" y2="${Y}" style="stroke:var(--mute)"/><line x1="${sx(0)}" y1="${Y}" x2="${sx(0)}" y2="${Y-Hd}" style="stroke:var(--mute);stroke-dasharray:3 3"/><text class="lbl2" x="${sx(0)}" y="${Y+14}" text-anchor="middle">TDC</text><line x1="${sx(-25)}" y1="${Y}" x2="${sx(-25)}" y2="${Y-10}" style="stroke:var(--hot);stroke-width:2"/><text class="lbl2" x="${sx(-28)}" y="${Y+14}" text-anchor="end">spark</text><text class="lbl2" x="${X}" y="${Y-Hd-4}">cylinder pressure</text>`;
   s+=`<path d="${pd}" style="fill:none;stroke:var(${state==='ok'?'--good':'--bad'});stroke-width:2.6"/>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Detonation margin</small><b class="${det?'dn':''}">${det?'NONE':Math.round((2.2-d)/2.2*100)+'<i>%</i>'}</b></div><div><small>Combustion</small><b style="font-size:18px" class="${state!=='ok'?'dn':''}">${state==='ok'?'normal':state==='det'?'detonation':'pre-ignition'}</b></div><div><small>Air : fuel</small><b>${U.fmtN(afr,1)}</b></div>`;
   say.innerHTML=pre?'<b>Pre-ignition:</b> a hot spot lights the mixture before the spark, while the piston is still rising: pressure peaks too early and fights the piston.':det?'<span class="no">Detonation:</span> sharp pressure spike, cylinder overheating. Reduce MAP, enrich, cool the engine.':'Normal combustion: smooth flame front, pressure peak just after TDC.'}
  const c=root.querySelector('#pd-c');
  const s1=U.slider(c,{label:'Manifold pressure',min:15,max:40,step:.5,val:map,fmt:v=>U.fmtN(v,1)+' inHg',on:v=>{map=v}});
  const s2=U.slider(c,{label:'RPM',min:1800,max:2700,step:50,val:rpm,on:v=>{rpm=v}});
  const s3=U.slider(c,{label:'Mixture (air : fuel)',min:10,max:17,step:.1,val:afr,fmt:v=>(v<12?'rich ':v>14.5?'lean ':'')+U.fmtN(v,1),on:v=>{afr=v}});
  const s4=U.slider(c,{label:'Cylinder head temperature (cowl flaps / airspeed)',min:150,max:260,step:5,val:cht,fmt:v=>v+' °C',on:v=>{cht=v}});
  const s5=U.seg(c,{label:'Fuel grade',opts:[['80','80 (low)'],['100','100LL (correct)']],val:'100',on:v=>{oct=+v}});
  const s6=U.seg(c,{label:'Hot spot in cylinder',opts:[['0','No'],['1','Glowing carbon deposit']],val:'0',on:v=>{pre=v==='1'}});
  U.loop(dt=>{ph+=dt*(rpm/2400)*.8;draw()});
  const set=o=>{s6.set('0');s5.set(String(o.oct));s1.to(o.map,900);s2.to(o.rpm,900);s3.to(o.afr,900);s4.to(o.cht,900)};
  return{set,fix(){set({map:30,rpm:2400,afr:15.5,cht:245,oct:100});U.later(()=>{s1.to(23,1500);s3.to(11.5,1500);s4.to(205,1500)},2200)},pre(){set({map:25,rpm:2400,afr:12.5,cht:200,oct:100});U.later(()=>s6.set('1'),900)}};
 }
});
}
