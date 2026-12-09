/* 021-08 \u00b7 Fuel tanks: integral / bladder / rigid, baffles, baffle check valves, feed (collector) box,
   sump & drain, vent (NACA ram intake, surge tank), unusable fuel. Simple bay-to-bay flow model. */
{
const U=ATPL.U;
ATPL.add({id:'fu-tanks',subj:'021',sub:'021-08',n:2,
 title:'Fuel tanks: types, baffles, sump, vents',
 short:'Integral \u201cwet wing\u201d, bladder and rigid tanks; baffles and baffle check valves keep fuel at the pump; water in the sump; vents keep tank pressure at ambient',
 weight:'~25%',
 expl:'On large aeroplanes the wing itself is the tank: the box between the spars is sealed and filled (<b>integral tank</b>, \u201c<b>wet wing</b>\u201d): the most volume for the least weight. Light aircraft may use a rubber bag in a cavity (<b>bladder</b>) or a removable metal box (<b>rigid / drum</b>). Inside, the wing ribs act as <b>baffles</b>: they slow the fuel sloshing along the span; small flapper <b>baffle check valves</b> let fuel run only <b>inboard</b>, towards the pump, and a <b>feed (collector) box</b> keeps the pump covered. Water is heavier than fuel and collects in the <b>sump</b>, where it is drained. <b>Vents</b> keep the air above the fuel at outside pressure, so the tank neither collapses as fuel is used nor bursts while refuelling.',
 traps:[
  {q:'Baffles in a wing tank damp (restrict) the spanwise movement of fuel in manoeuvres and sideslip.',
   a:'<span class="no">Trap:</span> \u201cprevent overpressure\u201d, \u201ckeep fuel out of the vents\u201d, \u201cremove air bubbles\u201d. Take the baffles out and sideslip: the fuel surges from end to end.',
   show:s=>s.baffles()},
  {q:'Baffle check valves (flapper valves in the ribs) let fuel flow inboard only: they stop it running out towards the wing tip, so the pump area stays full.',
   a:'Low fuel and a sideslip towards the tip: without check valves the root empties and the pump is uncovered.',
   show:s=>s.checks()},
  {q:'A feed (collector) box around the boost pump keeps the fuel level high at the pump location.',
   a:'It is filled through inboard-only check valves and by jet (ejector) pumps, so the pump stays submerged even when the rest of the tank is low.',
   show:s=>s.checks()},
  {q:'Vents keep the air pressure in the tank at (or, with NACA ram intakes under the wing, slightly above) ambient: no vacuum as fuel is used, no overpressure when refuelling.',
   a:'The vent cap of a light aircraft does the same job. Block the vent and keep burning fuel: the tank pressure falls until fuel flow suffers or the tank is damaged.',
   show:s=>s.vent()},
  {q:'Water is denser than fuel, so it collects in the sump at the lowest point; take a fuel sample from the drain valve before the first flight of the day. Filling the tanks after the last flight reduces condensation.',
   a:'The drain is low (not high) and is used for sampling and emptying the tank; it is not a vent and not a filter.',
   show:s=>s.drain()},
  {q:'Integral tank: part of the structure sealed to form a tank: largest volume, lowest weight, standard on large aeroplanes (\u201cwet wing\u201d). It must be sealed and vented. Bladder tank: wrinkles can trap water, and the bag can be punctured or deteriorate.',
   a:'Unusable fuel is what stays in the tanks that the engines can never get, on the ground or in flight; the gauge is calibrated to read zero at that level.',
   show:s=>s.types()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="tk-f" viewBox="0 0 360 200" role="img" aria-label="Wing tank front view"></svg></div>
  <div class="kv" id="tk-k"></div><p class="say" id="tk-say"></p><div class="ctls" id="tk-c"></div>`;
  const f=root.querySelector('#tk-f'),k=root.querySelector('#tk-k'),say=root.querySelector('#tk-say');
  const N=4;let h=[.5,.5,.5,.5],q=[0,0,0],ay=0,baf=true,chk=true,burn=false,vent=true,pTank=.3,water=.5,typ='int',ph=0,drained=0;
  function step(dt){
   const rate=baf?1.2:9,damp=baf?6:1.2;
   const head=i=>h[i]-ay*(i-1.5)*.55,ck=chk&&baf;
   for(let i=0;i<N-1;i++){let d=head(i)-head(i+1);let tgt=d*rate;
    q[i]+=(tgt-q[i])*Math.min(1,dt*damp)+(baf?0:-(q[i]*.2)*dt);
    let fl=q[i]*dt;
    if(ck&&fl>0){fl=0;q[i]=Math.min(q[i],0)} // no outboard flow (i -> i+1 outboard)
    fl=Math.max(-h[i+1],Math.min(h[i],fl));h[i]-=fl;h[i+1]+=fl}
   if(burn){const use=dt*.012;const tot=h.reduce((a,b)=>a+b,0);if(h[0]>.02)h[0]=Math.max(0,h[0]-use);
    if(!vent)pTank=Math.max(-2.5,pTank-dt*.35)}
   if(vent)pTank+=(.3-pTank)*Math.min(1,dt*2)}
  function draw(){let s='';
   const X0=20,W=320,bw=W/N,top=40,bot=160,H=bot-top;
   s+=`<path d="M${X0} ${top-6} L${X0+W} ${top+14} L${X0+W} ${bot-8} L${X0} ${bot}Z" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
   for(let i=0;i<N;i++){const x=X0+i*bw,lv=Math.max(0,Math.min(1,h[i]));
    const yb=bot-(i*bw/W)*8,yt=yb-lv*H*.9;
    s+=`<rect x="${x+1}" y="${yt}" width="${bw-2}" height="${yb-yt}" style="fill:#e8d79a;opacity:.9"/>`}
   if(typ==='bl')s+=`<path d="M${X0+4} ${bot-2} q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t36 -6" style="fill:none;stroke:var(--mute);stroke-width:2"/>`;
   if(typ==='rig')s+=`<rect x="${X0-2}" y="${top-8}" width="${W+4}" height="${bot-top+12}" rx="6" style="fill:none;stroke:var(--mute);stroke-width:4"/>`;
   for(let i=1;i<N;i++){const x=X0+i*bw;s+=baf?`<line x1="${x}" x2="${x}" y1="${top-4+i*5}" y2="${bot-4-i*2}" style="stroke:var(--ink);stroke-width:3"/>`:'';
    if(baf&&chk)s+=`<path d="M${x} ${bot-14-i*2} l-8 6" style="stroke:var(--ip);stroke-width:3"/>`}
   s+=`<rect x="${X0+4}" y="${bot-30}" width="34" height="26" style="fill:none;stroke:var(--pt);stroke-width:2;stroke-dasharray:4 2"/><circle cx="${X0+21}" cy="${bot-12}" r="7" style="fill:${h[0]<.08?'var(--bad)':'var(--good)'}"/>`;
   s+=`<text class="lbl2" x="${X0}" y="${bot+16}">root: pump in feed box</text><text class="lbl2" x="${X0+W}" y="${top+30}" text-anchor="end">tip</text>`;
   if(water>0)s+=`<rect x="${X0+40}" y="${bot-4}" width="40" height="${4+water*6}" style="fill:#4aa3e8"/><text class="lbl2" x="${X0+175}" y="${bot+16}" style="fill:var(--cold)">\u2190 water in sump, drain</text>`;
   s+=`<line x1="${X0+60}" y1="${bot+2}" x2="${X0+60}" y2="${bot+10}" style="stroke:var(--ink);stroke-width:3"/>`;
   s+=`<path d="M${X0+W-20} ${top+12} L${X0+W-20} ${top-20} L${X0+60} ${top-26}" style="fill:none;stroke:${vent?'var(--cold)':'var(--bad)'};stroke-width:2.5${vent?'':';stroke-dasharray:5 3'}"/><text class="lbl2" x="${X0+120}" y="${top-30}">vent line ${vent?'(open, NACA ram intake)':'BLOCKED'}</text>`;
   if(Math.abs(ay)>.02)s+=`<text class="lbl" x="180" y="194" text-anchor="middle">${ay>0?'lateral g pushes fuel towards the tip \u2192':'\u2190 lateral g pushes fuel towards the root'}</text>`;
   f.innerHTML=s;
   const tot=h.reduce((a,b)=>a+b,0)/N;
   k.innerHTML=`<div><small>Fuel at pump</small><b class="${h[0]<.08?'dn':''}">${Math.round(Math.min(1,h[0])*100)}<i>%</i></b></div><div><small>Tank vs ambient</small><b class="${pTank<-1?'dn':''}">${pTank>=0?'+':''}${pTank.toFixed(1)}<i>psi</i></b></div><div><small>Tank contents</small><b>${Math.round(tot*100)}<i>%</i></b></div>`;
   let m='';
   if(h[0]<.08)m+='<span class="no">Pump uncovered</span>: it sucks air, fuel pressure fluctuates. ';
   else if(Math.abs(ay)>.05)m+=baf?(chk?'Fuel pushed outboard, but the check valves keep it in the root bay: pump covered. ':'Baffles slow the surge, but with no check valves fuel slowly drains out to the tip. '):'No baffles: the whole load <b>surges</b> along the span and sloshes back. ';
   else m+='Level flight: fuel settles evenly. ';
   if(!vent&&burn)m+=pTank<-1?'<span class="no">Vent blocked</span>: a vacuum is building as fuel is used; flow falls and the tank structure is loaded. ':'Vent blocked: pressure in the tank starts to fall. ';
   if(drained>0){m+='Drain opened: the <b>water</b> came out first (it sits at the bottom). ';}
   m+=typ==='int'?'Integral tank: the sealed wing box is the tank.':typ==='bl'?'Bladder tank: watch the wrinkles at the bottom: water can be trapped there.':'Rigid tank: a removable metal box, simple but heavier and smaller.';
   say.innerHTML=m}
  const c=root.querySelector('#tk-c');
  const sA=U.slider(c,{label:'Sideslip (lateral g)',min:-.4,max:.4,step:.02,val:0,fmt:v=>v==0?'none':(v>0?'fuel to tip ':'fuel to root ')+Math.abs(v).toFixed(2)+' g',on:v=>{ay=v}});
  const sL=U.slider(c,{label:'Fuel in tank',min:.1,max:.9,step:.05,val:.5,fmt:v=>Math.round(v*100)+' %',on:v=>{h=[v,v,v,v];q=[0,0,0]}});
  const sB=U.seg(c,{label:'Baffles (ribs)',opts:[['1','Fitted'],['0','Removed']],val:'1',on:v=>{baf=v==='1'}});
  const sC=U.seg(c,{label:'Baffle check valves',opts:[['1','Fitted'],['0','Removed']],val:'1',on:v=>{chk=v==='1'}});
  const sV=U.seg(c,{label:'Vent',opts:[['1','Open'],['0','Blocked']],val:'1',on:v=>{vent=v==='1'}});
  const sU=U.seg(c,{label:'Engine',opts:[['0','Not burning'],['1','Burning fuel']],val:'0',on:v=>{burn=v==='1'}});
  const sT=U.seg(c,{label:'Tank type',opts:[['int','Integral'],['bl','Bladder'],['rig','Rigid']],val:'int',on:v=>{typ=v}});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Open sump drain (sample)</button>';c.appendChild(bt);
  bt.firstChild.addEventListener('click',()=>{if(water>0){water=0;drained=1}});
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();sV.set('1');sU.set('0');sA.set(0)};
  return{
   baffles(){base();sC.set('0');sB.set('0');sL.set(.5);L(()=>sA.set(.35),600);L(()=>sA.set(-.35),2600);L(()=>sA.set(0),4600);L(()=>{sB.set('1');sA.set(.35)},7000);L(()=>sA.set(0),9500)},
   checks(){base();sB.set('1');sC.set('0');sL.set(.2);L(()=>sA.set(.35),600);L(()=>{sA.set(0);sL.set(.2);sC.set('1')},7000);L(()=>sA.set(.35),7600)},
   vent(){base();sV.set('0');sL.set(.7);L(()=>sU.set('1'),500)},
   drain(){base();water=.6;drained=0;L(()=>bt.firstChild.click(),1800)},
   types(){base();sT.set('int');L(()=>sT.set('bl'),2500);L(()=>sT.set('rig'),5000);L(()=>sT.set('int'),7500)}
  };
 }
});
}
