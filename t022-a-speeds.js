/* 022-02-06 \u00b7 Speed ladder IAS -> CAS (instrument + position) -> EAS (compressibility) -> TAS (density) -> Mach.
   ISA model + subsonic compressible flow: qc = P0((1+0.2(CAS/a0)^2)^3.5-1), M from qc/P, TAS = M a, EAS = a0 M sqrt(P/P0).
   a = 38.94 sqrt(T[K]) kt. Values are computed, not tabulated. */
{
const U=ATPL.U;
const A0=661.47,P0=1013.25;
const isa=h=>h<=36089?288.15-.0019812*h:216.65;
const pres=h=>h<=36089?P0*Math.pow((288.15-.0019812*h)/288.15,5.25588):226.32*Math.exp(-(h-36089)/20806);
const air=(h,cas,dev)=>{const P=pres(h),T=isa(h)+dev,qc=P0*(Math.pow(1+.2*(cas/A0)**2,3.5)-1),M=Math.sqrt(5*(Math.pow(qc/P+1,2/7)-1)),a=38.9678*Math.sqrt(T);
 return{P,T,M,a,tas:M*a,eas:A0*M*Math.sqrt(P/P0)}};
ATPL.add({id:'a-speeds',subj:'022',sub:'022-02-06',n:3,
 title:'IAS \u2192 CAS \u2192 EAS \u2192 TAS calculator',
 short:'Instrument + position give CAS; compressibility gives EAS (always \u2264 CAS); density gives TAS; Mach = TAS / speed of sound, a \u221d \u221aT',
 weight:'~15%',
 expl:'The ASI is calibrated for sea level in standard air, so it only tells the truth there. Each correction fixes one thing. <b>IAS</b> + <b>instrument</b> and <b>position errors</b> = <b>calibrated airspeed (CAS)</b>. At high speed the air in the pitot is squashed and the capsule over-reads, so CAS + <b>compressibility</b> correction = <b>equivalent airspeed (EAS)</b>, which is <b>never more than CAS</b>. Finally the thinner air at altitude: EAS + <b>density</b> correction = <b>true airspeed (TAS)</b>. Divide TAS by the local <b>speed of sound</b> (which depends only on temperature) and you get the <b>Mach number</b>.',
 traps:[
  {q:'Order of corrections (mnemonic ICE-T): IAS \u2192 (instrument + position) \u2192 CAS \u2192 (compressibility) \u2192 EAS \u2192 (density) \u2192 TAS. TAS from CAS needs compressibility AND density; TAS from EAS needs density only.',
   a:'<span class="no">Trap:</span> \u201cEAS from CAS: density\u201d or \u201cTAS from EAS: compressibility\u201d. The ADC needs Ps, Pt and the temperature (TAT) to get TAS.',
   show:s=>s.ladder()},
  {q:'EAS is always smaller than or equal to CAS. The difference depends on Mach number (speed and altitude), and is negligible at low speed and low altitude.',
   a:'At sea level ISA, CAS = EAS = TAS (no compressibility worth mentioning at low speed, standard density). TAS is about 2% above CAS per 1000 ft (FL60: about 10%).',
   show:s=>s.comp()},
  {q:'Speed of sound depends ONLY on temperature: a = 38.94 \u221aT(K) kt. Sea level ISA: 661 kt. ISA+20 at sea level: 684 kt. \u221240 \u00b0C: 595 kt.',
   a:'<span class="no">Trap:</span> \u201cdepends on density\u201d or \u201con pressure and temperature\u201d. M = TAS / a (not IAS or CAS).',
   show:s=>s.lss()},
  {q:'Example: FL410, M 0.86, ISA \u221212 \u00b0C \u2192 T = 204.7 K, a = 557 kt, TAS = 479 kt. FL130, CAS 230 kt \u2192 M \u2248 0.44.',
   a:'Work it on the simulator: set the level, the CAS and the ISA deviation, read Mach and TAS.',
   show:s=>s.ex()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="sp-f" viewBox="0 0 360 230" role="img" aria-label="Speed corrections ladder"></svg></div>
  <div class="kv" id="sp-k"></div><p class="say" id="sp-say"></p><div class="ctls" id="sp-c"></div>`;
  const f=root.querySelector('#sp-f'),k=root.querySelector('#sp-k'),say=root.querySelector('#sp-say');
  let h=10000,cas=250,dev=0,ie=-3;
  function draw(){const r=air(h,cas,dev),ias=cas-ie;
   const rows=[['IAS',ias,'what the ASI shows','var(--mute)'],['CAS',cas,'+ instrument & position error','var(--cold)'],['EAS',r.eas,'+ compressibility (\u2264 CAS)','var(--ip)'],['TAS',r.tas,'+ density (thin air)','var(--hot)']];
   const mx=Math.max(700,r.tas*1.05);let s='';
   rows.forEach(([n,v,t,col],i)=>{const y=14+i*48,w=Math.max(4,v/mx*230);
    s+=`<text class="lbl" x="6" y="${y+20}" style="font-size:15px">${n}</text><rect x="44" y="${y+6}" width="${w.toFixed(1)}" height="20" rx="4" style="fill:${col}"/><text class="lbl" x="${(48+w).toFixed(1)}" y="${y+21}">${Math.round(v)} kt</text><text class="lbl2" x="44" y="${y+40}">${i?'\u2191 '+t:t}</text>`});
   const ya=14+4*48,wa=r.a/mx*230;
   s+=`<text class="lbl" x="6" y="${ya+18}" style="font-size:15px">a</text><rect x="44" y="${ya+5}" width="${wa.toFixed(1)}" height="16" rx="4" style="fill:none;stroke:var(--ink);stroke-dasharray:4 3"/><text class="lbl2" x="50" y="${ya+17}">speed of sound ${Math.round(r.a)} kt</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Mach</small><b>${r.M.toFixed(3)}</b></div><div><small>SAT</small><b>${Math.round(r.T-273.15)}<i>\u00b0C</i></b></div><div><small>CAS \u2212 EAS</small><b>${(cas-r.eas).toFixed(1)}<i>kt</i></b></div>`;
   say.innerHTML=`FL${String(Math.round(h/100)).padStart(3,'0')}, ISA ${dev>0?'+':''}${dev}: TAS = M \u00d7 a = ${r.M.toFixed(3)} \u00d7 ${Math.round(r.a)} = <b>${Math.round(r.tas)} kt</b>. TAS is ${Math.round((r.tas/cas-1)*100)}% above CAS.`}
  const c=root.querySelector('#sp-c');
  const sH=U.slider(c,{label:'Pressure altitude',min:0,max:45000,step:500,val:h,fmt:v=>'FL'+String(v/100).padStart(3,'0'),on:v=>{h=v;draw()}});
  const sC=U.slider(c,{label:'CAS',min:60,max:400,step:2,val:cas,fmt:v=>v+' kt',on:v=>{cas=v;draw()}});
  const sD=U.slider(c,{label:'Temperature vs ISA',min:-30,max:30,val:0,fmt:v=>'ISA '+(v>0?'+':'')+v+' \u00b0C',on:v=>{dev=v;draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();sD.set(0);sH.set(10000);sC.set(250)};
  return{
   ladder(){base();sH.set(0);sC.set(150);L(()=>sH.to(35000,2500),500);L(()=>sC.to(300,1500),3300)},
   comp(){base();sH.set(0);sC.set(100);L(()=>sC.to(380,2000),900);L(()=>sH.to(40000,2000),3200)},
   lss(){base();sH.set(0);sC.set(150);L(()=>sD.to(20,1500),600);L(()=>{sD.set(0);sH.set(35000)},3200)},
   ex(){base();sH.set(13000);sC.set(230);L(()=>{sH.set(41000);sD.set(-12);sC.set(Math.round(cas41(.86,-12)/2)*2)},4000)}
  };
  function cas41(M,d){const P=pres(41000);const qc=P*(Math.pow(1+.2*M*M,3.5)-1);return A0*Math.sqrt(5*(Math.pow(qc/P0+1,2/7)-1))}
 }
});
}
