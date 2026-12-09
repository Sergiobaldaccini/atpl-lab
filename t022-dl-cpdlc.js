/* 022-10-02 \u00b7 CPDLC message meanings on a vertical profile: "AT [time] CLIMB TO AND MAINTAIN [level]" = start the climb at
   the time; "AT [position] CLIMB..." = start at the position; "CLIMB TO REACH [level] BY [time]" = climb at a rate so that the
   level is reached at or before the time. Responses WILCO/UNABLE/STANDBY. What can go by CPDLC: route, level, speed,
   crossing constraints, transfer to the next centre, voice contact request, emergency (MAYDAY/PAN), CHECK STUCK MICROPHONE;
   datalink clearances: pre-departure (PDC), oceanic, plus D-ATIS. Take-off and landing clearances stay on voice. */
{
const U=ATPL.U;
ATPL.add({id:'dl-cpdlc',subj:'022',sub:'022-10-02',n:3,
 title:'CPDLC messages: what they mean and what can be sent',
 short:'AT time CLIMB vs CLIMB TO REACH BY time, WILCO/UNABLE, which clearances go by datalink, stuck microphone, DCDU, PM reads',
 weight:'~35%',
 expl:'<b>CPDLC</b> (Controller-Pilot Data Link Communications) replaces many voice calls with standard text messages, shown on the <b>DCDU</b> or MCDU. Each message has a precise meaning: a <b>condition</b> (\u201cAT 1200\u201d, \u201cAT position\u201d) says <b>when to start</b>; \u201c<b>REACH</b> ... <b>BY</b>\u201d says <b>when you must be there</b>. Clearances need an answer: <b>WILCO</b>, <b>UNABLE</b> or <b>STANDBY</b>. The pilot monitoring normally reads the message aloud and both pilots check it before replying.',
 traps:[
  {q:'\u201cAT [time] CLIMB TO AND MAINTAIN [level]\u201d: START the climb at the specified time, then maintain the level.',
   a:'Not \u201creach the level at that time\u201d and not \u201cmaintain until that time\u201d. \u201cAT [position] CLIMB...\u201d works the same way with a position.',
   show:s=>s.msg('at')},
  {q:'\u201cCLIMB TO REACH [level] BY [time]\u201d: climb at a rate such that the level is reached AT OR BEFORE the specified time.',
   a:'The start time is up to you, as long as the level is reached by that time.',
   show:s=>s.msg('by')},
  {q:'CPDLC can carry: route changes, crossing constraints, speed changes, transfer to the next ATC centre, voice contact requests and emergency messages. Clearances by datalink: departure (PDC) and oceanic; D-ATIS too.',
   a:'<span class="no">Trap:</span> take-off and landing clearances, taxi clearances and \u201cmicrophone checks\u201d are not datalink items in the exam answers.',
   show:s=>s.msg('route')},
  {q:'\u201cCHECK STUCK MICROPHONE [frequency]\u201d: ATC asks the pilot to check the microphone buttons because a continuous transmission is detected on that frequency.',
   a:'It is an uplink from ATC to the pilot, not a pilot report and not an instruction to transmit blind.',
   show:s=>s.msg('mic')}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="dc-f" viewBox="0 0 360 240" role="img" aria-label="DCDU message and vertical profile"></svg></div>
  <p class="say" id="dc-say"></p><div class="ctls" id="dc-c"></div>`;
  const f=root.querySelector('#dc-f'),say=root.querySelector('#dc-say');
  const M={
   at:{l:['AT 1220 CLIMB TO','AND MAINTAIN FL370'],ok:'Start the climb at 12:20, then hold FL370.',rsp:'W/U'},
   by:{l:['CLIMB TO REACH FL370','BY 1220'],ok:'Climb at a rate that reaches FL370 at or before 12:20.',rsp:'W/U'},
   pos:{l:['AT TUDEP CLIMB TO','AND MAINTAIN FL370'],ok:'Start the climb when passing TUDEP.',rsp:'W/U'},
   route:{l:['PROCEED DIRECT TO','RESNO'],ok:'Route modification by CPDLC.',rsp:'W/U'},
   mic:{l:['CHECK STUCK MICROPHONE','127.900'],ok:'ATC detects a continuous transmission: check your PTT buttons.',rsp:'R'}
  };
  let cur='at',start=10,run=false,tt=0,ans='',msg='';
  const T0=1200;
  function draw(dt){if(run)tt=Math.min(40,tt+dt*4);const m=M[cur];let s='';
   // DCDU
   s+=`<rect x="4" y="4" width="352" height="78" rx="8" style="fill:#0a0e13"/><text x="12" y="20" style="font:600 10px Barlow;fill:#9aa6b3">DCDU \u00b7 ATC uplink \u00b7 ${ans?'answered':'OPEN'}</text>`;
   m.l.forEach((t,i)=>s+=`<text x="16" y="${42+i*18}" style="font:600 15px 'Barlow Condensed';fill:#7fc8ff">${t}</text>`);
   s+=`<text x="344" y="${74}" text-anchor="end" style="font:700 13px 'Barlow Condensed';fill:${ans==='UNABLE'?'#ff5a50':'#43d27a'}">${ans||(m.rsp==='W/U'?'WILCO / UNABLE / STBY':'ROGER')}</text>`;
   // profile: x = time 12:00..12:40
   if(cur==='route'||cur==='mic'){s+=`<text class="lbl" x="12" y="130">${cur==='route'?'Lateral clearance \u2014 no vertical profile.':'Uplink from ATC to the pilot.'}</text>`;f.innerHTML=s;say.innerHTML=msg||m.ok;return}
   const gx=40,gy=96,gw=310,gh=120,X=mn=>gx+mn/40*gw,Y=fl=>gy+gh-(fl-330)/50*gh;
   s+=`<rect x="${gx}" y="${gy}" width="${gw}" height="${gh}" style="fill:var(--bg);stroke:var(--line)"/>`;
   for(const fl of [350,370])s+=`<text class="lbl2" x="4" y="${Y(fl)+4}">FL${fl}</text><line x1="${gx}" y1="${Y(fl)}" x2="${gx+gw}" y2="${Y(fl)}" style="stroke:var(--line)"/>`;
   for(let mn=0;mn<=40;mn+=10)s+=`<text class="lbl2" x="${X(mn)-(mn==40?24:12)}" y="${gy+gh+14}">12:${String(mn).padStart(2,'0')}</text>`;
   s+=`<line x1="${X(20)}" y1="${gy}" x2="${X(20)}" y2="${gy+gh}" style="stroke:var(--cold);stroke-width:2;stroke-dasharray:5 4"/><text class="lbl2" x="${X(20)+4}" y="${gy+12}">${cur==='pos'?'TUDEP':'12:20'}</text>`;
   // aircraft path: level FL340 then climb at 1000 fpm-ish (8 min to FL370 scaled)
   const cs=cur==='by'?start:20,ce=cs+(cur==='by'?Math.max(2,20-cs)*0.9:8);
   const fl=t=>t<cs?340:t>ce?370:340+(t-cs)/(ce-cs)*30;
   const pts=[];for(let t=0;t<=tt;t+=0.5)pts.push(X(t).toFixed(1)+' '+Y(fl(t)).toFixed(1));
   if(pts.length>1)s+=`<path d="M${pts.join('L')}" style="fill:none;stroke:var(--hot);stroke-width:3"/>`;
   const okBy=cur!=='by'||ce<=20.01;
   s+=`<text class="lbl" x="${gx+6}" y="${gy+gh-8}">${cur==='by'?(okBy?'level reached by 12:20 \u2714':'too late!'):'climb starts at the '+(cur==='pos'?'position':'time')}</text>`;
   f.innerHTML=s;say.innerHTML=msg||m.ok;
  }
  const c=root.querySelector('#dc-c');
  const sM=U.seg(c,{label:'Uplinked message',opts:[['at','AT time CLIMB'],['by','REACH BY time'],['pos','AT position'],['route','Route'],['mic','Stuck mic']],val:'at',on:v=>{cur=v;tt=0;run=true;ans='';msg=''}});
  const sS=U.slider(c,{label:'REACH BY: start the climb at',min:0,max:19,val:start,fmt:v=>'12:'+String(v).padStart(2,'0'),on:v=>{start=v;tt=0;run=true}});
  const sR=U.seg(c,{label:'Reply (after both pilots check it)',opts:[['WILCO','WILCO'],['UNABLE','UNABLE'],['STANDBY','STANDBY']],val:'',on:v=>{ans=v;msg=v==='STANDBY'?'STANDBY: message stays open, a final answer must follow.':v+' sent (downlink).'}});
  run=true;U.loop(draw);
  return{msg(v){sR.set('',false);sM.set(v);if(v==='by'){sS.set(5)}}};
 }
});
}
