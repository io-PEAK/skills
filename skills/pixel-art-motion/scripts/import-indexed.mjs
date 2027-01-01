// Convert an original or authorized artist-authored cel into an indexed
// layer using the *chosen* scene palette and explicit logical pixel size.
// This is a conversion/inspection tool, not an art generator or tracer.
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const [input,paletteFile,out,widthArg,heightArg,...args]=process.argv.slice(2);
const W=Number(widthArg),H=Number(heightArg);
if(!input||!paletteFile||!out||!Number.isInteger(W)||!Number.isInteger(H)||W<1||H<1||W*H>4e6)throw Error('Usage: import-indexed.mjs IMAGE PALETTE_JSON OUTPUT_DIR W H [--filter point|area] [--crop x,y,w,h] [--alpha 128]');
let method='point',crop=null,alpha=128;
for(let i=0;i<args.length;i+=2){
 const k=args[i],v=args[i+1];
 if(k==='--filter'&&['point','area'].includes(v))method=v;
 else if(k==='--crop'&&/^\d+,\d+,\d+,\d+$/.test(v))crop=v.split(',').map(Number);
 else if(k==='--alpha'&&Number.isInteger(+v)&&+v>=1&&+v<=255)alpha=+v;
 else throw Error('Invalid argument '+k);
}
const colors=JSON.parse(fs.readFileSync(paletteFile,'utf8'));
if(!Array.isArray(colors)||colors.length<2||colors.length>254||colors.some(c=>!Array.isArray(c)||c.length!==3||c.some(n=>!Number.isInteger(n)||n<0||n>255)))throw Error('Use a JSON array of 2–254 RGB triplets.');
const probe=spawnSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','json',input],{encoding:'utf8'});
if(probe.status!==0)throw Error('Unable to read asset dimensions');
const {width:sw,height:sh}=JSON.parse(probe.stdout).streams[0]??{};
if(!Number.isInteger(sw)||!Number.isInteger(sh))throw Error('No image to import');
if(crop){const [x,y,w,h]=crop;if(w<1||h<1||x+w>sw||y+h>sh)throw Error('Crop is outside source');}
const iw=crop?crop[2]:sw,ih=crop?crop[3]:sh;
if(Math.abs(iw/ih-W/H)>.012)throw Error('Aspect ratio differs; choose an explicit crop or matching grid. Do not stretch artwork.');
if(fs.existsSync(out))throw Error('Choose a new output directory for each conversion trial');
const vf=(crop?'crop='+crop[2]+':'+crop[3]+':'+crop[0]+':'+crop[1]+':exact=1,':'')+'scale='+W+':'+H+':flags='+(method==='point'?'neighbor':'area');
const decoded=spawnSync('ffmpeg',['-v','error','-i',input,'-vf',vf,'-frames:v','1','-f','rawvideo','-pix_fmt','rgba','-'],{maxBuffer:W*H*4+1024*1024});
if(decoded.status!==0||decoded.stdout.length!==W*H*4)throw Error('Decode failed');
const raw=decoded.stdout,idx=Buffer.alloc(W*H,255),preview=Buffer.alloc(W*H*4);
let sum=0,n=0,max=0;
const chosen=new Set();
const cache=new Map();
for(let i=0;i<idx.length;i++){
 const j=i*4;if(raw[j+3]<alpha)continue;
 const r=raw[j],g=raw[j+1],b=raw[j+2],key=(r<<16)|(g<<8)|b;
 let result=cache.get(key);
 if(!result){
  let min=Infinity,best=0;
  for(let k=0;k<colors.length;k++){
   const c=colors[k],d=.23*(r-c[0])**2+.61*(g-c[1])**2+.16*(b-c[2])**2;
   if(d<min){min=d;best=k}
  }
  result=[best,Math.sqrt(min)];cache.set(key,result);
 }
 const [k,error]=result;idx[i]=k;chosen.add(k);preview.set([...colors[k],255],j);sum+=error;max=Math.max(max,error);n++;
}
if(!n)throw Error('All pixels transparent; inspect the source alpha.');
fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'layer.idx'),idx);
fs.writeFileSync(path.join(out,'layer.json'),JSON.stringify({width:W,height:H,palette:colors,transparentIndex:255,source:path.basename(input),crop,filter:method,alphaThreshold:alpha,colorsUsed:chosen.size,meanWeightedRGBError:sum/n,maxWeightedRGBError:max,note:'Numerical conversion error is not visual quality. Inspect native and enlarged preview and edit the layer before motion.'},null,2));
const render=spawnSync('ffmpeg',['-v','error','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-i','-','-frames:v','1',path.join(out,'preview.png')],{input:preview});
if(render.status!==0)throw Error('Could not write preview');
console.log('Indexed layer:',W+'×'+H,chosen.size+' of '+colors.length+' palette colors. Compare actual preview/crop.');
