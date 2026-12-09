/* 040-03-04 Communication. Model: sender -> coding -> channel (noise) -> decoding -> receiver -> feedback.
   All elements can fail (sender, receiver, coding and decoding). Feedback = receiver confirms/the message is checked
   against the original meaning (closes the loop; two-way communication = clearer transfer + better social climate).
   Explicit (stated) vs implicit (left to interpretation, biased by the mental picture / expectations: hear what you
   expect, e.g. "OK" taken as take-off clearance; wrong FL readback not noticed). Verbal vs non-verbal: non-verbal
   (paralanguage: tone, pitch, volume, accent; body language) supports verbal; on the radio body language is lost so
   words and packaging matter more; "one cannot not communicate". Professional language: limited vocabulary,
   simple grammar, context gives meaning -> quick comprehension, reduces stress under workload; social language is
   imprecise and can interrupt communication in an emergency. Workload/interruptions: communication uses resources;
   exchanges become shorter and less frequent. Metacommunication = communication about communication. */
{
const U=ATPL.U;
ATPL.add({id:'cm-comm',subj:'040',sub:'040-03-04',n:1,
 title:'Communication: the loop, feedback and language',
 short:'Sender-coding-channel-decoding-receiver, feedback, explicit vs implicit, non-verbal, professional language, workload',
 weight:'~35%',
 expl:'A message leaves the <b>sender</b>, is put into words (<b>coding</b>), travels through a <b>channel</b> with noise, is interpreted (<b>decoding</b>) and reaches the <b>receiver</b>. Every one of these steps can fail. Only <b>feedback</b> (read-back, confirmation) closes the loop and shows the message arrived as meant. If the message is <b>implicit</b>, the receiver fills the gaps with what they <b>expect</b> to hear. Short, standard <b>professional language</b> survives high workload best; on the radio you lose body language, so the words must carry everything.',
 traps:[
  {q:'Feedback = the receiver confirms reception; the message is measured against the original meaning. It is what shows a message was received and understood.',
   a:'Two-way communication gives clearer information transfer and a better social climate. It is not only for ATC read-backs or quiet cruise.',
   show:s=>s.fb()},
  {q:'Implicit communication is biased by the mental picture: you hear what you expect. "OK" heard as a take-off clearance; a wrong level in a report goes unnoticed.',
   a:'Expectations can make a person "hear" the expected message while the actual one is different.',
   show:s=>s.expect()},
  {q:'Professional language: limited vocabulary, simple grammar, context gives meaning. Under workload it gives quick comprehension and reduces stress.',
   a:'Social language, even between native speakers, is imprecise and can interrupt communication in an emergency.',
   show:s=>s.lang()},
  {q:'High workload and interruptions: communication uses mental resources; exchanges become shorter and less frequent. Visual system messages can interrupt the flow of work.',
   a:'Do not send a complex message to someone who is already overloaded.',
   show:s=>s.load()},
  {q:'Non-verbal communication (tone, pitch, volume, accent = paralanguage; body language) supports verbal communication and shows emotions and interest.',
   a:'It is not universal, not always clear and not always intentional; silence also communicates ("one cannot not communicate"). On the radio it is reduced, so the choice of words matters more.',
   show:s=>s.radio()}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="cc-f"></div><div class="kv" id="cc-k"></div><p class="say" id="cc-say"></p><div class="ctls" id="cc-c"></div>`;
  const f=root.querySelector('#cc-f'),k=root.querySelector('#cc-k'),say=root.querySelector('#cc-say'),c=root.querySelector('#cc-c');
  let msg='',t=0,exp=false;
  function calc(){const W=sW.get(),N=sN.get(),fb=gF.get()==='1',pro=gL.get()==='p',face=gC.get()==='f';
   let q=100-N*0.45-W*0.25-(pro?0:W*0.22)-(face?0:8)-(exp?25:0);q=Math.max(5,Math.min(99,q));
   const caught=fb?(100-q)*0.85:0;const fin=Math.min(99,q+caught);
   return{W,N,fb,pro,face,q,fin,len:W>60?'short':'normal',freq:W>60?'rare':'normal'}}
  function draw(){const r=calc();let s='';
   const box=(x,lab,col)=>`<rect x="${x}" y="40" width="62" height="40" rx="8" style="fill:var(--card);stroke:${col||'var(--line)'};stroke-width:2"/><text x="${x+31}" y="64" text-anchor="middle" class="lbl">${lab}</text>`;
   s+=box(4,'Sender')+box(294,'Receiver');
   s+=`<rect x="80" y="44" width="56" height="32" rx="6" style="fill:none;stroke:var(--cold);stroke-dasharray:4 3"/><text x="108" y="64" text-anchor="middle" class="lbl2">coding</text>`;
   s+=`<rect x="224" y="44" width="56" height="32" rx="6" style="fill:none;stroke:var(--cold);stroke-dasharray:4 3"/><text x="252" y="64" text-anchor="middle" class="lbl2">decoding</text>`;
   s+=`<text x="180" y="30" text-anchor="middle" class="lbl2">channel: ${r.face?'voice + body language':'radio / intercom'}${exp?' \u00b7 receiver EXPECTS a clearance':''}</text>`;
   let wv='';for(let x=140;x<=220;x+=2){const y=60+Math.sin(x/4+t*6)*(2+r.N/12)+(Math.random()-.5)*r.N/8;wv+=(x===140?'M':'L')+x+' '+y.toFixed(1)}
   s+=`<path d="${wv}" style="fill:none;stroke:var(--hot);stroke-width:2"/>`;
   const px=140+((t*40)%80);s+=`<circle cx="${px}" cy="60" r="5" style="fill:var(--ink)"/>`;
   s+=`<path d="M325 82 v30 H35 v-28" style="fill:none;stroke:${r.fb?'var(--good)':'var(--line)'};stroke-width:2.5;${r.fb?'':'stroke-dasharray:5 5'}"/><path d="M29 90 l6 -9 l6 9 z" style="fill:${r.fb?'var(--good)':'var(--line)'}"/>`;
   s+=`<text x="180" y="128" text-anchor="middle" class="lbl" style="fill:${r.fb?'var(--good)':'var(--mute)'}">${r.fb?'FEEDBACK: read-back / confirmation':'no feedback: errors stay hidden'}</text>`;
   s+=`<text x="180" y="152" text-anchor="middle" class="lbl2">workload ${r.W}% \u00b7 noise ${r.N}% \u00b7 ${r.pro?'professional':'social'} language${exp?' \u00b7 receiver expects a message':''}</text>`;
   f.innerHTML=`<svg viewBox="0 0 360 162">${s}</svg>`;
   k.innerHTML=`<div><small>Understood first time</small><b class="${r.q<70?'dn':''}">${Math.round(r.q)}<i>%</i></b></div><div><small>After feedback</small><b class="${r.fin<80?'dn':'up'}">${Math.round(r.fin)}<i>%</i></b></div><div><small>Exchanges</small><b>${r.len}</b></div>`;
   say.innerHTML=msg||'Change workload, noise, language, channel and feedback and watch how much of the message gets through.'}
  const sW=U.slider(c,{label:'Workload / interruptions',min:0,max:100,val:30,fmt:v=>v+' %',on:()=>{msg='';draw()}});
  const sN=U.slider(c,{label:'Channel noise',min:0,max:100,val:10,fmt:v=>v+' %',on:()=>{msg='';draw()}});
  const gL=U.seg(c,{label:'Language',opts:[['p','Professional'],['s','Social']],val:'p',on:()=>{msg='';draw()}});
  const gC=U.seg(c,{label:'Channel',opts:[['f','Face to face'],['r','Radio']],val:'f',on:()=>{msg='';draw()}});
  const gF=U.seg(c,{label:'Feedback',opts:[['1','Read-back'],['0','None']],val:'1',on:()=>{msg='';draw()}});
  U.loop(dt=>{t+=dt;draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';exp=false};
  return{
   fb(){clr();sW.set(40,false);sN.set(40,false);gF.set('0',false);msg='No feedback: part of the message is lost and nobody knows it.';L(()=>{gF.set('1',false);msg='With read-back the sender checks the message against what was meant: most errors are caught.'},2500)},
   expect(){clr();sW.set(40,false);sN.set(50,false);gF.set('0',false);exp=true;msg='The receiver expects "cleared for take-off": a broken "OK..." is decoded as the expected clearance.';L(()=>{gF.set('1',false);msg='An explicit question or read-back ("confirm cleared for take-off?") would have caught it.'},3000)},
   lang(){clr();gF.set('1',false);sW.set(85,false);sN.set(20,false);gL.set('s',false);msg='High workload + social language: imprecise, open to false assumptions.';L(()=>{gL.set('p',false);msg='Professional language: short, standard, context-based: quick comprehension and less stress.'},2600)},
   load(){clr();gL.set('p',false);gF.set('1',false);sN.set(10,false);sW.set(10,false);msg='Low workload: normal exchanges.';L(()=>{sW.set(90,false);msg='Overloaded: exchanges become <b>shorter and less frequent</b>; a complex message now is likely to fail.'},2200)},
   radio(){clr();sW.set(30,false);sN.set(10,false);gC.set('f',false);msg='Face to face: tone and body language support the words.';L(()=>{gC.set('r',false);msg='Radio: body language is lost, only words and voice remain: wording and packaging matter more.'},2200)}
  };
 }
});
}
