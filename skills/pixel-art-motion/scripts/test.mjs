import assert from 'node:assert/strict';
import { Raster,layer,palette,composite,phase,TRANSPARENT,reflection,contactState,rainContact } from '../assets/engine.mjs';
import * as light from '../examples/last-light.mjs';
import * as tide from '../examples/tidekeeper.mjs';
import * as night from '../examples/nightwatch.mjs';
const r=new Raster(5,5);r.rect(-3,-3,5,5,1);assert.equal(r.at(0,0),1);assert.equal(r.at(2,2),TRANSPARENT);r.line(-2,4,6,4,2);assert.equal(r.at(4,4),2);assert.equal(r.at(-1,4),TRANSPARENT);
const m=layer(5,5,s=>s.rect(2,2,1,1,0));const b=new Raster(5,5,0);b.stamp(new Raster(5,5,1),0,0,m);assert.equal(b.at(2,2),1);assert.equal(b.at(0,0),0);
assert.deepEqual([...b.rgba(palette(['000000','ffffff'])).slice((2*5+2)*4,(2*5+2)*4+4)],[255,255,255,255]);
assert.equal(phase(4,4),0);
for(let scene of [light,tide,night]){
 for(let rain of [true,false])for(let intensity of [0,.65,1,1.5])assert.deepEqual(scene.render(0,{rain,intensity}).p,scene.render(scene.PERIOD,{rain,intensity}).p);
 let prev=scene.render(0).p;let changes=0;for(let i=0;i<12;i++){let f=scene.render(scene.PERIOD*i/12);assert.equal(f.p.length,scene.W*scene.H);assert.ok(f.p.every(v=>v<scene.colors.length));for(let j=0;j<prev.length;j++)if(prev[j]!==f.p[j])changes++;prev=f.p;}assert.ok(changes>100);
 const first=scene.render(0,{rain:false}).p,last=scene.render(scene.PERIOD-1/12,{rain:false}).p;const delta=first.reduce((acc,x,i)=>acc+(x!==last[i]),0)/first.length;assert.ok(delta<.15,'loop boundary jumps too much');
 console.log('PASS',scene.PERIOD+'s scene',scene.colors.length+' colors', (100*delta).toFixed(2)+'% wrap step');
}
console.log('Raster and mask tests passed.');

const drop={from:[2,0],to:[4,8],cycles:2,impact:1,fall:.5,response:.6};
const skyMask=layer(10,10,r=>r.rect(0,0,10,7,1));
const puddleMask=layer(10,10,r=>r.rect(4,8,3,1,1));
function contactFrame(t){const target=new Raster(10,10,0);
 const state=rainContact({target,time:t,period:4,event:drop,airMask:skyMask,surfaceMask:puddleMask,dropColor:1,rippleColors:[3,2],maxRadius:6});
 return {target,state};
}
assert.equal(contactFrame(.75).state.kind,'fall');
assert.equal(contactFrame(1).state.kind,'response');
assert.equal(contactFrame(1.75).state.kind,'rest');
assert.throws(()=>contactState(0,4,{cycles:2,fall:1.5,response:1}),/invalid/);
for(let i=0;i<480;i++){let t=i/120,{target,state}=contactFrame(t);
 assert.deepEqual(target.p,contactFrame(t+4).target.p);
 for(let y=0;y<10;y++)for(let x=0;x<10;x++){
  if(target.at(x,y)===0)continue;
  assert.ok(state.kind==='fall'?skyMask.at(x,y)!==TRANSPARENT:puddleMask.at(x,y)!==TRANSPARENT);
 }
}
assert.ok(contactFrame(.75).target.p.some(v=>v===1),'visible fall');
assert.equal(contactFrame(1).target.at(4,8),3,'impact at landing point');
assert.ok(contactFrame(1.75).target.p.every(v=>v===0),'rest has no stale pixels');
console.log('Contact schedule, clipping, landing, rest and periodic frames passed.');

assert.deepEqual(light.render(.18,{rain:false}).p,light.render(.18,{ambient:false,contacts:false}).p);
assert.notDeepEqual(light.render(.18,{ambient:false}).p,light.render(.18,{ambient:false,contacts:false}).p);
console.log('Independent ambient/contact pass checks passed.');

const {coherentNoise,materialNoise,paintRamp}=await import('../assets/cluster-fields.mjs');
const toneMask=layer(64,48,r=>r.polygon([[6,8],[50,3],[60,32],[21,45],[5,31]],0));
const toneField=(x,y)=>.52*materialNoise(x,y,[{spanX:22,spanY:10,weight:3},{spanX:5,spanY:3,weight:1}],7)+.48*(1-y/48);
const shade=()=>paintRamp(new Raster(64,48),toneMask,[0,1,2,3,4,5,6],toneField);
const a=shade();
assert.deepEqual(a.p,shade().p);
assert.ok(new Set(a.p).size>=5);
assert.ok(a.p.every((c,i)=>toneMask.p[i]===TRANSPARENT?c===TRANSPARENT:c>=0&&c<=6),'mask respected');
for(let y=0;y<48;y++)for(let x=0;x<63;x++)assert.ok(Math.abs(coherentNoise(x,y,{spanX:20,spanY:15})-coherentNoise(x+1,y,{spanX:20,spanY:15}))<.10);
assert.throws(()=>paintRamp(new Raster(64,48),toneMask,[0,1],()=>NaN),/invalid tone/);
console.log('Coherent field repeatability, adjacency and masked ramp checks passed.');
