import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {spawnSync} from 'node:child_process';

// A scene can be an included example or any explicitly supplied scene module.
// Different art forms choose their own native grid, palette and loop cadence.
const [outArg='output',sceneArg='last-light',...args]=process.argv.slice(2);
const settings={fps:12,gifScale:2,mp4Scale:3};
for(let i=0;i<args.length;i+=2){
 const key={'--fps':'fps','--gif-scale':'gifScale','--mp4-scale':'mp4Scale'}[args[i]];
 if(!key||!args[i+1])throw Error('Usage: render.mjs OUT SCENE_OR_MODULE [--fps N] [--gif-scale N] [--mp4-scale N]');
 const n=Number(args[i+1]);if(!Number.isInteger(n)||n<1||n>(key==='fps'?50:8))throw Error('invalid '+key);
 settings[key]=n;
}
const sceneURL=sceneArg.includes('/')||sceneArg.endsWith('.mjs')?pathToFileURL(path.resolve(sceneArg)):new URL('../examples/'+sceneArg+'.mjs',import.meta.url);
const {W,H,PERIOD,render,colors,staticLayers={}}=await import(sceneURL);
const out=path.resolve(outArg),stem=path.basename(sceneArg,'.mjs'),{fps,gifScale,mp4Scale}=settings,N=Math.round(PERIOD*fps);
if(!Number.isInteger(W)||!Number.isInteger(H)||W<1||H<1||!Number.isFinite(PERIOD)||PERIOD<=0||Math.abs(PERIOD*fps-N)>1e-6||N<2||typeof render!=='function'||!Array.isArray(colors)||colors.length<2||colors.length>254)throw Error('Invalid scene dimensions, palette, or duration; choose an integral number of frames at the requested fps.');
if(colors.some(c=>!Array.isArray(c)||c.length!==3||c.some(v=>!Number.isInteger(v)||v<0||v>255)))throw Error('Invalid RGB palette.');
fs.mkdirSync(out,{recursive:true});const frames=fs.mkdtempSync(path.join(out,'frames-')),layers=path.join(out,'layers');fs.mkdirSync(layers,{recursive:true});
const eq=(x,y)=>Buffer.from(x).equals(Buffer.from(y));
function sample(t,options={}){
 const r=render(t,options);
 if(r.w!==W||r.h!==H||r.p.length!==W*H||r.p.some(c=>c>=colors.length))throw Error('Scene has wrong geometry, transparent pixels or unmapped palette index.');
 return r;
}
for(const options of [{},{intensity:0,rain:false},{intensity:1.5,rain:true}])if(!eq(sample(0,options).p,sample(PERIOD,options).p))throw Error('Loop does not close at the exact endpoint.');
const rgb=r=>{let b=Buffer.alloc(W*H*3);for(let i=0;i<r.p.length;i++){let c=colors[r.p[i]];b[i*3]=c[0];b[i*3+1]=c[1];b[i*3+2]=c[2];}return b};
const header=Buffer.from('P6\n'+W+' '+H+'\n255\n');
let changed=0,previous,first,last,maxStep=0;
const delta=(a,b)=>{let n=0;for(let j=0;j<a.length;j++)if(a[j]!==b[j])n++;return n};
for(let i=0;i<N;i++){
 const r=sample(i/fps);if(!first)first=r.p.slice();
 if(previous){const d=delta(previous,r.p);changed+=d;maxStep=Math.max(maxStep,d)}
 previous=r.p.slice();last=previous;
 fs.writeFileSync(path.join(frames,String(i).padStart(6,'0')+'.ppm'),Buffer.concat([header,rgb(r)]));
}
if(!changed)throw Error('Static result');
const run=(args)=>{let x=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y',...args],{stdio:'inherit'});if(x.status!==0)throw Error('ffmpeg '+x.status);};
for(const [name,r] of Object.entries(staticLayers)){
 if(!/^[a-zA-Z0-9_-]+$/.test(name))throw Error('Unsafe layer name');
 const result=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',r.w+'x'+r.h,'-i','-','-frames:v','1',path.join(layers,name+'.png')],{input:Buffer.from(r.rgba(colors)),stdio:['pipe','inherit','inherit']});if(result.status!==0)throw Error('layer export');
}
const seq=path.join(frames,'%06d.ppm'),gif=path.join(out,stem+'.gif'),mp4=path.join(out,stem+'.mp4');
const mp4S=(W*mp4Scale%2||H*mp4Scale%2)?mp4Scale+1:mp4Scale;
run(['-framerate',String(fps),'-i',seq,'-vf','scale='+W*mp4S+':'+H*mp4S+':flags=neighbor','-frames:v',String(N),'-c:v','libx264','-pix_fmt','yuv420p','-crf','15','-movflags','+faststart','-an',mp4]);
// Preserve all actually used source colors. Never force a scene to 32 colors,
// interpolate edges or use dither to disguise a poor palette.
run(['-framerate',String(fps),'-i',seq,'-vf','scale='+W*gifScale+':'+H*gifScale+':flags=neighbor,split[a][b];[a]palettegen=max_colors=256:reserve_transparent=0[p];[b][p]paletteuse=dither=none','-frames:v',String(N),'-loop','0',gif]);
for(const [i,name,scale] of [[0,'native',1],[0,'still',mp4S],[Math.floor(N/2),'mid',mp4S]]){
 run(['-i',path.join(frames,String(i).padStart(6,'0')+'.ppm'),'-vf','scale='+W*scale+':'+H*scale+':flags=neighbor','-frames:v','1',path.join(out,name+'.png')]);
}
// Inspect the encoded GIF: read each decoded native-grid RGB frame and compare
// with the original PPM. This checks real palette/grid fidelity, not simply
// the renderer's claimed format. MP4 is a lossy convenience output.
const raw=path.join(frames,'gif-verification.rgb'),bytes=W*H*3;
run(['-i',gif,'-vf','scale='+W+':'+H+':flags=neighbor','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24',raw]);
const fd=fs.openSync(raw,'r'),buffer=Buffer.alloc(bytes);
try{
 if(fs.fstatSync(fd).size!==N*bytes)throw Error('Decoded GIF frame count mismatch');
 for(let i=0;i<N;i++){
  if(fs.readSync(fd,buffer,0,bytes,i*bytes)!==bytes)throw Error('Incomplete decoded GIF frame');
  const source=fs.readFileSync(path.join(frames,String(i).padStart(6,'0')+'.ppm')).subarray(header.length);
  if(!source.equals(buffer))throw Error('Decoded GIF palette or image changed at frame '+i);
 }
}finally{fs.closeSync(fd);fs.unlinkSync(raw)}
fs.writeFileSync(path.join(out,'palette.json'),JSON.stringify(colors));
fs.writeFileSync(path.join(out,'validation.json'),JSON.stringify({resolution:[W,H],palette:colors.length,frames:N,fps,period:PERIOD,exactLoop:true,indexedPixels:true,decodedGifExact:true,gifScale,mp4Scale:mp4S,meanFrameChange:changed/((N-1)*W*H),lastToFirstChange:delta(last,first)/(W*H),maxAdjacentChange:maxStep/(W*H),frameDirectory:path.basename(frames),layerFiles:Object.keys(staticLayers)},null,2));
console.log('Rendered',N,'frames on',W+'×'+H,'grid. Encoded GIF pixels match source frames; exact endpoint; inspect visual motion separately.');
