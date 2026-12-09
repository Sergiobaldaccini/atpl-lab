/* 021-12-03 \u00b7 Rain protection: wipers, rain repellent (sprayed, used together with the wipers, never on a dry screen),
   hydrophobic coating (drops bead up and roll off), pneumatic (bleed-air jet) rain removal. Indicative visibility. */
{
const U=ATPL.U;
ATPL.add({id:'pr-rain',subj:'021',sub:'021-12-03',n:1,
 title:'Rain protection: wipers, repellent, hydrophobic coating',
 short:'Hydrophobic coating and repellent make the water bead up and roll off; repellent is used with the wipers, never on a dry screen',
 weight:'~4%',
 expl:'Heavy rain on a windshield forms a <b>film</b> of water that bends the light and hides the runway. <b>Wipers</b> sweep it away. A <b>hydrophobic coating</b> (applied by maintenance to the outside of the glass) makes water hate the surface: drops <b>bead up</b> into round balls that the airflow blows away. <b>Rain repellent</b> is a liquid sprayed on the screen in heavy rain that does the same; it is used <b>together with the wipers</b>, which spread it, and never on a dry screen (it smears and blocks the view). Some jets blow a sheet of <b>hot bleed air</b> across the screen instead.',
 traps:[
  {q:'Hydrophobic coating / rain repellent: the water forms beads that roll off (blown away by the airflow) instead of a film.',
   a:'<span class="no">Trap:</span> \u201cforms a thin transparent film\u201d, \u201cevaporates the water\u201d, \u201cmixes with the water\u201d, \u201cmakes the drops smaller and invisible\u201d.',
   show:s=>s.set('coat','0','0')},
  {q:'Rain repellent is used in conjunction with the windscreen wipers; the two can be used together or separately. Not on a dry screen.',
   a:'<span class="no">Trap:</span> \u201cmust be used separately\u201d, \u201cwith de-icing fluid\u201d, \u201cwith a washer\u201d. Turn the rain off with repellent: the screen smears.',
   show:s=>s.set('none','1','1',true)},
  {q:'A hydrophobic coating still wears out: it is a maintenance item and wipers may still be needed in heavy rain.',
   a:'<span class="no">Trap:</span> \u201cwith the coating, wipers are never needed\u201d, \u201cit is activated by window heat\u201d.',
   show:s=>s.set('coat','1','0')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="rn-f" viewBox="0 0 360 190" role="img" aria-label="Windshield in rain"></svg></div>
  <div class="kv" id="rn-k"></div><p class="say" id="rn-say"></p><div class="ctls" id="rn-c"></div>`;
  const f=root.querySelector('#rn-f'),k=root.querySelector('#rn-k'),say=root.querySelector('#rn-say');
  let coat='none',wip=false,rep=false,rain=true,ph=0;const D=[];for(let i=0;i<60;i++)D.push([Math.random(),Math.random(),.6+Math.random()*.8]);
  function vis(){if(!rain)return rep&&coat!=='coat'&&!wip?55:rep&&!wip?60:100;let v=25;const bead=coat==='coat'||rep;if(bead)v=72;if(wip)v+=bead?22:35;return Math.min(98,v)}
  function draw(dt){ph+=dt;let s='';const V=vis(),bead=coat==='coat'||rep;
   s+=`<path d="M30 170 L60 20 H300 L330 170 Z" style="fill:var(--bg);stroke:var(--ink);stroke-width:3"/>`;
   s+=`<path d="M80 150 H280 M180 150 V110" style="stroke:var(--mute);stroke-width:3;opacity:${V/100}"/><text class="lbl2" x="180" y="100" text-anchor="middle" style="opacity:${V/100}">runway</text>`;
   if(rain){if(!bead)s+=`<path d="M40 150 L64 30 H296 L320 150 Z" style="fill:var(--cold);opacity:${(100-V)/180}"/>`;
    D.forEach((d,i)=>{const x=70+d[0]*220,y=30+((d[1]+ph*(bead?.6*d[2]:.05))%1)*135;s+=bead?`<circle cx="${x+ph*0}" cy="${y}" r="${3*d[2]}" style="fill:var(--cold);opacity:.75"/>`:`<ellipse cx="${x}" cy="${y}" rx="${9*d[2]}" ry="${4*d[2]}" style="fill:var(--cold);opacity:.35"/>`})}
   if(rep&&!rain)s+=`<path d="M70 60 Q180 90 290 55 M80 110 Q180 140 280 100" style="fill:none;stroke:#c98a00;stroke-width:8;opacity:.45"/>`;
   if(wip){const a=Math.sin(ph*3)*55;s+=`<path d="M180 172 L${180+125*Math.sin(a*Math.PI/180)} ${172-125*Math.cos(a*Math.PI/180)}" style="stroke:var(--ink);stroke-width:5"/>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>Visibility</small><b class="${V<50?'dn':''}">${V}<i>%</i></b></div><div><small>Water</small><b>${rain?(bead?'beads':'film'):'dry'}</b></div><div><small>Wipers</small><b>${wip?'on':'off'}</b></div>`;
   say.innerHTML=!rain&&rep?'<span class="no">Repellent on a dry screen</span>: it smears and reduces visibility. Use it only in heavy rain, with the wipers.':!rain?'Dry screen.':bead?(wip?'Beads <b>plus</b> wipers: the best view in heavy rain.':'The water <b>beads up</b> and the airflow blows the drops away: much clearer than a film.'):(wip?'Wipers sweep the film away between strokes.':'Plain glass: the rain spreads into a <b>film</b> that blurs everything.')}
  const c=root.querySelector('#rn-c');
  const sC=U.seg(c,{label:'Windshield',opts:[['none','Plain glass'],['coat','Hydrophobic coating']],val:'none',on:v=>{coat=v}});
  const sW=U.seg(c,{label:'Wipers',opts:[['0','Off'],['1','On']],val:'0',on:v=>{wip=v==='1'}});
  const sR=U.seg(c,{label:'Rain repellent',opts:[['0','Off'],['1','Sprayed']],val:'0',on:v=>{rep=v==='1'}});
  const sN=U.seg(c,{label:'Weather',opts:[['1','Heavy rain'],['0','Dry']],val:'1',on:v=>{rain=v==='1'}});
  U.loop(draw);
  return{set(cc,w,r,dry){sC.set('none');sW.set('0');sR.set('0');sN.set('1');U.later(()=>{sC.set(cc);sW.set(w);sR.set(r)},900);if(dry)U.later(()=>sN.set('0'),3500)}};
 }
});
}
