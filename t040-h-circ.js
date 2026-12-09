/* 040-02-03 Circadian rhythm and jet lag. Internal clock in the hypothalamus (suprachiasmatic nucleus); free-running
   period ~25 h without time cues, reset daily by zeitgebers (mainly light). Body-temperature rhythm: minimum ~04-06
   body time, peak late afternoon/evening; alertness and performance follow it (lowest ~02-06 = window of circadian
   low). Easier to fall asleep and better sleep while temperature is falling/low; best performance while it is
   rising/high. Jet lag (circadian dysrhythmia): adaptation indicative ~90 min/day westbound (day stretched, easier),
   ~60 min/day eastbound (day compressed). Stop-over < ~24 h: stay on home time; longer: adapt to local time (light).
   The internal clock adapts slowly and not by will. */
{
const U=ATPL.U;
ATPL.add({id:'hh-circ',subj:'040',sub:'040-02-03',n:3,
 title:'Circadian rhythm and jet lag',
 short:'Body clock ~25 h reset by light; temperature low at 04\u201306 = lowest alertness; east is worse, \u201cwest is best\u201d',
 weight:'~15%',
 expl:'A clock in the brain (in the <b>hypothalamus</b>) runs your body on a cycle of about <b>25 hours</b>; daylight resets it to 24 h every day. You can see it in the <b>body temperature</b>: lowest around <b>04:00\u201306:00</b>, highest in the late afternoon. Alertness follows the same curve, so the hardest hours to stay sharp are around <b>02:00\u201306:00</b> body time. Fly across time zones and the local clock jumps at once, but the body clock moves only <b>1\u20131.5 hours a day</b>: that mismatch is <b>jet lag</b> (circadian dysrhythmia). Going <b>west</b> stretches the day and is easier than going east.',
 traps:[
  {q:'Without time cues (windowless room) the body clock free-runs at about 25 h. Light is the main signal that keeps it on 24 h; the control centre is the hypothalamus.',
   a:'The internal clock adapts slowly and cannot be pushed by willpower or motivation.',
   show:s=>s.free()},
  {q:'Alertness is lowest near the body-temperature minimum, roughly 02:00\u201306:00 body time. A rested crew flying through the night will feel the worst slump then.',
   a:'Sleep comes easiest and is best while body temperature is falling and low; performance is best while it is rising and high.',
   show:s=>s.at(0,0,4)},
  {q:'Flying EAST is harder: the day is shortened and the body must advance its clock. \u201cWest is best\u201d: the day is stretched, adaptation is faster.',
   a:'Indicatively ~90 min/day westbound, ~60 min/day eastbound; it varies a lot between individuals and with the number of zones.',
   show:s=>s.cmp()},
  {q:'Short stop-over (under about 24 h): stay on HOME time for sleep and meals. Longer stay: move to local time as soon as possible, using daylight.',
   a:'After an eastbound flight seek morning light and avoid late-evening light.',
   show:s=>s.at(6,0,10)},
  {q:'North\u2013south flights cross no time zones: tiring, but no jet lag. A bad night\u2019s sleep is fatigue, not circadian disruption.',
   a:'Jet lag needs a time-zone shift (e.g. Amsterdam\u2013New York), not just distance (Amsterdam\u2013Johannesburg).',
   show:s=>s.at(0,0,14)}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ci-f" viewBox="0 0 360 220" role="img" aria-label="Body temperature curve"></svg></div>
  <div class="kv" id="ci-k"></div><p class="say" id="ci-say"></p><div class="ctls" id="ci-c"></div>`;
  const f=root.querySelector('#ci-f'),k=root.querySelector('#ci-k'),say=root.querySelector('#ci-say'),c=root.querySelector('#ci-c');
  let msg='',fr=-1;
  const temp=bt=>36.8+0.45*Math.cos(2*Math.PI*(bt-17)/24)+0.08*Math.cos(4*Math.PI*(bt-15)/24);
  function draw(){const Z=sZ.get(),D=sD.get(),T=sT.get();
   const rate=Z>0?1:1.5;let lag=Z===0?0:Math.sign(Z)*Math.max(0,Math.abs(Z)-rate*D);
   if(fr>=0)lag=fr;
   const body=((T-lag)%24+24)%24;
   const x0=34,x1=348,W=x1-x0,sx=h=>x0+W*h/24,sy=t=>40+(37.4-t)*120;
   let s=`<rect x="${sx(2)}" y="22" width="${sx(6)-sx(2)}" height="120" style="fill:var(--bad);opacity:.1"/><text x="${sx(4)}" y="34" text-anchor="middle" class="lbl2" style="fill:var(--bad)">circadian low</text>`;
   for(let h=0;h<=24;h+=6)s+=`<text x="${sx(h)}" y="154" text-anchor="middle" class="lbl2">${String(h).padStart(2,'0')}</text><line x1="${sx(h)}" x2="${sx(h)}" y1="40" y2="146" style="stroke:var(--line)"/>`;
   s+=`<text x="${x0}" y="176" class="lbl2">local time \u2192 (curve = body temperature on the BODY clock)</text>`;
   let d='';for(let i=0;i<=96;i++){const h=i/4,b=((h-lag)%24+24)%24;d+=(i?'L':'M')+sx(h).toFixed(1)+' '+sy(temp(b)).toFixed(1)}
   s+=`<path d="${d}" style="fill:none;stroke:var(--hot);stroke-width:2.5"/>`;
   if(lag){let d2='';for(let i=0;i<=96;i++){const h=i/4;d2+=(i?'L':'M')+sx(h).toFixed(1)+' '+sy(temp(h)).toFixed(1)}s+=`<path d="${d2}" style="fill:none;stroke:var(--mute);stroke-dasharray:4 4"/><text x="${x1}" y="196" text-anchor="end" class="lbl2">dashed = adapted to local time</text>`}
   const yy=sy(temp(body));s+=`<line x1="${sx(T)}" x2="${sx(T)}" y1="40" y2="146" style="stroke:var(--ink);stroke-width:2"/><circle cx="${sx(T)}" cy="${yy}" r="6" style="fill:var(--ink)"/>`;
   s+=`<text x="${x0}" y="214" class="lbl">${fr>=0?'Free-running, no time cues':Z===0?'Home time zone':(Z>0?'East ':'West ')+Math.abs(Z)+' h, day '+D}</text>`;
   f.innerHTML=s;
   const al=temp(body)>37.05?'high':temp(body)>36.6?'medium':'LOW';
   k.innerHTML=`<div><small>Local time</small><b>${String(Math.floor(T)).padStart(2,'0')}:00</b></div><div><small>Body clock</small><b>${String(Math.floor(body)).padStart(2,'0')}:${String(Math.round(body%1*60)).padStart(2,'0')}</b></div><div><small>Alertness</small><b class="${al==='LOW'?'dn':''}">${al}</b></div>`;
   say.innerHTML=msg||(lag?`Body still ${Math.abs(lag).toFixed(1)} h off local time. ${Z>0?'East: about 1 h/day.':'West: about 1.5 h/day.'}`:'Body clock matches local time.')}
  const sZ=U.slider(c,{label:'Time zones crossed (+ east / \u2212 west)',min:-9,max:9,step:1,val:0,fmt:v=>(v>0?'+':'')+v+' h',on:()=>{fr=-1;draw()}});
  const sD=U.slider(c,{label:'Days since arrival',min:0,max:9,step:1,val:0,fmt:v=>v+' d',on:draw});
  const sT=U.slider(c,{label:'Local time now',min:0,max:23,step:1,val:14,fmt:v=>String(v).padStart(2,'0')+':00',on:draw});
  draw();
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++;fr=-1};
  const to=(sl,v,ms,done)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(Math.round(x))},()=>{if(g===gen&&done)done()})};
  return{
   free(){clr();sZ.set(0);sD.set(0);sT.set(12);fr=0;let n=0;const st=()=>{if(n>=7)return;n++;fr=n;msg=`No daylight, day ${n}: the clock drifts about 1 h later each day (\u224825 h cycle).`;draw();L(st,900)};L(st,600)},
   at(z,d,t){clr();sZ.set(z);sD.set(d);sT.set(t);if(t===4){msg='04:00: temperature near its minimum, alertness at its lowest.';draw()}else if(t===10){msg='Arrived 6 h east: at 10:00 local the body thinks it is 04:00. Seek daylight to shift it.';draw();L(()=>to(sD,6,3000,()=>{msg='After ~6 days east the body has caught up.';draw()}),2500)}else{msg='No zones crossed: body clock = local clock, whatever the distance flown.';draw()}},
   cmp(){clr();sT.set(12);sZ.set(6);sD.set(0);msg='6 h EAST: about 6 days to adapt.';draw();L(()=>to(sD,4,1800,()=>{msg='Day 4 east: still 2 h behind.';draw()}),1200);
    L(()=>{sZ.set(-6);sD.set(0);msg='6 h WEST: the day is stretched\u2026';draw();L(()=>to(sD,4,1800,()=>{msg='Day 4 west: already adapted. West is best.';draw()}),1000)},5200)}
  };
 }
});
}
