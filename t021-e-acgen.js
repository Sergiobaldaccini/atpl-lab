/* 021-09-03 \u00b7 AC generator basics: f = pole pairs x rev/s (independent of load and excitation), 3 stator windings
   at 120\u00b0, output voltage set by the excitation (field) current, voltage regulator raises excitation as load rises.
   Indicative voltage model: E ~ f x flux, internal drop ~ load. */
{
const U=ATPL.U;
ATPL.add({id:'e-acgen',subj:'021',sub:'021-09-03',n:1,
 title:'AC generator: frequency, phases, voltage',
 short:'Frequency = pole pairs \u00d7 rev/s, nothing else; 400 Hz from 6 poles needs 8 000 rpm; three windings 120\u00b0 apart; voltage is set by the excitation current',
 weight:'~30%',
 expl:'An AC generator (alternator) spins a <b>magnet</b> (the rotor, or field) inside fixed coils (the <b>stator</b>). Each time a north and a south pole pass a coil, the coil makes <b>one full cycle</b>. So the <b>frequency</b> depends only on <b>how many pole pairs</b> there are and <b>how fast</b> the rotor turns: f = pole pairs \u00d7 rpm / 60. Load and field strength do not change it. Aircraft use <b>400 Hz</b>, three <b>phases</b> from three stator windings set <b>120\u00b0</b> apart (115 V phase, 200 V line). The <b>voltage</b> is controlled by the strength of the rotor magnet, i.e. the <b>excitation (field) current</b>: the <b>voltage regulator</b> raises it when the load pulls the voltage down.',
 traps:[
  {q:'Frequency depends on the number of pole pairs and the rotor speed only. Changing the load or the excitation current does not change it.',
   a:'<span class="no">Trap:</span> \u201cexcitation current\u201d, \u201cload\u201d, \u201cphase balance\u201d, \u201cnumber of individual poles and field strength\u201d. Watch: rpm moves f, load does not.',
   show:s=>s.freq()},
  {q:'Worked numbers: 6 poles (3 pairs) at 400 Hz needs 400 \u00d7 60 / 3 = 8 000 rpm. At 6 000 rpm you need 400 \u00d7 60 / 6 000 = 4 pairs (8 poles). 8 poles at 100 rev/s give 4 \u00d7 100 = 400 Hz.',
   a:'More poles \u2192 lower rpm for the same frequency; fewer poles \u2192 higher rpm. Watch both set-ups give 400 Hz.',
   show:s=>s.poles()},
  {q:'Output voltage is controlled by varying the field (excitation) strength. When the load increases, the voltage regulator increases the excitation current to keep the voltage constant.',
   a:'<span class="no">Trap:</span> \u201cby varying engine speed\u201d, \u201cthe CSD keeps the voltage constant\u201d. A constant-speed generator still needs a voltage regulator. Regulator OFF: load pulls the voltage down.',
   show:s=>s.reg()},
  {q:'Three-phase generator: three separate stator windings spaced 120\u00b0 apart, giving three voltages 120\u00b0 out of step.',
   a:'Look at the three coloured waves: each peak comes one third of a cycle after the previous one.',
   show:s=>s.phases()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ag-f" viewBox="0 0 360 230" role="img" aria-label="AC generator"></svg></div>
  <div class="kv" id="ag-k"></div><p class="say" id="ag-say"></p><div class="ctls" id="ag-c"></div>`;
  const f=root.querySelector('#ag-f'),k=root.querySelector('#ag-k'),say=root.querySelector('#ag-say');
  let pairs=2,rpm=12000,load=.3,reg=true,ang=0,ex=1,hl=false,msg='';
  const PC=['var(--hot)','var(--cold)','var(--good)'];
  function calc(){const fr=pairs*rpm/60;const ideal=(115+22*load)/(115*fr/400);
   const tgt=reg?Math.max(.2,Math.min(2.5,ideal)):1;ex+=(tgt-ex)*.08;
   const V=Math.max(0,115*(fr/400)*ex-22*load);return{fr,V}}
  function draw(dt){const {fr,V}=calc();ang+=dt*Math.min(rpm,3000)/60*2*Math.PI*.25;
   let s='';const cx=90,cy=105,R=62;
   s+=`<circle cx="${cx}" cy="${cy}" r="${R+14}" style="fill:none;stroke:var(--mute);stroke-width:10"/>`;
   for(let p=0;p<3;p++){const a=-Math.PI/2+p*2*Math.PI/3;for(const off of [0,Math.PI]){const x=cx+(R+14)*Math.cos(a+off),y=cy+(R+14)*Math.sin(a+off);s+=`<rect x="${x-8}" y="${y-8}" width="16" height="16" rx="3" transform="rotate(${(a+off)*180/Math.PI} ${x} ${y})" style="fill:${PC[p]};opacity:${hl?1:.85}"/>`}}
   const np=pairs*2;for(let i=0;i<np;i++){const a=ang+i*2*Math.PI/np,x=cx+38*Math.cos(a),y=cy+38*Math.sin(a);
    s+=`<path d="M${cx} ${cy} L${x} ${y}" style="stroke:var(--line);stroke-width:${Math.max(6,22-np*2)}"/><circle cx="${x}" cy="${y}" r="${Math.max(8,15-np)}" style="fill:${i%2?'var(--cold)':'var(--bad)'}"/><text class="lbl2" x="${x}" y="${y+4}" text-anchor="middle" style="fill:#fff">${i%2?'S':'N'}</text>`}
   s+=`<circle cx="${cx}" cy="${cy}" r="7" style="fill:var(--ink)"/><text class="lbl2" x="${cx}" y="${cy+R+30}" text-anchor="middle">rotor: ${np} poles</text><text class="lbl2" x="${cx}" y="${cy+R+44}" text-anchor="middle">stator: 3 windings, 120\u00b0 apart</text>`;
   const X0=190,W=160,Y=105,A=Math.min(48,V/115*36);const per=10;// 10 ms window
   s+=`<path d="M${X0} ${Y} H${X0+W}" style="stroke:var(--line)"/><text class="lbl2" x="${X0}" y="26">3 phases, 10 ms window</text>`;
   for(let p=0;p<3;p++){let d='';for(let i=0;i<=120;i++){const t=i/120*per/1000;const v=Math.sin(2*Math.PI*fr*t-p*2*Math.PI/3+ang*0);d+=(i?'L':'M')+(X0+i/120*W).toFixed(1)+' '+(Y-A*v).toFixed(1)}s+=`<path d="${d}" style="fill:none;stroke:${PC[p]};stroke-width:${hl?3:2}"/>`}
   s+=`<text class="lbl" x="${X0+W/2}" y="196" text-anchor="middle">${(fr*per/1000).toFixed(1)} cycles in 10 ms</text>`;
   f.innerHTML=s;
   const fOk=Math.abs(fr-400)<=10,vOk=Math.abs(V-115)<=4;
   k.innerHTML=`<div><small>Frequency</small><b class="${fOk?'':'dn'}">${Math.round(fr)}<i>Hz</i></b></div><div><small>Phase voltage</small><b class="${vOk?'':'dn'}">${Math.round(V)}<i>V</i></b></div><div><small>Excitation</small><b>${(ex*100).toFixed(0)}<i>%</i></b></div>`;
   say.innerHTML=msg||`f = ${pairs} pairs \u00d7 ${rpm} / 60 = <b>${Math.round(fr)} Hz</b>. ${reg?'Regulator ON: it adjusts the field current so the voltage stays at 115 V.':'<span class="no">Regulator OFF</span>: fixed field current, so the voltage follows load and speed.'}`}
  const c=root.querySelector('#ag-c');
  const sP=U.seg(c,{label:'Rotor poles',opts:[['1','2'],['2','4'],['3','6'],['4','8']],val:'2',on:v=>{pairs=+v}});
  const sR=U.slider(c,{label:'Rotor speed',min:3000,max:24000,step:100,val:rpm,fmt:v=>U.fmtN(v)+' rpm',on:v=>{rpm=v}});
  const sL=U.slider(c,{label:'Electrical load',min:0,max:100,step:5,val:30,fmt:v=>v+' %',on:v=>{load=v/100}});
  const sG=U.seg(c,{label:'Voltage regulator',opts:[['1','ON'],['0','OFF']],val:'1',on:v=>{reg=v==='1'}});
  U.loop(dt=>draw(dt));
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';hl=false};
  return{
   freq(){clr();sP.set('2');sG.set('1');sR.set(12000);sL.set(30);L(()=>sR.to(9000,1500),500);L(()=>{msg='Now only the <b>load</b> changes: frequency stays where it is.'},2400);L(()=>sL.to(100,1800),2600);L(()=>{msg=''},6000)},
   poles(){clr();sG.set('1');sL.set(30);sP.set('3');sR.set(5000);L(()=>sR.to(8000,1500),500);L(()=>{msg='6 poles at <b>8 000 rpm</b> = 400 Hz. Now 8 poles\u2026'},2300);L(()=>{sP.set('4');sR.to(6000,1500)},4300);L(()=>{msg='8 poles at <b>6 000 rpm</b> = 400 Hz.'},6000)},
   reg(){clr();sP.set('2');sR.set(12000);sL.set(0);sG.set('0');L(()=>sL.to(100,2000),500);L(()=>{sG.set('1');msg='Regulator ON: excitation rises, voltage back to 115 V.'},3500);L(()=>{msg=''},7000)},
   phases(){clr();sP.set('2');sR.set(12000);sL.set(30);sG.set('1');hl=true;L(()=>{hl=false},5000)}
  };
 }
});
}
