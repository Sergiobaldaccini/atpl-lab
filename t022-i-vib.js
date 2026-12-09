/* 022-01-09 \u00b7 Engine vibration monitoring: piezoelectric accelerometer on the casing, charge amplifier, band-pass
   filters tuned to N1 and N2 rotation frequencies (reject normal noise), unitless display per spool, advisory level.
   Indicative values. */
{
const U=ATPL.U;
ATPL.add({id:'i-vib',subj:'022',sub:'022-01-09',n:9,
 title:'Engine vibration monitoring',
 short:'Piezoelectric accelerometers; signal amplified and FILTERED at the N1 and N2 frequencies, so the source spool can be shown; the reading has no unit',
 weight:'~6%',
 expl:'An unbalanced rotor (a damaged fan blade, a lost balance weight) shakes the engine once per turn. A <b>piezoelectric</b> crystal bolted to the casing produces a charge when it is shaken: it is an <b>accelerometer</b>. The signal is tiny and full of normal engine noise, so it is <b>amplified</b> and passed through <b>filters</b> tuned to the rotation frequency of each spool: N1 (fan) and N2 (core). Only those frequencies, the harmful ones, reach the display, so the crew can see <b>which spool</b> vibrates. The reading is a number on a scale (e.g. 0-5 or 0-10) <b>with no unit</b>; what matters is a rise above the normal level, a sign of possible damage.',
 traps:[
  {q:'Sensors: piezoelectric crystal accelerometers mounted on the engine casing. Their output is amplified and filtered before it reaches the flight-deck indicator.',
   a:'<span class="no">Trap:</span> \u201cpresented without amplification or filtering\u201d, \u201cdirectly / inversely proportional to engine speed\u201d, \u201ctachometers\u201d.',
   show:s=>s.raw()},
  {q:'The filter rejects the normal engine frequencies and passes to the amplifier the frequencies that are harmful (the N1 and N2 rotation frequencies). So the source of the vibration (N1 or N2) can be displayed.',
   a:'Damage the core: only the N2 reading rises.',
   show:s=>s.core()},
  {q:'A reading of \u201c4\u201d is a vibration level without any unit (not Hz, not %, not g). The system warns of a rise above normal that may indicate engine damage or failure.',
   a:'It does not damp vibrations, meter fuel, or watch the pylon. An advisory appears above a set level.',
   show:s=>s.fan()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="vb-f" viewBox="0 0 360 200" role="img" aria-label="Vibration monitoring chain"></svg></div>
  <div class="kv" id="vb-k"></div><p class="say" id="vb-say"></p><div class="ctls" id="vb-c"></div>`;
  const f=root.querySelector('#vb-f'),k=root.querySelector('#vb-k'),say=root.querySelector('#vb-say');
  let ub1=.6,ub2=.4,filt=true,ph=0;
  function draw(dt){ph+=dt;let s='';const f1=3,f2=7.5;
   const sig=(t,all)=>ub1*Math.sin(t*f1)+ub2*Math.sin(t*f2)+(all?.9*Math.sin(t*23)+.6*Math.sin(t*41+1)+.4*Math.sin(t*61):0);
   s+=`<rect x="10" y="30" width="70" height="50" rx="8" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="45" y="59" text-anchor="middle">engine</text><rect x="36" y="80" width="18" height="12" style="fill:var(--ip)"/><text class="lbl2" x="45" y="106" text-anchor="middle">piezo</text>`;
   const wave=(x0,y,fn,col)=>{let z='';for(let x=0;x<=110;x++){const t=x/14+ph*3;z+=(x?'L':'M')+(x0+x)+' '+(y-9*fn(t)).toFixed(1)}return`<path d="${z}" style="fill:none;stroke:${col};stroke-width:1.4"/>`};
   s+=wave(95,55,t=>sig(t,true)*.6,'var(--mute)')+`<text class="lbl2" x="150" y="24" text-anchor="middle">raw: all frequencies</text>`;
   s+=`<rect x="215" y="30" width="60" height="50" rx="6" style="fill:${filt?'var(--card)':'var(--bg)'};stroke:${filt?'var(--pt)':'var(--mute)'};stroke-width:2"/><text class="lbl2" x="245" y="52" text-anchor="middle">amp +</text><text class="lbl2" x="245" y="66" text-anchor="middle">${filt?'filters':'no filter'}</text>`;
   if(filt){s+=wave(95,135,t=>ub1*Math.sin(t*f1),'var(--cold)')+`<text class="lbl2" x="95" y="118">N1 band (fan)</text>`;
    s+=wave(95,180,t=>ub2*Math.sin(t*f2),'var(--hot)')+`<text class="lbl2" x="95" y="164">N2 band (core)</text>`}
   else s+=`<text class="lbl2" x="150" y="150" text-anchor="middle" style="fill:var(--bad)">without filtering, normal noise swamps the reading</text>`;
   const v1=filt?ub1*5:Math.min(5,(ub1+ub2+1.9)*2),v2=filt?ub2*5:v1;
   const bar=(x,v,l)=>`<rect x="${x}" y="100" width="22" height="80" rx="4" style="fill:var(--panel)"/><rect x="${x}" y="${180-80*Math.min(1,v/5)}" width="22" height="${80*Math.min(1,v/5)}" rx="4" style="fill:${v>4?'#f2b630':'#43d27a'}"/><text class="lbl2" x="${x+11}" y="196" text-anchor="middle">${l}</text>`;
   s+=bar(290,v1,'N1')+bar(325,v2,'N2')+`<path d="M286 116 H351" style="stroke:#f2b630;stroke-dasharray:3 3"/>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>VIB N1</small><b class="${v1>4?'dn':''}">${v1.toFixed(1)}</b></div><div><small>VIB N2</small><b class="${v2>4?'dn':''}">${v2.toFixed(1)}</b></div><div><small>Unit</small><b>none</b></div>`;
   say.innerHTML=!filt?'Raw accelerometer signal: the normal noise of combustion and airflow dominates, so the reading is high and says nothing about the source.':
    v1>4||v2>4?`<span class="no">High vibration</span> on <b>${v1>v2?'N1 (fan)':'N2 (core)'}</b>: above the advisory level. A rise like this can mean damage.`:'Filters keep only the once-per-revolution frequencies of each spool: normal levels.'}
  const c=root.querySelector('#vb-c');
  const s1=U.slider(c,{label:'Fan (N1) imbalance',min:0,max:1,step:.02,val:ub1,fmt:v=>(v*100).toFixed(0)+' %',on:v=>{ub1=v}});
  const s2=U.slider(c,{label:'Core (N2) imbalance',min:0,max:1,step:.02,val:ub2,fmt:v=>(v*100).toFixed(0)+' %',on:v=>{ub2=v}});
  const sF=U.seg(c,{label:'Signal processing',opts:[['1','Amplified + filtered'],['0','Raw signal']],val:'1',on:v=>{filt=v==='1'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   raw(){clr();s1.set(.2);s2.set(.2);sF.set('0');L(()=>sF.set('1'),2500)},
   core(){clr();sF.set('1');s1.set(.2);s2.set(.2);L(()=>s2.to(.95,2200),600)},
   fan(){clr();sF.set('1');s1.set(.3);s2.set(.2);L(()=>s1.to(.84,2200),600)}
  };
 }
});
}
