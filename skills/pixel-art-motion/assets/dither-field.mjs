// Ordered tonal sampling in world coordinates, independent of viewport.
// Uses palette-index ramps with Raster from engine.mjs; do not apply to UI text.
import { Raster, TRANSPARENT, ordered, clamp } from './engine.mjs';

function checkRamp(ramp){
 if(!Array.isArray(ramp)||ramp.length<2||ramp.some(i=>!Number.isInteger(i)||i<0||i>=TRANSPARENT))throw new RangeError('expected 2+ opaque palette indices');
}
function indexAt(ramp,v,x,y){
 if(!Number.isFinite(v))throw new RangeError('invalid tonal value');
 let p=clamp(v,0,1)*(ramp.length-1), lo=Math.floor(p);
 // Quantize to the nearest achievable coverage on the 4×4 threshold tile.
 // A tiny nonzero tone must not create an unwanted isolated dot every 16 cells.
 const coverage=Math.round((p-lo)*16)/16;
 return ramp[lo+(lo<ramp.length-1&&ordered(x,y,coverage)?1:0)];
}
export function rampIndex(ramp,v,x,y){
 checkRamp(ramp);
 if(!Number.isInteger(x)||!Number.isInteger(y))throw new RangeError('expected world grid coordinates');
 return indexAt(ramp,v,x,y);
}
// sample and mask receive world coords rather than viewport-local coords;
// moving sampling coordinates is intentional only when the material moves.
export function paintDitherField({target,ramp,sample,mask=()=>true,originX=0,originY=0}){
 checkRamp(ramp);
 if(!(target instanceof Raster)||typeof sample!=='function'||typeof mask!=='function'||!Number.isInteger(originX)||!Number.isInteger(originY))throw new TypeError('invalid field parameters');
 for(let y=0;y<target.h;y++)for(let x=0;x<target.w;x++){
   const X=x+originX,Y=y+originY;
   if(mask(X,Y))target.dot(x,y,indexAt(ramp,sample(X,Y),X,Y));
 }
 return target;
}
// Integer crop of one world raster. Coordinates may extend outside for overscan;
// untouched pixels remain transparent (caller decides background or clamps).
export function viewport(source,{x,y,w,h}){
 if(!(source instanceof Raster)||![x,y,w,h].every(Number.isInteger)||w<=0||h<=0)throw new RangeError('invalid view rectangle');
 const out=new Raster(w,h);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++)out.dot(i,j,source.at(i+x,j+y));
 return out;
}
