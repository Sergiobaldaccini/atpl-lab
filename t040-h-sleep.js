/* 040-02-03 Sleep. Classic staging: stages 1-4 (non-REM, 3-4 = deep/slow-wave) + REM. Cycle ~90 min, 4-5 cycles/REM
   bouts in 8 h. Deep sleep mostly in the first cycles (physical recovery); REM bouts lengthen towards the morning
   (brain/memory restoration, dreams, brain very active, irregular pulse/breathing, muscle tone lost). Sleep
   credit/debit model (textbook): 1 h sleep = 2 credits, 1 h awake = -1; 8 h sleep -> 16 h awake. Sleep need ~8 h.
   Nap 15-40 min (avoid deep sleep and long sleep inertia; inertia up to ~20 min). Alcohol disturbs the pattern
   (suppresses REM, fragmented second half). Sleep-deprived people underestimate their own impairment. */
{
const U=ATPL.U;
ATPL.add({id:'hh-sleep',subj:'040',sub:'040-02-03',n:2,
 title:'Sleep: stages, cycles and sleep credit',
 short:'90-min cycles, 4\u20135 REM bouts getting longer, deep sleep early; 1 h sleep = 2 credits, 1 h awake = \u22121',
 weight:'~15%',
 expl:'Sleep is not one block: it runs in <b>cycles of about 90 minutes</b>. Each cycle goes down through stages 1\u20134 (non-REM; 3 and 4 are <b>deep sleep</b>) and comes back up into <b>REM sleep</b> (rapid eye movement), where you dream and the brain is very active. Deep sleep comes mostly <b>early</b> in the night and repairs the <b>body</b>; REM bouts get <b>longer towards the morning</b> and restore the <b>brain and memory</b>. A simple model counts <b>2 credits for every hour asleep</b> and <b>\u22121 for every hour awake</b>: 8 hours of sleep pay for 16 hours awake.',
 traps:[
  {q:'Sleep credit model: each hour of sleep gives 2 credits, each hour awake costs 1. So 8 h of sleep = 16 credits; 6 h = 12; 1 h nap = 2.',
   a:'In other words a person needs about half as much sleep as time awake. When the debit is bigger than the credit, you feel tired.',
   show:s=>s.night(8,0)},
  {q:'A night of 8 h has 4\u20135 cycles of about 90 min, so 4\u20135 REM bouts. REM is at the END of each cycle and gets LONGER with every cycle.',
   a:'Deep sleep (stages 3\u20134) is mostly in the first half. Counting REM, the classic model has 5 stages.',
   show:s=>s.night(8,0,1)},
  {q:'REM (paradoxical) sleep: brain highly active, dreams, rapid eye movements, irregular pulse and breathing, muscles relaxed. It restores the brain and memory; deep sleep restores the body.',
   a:'<span class="no">Not</span> \u201cregular heart rate\u201d and not \u201chigh muscle tone\u201d. Repeatedly interrupting REM is harmful.',
   show:s=>s.night(8,0,1)},
  {q:'Alcohol disturbs the sleep pattern: less REM in the first half, more awakenings later. You sleep, but you do not recover properly.',
   a:'A full week of short rests builds a growing sleep DEBT (chronic fatigue), not jet lag.',
   show:s=>s.night(8,1)},
  {q:'A cockpit nap should be short (about 15\u201340 min) so that you do not fall into deep sleep. After waking, performance can stay low for up to ~20 min (sleep inertia).',
   a:'Someone short of sleep is usually NOT aware of how much their performance has dropped.',
   show:s=>s.nap()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="sl-f" viewBox="0 0 360 230" role="img" aria-label="Hypnogram and sleep credit"></svg></div>
  <div class="kv" id="sl-k"></div><p class="say" id="sl-say"></p><div class="ctls" id="sl-c"></div>`;
  const f=root.querySelector('#sl-f'),k=root.querySelector('#sl-k'),say=root.querySelector('#sl-say'),c=root.querySelector('#sl-c');
  let msg='',hl=0;
  // stage per minute: 0 awake, 1 REM, 2 st1, 3 st2, 4 st3, 5 st4
  function stage(m,alc){const cyc=Math.floor(m/90),t=m%90,n=cyc;
   const remLen=Math.min(40,8+n*8)*(alc&&n<2?0.2:1);const deep=Math.max(0,40-n*14);
   if(m<6)return 2;
   if(t>90-remLen)return 1;
   if(alc&&n>=3&&t%30<4)return 0;
   if(t<8)return n?3:2; if(t<20)return 3;
   if(deep>0&&t<20+deep)return deep>25&&t>28?5:4;
   return 3}
  function draw(){const S=sS.get(),A=sA.get(),alc=sAl.get()==='1';
   const x0=40,x1=345,W=x1-x0,mins=S*60,sx=m=>x0+W*m/600,ys=st=>[30,48,66,84,102,120][st];
   let s='';['Awake','REM','1','2','3','4'].forEach((n,i)=>s+=`<text x="${x0-4}" y="${ys(i)+4}" text-anchor="end" class="lbl2" style="${i===1?'fill:var(--hot);font-weight:700':''}">${n}</text><line x1="${x0}" x2="${x1}" y1="${ys(i)}" y2="${ys(i)}" style="stroke:var(--line)"/>`);
   let d='',rem='',prev=-1,bouts=0,deepM=0,remM=0;
   for(let m=0;m<=mins;m+=2){const st=stage(m,alc);if(st===1){remM+=2;if(prev!==1){bouts++}rem+=`<rect x="${sx(m)}" y="${ys(1)-5}" width="${W*2/600+.5}" height="10" style="fill:var(--hot)"/>`}if(st>=4)deepM+=2;d+=(m?'L':'M')+sx(m).toFixed(1)+' '+ys(st);prev=st}
   if(hl)for(let n=0;n*90<mins;n++)s+=`<rect x="${sx(n*90)}" y="20" width="${W*90/600}" height="108" style="fill:${n%2?'var(--cold)':'var(--pt)'};opacity:.08"/>`;
   s+=rem+`<path d="${d}" style="fill:none;stroke:var(--ink);stroke-width:1.6"/>`;
   for(let h=0;h<=10;h+=2)s+=`<text x="${sx(h*60)}" y="140" text-anchor="middle" class="lbl2">${h} h</text>`;
   const cr=2*S,left=cr-A,bw=300,bx=40;
   s+=`<text x="${bx}" y="166" class="lbl">Sleep credit: ${cr} \u2212 ${A} awake = ${left}</text>`;
   s+=`<rect x="${bx}" y="176" width="${bw}" height="16" rx="8" style="fill:var(--line)"/><rect x="${bx}" y="176" width="${bw*Math.max(0,Math.min(1,left/20))}" height="16" rx="8" style="fill:${left>4?'var(--good)':left>0?'#f2b630':'var(--bad)'}"/>`;
   s+=`<text x="${bx}" y="212" class="lbl2">${left<=0?'Debit: tired, error-prone, and you probably do not notice it.':`Enough for about ${left} more hours awake.`}</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>REM bouts</small><b>${bouts}</b></div><div><small>Deep sleep</small><b>${deepM}<i>min</i></b></div><div><small>Credit left</small><b class="${left<=0?'dn':''}">${left}<i>h</i></b></div>`;
   say.innerHTML=msg||(S<=1?'Short nap: mostly light sleep. Wake before deep sleep to avoid strong sleep inertia.':'Orange = REM. Deep sleep (3\u20134) early, REM longer each cycle.')}
  const sS=U.slider(c,{label:'Time asleep',min:0.5,max:10,step:0.5,val:8,fmt:v=>v+' h',on:draw});
  const sA=U.slider(c,{label:'Hours awake since waking',min:0,max:24,step:1,val:0,fmt:v=>v+' h',on:draw});
  const sAl=U.seg(c,{label:'Before bed',opts:[['0','No alcohol'],['1','Alcohol']],val:'0',on:draw});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hl=0};
  return{
   night(h,alc,cyc){clr();hl=cyc?1:0;sS.set(h);sA.set(0);sAl.set(String(alc));msg=alc?'Alcohol: REM almost missing early on, broken sleep later.':cyc?'Shaded bands = 90-minute cycles. Count the orange REM bouts: 5, each longer.':'8 h asleep = 16 credits.';
    if(!alc&&!cyc)L(()=>{sA.to(16,2500,()=>{msg='After 16 h awake the credit is used up.';draw()})},1500);draw()},
   nap(){clr();sS.set(0.5);sA.set(0);sAl.set('0');msg='A 30-min nap stays in light sleep: wake up quickly, little inertia. It gives 1 credit.';draw()}
  };
 }
});
}
