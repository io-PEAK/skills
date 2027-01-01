import fs from 'node:fs';
import path from 'node:path';
const root=path.resolve(new URL('..',import.meta.url).pathname);
const strip=s=>s.replace(/^import .*;\s*$/gm,'').replace(/\bexport\s+(?=(?:const|let|function|class)\b)/g,'');
const core=strip(fs.readFileSync(path.join(root,'assets/engine.mjs'),'utf8'));
const names='Raster,layer,palette,composite,ordered,hash,rng,reflection,phase,mod,TAU,clamp,TRANSPARENT,rain,cycleIndex,contactState,rainContact';
const scenes=['last-light','tidekeeper','nightwatch'].map(stem=>{
 const s=strip(fs.readFileSync(path.join(root,'examples',stem+'.mjs'),'utf8'));
 return '(()=>{const {'+names.replace(',rain,cycleIndex','')+'}=core;\n'+s+'\nreturn {W,H,PERIOD,colors,render};})()';
});
const page=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pixel Loom · Original studies</title><style>
:root{color-scheme:dark;background:#101824;color:#e9d9bc;font:14px system-ui}body{min-height:100svh;margin:0;display:grid;place-items:center}main{width:min(1000px,100%);padding:20px;box-sizing:border-box}#surface{display:flex;justify-content:center;align-items:center;min-width:0}canvas{display:block;max-width:100%;height:auto;aspect-ratio:8/5;image-rendering:pixelated;image-rendering:crisp-edges;outline:1px solid #34434b;background:#111e31}header,footer{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}header{margin-bottom:14px}footer{margin-top:14px}nav{display:flex;gap:4px}button{background:transparent;color:inherit;border:1px solid #526169;border-radius:4px;padding:8px 12px;font:inherit;cursor:pointer}button[aria-pressed="true"]{background:#dfcc9d;color:#182333;border-color:#dfcc9d}button:focus-visible,input:focus-visible{outline:2px solid #e0af72;outline-offset:3px}h1{font-size:18px;font-weight:500;margin:0}small{color:#a4a49d}label{display:flex;align-items:center;gap:8px;font-size:13px}[hidden]{display:none!important}input{accent-color:#e0af72}a{color:#e0af72}section{min-width:0}@media(max-width:500px){main{padding:12px}footer{justify-content:flex-start}nav{width:100%}nav button{flex:1}}
</style></head><body><main><header><h1>Pixel Loom</h1><nav aria-label="Scene"><button data-scene="0" aria-pressed="true">Last light</button><button data-scene="1" aria-pressed="false">Tidekeeper</button><button data-scene="2" aria-pressed="false">Nightwatch</button></nav></header><section id="surface"><canvas id="art" width="320" height="200" role="img" aria-label="Original animated pixel art scene"></canvas></section><footer><small id="meta"></small><button id="pause" aria-pressed="false">Pause</button><label>Rain <input id="rain" type="checkbox" checked></label><label>Motion <input id="strength" type="range" min="0.1" max="1.5" value="1" step=".1"></label></footer></main><script>
const core=(()=>{${core}\nreturn {${names}};})();
const scenes=[${scenes.join(',')}];
const descriptions=['Warmly lit waterside shelter with rippling reflections and rain','Lighthouse at a rocky coast with layered clouds and breaking waves','Brass storm lantern with a flickering flame on a snowy night'];
const c=document.querySelector('#art'),ctx=c.getContext('2d'),button=document.querySelector('#pause'),rain=document.querySelector('#rain'),strength=document.querySelector('#strength'),reduced=matchMedia('(prefers-reduced-motion: reduce)');ctx.imageSmoothingEnabled=false;
let chosen=0,paused=reduced.matches,clock=0,last=performance.now(),lastFrame=-1,active=!document.hidden;
const resize=()=>{const avail=document.querySelector('#surface').clientWidth;const scale=Math.max(1,Math.floor(avail/c.width));c.style.width=Math.min(avail,c.width*scale)+'px';};new ResizeObserver(resize).observe(document.querySelector('#surface'));
const display=(force=false)=>{let f=Math.floor(clock*12);if(f===lastFrame&&!force)return;lastFrame=f;let scene=scenes[chosen];ctx.putImageData(new ImageData(scene.render(f/12,{rain:rain.checked,intensity:+strength.value}).rgba(scene.colors),c.width,c.height),0,0);};
const sync=()=>{button.textContent=paused?'Play':'Pause';button.setAttribute('aria-pressed',String(paused));for(let b of document.querySelectorAll('[data-scene]'))b.setAttribute('aria-pressed',String(+b.dataset.scene===chosen));let s=scenes[chosen];rain.parentElement.hidden=chosen===2;document.querySelector('#meta').textContent=s.W+' × '+s.H+' · '+s.colors.length+' colors · '+s.PERIOD+'s loop';c.setAttribute('aria-label',descriptions[chosen]);};
document.querySelectorAll('[data-scene]').forEach(b=>b.addEventListener('click',()=>{chosen=+b.dataset.scene;clock=0;rain.checked=chosen===0;lastFrame=-1;sync();display(true);}));
button.addEventListener('click',()=>{paused=!paused;sync();display(true);});rain.addEventListener('change',()=>display(true));strength.addEventListener('input',()=>display(true));document.addEventListener('visibilitychange',()=>{active=!document.hidden;last=performance.now()});reduced.addEventListener('change',e=>{paused=e.matches;sync()});
function loop(now){if(!paused&&active)clock=(clock+Math.min(.1,(now-last)/1000))%scenes[chosen].PERIOD;last=now;display();requestAnimationFrame(loop)}sync();resize();display(true);requestAnimationFrame(loop);
</script></body></html>`;
fs.writeFileSync(path.join(root,'index.html'),page);
console.log('Standalone preview built without dependencies.');
