/* 021-06-03 \u00b7 Air cycle machine (bootstrap pack): pack/flow-control valve, primary HX, ACM compressor, secondary HX,
   expansion turbine on a common shaft with compressor and fan, water separator (low-pressure after the turbine, or
   high-pressure loop before it), ram-air doors and pack cooling fan, bypass (temperature control) valve. Indicative values. */
{
const U=ATPL.U;
const K=t=>t+273.15,C=t=>t-273.15;
ATPL.add({id:'pn-acm',subj:'021',sub:'021-06-03',n:1,adv:true,
 title:'Air cycle machine (bootstrap pack)',
 short:'Pack valve, primary and secondary heat exchangers, ACM compressor and expansion turbine on one shaft, water separator, ram-air doors and pack cooling fan',
 weight:'~25%',
 expl:'Bleed air arrives at about 200 \u00b0C. The <b>pack valve</b> lets in a constant mass flow. The <b>primary heat exchanger</b> cools it with outside (ram) air. Then the <b>air cycle machine</b> takes over: its <b>compressor</b> squeezes the air (it gets hotter and higher pressure), the <b>secondary heat exchanger</b> removes that extra heat, and finally the <b>expansion turbine</b> lets the air expand and do work: this is what makes it really cold, below outside temperature. The turbine drives the compressor and the cooling fan on the same shaft: the machine pulls itself up \u201cby its bootstraps\u201d. A <b>water separator</b> removes the water that condenses. On the ground, with no ram air, the <b>pack cooling fan</b> pulls air through the heat exchangers.',
 traps:[
  {q:'\u201cBootstrap\u201d refers to the air cycle machine arrangement: the turbine drives the compressor (and the fan) on a common shaft.',
   a:'<span class="no">Trap:</span> it is not the air source and not the way pressure is controlled. The ACM compressor does not pressurise the cabin: it raises the pressure so the turbine has more to expand, giving more cooling.',
   show:s=>s.shaft()},
  {q:'Order of the air: pack valve \u2192 primary heat exchanger \u2192 ACM compressor \u2192 secondary heat exchanger \u2192 expansion turbine \u2192 mix manifold.',
   a:'Downstream of the primary HX the air is first compressed, then cooled in the secondary HX, then expanded in the turbine.',
   show:s=>s.path()},
  {q:'Primary heat exchanger precools the bleed air; secondary heat exchanger cools the air coming out of the ACM compressor.',
   a:'<span class="no">Trap:</span> \u201cwarms up the bleed air\u201d, \u201ccools air before the whole pneumatic system\u201d. Heat exchangers only bring the air towards ram-air temperature.',
   show:s=>s.path()},
  {q:'The cooling effect of the ACM itself comes from the expansion turbine: it is the only stage that can make the air colder than the ram (cooling) air.',
   a:'Watch the station temperatures: heat exchangers stop at about ram-air temperature; only the turbine goes well below it.',
   show:s=>s.turbine()},
  {q:'Classic pack: the (low-pressure) water separator is after the cooling turbine, where the cold air releases its moisture as fog.',
   a:'Many modern packs instead extract water in a high-pressure loop (condenser + water extractor) before the turbine. If the question says \u201cmain water separator in a bootstrap system\u201d, choose after the turbine.',
   show:s=>s.water()},
  {q:'Pack cooling fan: provides cooling air through the primary and secondary heat exchangers on the ground and in slow flight, when there is no ram air.',
   a:'In flight the ram-air inlet door modulates the ram flow (wide open on the ground and in climb, nearly closed in cruise to save drag).',
   show:s=>s.ground()},
  {q:'Pack (flow control) valve: keeps a constant, sufficient mass flow into the cabin for ventilation, whatever the bleed pressure.',
   a:'It does not regulate cabin pressure: that is the outflow valve\u2019s job. Change the bleed pressure and watch the flow stay put.',
   show:s=>s.flow()},
  {adv:true,q:'Pack overheat: if the cooling (ram) air is reduced or the heat exchangers are dirty, the air entering and leaving the ACM compressor gets hotter; above a limit the pack valve closes automatically (pack trips/fault).',
   a:'Compressor outlet temperature is the classic overheat sensor point. <span class="no">Trap:</span> blaming the turbine: the turbine side gets warmer too, but the overheat is caused by the lack of heat rejection in the exchangers.',
   show:s=>s.advOvht()},
  {adv:true,q:'Bootstrap power balance: turbine work = compressor work + fan (+ bearing losses). The work the turbine takes out of the air is exactly what cools it: \u0394T = W / cp.',
   a:'No outside power drives the ACM: its speed settles where the turbine power equals the compressor + fan demand. A higher pack inlet pressure lets the turbine expand more, so the air leaves colder.',
   show:s=>s.advBal()}
 ],
 build(root){
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];gen++};let gen=0;const to=(sl,v,ms)=>{const g=gen;U.tween(sl.get(),v,ms,x=>{if(g===gen)sl.set(x)})};
  root.innerHTML=`<div class="fig eng"><svg id="am-f" viewBox="0 0 360 250" role="img" aria-label="Bootstrap air cycle machine"></svg></div>
  <div class="kv" id="am-k"></div><p class="say" id="am-say"></p><div class="ctls" id="am-c"></div>`;
  const f=root.querySelector('#am-f'),k=root.querySelector('#am-k'),say=root.querySelector('#am-say');
  let phase='climb',ws='lp',bp=40,want=15,ph=0,hi=-1,spd=1;
  let adv=false,hxE=.8,P1=2.2;const OVH=230;
  // ADVANCED: ACM speed (compressor pressure ratio) solved from the power balance cp(T3-T4) = 1.1*cp(T2-T1)
  // (fan + bearings ~10 % of compressor work, indicative); turbine expands from P3 = 0.97*P2 to ~1.0 bar abs (mix manifold).
  // Isentropic relations, cp 1.005 kJ/kg K, (g-1)/g = 0.286, eta_c 0.80, eta_t 0.78. Pack inlet ~2.2 bar abs default gives PRc ~1.7.
  function advCalc(Tram,ram,door){const e=hxE*ram,T0=200,T1=T0-e*(T0-Tram);
   const f=prc=>{const T2=C(K(T1)*(1+(Math.pow(prc,.286)-1)/.8)),T3=T2-e*(T2-Tram),prt=P1*.97*prc,T4=C(K(T3)*(1-.78*(1-Math.pow(1/prt,.286))));return{d:(T3-T4)-1.1*(T2-T1),T2,T3,T4,prt}};
   let lo=1.01,hi2=5;for(let i=0;i<40;i++){const m=(lo+hi2)/2;if(f(m).d>0)lo=m;else hi2=m}
   const prc=(lo+hi2)/2,r=f(prc),ov=r.T2>OVH;return{e,T0,T1,prc,...r,ov}}
  function calc(){
   const Tram={ground:30,climb:5,cruise:-30}[phase];
   const ram={ground:.85,climb:1,cruise:.7}[phase];// effectiveness factor (fan on ground, door nearly closed in cruise)
   const door={ground:100,climb:80,cruise:20}[phase];
   if(adv){const a=advCalc(Tram,ram,door),floor=ws==='lp'?2:-5,Tt=Math.max(a.T4,floor),out=Math.max(Tt,want),byp=Math.round(Math.max(0,Math.min(100,(out-Tt)/(a.T0-Tt)*100*1.6)));
    return{Tram,door,T0:a.T0,T1:a.T1,T2:a.T2,T3:a.T3,T4:a.T4,Tt,out,byp,fan:phase==='ground',a}}
   const e=.8*ram;
   const T0=200,T1=T0-e*(T0-Tram);
   const T2=C(K(T1)*(1+(Math.pow(1.7,.286)-1)/.8));
   const T3=T2-e*(T2-Tram);
   const T4=C(K(T3)*(1-.78*(1-Math.pow(.33,.286))));
   const floor=ws==='lp'?2:-5; // anti-ice limit at the low-pressure separator
   const Tt=Math.max(T4,floor);
   const out=Math.max(Tt,want);const byp=Math.round(Math.max(0,Math.min(100,(out-Tt)/(T0-Tt)*100*1.6)));
   return{Tram,door,T0,T1,T2,T3,T4,Tt,out,byp,fan:phase==='ground'}}
  const st=[[22,206,'bleed'],[60,40,'primary HX'],[120,170,'compressor'],[180,40,'secondary HX'],[240,170,'turbine'],[330,206,'to mix']];
  function draw(){
   const r=calc();const o=(ph*26)%16;
   const col=t=>t>120?'var(--hot)':t>40?'#e08a2c':t>10?'var(--mute)':'var(--cold)';
   let s='';
   // ram duct
   s+=`<rect x="34" y="18" width="300" height="46" rx="6" style="fill:var(--cold);fill-opacity:.08;stroke:var(--mute);stroke-dasharray:4 3"/><text class="lbl2" x="38" y="12">ram-air duct \u00b7 inlet door ${r.door}%</text>`;
   s+=`<line x1="34" y1="${41-23*r.door/100}" x2="50" y2="${41+0}" style="stroke:var(--ink);stroke-width:3"/>`;
   // fan
   const fa=ph*(r.fan?900:300);
   s+=`<g transform="translate(305 41) rotate(${fa%360})"><path d="M0 0 L14 -4 L14 4Z M0 0 L-14 -4 L-14 4Z M0 0 L-4 14 L4 14Z M0 0 L-4 -14 L4 -14Z" style="fill:var(--ip)"/></g><text class="lbl2" x="305" y="78" text-anchor="middle">fan</text>`;
   // heat exchangers
   [[60,'PHX'],[180,'SHX']].forEach(([x,n],i)=>{s+=`<rect x="${x-24}" y="24" width="48" height="34" rx="3" style="fill:var(--card);stroke:${hi===(i?3:1)?'var(--hot)':'var(--ink)'};stroke-width:${hi===(i?3:1)?3:1.5}"/>`;for(let j=0;j<5;j++)s+=`<line x1="${x-20+j*10}" y1="26" x2="${x-20+j*10}" y2="56" style="stroke:var(--mute)"/>`;s+=`<text class="lbl" x="${x}" y="46" text-anchor="middle">${n}</text>`});
   // ACM: compressor + turbine + shaft
   const ang=ph*600*spd;
   s+=`<line x1="120" y1="170" x2="240" y2="170" style="stroke:var(--ink);stroke-width:4"/><line x1="240" y1="170" x2="305" y2="170" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:4 3"/><line x1="305" y1="170" x2="305" y2="58" style="stroke:var(--ink);stroke-width:2;stroke-dasharray:4 3"/>`;
   s+=`<text class="lbl2" x="180" y="162" text-anchor="middle" style="fill:${hi===9?'var(--hot)':'var(--mute)'}">common shaft (bootstrap)</text>`;
   [[120,'C',2],[240,'T',4]].forEach(([x,n,id])=>{s+=`<g transform="translate(${x} 170)"><circle r="20" style="fill:var(--card);stroke:${hi===id||hi===9?'var(--hot)':'var(--ink)'};stroke-width:${hi===id||hi===9?3:1.5}"/><g transform="rotate(${ang%360})"><path d="M0 -16 V16 M-16 0 H16 M-11 -11 L11 11 M-11 11 L11 -11" style="stroke:var(--mute);stroke-width:2"/></g><text class="lbl" y="5" text-anchor="middle">${n}</text></g>`});
   // air path
   const path=`M10 206 H60 V58 M60 58 V100 H120 V150 M120 150 V120 H180 V58 M180 58 V110 H240 V150 M240 190 V206 H350`;
   const temps=[r.T0,r.T1,r.T2,r.T3,r.Tt,r.out];
   const seg=[`M10 206 H60 V58`,`M60 58 V100 H120 V150`,`M120 150 V120 H180 V58`,`M180 58 V110 H240 V150`,`M240 190 V206 H300`,`M300 206 H352`];
   seg.forEach((d,i)=>{s+=`<path d="${d}" style="fill:none;stroke:${col([r.T0,r.T1,r.T2,r.T3,r.Tt,r.out][i])};stroke-width:5;stroke-dasharray:9 7;stroke-dashoffset:${-o}"/>`});
   // pack valve
   s+=`<rect x="28" y="198" width="14" height="16" rx="2" style="fill:var(--good);stroke:var(--ink)"/><text class="lbl2" x="35" y="232" text-anchor="middle">pack valve</text>`;
   // water separator
   const wx=ws==='lp'?280:210,wy=ws==='lp'?206:110;
   s+=`<rect x="${wx-12}" y="${wy-10}" width="24" height="20" rx="8" style="fill:var(--cold);fill-opacity:.4;stroke:${hi===5?'var(--hot)':'var(--ink)'};stroke-width:${hi===5?3:1.5}"/><text class="lbl2" x="${wx}" y="${wy+(ws==='lp'?24:-14)}" text-anchor="middle">water sep.</text>`;
   s+=`<circle cx="${wx}" cy="${wy+14}" r="${2+Math.abs(Math.sin(ph*3))*2}" style="fill:var(--cold)"/>`;
   // bypass
   if(r.byp>0)s+=`<path d="M60 206 V226 H300 V206" style="fill:none;stroke:var(--hot);stroke-width:${1+r.byp/25};opacity:.7"/><text class="lbl2" x="170" y="242" text-anchor="middle">bypass (temp control) valve ${r.byp}%</text>`;
   // temperature labels
   const lab=[[62,96,r.T0,'in'],[88,96,r.T1,''],[104,140,r.T2,''],[206,96,r.T3,''],[256,140,r.Tt,''],[340,198,r.out,'']];
   s+=`<text class="lbl" x="14" y="196" style="fill:${col(r.T0)}">${Math.round(r.T0)}\u00b0</text>`;
   s+=`<text class="lbl" x="66" y="92" style="fill:${col(r.T1)}">${Math.round(r.T1)}\u00b0</text>`;
   s+=`<text class="lbl" x="86" y="142" style="fill:${col(r.T2)}">${Math.round(r.T2)}\u00b0</text>`;
   s+=`<text class="lbl" x="186" y="92" style="fill:${col(r.T3)}">${Math.round(r.T3)}\u00b0</text>`;
   s+=`<text class="lbl" x="250" y="212" text-anchor="start" style="fill:${col(r.Tt)}">${Math.round(r.Tt)}\u00b0</text>`;
   s+=`<text class="lbl" x="352" y="196" text-anchor="end" style="fill:${col(r.out)}">${Math.round(r.out)}\u00b0</text>`;
   if(r.a&&r.a.ov)s+=`<rect x="250" y="82" width="100" height="22" rx="4" style="fill:#ff5a50"/><text class="lbl" x="300" y="97" text-anchor="middle" style="fill:#fff">PACK OVHT</text>`;
   f.innerHTML=s;
   const flow=100,valve=Math.round(100*30/bp);
   k.innerHTML=`<div><small>Ram air temp</small><b>${r.Tram}<i>\u00b0C</i></b></div><div><small>Turbine outlet (raw)</small><b>${Math.round(r.T4)}<i>\u00b0C</i></b></div><div><small>Pack flow / valve</small><b>${flow}<i>% \u00b7 ${valve}% open</i></b></div>`;
   let m;
   if(hi===1||hi===3)m=`Primary HX: ${Math.round(r.T0)} \u2192 ${Math.round(r.T1)} \u00b0C. Compressor: up to ${Math.round(r.T2)} \u00b0C. Secondary HX: back down to ${Math.round(r.T3)} \u00b0C. Both exchangers stop near the ram-air temperature (${r.Tram} \u00b0C).`;
   else if(hi===4)m=`Turbine: ${Math.round(r.T3)} \u2192 ${Math.round(r.T4)} \u00b0C. The air expands and gives its energy to the shaft${r.T4<r.Tram?`: it ends up <b>below</b> the ram-air temperature (${r.Tram} \u00b0C). No heat exchanger can do that.`:'. In cruise the ram air is already very cold, so the ram door closes and less cooling is needed.'}`;
   else if(hi===9)m='The turbine spins the compressor and the fan: no external power. Compressor first raises pressure, so the turbine can then expand more and cool more.';
   else if(hi===5)m=ws==='lp'?'Low-pressure water separator <b>after the turbine</b>: the cold air makes fog, the separator swirls the droplets out. Its inlet is kept just above freezing so it does not ice up.':'High-pressure water extraction: water is condensed and removed <b>before the turbine</b>, so the turbine outlet can run below 0 \u00b0C.';
   else if(phase==='ground')m='On the ground there is no ram pressure: the <b>pack cooling fan</b> (driven by the ACM shaft) sucks outside air through both heat exchangers. Ram door fully open.';
   else if(phase==='cruise')m='Cruise: very cold ram air, so the ram inlet door is <b>nearly closed</b> to save drag. The pack still delivers the same flow.';
   else m=`Pack outlet ${Math.round(r.out)} \u00b0C. ${r.byp?'The bypass (temperature control) valve adds hot air around the ACM to reach the selected temperature.':'Full cooling: bypass valve closed.'}`;
   say.innerHTML=m}
  const c=root.querySelector('#am-c');
  const sP=U.seg(c,{label:'Phase',opts:[['ground','Ground'],['climb','Climb'],['cruise','Cruise']],val:phase,on:v=>{phase=v;hi=-1}});
  const sW=U.slider(c,{label:'Selected pack outlet temperature',min:-5,max:40,step:1,val:want,fmt:v=>v+' \u00b0C',on:v=>{want=v;hi=-1}});
  const sB=U.slider(c,{label:'Bleed pressure available',min:25,max:60,step:1,val:bp,fmt:v=>v+' psi',on:v=>{bp=v}});
  const sS=U.seg(c,{label:'Water separator',opts:[['lp','Low-pressure (after turbine)'],['hp','High-pressure loop']],val:'lp',on:v=>{ws=v;hi=5}});
  U.loop(dt=>{ph+=dt;draw()});
  const base=()=>{clr();sP.set('climb');sS.set('lp',false);ws='lp';sW.set(15);hi=-1};
  // ---------- ADVANCED MODE ----------
  const av=document.createElement('div');av.className='adv';
  av.innerHTML=`<div class="kv" id="aa-k"></div><p class="formula" id="aa-f" style="font-size:13px;line-height:1.5"></p>
  <div class="ctls" id="aa-c"></div><div class="graph" id="aa-g" style="height:250px"></div>
  <p class="say" id="aa-say">Advanced: station temperatures and pressures from isentropic relations; the ACM speed is found from the shaft power balance (turbine = compressor + fan).</p>
  <div class="card" id="aa-pc" style="margin-bottom:0"></div>`;
  root.appendChild(av);
  const ak=av.querySelector('#aa-k'),af=av.querySelector('#aa-f'),ac=av.querySelector('#aa-c'),ag=av.querySelector('#aa-g'),asay=av.querySelector('#aa-say'),apc=av.querySelector('#aa-pc');
  const sHx=U.slider(ac,{label:'Heat-exchanger effectiveness (clean 0.8, dirty/blocked lower)',min:.2,max:.9,step:.01,val:hxE,fmt:v=>v.toFixed(2),on:v=>{hxE=v}});
  const sPi=U.slider(ac,{label:'Pack inlet pressure after pack valve (abs)',min:1.5,max:3,step:.05,val:P1,fmt:v=>v.toFixed(2)+' bar',on:v=>{P1=v}});
  function advPaint(){const r=calc();if(!r.a)return;const a=r.a,cp=1.005,Wc=cp*(a.T2-a.T1),Wt=cp*(a.T3-a.T4);
   ak.innerHTML=`<div><small>Compressor PR</small><b>${a.prc.toFixed(2)}</b></div><div><small>Turbine PR</small><b>${a.prt.toFixed(2)}</b></div><div><small>Compr. outlet</small><b class="${a.ov?'dn':''}">${Math.round(a.T2)}<i>\u00b0C</i></b></div>`;
   af.innerHTML=`T2 = T1\u00b7[1 + (PR<sup>0.286</sup>\u22121)/\u03b7c] = ${Math.round(a.T2)} \u00b0C<br>T4 = T3\u00b7[1 \u2212 \u03b7t(1 \u2212 (1/PRt)<sup>0.286</sup>)] = ${Math.round(a.T4)} \u00b0C<br>W<sub>turb</sub> ${Math.round(Wt)} = W<sub>comp</sub> ${Math.round(Wc)} + fan/losses ${Math.round(Wt-Wc)} kJ/kg<br><span style="color:#8d9cb2;font-weight:400">\u03b7c 0.80, \u03b7t 0.78, T in K inside the formulas \u00b7 indicative</span>`;
   graph(r)}
  function graph(r){r=r||calc();if(!r.a)return;const a=r.a,w=ag.clientWidth||340,h=ag.clientHeight||250,l=38,rr=34,t=14,b=44,W=w-l-rr,Hh=h-t-b;
   const st=[['bleed',r.T0,P1+.4],['PHX',a.T1,P1],['comp',a.T2,P1*a.prc],['SHX',a.T3,P1*a.prc*.97],['turb',a.T4,1],['pack',r.out,1]];
   const X=i=>l+W*(i+.5)/6,Y=T=>t+Hh*(1-(T+60)/400),Yp=p=>t+Hh*(1-p/7);
   let s=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="B612,sans-serif">`;
   for(let T=-50;T<=300;T+=50)s+=`<line x1="${l}" x2="${l+W}" y1="${Y(T)}" y2="${Y(T)}" stroke="#1e2b40"/><text x="${l-4}" y="${Y(T)+4}" fill="#8d9cb2" font-size="10" text-anchor="end">${T}</text>`;
   for(let p=0;p<=6;p+=2)s+=`<text x="${l+W+4}" y="${Yp(p)+4}" fill="#3fc8f4" font-size="10">${p}</text>`;
   st.forEach((x,i)=>{const bw=Math.min(22,W/6*.45);s+=`<rect x="${X(i)-bw/2}" y="${Yp(x[2])}" width="${bw}" height="${Yp(0)-Yp(x[2])}" fill="#3fc8f4" fill-opacity=".25"/><text x="${X(i)}" y="${h-b+14}" fill="#8d9cb2" font-size="10" text-anchor="middle">${x[0]}</text>`});
   s+=`<line x1="${l}" x2="${l+W}" y1="${Y(r.Tram)}" y2="${Y(r.Tram)}" stroke="#44e07f" stroke-dasharray="5 4"/><text x="${l+3}" y="${Y(r.Tram)-4}" fill="#44e07f" font-size="9.5">ram air ${r.Tram} \u00b0C</text>`;
   s+=`<line x1="${l}" x2="${l+W}" y1="${Y(OVH)}" y2="${Y(OVH)}" stroke="#ff5a50" stroke-dasharray="3 4"/><text x="${l+W-2}" y="${Y(OVH)-4}" fill="#ff5a50" font-size="9.5" text-anchor="end">overheat ~${OVH}</text>`;
   s+=`<polyline fill="none" stroke="#ffb23f" stroke-width="2.5" points="${st.map((x,i)=>X(i).toFixed(1)+','+Y(x[1]).toFixed(1)).join(' ')}"/>`;
   st.forEach((x,i)=>{s+=`<circle cx="${X(i)}" cy="${Y(x[1])}" r="4" fill="#ffb23f"/>`});
   s+=`<text x="${l}" y="${h-8}" fill="#ffb23f" font-size="10">\u2014 temperature \u00b0C</text><text x="${l+W}" y="${h-8}" fill="#3fc8f4" font-size="10" text-anchor="end">\u25a0 pressure bar abs</text>`;
   ag.innerHTML=s+'</svg>'}
  let tk=0;U.loop(dt=>{if(!root.classList.contains('adv-on'))return;tk+=dt;if(tk>.15){tk=0;advPaint()}});
  const ab=()=>{base();sW.set(-5);sHx.set(.8);sPi.set(2.2)};
  const PC=[
   {q:'The heat exchangers get dirty (effectiveness 0.8 \u2192 0.3). Compressor outlet temperature...',o:['Rises','Falls','Stays the same'],k:0,run:()=>{ab();L(()=>to(sHx,.3,2500),500)},why:'Less heat is rejected in the PHX, so hotter air enters the compressor and leaves it even hotter: this is the classic pack overheat.'},
   {q:'Pack inlet pressure rises from 1.6 to 3.0 bar. The turbine outlet becomes...',o:['Colder','Warmer','No change'],k:0,run:()=>{ab();sPi.set(1.6);L(()=>to(sPi,3,2500),500)},why:'A bigger pressure ratio across the turbine means more expansion and more work taken out of the air, so more cooling.'},
   {q:'In a bootstrap ACM, which does more work?',o:['Turbine','Compressor','They are equal'],k:0,run:()=>{base();sW.set(-5)},why:'The turbine must drive the compressor AND the fan (plus bearing losses). Read the power line in the formula.'},
   {q:'Ground, 30 \u00b0C day. Which stage can make the air colder than 30 \u00b0C?',o:['Primary HX','Secondary HX','Turbine'],k:2,run:()=>{ab();sP.set('ground')},why:'Heat exchangers can only approach the cooling-air temperature (green dashed line). Only the expansion turbine goes below it.'}];
  let pi=0;
  function card(){const c=PC[pi];apc.innerHTML=`<small style="color:#ffb23f;font:700 11px 'B612 Mono',monospace">PREDICT, THEN CHECK ${pi+1}/${PC.length}</small><p style="margin:6px 0 0;font-weight:700">${c.q}</p><div class="opts">${c.o.map((x,i)=>`<button type="button" data-i="${i}" style="font-size:15px">${x}</button>`).join('')}</div><p class="legend" id="aa-why"></p><button type="button" class="btn" id="aa-nx">Next question \u203a</button>`;
   apc.querySelectorAll('.opts button').forEach(b=>b.addEventListener('click',()=>{const i=+b.dataset.i;apc.querySelectorAll('.opts button').forEach(x=>{x.disabled=true;if(+x.dataset.i===c.k)x.classList.add('ok')});if(i!==c.k)b.classList.add('ko');
    apc.querySelector('#aa-why').innerHTML=(i===c.k?'<b style="color:#44e07f">Right.</b> ':'<b style="color:#ff5a50">Not quite.</b> ')+c.why+' Watch the simulator.';c.run()}));
   apc.querySelector('#aa-nx').addEventListener('click',()=>{pi=(pi+1)%PC.length;card()})}
  card();
  const api={

   shaft(){base();sW.set(-5);hi=9},
   path(){base();sW.set(-5);[1,2,3,4].forEach((h,i)=>L(()=>{hi=h===2?1:h},300+i*1600));L(()=>hi=3,3500)},
   turbine(){base();sW.set(-5);hi=4},
   water(){base();sW.set(-5);hi=5;L(()=>{sS.set('hp')},3500);L(()=>{sS.set('lp')},7000)},
   ground(){base();L(()=>sP.set('ground'),600);L(()=>sP.set('cruise'),4500)},
   flow(){base();sB.to(25,1500);L(()=>sB.to(60,2000),1800)},
   advOvht(){base();sW.set(-5);sHx.set(.8);sPi.set(2.2);asay.innerHTML='Climb. The heat exchangers foul up (effectiveness falls): PHX outlet and compressor outlet get hotter. Above ~'+OVH+' \u00b0C (indicative) the pack trips: PACK OVHT.';L(()=>to(sHx,.2,4000),800)},
   advBal(){base();sW.set(-5);sHx.set(.8);sPi.set(1.6);asay.innerHTML='Watch the power line: turbine work = compressor work + fan. Pack inlet pressure rises: the ACM speeds up (PRc up), the turbine expands more and the outlet gets colder.';L(()=>to(sPi,3,4000),800)},
   mode(on){adv=on;if(!on){hxE=.8;P1=2.2;sHx.set(.8,false);sPi.set(2.2,false)}U.observe(ag,graph)}
  };return api;
 }
});
}
