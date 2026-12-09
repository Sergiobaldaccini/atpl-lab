/* 040-03-01 Information-processing model (Wickens style). Stimuli above the sensory THRESHOLD -> sensory stores
   (iconic ~0.5-1 s, echoic ~2-4 s; first stage = sensory stimulation) -> perception (filtering + interpretation,
   bottom-up from data, top-down from experience/expectation; figure-ground; subjective, persuasive, resistant to
   correction) -> attention (limited central decision maker; selective attention needed) -> working/short-term
   memory (about 7 +/- 2 unrelated items, about 20 s unless rehearsed, very sensitive to interruption; chunking and
   mnemonics help) -> long-term memory (practically unlimited: semantic = facts/meaning, more accurate and lasting;
   episodic = events, open to suggestion; procedural = skills/motor programmes; transfer by rehearsal, consolidated
   by sleep; retrieval harder if not used) -> response. */
{
const U=ATPL.U;
ATPL.add({id:'ip-model',subj:'040',sub:'040-03-01',n:1,
 title:'Information processing and memory',
 short:'Sensory store \u2192 perception \u2192 attention \u2192 working memory (~7 items, ~20 s) \u2192 long-term memory',
 weight:'~45%',
 expl:'Everything you sense first sits for a moment in a <b>sensory store</b> (about a second for vision). <b>Perception</b> then filters it and gives it meaning, using what you already know and expect, so two pilots can hear the same call and understand different things. What you attend to goes into <b>working (short-term) memory</b>: only about <b>7 unrelated items</b>, kept for about <b>20 seconds</b> unless you repeat them, and wiped easily by an <b>interruption</b>. Repetition moves things into <b>long-term memory</b>, which is practically unlimited: facts (semantic), events (episodic) and skills (procedural).',
 traps:[
  {q:'Working memory holds about 7 (\u00b12) unrelated items for about 20 s unless rehearsed. A clearance with heading, level, frequency and code can overflow it: write it down, read it back.',
   a:'Chunking (115 75 instead of 1-1-5-7-5) and mnemonics (I\u2019M SAFE) help get more in.',
   show:s=>s.msg(10,0,0)},
  {q:'Working memory is very sensitive to interruptions: a squawk not yet set is lost if the cabin crew asks a question in between.',
   a:'What you must hold in working memory is the code given but NOT YET set; once set, the transponder remembers it for you.',
   show:s=>s.msg(4,1,0)},
  {q:'Long-term memory: semantic (facts and meaning, more accurate and lasting), episodic (events, easily changed by suggestion and expectation), procedural (skills). Capacity practically unlimited; the problem is retrieving what you do not use.',
   a:'Retrograde amnesia mostly hits episodic memory. Rehearsal and sleep consolidate long-term memory.',
   show:s=>s.msg(4,0,1)},
  {q:'Perception = sensory data (bottom-up) + experience and expectation (top-down). It filters out some information and fills gaps. A wrong perception is persuasive and very resistant to correction.',
   a:'Two crew members may perceive different details of the same ATC message. First stage of the whole process: sensory stimulation above a threshold.',
   show:s=>s.expect()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="im-f" viewBox="0 0 360 240" role="img" aria-label="Information processing model"></svg></div>
  <div class="kv" id="im-k"></div><p class="say" id="im-say"></p><div class="ctls" id="im-c"></div>`;
  const f=root.querySelector('#im-f'),k=root.querySelector('#im-k'),say=root.querySelector('#im-say'),c=root.querySelector('#im-c');
  let msg='',items=[],t=0,lost=0,intr=0,ltm=0,exp=0;
  const POOL=['HDG 255','FL 275','1','1','5','7','5','SQ 4','2','7','2','QNH 1002'];
  function draw(dt){t+=dt;
   items.forEach(it=>{it.age+=dt;if(sR.get()==='1')it.age=Math.min(it.age,5)});
   const before=items.length;items=intr?[]:items.filter(it=>it.age<20);lost+=before-items.length;intr=0;
   let s='';const B=(x,y,w,h,l,sub,col)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" style="fill:var(--card);stroke:${col||'var(--ink)'}"/><text x="${x+w/2}" y="${y+16}" text-anchor="middle" class="lbl">${l}</text><text x="${x+w/2}" y="${y+30}" text-anchor="middle" class="lbl2">${sub}</text>`;
   s+=B(6,10,82,40,'Senses','threshold')+B(96,10,82,40,'Sensory store','~1 s')+B(186,10,82,40,'Perception',exp?'expectation!':'filter + meaning',exp?'var(--bad)':'')+B(276,10,78,40,'Attention','limited');
   [88,178,268].forEach(x=>s+=`<path d="M${x} 30 h8" style="stroke:var(--ink);stroke-width:2"/>`);
   s+=`<path d="M315 50 V70 H180 V78" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
   s+=`<rect x="20" y="78" width="320" height="76" rx="10" style="fill:var(--card);stroke:var(--cold);stroke-width:2"/><text x="28" y="94" class="lbl">Working memory (~7 slots, ~20 s)</text>`;
   for(let i=0;i<7;i++){const it=items[i],x=28+i*44;s+=`<rect x="${x}" y="102" width="40" height="40" rx="6" style="fill:${it?'var(--cold)':'var(--bg)'};opacity:${it?Math.max(.25,1-it.age/20):1};stroke:var(--line)"/>`;if(it)s+=`<text x="${x+20}" y="126" text-anchor="middle" style="font:700 ${it.v.length>4?8.5:12}px Barlow;fill:#fff">${it.v}</text>`}
   s+=`<path d="M180 154 V170" style="stroke:var(--ink);stroke-width:2"/><text x="190" y="166" class="lbl2">rehearsal</text>`;
   s+=`<rect x="20" y="172" width="320" height="56" rx="10" style="fill:var(--card);stroke:var(--pt);stroke-width:2"/><text x="28" y="190" class="lbl">Long-term memory (practically unlimited)</text>`;
   ['Semantic: facts','Episodic: events','Procedural: skills'].forEach((n,i)=>s+=`<rect x="${28+i*104}" y="198" width="98" height="24" rx="6" style="fill:${ltm&&i===ltm-1?'var(--pt)':'var(--bg)'};stroke:var(--line)"/><text x="${77+i*104}" y="214" text-anchor="middle" style="font:600 11px Barlow;fill:${ltm&&i===ltm-1?'#fff':'var(--ink)'}">${n}</text>`);
   f.innerHTML=s;
   k.innerHTML=`<div><small>Held</small><b>${Math.min(7,items.length)}<i>items</i></b></div><div><small>Lost</small><b class="${lost?'dn':''}">${lost}</b></div><div><small>Rehearsing</small><b>${sR.get()==='1'?'yes':'no'}</b></div>`;
   say.innerHTML=msg||'Send a clearance and watch the slots fill and fade.'}
  const sN=U.slider(c,{label:'Items in the clearance',min:2,max:12,step:1,val:6});
  const sR=U.seg(c,{label:'Rehearse (repeat it)',opts:[['0','No'],['1','Yes']],val:'0'});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Send clearance</button><button type="button" class="btn">Interruption</button>';c.appendChild(bt);
  const [bS,bI]=bt.querySelectorAll('button');
  const send=(n,chunk)=>{items=[];lost=0;const src=chunk?['HDG 255','FL 275','115.75','SQ 4272']:POOL;const m=chunk?Math.min(n,4):n;for(let i=0;i<m;i++)items.push({v:src[i%src.length],age:0});if(items.length>7){lost=items.length-7;items=items.slice(0,7)}};
  bS.addEventListener('click',()=>{send(sN.get(),0);msg=sN.get()>7?`${sN.get()} items: ${sN.get()-7} did not fit.`:''});
  bI.addEventListener('click',()=>{intr=1;msg='Interruption: working memory is wiped.'});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';ltm=0;exp=0};
  return{
   msg(n,i,l){clr();sR.set('0');sN.set(n);if(l){send(4,1);ltm=1;sR.set('1');msg='Rehearsal moves items towards long-term memory. Facts go to semantic memory.';L(()=>{ltm=2;msg='Events (last week\u2019s go-around) go to episodic memory: open to suggestion.'},2000);L(()=>{ltm=3;msg='Skills (motor programmes) are procedural memory.'},4000);return}
    if(i){send(1,0);items=[{v:'SQ 4272',age:0}];msg='New squawk in working memory\u2026';L(()=>{intr=1;msg='\u2026the cabin crew asks a question: the code is gone.'},2000);return}
    send(n,0);msg=`10 unrelated digits and words: only ~7 fit, the rest are lost.`;L(()=>{send(4,1);msg='Chunked into 4 meaningful groups: everything fits.'},3500)},
   expect(){clr();exp=1;send(3,1);msg='Expecting \u201cFL 270\u201d, the pilot hears \u201cFL 275\u201d as 270: top-down processing filled the gap.'}
  };
 }
});
}
