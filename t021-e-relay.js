/* 021-09-01 \u00b7 Relays (electromagnetic switch, control and load circuits separate, DC coil can switch AC or DC),
   illuminated push-button switches (OFF / FAULT lights), thermal (bimetallic) switch. */
{
const U=ATPL.U;
ATPL.add({id:'e-relay',subj:'021',sub:'021-09-01',n:4,
 title:'Relays, push-buttons and thermal switches',
 short:'A small current in the coil switches a big current; the two circuits are separate, so a DC coil can switch AC; lights in push-buttons; bimetal thermal switch',
 weight:'~10%',
 expl:'A <b>relay</b> is a switch worked by an <b>electromagnet</b>. A small current from the cockpit switch flows through a <b>coil</b>; the coil pulls an iron <b>armature</b> that closes heavy <b>contacts</b> in another circuit, which can carry a large current. The two circuits only meet through the magnetic pull: they are <b>electrically separate</b>, so a 28 V DC coil can switch a 115 V AC load. Big relays for heavy loads are called <b>contactors</b> (e.g. bus tie and battery contactors). Cockpit <b>push-buttons</b> often carry lights: a white <b>OFF</b> means the system has been selected off, an amber <b>FAULT</b> means something is wrong. A <b>thermal switch</b> uses a bimetallic strip that bends with heat and closes a contact.',
 traps:[
  {q:'A relay is an electromagnetically operated switch: a low-current circuit controls a high-current circuit.',
   a:'<span class="no">Trap:</span> \u201canother name for a solenoid valve\u201d, \u201cincreases electrical power\u201d. Close the cockpit switch and watch the coil pull the contacts.',
   show:s=>s.relay('AC')},
  {q:'The control circuit and the load circuit of a relay are physically/electrically separate; the coil may be DC while the switched circuit is AC or DC.',
   a:'Swap the load supply between 115 V AC and 28 V DC: the 28 V DC coil switches both.',
   show:s=>s.relay('DC')},
  {q:'Illuminated push-button: OFF light on = the system is selected off; press it and OFF goes out. FAULT light = a failure in that system, often telling you to press the button off.',
   a:'Exact layouts are type-specific (upper/lower half, ON or OFF legends), but the idea is the same.',
   show:s=>s.pb()},
  {q:'A switch operated by a bimetallic strip is a thermal switch (e.g. overheat detection).',
   a:'Warm it: the two metals expand differently, the strip bends and closes the contact.',
   show:s=>s.therm()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="rl-f" viewBox="0 0 360 200" role="img" aria-label="Relay"></svg></div>
  <p class="say" id="rl-say"></p><div class="ctls" id="rl-c"></div><div class="ctls" id="rl-c2"></div>`;
  const f=root.querySelector('#rl-f'),say=root.querySelector('#rl-say'),c2=root.querySelector('#rl-c2');
  let mode='relay',sw=false,sup='AC',arm=0,ph=0,pbOn=false,fault=false,T=20;
  function draw(){let s='',m='';
   if(mode==='relay'){arm+=((sw?1:0)-arm)*.25;const cl=arm>.9;
    s+=`<rect x="8" y="10" width="160" height="182" rx="10" style="fill:none;stroke:var(--cold);stroke-dasharray:5 4"/><text class="lbl2" x="14" y="26" style="fill:var(--cold)">control circuit: 28 V DC, ~0.1 A</text>`;
    s+=`<rect x="192" y="10" width="160" height="182" rx="10" style="fill:none;stroke:var(--hot);stroke-dasharray:5 4"/><text class="lbl2" x="198" y="26" style="fill:var(--hot)">load circuit: ${sup==='AC'?'115 V AC':'28 V DC'}, 40 A</text>`;
    s+=`<path d="M40 60 V160 H130 V140 M130 80 V60 H80" style="fill:none;stroke:${sw?'var(--cold)':'var(--ink)'};stroke-width:2.5"/><rect x="28" y="95" width="24" height="30" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="40" y="138" text-anchor="middle">bat</text>`;
    s+=`<line x1="80" y1="60" x2="${sw?40:48}" y2="${sw?60:44}" style="stroke:var(--ink);stroke-width:3"/><text class="lbl2" x="60" y="40">cockpit switch</text>`;
    for(let i=0;i<6;i++)s+=`<path d="M122 ${82+i*9} q16 4 0 9" style="fill:none;stroke:${sw?'var(--cold)':'var(--ink)'};stroke-width:2.5"/>`;
    s+=`<rect x="134" y="80" width="10" height="58" style="fill:var(--mute)"/><text class="lbl2" x="100" y="178">coil</text>`;
    const ax=190-arm*30;s+=`<path d="M${ax} 70 L${ax} 150" style="stroke:var(--ink);stroke-width:5"/><circle cx="${ax}" cy="150" r="4" style="fill:var(--ink)"/><text class="lbl2" x="${ax-4}" y="64" text-anchor="middle">armature</text>`;
    s+=`<path d="M${ax} 95 H${cl?232:220}" style="stroke:var(--ink);stroke-width:3"/><circle cx="236" cy="95" r="4" style="fill:var(--ink)"/><text class="lbl2" x="240" y="112">contacts</text>`;
    s+=`<path d="M236 95 H330 V170 H220 V95" style="fill:none;stroke:${cl?'var(--hot)':'var(--ink)'};stroke-width:${cl?5:3}"/><circle cx="330" cy="130" r="14" style="fill:${cl?'#ffd24a':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="310" y="160" text-anchor="end">load</text>`;
    s+=sup==='AC'?`<path d="M206 130 q5 -10 10 0 t10 0" style="fill:none;stroke:var(--hot);stroke-width:2"/>`:`<text class="lbl" x="216" y="134" text-anchor="middle">=</text>`;
    m=cl?`A tiny current in the coil makes a magnet, the armature is pulled, the contacts close: <b>40 A ${sup}</b> flows in a circuit that has no wire in common with the switch.`:'Switch open: no current in the coil, a spring holds the contacts open.'}
   if(mode==='pb'){const on=pbOn;s+=`<rect x="120" y="30" width="120" height="120" rx="10" style="fill:#1a1f26;stroke:var(--ink);stroke-width:3" data-k="pb"/>`;
    s+=`<text x="180" y="78" text-anchor="middle" style="font:700 20px 'Barlow Condensed';fill:${fault?'#f2b630':'#3a434e'}">FAULT</text><text x="180" y="122" text-anchor="middle" style="font:700 20px 'Barlow Condensed';fill:${on?'#3a434e':'#f4f6f8'}">OFF</text><text class="lbl" x="180" y="176" text-anchor="middle">GALLEY (example)</text>`;
    m=fault?'<b>FAULT</b> (amber): the system has failed; the procedure usually says press the button OFF.':on?'System ON: the button is pressed in, no light (\u201cdark cockpit\u201d).':'<b>OFF</b> (white): the system has been <b>selected off</b> by the crew.'}
   if(mode==='th'){const b=Math.max(0,Math.min(1,(T-20)/120));const cl=b>.85;
    s+=`<path d="M60 140 Q170 ${140-b*60} 270 ${140-b*100}" style="fill:none;stroke:var(--hot);stroke-width:6"/><path d="M60 147 Q170 ${147-b*60} 270 ${147-b*100}" style="fill:none;stroke:var(--cold);stroke-width:6"/><rect x="50" y="130" width="14" height="30" style="fill:var(--ink)"/>`;
    s+=`<circle cx="276" cy="40" r="6" style="fill:var(--ink)"/><path d="M276 40 H330 V180 H57 V160" style="fill:none;stroke:${cl?'var(--hot)':'var(--ink)'};stroke-width:2.5"/><rect x="290" y="150" width="56" height="26" rx="5" style="fill:${cl?'var(--bad)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="318" y="167" text-anchor="middle" style="fill:${cl?'#fff':'var(--mute)'}">OVHT</text>`;
    s+=`<text class="lbl2" x="80" y="186">two metals, different expansion</text>`;
    m=cl?'Hot: the strip has bent enough to touch the contact: <b>circuit closed</b>, warning on.':'The two metals expand differently: as the temperature rises the strip <b>bends</b> towards the contact.'}
   f.innerHTML=s;say.innerHTML=m}
  const c=root.querySelector('#rl-c');let ctl={};
  function controls(){c2.innerHTML='';ctl={};
   if(mode==='relay'){ctl.s=U.seg(c2,{label:'Cockpit switch',opts:[['0','OFF'],['1','ON']],val:sw?'1':'0',on:v=>{sw=v==='1'}});
    ctl.a=U.seg(c2,{label:'Load supply',opts:[['AC','115 V AC'],['DC','28 V DC']],val:sup,on:v=>{sup=v}})}
   if(mode==='pb'){const d=document.createElement('div');d.className='seg';d.innerHTML='<button type="button" class="btn">Press the push-button</button>';c2.appendChild(d);ctl.p=d.firstChild;ctl.p.addEventListener('click',()=>{pbOn=!pbOn});
    ctl.f=U.seg(c2,{label:'System',opts:[['0','Healthy'],['1','Failed']],val:fault?'1':'0',on:v=>{fault=v==='1'}})}
   if(mode==='th')ctl.t=U.slider(c2,{label:'Temperature',min:20,max:160,step:1,val:T,fmt:v=>v+' \u00b0C',on:v=>{T=v}})}
  const sM=U.seg(c,{label:'Show',opts:[['relay','Relay'],['pb','Push-button'],['th','Thermal switch']],val:mode,on:v=>{mode=v;controls()}});
  controls();
  U.loop(dt=>{ph+=dt;draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  return{
   relay(x){clr();sM.set('relay');ctl.s.set('0');ctl.a.set(x==='DC'?'AC':'AC');L(()=>ctl.s.set('1'),1000);if(x==='DC')L(()=>ctl.a.set('DC'),3500)},
   pb(){clr();sM.set('pb');pbOn=false;ctl.f.set('0');L(()=>ctl.p.click(),2000);L(()=>ctl.f.set('1'),4500)},
   therm(){clr();sM.set('th');ctl.t.set(20);L(()=>ctl.t.to(150,3500),800)}
  };
 }
});
}
