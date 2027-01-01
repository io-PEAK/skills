// Pixel Loom: index-native raster drawing & compositing, browser and Node.
export const TRANSPARENT=255;
export const TAU=Math.PI*2;
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const mod=(n,m)=>((n%m)+m)%m;
export function rng(seed=1){let s=seed>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
export const hash=(x,y,seed=1)=>{let n=Math.imul(x+seed*71,374761393)+Math.imul(y+seed*17,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
export const ordered=(x,y,amount)=>bayer[mod(y,4)*4+mod(x,4)]<amount*16;
export class Raster{
 constructor(w,h,fill=TRANSPARENT){if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1)throw Error('invalid raster dimensions');this.w=w;this.h=h;this.p=new Uint8Array(w*h);this.p.fill(fill);}
 clone(){let q=new Raster(this.w,this.h);q.p.set(this.p);return q;}
 at(x,y){x=Math.round(x);y=Math.round(y);return x>=0&&y>=0&&x<this.w&&y<this.h?this.p[y*this.w+x]:TRANSPARENT;}
 dot(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.p[y*this.w+x]=c;}
 rect(x,y,w,h,c){x=Math.round(x);y=Math.round(y);w=Math.round(w);h=Math.round(h);let l=Math.max(0,x),r=Math.min(this.w,x+w);if(r<=l||h<=0)return;for(let j=Math.max(0,y);j<Math.min(this.h,y+h);j++)this.p.fill(c,j*this.w+l,j*this.w+r);}
 line(x0,y0,x1,y1,c,thick=1){x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);const dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1;let e=dx+dy;for(;;){if(thick===1)this.dot(x0,y0,c);else this.rect(x0-(thick>>1),y0-(thick>>1),thick,thick,c);if(x0===x1&&y0===y1)break;let e2=e*2;if(e2>=dy){e+=dy;x0+=sx;}if(e2<=dx){e+=dx;y0+=sy;}}}
 path(points,c,thick=1){for(let i=1;i<points.length;i++)this.line(...points[i-1],...points[i],c,thick);}
 polygon(pts,c){let ys=pts.map(p=>p[1]);for(let y=Math.max(0,Math.ceil(Math.min(...ys)));y<=Math.min(this.h-1,Math.floor(Math.max(...ys)));y++){let xs=[];for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[j],[d,e]=pts[i];if((b<=y&&e>y)||(e<=y&&b>y))xs.push(a+(y-b)*(d-a)/(e-b));}xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)this.rect(Math.ceil(xs[i]),y,Math.floor(xs[i+1])-Math.ceil(xs[i])+1,1,c);}}
 ellipse(cx,cy,rx,ry,c){for(let y=Math.ceil(cy-ry);y<=Math.floor(cy+ry);y++){let a=rx*Math.sqrt(Math.max(0,1-((y-cy)/ry)**2));this.rect(Math.ceil(cx-a),y,Math.floor(cx+a)-Math.ceil(cx-a)+1,1,c);}}
 texture(mask,c,fn){if(mask.w!==this.w||mask.h!==this.h)throw Error('mask dimensions differ');for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(mask.at(x,y)!==TRANSPARENT&&fn(x,y))this.dot(x,y,c);}
 stamp(layer,ox=0,oy=0,mask=null){if(mask&&(mask.w!==this.w||mask.h!==this.h))throw Error('mask dimensions differ');for(let y=0;y<layer.h;y++)for(let x=0;x<layer.w;x++){let i=layer.at(x,y);if(i!==TRANSPARENT&&(!mask||mask.at(x+ox,y+oy)!==TRANSPARENT))this.dot(x+ox,y+oy,i);}return this;}
 rgba(palette){let out=new Uint8ClampedArray(this.p.length*4);for(let i=0;i<this.p.length;i++){let s=this.p[i];if(s===TRANSPARENT)continue;let c=palette[s];if(!c)throw Error('unmapped palette index '+s);out.set([c[0],c[1],c[2],255],4*i);}return out;}
}
export const layer=(w,h,draw)=>{let r=new Raster(w,h);draw(r);return r;};
export function palette(hex){if(hex.length<2||hex.length>254)throw Error('expected 2–254 colors');return hex.map(v=>{let s=v.replace('#','');if(!/^[0-9a-f]{6}$/i.test(s))throw Error('invalid color '+v);return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16));});}
export function composite(w,h,layers){let p=new Raster(w,h);for(let l of layers)p.stamp(l);return p;}
export function phase(time,period){return mod(time,period)/period;}
export function cycleIndex(length,time,period,offset=0){return Math.floor(phase(time+offset,period)*length);}
export function reflection({target,source,mask,horizon,period,time,remap,stretch=1.7,amplitude=3,seed=5}){
 const p=phase(time,period)*TAU;for(let y=horizon;y<target.h;y++){let d=y-horizon,sy=Math.max(0,Math.round(horizon-1-d/stretch));for(let x=0;x<target.w;x++){
  if(mask.at(x,y)===TRANSPARENT)continue;
  let wave=Math.round(Math.sin(p*2+d*.38+x*.031)*amplitude*(.35+d/target.h)+Math.sin(p-d*.14+x*.12)*1.3);
  let i=source.at(clamp(x+wave,0,source.w-1),sy);let v=remap[i];
  if(v!==undefined&&v!==TRANSPARENT&&hash(x>>2,y,seed)<.78-d*.002)target.dot(x,y,v);
 }}
}
export function rain({target,time,period,count,seed,colors,region=null,dx=35,dy=220,len=3}){
 const gen=rng(seed);const t=phase(time,period);for(let i=0;i<count;i++){let x0=gen()*target.w,y0=gen()*target.h,k=1+Math.floor(gen()*2),off=gen();let q=t*k+off;let y=Math.floor(mod(y0+target.h*q,target.h));let x=Math.floor(mod(x0+y*dx/Math.max(1,dy),target.w));if(!region||region.at(x,y)!==TRANSPARENT)target.line(x,y,x+Math.sign(dx),y+len+(k-1)*2,colors[i%colors.length]);}
}

// Shared clock for a falling object and the receiving surface's response.
export function contactState(time,period,{cycles=1,impact=0,fall=.25,response=.5}={}){
 const interval=period/cycles;
 if(!Number.isFinite(period)||period<=0||!Number.isInteger(cycles)||cycles<1||
    !Number.isFinite(impact)||!Number.isFinite(time)||!Number.isFinite(fall)||!Number.isFinite(response)||
    fall<=0||response<0||fall+response>interval+1e-9)throw Error('invalid contact schedule');
 // Snap only floating-point noise so equivalent loop times select the same stage.
 const local=mod(Math.round(mod(mod(time,period)-impact,interval)*1e9)/1e9,interval);
 if(local<response)return {kind:'response',progress:local/response};
 if(local>=interval-fall)return {kind:'fall',progress:(local-interval+fall)/fall};
 return {kind:'rest',progress:0};
}
export function rainContact({target,time,period,event,airMask,surfaceMask,dropColor,rippleColors,maxRadius=5,tail=.10}){
 if(![event.from,event.to].every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite))||!airMask||!surfaceMask||
    [airMask,surfaceMask].some(m=>m.w!==target.w||m.h!==target.h)||
    !Array.isArray(rippleColors)||!rippleColors.length||!Number.isFinite(maxRadius)||maxRadius<1||!Number.isFinite(tail)||tail<=0||tail>1)
    throw Error('invalid contact geometry');
 const state=contactState(time,period,event),[x,y]=event.to;
 const paint=(draw,mask)=>{
  const dot=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(mask.at(x,y)!==TRANSPARENT)target.dot(x,y,c);};
  draw({dot,line(...args){Raster.prototype.line.call(this,...args);}});
 };
 if(state.kind==='fall'){
  const at=p=>event.from.map((v,i)=>v+(event.to[i]-v)*p);
  paint(r=>r.line(...at(Math.max(0,state.progress-tail)),...at(state.progress),dropColor),airMask);
 }else if(state.kind==='response'){
  const p=state.progress,c=rippleColors[Math.min(rippleColors.length-1,Math.floor(p*rippleColors.length))];
  const radius=Math.floor(p*maxRadius);
  paint(r=>{
   if(radius===0){r.dot(x,y,c);if(p<.12)r.dot(x,y-1,c);return;}
   const half=Math.max(1,Math.floor(radius*.55));
   r.line(x-radius,y,x-radius+half,y,c);r.line(x+radius-half,y,x+radius,y,c);
   if(radius>=3){r.line(x-half,y-1,x+half,y-1,c);if(p<.8)r.dot(x,y+1,c);}
  },surfaceMask);
 }
 return state;
}
