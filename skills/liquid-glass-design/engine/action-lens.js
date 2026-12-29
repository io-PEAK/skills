// For a small number of actions over an axis-aligned, fully visible image or canvas.
// Use one shared renderer for a large collection. The native button owns input.
window.attachActionLens = function attachActionLens(button, source, options = {}) {
  const host = document.createElement('span')
  host.setAttribute('aria-hidden','true')
  host.className = 'lg-action-optics'
  button.prepend(host)
  const dye = options.dye
  const plate = document.createElement('canvas')
  const ctx = plate.getContext('2d')
  let failed = false
  const lens = SnellLensWebGL.create({
    container: host, overlay: true, autoStart: false,
    dyeStrength: dye ? 1 : 0, smokeColor: dye || [1,1,1],
    bgBlur: 0, bgVignette: 0, glassBlur: 0.7, edgeWrap: .24,
    cornerPower: 2, dispersion: .019, domeMagnify: .095,
    rimStrength: dye ? .13 : .62, rimFloor: dye ? 0 : .18,
    chromaticRim: 0, brightness: 1, saturation: 1.06,
    onFallback() {
      failed = true
      button.classList.remove('has-action-lens')
    }
  })
  if (!lens) {
    host.remove()
    return null
  }

  const pad = 6
  let width, height
  function syncSize() {
    if (failed || !width || !height) return
    const reach = parseFloat(button.style.getPropertyValue('--lg-reach')) || 0
    const h = height - 2*pad + 2*reach
    lens.update({
      width: width - 2*pad + 2*reach, height: h, radius: h/2,
      bevel: h*.38, thickness: h*.62
    })
  }
  // Use layout pixels for a common tilted presentation plane.
  function bounds(node) {
    if (!options.scene) return node.getBoundingClientRect()
    let left = 0, top = 0
    const width = node.offsetWidth, height = node.offsetHeight
    for (; node && node !== options.scene; node = node.offsetParent) {
      left += node.offsetLeft
      top += node.offsetTop
    }
    return {left,top,width,height}
  }
  function refresh() {
    const box = bounds(host)
    const image = bounds(source)
    if (!box.width || !image.width || !image.height) return
    width = box.width
    height = box.height
    const dpr = Math.min(2,window.devicePixelRatio || 1)
    plate.width = Math.round(width*dpr)
    plate.height = Math.round(height*dpr)
    ctx.scale(dpr,dpr)
    ctx.fillStyle = '#fff'
    ctx.fillRect(0,0,width,height)
    ctx.filter = 'blur(' + (height*.054*dpr) + 'px)'
    ctx.drawImage(source,image.left-box.left,image.top-box.top,image.width,image.height)
    lens.resize()
    lens.setBackground(plate)
    syncSize()
    if (!failed) button.classList.add('has-action-lens')
  }
  const observer = new ResizeObserver(refresh)
  observer.observe(host)
  observer.observe(source)
  refresh()
  return {
    refresh, syncSize,
    destroy() {
      observer.disconnect()
      button.classList.remove('has-action-lens')
      lens.destroy()
      host.remove()
    }
  }
}
