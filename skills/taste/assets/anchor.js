// For a fixed-position coach mark mounted directly under body, outside transformed ancestors.
// Return cleanup. The caller owns focus, scrolling, target changes and dismissal.
function anchorGuide(target, panel, unavailable) {
  let frame, stopped = false
  const gap = 12, pad = 10
  const clamp = (v, hi) => Math.max(pad, Math.min(v, hi - pad))
  const schedule = () => {
    cancelAnimationFrame(frame)
    if (!stopped) frame = requestAnimationFrame(place)
  }
  function place() {
    const r = target.getBoundingClientRect()
    const W = document.documentElement.clientWidth, H = innerHeight
    if (!target.isConnected || !panel.isConnected || !r.width || !r.height ||
        r.bottom <= 0 || r.right <= 0 || r.left >= W || r.top >= H) {
      stop()
      unavailable()
      return
    }
    Object.assign(panel.style,{position:'fixed',margin:'0',maxWidth:W-2*pad+'px',
      maxHeight:H-2*pad+'px',overflow:'auto',boxSizing:'border-box'})
    const w = panel.offsetWidth, h = panel.offsetHeight
    const x = r.left+r.width/2, y = r.top+r.height/2
    let side, left = clamp(x-w/2,W-w), top = clamp(y-h/2,H-h)
    if (W-r.right >= gap+w+pad) { side='right'; left=r.right+gap }
    else if (r.left >= gap+w+pad) { side='left'; left=r.left-w-gap }
    else {
      const below = H-r.bottom-gap-pad, above = r.top-gap-pad
      if (Math.max(above,below)<72) { stop(); unavailable(); return }
      if (below>=h || below>=above) { side='bottom'; top=r.bottom+gap; panel.style.maxHeight=below+'px' }
      else { side='top'; panel.style.maxHeight=above+'px'; top=r.top-gap-panel.offsetHeight }
    }
    panel.dataset.side=side
    panel.style.left=left+'px'
    panel.style.top=top+'px'
    panel.style.setProperty('--anchor-x',clamp(x-left,w)+'px')
    panel.style.setProperty('--anchor-y',clamp(y-top,panel.offsetHeight)+'px')
  }
  const observer = new ResizeObserver(schedule)
  observer.observe(target)
  observer.observe(panel)
  addEventListener('scroll',schedule,true)
  addEventListener('resize',schedule)
  function stop(){
    stopped=true
    cancelAnimationFrame(frame)
    observer.disconnect()
    removeEventListener('scroll',schedule,true)
    removeEventListener('resize',schedule)
  }
  place()
  return stop
}
