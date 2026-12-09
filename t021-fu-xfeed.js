/* 021-08 \u00b7 Twin-jet fuel feed schematic: left/centre/right tanks, booster pumps, centre override pumps,
   crossfeed valve with X-FEED (disagree) light, imbalance correction, leak case. Accelerated fuel burn. */
{
const U=ATPL.U;
ATPL.add({id:'fu-xfeed',subj:'021',sub:'021-08',n:4,
 title:'Crossfeed and fuel imbalance (twin-jet schematic)',
 short:'Open the crossfeed and switch off the pumps of the lighter tank; centre tank first; never crossfeed into a leak',
 weight:'~15%',
 expl:'Each engine normally drinks from its own wing tank through its own <b>booster pumps</b>. The <b>centre tank</b> pumps deliver a slightly <b>higher pressure</b>, so when they run, the centre fuel is used first (the wing fuel stays in the wing, relieving bending). Between the two sides there is a <b>crossfeed valve</b>: open it and the two feed lines become one, so <b>any tank can feed any engine</b>. Whichever pumps give the highest pressure win. To correct an <b>imbalance</b>, open the crossfeed and switch <b>off the pumps of the lighter tank</b>: the heavier tank then feeds both engines until the two are equal. But a big unexplained imbalance may be a <b>leak</b>: crossfeeding then pours good fuel into it.',
 traps:[
  {q:'Imbalance with no leak (right tank heavier): open the crossfeed valve and switch off the pumps of the LEFT (lighter) tank. Both engines then burn right-tank fuel until balanced; then close the crossfeed and switch the pumps back on.',
   a:'<span class="no">Trap:</span> switching off the pumps of the heavier tank, closing the crossfeed, shutting an engine down, jettisoning.',
   show:s=>s.balance()},
  {q:'The crossfeed valve lets any tank feed any engine: e.g. feed the remaining engine from the opposite tank, or correct an asymmetry. It does not jettison fuel.',
   a:'Transfer between tanks (on types that have it) uses separate transfer valves/pumps.',
   show:s=>s.cross()},
  {q:'If an imbalance could be a fuel leak, do not open the crossfeed until the leak is ruled out: you could feed the fuel of the good tank into the leak.',
   a:'Here the leak is in the left engine feed line. Open the crossfeed and watch the right tank drain too.',
   show:s=>s.leak()},
  {q:'Centre tank fuel is used first: its pumps have a higher output pressure (override) than the wing pumps, so they \u201cwin\u201d while they run.',
   a:'With the centre pumps on, both wing tanks stay full; when the centre tank is empty, the wing pumps take over automatically.',
   show:s=>s.centre()},
  {q:'X-FEED (crossfeed valve) caution light: the valve position disagrees with the switch, e.g. while it is moving or if it has failed.',
   a:'<span class="no">Trap:</span> hydraulic crossfeed, transfer pump. Operate the switch and watch the light while the valve travels.',
   show:s=>s.light()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="xf-f" viewBox="0 0 360 230" role="img" aria-label="Fuel system schematic"></svg></div>
  <div class="kv" id="xf-k"></div><p class="say" id="xf-say"></p><div class="ctls" id="xf-c"></div>`;
  const f=root.querySelector('#xf-f'),k=root.querySelector('#xf-k'),say=root.querySelector('#xf-say');
  let Q={L:5000,C:0,R:6500},P={L:true,C:false,R:true},xf=false,xfPos=0,leak=false,ph=0,run=true;
  const BURN=60;
  function feeds(){// returns sources for engine 1 and 2: arrays of tanks
   const av=t=>P[t]&&Q[t]>0;
   const pr=t=>av(t)?(t==='C'?30:25):0;
   const side=(own)=>{const c=pr('C'),o=pr(own);if(c>o)return['C'];if(o>0)return[own];return null};
   if(xfPos>.95){const all=['L','C','R'];const mx=Math.max(...all.map(pr));if(mx>0)return{e1:all.filter(t=>pr(t)===mx),e2:all.filter(t=>pr(t)===mx),man:true};
     return{e1:Q.L>0?['L']:[],e2:Q.R>0?['R']:[],man:true,suct:true}}
   const e1=side('L')||(Q.L>0?['L']:[]),e2=side('R')||(Q.R>0?['R']:[]);
   return{e1,e2,man:false,s1:!side('L'),s2:!side('R')}}
  function step(dt){if(!run)return;
   xfPos+=((xf?1:0)-xfPos)*Math.min(1,dt*.9);if(Math.abs((xf?1:0)-xfPos)<.02)xfPos=xf?1:0;
   const fd=feeds();const use=(arr,amt)=>{if(!arr.length)return;const a=arr.filter(t=>Q[t]>0);a.forEach(t=>Q[t]=Math.max(0,Q[t]-amt/a.length))};
   use(fd.e1,BURN*dt);use(fd.e2,BURN*dt);
   if(leak){const src=xfPos>.95?fd.e1.concat(fd.e2):fd.e1;use([...new Set(src)],BURN*1.5*dt)}}
  function draw(){let s='';const fd=feeds();
   const tank=(t,x,w,lab)=>{const fr=Math.min(1,Q[t]/(t==='C'?8000:8000));return`<rect x="${x}" y="130" width="${w}" height="60" rx="6" style="fill:var(--card);stroke:var(--ink)"/><rect x="${x+2}" y="${188-fr*56}" width="${w-4}" height="${fr*56}" rx="4" style="fill:#e8d79a"/><text class="lbl2" x="${x+w/2}" y="206" text-anchor="middle">${lab}</text><text class="lbl" x="${x+w/2}" y="222" text-anchor="middle">${U.fmtN(Q[t])} kg</text>`};
   s+=tank('L',10,100,'Left wing')+tank('C',130,100,'Centre')+tank('R',250,100,'Right wing');
   const pump=(t,x)=>`<circle cx="${x}" cy="150" r="9" data-k="${t}" style="fill:${P[t]?(Q[t]>0?'var(--good)':'var(--bad)'):'var(--mute)'};stroke:var(--ink)"/>`;
   s+=pump('L',45)+pump('L',75)+pump('C',165)+pump('C',195)+pump('R',285)+pump('R',315);
   // feed lines
   const act=(t)=>fd.e1.includes(t)||fd.e2.includes(t);
   const ln=(d,on)=>`<path d="${d}" style="fill:none;stroke:${on?'#b8901a':'var(--line)'};stroke-width:${on?5:4}"/>`;
   s+=ln('M60 130 V70',act('L'))+ln('M300 130 V70',act('R'))+ln('M180 130 V100 H60 M180 100 H300',act('C'));
   s+=ln('M60 70 H160',fd.e1.includes('R')||fd.e2.includes('L')||(xfPos>.95&&act('L')&&act('R')))+ln('M200 70 H300',fd.e1.includes('R')||fd.e2.includes('L')||(xfPos>.95&&act('L')&&act('R')));
   s+=`<circle cx="180" cy="70" r="14" style="fill:var(--card);stroke:var(--ink);stroke-width:2"/><line x1="${180-11*Math.cos(xfPos*Math.PI/2)}" y1="${70-11*Math.sin(xfPos*Math.PI/2)}" x2="${180+11*Math.cos(xfPos*Math.PI/2)}" y2="${70+11*Math.sin(xfPos*Math.PI/2)}" style="stroke:var(--ink);stroke-width:4"/><text class="lbl2" x="180" y="50" text-anchor="middle">crossfeed ${xfPos>.95?'OPEN':xfPos<.05?'CLOSED':'moving'}</text>`;
   const dis=(xf?1:0)!==Math.round(xfPos*100)/100&&Math.abs((xf?1:0)-xfPos)>.02;
   s+=`<rect x="140" y="8" width="80" height="22" rx="5" style="fill:${dis?'#f2b630':'var(--card)'};stroke:var(--ink)"/><text class="lbl2" x="180" y="23" text-anchor="middle" style="fill:${dis?'#000':'var(--mute)'}">X-FEED</text>`;
   const eng=(x,lab,arr)=>`<rect x="${x-26}" y="20" width="52" height="34" rx="8" style="fill:${arr.length?'var(--card)':'var(--bad)'};stroke:var(--ink)"/><text class="lbl2" x="${x}" y="41" text-anchor="middle">${lab}</text>`;
   s+=eng(60,'ENG 1',fd.e1)+eng(300,'ENG 2',fd.e2);
   s+=`<line x1="60" y1="54" x2="60" y2="70" style="stroke:#b8901a;stroke-width:4"/><line x1="300" y1="54" x2="300" y2="70" style="stroke:#b8901a;stroke-width:4"/>`;
   if(leak){s+=`<text class="lbl2" x="70" y="92" style="fill:var(--bad)">LEAK</text>`;for(let i=0;i<3;i++)s+=`<circle cx="${66+i*5}" cy="${76+((ph*50+i*9)%14)}" r="2.5" style="fill:var(--bad)"/>`}
   f.innerHTML=s;
   const imb=Q.R-Q.L;
   k.innerHTML=`<div><small>Eng 1 fed from</small><b>${fd.e1.join('+')||'none'}</b></div><div><small>Eng 2 fed from</small><b>${fd.e2.join('+')||'none'}</b></div><div><small>Imbalance</small><b class="${Math.abs(imb)>1000?'dn':''}">${U.fmtN(Math.abs(imb))}<i>kg</i></b></div>`;
   let m='';
   if(leak&&xfPos>.95)m='<span class="no">Crossfeed open with a leak</span>: the leak is now drawing fuel from the good tank too. ';
   else if(leak)m='Fuel leak in the engine 1 feed line: the left tank drops faster. Crossfeed closed keeps the right tank safe. ';
   if(fd.e1.includes('C')||fd.e2.includes('C'))m+='Centre pumps running: their higher pressure wins, <b>centre fuel used first</b>, the wing tanks stay full. ';
   if(xfPos>.95&&!leak)m+=Math.abs(imb)<150?'Tanks balanced: close the crossfeed and switch the pumps back on. ':'Crossfeed open: the tank whose pumps give the highest pressure feeds <b>both</b> engines. ';
   if(!xf&&xfPos<.05&&!m)m='Normal: each engine is fed by its own wing tank. ';
   if(fd.s1&&!fd.man&&Q.L>0&&!P.L)m+='Engine 1: own pumps off, crossfeed closed: suction feed only (altitude-limited). ';
   if(fd.s2&&!fd.man&&Q.R>0&&!P.R)m+='Engine 2: own pumps off, crossfeed closed: suction feed only (altitude-limited). ';
   if(dis)m+='X-FEED light: valve position does not match the switch (valve travelling).';
   say.innerHTML=m}
  const c=root.querySelector('#xf-c');
  const sP={};
  ['L','C','R'].forEach(t=>{sP[t]=U.seg(c,{label:{L:'Left tank pumps',C:'Centre tank pumps',R:'Right tank pumps'}[t],opts:[['1','ON'],['0','OFF']],val:P[t]?'1':'0',on:v=>{P[t]=v==='1'}})});
  const sX=U.seg(c,{label:'Crossfeed valve',opts:[['0','Closed'],['1','Open']],val:'0',on:v=>{xf=v==='1'}});
  const sK=U.seg(c,{label:'Failure',opts:[['0','None'],['1','Leak, eng 1 feed line']],val:'0',on:v=>{leak=v==='1'}});
  const sQ=U.seg(c,{label:'Start state',opts:[['imb','Imbalance'],['cen','Centre tank full'],['eq','Balanced']],val:'imb',on:v=>reset(v)});
  function reset(v){Q=v==='cen'?{L:6000,C:4000,R:6000}:v==='eq'?{L:6000,C:0,R:6000}:{L:5000,C:0,R:6500};}
  U.loop(dt=>{ph+=dt;step(dt);draw()});
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const base=(st)=>{clr();sK.set('0');sX.set('0');xfPos=0;['L','R'].forEach(t=>sP[t].set('1'));sP.C.set('0');sQ.set(st)};
  return{
   balance(){base('imb');L(()=>sX.set('1'),1200);L(()=>sP.L.set('0'),3500)},
   cross(){base('eq');L(()=>sX.set('1'),1000);L(()=>sP.R.set('0'),3500)},
   leak(){base('eq');sK.set('1');L(()=>sX.set('1'),4500)},
   centre(){base('cen');L(()=>sP.C.set('1'),1000)},
   light(){base('eq');L(()=>sX.set('1'),800);L(()=>sX.set('0'),6000)}
  };
 }
});
}
