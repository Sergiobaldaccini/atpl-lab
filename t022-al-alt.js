/* 022-12-07 \u00b7 Altitude alert system: compares barometric altitude (ADC) with the altitude selected on the MCP/FCU.
   Alerts when APPROACHING the selected altitude (light + chime) and when DEVIATING from it after capture (amber light,
   often flashing, + aural). Does not warn of terrain, configuration, sink rate or DH. Inoperative -> no RVSM.
   Thresholds typical of a Boeing-type system (900 / 300 ft; Airbus uses about 750 / 250 ft): indicative. */
{
const U=ATPL.U;
ATPL.add({id:'al-alt',subj:'022',sub:'022-12-07',n:4,
 title:'Altitude alert system',
 short:'Alerts when approaching the selected altitude and when deviating from it; amber light + chime; needed for RVSM',
 weight:'~5%',
 expl:'The crew selects a cleared altitude on the autopilot panel. The <b>altitude alert system</b> compares it with the <b>barometric altitude</b> from the air data computer. It warns twice: when the aircraft is <b>approaching</b> the selected altitude (so you remember to level off) and when, after levelling, the aircraft <b>deviates</b> from it by more than a set amount (amber light + aural). It knows nothing about terrain or decision height. Without it you cannot fly in <b>RVSM</b> airspace.',
 traps:[
  {q:'Function: alert when approaching a pre-selected altitude AND when deviating from the selected altitude. In climb AND descent.',
   a:'<span class="no">Trap:</span> \u201creaching DA/DH\u201d, \u201cground proximity\u201d, \u201cwrong landing configuration\u201d, \u201cexcessive vertical speed\u201d: those are GPWS / radio altimeter functions.',
   show:s=>s.capture()},
  {q:'Deviation after capture: amber ALT light (often flashing) + aural chime. Not a red light, not a GPWS voice.',
   a:'The trigger is the deviation from the selected altitude only \u2014 not altimeter failure or wrong setting (the system cannot know the QNH is wrong).',
   show:s=>s.dev()},
  {q:'Altitude alerting system inoperative at dispatch: the aircraft is not grounded, but it may not fly in RVSM airspace (FL290\u2013410).',
   a:'RVSM needs two independent altimetry systems, altitude alerting, an automatic altitude-control system and an SSR transponder with altitude reporting.',
   show:s=>s.inop()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="aa-f" viewBox="0 0 360 210" role="img" aria-label="Altitude alert"></svg></div>
  <div class="kv" id="aa-k"></div><p class="say" id="aa-say"></p><div class="ctls" id="aa-c"></div>`;
  const f=root.querySelector('#aa-f'),k=root.querySelector('#aa-k'),say=root.querySelector('#aa-say');
  let sel=10000,alt=7000,inop=false,cap=false,lastZone='',chime=0,ph=0,msg='';
  function zone(){const d=Math.abs(alt-sel);if(inop)return'off';if(!cap){if(d<=300){cap=true;return'cap'}return d<=900?'appr':'far'}return d>300?'dev':'cap'}
  function draw(dt){ph+=dt;const z=zone();if(z!==lastZone){if(z==='appr'||z==='dev')chime=1.2;lastZone=z}chime=Math.max(0,chime-dt);
   const y=a=>190-(a-6000)/6000*180;let s='';
   s+=`<line x1="60" y1="${y(sel)}" x2="250" y2="${y(sel)}" style="stroke:var(--ip);stroke-width:2;stroke-dasharray:6 4"/><text class="lbl" x="254" y="${y(sel)+4}" style="fill:var(--ip)">selected ${sel}</text>`;
   [[900,'#f2b63044'],[300,'#43d27a33']].forEach(([b,c2])=>{s+=`<rect x="60" y="${y(sel+b)}" width="190" height="${y(sel-b)-y(sel+b)}" style="fill:${c2}"/>`});
   s+=`<text class="lbl2" x="64" y="${y(sel+900)+12}">\u00b1900 ft: approach alert</text><text class="lbl2" x="64" y="${y(sel-300)-4}">\u00b1300 ft</text>`;
   for(let a=6000;a<=12000;a+=1000)s+=`<text class="lbl2" x="52" y="${y(a)+4}" text-anchor="end">${a}</text>`;
   s+=`<path d="M150 ${y(alt)}l-14 6v-12z" style="fill:var(--ink)"/><text class="lbl" x="156" y="${y(alt)+4}">${Math.round(alt)} ft</text>`;
   const lit=z==='appr'||(z==='dev'&&Math.sin(ph*8)>0);
   s+=`<rect x="290" y="20" width="56" height="30" rx="4" style="fill:${lit?'#f2b630':'#3a3014'}"/><text x="318" y="40" text-anchor="middle" style="font:700 14px 'Barlow Condensed';fill:${lit?'#000':'#80703a'}">ALT</text>`;
   if(chime>0)s+=`<text x="318" y="70" text-anchor="middle" style="font:600 12px Barlow;fill:var(--hot)">chime</text>`;
   if(inop)s+=`<text x="318" y="150" text-anchor="middle" style="font:700 11px Barlow;fill:var(--bad)">ALT ALERT</text><text x="318" y="164" text-anchor="middle" style="font:700 11px Barlow;fill:var(--bad)">INOP</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Selected</small><b>${sel}</b></div><div><small>Deviation</small><b>${Math.round(alt-sel)}<i>ft</i></b></div><div><small>State</small><b>${{far:'far',appr:'approach',cap:'captured',dev:'deviate',off:'inop'}[z]}</b></div>`;
   say.innerHTML=msg||(inop?'System inoperative: no alerts at all \u2014 the aircraft cannot enter RVSM airspace.':'Climb towards the selected altitude, then wander away from it.')}
  const c=root.querySelector('#aa-c');
  const sA=U.slider(c,{label:'Aircraft altitude',min:6000,max:12000,step:10,val:7000,fmt:v=>Math.round(v)+' ft',on:v=>{alt=v;if(Math.abs(alt-sel)>900&&lastZone!=='dev')cap=false},start:()=>{msg=''}});
  const sI=U.seg(c,{label:'System',opts:[['ok','Serviceable'],['inop','Inoperative']],val:'ok',on:v=>{inop=v==='inop'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=a=>{clr();sI.set('ok');cap=false;lastZone='';sA.set(a)};
  return{
   capture(){base(7000);L(()=>sA.to(9200,2000,()=>{msg='Within 900 ft of the selected altitude: amber light + chime \u2014 \u201capproaching\u201d.'}),200);L(()=>sA.to(10000,1800,()=>{msg='Within 300 ft: light off, altitude captured.'}),3600)},
   dev(){base(10000);L(()=>{cap=true;lastZone='cap';sA.to(10450,2200,()=>{msg='More than 300 ft away from the captured altitude: <b>flashing amber</b> ALT + chime \u2014 deviation alert.'})},300)},
   inop(){base(7000);sI.set('inop');L(()=>sA.to(10000,2400),300)}
  };
 }
});
}
