import {Raster,layer,palette,composite,ordered,hash,rng,phase,TAU,mod,clamp,TRANSPARENT} from '../assets/engine.mjs';
export const W=320,H=200,PERIOD=8;
export const colors=palette(['#0b1020','#111a2a','#192a40','#263b54','#365773','#547790','#7e9baa','#aebdc2','#ddd5b5','#211a20','#38282a','#584034','#795438','#9f713f','#ce9851','#e8b86a','#f6d58d','#fff2bd','#3d3546','#604957','#9c6263','#d29683','#10131d','#384045','#6b6152','#ab9272']);
const [NIGHT,INK,NAVY,BLUE,SLATE,STEEL,MIST,SNOW,PALE,BLACK,WOOD,DARK,BRONZE,COPPER,GOLD,AMBER,LIGHT,WHITE,VIOLET,MAUVE,ROSE,PINK,VOID,IRON,ASH,SAND]=Array.from({length:26},(_,i)=>i);
function mix(a,b,t){return a+(b-a)*t}function ease(t){return t*t*(3-2*t)}
function noise(x,y,seed=1){let X=Math.floor(x),Y=Math.floor(y),u=ease(x-X),v=ease(y-Y);return mix(mix(hash(X,Y,seed),hash(X+1,Y,seed),u),mix(hash(X,Y+1,seed),hash(X+1,Y+1,seed),u),v);}
function tone(ramp,v,x,y){let q=clamp(v,0,.99999)*(ramp.length-1),i=Math.floor(q),f=q-i;return ramp[Math.min(ramp.length-1,i+(f>.63||(f>.37&&ordered(x,y,(f-.37)/.26))?1:0))];}
const outside=layer(W,H,s=>{
 for(let y=0;y<142;y++)for(let x=0;x<W;x++){
  let v=.06+.51*y/142+.10*Math.sin(x/110);s.dot(x,y,tone([NIGHT,INK,NAVY,BLUE,SLATE,STEEL],v,x,y));
 }
 // Long mountain/roof silhouettes against violet dawn. Irregular profile, muted depth.
 for(let x=0;x<W;x++){let y=68+Math.floor(noise(x/44,1,8)*30+noise(x/12,1,6)*7);s.rect(x,y,1,142-y,NAVY);}
 for(let x=0;x<W;x++){let y=97+Math.floor(noise(x/23,1,92)*16+noise(x/7,1,35)*7);s.rect(x,y,1,142-y,INK);}
 // Town beyond the glass: irregular overlapping roof shapes, a few warm windows,
 // visible only in the left pane. The window trim occludes the skyline later.
 let r=rng(661);let x=-4;while(x<320){const w=10+Math.floor(r()*15),y=104+Math.floor(r()*15),c=r()>.5?INK:NAVY;
 s.rect(x,y,w,142-y,c);s.polygon([[x-2,y],[x+(w>>1),y-6-Math.floor(r()*5)],[x+w+2,y]],NIGHT);
 s.path([[x-2,y],[x+(w>>1),y-6],[x+w+1,y]],SLATE);
 for(let a=x+3;a<x+w-2;a+=6)for(let b=y+4;b<139;b+=6){if(r()>.56){s.rect(a,b,2,3,r()>.82?AMBER:SLATE);if(r()>.8)s.dot(a,b+1,GOLD);}}
 x+=w+1;}
 // Bare branches behind glass, natural bending lengths and forks.
 function branch(x,y,len,angle,depth){let xx=x+Math.cos(angle)*len,yy=y+Math.sin(angle)*len;s.line(x,y,xx,yy,INK,depth>=3?2:1);if(depth>0){branch(xx,yy,len*.7,angle-.36,depth-1);branch(xx,yy,len*.64,angle+.58,depth-1);}}
 branch(26,142,43,-1.65,4);branch(50,146,29,-1.40,3);
});
const outsideMask=layer(W,H,s=>{s.rect(8,5,111,135,0);s.rect(126,5,104,135,0);s.rect(237,5,76,135,0);});
const room=layer(W,H,s=>{
 // A dark interior: structural mullions, shelf and warm glazed reflections.
 s.rect(0,0,W,5,VOID);s.rect(0,0,8,145,VOID);s.rect(313,0,7,145,VOID);s.rect(119,0,7,145,VOID);s.rect(230,0,7,145,VOID);
 for(let x of [8,118,126,229,237,312])s.line(x,5,x,140,BLUE);
 s.rect(0,140,W,4,VOID);s.line(0,140,319,140,STEEL);
 s.rect(0,144,W,56,WOOD);
 for(let y=144;y<H;y++)for(let x=0;x<W;x++){
  let v=.07+.71*Math.exp(-(((x-205)/86)**2)-(((y-151)/31)**2));
  // light falls across the wood grain in elongated controlled horizontal clusters
  v+=.08*noise(x/55,y/1.5,8);s.dot(x,y,tone([BLACK,WOOD,DARK,BRONZE,COPPER,GOLD],clamp(v,0,.92),x,y));
 }
 for(let y of [146,155,168,187]){s.line(0,y,319,y,BLACK);for(let x=0;x<W;x++){if(Math.abs(x-205)<60&&hash(x>>2,y,47)>.50)s.dot(x,y+1,DARK);}}
 for(let i=0;i<125;i++){let x=Math.floor(hash(i,11,99)*W),y=147+Math.floor(hash(i,12,99)*50),l=2+Math.floor(hash(i,13,99)*10);let c=roomTone(x,y);if(hash(x>>2,y,1)>.6)s.line(x,y,x+l,y,c);}
 function roomTone(x,y){return Math.abs(x-205)<40&&y<175?BRONZE:BLACK;}
 // Dark bevel on the sill.
 s.rect(0,144,W,2,BRONZE);s.line(0,145,319,145,DARK);
 // A folded paper and small ticket tucked at left for visual balance.
 s.polygon([[23,157],[67,151],[83,169],[38,177]],BLACK);s.polygon([[21,154],[65,149],[79,167],[34,174]],ASH);s.polygon([[23,153],[65,149],[77,164],[35,169]],SAND);s.path([[23,153],[35,169],[77,164]],BRONZE);s.path([[30,156],[66,152]],ASH);s.path([[32,159],[61,155]],ASH);s.path([[35,163],[55,160]],ASH);
});
const glassMask=layer(W,H,s=>s.polygon([[183,67],[224,67],[232,120],[225,133],[183,133],[176,120]],0));
const ORANGE=COPPER;
const lantern=layer(W,H,s=>{
 // Antique storm lantern in three-quarter view. Large contour, stepped curved
 // glass, turned metal foot and gallery rails.
 // grounded contact shadow, cool far rim and warm near rim
 s.ellipse(205,153,41,7,BLACK);s.ellipse(217,150,32,5,DARK);
 s.ellipse(205,149,34,6,VOID);s.ellipse(205,147,34,7,BRONZE);s.ellipse(205,144,30,5,COPPER);
 s.rect(175,139,60,5,BRONZE);s.ellipse(205,140,31,6,GOLD);s.ellipse(205,138,29,5,DARK);
 s.ellipse(205,138,26,4,BLACK);s.path([[176,142],[183,145],[198,147],[222,145],[234,142]],GOLD);
 s.path([[179,148],[192,151],[218,151],[230,148]],COPPER);s.path([[177,144],[182,146],[191,148],[202,149]],AMBER);s.path([[212,144],[224,143],[233,141]],SAND);s.dot(185,142,LIGHT);s.dot(192,143,GOLD);for(let x=180;x<230;x+=4)s.dot(x,145,COPPER);
 // warm dimensional glass behind its brass frame; color contours nonuniform
 for(let y=66;y<=134;y++)for(let x=175;x<=233;x++)if(glassMask.at(x,y)!==TRANSPARENT){
  let d=Math.sqrt(((x-205)/27)**2+((y-113)/38)**2);
  let v=clamp(1-d*.72+.12*noise(x/6,y/9,14),0,1);
  s.dot(x,y,tone([BLACK,DARK,BRONZE,COPPER,GOLD,AMBER,LIGHT],v,x,y));
 }
 // rear rim and side reflections over warm glass.
 s.path([[183,68],[179,78],[177,96],[176,114],[178,125],[183,133]],DARK,2);
 s.path([[225,68],[230,86],[232,103],[232,120],[226,133]],BLACK,2);
 s.path([[185,70],[183,82],[182,98],[182,116],[187,128]],AMBER);
 s.path([[188,76],[186,92],[185,113],[188,121]],LIGHT);
 s.path([[222,73],[226,89],[226,110],[223,126]],GOLD);
 s.path([[219,76],[222,90],[223,106],[221,112]],SAND);
 // Interrupted reflections on curved glass follow the same ribs, with quiet
 // colored refraction along the thick edge rather than diffuse glow.
 s.path([[189,77],[187,83],[187,89]],WHITE);s.path([[187,99],[188,111],[191,119]],GOLD);
 s.path([[220,80],[222,86],[223,94]],LIGHT);s.path([[224,112],[222,119],[218,126]],COPPER);
 s.path([[190,126],[198,129],[214,128],[219,125]],SAND);
 s.dot(185,92,LIGHT);s.dot(222,98,WHITE);s.dot(221,100,LIGHT);
 // Wick and layered flame with internal highlight; animated core replaces only this region.
 s.ellipse(205,126,12,4,BRONZE);s.rect(202,119,6,6,BLACK);s.ellipse(205,120,6,2,COPPER);
 s.polygon([[205,92],[200,105],[199,115],[203,119],[208,119],[212,113],[211,105]],ORANGE); // placeholder replaced with indexed role below
 // side frame struts with warm lines, asymmetric reflected brightness
 s.line(181,70,176,135,BLACK,3);s.line(182,70,177,133,GOLD);s.line(227,70,234,135,BLACK,3);s.line(226,71,231,133,COPPER);
 s.path([[188,68],[188,132],[192,136]],DARK,2);s.path([[221,69],[220,132],[218,136]],BRONZE,2);
 // upper fuel cap, stepped chimney and perforated warm rim.
 s.ellipse(205,66,30,6,BRONZE);s.ellipse(205,63,30,5,GOLD);s.ellipse(205,60,25,5,DARK);
 s.rect(182,54,46,8,BRONZE);s.ellipse(205,54,23,6,COPPER);s.ellipse(205,52,21,5,DARK);
 for(let x=186;x<226;x+=5){s.rect(x,55,2,3,BLACK);s.dot(x,54,GOLD);}
 s.ellipse(205,49,13,4,GOLD);s.rect(193,40,25,9,BRONZE);s.ellipse(205,40,13,4,COPPER);s.ellipse(205,38,10,3,DARK);s.line(195,39,214,39,GOLD);
 s.ellipse(205,35,5,3,BRONZE);s.dot(205,33,GOLD);
 // Handle arch, two contours, supported joints and highlights.
 let points=[];for(let i=0;i<=24;i++){let a=Math.PI-i*Math.PI/24;points.push([205+31*Math.cos(a),54-34*Math.sin(a)]);}s.path(points,BLACK,4);s.path(points.map(([x,y])=>[x,y-1]),COPPER);s.path([[177,42],[179,32],[183,26],[190,22],[201,19],[210,20],[218,24]],GOLD);
 s.ellipse(174,55,4,4,BLACK);s.ellipse(174,55,2,2,GOLD);s.ellipse(236,55,4,4,BLACK);s.ellipse(236,55,2,2,COPPER);
});
// Reusable localized flame and panes. ORANGE is intentionally the palette's copper role.
export const staticLayers={outside,room,lantern,outsideMask,glassMask};
export function render(time,{intensity=1,rain=false}={}){
 let p=phase(time,PERIOD)*TAU,base=outside.clone();
 // Slow wind-driven airborne snow outside. Stable positions and edge wrapping.
 let r=rng(1548);for(let i=0;i<120;i++){let xi=r()*W,yi=r()*142,k=1+Math.floor(r()*2),a=phase(time,PERIOD);let y=Math.floor(mod(yi+a*142*k,140)),x=Math.floor(mod(xi+y*.23+Math.sin(p+i)*2,W));
 if(outsideMask.at(x,y)!==TRANSPARENT){let c=i%8===0?SNOW:i%3===0?MIST:STEEL;base.dot(x,y,c);if(i%17===0&&outsideMask.at(x+1,y)!==TRANSPARENT)base.dot(x+1,y,c);}}
 // Actual faint reflection of the lantern silhouette in the glass, anchored
 // to the pane and reflected values, not an arbitrary oval noise mask.
 for(let y=31;y<140;y++)for(let x=242;x<309;x++){
   if(outsideMask.at(x,y)===TRANSPARENT)continue;
   let sx=Math.round(205-(x-272)/.72),sy=Math.round(93+(y-90)/.86),v=lantern.at(sx,sy);
   if(v===TRANSPARENT||sy>141||sy<18)continue;
   if(v===GOLD||v===AMBER||v===LIGHT||v===WHITE||v===COPPER){
      if(ordered(x,y,.19+(v>=LIGHT&&v<=WHITE?.18:0)))base.dot(x,y,v===WHITE?MAUVE:VIOLET);
   }else if((v===BRONZE||v===DARK)&&ordered(x,y,.13))base.dot(x,y,NAVY);
 }
 base.stamp(room);base.stamp(lantern);
 // Flame motion: shape drawn from anatomy and a short temporal cycle, not random frames.
 const sway=Math.round(Math.sin(p*3)*Math.min(1.5,intensity));const h=20+Math.round(Math.sin(p*5)*2*intensity);
 base.polygon([[205+sway,114-h],[201+sway,103],[198,111],[200,116],[204,118],[209,117],[212,112],[209+sway,103]],AMBER);
 base.polygon([[205+sway,101],[202,108],[202,114],[205,116],[208,113],[207,106]],LIGHT);
 base.polygon([[204,106],[203,112],[205,115],[207,111]],WHITE);base.dot(205,109,WHITE);base.dot(205,119,VOID);
 // tiny changes of physical reflection and rim only
 if(Math.sin(p*3)>.05){base.line(188,86,188,92,LIGHT);base.dot(229,110,GOLD);base.line(193,145,205,146,GOLD);}
 return base;
}
