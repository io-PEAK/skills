/*
Evaluate this function in the browser with {selector:"#panel", event:"click", ms:400}.
Then perform the REAL click, Escape/key, or pointer event using browser automation.
Await window.__tasteMotionTrace in that page. The returned samples describe
geometry, opacity, transform, rendered presence, computed colors, node identity,
selected semantics and active animations, not visual taste or accessibility.
Optional watch:["#indicator","#panel"] captures up to eight other selectors.
Root/body palette is sampled together with them. Repeated matching input events
are timestamped so rapid reversals can be reviewed. It never clicks, delays or modifies UI.
For closing, select the same animated panel (not the button), phase:'exit'. Optional phase:'entry' or 'exit' returns a diagnostic evidence summary. If sampling misses a frame, inspect the playback/timeline rather than treating a warning as proof.
*/
({selector, event = 'click', ms = 400, key = null, watch = [], phase = null}) => {
  if (typeof selector !== 'string' || !selector.trim()) throw Error('selector required');
  ms = Math.max(80, Math.min(2000, Number(ms) || 400));
  let raf = 0, timer = 0;
  window.__tasteMotionCancel?.();
  if (!Array.isArray(watch) || watch.some(x=>typeof x!=='string'||!x.trim()) || watch.length>8) throw Error('watch must contain up to eight selectors');
  // Reject invalid selectors while arming, not after a click.
  document.querySelector(selector); watch.forEach(sel=>document.querySelector(sel));
  let finish, started = false, done = false, samples = [], events = [], t0 = 0;
  const ids = new WeakMap(); let nextId = 0;
  const identity = el => {if(!ids.has(el))ids.set(el,++nextId);return ids.get(el)};
  const paints = css => ({backgroundColor:css.backgroundColor, color:css.color,
    borderColor:css.borderTopColor, outlineColor:css.outlineColor, colorScheme:css.colorScheme});
  const round = n => Math.round(n*100)/100;
  const read = sel => {
    const el = document.querySelector(sel);
    if (!el) return {mounted:false, visible:false};
    const s = getComputedStyle(el), r = el.getBoundingClientRect();
    let effectiveOpacity=1, ancestorVisible=true;
    for(let a=el;a;a=a.parentElement) {
      const css=getComputedStyle(a);
      effectiveOpacity *= Number(css.opacity);
      if(css.display==='none'||css.visibility==='hidden')ancestorVisible=false;
    }
    return {mounted:true, node:identity(el),
      visible:!!(r.width && r.height && ancestorVisible && effectiveOpacity>0),
      opacity:+s.opacity, effectiveOpacity:round(effectiveOpacity), transform:s.transform, clipPath:s.clipPath, filter:s.filter,
      ...paints(s), selected:el.getAttribute('aria-selected'), pressed:el.getAttribute('aria-pressed'),
      current:el.getAttribute('aria-current'), checked:typeof el.checked==='boolean'?el.checked:null,
      width:round(r.width), height:round(r.height), x:round(r.x), y:round(r.y),
      animating:el.getAnimations().filter(a=>a.playState==='running').length};
  };
  const frame = t => ({
    t:round(t), ...read(selector),
    root:paints(getComputedStyle(document.documentElement)),
    body:document.body?paints(getComputedStyle(document.body)):null,
    watch:watch.map(sel=>({selector:sel,...read(sel)}))
  });
  const settle = reason => {
    if (done) return;
    done = true; clearTimeout(timer); cancelAnimationFrame(raf);
    window.removeEventListener(event,start,true);
    let evidence=null;
    if(phase==='exit'||phase==='entry'){
      const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
      const first=samples[0],last=samples.at(-1);
      const changed=(a,b)=>a&&b&&(['effectiveOpacity','x','y','width','height'].some(k=>Math.abs((a[k]??0)-(b[k]??0))>.02)||
        ['transform','clipPath','filter'].some(k=>a[k]!==b[k]));
      // Inspect watched layers too: the panel may fade with a separate scrim,
      // but its own visible exit is still required if it animated in.
      const baseline=phase==='exit'?first:last;
      const intermediate=!!baseline&&samples.slice(1,-1).some(f=>f.visible&&changed(f,baseline));
      const expectedEndpoints=phase==='exit'?!!first?.visible&&!last?.visible:!first?.visible&&!!last?.visible;
      const flag=reducedMotion?'reduced-motion':reason!=='sampled'?'incomplete-trace':!expectedEndpoints?'endpoints-not-observed':!intermediate?'no-intermediate-paint':'intermediate-paint-observed';
      evidence={phase, reducedMotion, expectedEndpoints, intermediate, flag};
    }
    finish({selector,event,reason,samples,events,evidence});
    if(window.__tasteMotionCancel===cancel) delete window.__tasteMotionCancel;
  };
  const cancel=()=>settle('cancelled');
  function start(e) {
    if(key !== null && e.key !== key) return;
    if(started){events.push(round(performance.now()-t0));return}
    started=true; clearTimeout(timer);
    samples.push(frame(0)); // capture before event handlers change state
    t0=performance.now(); events.push(0);
    function sample(now) {
      const elapsed=now-t0;
      samples.push(frame(elapsed));
      if(elapsed>=ms) settle('sampled');
      else raf=requestAnimationFrame(sample);
    }
    raf=requestAnimationFrame(sample);
    // If the tab becomes hidden, don't leave the observer hanging.
    timer=setTimeout(()=>settle('frames throttled'),ms+1200);
  }
  window.__tasteMotionTrace=new Promise(resolve=>finish=resolve);
  window.__tasteMotionCancel=cancel;
  window.addEventListener(event,start,true);
  timer=setTimeout(()=>settle('event not observed'),5000);
  return {armed:true, selector,event,ms};
}
