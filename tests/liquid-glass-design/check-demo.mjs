import {spawn} from "node:child_process";
import {access,mkdtemp,readFile,rm,writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
const demo=new URL("../../skills/liquid-glass-design/references/motion-example.html",import.meta.url);
try { await access(fileURLToPath(demo)); } catch { console.error("Liquid Glass demo is not present. Add a new demo before running this browser test."); process.exit(1); }
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const profile=await mkdtemp(join(tmpdir(),"glass-check-"));
const chrome=spawn(process.env.CHROME_BIN || (process.platform==="darwin"?"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome":"google-chrome"),["--headless","--no-first-run","--enable-unsafe-swiftshader","--remote-debugging-port=0","--user-data-dir="+profile,"--window-size=1440,1050","about:blank"],{stdio:"ignore"});
let ws;
try{
 let port;
 for(let i=0;i<100;i++){try{port=(await readFile(join(profile,"DevToolsActivePort"),"utf8")).split("\n")[0];break}catch{}await pause(70)}
 if(!port)throw Error("Browser debugging port not available");
 const tab=(await (await fetch("http://127.0.0.1:"+port+"/json/list")).json()).find(x=>x.type==="page");
 ws=new WebSocket(tab.webSocketDebuggerUrl);
 await new Promise((r,j)=>{ws.addEventListener("open",r,{once:true});ws.addEventListener("error",j,{once:true})});
 let seq=0;const pending=new Map(),errors=[];
 ws.addEventListener("message",ev=>{let m=JSON.parse(ev.data);if(m.id){const p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p.reject(Error(m.error.message)):p.resolve(m.result)}}else if(m.method==="Runtime.exceptionThrown")errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);});
 const c=(method,params={})=>new Promise((resolve,reject)=>{const id=++seq;pending.set(id,{resolve,reject});ws.send(JSON.stringify({id,method,params}))});
 const evaljs=async expression=>{const r=await c("Runtime.evaluate",{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.text);return r.result.value};
 await c("Page.enable");await c("Runtime.enable");
 const url=demo.href;
 await c("Page.navigate",{url});await pause(1800);
 const snapshot=()=>evaljs("window.opticalDemo.snapshot()");
 const expect=(condition,message)=>{if(!condition)throw Error(message)};
 const ready=await snapshot();
 expect(ready.renderer==="webgl"&&ready.form==="circle"&&ready.dye==="clear","Engine initialization failed: "+JSON.stringify(ready));
 expect(await evaljs("document.querySelectorAll('.has-action-lens').length")===2,"Action lenses did not initialize");
 const hit=async selector=>{const {x,y}=await evaljs(`(()=>{const r=document.querySelector('${selector}').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);await c("Input.dispatchMouseEvent",{type:"mouseMoved",x,y});await c("Input.dispatchMouseEvent",{type:"mousePressed",x,y,button:"left",clickCount:1});await pause(85);await c("Input.dispatchMouseEvent",{type:"mouseReleased",x,y,button:"left",clickCount:1});}
 const capture=async (file)=>{if(!file)return;const r=await c("Page.captureScreenshot",{format:"png"});await writeFile(file,Buffer.from(r.data,"base64"))};
 await capture(process.env.DEMO_SCREENSHOT);
 const box=await evaljs("(()=>{let b=document.querySelector('#lens-handle').getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}})()");
 await c("Input.dispatchMouseEvent",{type:"mousePressed",...box,button:"left",clickCount:1});
 await c("Input.dispatchMouseEvent",{type:"mouseMoved",x:box.x+60,y:box.y-35,button:"left",buttons:1});
 await pause(180);
 await c("Input.dispatchMouseEvent",{type:"mouseReleased",x:box.x+60,y:box.y-35,button:"left",clickCount:1});
 await pause(400);
 const moved=await snapshot();expect(moved.pos[0]>ready.pos[0]+.025,"Drag didn't move lens");
 await hit("[data-form=square]");await pause(400);expect((await snapshot()).form==="square","Square failed to load");
 await hit("[data-form=pill]");await pause(450);expect((await snapshot()).form==="pill","Shape state didn't change");expect((await snapshot()).geometry[0]>(await snapshot()).geometry[1],"Pill geometry wrong");
 await hit("[data-dye=ruby]");await pause(150);expect((await snapshot()).dye==="ruby","Material didn't change");
 await hit("[data-scene=night]");await pause(250);expect((await snapshot()).scene==="night","Environment didn't change");
 await capture(process.env.DEMO_NIGHT_SCREENSHOT);
 await hit("#pin");expect((await snapshot()).pinned,"Pin did not lock");
 await hit("#pin");expect(!(await snapshot()).pinned,"Unpin failed");
 await evaljs("document.querySelector('#lens-handle').focus()");const beforeKey=await snapshot();await c("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39});await c("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowRight",code:"ArrowRight",windowsVirtualKeyCode:39});await pause(100);expect((await snapshot()).pos[0]>beforeKey.pos[0],"Keyboard lens movement failed");
 await evaljs("(()=>{let el=document.querySelector('#thickness-track input');el.value=48;el.dispatchEvent(new Event('input',{bubbles:true}));})()");await pause(150);expect((await snapshot()).depth===48,"Thickness did not update");
 await hit("#reset");await pause(450);const reset=await snapshot();expect(reset.form==="circle"&&reset.dye==="clear"&&reset.scene==="paper"&&reset.depth===32&&!reset.pinned,"Reset failed");
 // A direct pointer gesture must reach both limits; reversing after a large
 // overshoot must change the value immediately rather than waiting for reentry.
 const trackBounds=await evaljs("(()=>{const r=document.querySelector('#thickness-track').getBoundingClientRect();return {x:r.x,y:r.y+r.height/2,w:r.width};})()");
 const pointer=(type,x,buttons=1)=>c("Input.dispatchMouseEvent",{type,x,y:trackBounds.y,button:"left",buttons,clickCount:1});
 const mid=trackBounds.x+trackBounds.w*.43;
 await pointer("mousePressed",mid);await pause(70);
 const farLeft=trackBounds.x-160,farRight=trackBounds.x+trackBounds.w+38;
 await pointer("mouseMoved",farLeft);await pause(400);const left=await snapshot();
 if(process.env.DEMO_TRACK_MIN){const r=await c("Page.captureScreenshot",{format:"png",clip:{x:trackBounds.x-20,y:trackBounds.y-38,width:trackBounds.w+40,height:76,scale:2}});await writeFile(process.env.DEMO_TRACK_MIN,Buffer.from(r.data,"base64"));}
 await pointer("mouseMoved",farLeft+24);await pause(120);const leftReverse=await snapshot();
 await pointer("mouseMoved",farRight);await pause(400);const right=await snapshot();
 if(process.env.DEMO_TRACK_MAX){const r=await c("Page.captureScreenshot",{format:"png",clip:{x:trackBounds.x-20,y:trackBounds.y-38,width:trackBounds.w+40,height:76,scale:2}});await writeFile(process.env.DEMO_TRACK_MAX,Buffer.from(r.data,"base64"));}
 await pointer("mouseMoved",farRight-24);await pause(120);const rightReverse=await snapshot();
 await pointer("mouseReleased",farRight-24,0);await pause(350);
 const focusBlue=()=>evaljs("(()=>{const cv=document.querySelector('#thickness-track canvas');const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(Math.abs(d[i]-106)<6&&Math.abs(d[i+1]-176)<6&&d[i+2]>249&&d[i+3]>230)n++;return n})()");
 expect(await focusBlue()===0,"Pointer activation incorrectly painted keyboard focus");
 console.log("Track drag endpoints/reversal:",left.depth,leftReverse.depth,right.depth,rightReverse.depth);
 expect(left.depth===8&&right.depth===64,"Slider failed to reach min/max");
 expect(leftReverse.depth>8&&rightReverse.depth<64,"Slider stuck after overshoot reversal");
 await hit("#reset");await pause(350);
 // Verify the accessible range still handles keyboard and the shared switch
 // renderer still toggles once per pointer activation.
 await evaljs("document.querySelector('#thickness-track input').focus()");
 await c("Input.dispatchKeyEvent",{type:"keyDown",key:"End",code:"End",windowsVirtualKeyCode:35});
 await c("Input.dispatchKeyEvent",{type:"keyUp",key:"End",code:"End",windowsVirtualKeyCode:35});
 await pause(150);expect((await snapshot()).depth===64,"Accessible range End key failed");
 expect(await focusBlue()>5,"Keyboard interaction must retain a visible focus indicator");
 await c("Input.dispatchKeyEvent",{type:"keyDown",key:"Home",code:"Home",windowsVirtualKeyCode:36});
 await c("Input.dispatchKeyEvent",{type:"keyUp",key:"Home",code:"Home",windowsVirtualKeyCode:36});
 await pause(150);expect((await snapshot()).depth===8,"Accessible range Home key failed");
 await evaljs("(()=>{const el=document.createElement('div');el.id='test-switch';el.style.cssText='position:fixed!important;left:12px;top:10px;z-index:999';document.body.append(el);window.switchValue=false;window.switchCalls=0;window.switchTest=SnellGlass.createSnellTrackControl(el,{mode:'switch',width:100,height:54,value:false,onChange(v){window.switchValue=v;window.switchCalls++}})})()");
 await hit("#test-switch");await pause(400);
 expect(await evaljs("window.switchValue===true&&window.switchCalls===1"),"Shared switch pointer toggle failed");
 await hit("#test-switch");await pause(400);
 expect(await evaljs("window.switchValue===false&&window.switchCalls===2"),"Shared switch toggled multiple times");
 await evaljs("window.switchTest.destroy();document.querySelector('#test-switch').remove()");
 await hit("#reset");await pause(350);
 const boxOf=selector=>evaljs(`(()=>{const r=document.querySelector('${selector}').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);
 const segmentDrag=async (root,from,to,field,initial,expected,cancel=false)=>{
   const a=await boxOf(from),b=await boxOf(to);
   await c("Input.dispatchMouseEvent",{type:"mousePressed",...a,button:"left",buttons:1,clickCount:1});
   await pause(250);
   await c("Input.dispatchMouseEvent",{type:"mouseMoved",x:b.x,y:b.y,button:"left",buttons:1});
   await pause(250);
   const held=await evaljs(`(()=>{const root=document.querySelector('${root}');return {held:root.dataset.liquidHeld,opacity:Number(root.querySelector('.lg-selection-optics').style.opacity),matte:Number(root.querySelector('.indicator').style.opacity),canvas:!!root.querySelector('.lg-selection-optics canvas')}})()`);
   expect(held.held==="true"&&held.canvas&&held.opacity===1&&held.matte===0,"Held selection must show one optical silhouette");
   const geometry=(await snapshot()).selections[field];
   expect(geometry.width>=geometry.restWidth*1.18&&geometry.height>=geometry.restHeight*1.22,"Held selector is too small");
   expect(geometry.radius>=geometry.restRadius&&geometry.radius<geometry.height*.34,"Held selector turned into a pill instead of preserving its corner family");
   expect((await snapshot())[field]===initial,"Selection changed before release");
   if(process.env.DEMO_SEGMENT_SCREENSHOT&&field==="form")await capture(process.env.DEMO_SEGMENT_SCREENSHOT);
   if(cancel)await c("Input.dispatchKeyEvent",{type:"keyDown",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
   await c("Input.dispatchMouseEvent",{type:"mouseReleased",...b,button:"left",buttons:0,clickCount:1});
   if(cancel)await c("Input.dispatchKeyEvent",{type:"keyUp",key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
   await pause(550);
   expect((await snapshot())[field]===expected,"Segment release/cancel selection incorrect");
   expect(await evaljs(`Number(document.querySelector('${root} .lg-selection-optics').style.opacity)<.01`),"Glass did not settle to quiet rest");
 };
 await segmentDrag("#shapes","[data-form=circle]","[data-form=square]","form","circle","square");
 await segmentDrag("#environments","[data-scene=paper]","[data-scene=night]","scene","paper","night");
 await segmentDrag("#environments","[data-scene=night]","[data-scene=paper]","scene","night","night",true);
 await evaljs("document.querySelector('[data-form=square]').focus()");
 await c("Input.dispatchKeyEvent",{type:"keyDown",key:"ArrowLeft",code:"ArrowLeft",windowsVirtualKeyCode:37});await c("Input.dispatchKeyEvent",{type:"keyUp",key:"ArrowLeft",code:"ArrowLeft",windowsVirtualKeyCode:37});
 await pause(380);expect((await snapshot()).form==="pill","Segment keyboard navigation failed");
 expect(await evaljs("getComputedStyle(document.activeElement).outlineStyle!=='none'"),"Keyboard segment navigation lost its focus indication");
 // Deliberately switch from keyboard to pointer. Browser heuristics may keep
 // :focus-visible after programmatic focus; the modality guard must override it.
 const quick=await boxOf("[data-form=square]");
 await c("Input.dispatchMouseEvent",{type:"mousePressed",...quick,button:"left",buttons:1,clickCount:1});
 await pause(35);
 expect(await evaljs("Number(document.querySelector('#shapes .lg-selection-optics').style.opacity)===0&&Number(document.querySelector('#shapes .indicator').style.opacity)===1"),"Quick press created a duplicate optical surface");
 await c("Input.dispatchMouseEvent",{type:"mouseReleased",...quick,button:"left",buttons:0,clickCount:1});
 await pause(360);
 expect(await evaljs("document.documentElement.dataset.lgInput==='pointer'&&getComputedStyle(document.querySelector('[data-form=square]')).outlineStyle==='none'"),"Pointer-selected segment drew a keyboard outline");
 await hit("#pin");await pause(150);
 expect(await evaljs("getComputedStyle(document.querySelector('#pin')).outlineStyle==='none'"),"Pointer-selected action drew a keyboard outline");
 await hit("#pin");await hit("[data-dye=amber]");await pause(140);
 expect(await evaljs("getComputedStyle(document.querySelector('[data-dye=amber]')).outlineColor!=='rgb(251, 121, 71)'"),"Pointer-selected material drew an orange focus outline");
 console.log("Focus modality and single-surface tap/lift: keyboard ring preserved, pointer rings absent, enlarged rounded geometry passed.");

 console.log("Segmented selection: lift, slide, release, cancellation, keyboard and quiet rest passed.");
 await hit("#reset");await pause(350);
 if(errors.length)throw Error(errors.join("\n"));
 console.log("Desktop: WebGL, action lenses, drag, geometry, dye, environment, pin, keyboard, thickness and reset passed.");
 await c("Emulation.setDeviceMetricsOverride",{width:390,height:844,deviceScaleFactor:1,mobile:true});await c("Page.reload");await pause(1800);
 const mobile=await evaljs("({w:innerWidth,doc:document.documentElement.scrollWidth,renderer:window.opticalDemo.snapshot().renderer,buttons:[...document.querySelectorAll('.lg-action')].map(b=>{const r=b.getBoundingClientRect();return {w:r.width,h:r.height}})})");
 expect(mobile.doc<=mobile.w+1&&mobile.renderer==="webgl"&&mobile.buttons.every(b=>b.h>=44),"Mobile layout invalid: "+JSON.stringify(mobile));
 await capture(process.env.DEMO_MOBILE_SCREENSHOT);
 if(errors.length)throw Error(errors.join("\n"));
 console.log("Mobile: width, lens initialization and touch targets passed.");
 await c("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:"reduce"}]});
 await evaljs("document.querySelector('[data-form=square]').click()");await pause(120);
 const reduced=await snapshot();expect(reduced.form==="square"&&Math.abs(reduced.geometry[2]-.23)<.001,"Reduced-motion geometry did not settle");
 console.log("Reduced motion: immediate shape transition passed.");
} finally {ws?.close();chrome.kill("SIGTERM");await pause(350);await rm(profile,{recursive:true,force:true}).catch(()=>{});}
