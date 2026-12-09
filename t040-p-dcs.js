/* 040-02-01 Decompression sickness (DCS) + decompression drill. Henry's law: nitrogen dissolved in tissues at the
   ground pressure comes out as bubbles if ambient pressure falls too far (soda bottle). Altitude DCS rare below
   18 000 ft cabin altitude. Types: bends (joints, most common), chokes (lungs: chest pain, cough), creeps (skin),
   staggers (CNS). "Leans" is disorientation, not DCS. Scuba > 10 m: wait 24 h (12 h after a single no-decompression
   dive in some guidance; app teaches 24 h as the exam rule); snorkelling no limit. Risk: scuba, age, obesity,
   exertion, repeated exposure. Prevention: cabin below 18 000 ft (normally max 8000 ft), pre-breathe 100 % O2.
   Treatment: 100 % O2, descend, land ASAP, aeromedical advice, recompression (hyperbaric chamber). Model (indicative):
   supersaturation ratio = tissue N2 / ambient pressure; bubbles above ~1.6. */
{
const U=ATPL.U;
const P=h=>h<=36089?1013.25*Math.pow(1-6.8756e-6*h,5.2559):226.32*Math.exp(-(h-36089)/20806);
ATPL.add({id:'hp-dcs',subj:'040',sub:'040-02-01',n:5,
 title:'Decompression sickness and the decompression drill',
 short:'Nitrogen bubbles above 18 000 ft; bends, chokes, creeps; 24 h after scuba; masks on, then descend',
 weight:'~15%',
 expl:'Your body tissues hold <b>nitrogen</b> dissolved at ground pressure, like CO<sub>2</sub> in a closed soda bottle. If the pressure around you drops a lot (cabin altitude above about <b>18 000 ft</b>), the nitrogen comes out as <b>bubbles</b>, like opening the bottle. Bubbles in joints give the <b>bends</b>, in the lungs the <b>chokes</b>, under the skin the <b>creeps</b>, in the nervous system the <b>staggers</b>. A scuba dive loads extra nitrogen, so even a normal cabin altitude can be too much: wait <b>24 h</b>.',
 traps:[
  {q:'DCS is caused by NITROGEN coming out of solution when the total pressure falls (above about 18 000 ft cabin altitude). Not oxygen bubbles, not low oxygen pressure.',
   a:'It is a problem of low TOTAL pressure; hypoxia is a problem of low OXYGEN pressure.',
   show:s=>s.go(0,'none',25000)},
  {q:'Bends = joint pain (most common); chokes = lungs (burning chest, cough); creeps = skin; staggers = nervous system. The \u201cleans\u201d is NOT DCS.',
   a:'Joint pain at altitude points to DCS, not hypoxia.',
   show:s=>s.go(0,'none',30000)},
  {q:'After scuba diving deeper than 10 m, do not fly for at least 24 h: the extra nitrogen can bubble even at a normal cabin altitude (6\u20138000 ft). Snorkelling: no limit.',
   a:'A passenger who dived 2 h ago with chest and elbow pain in the climb = DCS: declare a medical emergency and land.',
   show:s=>s.go(8000,'2h',8000)},
  {q:'Risk rises with scuba diving, age, obesity, physical exertion and repeated exposure. Prevention: keep the cabin below 18 000 ft (normally 6\u20138000 ft max) and pre-breathe 100 % oxygen.',
   a:'Exercise at altitude makes DCS worse, not better.',
   show:s=>s.pre()},
  {q:'Treatment: 100 % oxygen, descend, land as soon as possible, aeromedical advice and recompression (hyperbaric chamber). Symptoms may appear hours later; after a decompression get medical advice even without symptoms.',
   a:'Never climb, never \u201cstretch it out\u201d.',
   show:s=>s.treat()},
  {q:'Decompression drill: 1. oxygen masks on (your own first), 2. emergency descent, as fast as possible, to 10 000 ft or MSA whichever is higher, 3. declare emergency / inform ATC.',
   a:'<span class="no">Not</span> a slow descent \u201cto avoid DCS\u201d, and not ATC first. A slow decompression in a climb is insidious: hypoxia is hard to notice.',
   show:s=>s.drill()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="dc-f" viewBox="0 0 360 220" role="img" aria-label="Nitrogen bubbles"></svg></div>
  <div class="kv" id="dc-k"></div><p class="say" id="dc-say"></p><div class="ctls" id="dc-c"></div>`;
  const f=root.querySelector('#dc-f'),k=root.querySelector('#dc-k'),say=root.querySelector('#dc-say'),c=root.querySelector('#dc-c');
  let msg='',t=0,pre=false,step=-1,bub=[];
  const load=()=>({none:1,'2h':1.55,'24h':1.04}[sD.get()])*(pre?0.72:1);
  function draw(dt){t+=dt;const h=sH.get(),amb=P(h),tis=800*load(),r=tis/(amb*0.79+212*0+0.0001)/1.0,ratio=tis/amb,risk=ratio>1.6;
   let s='';
   // bottle
   s+=`<path d="M40 70 h50 v-20 h-14 v-26 h-22 v26 h-14z" style="fill:var(--line)"/><rect x="40" y="70" width="50" height="130" rx="10" style="fill:var(--cold);opacity:.25;stroke:var(--cold)"/>`;
   if(risk&&bub.length<40&&Math.random()<dt*Math.min(30,(ratio-1.6)*40))bub.push({x:48+Math.random()*34,y:195,v:20+Math.random()*30});
   if(!risk)bub=bub.filter(b=>b.y>60&&Math.random()>dt*2);
   bub.forEach(b=>{b.y-=b.v*dt;if(b.y<78)b.y=195});
   bub.forEach(b=>s+=`<circle cx="${b.x}" cy="${b.y}" r="3" style="fill:none;stroke:var(--cold);stroke-width:1.5"/>`);
   s+=`<text x="65" y="216" text-anchor="middle" class="lbl2">tissue N\u2082</text>`;
   // bars
   const W=200,x0=140;s+=`<text x="${x0}" y="30" class="lbl">N\u2082 in tissues</text><rect x="${x0}" y="36" width="${W}" height="14" rx="4" style="fill:var(--line)"/><rect x="${x0}" y="36" width="${W*Math.min(1,tis/1300)}" height="14" rx="4" style="fill:var(--ip)"/>`;
   s+=`<text x="${x0}" y="74" class="lbl">Cabin pressure</text><rect x="${x0}" y="80" width="${W}" height="14" rx="4" style="fill:var(--line)"/><rect x="${x0}" y="80" width="${W*amb/1300}" height="14" rx="4" style="fill:var(--ink)"/>`;
   s+=`<text x="${x0}" y="118" class="lbl">Supersaturation ${ratio.toFixed(2)}</text><rect x="${x0}" y="124" width="${W}" height="14" rx="4" style="fill:var(--line)"/><rect x="${x0}" y="124" width="${W*Math.min(1,ratio/3)}" height="14" rx="4" style="fill:${risk?'var(--bad)':'var(--good)'}"/><line x1="${x0+W*1.6/3}" x2="${x0+W*1.6/3}" y1="120" y2="142" style="stroke:var(--ink);stroke-width:2"/><text x="${x0+W*1.6/3}" y="154" text-anchor="middle" class="lbl2">bubbles</text>`;
   if(step>=0){const D=['1  Oxygen masks ON (own first)','2  Emergency descent, max rate','   to 10 000 ft or MSA (higher)','3  Declare emergency / ATC'];
    s+=`<rect x="136" y="160" width="220" height="58" rx="8" style="fill:var(--card);stroke:var(--ink)"/>`;D.forEach((d,i)=>{const on=i<=step+(step>=1?1:0);s+=`<text x="144" y="${176+i*12}" style="font:${on?700:500} 11px Barlow;fill:${on?'var(--hot)':'var(--mute)'}">${d}</text>`})}
   else if(risk){const sy=ratio>2.4?'chokes, staggers too':ratio>2?'bends + creeps':'bends (joints)';s+=`<text x="${x0}" y="182" style="font:700 13px Barlow;fill:var(--bad)">Risk of DCS: ${sy}</text>`}
   f.innerHTML=s;
   k.innerHTML=`<div><small>Cabin alt.</small><b>${U.fmtN(h)}<i>ft</i></b></div><div><small>Pressure</small><b>${Math.round(amb)}<i>hPa</i></b></div><div><small>DCS</small><b class="${risk?'dn':'up'}">${risk?'likely':'unlikely'}</b></div>`;
   say.innerHTML=msg||(risk?'Too much nitrogen for this low pressure: bubbles form.':'Nitrogen stays dissolved.')}
  const sH=U.slider(c,{label:'Cabin altitude',min:0,max:40000,step:500,val:0,fmt:v=>U.fmtN(v)+' ft'});
  const sD=U.seg(c,{label:'Scuba dive (deeper than 10 m)',opts:[['none','None'],['2h','2 h ago'],['24h','24 h ago']],val:'none'});
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Pre-breathe 100 % O\u2082</button>';c.appendChild(bt);
  const bP=bt.querySelector('button');bP.addEventListener('click',()=>{pre=!pre;bP.setAttribute('aria-pressed',String(pre))});
  U.loop(draw);
  let tm=[],gen=0;const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';gen++;step=-1;pre=false;bP.setAttribute('aria-pressed','false');bub=[]};
  const to=(v,ms,done)=>{const g=gen;U.tween(sH.get(),v,ms,x=>{if(g===gen)sH.set(Math.round(x/500)*500)},()=>{if(g===gen&&done)done()})};
  return{
   go(a,d,h){clr();sD.set(d);sH.set(a);if(d!=='none'){msg='Dive 2 h ago, cabin at 8000 ft (normal): the extra nitrogen bubbles anyway.';L(()=>{sD.set('24h');msg='24 h later: the extra nitrogen is gone. Safe at a normal cabin altitude.'},3500)}else{msg='Climbing: below ~18 000 ft the nitrogen stays dissolved\u2026';to(h,2500,()=>{msg=h>25000?'Higher still: bends first (joints), then chokes and staggers.':'Above ~18 000 ft cabin altitude: nitrogen bubbles = DCS.'})}},
   pre(){clr();sD.set('none');sH.set(25000);msg='25 000 ft cabin: bubbles.';L(()=>{pre=true;bP.setAttribute('aria-pressed','true');msg='Pre-breathing 100 % oxygen washes nitrogen out of the tissues first: no bubbles.'},2500)},
   treat(){clr();sD.set('none');sH.set(30000);msg='DCS symptoms at 30 000 ft cabin\u2026';L(()=>{msg='100 % oxygen, descend, land as soon as possible, then a hyperbaric chamber if needed.';pre=true;to(0,2500)},2500)},
   drill(){clr();sD.set('none');sH.set(35000);step=0;msg='Decompression! First: oxygen mask on.';L(()=>{step=1;msg='Then emergency descent as fast as possible to 10 000 ft or MSA, whichever is higher.';to(10000,3000,()=>{step=2;msg='Then declare the emergency / inform ATC.'})},2000)}
  };
 }
});
}
