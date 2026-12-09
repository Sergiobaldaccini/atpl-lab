/* 040-03-04 SOPs, checklists and briefings.
   SOPs: shared reference framework/commonality, promote synergy, reduce workload and errors, help decision-making,
   are a TEM countermeasure; operator's SOPs define PF/PM duties and when PM takes over. Threats: SOPs that fit the
   type/operation poorly; reversion to old habits after an SOP change or on a new type that is SIMILAR to the old one
   (more slips/lapses). SOPs are known through training and run as skill/rule-based behaviour.
   Checklists: carry out a procedure in a defined, orderly way; logical sequence; long ones subdivided; panel-scan
   order; capitals/bold/colour only for emphasis; thumb locators/cross-referenced index; NOT done at the same time as
   other tasks; go through sequentially, stay vigilant, keep situational awareness. Doing them from memory to save time
   -> items omitted (violation + lapse). After an interruption: remind the other pilot of the last action.
   Briefings: raise awareness of anticipated threats and errors, pre-activate long-term memory, adapted to the flight,
   done systematically, in low-workload periods. Commander should explain important decisions (later if needed). */
{
const U=ATPL.U;
const ITEMS=['Flight controls','Flaps','Trim','Pitot heat','Transponder','Lights','Cabin report','Take-off briefing'];
ATPL.add({id:'cm-sop',subj:'040',sub:'040-03-04',n:4,
 title:'SOPs, checklists and briefings',
 short:'Why SOPs work and when they fail, checklist design and use, interruptions, briefings',
 weight:'~20%',
 expl:'<b>SOPs</b> give the whole crew the same script, so each pilot knows what the other will do and say: fewer errors, less workload, easier decisions. A <b>checklist</b> makes sure a procedure is done completely and in order; it only works if you read it item by item and do not mix it with other jobs. Its weak points are memory, hurry and <b>interruptions</b>: an item skipped is a lapse. <b>Briefings</b> prepare the crew for the threats ahead and wake up the knowledge they will need.',
 traps:[
  {q:'SOPs give a common framework/shared reference for all crew members: they promote synergy, reduce workload and errors and help decision-making. They are a TEM countermeasure.',
   a:'Biggest threat: SOPs that fit the aircraft type or the operation poorly. SOPs do not guarantee the best solution or prevent all violations.',
   show:s=>s.run('read')},
  {q:'Checks done from memory to save time: an item is skipped (pitot heat). Skipping the checklist is a violation; the forgotten item is a lapse.',
   a:'Checklists must not be done at the same time as other tasks: go through them in sequence, stay vigilant, keep situational awareness.',
   show:s=>s.run('mem')},
  {q:'After an interruption, the pilot who interrupted should remind the other of their last action.',
   a:'Interruptions are a classic cause of skipped checklist items.',
   show:s=>s.run('int',1)},
  {q:'Good checklist design: logical sequence, long lists subdivided, panel-scan order where possible, capitals/bold/colour only to emphasise critical items, thumb locators and a cross-referenced index.',
   a:'Not all capital letters, not tiny fonts, not "the trickiest points in the middle".',
   show:s=>s.design()},
  {q:'After an SOP change, or on a new type that is very SIMILAR to the old one, the risk of slips/lapses from old habits is higher.',
   a:'Briefings: raise awareness of the expected threats and errors, pre-activate long-term memory, adapted to the flight, done every time, in low-workload periods.',
   show:s=>s.run('habit')}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="cs-f"></div><div class="kv" id="cs-k"></div><p class="say" id="cs-say"></p><div class="ctls" id="cs-c"></div>`;
  const f=root.querySelector('#cs-f'),k=root.querySelector('#cs-k'),say=root.querySelector('#cs-say'),c=root.querySelector('#cs-c');
  let st=ITEMS.map(()=>0),cur=-1,msg='',design=false,run=0;
  function draw(){let s='';
   s+=`<rect x="70" y="6" width="220" height="${ITEMS.length*26+40}" rx="10" style="fill:var(--card);stroke:var(--line)"/>`;
   s+=`<text x="180" y="26" text-anchor="middle" style="font:700 14px 'Barlow Condensed',sans-serif;fill:var(--ink)">BEFORE TAKE-OFF</text>`;
   ITEMS.forEach((t,i)=>{const y=42+i*26,v=st[i],em=design&&t==='Pitot heat';
    s+=`<rect x="80" y="${y}" width="200" height="22" rx="4" style="fill:${i===cur?'var(--cold)':'transparent'};opacity:${i===cur?.25:1}"/>`;
    s+=`<text x="88" y="${y+16}" style="font:${em?'700':'500'} 13px Barlow;fill:${em?'var(--bad)':'var(--ink)'}">${em?t.toUpperCase():t}</text>`;
    s+=`<text x="272" y="${y+16}" text-anchor="end" style="font:700 14px Barlow;fill:${v===1?'var(--good)':v===2?'var(--bad)':'var(--mute)'}">${v===1?'\u2713':v===2?'\u2717 missed':'\u2026'}</text>`});
   if(design){s+=`<rect x="290" y="${42+3*26}" width="10" height="${4*26-4}" rx="3" style="fill:var(--hot)"/><text x="304" y="${42+5*26}" class="lbl2">thumb</text><text x="304" y="${56+5*26}" class="lbl2">locator</text>`}
   f.innerHTML=`<svg viewBox="0 0 360 ${ITEMS.length*26+52}">${s}</svg>`;
   const done=st.filter(v=>v===1).length,miss=st.filter(v=>v===2).length;
   k.innerHTML=`<div><small>Items done</small><b>${done}/${ITEMS.length}</b></div><div><small>Missed</small><b class="${miss?'dn':''}">${miss}</b></div><div><small>Error type</small><b>${miss?(gM.get()==='mem'?'violation':'lapse'):'none'}</b></div>`;
   say.innerHTML=msg||'Choose how the checklist is done and press Run.'}
  const gM=U.seg(c,{label:'How the checks are done',opts:[['read','Read item by item'],['mem','From memory, in a hurry'],['int','Read, interrupted'],['habit','New similar type']],val:'read',on:()=>{msg='';draw()}});
  const gR=U.seg(c,{label:'After an interruption',opts:[['0','Just carry on'],['1','Remind last action']],val:'0',on:()=>{msg='';draw()}});
  const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Run checklist';c.appendChild(b);
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';st=ITEMS.map(()=>0);cur=-1;design=false;run++};
  function go(){const R=run,m=gM.get(),rem=gR.get()==='1';st=ITEMS.map(()=>0);cur=-1;msg='';draw();let i=0;
   const step=()=>{if(R!==run)return;if(i>=ITEMS.length){cur=-1;const miss=st.includes(2);
     msg=miss?(m==='mem'?'Done from memory to save time: pitot heat forgotten. Skipping the checklist = <b>violation</b>, the forgotten item = <b>lapse</b>.':m==='int'?'Interrupted at item 4: the reader resumed one line too far down and pitot heat was skipped (<b>lapse</b>).':'Old habits from the previous, very similar type: an item done the old way was not done at all (<b>lapse</b>).'):'All items done in sequence: this is what the checklist is for.';draw();return}
    cur=i;let v=1;
    if(m==='mem'&&i===3)v=2;
    if(m==='habit'&&i===4)v=2;
    if(m==='int'&&i===3){if(rem){msg='Interruption! ...then: "you were at <b>pitot heat</b>". Checklist resumed at the right item.';draw();tm.push(U.later(()=>{st[i]=1;i++;msg='';draw();tm.push(U.later(step,350))},1600));return}
     msg='Interruption (ATC call)...';draw();tm.push(U.later(()=>{st[i]=2;i++;msg='';draw();tm.push(U.later(step,350))},1200));return}
    st[i]=v;i++;draw();tm.push(U.later(step,m==='mem'?160:380))};
   step()}
  b.addEventListener('click',()=>{const m=gM.get();clr();gM.set(m,false);go()});
  return{
   run(m,r){clr();gM.set(m,false);gR.set(r?'1':'0',false);go()},
   design(){clr();design=true;msg='Long list subdivided, items in panel-scan order, <b>capitals and colour only for the critical item</b>, thumb locators on the pages.';draw()}
  };
 }
});
}
