// Optional continuous fields for coherent indexed tone clusters. This is a
// material brush, not a scene/background generator. Author the geometry,
// illumination and surface coordinates; choose appropriate ramps yourself.
import {hash,clamp,ordered,TRANSPARENT} from './engine.mjs';
const ease=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
export function coherentNoise(x,y,{spanX=8,spanY=spanX,seed=1}={}){
 if(!Number.isFinite(x)||!Number.isFinite(y)||spanX<=0||spanY<=0)throw Error('invalid field coordinate or span');
 const u=x/spanX,v=y/spanY,ix=Math.floor(u),iy=Math.floor(v),a=ease(u-ix),b=ease(v-iy);
 return mix(mix(hash(ix,iy,seed),hash(ix+1,iy,seed),a),mix(hash(ix,iy+1,seed),hash(ix+1,iy+1,seed),a),b);
}
export function materialNoise(x,y,bands=[{spanX:20,spanY:12,weight:3},{spanX:5,spanY:4,weight:1}],seed=1){
 let val=0,weight=0;
 for(let i=0;i<bands.length;i++){
  const b=bands[i],w=b.weight??1;if(!Number.isFinite(w)||w<0)throw Error('invalid texture weight');
  val+=w*coherentNoise(x,y,{...b,seed:seed+i*23});weight+=w;
 }
 if(!weight)throw Error('empty material field');
 return val/weight;
}
export function paintRamp(target,mask,ramp,field,{dither=0,bounds=null}={}){
 if(!Array.isArray(ramp)||ramp.length<2||ramp.some(c=>!Number.isInteger(c)||c<0||c>=TRANSPARENT)||mask.w!==target.w||mask.h!==target.h||typeof field!=='function'||dither<0||dither>.5)throw Error('invalid ramp, field or mask');
 const [left,top,right,bottom]=bounds??[0,0,target.w,target.h];
 for(let y=Math.max(0,Math.floor(top));y<Math.min(target.h,Math.ceil(bottom));y++)for(let x=Math.max(0,Math.floor(left));x<Math.min(target.w,Math.ceil(right));x++){
  if(mask.at(x,y)===TRANSPARENT)continue;
  const v=field(x,y);
  if(!Number.isFinite(v))throw Error('field returned invalid tone');
  const raw=clamp(v,0,1)*(ramp.length-1),low=Math.floor(raw),part=raw-low;
  // The threshold produces connected tone bands. Optional ordered dither is
  // confined to a narrow transition near the quantization boundary.
  let k=part>=.5?low+1:low;
  if(dither>0&&Math.abs(part-.5)<dither)k=low+(ordered(x,y,(part-.5+dither)/(2*dither))?1:0);
  target.dot(x,y,ramp[Math.min(ramp.length-1,k)]);
 }
 return target;
}
