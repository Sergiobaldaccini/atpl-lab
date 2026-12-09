/* 022-13-06 Electronic Flight Bag (EASA AMC 20-25). Hardware: PORTABLE (a PED such as a tablet/laptop, not part of
   the certified aircraft, no part number, not in the MMEL, not maintained by aircraft maintenance; may sit in a cradle
   and use aircraft power) vs INSTALLED (aircraft part, airworthiness approval, integrated with avionics).
   Software: Type A (failure has no safety effect: documents, manuals, logs) vs Type B (failure has at most a minor
   effect: performance, mass and balance, charts incl. approach charts, OFP). Anything with a bigger effect is not an
   EFB application (it is certified avionics). EFB failure loses EFB apps only (charts, manuals, performance, M&B),
   never ECAM/EICAS, ACARS/CPDLC or AFCS status. Backup: second EFB or paper per the operator's procedures.
   Wrong inputs -> wrong performance (e.g. wrong take-off speeds). */
{
const U=ATPL.U;
const APPS=[['Manuals / OM / AFM','A',1],['Logbook, documents','A',1],['Charts (incl. approach)','B',1],['Take-off & landing perf.','B',1],['Mass & balance','B',1],['ECAM / EICAS alerts','-',0],['ACARS / CPDLC','-',0],['AFCS status','-',0]];
ATPL.add({id:'ds-efb',subj:'022',sub:'022-13-06',n:1,
 title:'Electronic flight bag (EFB)',
 short:'Portable vs installed hardware; Type A vs Type B software; what an EFB failure takes away (and what it does not)',
 weight:'~15%',
 expl:'An <b>Electronic Flight Bag (EFB)</b> replaces the pilots\u2019 paper bag: manuals, charts, performance and mass-and-balance calculations. The <b>hardware</b> is either <b>portable</b> (a tablet or laptop that is not part of the certified aircraft) or <b>installed</b> (an aircraft part with airworthiness approval). The <b>software</b> is <b>Type A</b> (a failure has no effect on safety, e.g. documents) or <b>Type B</b> (a failure has at most a minor effect, e.g. performance or charts). When the EFB fails you lose only these functions; aircraft systems keep working.',
 traps:[
  {q:'Hardware classes: PORTABLE and INSTALLED. Software types: TYPE A and TYPE B. Do not mix the two classifications.',
   a:'A portable EFB is a PED: not part of the aircraft certificate, no aircraft part number, not in the MMEL, not repaired by aircraft maintenance; the crew follows the operator\u2019s EFB-failure procedure.',
   show:s=>s.hw()},
  {q:'Type A = failure has NO safety effect (documents, manuals). Type B = failure has a MINOR effect (performance, mass and balance, approach charts).',
   a:'A function whose failure would be more than minor cannot be an EFB application.',
   show:s=>s.types()},
  {q:'EFB failure: you may lose charts, manuals, performance and mass-and-balance. You do NOT lose ECAM/EICAS alerts, ACARS/CPDLC or autopilot status \u2014 those are aircraft systems.',
   a:'Backup: the second EFB, or paper documents and charts as the operator prescribes. Wrong data typed into the EFB gives wrong performance, e.g. wrong take-off speeds.',
   show:s=>s.fail()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="eb-f" viewBox="0 0 360 250" role="img" aria-label="EFB"></svg></div>
  <div class="kv" id="eb-k"></div><p class="say" id="eb-say"></p><div class="ctls" id="eb-c"></div>`;
  const f=root.querySelector('#eb-f'),k=root.querySelector('#eb-k'),say=root.querySelector('#eb-say');
  let hw='port',ok=true,showT=false,msg='';
  function draw(){let s='';
   s+=hw==='port'?`<rect x="14" y="40" width="110" height="150" rx="12" style="fill:#1b232c;stroke:var(--mute);stroke-width:2"/><circle cx="69" cy="180" r="4" style="fill:#555"/><text x="69" y="208" text-anchor="middle" class="lbl2">tablet (PED)</text><text x="69" y="222" text-anchor="middle" class="lbl2">not aircraft part</text>`
    :`<rect x="10" y="40" width="118" height="150" rx="4" style="fill:#1b232c;stroke:var(--ink);stroke-width:3"/><text x="69" y="208" text-anchor="middle" class="lbl2">installed display</text><text x="69" y="222" text-anchor="middle" class="lbl2">aircraft part, approved</text>`;
   s+=ok?`<text x="69" y="110" text-anchor="middle" style="font:700 13px Barlow;fill:#2fd35b">EFB</text>`:`<text x="69" y="110" text-anchor="middle" style="font:700 13px Barlow;fill:#ff3b30">FAILED</text>`;
   APPS.forEach(([n,t,efb],i)=>{const y=14+i*28,lost=!ok&&efb;s+=`<rect x="140" y="${y}" width="214" height="24" rx="5" style="fill:${efb?(lost?'var(--bad)':'var(--good)'):'var(--bg)'};stroke:var(--line)"/><text x="148" y="${y+16}" style="font:600 11px Barlow;fill:${efb?'#fff':'var(--ink)'}">${lost?'\u2717 ':efb?'\u2713 ':''}${n}</text>`;
    if(showT||!efb)s+=`<text x="348" y="${y+16}" text-anchor="end" style="font:700 11px Barlow;fill:${efb?'#fff':'var(--mute)'}">${efb?'Type '+t:'aircraft'}</text>`});
   f.innerHTML=s;
   k.innerHTML=`<div><small>Hardware</small><b style="font-size:17px">${hw==='port'?'portable':'installed'}</b></div><div><small>EFB</small><b style="color:${ok?'var(--good)':'var(--bad)'}">${ok?'OK':'failed'}</b></div><div><small>Aircraft part</small><b>${hw==='port'?'no':'yes'}</b></div>`;
   say.innerHTML=msg||'Green = EFB applications; white = aircraft systems that do not depend on the EFB.'}
  const c=root.querySelector('#eb-c');
  const sH=U.seg(c,{label:'Hardware',opts:[['port','Portable'],['inst','Installed']],val:'port',on:v=>{hw=v}});
  const sF=U.seg(c,{label:'EFB',opts:[['ok','Working'],['fail','Failed']],val:'ok',on:v=>{ok=v==='ok'}});
  const sT=U.seg(c,{label:'Software type labels',opts:[['off','Hide'],['on','Show']],val:'off',on:v=>{showT=v==='on'}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  return{
   hw(){clr();sF.set('ok');sH.set('port');msg='Portable: a PED, not part of the certified aircraft, not in the MMEL.';L(()=>{sH.set('inst');msg='Installed: an aircraft part with airworthiness approval.'},2600)},
   types(){clr();sF.set('ok');sT.set('on');msg='Type A: documents and manuals (no safety effect). Type B: performance, M&B, charts (minor effect).'},
   fail(){clr();sT.set('off');sF.set('ok');L(()=>{sF.set('fail');msg='EFB failed: charts, manuals, performance and M&B lost. ECAM/EICAS, ACARS and AFCS keep working. Use the backup EFB or paper.'},500)}
  };
 }
});
}
