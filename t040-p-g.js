/* 040-02-01 Accelerations. +Gz (head-to-foot, pull-up/turn): blood pools in the legs, pressure ABOVE the heart falls,
   below rises, soft organs pushed down. Eye-level systolic ~ 120 - 22 x (Gz - 1) mmHg (heart-eye ~30 cm), indicative.
   Relaxed, unprotected, typical onset values (individual): grey-out (loss of colour + peripheral vision) ~ +3 to +4 Gz,
   black-out ~ +4.5 to +5.5, G-LOC ~ +5 to +6. Effects depend on magnitude, duration, onset rate (and direction);
   sustained +Gz is the most significant; short spikes in turbulence matter little (brain O2 reserve ~5 s).
   -Gz: blood to the head, red-out ~ -2 to -3 Gz. Gx (chest-to-back, take-off/linear acceleration) well tolerated. */
{
const U=ATPL.U;
ATPL.add({id:'hp-g',subj:'040',sub:'040-02-01',n:7,
 title:'G-forces: grey-out, black-out, red-out',
 short:'+Gz drains blood from head and eyes; magnitude, duration and onset count; take-off = linear Gx',
 weight:'~8%',
 expl:'In a pull-up or a tight turn you are pressed into the seat: <b>positive G along the body (+Gz)</b>. Blood is heavy, so it sinks toward the <b>legs</b>; the heart cannot push enough up to the eyes and brain. The eyes go first: colours fade and the view narrows (<b>grey-out</b>), then everything goes dark (<b>black-out</b>), then you pass out (<b>G-LOC</b>). Negative G does the opposite: blood is pushed into the head (<b>red-out</b>). A take-off run pushes you back into the seat (<b>Gx</b>, linear acceleration), which the body tolerates well.',
 traps:[
  {q:'+Gz pushes blood toward the feet: blood pressure ABOVE the heart falls, below the heart rises; organs are pushed downwards.',
   a:'Less blood to the brain and eyes, not more. The heart rate goes up to compensate.',
   show:s=>s.go('z',4)},
  {q:'Rising +Gz: grey-out (loss of colour and peripheral vision, about +3 to +4 G), black-out (~+5), then G-LOC (~+5 to +6). Values are individual.',
   a:'The eyes give the warning before the brain switches off.',
   show:s=>s.sweep()},
  {q:'The effect depends on MAGNITUDE, DURATION and ONSET RATE. The most significant is sustained high +Gz; a short spike in turbulence does little.',
   a:'Altitude and cognitive load are not among the three factors.',
   show:s=>s.dur()},
  {q:'Negative G (\u2013Gz): blood is pushed into the head, \u201cred-out\u201d at about \u20132 to \u20133 G; very uncomfortable and poorly tolerated.',
   a:'Red-out is from \u2013Gz, grey-out from +Gz.',
   show:s=>s.go('z',-3)},
  {q:'Accelerating down the runway to V1 = linear acceleration along Gx (chest to back), well tolerated.',
   a:'Not angular, not radial.',
   show:s=>s.go('x',1.5)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="gz-f" viewBox="0 0 360 220" role="img" aria-label="Pilot under G"></svg></div>
  <div class="kv" id="gz-k"></div><p class="say" id="gz-say"></p><div class="ctls" id="gz-c"></div>`;
  const f=root.querySelector('#gz-f'),k=root.querySelector('#gz-k'),say=root.querySelector('#gz-say'),c=root.querySelector('#gz-c');
  let msg='',dur=0,gEff=1,gV=1;
  function draw(dt){const ax=sA.get(),g=sG.get();
   const tgt=ax==='z'?g:1;dur=Math.abs(tgt-gEff)<0.3?dur+dt:0;
   gEff+=(tgt-gEff)*Math.min(1,dt*(sO.get()==='fast'?6:1));
   const ge=ax==='z'?gEff:1,eye=120-22*(ge-1);const dly=Math.min(1,dur/5);gV+=(ge-gV)*Math.min(1,dt*1.2);
   const lvl=gV>=5.5&&dly>.6?'G-LOC':gV>=4.5?'black-out':gV>=3.2?'grey-out':gV<=-2?'red-out':'normal';
   let s='';const fade=lvl==='black-out'||lvl==='G-LOC'?0.9:lvl==='grey-out'?0.55:0;
   // seated pilot
   s+=`<rect x="60" y="40" width="16" height="150" rx="6" style="fill:var(--line)"/><rect x="60" y="176" width="90" height="14" rx="6" style="fill:var(--line)"/>`;
   s+=`<circle cx="98" cy="58" r="18" style="fill:var(--card);stroke:var(--ink)"/><rect x="82" y="78" width="32" height="90" rx="12" style="fill:var(--card);stroke:var(--ink)"/><rect x="110" y="150" width="70" height="20" rx="8" style="fill:var(--card);stroke:var(--ink)"/><rect x="164" y="150" width="18" height="60" rx="8" style="fill:var(--card);stroke:var(--ink)"/>`;
   // blood column
   const topFill=Math.max(0,Math.min(1,eye/120)),neg=ge<0;
   s+=`<rect x="94" y="${58+(1-topFill)*40}" width="8" height="${120-(1-topFill)*40}" rx="3" style="fill:#d1242f;opacity:.8"/>`;
   s+=`<circle cx="98" cy="100" r="7" style="fill:#d1242f"/><text x="116" y="104" class="lbl2">heart</text>`;
   if(neg)s+=`<circle cx="98" cy="58" r="16" style="fill:#d1242f;opacity:.45"/>`;
   s+=`<rect x="166" y="${210-Math.min(56,26+Math.max(0,ge-1)*8)}" width="14" height="${Math.min(56,26+Math.max(0,ge-1)*8)}" rx="5" style="fill:#d1242f;opacity:.7"/>`;
   // arrow
   if(ax==='z'){const up=ge<0;s+=`<path d="M30 ${up?170:60} V${up?70:160}" style="stroke:var(--hot);stroke-width:4"/><path d="M22 ${up?78:152} L30 ${up?62:168} L38 ${up?78:152}z" style="fill:var(--hot)"/><text x="30" y="40" text-anchor="middle" class="lbl">${up?'\u2013Gz':'+Gz'}</text>`}
   else s+=`<path d="M230 110 H160" style="stroke:var(--hot);stroke-width:4"/><path d="M168 102 L152 110 L168 118z" style="fill:var(--hot)"/><text x="200" y="146" class="lbl">Gx (take-off)</text>`;
   // vision window
   s+=`<rect x="230" y="20" width="120" height="80" rx="10" style="fill:${neg&&ge<=-2?'#d1242f':'var(--cold)'};opacity:.7"/><text x="290" y="64" text-anchor="middle" style="font:700 12px Barlow;fill:#fff">what you see</text>`;
   if(lvl==='grey-out')s+=`<rect x="230" y="20" width="120" height="80" rx="10" style="fill:#222;opacity:.75"/><rect x="262" y="40" width="56" height="40" rx="8" style="fill:#9aa5b2"/>`;
   if(lvl==='black-out'||lvl==='G-LOC')s+=`<rect x="230" y="20" width="120" height="80" rx="10" style="fill:#000"/>`;
   s+=`<text x="290" y="120" text-anchor="middle" style="font:700 15px Barlow;fill:${lvl==='normal'?'var(--good)':'var(--bad)'}">${lvl.toUpperCase()}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>G now</small><b>${ge.toFixed(1)}<i>G</i></b></div><div><small>BP at eye level</small><b>${Math.max(0,Math.round(eye))}<i>mmHg</i></b></div><div><small>Held for</small><b>${dur>9?'>9':dur.toFixed(0)}<i>s</i></b></div>`;
   say.innerHTML=msg||(ax==='x'?'Gx: blood is not pushed away from the head. Well tolerated.':'Move the G slider.')}
  const sA=U.seg(c,{label:'Direction',opts:[['z','Gz (head\u2013feet)'],['x','Gx (chest\u2013back)']],val:'z'});
  const sG=U.slider(c,{label:'Load factor',min:-3,max:7,step:0.5,val:1,fmt:v=>(v>0?'+':'')+v+' G'});
  const sO=U.seg(c,{label:'Onset',opts:[['slow','Gradual'],['fast','Rapid']],val:'fast'});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++};
  const to=(v,ms,done)=>{const g=gen;U.tween(sG.get(),v,ms,x=>{if(g===gen)sG.set(Math.round(x*2)/2)},()=>{if(g===gen&&done)done()})};
  return{
   go(a,g){clr();sA.set(a);sO.set('fast');sG.set(1);gEff=1;gV=1;if(a==='x'){msg='Take-off roll: linear acceleration along Gx, well tolerated.';return}
    to(g,1200,()=>{msg=g<0?'\u20133 Gz: blood forced into the head: red-out.':'+4 Gz: the eye-level blood pressure drops; colour and side vision fade.'})},
   sweep(){clr();sA.set('z');sO.set('fast');sG.set(1);gEff=1;gV=1;msg='Pulling harder\u2026';to(3.5,1500,()=>{msg='Grey-out: colours fade, tunnel vision.';L(()=>to(5,1200,()=>{msg='Black-out: vision lost, still conscious.';L(()=>to(6,900,()=>{msg='Held at +6 G: G-LOC, consciousness lost.'}),1800)}),1800)})},
   dur(){clr();sA.set('z');sO.set('fast');sG.set(1);gEff=1;gV=1;msg='A 1-second spike to +6 G (turbulence): too short to matter.';to(6,300,()=>L(()=>{to(1,300);L(()=>{msg='Now +6 G sustained: after a few seconds, G-LOC.';to(6,600)},2000)},150))}
  };
 }
});
}
