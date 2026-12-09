/* 021-09-03 \u00b7 DC generation in light aircraft / turboprops: starter-generator (motor during start up to self-sustaining
   speed, then generator), self-excited shunt generator (needs residual magnetism and a minimum speed), voltage regulator
   (varies field current), reverse-current relay (cut-out), left-zero vs centre-zero ammeters, generator failure ->
   battery supplies DC only. Indicative 28 V system with 24 V battery. */
{
const U=ATPL.U;
ATPL.add({id:'e-dcgen',subj:'021',sub:'021-09-03',n:4,
 title:'DC generator, starter-generator and ammeters',
 short:'Starter-generator = motor until self-sustaining speed, then generator; shunt generator needs residual magnetism and minimum rpm; left-zero ammeter = generator load, centre-zero = battery charge/discharge',
 weight:'~15%',
 expl:'Smaller aircraft make <b>28 V DC</b> directly. On many turboprops one machine does two jobs: the <b>starter-generator</b> works as an electric <b>motor</b> during start, turning the engine core until it reaches <b>self-sustaining speed</b>, then becomes the <b>generator</b>. A DC generator excites itself: the little <b>residual magnetism</b> left in its iron makes a small voltage, which feeds the field and builds up, but only above a <b>minimum speed</b>. The <b>voltage regulator</b> varies the field current to hold 28 V whatever the speed and load. A <b>reverse-current relay</b> connects the generator only when its voltage is above the battery\u2019s, so the battery cannot drive it backwards. Two ammeters tell the story: the <b>left-zero</b> one shows the <b>generator load</b>, the <b>centre-zero</b> one shows the <b>battery charging (+) or discharging (\u2212)</b>.',
 traps:[
  {q:'A starter-generator works as an electric motor during engine start: it rotates the engine core until self-sustaining speed, then it is switched to generator.',
   a:'<span class="no">Trap:</span> \u201cgenerates power until self-sustaining speed\u201d, \u201cexcites the field while still\u201d, \u201cpowers the igniters\u201d. Press START and watch the battery current.',
   show:s=>s.start()},
  {q:'A self-excited (shunt) DC generator only builds up its voltage if there is residual magnetism in the field and the shaft turns above a minimum speed.',
   a:'Remove the residual magnetism: the engine runs, the generator makes nothing.',
   show:s=>s.resid()},
  {q:'Generator running: the bus reads about 28 V, higher than the battery\u2019s nominal 24 V, and the centre-zero ammeter shows a positive (charge) current. Generator failed: left-zero ammeter at zero, centre-zero negative (battery discharging), voltage falls to battery level.',
   a:'In a class B twin with both alternators failed, the battery alone feeds the DC consumers, for a limited time. Fail the generator and read both ammeters.',
   show:s=>s.fail()},
  {q:'The reverse-current relay (cut-out) disconnects the generator when its voltage falls below the battery voltage, e.g. at low rpm, so the battery does not discharge through it.',
   a:'Bring the engine speed below the minimum: the cut-out opens.',
   show:s=>s.cutout()},
  {q:'The voltage regulator controls the generator voltage during varying speed and load by varying the field current.',
   a:'<span class="no">Trap:</span> \u201cvarying engine speed\u201d, \u201cvarying the wire length\u201d, \u201cthe reverse-current relay\u201d. Change rpm and load: field current moves, voltage stays at 28 V.',
   show:s=>s.reg()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="dg-f" viewBox="0 0 360 220" role="img" aria-label="DC generating system"></svg></div>
  <div class="kv" id="dg-k"></div><p class="say" id="dg-say"></p><div class="ctls" id="dg-c"></div>`;
  const f=root.querySelector('#dg-f'),k=root.querySelector('#dg-k'),say=root.querySelector('#dg-say');
  let N=70,set=70,starting=false,res=true,fail=false,load=20,soc=.7,Vg=0,If=0,cut=false,ph=0,msg='';
  function step(dt){ph+=dt*N/20;
   if(starting){N=Math.min(100,N+dt*(N<50?8:0));if(N>=50){starting=false;msg='Self-sustaining speed reached: starter OFF, the machine now works as a <b>generator</b>.';U.later(()=>msg='',4000);sN.set(65)}}
   else N+=(set-N)*Math.min(1,dt*.8);
   const can=res&&!fail&&!starting&&N>=40;
   const tgtIf=can?Math.min(4,1.4*(55/N)*(1+load/100)):0;If+=(tgtIf-If)*Math.min(1,dt*3);
   Vg=can?Math.min(28.4,28*Math.min(1,(N-38)/8)):(res&&!fail&&!starting?Math.max(0,N/40*3):0);
   const Vb=23.5+1.5*soc;cut=Vg>Vb+.2&&!starting;
   let Ig=0,Ib;if(starting){Ib=-(180-N*2.5)}else if(cut){const ch=Math.max(2,40*(1-soc));Ig=load+ch;Ib=ch;soc=Math.min(1,soc+ch*dt*.0008)}else{Ib=-load;soc=Math.max(0,soc-load*dt*.0004)}
   return{Vb,Ig,Ib}}
  function draw(dt){const {Vb,Ig,Ib}=step(dt);const bus=cut?Vg:Vb-(Ib<0?-Ib*.01:0);let s='';
   s+=`<circle cx="60" cy="70" r="34" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/>`;
   for(let i=0;i<4;i++){const a=ph+i*Math.PI/2;s+=`<path d="M60 70 L${60+26*Math.cos(a)} ${70+26*Math.sin(a)}" style="stroke:var(--mute);stroke-width:5"/>`}
   s+=`<text class="lbl" x="60" y="124" text-anchor="middle">${starting?'MOTOR (start)':'GENERATOR'}</text><text class="lbl2" x="60" y="138" text-anchor="middle">starter-generator</text><text class="lbl2" x="60" y="24" text-anchor="middle">engine ${Math.round(N)} %</text>`;
   s+=`<rect x="110" y="26" width="64" height="22" rx="4" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="142" y="41" text-anchor="middle">regulator</text><path d="M94 60 H110 M142 48 V58" style="stroke:var(--ip);stroke-width:2"/><text class="lbl2" x="178" y="41">field ${If.toFixed(1)} A</text>`;
   s+=`<path d="M94 80 H130" style="stroke:${Vg>1?'var(--hot)':'var(--line)'};stroke-width:4"/><rect x="130" y="70" width="44" height="22" rx="4" style="fill:${cut||starting?'var(--good)':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="152" y="85" text-anchor="middle">${cut||starting?'closed':'open'}</text><text class="lbl2" x="152" y="106" text-anchor="middle">cut-out</text>`;
   s+=`<path d="M174 80 H220" style="stroke:${cut||starting?'var(--hot)':'var(--line)'};stroke-width:4"/><rect x="220" y="62" width="14" height="110" rx="3" style="fill:var(--hot)"/><text class="lbl2" x="227" y="190" text-anchor="middle">28 V bus</text>`;
   s+=`<path d="M234 90 H280" style="stroke:var(--ink);stroke-width:3"/><rect x="280" y="74" width="72" height="34" rx="5" style="fill:var(--card);stroke:var(--ink)"/><text class="lbl2" x="316" y="95" text-anchor="middle">loads</text>`;
   s+=`<path d="M234 150 H280" style="stroke:var(--ink);stroke-width:3"/><rect x="280" y="134" width="72" height="34" rx="5" style="fill:var(--card);stroke:var(--ink)"/><rect x="283" y="${165-28*soc}" width="66" height="${28*soc}" style="fill:var(--good);opacity:.6"/><text class="lbl2" x="316" y="155" text-anchor="middle">battery 24 V</text>`;
   const meter=(x,y,lab,v,min,max)=>{const a=Math.PI*(1-(v-min)/(max-min));const cl=Math.max(0,Math.min(Math.PI,a));const za=Math.PI*(1-(0-min)/(max-min));return`<path d="M${x-26} ${y} A26 26 0 0 1 ${x+26} ${y}" style="fill:none;stroke:var(--ink);stroke-width:2"/><path d="M${x+26*Math.cos(za)} ${y-26*Math.sin(za)} l${6*Math.cos(za)} ${-6*Math.sin(za)}" style="stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="${x+38*Math.cos(za)}" y="${y-36*Math.sin(za)+4}" text-anchor="middle">0</text><path d="M${x} ${y} L${x+22*Math.cos(cl)} ${y-22*Math.sin(cl)}" style="stroke:var(--hot);stroke-width:3"/><text class="lbl2" x="${x}" y="${y+14}" text-anchor="middle">${lab}</text>`};
   s+=meter(60,196,'GEN (left-zero)',Ig,0,100)+meter(175,196,'BAT (centre-zero)',Ib,-100,100);
   f.innerHTML=s;
   k.innerHTML=`<div><small>Bus voltage</small><b class="${bus<26?'dn':''}">${bus.toFixed(1)}<i>V</i></b></div><div><small>Generator</small><b>${Math.round(Ig)}<i>A</i></b></div><div><small>Battery</small><b class="${Ib<0?'dn':'up'}">${Ib>=0?'+':'\u2212'}${Math.abs(Math.round(Ib))}<i>A</i></b></div>`;
   let m=msg;if(!m){if(starting)m=`START: the battery drives the machine as a <b>motor</b> (big discharge on the centre-zero ammeter) to turn the engine core.`;
    else if(fail)m='<span class="no">Generator failed</span>: left-zero ammeter at 0, centre-zero <b>negative</b>: the battery feeds the bus alone and the voltage drops to battery level. Shed loads.';
    else if(!res)m='<span class="no">No residual magnetism</span>: nothing to start the build-up, so the generator gives no voltage even at full rpm.';
    else if(!cut)m='Generator voltage below battery voltage: the <b>reverse-current relay</b> keeps it disconnected. The battery feeds the bus.';
    else m=`Generator on line: regulator holds <b>28 V</b> (field ${If.toFixed(1)} A). Battery <b>charging</b> at +${Math.round(Ib)} A.`}
   say.innerHTML=m}
  const c=root.querySelector('#dg-c');
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">START engine</button>';c.appendChild(bt);
  bt.firstChild.addEventListener('click',()=>{N=0;set=0;starting=true;msg='';sN.set(0,false)});
  const sN=U.slider(c,{label:'Engine speed',min:0,max:100,step:1,val:70,fmt:v=>v+' %',on:v=>{if(!starting)set=v}});
  const sL=U.slider(c,{label:'Electrical load',min:0,max:80,step:5,val:20,fmt:v=>v+' A',on:v=>{load=v}});
  const sR=U.seg(c,{label:'Residual magnetism',opts:[['1','Present'],['0','Lost']],val:'1',on:v=>{res=v==='1'}});
  const sF=U.seg(c,{label:'Generator',opts:[['0','Healthy'],['1','Failed']],val:'0',on:v=>{fail=v==='1'}});
  U.loop(dt=>draw(dt));
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg=''};
  const base=()=>{clr();starting=false;sR.set('1');sF.set('0');sL.set(20);sN.set(70);N=70;soc=.7};
  return{
   start(){base();L(()=>bt.firstChild.click(),400)},
   resid(){base();sR.set('0');L(()=>sN.to(100,1500),600)},
   fail(){base();soc=.9;L(()=>sF.set('1'),2500)},
   cutout(){base();L(()=>sN.to(25,2500),800);L(()=>sN.to(70,2000),6000)},
   reg(){base();L(()=>sN.to(100,2000),500);L(()=>sL.to(80,2000),3000)}
  };
 }
});
}
