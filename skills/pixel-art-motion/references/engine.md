# Engine guide

`assets/engine.mjs` runs with Node ESM or in browser modules. A Raster has integer width and height, with an 8-bit indexed pixel buffer `p`. Index 255 is transparent. Other indices map to exact RGB entries in the scene palette; this prevents accidental subpixel antialiasing and uncontrolled color interpolation. `Raster#dot/rect/line/path/polygon/ellipse` author pixels and clip to bounds. Masks are transparent except at included pixels. `stamp(layer,ox,oy,mask)` composites the layer into the destination at integer offset. `texture(mask,color,predicate)` confines a procedural mark to a region. `rgba(colors)` yields real RGBA for Canvas or export.

Scene anatomy:

```js
import { Raster, layer, palette, composite, phase, TAU } from '../assets/engine.mjs';
export const W = 320, H = 200, PERIOD = 4;
export const colors = palette(['#121d30','#40566a','#e7b87b']);
const base = layer(W,H,r=>r.rect(0,0,W,H,0));
export const staticLayers={base};
export function render(time, options={}) {
  const r=base.clone();
  const p=phase(time,PERIOD)*TAU;
  r.dot(160+Math.round(Math.sin(p)*10),100,2);
  return r;
}
```

This intentionally tiny example demonstrates an interface, not artwork. Implement actual authored composition and meaningful distinct layers. `reflection` samples an above-water source into a target with mask and palette role remap, finite horizontal displacement, and periodic phase; adapt to the geometry and material. For editable assets, preserve clean transparent PNGs or pixel cels, then convert to palette indices only after inspecting thin detail and alpha edges. `scripts/render.mjs OUT SCENE` dynamically imports the scene module in `examples`. The included renderer assumes a scene fully opaque after compositing. For transparent sprites, export RGBA frames and GIF transparency or a sprite sheet instead of flattening to PPM.

Export scripts use FFmpeg locally without cloud or API. The renderer accepts an example name or explicit scene module, optional --fps N, --gif-scale N, and --mp4-scale N. Dimensions and palette are scene-owned; the exact period must contain an integer number of frames. It decodes its exported GIF, compares the native-grid RGB pixels with the source frames, and reports seam change as a diagnostic rather than a score. For original assets, scripts/import-indexed.mjs accepts IMAGE PALETTE_JSON OUTPUT_DIR W H and optional --filter point|area, --crop x,y,w,h, --alpha N. Inspect its preview; it never assumes the subject or palette. The MP4 is silent and a convenience format, while PNG/indexed GIF and Canvas preserve the actual palette. Nearest integer enlargement keeps crisp pixels. Do not use H.264's lossy output as evidence of exact source palette equality. The web preview is built into a single offline file with bundled modules and works without a host. For integrations, import the engine and scene directly, set Canvas dimensions to W/H, use `ImageData` from rgba, update quantized render frames with elapsed time, pause offscreen, honor reduced motion and dispose listeners/animation frames on unmount. Use a different scene for every genuinely different subject.

## Causal contact helper

contactState(time, period, event) returns fall/response/rest stages on a recurring shared clock. event has integer cycles per common period, impact time in seconds (first landing modulo interval), fall and response durations in seconds; they must fit one interval. At impact the fall ends and response begins. rainContact({target,time,period,event,airMask,surfaceMask,dropColor,rippleColors,maxRadius,tail}) also requires event.from and event.to XY points, target-sized visible-air and receiving-surface masks, indexed palette colors from bright contact to subdued ring, and radius in logical pixels. Tail is the visible fraction of the path. Every drawn pixel is clipped; omit occluded destination events or choose the correct visible surface. Use event progress to drive more specific effects such as local reflection distortion or dust settling; don't use water rings on unrelated materials. See Last light and contact tests.
Last light accepts ambient:false to isolate contact effects, or contacts:false to isolate the front weather pass; rain:false disables both.
