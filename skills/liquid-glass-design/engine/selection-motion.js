// Optional shared-selection gesture controller. Load after SnellGlass,
// SnellLensWebGL and GlassMotion. The actual buttons own their semantics.
window.createLiquidSelection = function createLiquidSelection(root, options = {}) {
  const indicator = root.querySelector(options.indicator || '.indicator')
  const buttons = [...root.querySelectorAll(options.items || 'button')]
  if (!indicator || buttons.length < 2) throw Error('Liquid selection requires an indicator and peer buttons')
  const releaseModality = GlassMotion.installFocusModality(root.ownerDocument)
  const events = new AbortController()
  const listen = (node, type, fn) => node.addEventListener(type, fn, {signal: events.signal})
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const transparency = matchMedia('(prefers-reduced-transparency: reduce)')
  const rail = SnellGlass.createDualSpringIndicator(indicator, {axis: 'x'})
  const pad = 22
  let selected = buttons.find(b => b.getAttribute('aria-pressed') === 'true') || buttons[0]
  let drag = null, lift = 0, lifted = false, holdTimer = 0, frame = 0, destroyed = false, lens = null
  const optics = document.createElement('span')
  optics.className = 'lg-selection-optics'
  optics.setAttribute('aria-hidden', 'true')
  Object.assign(optics.style, {position:'absolute', inset:-pad+'px', zIndex:'0', opacity:'0', pointerEvents:'none'})
  indicator.insertAdjacentElement('afterend', optics)
  const plate = document.createElement('canvas')
  const ctx = plate.getContext('2d')
  function itemBox(button) {
    return {left:button.offsetLeft+1, right:button.offsetLeft+button.offsetWidth-1}
  }
  function center(button) { const r=itemBox(button); return (r.left+r.right)/2 }
  function nearest(x) {
    return buttons.reduce((best,b) => Math.abs(center(b)-x)<Math.abs(center(best)-x)?b:best,buttons[0])
  }
  function requestPaint() { if (!frame && !destroyed) frame=requestAnimationFrame(paint) }
  function paint() {
    frame=0
    const amount=Math.max(0,Math.min(1,lift))
    const box=indicator.getBoundingClientRect(), host=optics.getBoundingClientRect()
    const useOptics=!!lens&&!transparency.matches
    // A tap never creates the optical lens. A hold owns a single visual
    // surface until it has completely settled; do not crossfade two shapes.
    if(!drag && lifted && amount<.012)lifted=false
    const showing=lifted&&useOptics
    optics.style.opacity=showing?'1':'0'
    indicator.style.opacity=showing?'0':'1'
    root.dataset.liquidHeld=drag&&lifted?'true':'false'
    if(!useOptics){
      indicator.style.borderRadius=''
      return
    }
    if (!showing || !box.width || !box.height) return
    // Preserve the actual resting rounded-rectangle silhouette. A capsule
    // is not always a pill. Its dimensions and radius expand together.
    const baseRadius=parseFloat(getComputedStyle(indicator).borderRadius)||9
    const width=box.width+amount*Math.max(22,box.width*.23)
    const height=box.height*(1+amount*.30)
    const radius=Math.min(width/2,height/2,baseRadius*(1+amount*.30))
    lens.update({x:box.left-host.left+box.width/2,y:box.top-host.top+box.height/2,
      width,height,radius,bevel:height*.30,thickness:height*.48,
      smokeColor:[.40,.43,.40],
      smokeTopAlpha:.56*(1-amount)+.025*amount,
      smokeBottomAlpha:.37*(1-amount)})
  }
  const pickUp=GlassMotion.spring(v=>{lift=v;requestPaint()},0)
  function beginLift(){
    clearTimeout(holdTimer);holdTimer=0
    if(!drag||lifted)return
    lifted=true
    pickUp.to(1,{press:true})
    requestPaint()
  }

  function drawPlate() {
    const w=optics.clientWidth,h=optics.clientHeight
    if (!w || !h || !ctx) return
    const dpr=Math.min(devicePixelRatio||1,2)
    plate.width=Math.round(w*dpr);plate.height=Math.round(h*dpr)
    ctx.scale(dpr,dpr)
    const style=getComputedStyle(root)
    // Match the actual track and its nearest opaque ancestor, avoiding
    // any dependency on a particular app's panel class or decorative imagery.
    let background=style.backgroundColor
    for(let node=root.parentElement;node;node=node.parentElement){
      const color=getComputedStyle(node).backgroundColor
      if(color!=='rgba(0, 0, 0, 0)'&&color!=='transparent'){background=color;break}
    }
    ctx.fillStyle=background;ctx.fillRect(0,0,w,h)
    ctx.fillStyle=style.backgroundColor
    ctx.beginPath();ctx.roundRect(pad,pad,root.clientWidth,root.clientHeight,parseFloat(style.borderRadius)||12);ctx.fill()
    ctx.strokeStyle=style.borderTopColor;ctx.lineWidth=parseFloat(style.borderTopWidth)||0
    if(ctx.lineWidth)ctx.stroke()
    lens?.resize();lens?.setBackground(plate);requestPaint()
  }
  lens=SnellGlass.createWebGLLens({container:optics,overlay:true,actionFinish:false,autoStart:false,maxDpr:1.5,
    bgBlur:0,bgVignette:0,glassBlur:.5,edgeWrap:.16,dispersion:.022,domeMagnify:.08,
    rimStrength:.94,rimFloor:.075,chromaticRim:.04,brightness:1.12,saturation:1,
    smokeTopAlpha:.025,smokeBottomAlpha:0,edgeDarken:.035,shadowAlpha:.16,onFallback(){optics.style.opacity='0'}})
  if(!lens)root.dataset.optics='fallback'
  function move(button, immediate=false) {
    const r=itemBox(button);rail.moveTo(r.left,r.right,{immediate});requestPaint()
  }
  function sync(button=selected, immediate=false) {
    if (!buttons.includes(button)) return
    selected=button
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
    move(button,immediate)
  }
  function commit(button) {
    const changed=button!==selected
    sync(button)
    if(changed)options.onSelect?.(button)
  }
  function positionFromEvent(e) { return e.clientX-root.getBoundingClientRect().left }
  function down(e) {
    const button=e.target.closest(options.items||'button')
    if(!buttons.includes(button)||e.button!==0||drag||button.disabled)return
    e.preventDefault()
    button.focus({preventScroll:true})
    const x=positionFromEvent(e), base=center(button)
    drag={id:e.pointerId, origin:x, offset:x-base, center:base, lastX:x, lastT:performance.now(), target:button, moved:false}
    try{root.setPointerCapture(e.pointerId)}catch{}
    // A quick press/tap animates only the resting square/rectangle.
    // A genuine hold (or movement beyond slop) picks up one optical surface.
    move(button)
    if(lifted)pickUp.to(1,{press:true})
    else {
      clearTimeout(holdTimer)
      holdTimer=setTimeout(beginLift,options.holdMs??135)
    }
    requestPaint()
  }
  function motion(e) {
    if(drag?.id!==e.pointerId)return
    const x=positionFromEvent(e), now=performance.now()
    if(Math.abs(x-drag.origin)>=3)drag.moved=true
    if(!drag.moved)return
    beginLift()
    const first=center(buttons[0]),last=center(buttons[buttons.length-1])
    const current=Math.max(first,Math.min(last,x-drag.offset))
    const candidate=nearest(current),r=itemBox(candidate)
    // Width follows the local option, with restrained velocity-driven stretch.
    const speed=(x-drag.lastX)/Math.max(8,now-drag.lastT)
    const stretch=reduced.matches?0:Math.min(7,Math.abs(speed)*2)
    const width=r.right-r.left+stretch
    drag.center=current;drag.target=candidate;drag.lastX=x;drag.lastT=now
    const start=Math.max(3,Math.min(root.clientWidth-width-3,current-width/2))
    rail.moveTo(start,start+width,{immediate:true})
    root.dataset.liquidPreview=String(buttons.indexOf(candidate))
    requestPaint()
  }
  function finish(e,cancelled=false) {
    if(!drag || (e&&drag.id!==e.pointerId))return
    const old=drag
    clearTimeout(holdTimer);holdTimer=0
    drag=null;delete root.dataset.liquidPreview;root.dataset.liquidHeld='false'
    try{if(root.hasPointerCapture(old.id))root.releasePointerCapture(old.id)}catch{}
    if(cancelled)move(selected)
    else commit(old.target)
    if(lifted)pickUp.to(0);requestPaint()
  }
  listen(root,'pointerdown',down)
  listen(root,'pointermove',motion)
  listen(root,'pointerup',e=>finish(e))
  listen(root,'pointercancel',e=>finish(e,true))
  listen(root,'lostpointercapture',e=>finish(e,true))
  listen(window,'blur',()=>finish(null,true))
  listen(root,'click',e=>{
    // Pointer releases are owned by the gesture above. Keyboard/AT click
    // remains native, so the component still works without dragging.
    const b=e.target.closest(options.items||'button')
    if(e.detail===0&&buttons.includes(b)&&!b.disabled)commit(b)
  })
  listen(root,'keydown',e=>{
    if(e.key==='Escape'){finish(null,true);return}
    let index=buttons.indexOf(selected)
    if(e.key==='ArrowLeft')index=Math.max(0,index-1)
    else if(e.key==='ArrowRight')index=Math.min(buttons.length-1,index+1)
    else if(e.key==='Home')index=0
    else if(e.key==='End')index=buttons.length-1
    else return
    e.preventDefault()
    const b=buttons[index];if(!b.disabled){b.focus({preventScroll:true});commit(b)}
  })
  listen(transparency,'change',requestPaint)
  const resize=new ResizeObserver(()=>{drawPlate();if(!drag)move(selected,true)})
  resize.observe(root)
  // Observe only travel-bound changes; paint also updates opacity.
  let lastBounds=''
  const geometryObserver=new MutationObserver(()=>{
    const bounds=indicator.style.transform+'|'+indicator.style.width
    if(bounds!==lastBounds){lastBounds=bounds;requestPaint()}
  })
  geometryObserver.observe(indicator,{attributes:true,attributeFilter:['style']})
  sync(selected,true);drawPlate()
  return {
    sync,
    getState(){
      const box=indicator.getBoundingClientRect()
      const optical=lens?.getState()
      return {lifted, lift:Math.max(0,Math.min(1,lift)),restWidth:box.width,restHeight:box.height,
        restRadius:parseFloat(getComputedStyle(indicator).borderRadius)||9,
        width:optical?.width,height:optical?.height,radius:optical?.radius}
    },
    destroy(){
      if(destroyed)return;destroyed=true;clearTimeout(holdTimer)
      if(drag){try{if(root.hasPointerCapture(drag.id))root.releasePointerCapture(drag.id)}catch{}}
      events.abort();releaseModality();resize.disconnect();geometryObserver.disconnect();cancelAnimationFrame(frame)
      pickUp.destroy();rail.destroy();lens?.destroy();optics.remove()
      indicator.style.removeProperty('opacity');indicator.style.removeProperty('border-radius');delete root.dataset.liquidHeld;delete root.dataset.liquidPreview;delete root.dataset.optics
    }
  }
}
