/* 022-15-01 Digital circuits and computers. Hardware = physical parts (incl. wires, input/output peripherals);
   software = programs (instructions + data), operating system = program controlling the basic functions.
   CPU (control unit + ALU) talks to memory over three internal buses: address (CPU -> memory, one way), data (both
   ways), control (read/write, clock). Peripherals (printer, extra drive, keyboard) on the external bus.
   Memory: RAM (volatile, DRAM cells = capacitors), ROM/EPROM (read-only in use, kept without power; EPROM erasable
   by UV and re-programmable). Multitasking = CPU switches rapidly between programs -> appearance of simultaneity.
   Aircraft data buses (e.g. ARINC 429) carry digital data between systems (FMS-ADC-IRS); they carry no power. */
{
const U=ATPL.U;
ATPL.add({id:'dc-comp',subj:'022',sub:'022-15-01',n:1,
 title:'Computers: hardware, software, buses, memory',
 short:'CPU + memory + address/data/control buses; external bus for peripherals; RAM vs ROM/EPROM; multitasking; data buses carry data, not power',
 weight:'~100%',
 expl:'A computer is a machine that handles <b>data</b> following a list of <b>instructions</b>. The <b>hardware</b> is everything you can touch: the <b>CPU</b> (control unit + arithmetic and logic unit), the <b>memory</b>, the wires and the <b>peripherals</b> (keyboard in, printer out). The <b>software</b> is the programs: instructions plus data. The CPU talks to its memory over three <b>internal buses</b>: <b>address</b> (where), <b>data</b> (what) and <b>control</b> (read or write, when). Peripherals hang on an <b>external bus</b>. In the aeroplane, <b>data buses</b> link the computers (FMS, ADC, IRS...) and carry <b>data only</b>, never electrical power.',
 traps:[
  {q:'CPU \u2194 memory uses three buses: address bus, data bus and control bus (transferring address, data and control signals).',
   a:'Watch one memory read: the address goes out, the control line says READ, the data comes back.',
   show:s=>s.read()},
  {q:'A peripheral (printer, extra hard drive) is connected via the EXTERNAL bus. A keyboard is an input peripheral; a printer and a loudspeaker are output peripherals.',
   a:'<span class="no">Not</span> via the CPU, the ROM or the internal buses.',
   show:s=>s.periph()},
  {q:'Hardware = physical components (including the wires that carry data and the input/output devices). Software = programs and applications (instructions + data); the operating system is the program that controls the computer\u2019s basic functions.',
   a:'Databases, display pages and running applications are software, not hardware.',
   show:s=>s.hw()},
  {q:'RAM is lost when power is removed (DRAM stores bits in tiny capacitors). ROM/EPROM is read-only in normal use and keeps its content without power; an EPROM can be erased (UV light) and re-programmed.',
   a:'Cut the power and see which memory forgets.',
   show:s=>s.power()},
  {q:'Multitasking: the CPU switches rapidly between programs in turn, giving the appearance that they run simultaneously.',
   a:'Both statements true: one processor, many programs, very fast time slices.',
   show:s=>s.multi()},
  {q:'A data bus transfers data between systems (e.g. FMS \u2194 ADC \u2194 IRS on a digital data bus). It does not distribute or carry electrical power, and it does not organise the sequence of operations (that is the control unit).',
   a:'Redundancy = duplicating or triplicating critical systems.',
   show:s=>s.read()}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="dc-f" viewBox="0 0 360 290" role="img" aria-label="Computer architecture"></svg></div>
  <div class="kv" id="dc-k"></div><p class="say" id="dc-say"></p><div class="ctls" id="dc-c"></div>`;
  const f=root.querySelector('#dc-f'),k=root.querySelector('#dc-k'),say=root.querySelector('#dc-say');
  let pw=true,stage=-1,hw=false,task=-1,tt=0,ext=false,msg='',ramOk=true,cells=[1,0,1,1,0,1,0,0];
  function draw(dt){tt+=dt;let s='';
   const hc=hw?'var(--good)':'var(--card)',tc=hw?'#fff':'var(--ink)';
   // CPU
   s+=`<rect x="12" y="14" width="120" height="96" rx="8" style="fill:${hc};stroke:var(--ink);stroke-width:2"/><text x="72" y="32" text-anchor="middle" style="font:700 13px Barlow;fill:${tc}">CPU</text>`;
   s+=`<rect x="22" y="40" width="100" height="28" rx="5" style="fill:var(--bg);stroke:var(--line)"/><text x="72" y="58" text-anchor="middle" style="font:600 10px Barlow;fill:var(--ink)">control unit</text>`;
   s+=`<rect x="22" y="74" width="100" height="28" rx="5" style="fill:var(--bg);stroke:var(--line)"/><text x="72" y="92" text-anchor="middle" style="font:600 10px Barlow;fill:var(--ink)">ALU (arithmetic, logic)</text>`;
   // memories
   s+=`<rect x="236" y="14" width="114" height="44" rx="7" style="fill:${hc};stroke:var(--ink);stroke-width:2"/><text x="244" y="30" style="font:700 11px Barlow;fill:${tc}">RAM (volatile)</text>`;
   cells.forEach((b,i)=>{s+=`<rect x="${244+i*13}" y="38" width="11" height="14" rx="2" style="fill:${!ramOk?'var(--line)':b?'var(--cold)':'var(--bg)'};stroke:var(--line)"/>`});
   s+=`<rect x="236" y="66" width="114" height="44" rx="7" style="fill:${hc};stroke:var(--ink);stroke-width:2"/><text x="244" y="82" style="font:700 11px Barlow;fill:${tc}">ROM / EPROM</text><text x="244" y="100" style="font:600 10px Barlow;fill:${tc}">read only, kept</text>`;
   // buses
   const B=[['address',128,'CPU \u2192 memory'],['data',146,'both ways'],['control',164,'read / write, clock']];
   B.forEach(([n,y,d],i)=>{const a=stage===i||stage===3;s+=`<line x1="72" y1="110" x2="72" y2="${y}" style="stroke:var(--line);stroke-width:2"/><line x1="293" y1="110" x2="293" y2="${y}" style="stroke:var(--line);stroke-width:2"/><line x1="72" y1="${y}" x2="293" y2="${y}" style="stroke:${a?'var(--hot)':'var(--mute)'};stroke-width:${a?4:2.5}"/><text x="100" y="${y-3}" style="font:700 10px Barlow;fill:${a?'var(--hot)':'var(--ink)'}">${n} bus</text><text x="290" y="${y-3}" text-anchor="end" class="lbl2">${d}</text>`;
    if(a){const p=(tt*.8)%1,x=i===1?293-(293-72)*p:72+(293-72)*p;s+=`<circle cx="${x}" cy="${y}" r="5" style="fill:var(--hot)"/>`}});
   s+=`<text x="182" y="186" text-anchor="middle" class="lbl2">internal buses</text>`;
   // external bus + peripherals
   s+=`<line x1="20" y1="214" x2="340" y2="214" style="stroke:${ext?'var(--ip)':'var(--mute)'};stroke-width:${ext?5:3}"/><text x="24" y="208" style="font:700 10px Barlow;fill:${ext?'var(--ip)':'var(--ink)'}">external bus (I/O)</text><line x1="40" y1="110" x2="40" y2="214" style="stroke:var(--mute);stroke-width:2;stroke-dasharray:3 3"/>`;
   [['Keyboard','input',40],['Printer','output',150],['Extra drive','storage',260]].forEach(([n,d,x])=>{s+=`<line x1="${x+35}" y1="214" x2="${x+35}" y2="232" style="stroke:var(--mute);stroke-width:2"/><rect x="${x}" y="232" width="70" height="42" rx="6" style="fill:${ext?'var(--ip)':hc};stroke:var(--ink)"/><text x="${x+35}" y="250" text-anchor="middle" style="font:700 10px Barlow;fill:${ext||hw?'#fff':'var(--ink)'}">${n}</text><text x="${x+35}" y="265" text-anchor="middle" style="font:600 9px Barlow;fill:${ext||hw?'#fff':'var(--mute)'}">${d}</text>`});
   // multitask
   if(task>=0){const cur=Math.floor(tt*4)%3;['NAV','PERF','DISPLAY'].forEach((n,i)=>{s+=`<rect x="${140+i*32}" y="40" width="30" height="40" rx="4" style="fill:${i===cur?'var(--hot)':'var(--bg)'};stroke:var(--line)"/><text x="${155+i*32}" y="${64}" text-anchor="middle" style="font:700 7.5px Barlow;fill:${i===cur?'#fff':'var(--ink)'}">${n}</text>`});s+=`<text x="187" y="34" text-anchor="middle" class="lbl2">time slices</text>`}
   if(!pw)s+=`<rect x="0" y="0" width="360" height="290" style="fill:#000;opacity:.25"/><text x="180" y="200" text-anchor="middle" style="font:700 16px Barlow;fill:var(--bad)">POWER OFF</text>`;
   f.innerHTML=s;
   k.innerHTML=`<div><small>Power</small><b class="${pw?'up':'dn'}">${pw?'on':'off'}</b></div><div><small>RAM</small><b>${ramOk?'data':'lost'}</b></div><div><small>ROM</small><b>kept</b></div>`;
   say.innerHTML=msg||'Tap a button to see a memory read, the peripherals or a power cut.'}
  const c=root.querySelector('#dc-c');
  const bt=document.createElement('div');bt.className='seg';bt.innerHTML='<button type="button" class="btn">Memory read</button><button type="button" class="btn">Power cut</button><button type="button" class="btn">Multitask</button>';c.appendChild(bt);
  const [bR,bP,bM]=bt.querySelectorAll('button');
  U.loop(draw);
  let tm=[];const L=(fn,ms)=>tm.push(U.later(fn,ms)),clr=()=>{tm.forEach(clearTimeout);tm=[];msg='';stage=-1;pw=true;ramOk=true;hw=false;task=-1;ext=false};
  const api={
   read(){clr();pw=true;ramOk=true;stage=0;msg='1. The CPU puts the ADDRESS of the memory cell on the address bus (one way: CPU \u2192 memory).';
    L(()=>{stage=2;msg='2. The CONTROL bus says READ (and gives the timing).'},2200);
    L(()=>{stage=1;msg='3. The memory puts the value on the DATA bus, back to the CPU (data bus works both ways).'},4400);
    L(()=>{stage=3;msg='Three internal buses: address, data, control. In the aeroplane, digital data buses link FMS, ADC and IRS the same way: data, not power.'},6800)},
   periph(){clr();ext=true;msg='Keyboard (input), printer (output), extra drive: all connected through the EXTERNAL bus, not the internal buses or the CPU directly.'},
   hw(){clr();hw=true;msg='Green = hardware: CPU, memory chips, wires, peripherals. The programs that run on them (incl. the operating system, databases, display pages) are software.'},
   power(){clr();pw=true;ramOk=true;L(()=>{pw=false;ramOk=false;msg='Power off: RAM loses its content (its capacitor cells discharge). ROM/EPROM keeps it.'},900);L(()=>{pw=true;msg='Power back: RAM is empty, the programs in ROM/EPROM are still there. EPROM: read-only in use, erasable with UV and re-programmable.'},4000)},
   multi(){clr();task=0;msg='One CPU, three programs: it switches between them so fast that they seem to run at the same time.'}
  };
  bR.addEventListener('click',()=>api.read());bP.addEventListener('click',()=>api.power());bM.addEventListener('click',()=>api.multi());
  return api;
 }
});
}
