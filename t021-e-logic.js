/* 021-09-01 \u00b7 Logic gates: AND, OR, NOT, NAND, NOR (ANSI symbols), live inputs, truth table, typical aircraft use. */
{
const U=ATPL.U;
const G={AND:(a,b)=>a&&b,OR:(a,b)=>a||b,NOT:a=>!a,NAND:(a,b)=>!(a&&b),NOR:(a,b)=>!(a||b)};
const USE={AND:'Gear warning: thrust lever at idle AND gear not down.',OR:'Master caution: fault 1 OR fault 2 lights it.',NOT:'Inverts: e.g. \u201cnot on ground\u201d = in flight.',NAND:'AND followed by NOT: output low only when both inputs are high.',NOR:'OR followed by NOT: output high only when both inputs are low.'};
ATPL.add({id:'e-logic',subj:'021',sub:'021-09-01',n:3,
 title:'Logic gates: AND, OR, NOT, NAND, NOR',
 short:'Recognise each symbol and its truth table; a small circle (bubble) on the output means \u201cinverted\u201d',
 weight:'~10%',
 expl:'Logic gates take signals that are either <b>1</b> (on) or <b>0</b> (off) and give an output. <b>AND</b> (flat back, round front, like a D) gives 1 only if <b>all</b> inputs are 1. <b>OR</b> (curved back, pointed front) gives 1 if <b>at least one</b> input is 1. <b>NOT</b> (a triangle with a small circle) <b>inverts</b> its single input. The small circle, the <b>bubble</b>, always means \u201cinvert the output\u201d: <b>NAND</b> is an AND with a bubble, <b>NOR</b> an OR with a bubble. To recognise a gate from a truth table, look for the odd row out.',
 traps:[
  {q:'AND: output 1 only when all inputs are 1. Symbol: D shape with a flat input side.',
   a:'Truth table: 0 0 1 \u2192 only the last row (1,1) gives 1.',show:s=>s.gate('AND')},
  {q:'OR: output 1 when any input is 1. Symbol: curved input side and pointed output.',
   a:'Only (0,0) gives 0.',show:s=>s.gate('OR')},
  {q:'NOT (inverter): one input; the output is always the opposite state.',
   a:'Triangle plus bubble.',show:s=>s.gate('NOT')},
  {q:'NAND = AND + bubble: output 0 only when all inputs are 1. NOR = OR + bubble: output 1 only when all inputs are 0.',
   a:'In a truth table: a single 0 in the last row = NAND; a single 1 in the first row = NOR.',show:s=>s.pair()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="lg-f" viewBox="0 0 360 170" role="img" aria-label="Logic gate"></svg></div>
  <div class="card" id="lg-t"></div><p class="say" id="lg-say"></p><div class="ctls" id="lg-c"></div>`;
  const f=root.querySelector('#lg-f'),t=root.querySelector('#lg-t'),say=root.querySelector('#lg-say');
  let g='AND',A=false,B=false;
  function sym(g){const bub=g==='NAND'||g==='NOR'||g==='NOT';let s='';const st='fill:var(--card);stroke:var(--ink);stroke-width:3';
   if(g==='AND'||g==='NAND')s+=`<path d="M140 45 H180 A40 40 0 0 1 180 125 H140 Z" style="${st}"/>`;
   if(g==='OR'||g==='NOR')s+=`<path d="M135 45 Q175 45 225 85 Q175 125 135 125 Q155 85 135 45Z" style="${st}"/>`;
   if(g==='NOT')s+=`<path d="M145 50 L210 85 L145 120Z" style="${st}"/>`;
   const ox=g==='NOT'?210:g==='OR'||g==='NOR'?225:220;
   if(bub)s+=`<circle cx="${ox+7}" cy="85" r="7" style="${st}"/>`;return[s,ox+(bub?14:0)]}
  function draw(){const one=g==='NOT';const out=one?G.NOT(A):G[g](A,B);const[s0,ox]=sym(g);
   const col=v=>v?'var(--good)':'var(--mute)';let s='';
   if(one)s+=`<path d="M60 85 H145" style="stroke:${col(A)};stroke-width:4"/><text class="lbl" x="50" y="90" text-anchor="end">${A?1:0}</text>`;
   else s+=`<path d="M60 65 H${g.includes('OR')?150:140}" style="stroke:${col(A)};stroke-width:4"/><path d="M60 105 H${g.includes('OR')?150:140}" style="stroke:${col(B)};stroke-width:4"/><text class="lbl" x="50" y="70" text-anchor="end">A ${A?1:0}</text><text class="lbl" x="50" y="110" text-anchor="end">B ${B?1:0}</text>`;
   s+=s0+`<path d="M${ox} 85 H300" style="stroke:${col(out)};stroke-width:4"/><circle cx="315" cy="85" r="14" style="fill:${out?'var(--good)':'var(--card)'};stroke:var(--ink);stroke-width:2"/><text class="lbl" x="315" y="122" text-anchor="middle">out ${out?1:0}</text><text class="lbl" x="180" y="30" text-anchor="middle">${g}</text>`;
   f.innerHTML=s;
   const rows=one?[[0],[1]]:[[0,0],[0,1],[1,0],[1,1]];
   t.innerHTML=`<table style="width:100%;border-collapse:collapse;text-align:center;font:600 18px 'Barlow Condensed',sans-serif">
    <tr style="color:var(--mute)">${one?'<td>A</td>':'<td>A</td><td>B</td>'}<td>${g}</td></tr>${rows.map(r=>{const o=one?G.NOT(!!r[0]):G[g](!!r[0],!!r[1]);const cur=one?r[0]==+A:(r[0]==+A&&r[1]==+B);
    return`<tr style="${cur?'background:var(--bg);outline:2px solid var(--hot)':''}">${r.map(v=>`<td>${v}</td>`).join('')}<td style="color:${o?'var(--good)':'var(--mute)'}">${o?1:0}</td></tr>`}).join('')}</table>`;
   say.innerHTML=`<b>${g}</b>: ${USE[g]}`}
  const c=root.querySelector('#lg-c');
  const sG=U.seg(c,{label:'Gate',opts:Object.keys(G).map(x=>[x,x]),val:g,on:v=>{g=v;draw()}});
  const sA=U.seg(c,{label:'Input A',opts:[['0','0'],['1','1']],val:'0',on:v=>{A=v==='1';draw()}});
  const sB=U.seg(c,{label:'Input B',opts:[['0','0'],['1','1']],val:'0',on:v=>{B=v==='1';draw()}});
  draw();
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[]};
  const walk=(t0)=>{[[0,0],[0,1],[1,0],[1,1]].forEach((r,i)=>L(()=>{sA.set(String(r[0]));sB.set(String(r[1]))},t0+i*1300))};
  return{
   gate(x){clr();sG.set(x);walk(300)},
   pair(){clr();sG.set('NAND');walk(300);L(()=>sG.set('NOR'),5600);walk(5900)}
  };
 }
});
}
