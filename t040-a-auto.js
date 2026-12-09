/* 040-03-07 Advanced cockpit automation (+ situational awareness from 040-03-02).
   Advantages: reduces manual-flying workload, precise long-term control of set values, waiting for rare events,
   monitoring limits. Humans better at: qualitative decisions, detecting unusual conditions (smell, noise), creativity,
   adaptability to novel situations. Irony of automation: it takes over the easy tasks and makes difficult tasks even
   more difficult; it gives humans new tasks (monitoring). Drawbacks: loss of manual skills, programming slips, crew
   communication needs greater effort, out of the loop. Complacency: belief in infallibility -> reduced monitoring;
   passive monitoring = watching rather than analysing; blinkered attention = fixating on one part of the system.
   Mode awareness = knowing the active mode and how it interacts with phase/pilot input; mode confusion when a mode
   changes (e.g. autothrottle reverts) and the crew misunderstands. Countermeasures: treat automation as a crew
   member to cross-check, call-outs to increase mode awareness, practise manual flying, keep a mental picture,
   cross-check programming before acceptance, avoid programming in critical phases, downgrade automation level when
   workload is high. Human-centred automation assists the pilot. SA = perception, comprehension, projection
   (Endsley); "perception matches reality"; lost by fixation, interruptions, both pilots heads-down. */
{
const U=ATPL.U;
ATPL.add({id:'au-auto',subj:'040',sub:'040-03-07',n:1,
 title:'Automation: complacency, mode confusion, situational awareness',
 short:'Silent mode reversion vs active, passive and blinkered monitoring; irony of automation; human vs machine strengths',
 weight:'~100%',
 expl:'Automation flies more precisely than you and never gets bored, but it only does what it is set to do. The danger is on the human side: trusting it so much that you stop checking (<b>complacency</b>), watching without analysing (<b>passive monitoring</b>), staring at one item (<b>blinkered attention</b>), or not understanding which <b>mode</b> is active (mode confusion). <b>Situational awareness</b> means your picture matches reality: you perceive what is happening, understand it, and can project where it is going. Treat the automation like a crew member you cross-check.',
 traps:[
  {q:'Mode confusion: the autothrottle drops out of SPEED (e.g. after a radio altimeter fault) and the crew believes it is still managing speed.',
   a:'Mode awareness = knowing the active mode and how it interacts with the flight phase and pilot inputs. Call-outs of mode changes increase it.',
   show:s=>s.run('blink')},
  {q:'Complacency = less monitoring and cross-checking because of belief in the infallibility of the automatics. Passive monitoring = watching instead of analysing.',
   a:'Cure: regard the automatic system as another crew member that must be cross-checked.',
   show:s=>s.run('pass')},
  {q:'Situational awareness = perception of the elements in space and time, comprehension of their meaning, projection of their status into the near future; "perception matches reality".',
   a:'Lost by fixating on one parameter, interruptions, or both pilots heads-down reprogramming the FMS.',
   show:s=>s.run('act')},
  {q:'Irony of automation: it replaces the easy tasks and makes the already difficult tasks even more difficult; it does not remove humans, it gives them new tasks.',
   a:'Drawbacks: loss of manual skills, programming slips, crew communication needs more effort. Practise manual flying and keep a mental picture.',
   show:s=>s.fms(0)},
  {q:'High workload with many ATC changes: downgrade to a simpler level of automation rather than reprogramming the FMS heads-down; cross-check programming before accepting it.',
   a:'Machines are better at holding a value and waiting for rare events; humans at qualitative decisions, unusual smells/noises and novel situations.',
   show:s=>s.fms(1)}
 ],
 build(root){
  root.innerHTML=`<div class="fig" id="aa-f"></div><div class="kv" id="aa-k"></div><p class="say" id="aa-say"></p><div class="ctls" id="aa-c"></div>`;
  const f=root.querySelector('#aa-f'),k=root.querySelector('#aa-k'),say=root.querySelector('#aa-say'),c=root.querySelector('#aa-c');
  let t=0,spd=160,mode='SPEED',det=false,msg='',run=false,fms=-1;
  const DT={act:2.5,pass:9,blink:99};
  function draw(){let s='';
   s+=`<rect x="10" y="6" width="340" height="30" rx="6" style="fill:#0a0e13"/>`;
   const cols=[['A/THR',mode,mode==='SPEED'?'#43d27a':'#f2b630'],['VERT','G/S','#43d27a'],['LAT','LOC','#43d27a']];
   cols.forEach((x,i)=>{const X=18+i*118;s+=`<text x="${X}" y="26" style="font:600 11px Barlow,sans-serif;fill:#9aa6b3">${x[0]}</text><text x="${X+38}" y="27" style="font:700 14px 'Barlow Condensed',sans-serif;fill:${x[2]}">${x[1]}</text>`;
    if(i===0&&mode!=='SPEED'&&t<4)s+=`<rect x="${X+34}" y="11" width="64" height="21" rx="2" style="fill:none;stroke:#e9eef3"/>`});
   // speed tape
   const y0=150;s+=`<rect x="20" y="50" width="70" height="200" rx="6" style="fill:#0a0e13"/>`;
   for(let v=100;v<=200;v+=10){const y=y0-(v-spd)*3;if(y>54&&y<246)s+=`<line x1="72" y1="${y}" x2="90" y2="${y}" style="stroke:#dfe6ec"/><text x="66" y="${y+4}" text-anchor="end" style="font:500 11px Barlow,sans-serif;fill:#dfe6ec">${v}</text>`}
   const yv=y0-(120-spd)*3;if(yv<246)s+=`<rect x="84" y="${Math.max(54,yv)}" width="6" height="${246-Math.max(54,yv)}" style="fill:#ff4a3d"/>`;
   s+=`<path d="M20 ${y0-12} h52 l10 12 l-10 12 h-52 z" style="fill:#0a0e13;stroke:#f2b630"/><text x="62" y="${y0+5}" text-anchor="end" style="font:700 15px 'Barlow Condensed',sans-serif;fill:${spd<125?'#ff4a3d':'#e9eef3'}">${Math.round(spd)}</text>`;
   s+=`<text x="55" y="268" text-anchor="middle" class="lbl2">target 160</text>`;
   // crew eyes
   const g=gM.get();const tx=g==='blink'?'Eyes: radio altimeter fault':g==='pass'?'Eyes: on the panel, not analysing':'Eyes: scan FMA, speed, path';
   s+=`<text x="110" y="70" class="lbl">${tx}</text>`;
   if(fms>=0){s+=`<text x="110" y="100" class="lbl" style="fill:${fms?'var(--good)':'var(--bad)'}">${fms?'Automation downgraded (HDG, V/S):':'Both pilots heads-down in the FMS:'}</text><text x="110" y="118" class="lbl" style="fill:${fms?'var(--good)':'var(--bad)'}">${fms?'heads-up, picture kept':'nobody flies or looks out'}</text>`}
   s+=`<text x="110" y="${fms>=0?150:100}" class="lbl2">Situational awareness:</text><text x="110" y="${fms>=0?168:118}" class="lbl2">perceive \u2192 comprehend \u2192 project</text>`;
   const sa=fms===0?25:det?95:mode==='SPEED'?90:Math.max(10,90-t*9);
   s+=`<rect x="110" y="${fms>=0?178:128}" width="230" height="12" rx="6" style="fill:var(--line)"/><rect x="110" y="${fms>=0?178:128}" width="${(230*sa/100).toFixed(0)}" height="12" rx="6" style="fill:${sa<50?'var(--bad)':'var(--good)'}"/>`;
   f.innerHTML=`<svg viewBox="0 0 360 276">${s}</svg>`;
   k.innerHTML=`<div><small>A/THR mode</small><b>${mode}</b></div><div><small>Speed</small><b class="${spd<125?'dn':''}">${Math.round(spd)}<i>kt</i></b></div><div><small>Detected</small><b class="${det?'up':run?'dn':''}">${det?Math.round(DT[g])+' s':run?'not yet':'\u2013'}</b></div>`;
   say.innerHTML=msg||'Pick a monitoring style and start: the autothrottle will silently drop out of SPEED mode.'}
  const gM=U.seg(c,{label:'Crew monitoring',opts:[['act','Active (cross-check)'],['pass','Passive'],['blink','Blinkered']],val:'act',on:()=>{msg='';draw()}});
  const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Start approach';c.appendChild(b);
  b.addEventListener('click',()=>start());
  function start(){t=0;spd=160;mode='SPEED';det=false;msg='';run=true;fms=-1;
   U.later(()=>{if(run&&t<1.2)mode='THR IDLE'},0)}
  U.loop(dt=>{if(run){t+=dt;if(t>1&&mode==='SPEED'&&!det)mode='THR IDLE';const g=gM.get();
    if(!det&&t>1+DT[g]){det=true;mode='SPEED';msg=g==='act'?'Active cross-check: "A/THR mode change?" spotted at once, speed recovered.':'Passive monitoring: noticed late, with a big speed loss.'}
    if(mode!=='SPEED')spd=Math.max(110,spd-dt*4.5);else if(spd<160)spd=Math.min(160,spd+dt*6);
    if(!det&&spd<=118&&g==='blink')msg='Blinkered on the radio altimeter fault: nobody sees the idle thrust. Speed far below target: <b>mode confusion</b>.';
    if(t>16)run=false}
   draw()});
  return{
   run(m){gM.set(m,false);start();if(m==='act')msg='';},
   fms(v){run=false;spd=160;mode='SPEED';det=false;t=0;fms=v;msg=v?'Many ATC changes at high workload: <b>downgrade</b> to a simpler automation level and keep flying and looking.':'Irony of automation: the hard moment (busy terminal area) becomes even harder: both heads-down, situational awareness falls.';draw()}
  };
 }
});
}
