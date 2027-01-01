import assert from 'node:assert/strict';
import {Raster,TRANSPARENT} from '../assets/engine.mjs';
import {rampIndex,paintDitherField,viewport} from '../assets/dither-field.mjs';
const rr=[4,7,12,20],sample=(x,y)=>.5+.25*Math.sin(x*.04+y*.07),mask=(x,y)=>x+y>12;
const world=paintDitherField({target:new Raster(91,57),ramp:rr,sample,mask,originX:-13,originY:7});
for(const rect of [{x:0,y:0,w:33,h:57},{x:37,y:0,w:54,h:23},{x:37,y:27,w:54,h:30}]){
 const a=viewport(world,rect);
 const b=paintDitherField({target:new Raster(rect.w,rect.h),ramp:rr,sample,mask,originX:rect.x-13,originY:rect.y+7});
 assert.deepEqual(a.p,b.p,'independent world-coordinate viewport agrees with crop, including offset after gutter');
}
assert.equal(rampIndex(rr,-1,0,0),4);
assert.equal(rampIndex(rr,2,1,1),20);
let n=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++)n+=rampIndex([0,1],.5,x,y);
assert.equal(n,8,'half tone exact 8/16 on Bayer cell');
for(const [value,count] of [[0.001,0],[0.03,0],[0.04,1],[0.13,2],[0.25,4],[0.97,16],[0.999,16]]){let on=0;for(let y=0;y<4;y++)for(let x=0;x<4;x++)on+=rampIndex([0,1],value,x,y);assert.equal(on,count,'nearest achievable Bayer coverage: '+value)}
assert.equal(viewport(world,{x:-1,y:-1,w:2,h:2}).at(0,0),TRANSPARENT);
assert.throws(()=>rampIndex([255,1],.1,0,0));
assert.throws(()=>rampIndex([0,1],NaN,0,0));
console.log('Dither ramp, masks, shared-grid crops including gutters, overscan, endpoints and invalid data passed.');
