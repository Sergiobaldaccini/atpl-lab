/* 022-02-06 \u00b7 ASI: capsule fed with total pressure, case with static -> Pd = Pt - Ps; colour markings
   (white VS0-VFE, green VS1-VNO, yellow VNO-VNE, red line VNE, red radial VMC, blue line VYSE);
   blockages: pitot (+drain) blocked -> behaves like an altimeter (over-reads in climb, under-reads in descent);
   static blocked -> under-reads in climb, over-reads in descent; leak in the total line -> under-reads. Indicative. */
{
const U=ATPL.U;
ATPL.add({id:'a-asi',subj:'022',sub:'022-02-06',n:2,
 title:'Airspeed indicator: capsule, markings, blockages',
 short:'Total pressure inside the capsule, static in the case: reads Pt \u2212 Ps; white/green/yellow arcs, red line, blue line; pitot blocked over-reads in a climb, static blocked under-reads in a climb',
 weight:'~20%',
 expl:'The <b>airspeed indicator (ASI)</b> is a pressure gauge for <b>dynamic pressure</b>. <b>Total pressure</b> from the pitot goes <b>inside a capsule</b>; <b>static pressure</b> fills the <b>case</b> around it. The capsule expands with <b>Pt \u2212 Ps = Pd</b>, and a linkage turns the needle. The dial is calibrated with sea-level ISA density, so it shows <b>indicated airspeed (IAS)</b>. If one of the two pressures gets <b>trapped</b> by a blockage, the difference changes with altitude instead of speed, and the needle lies.',
 traps:[
  {q:'Capsule: TOTAL pressure inside, STATIC outside (case). The ASI measures Pt \u2212 Ps = dynamic pressure and displays IAS.',
   a:'<span class="no">Trap:</span> \u201cstatic inside, dynamic outside\u201d, \u201cvery low residual pressure inside\u201d (that is the altimeter capsule).',
   show:s=>s.cap()},
  {q:'Markings: WHITE arc VS0 \u2192 VFE (flap operating range). GREEN arc VS1 \u2192 VNO (normal operating range). YELLOW arc VNO \u2192 VNE (caution: only in smooth air). RED line VNE (never exceed). Twins: RED radial VMC, BLUE line VYSE (best single-engine rate of climb).',
   a:'<span class="no">Trap:</span> VNO is \u201cnot to be exceeded except in smooth air, and then with caution\u201d; VNE is never exceeded. After an engine failure in a light twin, climb at the BLUE line.',
   show:s=>s.marks()},
  {q:'Pitot (and its drain) blocked: Pt is trapped. The ASI now behaves like an ALTIMETER: it over-reads in a climb and under-reads in a descent. Flying the IAS in a climb you slow down towards the stall; in a descent you overspeed past VMO.',
   a:'Pitot blocked with the drain hole open: total pressure leaks out to static, the ASI drops towards zero.',
   show:s=>s.pitot()},
  {q:'Static blocked: Ps is trapped in the case. In a climb Pt falls while the trapped Ps does not: the ASI UNDER-reads. In a descent it OVER-reads. Mnemonic PUDSOD: Pitot Under-reads in Descent, Static Over-reads in Descent.',
   a:'A leak in the total-pressure line (in an unpressurised aircraft) lowers Pt: the ASI under-reads.',
   show:s=>s.stat()},
  {q:'Unreliable airspeed: the PFDs disagree, a comparator shows a disagree message on the PFD, stick shaker or overspeed warnings may be spurious. Fly pitch and power, keep the configuration, cross-check ground speed from the IRS/GNSS. A few knots between captain and first officer is normal.',
   a:'Do not chase a frozen IAS with thrust: with the pitot blocked in a climb, reducing thrust to bring the false high IAS down leads to a real loss of speed.',
   show:s=>s.pitot()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="as-f" viewBox="0 0 360 210" role="img" aria-label="Airspeed indicator"></svg></div>
  <div class="kv" id="as-k"></div><p class="say" id="as-say"></p><div class="ctls" id="as-c"></div>`;
  const f=root.querySelector('#as-f'),k=root.querySelector('#as-k'),say=root.querySelector('#as-say');
  const M={VS0:55,VS1:65,VFE:110,VNO:160,VNE:200,VMC:70,VYSE:95};
  let cas=120,h=4000,vs=0,mode='norm',ptT=null,psT=null,ind=120,hl='',ph=0;
  const psOf=x=>1013.25*Math.pow(1-6.8756e-6*x,5.2559);
  const pdOf=v=>.5*1.225*Math.pow(v*.5144,2)/100; // hPa
  const vOf=pd=>Math.sqrt(Math.max(0,pd)*100*2/1.225)/.5144;
  function draw(dt){ph+=dt;
   if(vs){h=Math.max(0,Math.min(12000,h+vs/60*dt*8));sH.set(Math.round(h/10)*10,false)}
   const ps=psOf(h),pt=ps+pdOf(cas);
   let pIn=pt,pCase=ps;
   if(mode==='pit')pIn=ptT; if(mode==='stat')pCase=psT; if(mode==='leak')pIn=pt-pdOf(cas)*.35; if(mode==='drain')pIn=ps+(ptT-ps)*Math.exp(-ph*.6);
   const tgt=vOf(pIn-pCase)*(pIn-pCase<0?0:1);ind+=(tgt-ind)*Math.min(1,dt*4);
   let s='';
   s+=`<rect x="8" y="40" width="130" height="120" rx="12" style="fill:var(--bg);stroke:var(--ink);stroke-width:2"/><text class="lbl2" x="12" y="34">case = static Ps</text>`;
   s+=`<path d="M0 70 H50" style="stroke:${mode==='pit'||mode==='drain'?'var(--bad)':'var(--hot)'};stroke-width:4"/><text class="lbl" x="4" y="62">pitot Pt${mode==='pit'?' BLOCKED':mode==='leak'?' leaking':''}</text>`;
   s+=`<path d="M0 145 H20" style="stroke:${mode==='stat'?'var(--bad)':'var(--pt)'};stroke-width:4"/><text class="lbl" x="4" y="180">static${mode==='stat'?' BLOCKED':''}</text>`;
   const e=Math.max(0,Math.min(1,ind/220));const w=10+e*18;
   s+=`<path d="M50 70 Q${70+w} ${100-w} 90 100 Q${70-w} ${100+w} 50 70" style="fill:rgba(214,77,23,.18);stroke:var(--hot);stroke-width:2"/><text class="lbl2" x="56" y="134">capsule = Pt</text><path d="M90 100 L132 100" style="stroke:var(--mute);stroke-width:2"/>`;
   const cx=262,cy=106,R=82,a=v=>(-225+Math.max(0,Math.min(240,v))*1.35)*Math.PI/180;
   const P=(v,r)=>[cx+r*Math.cos(a(v)),cy+r*Math.sin(a(v))];
   const arc=(v1,v2,r,col,wd)=>{const[x1,y1]=P(v1,r),[x2,y2]=P(v2,r);return`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${(v2-v1)*1.35>180?1:0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}" style="fill:none;stroke:${col};stroke-width:${wd}"/>`};
   const op=x=>hl&&hl!==x?.25:1;
   s+=`<circle cx="${cx}" cy="${cy}" r="${R+8}" style="fill:var(--panel)"/>`;
   s+=`<g opacity="${op('w')}">${arc(M.VS0,M.VFE,R-12,'#f4f6f8',6)}</g><g opacity="${op('g')}">${arc(M.VS1,M.VNO,R-4,'#2fbf5f',7)}</g><g opacity="${op('y')}">${arc(M.VNO,M.VNE,R-4,'#f2b630',7)}</g>`;
   const rad=(v,col,wd,o)=>{const[x1,y1]=P(v,R-16),[x2,y2]=P(v,R+2);return`<path opacity="${o}" d="M${x1.toFixed(1)} ${y1.toFixed(1)} L${x2.toFixed(1)} ${y2.toFixed(1)}" style="stroke:${col};stroke-width:${wd}"/>`};
   s+=rad(M.VNE,'#ff4a3d',4,op('r'))+rad(M.VMC,'#ff4a3d',3,op('m'))+rad(M.VYSE,'#3b8cff',4,op('b'));
   for(let v=40;v<=220;v+=20){const[x,y]=P(v,R-28);s+=`<text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle" style="font:600 10.5px Barlow;fill:#dfe6ec">${v}</text>`}
   s+=`<text x="${cx}" y="${cy+30}" text-anchor="middle" style="font:500 10px Barlow;fill:#9aa6b3">KNOTS</text>`;
   const[nx,ny]=P(ind,R-10);s+=`<path d="M${cx} ${cy} L${nx.toFixed(1)} ${ny.toFixed(1)}" style="stroke:#fff;stroke-width:4;stroke-linecap:round"/><circle cx="${cx}" cy="${cy}" r="5" fill="#fff"/>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Real speed</small><b>${Math.round(cas)}<i>kt</i></b></div><div><small>ASI shows</small><b>${Math.round(ind)}<i>kt</i></b></div><div><small>Altitude</small><b>${U.fmtN(Math.round(h/100)*100)}<i>ft</i></b></div>`;
   const err=Math.round(ind-cas),es=err>2?`<b>over-reads by ${err} kt</b>`:err<-2?`<b>under-reads by ${-err} kt</b>`:'reads correctly';
   const HL={w:'White arc VS0 '+M.VS0+' \u2192 VFE '+M.VFE+' kt: flap operating range.',g:'Green arc VS1 '+M.VS1+' \u2192 VNO '+M.VNO+' kt: normal operating range.',y:'Yellow arc VNO '+M.VNO+' \u2192 VNE '+M.VNE+' kt: caution, smooth air only.',r:'Red line VNE '+M.VNE+' kt: never exceed.',m:'Red radial VMC '+M.VMC+' kt: minimum control speed, one engine out.',b:'Blue line VYSE '+M.VYSE+' kt: best single-engine rate of climb.'};
   say.innerHTML=hl?HL[hl]:mode==='pit'?`Pitot and drain blocked: Pt is trapped, the ASI changes only with altitude and ${es}${vs>0?' (climbing)':vs<0?' (descending)':''}.`:
    mode==='drain'?`Pitot blocked, drain open: the trapped pressure leaks to static, the ASI falls towards <b>zero</b>.`:
    mode==='stat'?`Static blocked: Ps is trapped in the case; the ASI ${es}${vs>0?' (climbing)':vs<0?' (descending)':''}.`:
    mode==='leak'?`Leak in the total line: Pt is too low, the ASI ${es}.`:`Pt \u2212 Ps = ${pdOf(cas).toFixed(1)} hPa \u2192 ${Math.round(ind)} kt IAS.`}
  const c=root.querySelector('#as-c');
  const sC=U.slider(c,{label:'Real airspeed (CAS)',min:50,max:220,val:cas,fmt:v=>v+' kt',on:v=>{cas=v}});
  const sH=U.slider(c,{label:'Altitude',min:0,max:12000,step:10,val:h,fmt:v=>U.fmtN(v)+' ft',on:v=>{h=v}});
  const sV=U.seg(c,{label:'Climb / descent (constant real speed)',opts:[['0','Level'],['1000','Climb'],['-1000','Descent']],val:'0',on:v=>{vs=+v}});
  const sM=U.seg(c,{label:'Failure',opts:[['norm','None'],['pit','Pitot + drain blocked'],['drain','Pitot blocked, drain open'],['stat','Static blocked'],['leak','Leak in Pt line']],val:'norm',on:v=>{const ps=psOf(h);ptT=ps+pdOf(cas);psT=ps;ph=0;mode=v}});
  const sL=U.seg(c,{label:'Highlight marking',opts:[['','None'],['w','White'],['g','Green'],['y','Yellow'],['r','VNE'],['m','VMC'],['b','Blue']],val:'',on:v=>{hl=v}});
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=()=>{clr();sV.set('0');sM.set('norm');sL.set('');sH.set(4000);sC.set(120)};
  return{
   cap(){base();L(()=>sC.to(190,2000),400)},
   marks(){base();['w','g','y','r','m','b'].forEach((x,i)=>L(()=>sL.set(x),300+i*1500));L(()=>sL.set(''),9500)},
   pitot(){base();sH.set(3000);L(()=>sM.set('pit'),500);L(()=>sV.set('1000'),1200);L(()=>sV.set('-1000'),4500);L(()=>sV.set('0'),8000)},
   stat(){base();sH.set(3000);L(()=>sM.set('stat'),500);L(()=>sV.set('1000'),1200);L(()=>sV.set('-1000'),4500);L(()=>sV.set('0'),8000)}
  };
 }
});
}
