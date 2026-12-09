/* 040-02-02 Visual illusions on approach. The pilot judges the glide path from the shape of the runway image
   and the terrain. Anything that makes the image look "steeper/taller" (narrow runway, upslope, rising terrain
   before the threshold, black hole at night, haze making it look farther) -> feels HIGH -> descends below the
   path -> lands SHORT / hits terrain. Wide runway, downslope, falling terrain -> feels LOW -> stays high, flares
   high -> lands LONG. Bias values are indicative only; the picture is a true perspective of a 3 deg approach. */
{
const U=ATPL.U;
ATPL.add({id:'hp-approach',subj:'040',sub:'040-02-02',n:4,
 title:'Approach illusions: runway width, slope, terrain, black hole, haze',
 short:'Narrow / upslope / rising ground / black hole = feels high, lands short; wide / downslope = feels low, lands long',
 weight:'~16%',
 expl:'On a visual approach you judge your height from the <b>shape of the runway</b>: you compare it with the picture you know from your home runway. A runway that is <b>narrower</b> or <b>slopes up</b>, or <b>rising ground</b> under the approach, makes the picture look as if you were <b>too high</b>, so you push down and end up <b>low and short</b>. A <b>wider</b> or <b>down-sloping</b> runway does the opposite: you feel <b>low</b>, stay high and land <b>long</b>. At night over water or desert (<b>black hole</b>) and in haze the same trap pulls you low. The cure is always the same: fly the instruments and PAPI/VASI/ILS.',
 traps:[
  {q:'Runway NARROWER than usual (e.g. 30 m instead of 45 m): feels HIGH -> lower, flatter-than-needed final -> undershoot (land short).',
   a:'Wider runway than usual: feels LOW -> high approach, early/high round-out, overshoot (land long).',
   show:s=>s.set({w:30})},
  {q:'UPSLOPING runway: feels HIGH -> pilot steepens the descent and ends up low -> lands short. Downsloping: feels LOW -> lands long.',
   a:'Same direction as a narrow runway.',
   show:s=>s.set({sl:2})},
  {q:'Terrain RISING toward a flat runway: feels HIGH -> increases the rate of descent -> too low, short. Terrain falling toward the runway: feels LOW -> long.',
   a:'The eye uses the ground under the aircraft as a reference.',
   show:s=>s.set({tr:1.5})},
  {q:'Black hole: night approach over water/desert/unlit ground with only the runway (and town lights beyond) visible: feels HIGH (and far) -> descends too low -> lands short, may hit the ground before the runway.',
   a:'Avoid long straight-in approaches over featureless terrain; use ILS/PAPI and the altimeter.',
   show:s=>s.set({bh:1})},
  {q:'Haze, fog, rain: objects look FARTHER away (atmospheric perspective) -> the pilot feels high/far, starts down too early and flies a low, dragged-in approach. In very clear air, objects look closer.',
   a:'Bank items word the outcome differently; the key fact: in haze things appear farther away than they are.',
   show:s=>s.set({hz:1})},
  {q:'Best protection against all of these: use approach aids (ILS, PAPI/VASI) and instruments, and brief the expected illusions before the approach.',
   a:'Not \u201ctrust your instincts\u201d, not \u201cflare early\u201d.',
   show:s=>s.set({w:30,sl:2,bh:1,papi:1})}
 ],
 build(root){
  root.innerHTML=`<div class="fig eng"><svg id="ap-f" viewBox="0 0 360 230" role="img" aria-label="Runway as seen from the cockpit and side profile"></svg></div>
  <div class="kv" id="ap-k"></div><p class="say" id="ap-say"></p><div class="ctls" id="ap-c"></div>`;
  const f=root.querySelector('#ap-f'),k=root.querySelector('#ap-k'),say=root.querySelector('#ap-say'),c=root.querySelector('#ap-c');
  let msg='';
  function bias(){const w=sW.get(),sl=sS.get(),tr=sT.get(),bh=sB.get()==='on',hz=sH.get()==='on';
   return Math.max(-2.5,Math.min(2.5,1.6*(45/w-1)+0.7*sl+0.8*tr+(bh?1.1:0)+(hz?0.7:0)))}
  function draw(){
   const w=sW.get(),sl=sS.get(),tr=sT.get(),bh=sB.get()==='on',hz=sH.get()==='on';
   const D=350,h=D*Math.tan(3*Math.PI/180),F=700,cx=180,hy=30;
   const P=(X,Y,Z)=>[cx+F*X/(Y+D),hy+F*(h-Z)/(Y+D)];
   const zr=y=>y*sl/100,zt=y=>y*Math.tan(tr*Math.PI/180);
   let s=`<rect x="0" y="0" width="360" height="140" rx="10" style="fill:${bh?'#0b1020':'#8fc3ea'}"/>`;
   // ground
   const gp=[];for(let y=-1400;y<=0;y+=100)gp.push(P(-3000,y,zt(y)));
   s+=`<rect x="0" y="${hy}" width="360" height="${140-hy}" style="fill:${bh?'#05070d':'#6f9460'}"/>`;
   if(!bh&&Math.abs(tr)>0.01){for(let y=-330;y<0;y+=40){const [x1,y1]=P(-1500,y,zt(y)),[x2,y2]=P(1500,y,zt(y));s+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:#5a7d4d;stroke-width:1.5"/>`}}
   if(bh)for(let i=0;i<18;i++){const [x,y]=P(-1400+i*170,4200,10);s+=`<circle cx="${x}" cy="${y-2}" r="1.3" style="fill:#ffd27a"/>`}
   // home outline (45 m flat)
   const R=(W,slope)=>{const a=P(-W/2,0,0),b=P(W/2,0,0),c2=P(W/2,2500,2500*slope/100),d=P(-W/2,2500,2500*slope/100);return`M${a[0]} ${a[1]}L${b[0]} ${b[1]}L${c2[0]} ${c2[1]}L${d[0]} ${d[1]}z`};
   s+=`<path d="${R(w,sl)}" style="fill:${bh?'none':'#3b3f45'};stroke:${bh?'#fff3b0':'#ddd'};stroke-width:${bh?2:1};${bh?'stroke-dasharray:1 5':''}"/>`;
   s+=`<path d="${R(45,0)}" style="fill:none;stroke:var(--hot);stroke-width:1.5;stroke-dasharray:5 4"/>`;
   if(hz)s+=`<rect x="0" y="0" width="360" height="140" rx="10" style="fill:#dfe5ea;opacity:.55"/>`;
   if(sP.get()==='on'){const b=bias();const lit=['#fff','#fff','#d22','#d22'];s+=`<g>${lit.map((col,i)=>`<circle cx="${92+i*12}" cy="${P(0,300,0)[1]+6}" r="4.5" style="fill:${col};stroke:#000"/>`).join('')}</g><text x="74" y="${P(0,300,0)[1]+22}" class="lbl2" style="fill:#fff">PAPI: on slope</text>`}
   s+=`<text x="8" y="16" style="font:600 11px Barlow;fill:${bh?'#ddd':'#123'}">dashed = your home runway picture (45 m, flat)</text>`;
   // profile
   const b=bias(),py=200,sx=x=>20+x*0.09,sy=z=>py+18-z*0.3;
   let tp='';for(let y=-3200;y<=0;y+=200)tp+=(tp?'L':'M')+sx(y+3200)+' '+sy(zt(y));
   for(let y=0;y<=300;y+=100)tp+='L'+sx(y+3200)+' '+sy(zr(y));
   s+=`<rect x="0" y="146" width="360" height="84" rx="10" style="fill:var(--bg)"/><path d="${tp}" style="fill:none;stroke:var(--ink);stroke-width:2"/>`;
   const gH=x=>(-x)*Math.tan(3*Math.PI/180);
   s+=`<path d="M${sx(0)} ${sy(gH(-3200))} L${sx(3200)} ${sy(0)}" style="stroke:var(--good);stroke-width:2;stroke-dasharray:6 4"/>`;
   const td=Math.max(-400,Math.min(400,-b*260));
   s+=`<path d="M${sx(0)} ${sy(gH(-3200))} Q${sx(1800)} ${sy(gH(-1400)-b*40)} ${sx(3200+td)} ${sy(td<0?zt(td):zr(td))}" style="fill:none;stroke:${Math.abs(b)<0.3?'var(--good)':'var(--bad)'};stroke-width:2.5"/>`;
   s+=`<text x="10" y="162" class="lbl2">profile: green = 3\u00b0 glide path, red = what the illusion makes you fly</text>`;
   f.innerHTML=s;
   const feel=b>0.3?'HIGH':b<-0.3?'LOW':'normal',res=b>0.3?'short':b<-0.3?'long':'on spot';
   k.innerHTML=`<div><small>You feel</small><b style="color:${feel==='normal'?'var(--good)':'var(--bad)'}">${feel}</b></div><div><small>Glide path</small><b>3.0<i>\u00b0 real</i></b></div><div><small>Touchdown</small><b style="color:${res==='on spot'?'var(--good)':'var(--bad)'}">${res}</b></div>`;
   say.innerHTML=msg||(feel==='HIGH'?'The picture looks like being <b>too high</b>: you push down, fly below the path and risk landing <b>short</b>.':feel==='LOW'?'The picture looks like being <b>too low</b>: you stay high, flare high and land <b>long</b>.':'Picture matches your home runway.')}
  const re=()=>{msg='';draw()};
  const sW=U.slider(c,{label:'Runway width (home runway 45 m)',min:25,max:70,val:45,fmt:v=>v+' m',on:re});
  const sS=U.slider(c,{label:'Runway slope',min:-2,max:2,step:0.5,val:0,fmt:v=>(v>0?'up ':v<0?'down ':'')+Math.abs(v)+' %',on:re});
  const sT=U.slider(c,{label:'Terrain before the threshold',min:-1.5,max:1.5,step:0.5,val:0,fmt:v=>v>0?'rising '+v+'\u00b0':v<0?'falling '+(-v)+'\u00b0':'flat',on:re});
  const sB=U.seg(c,{label:'Night over water / desert (black hole)',opts:[['off','No'],['on','Yes']],val:'off',on:re});
  const sH=U.seg(c,{label:'Haze',opts:[['off','Clear'],['on','Haze / fog']],val:'off',on:re});
  const sP=U.seg(c,{label:'PAPI',opts:[['off','Off'],['on','On']],val:'off',on:re});
  draw();
  return{set(o){sW.set(o.w||45,false);sS.set(o.sl||0,false);sT.set(o.tr||0,false);sB.set(o.bh?'on':'off',false);sH.set(o.hz?'on':'off',false);sP.set(o.papi?'on':'off',false);
   msg=o.papi?'Several illusions add up; the PAPI (2 white, 2 red) still tells the truth: on slope. Fly the aids.':'';draw()}};
 }
});
}
