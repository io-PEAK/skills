import {Raster, layer, palette, composite, ordered, hash, rng, phase, mod, TAU, clamp, TRANSPARENT} from '../assets/engine.mjs';
export const W=320,H=200,PERIOD=10;
export const colors=palette(['#101925','#161f2d','#1f303e','#2b4252','#3b5867','#4f707a','#75908e','#a6a89a','#c4b59b','#d8b18b','#d89a6c','#c47758','#99524e','#6d4a53','#47434e','#292b39','#1c2430','#303641','#474c50','#66685f','#8b8471','#b0a183','#dfcc9d','#f8dc9b','#fff0be','#1c3645','#2c5361','#446f76','#70968f','#b1c0a3']);
const [INK,SHADOW,DEEP,BLUE,SLATE,TEAL,HAZE,MIST,CREAM,PEACH,ORANGE,ROSE,RUST,PLUM,DUSK,VIOLET,CLIFF,ROCK,FACE,GRAY,STONE,SAND,GLINT,LAMP,WHITE,SEA,WATER,RIPPLE,FOAM,SURF]=Array.from({length:30},(_,i)=>i);
const mix=(a,b,t)=>a+(b-a)*t;const smooth=t=>t*t*(3-2*t);
function noise(x,y,seed=1){let X=Math.floor(x),Y=Math.floor(y),u=smooth(x-X),v=smooth(y-Y);return mix(mix(hash(X,Y,seed),hash(X+1,Y,seed),u),mix(hash(X,Y+1,seed),hash(X+1,Y+1,seed),u),v);}
function fbm(x,y,seed=1){return .56*noise(x,y,seed)+.27*noise(x*2.03,y*2.03,seed+1)+.12*noise(x*4.11,y*4.11,seed+2)+.05*noise(x*8.17,y*8.17,seed+3);}
const choose=(ramp,val,x,y)=>{let q=clamp(val,0,.99999)*(ramp.length-1),i=Math.floor(q),f=q-i;
 // Solid, coherent pixel clusters first. Restrict ordered dither to narrow transition bands.
 let step=f<.39?0:f>.61?1:(ordered(x,y,(f-.39)/.22)?1:0);
 return ramp[Math.min(ramp.length-1,i+step)];};
const sky=layer(W,H,s=>{
 for(let y=0;y<119;y++)for(let x=0;x<W;x++){
  let k=y/119, glow=Math.exp(-(((x-57)/113)**2));
  // A composited twilight field: cooler zenith, warm horizon; no RGB interpolation.
  let ramp=[BLUE,SLATE,TEAL,HAZE,MIST,CREAM,PEACH,ORANGE];
  let v=.14+k*.57+(glow*.24)*k;
  s.dot(x,y,choose(ramp,v,x,y));
 }
 // Painterly coherent clouds: warped multi-scale fields with directional clusters,
 // lit on undersides facing the sun. Stepped values, not random pixel grit.
 for(let y=0;y<111;y++)for(let x=0;x<W;x++){
  let warp=fbm(x/73,y/35,42)-.5;
  let a=fbm(x/65+warp*1.7,y/16+Math.sin(x/73)*.8,88);
  let b=fbm(x/43,y/9,95);
  let n=.73*a+.27*b;
  let threshold=.535+.055*Math.sin(y/13)+.027*Math.cos(x/52);
  if(n<threshold)continue;
  let edge=fbm(x/65+warp*1.7,(y+2)/16+Math.sin(x/73)*.8,88);
  let underside=edge<n-.018;
  let vals=[DEEP,BLUE,DUSK,SLATE,TEAL,HAZE,MIST,PEACH,ORANGE];
  let nrm=(n-threshold)*4.4;
  let warm=Math.exp(-(((x-52)/130)**2))*clamp((y-45)/66,0,1);
  let v=clamp(.30+warm*.43-nrm*.40+(underside?.15:0)+y*.0012,0,.99);
  s.dot(x,y,choose(vals,v,x,y));
 }
 // Few directional highlights on lit cloud rims, clustered.
 for(let y=58;y<102;y++)for(let x=7;x<165;x++){
  let c=s.at(x,y);if((c===HAZE||c===PEACH)&&fbm(x/35,y/7,155)>.63&&ordered(x,y,.45))s.dot(x,y,CREAM);
 }
 // Tiny sun disk, low and softened by its real intervening cloud bank.
 s.ellipse(54,91,8,8,ORANGE);s.ellipse(54,91,6,6,LAMP);s.ellipse(53,90,4,4,WHITE);
 for(let y=83;y<99;y++){let n=noise(2,y*.31,8);if(n>.66)s.line(44,y,65,y,PEACH);}
});
const hills=layer(W,H,s=>{
 // Distant rugged coast: non-periodic ridge profile and open channel.
 for(let x=0;x<W;x++){
  let a=Math.pow(Math.max(0,(x-106)/214),.68),y=Math.round(109-31*a-15*fbm(x/37,1,517)-4*noise(x/9,4,119));
  s.rect(x,y,1,119-y,TEAL);for(let j=y;j<119;j++)if(fbm(x/15,j/11,414)>.62)s.dot(x,j,SLATE);
 }
 for(let x=0;x<W;x++){
  let a=Math.pow(Math.max(0,(x-154)/166),.75),y=Math.round(115-37*a-11*fbm(x/25,3,71)-3*noise(x/6,6,8));
  if(x>130){s.rect(x,y,1,119-y,BLUE);for(let j=y;j<119;j++)if(fbm(x/12,j/8,454)>.60)s.dot(x,j,SLATE);}
 }
 // Scattered silhouettes of distant cliff needles and pines, not identical triangles.
 for(let x=185;x<W;x++){let y=119;while(y>60&&s.at(x,y-1)!==TRANSPARENT)y--;let h=hash(x,1,7)>.58?1+Math.floor(hash(x,3,921)*4):0;if(h)s.rect(x,y-h,1,h,BLUE);}
});
const landMask=layer(W,H,s=>s.polygon([[196,111],[201,102],[211,97],[216,91],[226,89],[232,81],[240,77],[245,65],[251,63],[259,64],[264,58],[276,64],[284,61],[293,72],[302,72],[312,78],[320,76],[320,200],[297,200],[291,189],[282,189],[276,181],[258,183],[250,173],[242,177],[229,169],[231,157],[215,155],[212,142],[199,142],[201,131],[190,131],[187,122]],0));
const rockFace=layer(W,H,s=>{
 for(let y=58;y<H;y++)for(let x=185;x<W;x++)if(landMask.at(x,y)!==TRANSPARENT){
  let warp=fbm(x/31,y/24,37)-.5;
  let n=fbm((x+y*.38)/13+warp*2,(y-x*.28)/7,12);
  let l=fbm(x/27,y/20,91);
  let cliffR=[INK,CLIFF,ROCK,FACE,GRAY,STONE];
  let shade=.18+.39*n+.24*l+.16*(1-(x-185)/135);
  s.dot(x,y,choose(cliffR,shade,x,y));
 }
 // Geologic ledges, with brighter narrow edges and broken shape massing.
 const faces=[
  [[[201,103],[226,92],[244,95],[229,107],[206,112]],FACE,GRAY],
  [[[218,113],[249,99],[267,102],[256,115],[233,123],[213,125]],ROCK,FACE],
  [[[244,84],[260,76],[284,79],[270,87],[256,92]],FACE,GRAY],
  [[[262,104],[284,94],[302,98],[291,110],[268,124],[255,125]],ROCK,FACE],
  [[[203,132],[226,126],[239,128],[231,143],[217,148]],FACE,GRAY],
  [[[239,142],[268,131],[288,134],[279,145],[258,153],[236,155]],ROCK,FACE],
  [[[277,158],[312,141],[320,146],[320,161],[298,174],[279,179]],ROCK,FACE],
  [[[246,165],[269,157],[283,161],[277,177],[257,180]],FACE,GRAY],
  [[[275,89],[308,78],[320,85],[320,104],[300,105]],ROCK,FACE]
 ];
 for(let [pts,base,hi] of faces){
  let m=layer(W,H,q=>q.polygon(pts,0));for(let y=58;y<H;y++)for(let x=185;x<W;x++)if(m.at(x,y)!==TRANSPARENT&&landMask.at(x,y)!==TRANSPARENT){
   let n=fbm((x+y*.5)/8,y/3.5,seedFor(pts));if(n>.42)s.dot(x,y,n>.67?hi:base);
  }
  for(let i=1;i<Math.min(3,pts.length);i++){let [x0,y0]=pts[i-1],[x1,y1]=pts[i];for(let k=0;k<=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));k++){let v=k/Math.max(1,Math.max(Math.abs(x1-x0),Math.abs(y1-y0)));let x=Math.round(mix(x0,x1,v)),y=Math.round(mix(y0,y1,v));if(landMask.at(x,y)!==TRANSPARENT&&hash(x>>1,y,5)>.22)s.dot(x,y,STONE);}}
 }
 function seedFor(p){return p[0][0]+p[0][1];}
 // Narrow crevice outlines and weathered striations bring distinct rock masses into relief.
 const grooves=[[[202,108],[216,107],[223,101]],[[225,120],[236,118],[245,113]],[[244,95],[257,90],[266,87]],[[231,140],[241,137],[250,132]],[[275,130],[287,122],[298,118]],[[263,157],[275,152],[289,143]],[[282,174],[292,169],[306,160]]];
 for(let g of grooves){let m=layer(W,H,a=>a.path(g,CLIFF,1));s.stamp(m,0,0,landMask);let k=layer(W,H,a=>a.path(g.map(([x,y])=>[x-1,y-1]),GRAY,1));s.stamp(k,0,0,landMask);}
 // Moss on select exposed terraces, never a uniform decorative outline.
 for(let y=62;y<160;y++)for(let x=187;x<W;x++)if(landMask.at(x,y)!==TRANSPARENT&&fbm(x/16,y/4,801)>.70&&hash(x>>1,y>>1,7)>.22)s.dot(x,y,(hash(x,y,8)>.78?HAZE:TEAL));
});
const tower=layer(W,H,s=>{
 // Off-centre weather beacon: tapered cylindrical stone, asymmetric shading and real gallery.
 s.polygon([[251,97],[275,97],[278,102],[248,102]],CLIFF);s.line(250,97,275,97,STONE);
 const shape=layer(W,H,q=>q.polygon([[254,47],[271,47],[275,97],[250,97]],0));
 for(let y=47;y<98;y++)for(let x=248;x<277;x++)if(shape.at(x,y)!==TRANSPARENT){
  let c=x<253?STONE:x<257?CREAM:x<262?SAND:x<268?STONE:x<271?GRAY:FACE;
  if(y%4===1&&hash(x>>2,y,9)>.38)c=x<262?STONE:FACE;
  if(fbm(x/3,y/4,72)>.74)c=x<262?GLINT:GRAY;s.dot(x,y,c);
 }
 // Stone stripe and small recessed observation windows.
 for(let y=67;y<=75;y++)for(let x=249;x<277;x++)if(shape.at(x,y)!==TRANSPARENT)s.dot(x,y,x<257?RUST:x<265?PLUM:ROCK);
 s.rect(257,79,4,7,CLIFF);s.rect(258,80,2,5,DEEP);s.line(257,86,260,86,STONE);
 s.rect(260,91,5,7,CLIFF);s.rect(261,92,3,4,ROCK);s.dot(263,95,GLINT);
 s.polygon([[246,45],[279,45],[275,49],[250,49]],ROCK);s.line(246,45,279,45,GLINT);s.line(249,48,275,48,INK);
 for(let x=247;x<=278;x+=4)s.line(x,38,x,45,CLIFF);s.line(246,38,279,38,ROCK);s.line(246,40,279,40,STONE);
 // Lantern room, glazing and roof. Shape readable at 100% logical scale.
 s.rect(251,31,23,13,INK);s.rect(252,32,21,11,ORANGE);s.rect(254,33,17,8,LAMP);s.rect(258,34,8,6,WHITE);s.rect(252,32,1,11,ROCK);for(let x of [257,267,272])s.line(x,32,x,43,ROCK);
 s.line(252,43,273,43,GLINT);s.polygon([[247,31],[253,25],[262,19],[273,25],[278,31]],ROCK);s.polygon([[250,30],[261,21],[262,28],[272,30]],GRAY);s.line(247,31,278,31,CLIFF,2);s.rect(261,16,2,4,STONE);s.dot(262,15,GLINT);
 // Walkway with thin rail attached to terrain.
 s.path([[241,99],[241,93],[249,93]],CLIFF);
 // The shelter's old stone approach and individual worn treads, perspective downhill.
 s.polygon([[250,100],[273,100],[267,104],[244,110],[231,115],[228,114],[243,106]],STONE);
 for(let j=0;j<6;j++){let x=249-j*3,y=101+j*2;s.line(x,y,x+11-j,y,GRAY);s.dot(x,y,GLINT);}
s.line(240,96,248,96,ROCK);s.path([[277,95],[284,92],[288,92]],CLIFF);s.line(281,93,281,101,CLIFF);
});
const waterbase=layer(W,H,s=>{
 for(let y=111;y<H;y++)for(let x=0;x<W;x++){
  let d=(y-111)/89,glow=Math.exp(-(((x-55)/(7+d*42))**2));
  let n=fbm(x/(12+d*22),y/(.8+d*1.3),194);
  let ramp=[INK,SEA,WATER,RIPPLE,FOAM,CREAM,PEACH];
  let v=.12+.33*n+glow*.12-.045*d;
  s.dot(x,y,choose(ramp,v,x,y));
 }
 // Fine banding: nearest highlights grow larger, varied horizontal clusters.
 for(let y=112;y<H;y++){let rand=rng(191+y*21),x=0;while(x<W){let d=(y-111)/89,l=2+Math.floor(rand()*(2+d*13)),gap=2+Math.floor(rand()*22);
 let glow=Math.exp(-(((x-55)/(10+d*32))**2)),q=rand();
 if(q>.26){let c=glow>.7&&q>.8?FOAM:q>.8?RIPPLE:q>.55?WATER:SEA;for(let k=0;k<l;k++)if(landMask.at(x+k,y)===TRANSPARENT)s.dot(x+k,y,c);}x+=l+gap;
 }}
});
const foreground=layer(W,H,s=>{
 // Foreground rocks framing the open sea at lower left. Pixel-clustered surface.
 let m=layer(W,H,q=>q.polygon([[0,177],[12,174],[21,180],[28,179],[34,185],[49,184],[60,191],[79,192],[92,200],[0,200]],0));
 for(let y=171;y<H;y++)for(let x=0;x<95;x++)if(m.at(x,y)!==TRANSPARENT){
  let n=fbm(x/9,y/5,707);s.dot(x,y,choose([INK,CLIFF,ROCK,FACE],n*.92,x,y));
 }
 for(let y=175;y<H;y++)for(let x=0;x<90;x++)if(s.at(x,y)!==TRANSPARENT&&m.at(x,y-1)===TRANSPARENT&&hash(x>>1,y,10)>.35)s.dot(x,y,GRAY);
 let r=rng(51);for(let i=0;i<15;i++){let x=Math.floor(r()*32),y=182+Math.floor(r()*17),h=7+Math.floor(r()*15),a=x+Math.floor(r()*11)-6;s.path([[x,y],[x+(a-x)*.4,y-h*.4],[a,y-h]],INK);s.dot(a,y-h-1,ROCK);}
});
export const staticLayers={sky,hills,waterbase,rockFace,tower,foreground,landMask};
const landDist=new Uint8Array(W*H);for(let y=110;y<H;y++)for(let x=0;x<W;x++){if(landMask.at(x,y)!==TRANSPARENT)continue;let dist=12;for(let dy=-10;dy<=10;dy++)for(let dx=-10;dx<=10;dx++){if(Math.abs(dx)+Math.abs(dy)>=dist)continue;if(landMask.at(x+dx,y+dy)!==TRANSPARENT)dist=Math.abs(dx)+Math.abs(dy);}landDist[y*W+x]=dist;}
export function render(time,{intensity=1,rain=false}={}){
 let p=phase(time,PERIOD)*TAU,base=composite(W,H,[sky,hills,waterbase]);
 for(let y=112;y<H;y++){let d=(y-111)/89;for(let x=0;x<W;x++){
  if(landMask.at(x,y)!==TRANSPARENT)continue;let seed=fbm(x/(18+d*17),y/(1.2+d*1.4),45);let crest=Math.sin(y*(.71-d*.21)+Math.sin(x/(22+d*25))*1.7-p*3)*Math.min(1.15,intensity);let dist=landDist[y*W+x];let glow=Math.exp(-(((x-55)/(12+d*36))**2));
  if(crest>.93&&seed>.49&&noise(x/(6+d*10),y*1.1,62)>.45){
   let c=glow>.65&&seed>.59?CREAM:glow>.35?FOAM:RIPPLE;base.dot(x,y,c);
   if(crest>.985&&seed>.61&&glow>.83)base.dot(x,y,GLINT);
  }
  // Foam clusters form at rock edges, break and retreat as crests approach.
  if(dist>0&&dist<10){let q=Math.sin(p*2-y*.39+x*.24+dist*.8)*Math.min(1.15,intensity);let n=fbm(x/7,y/3,109);
   if(q>.10+dist*.065&&n>.36){let c=dist<3&&q>.7?SURF:dist<5?FOAM:RIPPLE;if(n>.68&&dist<4)c=CREAM;base.dot(x,y,c);}
  }
 }}
 // Further open sea whitecaps are elongated, integral pixel strokes.
 const r=rng(931);for(let i=0;i<81;i++){let y=115+Math.floor(r()*82),x=Math.floor(r()*W),off=r(),l=1+Math.floor(r()*(1+(y-115)*.08));let a=mod(phase(time,PERIOD)*2+off,1);if(a>.7||landMask.at(x,y)!==TRANSPARENT)continue;let c=a<.16?FOAM:a<.38?RIPPLE:WATER;
  for(let k=0;k<l;k++){let xx=x+k+Math.floor(a*3);if(landMask.at(xx,y)===TRANSPARENT)base.dot(xx,y,c);}
 }
 base.stamp(rockFace);base.stamp(tower);
 // Two far seabird silhouettes flicker through the sky in a controlled arc;
 // their integer silhouettes remain stable, with occasional flap poses.
 for(let i=0;i<3;i++){let f=phase(time+i*.54,PERIOD),bx=Math.round(81+47*Math.cos(f*TAU+i*.62)),by=Math.round(44+Math.sin(f*TAU+i)*3+i*5);let flap=Math.sin(f*TAU*14)>.28;let c=DEEP;base.path([[bx-2,by+(flap?1:-1)],[bx,by],[bx+2,by+(flap?1:-1)]],c);}

 // Light changes stay within physical lantern panes. No whole-frame opacity pulse.
 let strength=Math.sin(p*2)+Math.sin(p*4+1)*.24;
 if(strength>.05){base.rect(259,35,7,3,WHITE);base.dot(253,36,LAMP);base.dot(271,36,GLINT);}else if(strength<-.55){base.rect(259,35,7,3,LAMP);base.dot(262,35,WHITE);}
 base.stamp(foreground);
 if(rain){const gen=rng(121);for(let i=0;i<70;i++){let x=mod(Math.floor(gen()*W+phase(time,PERIOD)*W),W),y=mod(Math.floor(gen()*H+phase(time,PERIOD)*H*3),H);base.line(x,y,x+1,y+2,i%6===0?HAZE:SLATE);}}
 return base;
}
