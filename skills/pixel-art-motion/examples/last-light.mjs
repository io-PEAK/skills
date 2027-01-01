import {Raster,layer,palette,composite,ordered,hash,rng,reflection,phase,mod,TAU,TRANSPARENT,rainContact} from '../assets/engine.mjs';
export const W=320,H=200,PERIOD=8;
// Roles are intentional, never interpolated: cold sky and water ramps, muted
// stone and amber lighting with shared highlights. All pixels use this palette.
export const colors=palette(['#0b1422','#111e31','#192a3d','#23344f','#31475e','#415c71','#60798a','#82919a','#9b9590','#b6aea0','#171d26','#252a34','#383b41','#4c4b44','#696458','#87765e','#a18b68','#c4a47a','#9b5037','#c57943','#e8a35b','#f6ce87','#fff2c2','#254458','#34566e','#597e91','#95b1b0','#8d5448']);
const ink=0,deep=1,navy=2,blue=3,slate=4,steel=5,mist=6,gray=7,warmgray=8,pale=9,black=10,shadow=11,stone=12,mid=13,rock=14,sand=15,trim=16,beige=17,rust=18,amber=19,gold=20,light=21,white=22,water=23,teal=24,cyan=25,foam=26,brick=27;
const xy=(a)=>a.map(([x,y])=>[x,y]);
const sky=layer(W,H,s=>{
 // Uneven atmospheric horizontal ramps; sparse ordered dither at transitions, not random noise.
 const bands=[[0,blue],[30,slate],[49,steel],[70,mist],[94,gray]];
 for(let y=0;y<121;y++){let j=0;while(j+1<bands.length&&y>=bands[j+1][0])j++;let a=bands[j],b=bands[Math.min(j+1,bands.length-1)],f=b===a?0:Math.max(0,(y-(b[0]-13))/13);for(let x=0;x<W;x++)s.dot(x,y,f>0&&ordered(x,y,f)?b[1]:a[1]);}
 const cloud=[[[0,14],[27,18],[45,14],[64,19],[93,18],[111,22],[140,24],[114,28],[80,26],[62,31],[34,26],[0,28]],[[155,9],[181,13],[203,9],[229,16],[252,13],[270,18],[291,17],[320,22],[320,27],[288,23],[254,24],[221,20],[190,18],[161,15]],[[6,48],[34,40],[69,42],[85,37],[111,41],[139,43],[168,48],[143,51],[118,49],[87,53],[53,48],[24,54],[0,53]],[[175,49],[196,43],[223,45],[258,39],[275,43],[299,43],[320,46],[320,52],[289,50],[257,53],[220,50],[198,54]]];
 for(let i=0;i<cloud.length;i++){let c=cloud[i];s.polygon(c,i<2?navy:blue);let m=layer(W,H,q=>q.polygon(c,0));s.texture(m,i<2?blue:slate,(x,y)=>ordered(x,y,.31)&&Math.sin(x*.17+y*.64)>.37);}
 // Deliberately broken cloud edges and directional thin mist clusters.
 let rr=rng(190);for(let j=0;j<180;j++){let x=Math.floor(rr()*W),y=8+Math.floor(rr()*57),v=s.at(x,y);
  if(v!==navy&&v!==blue&&v!==slate)continue;
  const wave=Math.sin(x*.065+y*.24)+Math.cos(x*.12-y*.38);
  if(wave>.85&&rr()>.4){let l=3+Math.floor(rr()*9);for(let i=0;i<l;i++){let a=s.at(x+i,y);if(a===v)s.dot(x+i,y,v===navy?blue:v===blue?slate:steel);}}
 }
 // Moon behind ragged clouds; a true modest disc, not a large glowing effect.
 s.ellipse(252,29,6,6,gray);s.ellipse(252,29,5,5,pale);s.ellipse(254,27,3,4,gray);s.line(240,32,267,32,steel);s.line(243,33,263,33,steel);s.line(247,34,264,34,slate);
});
function ridge(points,base,c,seed){return layer(W,H,s=>{s.polygon([...points,[320,base],[0,base]],c);let rand=rng(seed);for(let i=0;i<75;i++){let x=Math.floor(rand()*W),y=Math.floor(56+rand()*44);if(s.at(x,y)===c)s.line(x,y,x+Math.floor(rand()*4),y+1,c===navy?blue:slate);}});}
const far=ridge([[0,75],[13,71],[21,66],[28,68],[43,57],[54,52],[64,58],[73,55],[86,64],[102,58],[111,63],[128,53],[139,58],[147,54],[157,66],[172,60],[191,65],[199,57],[218,60],[230,50],[248,57],[264,55],[287,67],[308,59],[320,62]],116,slate,12);
const midhill=ridge([[0,89],[20,83],[40,86],[58,74],[70,83],[90,80],[106,85],[128,82],[151,76],[171,81],[188,75],[205,83],[224,81],[234,71],[246,78],[260,71],[274,75],[292,82],[310,78],[320,82]],117,blue,88);
const hillshade=layer(W,H,s=>{
 const rand=rng(770);for(let i=0;i<550;i++){let x=Math.floor(rand()*W),y=56+Math.floor(rand()*51),v=midhill.at(x,y),f=far.at(x,y);if(v!==TRANSPARENT&&Math.cos(x*.084-y*.17)+Math.sin(x*.051+y*.19)>.72){let l=1+Math.floor(rand()*4);for(let k=0;k<l;k++)if(midhill.at(x+k,y)===v)s.dot(x+k,y,navy);}else if(v===TRANSPARENT&&f!==TRANSPARENT&&Math.sin(x*.11-y*.23)>.7){s.line(x,y,x+Math.floor(rand()*3),y+1,blue);}}
 // Far treeline forms a soft ragged silhouette.
 for(let x=120;x<W;x+=2){let top=93+Math.floor(7*hash(x>>2,2,55));let h=3+Math.floor(hash(x,4,33)*6);s.rect(x,top,2,h,navy);s.dot(x,top-1,navy);}
});
const town=layer(W,H,s=>{
 // Far-shore low terraces, broken roof angles, chimneys and dark window recesses.
 let r=rng(499);let x=129;
 while(x<322){let w=5+Math.floor(r()*12),h=5+Math.floor(r()*13),y=110-h,c=[navy,blue,shadow,slate][Math.floor(r()*4)];s.rect(x,y,w,h,c);s.polygon([[x-1,y],[x+(w>>1),y-3-Math.floor(r()*3)],[x+w,y]],navy);s.rect(x+1,y+1,1,h-1,slate);if(r()>.6)s.rect(x+w-3,y-4,2,4,navy);
 for(let j=y+3;j<108;j+=4)for(let k=x+2;k<x+w-1;k+=4){s.rect(k,j,2,2,navy);if(r()>.77)s.dot(k,j,r()>.5?gold:amber);}x+=w+1;}
 // Two distinct nearer fishing sheds across the water; value grouping, roof overhang and shutters.
 s.polygon([[235,93],[252,84],[269,91],[272,109],[235,110]],navy);s.rect(238,95,27,15,shadow);s.polygon([[233,94],[252,84],[273,93],[270,95],[234,96]],deep);
 s.line(235,94,251,87,blue);s.rect(241,98,4,7,navy);s.rect(248,98,5,6,amber);s.dot(249,99,gold);s.rect(259,99,4,10,deep);
 s.polygon([[280,99],[296,91],[310,98],[311,109],[280,109]],navy);s.rect(283,100,23,10,stone);s.polygon([[278,100],[296,90],[314,99],[310,101],[282,101]],deep);s.rect(286,102,3,4,navy);s.rect(300,102,3,4,amber);s.dot(301,103,gold);
 s.rect(0,111,W,7,shadow);s.line(0,111,W-1,111,rock);for(let x=0;x<W;x++){if(hash(x,111,3)>.7)s.dot(x,112,sand);if(hash(x,114,5)>.64)s.dot(x,114,mid);}
 for(let i=0;i<6;i++){let x=160+i*28;s.line(x,95,x,111,shadow);s.line(x-3,95,x+3,95,shadow);s.dot(x-3,96,gold);}
});
const house=layer(W,H,s=>{
 // Main subject: a weathered timber signal shelter, asymmetric roof,
 // observed perspective and a deep interior. Deliberate clusters & trims.
 s.polygon([[22,66],[40,63],[40,110],[22,110]],shadow);
 s.polygon([[40,63],[131,63],[150,80],[150,109],[40,110]],stone);
 s.polygon([[131,63],[150,79],[150,109],[130,109]],shadow);
 s.polygon([[30,65],[70,41],[123,41],[155,68],[148,73],[120,52],[69,52],[30,75]],black);
 s.polygon([[32,64],[70,43],[122,43],[150,66],[142,66],[119,48],[73,48]],mid);
 s.polygon([[26,66],[69,45],[121,45],[153,68],[28,68]],mid);
 s.polygon([[29,64],[70,46],[119,46],[149,65]],rock);
 s.line(26,67,153,67,black,2);s.line(30,65,150,65,trim);
 s.polygon([[32,68],[68,49],[68,67]],stone);
 // Standing seam roof, irregular patches under the warm eave.
 for(let x=42;x<143;x+=8){let t=(x-42)/101,xx=Math.round(72+t*47);s.line(x,64,xx,48,mid);if(x%3===0)s.dot(x,63,sand);}
 // Roof texture follows individual slopes. Short streaks avoid random noise.
 for(let y=48;y<65;y++)for(let x=32;x<150;x++){
  if(s.at(x,y)===rock&&hash(x>>1,y>>1,51)>.77&&Math.sin(x*.31+y*.9)>.1)s.dot(x,y,sand);
  else if(s.at(x,y)===mid&&hash(x>>2,y,64)>.86)s.dot(x,y,stone);
 }
 s.line(33,63,68,47,trim);s.line(74,46,117,46,sand);
 s.rect(86,32,9,14,shadow);s.rect(85,31,11,2,black);s.line(87,33,87,44,rock);s.line(95,37,95,45,deep);
 // Wall and board lines, eaves, horizontal timber trim.
 s.rect(38,69,94,39,mid);for(let y=72;y<108;y+=4){s.line(39,y,130,y,stone);for(let x=39;x<130;x+=11)if(hash(x,y,111)>.53)s.dot(x,y,rock);}
 s.rect(39,69,3,40,stone);s.rect(65,68,2,41,shadow);s.rect(103,69,2,40,shadow);s.rect(129,68,3,41,stone);
 // Lamp-lit timbers brighten locally, shadows persist near structural beams.
 for(let y=74;y<106;y++)for(let x=39;x<130;x++){
  const v=s.at(x,y);if(v!==mid&&v!==stone&&v!==rock)continue;
  let d=Math.min(Math.hypot((x-51)*1.10,(y-86)*.76),Math.hypot((x-83)*.9,(y-86)*.76),Math.hypot((x-117)*1.1,(y-86)*.76));
  let glow=Math.max(0,1-d/17);
  if(glow>.27&&ordered(x,y,glow*.6))s.dot(x,y,v===stone?mid:v===mid?rock:sand);
  else if(hash(x>>2,y,102)>.93)s.dot(x,y,shadow);
 }
 s.rect(37,69,96,2,trim);s.rect(36,106,98,3,shadow);s.line(38,105,131,105,trim);
 // lit recessed windows vary because the interior is occupied but no character is invented.
 function window(x,y,w,h){
  s.rect(x-2,y-2,w+4,h+4,shadow);s.rect(x-1,y-1,w+2,h+2,trim);s.rect(x,y,w,h,amber);
  s.rect(x+1,y+1,w-2,5,gold);s.rect(x+1,y+6,w-2,h-9,light);
  s.rect(x+1,y+h-5,w-2,4,rust);
  s.rect(x+2,y+3,2,h-5,sand);s.rect(x+w-4,y+4,3,h-5,gold);
  s.line(x+(w>>1),y,x+(w>>1),y+h-1,shadow);s.line(x,y+Math.round(h*.55),x+w-1,y+Math.round(h*.55),mid);s.line(x-2,y+h+2,x+w+1,y+h+2,beige);
  s.rect(x+2,y+2,1,3,white);s.dot(x+w-3,y+7,white);
 }
 window(44,77,15,19);window(72,77,23,19);window(109,77,16,19);
 // Interior silhouettes are tiny purposeful shapes. The scene is inhabited without making characters dominant.
 s.rect(47,80,2,8,sand);s.rect(54,80,2,7,sand);s.rect(47,92,4,3,rust);
 s.path([[72,85],[76,85],[78,81],[80,81]],rust);s.rect(77,93,4,3,stone);s.dot(78,90,light);
 s.ellipse(87,86,2,2,rust);s.polygon([[86,88],[89,88],[91,95],[85,95]],rust);s.line(86,91,83,93,rust);
 s.rect(112,81,2,6,sand);s.rect(121,80,2,7,sand);s.rect(113,92,8,3,rust);
 s.line(71,98,96,98,trim);s.line(44,98,60,98,trim);s.line(108,98,126,98,trim);
 // Narrow glass door and transom.
 s.rect(96,77,8,29,shadow);s.rect(97,78,6,13,amber);s.rect(98,80,4,7,light);s.line(98,86,102,86,mid);s.rect(98,94,4,10,stone);s.dot(101,93,gold);
 // Gable vent and hanging station sign, pictorial no pseudo-writing.
 s.rect(86,56,15,7,shadow);s.line(89,58,98,58,trim);s.line(89,60,98,60,mid);
 s.rect(43,70,21,4,shadow);s.line(47,72,59,72,trim);
 // Side wall wooden boards and recessed opening.
 for(let y=79;y<108;y+=4)s.line(132,y,149,y+1,black);s.rect(136,82,9,19,black);s.rect(137,83,7,10,stone);s.dot(142,96,trim);s.rect(149,80,1,29,black);
 // Foundation and planked wet walkway, steps with perspective.
 s.polygon([[14,109],[151,109],[161,116],[5,116]],rock);s.polygon([[5,116],[161,116],[165,121],[0,121]],mid);
 for(let x=1;x<161;x+=12)s.line(x,117,x-3,120,stone);
 // Stone texture and elongated puddle highlight under the windows.
 for(let y=109;y<122;y++)for(let x=0;x<165;x++){
  let v=s.at(x,y);if(v!==rock&&v!==mid&&v!==stone)continue;let n=hash(x>>1,y,851);
  if(n>.86)s.dot(x,y,shadow);else if(n<.11)s.dot(x,y,trim);
  if(y>=112&&Math.abs(x-82)<47&&hash(x>>3,y,26)>.72)s.dot(x,y,y<116?sand:trim);
 }
 s.line(7,116,160,116,trim);s.rect(95,109,12,2,beige);s.rect(92,111,18,2,trim);s.rect(90,113,22,2,sand);
 // Bench and crates, under the window.
 s.rect(45,100,16,2,shadow);s.rect(47,102,2,6,black);s.rect(58,102,2,6,black);
 s.rect(117,100,12,7,shadow);s.rect(118,101,9,5,sand);s.line(118,101,126,105,rock);s.line(126,101,118,105,rock);
 // Left telegraph pole; wires are intentional catenaries.
 s.rect(12,28,3,87,black);s.line(12,28,12,114,rock);s.rect(6,34,15,2,black);s.rect(16,42,11,2,shadow);for(let x=7;x<22;x+=6)s.dot(x,33,mid);
 s.path([[0,18],[12,24],[40,34],[66,41],[91,45],[119,46],[151,43],[184,38],[218,32],[251,25],[283,18],[319,10]],navy);
 s.path([[0,26],[12,34],[45,42],[77,48],[116,50],[149,47],[182,42],[216,34],[251,25],[283,18],[319,12]],shadow);
 // Isolated amber lamp beside landing, with a defined physical fixture.
 s.rect(165,70,2,48,black);s.line(165,72,166,116,rock);s.path([[166,72],[168,67],[173,67],[176,70]],black);s.polygon([[173,70],[179,70],[180,73],[172,73]],shadow);s.rect(173,73,6,3,gold);s.rect(174,73,4,2,white);s.dot(176,76,amber);
 // narrow bollards with rope at the embankment.
 for(let x of [8,82,159,182,208,234,267,297]){s.rect(x,113,3,8,black);s.dot(x,113,trim);}
 for(let x of [182,208,234,267])s.path([[x+2,116],[x+12,119],[x+23,117]],stone);
});
const tree=layer(W,H,s=>{
 // A wind-bent alder over the far quay, naturally branched with bounded leaves.
 s.path([[312,117],[308,104],[309,91],[304,79],[297,69],[289,63]],deep,4);
 s.path([[308,108],[314,98],[317,87],[319,80]],deep,3);
 s.path([[306,93],[294,87],[283,84],[273,75]],deep,2);s.path([[306,84],[314,72],[317,63]],deep,2);
 s.path([[296,70],[299,60],[295,53]],deep,2);s.path([[288,63],[279,61],[274,55]],deep);
 s.path([[306,79],[298,78],[290,72]],navy);
 let r=rng(713);for(let [cx,cy,rx,ry] of [[296,57,11,8],[281,61,9,7],[310,66,13,11],[285,77,13,7],[315,79,13,9],[277,76,8,5]]){
  for(let i=0;i<Math.round(rx*ry*1.1);i++){let ang=r()*TAU,a=Math.sqrt(r()),x=Math.round(cx+Math.cos(ang)*rx*a),y=Math.round(cy+Math.sin(ang)*ry*a);let c=r()>.88?blue:r()>.55?navy:deep;s.rect(x,y,1+(r()>.75?2:0),1+(r()>.75?1:0),c);}
 }
 s.line(309,107,311,116,blue);
});
const upper=composite(W,H,[sky,far,midhill,hillshade,town,house,tree]);
const mask=layer(W,H,s=>s.polygon([[0,121],[165,121],[165,118],[320,118],[320,200],[0,200]],0));
const waterbase=layer(W,H,s=>{
 for(let y=118;y<H;y++){let d=y-118;let v=d<8?water:d<30?navy:deep;s.rect(0,y,W,1,v);
  let rand=rng(18+y*718);let x=-5;while(x<W){let l=2+Math.floor(rand()*(5+d*.19)),gap=2+Math.floor(rand()*(3+d*.13));let q=rand();let c=q>.84?teal:q>.55?water:q>.24?navy:deep;
  if(q>.18)s.rect(x,y,l,1,c);x+=l+gap;}
 }
});
const foreground=layer(W,H,s=>{
 // A boat crossing the opposite side of the canal: silhouette, plank, gunwale & rope.
 s.polygon([[222,144],[271,140],[288,144],[279,153],[239,155]],deep);
 s.polygon([[229,145],[269,142],[284,144],[275,147],[239,149]],stone);
 s.path([[222,144],[241,148],[277,145],[288,144]],rock);
 s.line(239,149,274,147,shadow);s.line(245,147,245,154,black);s.line(263,145,268,152,black);
 s.path([[224,145],[237,152],[248,154],[270,151],[284,146]],navy);
 s.line(239,150,277,148,mid);s.line(242,152,273,150,stone);s.dot(235,148,trim);
 s.rect(250,147,9,2,black);s.rect(250,147,8,1,rock);s.path([[245,150],[253,151],[259,150],[263,151]],navy);
 s.polygon([[232,143],[245,135],[257,135],[263,142]],shadow);s.line(245,135,257,135,trim);
 s.path([[228,143],[219,138],[211,131],[208,121]],shadow);s.dot(273,145,sand);
 // Close wet stone quay to frame the water, low and asymmetric.
 s.polygon([[0,171],[13,173],[27,180],[41,178],[55,187],[71,185],[84,193],[108,199],[0,200]],ink);
 s.path([[0,171],[13,173],[27,180],[41,178],[55,187],[71,185],[84,193],[108,199]],shadow,2);
 s.polygon([[0,175],[12,175],[26,182],[39,180],[53,188],[69,187],[81,194],[103,199],[0,200]],black);
 for(let y=178;y<200;y++)for(let x=0;x<108;x++)if(s.at(x,y)===black&&hash(x>>1,y,19)>.83)s.dot(x,y,shadow);
 // Reeds in the close plane, clustered instead of randomly decorating the frame.
 let r=rng(77);for(let j=0;j<24;j++){let x=Math.floor(r()*52),yb=180+Math.floor(r()*18),h=8+Math.floor(r()*24),tip=x-3+Math.floor(r()*8);s.path([[x,yb],[x+(tip-x)*.4,yb-h*.55],[tip,yb-h]],ink);if(r()>.35)s.line(tip,yb-h,tip+2,yb-h-4,black);}
 s.path([[319,200],[306,182],[307,168],[312,156]],ink,3);for(let j=0;j<12;j++){let x=291+Math.floor(r()*29),h=8+Math.floor(r()*25);s.path([[x,200],[x-2,190],[x-5,200-h]],ink);}
});
// Visible receiving surfaces and annotated contact points.
const wetContactMask=layer(W,H,r=>{
 for(let y=118;y<H;y++)for(let x=0;x<W;x++)if(mask.at(x,y)!==TRANSPARENT&&foreground.at(x,y)===TRANSPARENT)r.dot(x,y,0);
});
const eaveContactMask=layer(W,H,r=>r.polygon([[147,109],[159,109],[162,116],[147,116]],0));
const openRain=layer(W,H,r=>{for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(foreground.at(x,y)===TRANSPARENT&&house.at(x,y)===TRANSPARENT&&tree.at(x,y)===TRANSPARENT)r.dot(x,y,0);});
const eaveAir=layer(W,H,r=>r.rect(151,68,5,46,0));
const events=(()=>{let gen=rng(4881),list=[];for(let i=0;i<30;i++){
 let x=8+Math.floor(gen()*304),y=123+Math.floor(gen()*72),impact=gen()*2;
 if(wetContactMask.at(x,y)===TRANSPARENT)continue;
 list.push({from:[x-4,y-30],to:[x,y],cycles:4,impact,fall:.30,response:.65});
 }return list;})();
const eaveEvents=[{from:[152,68],to:[153,113],cycles:4,impact:.18,fall:.44,response:.32},
 {from:[152,68],to:[154,114],cycles:4,impact:1.14,fall:.43,response:.32}];
const remap={[gray]:water,[mist]:water,[slate]:navy,[steel]:water,[navy]:deep,[black]:ink,[shadow]:deep,[stone]:navy,[mid]:water,[rock]:water,[sand]:teal,[trim]:teal,[beige]:cyan,[rust]:brick,[amber]:rust,[gold]:amber,[light]:gold,[white]:light};
export const staticLayers={sky,far,midhill,hillshade,town,house,tree,waterbase,foreground,waterMask:mask,wetContactMask,eaveContactMask,eaveAir};
export function render(time,{intensity=1,rain=true,ambient=true,contacts=true}={}){
 let t=phase(time,PERIOD)*TAU,base=upper.clone();
 let wet=waterbase.clone();reflection({target:wet,source:upper,mask,horizon:118,period:PERIOD,time,remap,stretch:2.2,amplitude:3.2*intensity,seed:17});
 // Long, broken light pools, centered on real windows/lamp, not arbitrary sparkles.
 for(let y=121;y<H;y++){let d=y-121;for(let [cx,width] of [[51,7],[83,9],[117,6],[176,3]]){
  let s=Math.sin(y*.61+t*2+cx)*(.9+d*.034);let x=Math.round(cx+s);
  let spread=width+Math.floor(d*.05),n=hash(cx,y,3);if(n<.24||Math.sin(y*.78-t*3)<-.56)continue;
  let l=Math.max(1,Math.floor(spread*(.18+hash(cx,y,7)*.7)));
  let c=d<12?gold:d<36?amber:rust;
  for(let dx=-l;dx<=l;dx++)if(hash((x+dx)>>1,y,81)>.43&&mask.at(x+dx,y)!==TRANSPARENT)wet.dot(x+dx,y,c);
  if(d<24&&n>.72)wet.dot(x,y,light);
 }}
 // Detached silver wave facets are elongated farther down the perspective plane.
 for(let y=124;y<H;y++){for(let x=1;x<W-1;x+=2){let a=Math.sin(x*.082+y*.43-t*2)+Math.sin(x*.056-y*.23+t);if(a>1.74&&hash(x>>2,y,10)>.35){let len=1+Math.floor((y-118)/22);let col=y<146?teal:water;for(let k=0;k<len;k++)if(mask.at(x+k,y)!==TRANSPARENT&&wet.at(x+k,y)<=teal)wet.dot(x+k,y,col);}}}
 base.stamp(wet,0,0,mask);base.stamp(foreground);
 // Surface responses and falling streaks share an impact clock.
 if(rain&&contacts&&intensity>0){
  for(let e of events.slice(0,Math.min(events.length,Math.ceil(events.length*intensity))))rainContact({
   target:base,time,period:PERIOD,event:e,airMask:openRain,surfaceMask:wetContactMask,
   dropColor:steel,rippleColors:[cyan,teal,water],maxRadius:2+Math.floor((e.to[1]-118)*.065),tail:.16});
  for(let e of eaveEvents)rainContact({target:base,time,period:PERIOD,event:e,airMask:eaveAir,surfaceMask:eaveContactMask,
   dropColor:mist,rippleColors:[pale,trim,rock],maxRadius:3,tail:.13});
 }
 if(rain&&ambient&&intensity>0){
  // Separate front-plane weather. No global brightness flicker.
  let r=rng(805),ratio=phase(time,PERIOD);for(let i=0;i<Math.floor(65*Math.min(1.5,intensity));i++){
   let xx=r()*W,yy=r()*H,offset=r(),scale=1+Math.floor(r()*3),q=ratio*scale+offset;
   let y=Math.floor(mod(yy+q*H,H)),x=Math.round(mod(xx+y*.16,W));
   let lit=x>158&&x<194&&y>75&&y<118,col=lit?(i%7===0?gold:trim):i%9===0?mist:i%3===0?steel:slate;
   base.line(x,y,x+1,y+(scale>1?2:1),col);
  }
 }
 // Distant window twinkles remain geographically fixed.
 for(let i=0;i<5;i++){let x=157+i*29,y=107-(i%2)*4;if(Math.sin(t*(1+i%2)+i*1.3)>.35&&upper.at(x,y)===navy)base.dot(x,y,amber);}
 return base;
}
