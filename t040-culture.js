/* 040-01-04 Safety culture (James Reason): informed (collects and analyses safety data, knows the risks), reporting
   (people report errors and concerns without fear), just (honest errors/slips not punished; reckless behaviour, gross
   negligence and wilful violations are), flexible (adapts, decisions by experts on the spot), learning (draws
   conclusions and changes processes). Open vs closed culture (errors discussed vs hidden; crew can speak up or not).
   Good safety culture: management provides resources, trust, transparency, communication; responsibility at all
   levels, accountability largely with management; relatively enduring, resistant to change; influenced by national
   culture (e.g. high power distance -> obeying authority over safety). FRMS = data-driven -> learning culture. */
{
const U=ATPL.U;
const B=[['slip','Honest slip: wrong figure in the tech log','learn'],['mist','Mistake: misjudged a procedure','learn'],['risk','At-risk shortcut, not seen as risky','coach'],['reck','Took too little fuel on purpose','sanction']];
const R=[['inf','Informed','Collects and analyses safety data; knows where the risks are.'],['rep','Reporting','People report errors and concerns without fear of blame.'],['just','Just','Honest errors are not punished; reckless or intentional violations are.'],['flex','Flexible','Adapts to demands; decisions can move to the expert on the spot.'],['learn','Learning','Draws conclusions from the data and actually changes processes.']];
ATPL.add({id:'hf-culture',subj:'040',sub:'040-01-04',n:1,
 title:'Safety culture: just, reporting, open',
 short:'Reason\u2019s five parts (informed, reporting, just, flexible, learning); just culture line; open vs closed; management provides the resources',
 weight:'~100%',
 expl:'<b>Safety culture</b> is \u201chow we really do things here\u201d when nobody is checking. James Reason split it into five parts: <b>informed</b> (we collect and analyse safety data), <b>reporting</b> (people report without fear), <b>just</b> (honest errors are not punished, but recklessness and deliberate violations are), <b>flexible</b> and <b>learning</b> (we change things because of what we found). In an <b>open culture</b> errors are discussed openly; in a <b>closed culture</b> they are hidden and the crew cannot speak up. Culture is built from the top: management must give the resources.',
 traps:[
  {q:'JUST culture: unintentional slips and errors are not punished, so people report them; reckless behaviour, gross negligence and wilful violations are not tolerated.',
   a:'Suspending a pilot for an honest slip in the logbook is NOT just culture. Sanctioning someone who took too little fuel on purpose IS.',
   show:s=>s.beh('slip')},
  {q:'Reason\u2019s components: INFORMED (collects and analyses data), REPORTING, JUST, FLEXIBLE, LEARNING (learns from mistakes and changes; FRMS fits a learning culture).',
   a:'<span class="no">Not</span> Reason\u2019s components: \u201cnon-punitive\u201d, \u201canti-authority\u201d, \u201cclosed\u201d, \u201creactive\u201d.',
   show:s=>s.parts()},
  {q:'CLOSED culture: errors are not discussed (the captain shouts and moves on, or says nothing), findings stay locked inside, the crew cannot voice opinions. OPEN culture: errors are discussed openly; all levels take part in improving safety.',
   a:'Civil aviation as a whole is an open culture: safety information is shared.',
   show:s=>s.open(0)},
  {q:'What builds a good safety culture: management that provides the resources, trust, transparency and communication, a non-punitive reporting system. Fear, punishment and blame destroy it.',
   a:'A company that says \u201csafety first\u201d but rewards only efficiency shows low resilience. National culture (e.g. obeying authority) can override safety culture.',
   show:s=>s.open(1)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="cu-f" viewBox="0 0 360 230" role="img" aria-label="Safety culture"></svg></div>
  <div class="kv" id="cu-k"></div><p class="say" id="cu-say"></p><div class="ctls" id="cu-c"></div>`;
  const f=root.querySelector('#cu-f'),k=root.querySelector('#cu-k'),say=root.querySelector('#cu-say');
  let beh='slip',pol='just',open=1,hl=null,t=0,msg='',reports=0;
  function resp(){const b=B.find(x=>x[0]===beh)[2];if(pol==='blame')return 'sanction';return b}
  function draw(dt){t+=dt;let s='';
   // just culture line
   s+=`<text x="10" y="18" class="lbl">Behaviour \u2192 response <tspan style="fill:var(--bad)">(- - - just-culture line)</tspan></text>`;
   B.forEach(([id,n,r],i)=>{const y=26+i*30,on=id===beh;const rr=pol==='blame'?'sanction':r;
    s+=`<rect x="10" y="${y}" width="200" height="24" rx="5" style="fill:${on?'var(--ip)':'var(--card)'};stroke:var(--line)"/><text x="16" y="${y+16}" style="font:600 10px Barlow;fill:${on?'#fff':'var(--ink)'}">${n}</text>`;
    const col=rr==='sanction'?'var(--bad)':rr==='coach'?'var(--hot)':'var(--good)';const lab=rr==='sanction'?'sanction':rr==='coach'?'coach':'learn, no blame';
    s+=`<path d="M212 ${y+12} h20" style="stroke:var(--mute);stroke-width:2"/><rect x="236" y="${y}" width="114" height="24" rx="5" style="fill:${on?col:'var(--bg)'};stroke:${col};stroke-width:2"/><text x="293" y="${y+16}" text-anchor="middle" style="font:700 10.5px Barlow;fill:${on?'#fff':'var(--ink)'}">${lab}</text>`});
   s+=`<line x1="10" y1="${26+3*30-3}" x2="350" y2="${26+3*30-3}" style="stroke:var(--bad);stroke-width:2;stroke-dasharray:5 4"/>`;
   // Reason components
   R.forEach(([id,n],i)=>{const x=10+i*69,on=hl==='all'||hl===id;s+=`<rect x="${x}" y="152" width="64" height="30" rx="6" style="fill:${on?'var(--good)':'var(--card)'};stroke:var(--line)"/><text x="${x+32}" y="171" text-anchor="middle" style="font:700 10.5px Barlow;fill:${on?'#fff':'var(--ink)'}">${n}</text>`});
   // reports meter
   const trust=(pol==='just'?1:.2)*(open?1:.4);reports+=(trust*100-reports)*Math.min(1,dt*.8);
   s+=`<text x="10" y="204" class="lbl2">error reports received</text><rect x="10" y="210" width="340" height="12" rx="6" style="fill:var(--line)"/><rect x="10" y="210" width="${reports*3.4}" height="12" rx="6" style="fill:${reports>60?'var(--good)':'var(--bad)'}"/>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Policy</small><b style="font-size:16px">${pol==='just'?'just':'blame'}</b></div><div><small>Culture</small><b style="font-size:16px">${open?'open':'closed'}</b></div><div><small>Reports</small><b>${Math.round(reports)}<i>%</i></b></div>`;
   say.innerHTML=msg||(resp()==='sanction'&&beh!=='reck'?'<span class="no">Blame for an honest error</span>: people stop reporting, and the organisation goes blind.':'Choose a behaviour and a policy.')}
  const c=root.querySelector('#cu-c');
  const sB=U.seg(c,{label:'Behaviour',opts:B.map(x=>[x[0],x[1].split(':')[0]]),val:beh,on:v=>{beh=v;msg=''}});
  const sP=U.seg(c,{label:'Company policy',opts:[['just','Just culture'],['blame','Blame everyone']],val:pol,on:v=>{pol=v;msg=''}});
  const sO=U.seg(c,{label:'Errors are',opts:[['1','Discussed (open)'],['0','Hidden (closed)']],val:'1',on:v=>{open=+v;msg=''}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hl=null};
  return{
   beh(){clr();sO.set('1');sP.set('just');sB.set('slip');msg='Honest slip under a just culture: reported, discussed, fixed. No punishment.';
    L(()=>{sP.set('blame');msg='Same slip, but the company suspends the pilot: that is not a just culture, and reports collapse.'},3000);
    L(()=>{sP.set('just');sB.set('reck');msg='Deliberately taking too little fuel: below the line. A just culture sanctions it.'},6500)},
   parts(){clr();hl='all';msg='Informed, Reporting, Just, Flexible, Learning. An informed culture collects and analyses the data; a learning culture changes things because of it.';L(()=>{hl='learn'},3000)},
   open(v){clr();sP.set('just');if(v===0){sO.set('1');L(()=>{sO.set('0');msg='Closed: the captain notices the error but nobody talks about it. Fewer reports, nothing learned.'},800)}else{sO.set('1');hl='rep';msg='Trust + transparency + communication, with resources from management: reports flow and the organisation learns.'}}
  };
 }
});
}
