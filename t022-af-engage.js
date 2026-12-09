/* 022-06-02 \u00b7 Autopilot engagement and disengagement: synchronisation (works while the AP is NOT engaged: the AP
   reference follows the current attitude so engagement is bump-free), auto-trim (AP moves the stabiliser so the elevator
   is unloaded: no out-of-trim jump at disconnect), manual trim on a conventional aircraft disengages the AP,
   intentional disconnect = aural (cavalry charge) + visual warning, CWS = pilot flies THROUGH the AP computer and
   servos with the normal control wheel, attitude held on release; TCS = servos temporarily disengaged. Indicative. */
{
const U=ATPL.U;
ATPL.add({id:'af-engage',subj:'022',sub:'022-06-02',n:2,
 title:'Engage, sync, auto-trim, CWS and disconnect',
 short:'Synchronisation for a smooth engagement, auto-trim so the disconnect is clean, CWS vs TCS, and the warnings when the autopilot drops out',
 weight:'~20%',
 expl:'Before you engage the autopilot, its <b>synchronisation</b> circuit keeps copying the aircraft\u2019s present attitude, so when you press CMD it starts from where you are and <b>nothing jerks</b>. While engaged, the <b>auto-trim</b> moves the stabiliser so the elevator is never left holding a load: when the autopilot is switched off the aircraft is <b>in trim</b> and does not jump. In <b>CWS</b> (control wheel steering) you move the normal control wheel and the <b>autopilot computer and servos</b> move the surfaces; let go and it holds the new attitude. Every disconnection, even a wanted one, gives an <b>aural and a visual warning</b>.',
 traps:[
  {q:'Synchronisation operates only while the autopilot is NOT engaged (it is inhibited once engaged). Its purpose: a smooth, bump-free ENGAGEMENT.',
   a:'<span class="no">Trap:</span> it does not protect the disengagement \u2014 that is the job of auto-trim. If sync fails, engaging the AP gives a jerk towards the old reference.',
   show:s=>s.sync()},
  {q:'With the AP engaged the aircraft is kept in trim (control loads very low), so a disconnection or failure gives no large flight-path deviation.',
   a:'If the AP had to hold an out-of-trim load on the elevator, the aircraft would pitch as soon as the AP lets go.',
   show:s=>s.trim()},
  {q:'Conventional (non-FBW) aircraft: using the manual/electric pitch trim, setting stab trim cut-out, or losing the AP\u2019s hydraulic system disengages the autopilot. Forcing the controls (override) also disconnects it.',
   a:'Trimming against the AP would leave it fighting an out-of-trim load. Exact disconnect logic is type-dependent.',
   show:s=>s.pilottrim()},
  {q:'Intentional disconnect with the button on the control wheel or sidestick: aural (e.g. cavalry charge) AND visual warning, for a short time; pressing the button again silences it.',
   a:'<span class="no">Trap:</span> \u201cno warning because it was intentional\u201d or \u201cvisual only\u201d are wrong. Ways to disconnect: wheel/stick button, MCP/FCU button, overriding the controls, (sidestick) priority/takeover button.',
   show:s=>s.disc()},
  {q:'CWS: the pilot manoeuvres with the normal control wheel, the AP computer and actuators move the surfaces; on release the AP holds the attitude reached. TCS: the servos are temporarily disengaged while the button is held.',
   a:'Two autopilots may be engaged at the same time only for autoland (and go-around).',
   show:s=>s.cws()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="en-f" viewBox="0 0 360 210" role="img" aria-label="Autopilot pitch channel"></svg></div>
  <div class="kv" id="en-k"></div><p class="say" id="en-say"></p><div class="ctls" id="en-c"></div>`;
  const f=root.querySelector('#en-f'),k=root.querySelector('#en-k'),say=root.querySelector('#en-say');
  const disc=()=>{const load=el;return -load*6};
  let ap='off',sync=true,atrim=true,th=5,ref=0,el=0,stab=0,col=0,warn=0,msg='',ph=0;
  const need=()=>0.75; let kick=0; // elevator+stab deflection needed to fly at this speed (indicative)
  function step(dt){ph+=dt;warn=Math.max(0,warn-dt);
   if(ap==='off'){ if(sync)ref=th; th+=kick*dt*2; kick*=Math.max(0,1-dt*0.9); el=need()-stab; }
   else{
    if(ap==='cws'&&Math.abs(col)>0.05){ref+=col*4*dt}
    const err=ref-th; const elc=need()-stab+err*0.8;
    el+=(elc-el)*Math.min(1,dt*3); th+=(el+stab-need())*dt*3;
    if(atrim){const tr=Math.max(-1,Math.min(1,el*1.2))*dt*0.8;stab+=tr;el-=tr}
   }
  }
  function draw(dt){step(dt);
   let s='';const ax=150,ay=120;
   s+=`<line x1="6" y1="${ay}" x2="354" y2="${ay}" style="stroke:var(--line);stroke-dasharray:3 5"/>`;
   s+=`<g transform="rotate(${(-th*2).toFixed(2)} ${ax} ${ay})"><path d="M${ax-110} ${ay}Q${ax-110} ${ay-12} ${ax-80} ${ay-12}H${ax+80}Q${ax+108} ${ay-8} ${ax+114} ${ay}Q${ax+108} ${ay+8} ${ax+80} ${ay+9}H${ax-80}Q${ax-110} ${ay+9} ${ax-110} ${ay}Z" style="fill:var(--card);stroke:var(--ink);stroke-width:1.5"/>
   <path d="M${ax-104} ${ay-8}L${ax-120} ${ay-42}H${ax-100}L${ax-80} ${ay-10}Z" style="fill:var(--ink)"/>
   <g transform="rotate(${(-stab*6).toFixed(1)} ${ax-100} ${ay-2})"><path d="M${ax-80} ${ay-2}H${ax-112}" style="stroke:var(--cold);stroke-width:5;stroke-linecap:round"/>
   <g transform="rotate(${(-el*14).toFixed(1)} ${ax-112} ${ay-2})"><path d="M${ax-112} ${ay-2}h-20" style="stroke:var(--hot);stroke-width:4;stroke-linecap:round"/></g></g></g>`;
   s+=`<text class="lbl2" x="6" y="200"><tspan style="fill:var(--cold)">\u25a0 stabiliser (trim)</tspan>  <tspan style="fill:var(--hot)">\u25a0 elevator</tspan></text>`;
   // AP reference bug
   s+=`<text class="lbl2" x="250" y="16">pitch scale</text><rect x="300" y="24" width="50" height="150" rx="6" style="fill:var(--bg);stroke:var(--line)"/>`;
   for(let d=-10;d<=15;d+=5){const y=99-d*5;s+=`<line x1="300" y1="${y}" x2="312" y2="${y}" style="stroke:var(--mute)"/><text class="lbl2" x="316" y="${y+4}">${d}</text>`}
   s+=`<path d="M300 ${99-th*5}l-12 -6v12z" style="fill:var(--ink)"/><path d="M350 ${99-ref*5}l10 -6v12z" style="fill:${ap==='off'?'var(--mute)':'var(--good)'}"/>`;
   s+=`<text class="lbl2" x="226" y="${Math.min(190,Math.max(30,99-th*5+4))}">attitude \u25b6</text>`;
   // status
   const apc=ap==='off'?'var(--mute)':'var(--good)';
   s+=`<rect x="6" y="6" width="96" height="30" rx="6" style="fill:#0a0e13"/><text x="54" y="26" text-anchor="middle" style="font:700 15px 'Barlow Condensed';fill:${ap==='off'?'#8a96a3':'#43d27a'}">${ap==='off'?'AP OFF':ap==='cmd'?'AP CMD':'AP CWS'}</text>`;
   if(warn>0){const on=Math.sin(ph*12)>0;s+=`<rect x="110" y="6" width="130" height="30" rx="6" style="fill:${on?'#d1242f':'#5a1014'}"/><text x="175" y="26" text-anchor="middle" style="font:700 14px 'Barlow Condensed';fill:#fff">AP DISC \u266a\u266a</text>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>Pitch</small><b>${th.toFixed(1)}<i>\u00b0</i></b></div><div><small>Elevator load</small><b>${Math.abs(el)<0.08?'none':el.toFixed(2)}</b></div><div><small>Sync</small><b>${sync?'OK':'FAIL'}</b></div>`;
   say.innerHTML=msg||(ap==='off'?'AP off: '+(sync?'synchronisation keeps the AP reference on the present attitude.':'<b>sync failed</b>: the AP reference is stuck \u2014 engaging now will jerk the aircraft.'):ap==='cws'?'CWS: move the wheel \u2014 the AP servos fly the new attitude and hold it when you let go.':'AP engaged'+(atrim?', auto-trim keeps the elevator unloaded.':' \u2014 <b>auto-trim off</b>: the elevator holds a load.'))}
  const c=root.querySelector('#en-c');
  const sA=U.seg(c,{label:'Autopilot',opts:[['off','OFF'],['cmd','CMD'],['cws','CWS']],val:'off',on:v=>{if(ap!=='off'&&v==='off'){warn=3;kick=disc()}ap=v}});
  const sCol=U.slider(c,{label:'Control wheel (pilot)',min:-1,max:1,step:0.05,val:0,fmt:v=>v>0.05?'pull':v<-0.05?'push':'free',on:v=>{col=v;if(ap==='off')th=Math.max(-8,Math.min(14,th+v*0));}});
  const sS=U.seg(c,{label:'Synchronisation',opts:[['1','Working'],['0','Failed']],val:'1',on:v=>{sync=v==='1'}});
  const sT=U.seg(c,{label:'Auto-trim',opts:[['1','On'],['0','Off']],val:'1',on:v=>{atrim=v==='1'}});
  const bt=document.createElement('button');bt.className='btn';bt.type='button';bt.textContent='Pilot uses the pitch trim switch';c.appendChild(bt);
  bt.addEventListener('click',()=>{if(ap!=='off'){kick=disc();ap='off';sA.set('off',false);warn=3;msg='Manual trim with the AP engaged (conventional aircraft): the <b>AP disengages</b> \u2014 aural + visual warning.'}stab+=0.3});
  U.loop(dt=>{if(ap==='off'){th+=col*5*dt;th=Math.max(-8,Math.min(14,th))}draw(dt)});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';warn=0};
  const base=()=>{clr();ap='off';sA.set('off',false);sS.set('1');sT.set('1');sCol.set(0);th=5;ref=5;stab=0.75;el=0;kick=0};
  return{
   sync(){base();msg='Sync working: the green reference follows the attitude (5\u00b0).';L(()=>{sA.set('cmd');msg='Engaged: starts from 5\u00b0 \u2014 no jerk.'},1500);
    L(()=>{base();sS.set('0');ref=0;msg='Sync FAILED: the reference is stuck at 0\u00b0 while the aircraft is at 5\u00b0.'},4200);L(()=>{sA.set('cmd');msg='Engaging now: the AP pitches the aircraft down to its old reference \u2014 a <b>jerk</b>.'},5800)},
   trim(){base();sA.set('cmd');sT.set('0');stab=0.15;msg='Auto-trim off: the elevator is holding a big load.';L(()=>{sA.set('off');msg='Disconnect: the load is released and the aircraft <b>pitches</b>.'},2500);
    L(()=>{base();sA.set('cmd');stab=0.15;msg='Auto-trim on: the stabiliser takes the load, the elevator returns to neutral\u2026'},5500);L(()=>{sA.set('off');msg='Disconnect in trim: <b>no jump</b>.'},10500)},
   pilottrim(){base();sA.set('cmd');L(()=>bt.click(),1200)},
   disc(){base();sA.set('cmd');L(()=>{sA.set('off');msg='Intentional disconnect (button on the wheel): <b>aural + visual</b> warning anyway.'},1200)},
   cws(){base();sA.set('cws');L(()=>{sCol.set(0.6)},400);L(()=>{sCol.set(0);msg='Wheel released: the AP <b>holds the attitude reached</b>.'},2200)}
  };
 }
});
}
