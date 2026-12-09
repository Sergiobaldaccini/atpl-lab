/* 022-01-06 \u00b7 Thrust measurement: EPR = Pt7 (turbine exhaust total pressure) / Pt2 (compressor inlet total pressure),
   N1 (% LP spool speed). Blocked Pt2 probe -> sensed Pt2 too low -> EPR over-reads -> setting target EPR gives less
   thrust, N1 shows it. EPR failure -> N1 mode. Indicative model. */
{
const U=ATPL.U;
ATPL.add({id:'i-epr',subj:'022',sub:'022-01-06',n:7,
 title:'Thrust indication: EPR and N1',
 short:'EPR = turbine exhaust pressure / compressor inlet pressure; blocked FRONT probe makes EPR read HIGH (less real thrust: check N1); without EPR use N1',
 weight:'~12%',
 expl:'Thrust cannot be weighed in flight, so it is shown by a parameter that follows it closely. <b>EPR</b> (engine pressure ratio) divides the total pressure <b>behind the turbine</b> (Pt7, rear probe) by the total pressure at the <b>compressor inlet</b> (Pt2, front probe). The other thrust parameter is <b>N1</b>: the speed of the low-pressure spool (fan, LP compressor, LP turbine) in % of a reference speed. If the <b>front probe is blocked</b> (ice, debris), the sensed inlet pressure is too low and the EPR <b>reads too high</b>: the crew sets the usual EPR but gets <b>less thrust</b>. N1 is the cross-check, and the backup if EPR fails.',
 traps:[
  {q:'EPR = turbine discharge (exhaust) total pressure \u00f7 compressor inlet total pressure (Pt7/Pt2). Sensors: two PRESSURE probes, one at the compressor inlet, one after the turbine.',
   a:'<span class="no">Trap:</span> the inverted ratio (inlet/exhaust), compressor outlet/inlet, temperature probes, multiplying pressures.',
   show:s=>s.lever()},
  {q:'Front (Pt2) probe blocked: the indicated EPR is HIGHER than the actual value. Setting the target EPR then gives less thrust than expected: N1 lower than normal reveals it.',
   a:'Q: which probe blocked makes EPR read high, and what shows the real thrust? Front probe; N1.',
   show:s=>s.block()},
  {q:'Thrust parameters are N1 or EPR (not N2, not EGT). If the EPR system fails, the engine control and the crew use N1 instead.',
   a:'EGT is a primary engine parameter, always displayed on large jets, but it is a temperature limit, not a thrust setting reference.',
   show:s=>s.fail()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ep-f" viewBox="0 0 360 190" role="img" aria-label="Turbofan with EPR probes"></svg></div>
  <div class="kv" id="ep-k"></div><p class="say" id="ep-say"></p><div class="ctls" id="ep-c"></div>`;
  const f=root.querySelector('#ep-f'),k=root.querySelector('#ep-k'),say=root.querySelector('#ep-say');
  let lev=.5,blk='none',failed=false,ph=0,msgx='';
  const real=()=>{const epr=1+.6*lev;return{epr,n1:20+78*Math.pow(lev,.8),thr:Math.round(130*lev),pt2:14.7,pt7:14.7*epr}};
  const ind=()=>{const r=real();if(failed)return null;const p2=blk==='front'?r.pt2*.8:r.pt2,p7=blk==='rear'?14.7+(r.pt7-14.7)*.6:r.pt7;return p7/p2};
  function draw(dt){ph+=dt;const r=real(),e=ind();let s='';
   s+=`<path d="M40 50 Q60 30 120 32 H250 L320 70 V120 L250 158 H120 Q60 160 40 140 Z" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/>`;
   s+=`<rect x="70" y="40" width="10" height="110" style="fill:var(--cold);opacity:.6"/><text class="lbl2" x="75" y="176" text-anchor="middle">fan (N1)</text>`;
   s+=`<rect x="130" y="70" width="60" height="50" style="fill:var(--cold);opacity:.4"/><rect x="190" y="70" width="30" height="50" style="fill:var(--hot);opacity:.5"/><rect x="220" y="70" width="40" height="50" style="fill:var(--hot);opacity:.3"/>`;
   s+=`<text class="lbl2" x="160" y="98" text-anchor="middle">comp.</text><text class="lbl2" x="240" y="98" text-anchor="middle">turb.</text>`;
   const pr=(x,y,lbl,bad)=>`<path d="M${x} ${y} h14" style="stroke:${bad?'var(--bad)':'var(--pt)'};stroke-width:4"/><circle cx="${x}" cy="${y}" r="4" style="fill:${bad?'var(--bad)':'var(--pt)'}"/><text class="lbl" x="${x}" y="${y-8}" style="fill:${bad?'var(--bad)':'var(--pt)'}">${lbl}</text>`;
   s+=pr(36,24,'Pt2 front'+(blk==='front'?' ICED':''),blk==='front')+pr(272,60,'Pt7 rear'+(blk==='rear'?' BLOCKED':''),blk==='rear');
   for(let i=0;i<6;i++){const x=(ph*60*(.3+lev)+i*55)%330;s+=`<circle cx="${10+x}" cy="${95+((i%3)-1)*18}" r="2.5" style="fill:var(--cold)"/>`}
   f.innerHTML=s;
   const off=e!=null&&Math.abs(e-r.epr)>.01;
   k.innerHTML=`<div><small>EPR shown</small><b class="${off||failed?'dn':''}">${e==null?'---':e.toFixed(2)}</b></div><div><small>N1</small><b>${r.n1.toFixed(1)}<i>%</i></b></div><div><small>Real thrust</small><b>${r.thr}<i>kN</i></b></div>`;
   let m=msgx;if(!m){if(failed)m='EPR not available: set thrust with <b>N1</b> (the engine control reverts to N1 mode).';
    else if(blk==='front')m=`Front probe iced: it senses a pressure too <b>low</b>, so EPR shows <span class="no">${e.toFixed(2)}</span> while the real EPR is ${r.epr.toFixed(2)}. <b>N1</b> tells the truth.`;
    else if(blk==='rear')m=`Rear probe line blocked: sensed exhaust pressure too low, EPR reads <b>low</b> (${e.toFixed(2)} vs ${r.epr.toFixed(2)}).`;
    else m=`EPR = Pt7 / Pt2 = ${r.pt7.toFixed(1)} / ${r.pt2.toFixed(1)} psi = <b>${r.epr.toFixed(2)}</b>. More thrust lever \u2192 higher EPR and N1.`}
   say.innerHTML=m}
  const c=root.querySelector('#ep-c');
  const sL=U.slider(c,{label:'Thrust lever',min:0,max:100,val:50,fmt:v=>v+' %',on:v=>{lev=v/100}});
  const sB=U.seg(c,{label:'Probe condition',opts:[['none','Both clear'],['front','Front probe iced'],['rear','Rear line blocked']],val:'none',on:v=>{blk=v}});
  const sF=U.seg(c,{label:'EPR system',opts:[['0','Working'],['1','Failed']],val:'0',on:v=>{failed=v==='1'}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Set take-off EPR 1.55</button>';c.appendChild(bt);
  bt.querySelector('button').addEventListener('click',()=>{let lo=0,hi=1;const save=lev;for(let i=0;i<30;i++){const mid=(lo+hi)/2;lev=mid;const e=ind();if(e==null)break;if(e<1.55)lo=mid;else hi=mid}const t=lev;lev=save;sL.to(Math.round(t*100),1500,()=>{msgx=blk==='front'?`EPR shows 1.55 but the real EPR is only ${real().epr.toFixed(2)}: <span class="no">${real().thr} kN instead of about 119 kN</span>. N1 is lower than normal.`:'';U.later(()=>msgx='',6000)})});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msgx=''};
  const base=()=>{clr();sB.set('none');sF.set('0');sL.set(50)};
  return{
   lever(){base();sL.set(10);L(()=>sL.to(90,2500),500)},
   block(){base();L(()=>sB.set('front'),800);L(()=>bt.querySelector('button').click(),2500)},
   fail(){base();L(()=>sF.set('1'),800);L(()=>sL.to(90,1500),1800)}
  };
 }
});
}
