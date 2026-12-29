// Optional motion for ordinary actions and disclosures. Load after snell-glass.js.
window.GlassMotion = (() => {
  // Retarget without dropping velocity. The callback receives a scalar, including overshoot.
  function spring(render, initial = 0) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    let value = initial, target = initial, velocity = 0
    let frame = 0, lastTime = 0, pressing = false, destroyed = false

    function finish() {
      cancelAnimationFrame(frame)
      frame = 0
      velocity = 0
      value = target
      render(value)
    }

    function step(now) {
      frame = 0
      let remaining = Math.min(.064, Math.max(0, (now-lastTime)/1000))
      lastTime = now
      const frequency = pressing ? 46 : 23
      const damping = pressing ? 1 : .72
      while (remaining > 0) {
        const dt = Math.min(remaining, 1/180)
        const acceleration = frequency**2*(target-value) - 2*damping*frequency*velocity
        velocity += acceleration*dt
        value += velocity*dt
        remaining -= dt
      }
      if (Math.abs(target-value) < .001 && Math.abs(velocity) < .03) return finish()
      frame = requestAnimationFrame(step)
      render(value)
    }

    function motionChanged() {
      if (reduce.matches) finish()
    }
    reduce.addEventListener('change', motionChanged)
    render(initial)
    return {
      to(next, {press = false, immediate = false} = {}) {
        if (destroyed || !Number.isFinite(next)) return
        target = next
        pressing = press
        if (immediate || reduce.matches) return finish()
        if (!frame) {
          lastTime = performance.now()
          frame = requestAnimationFrame(step)
        }
      },
      destroy() {
        destroyed = true
        cancelAnimationFrame(frame)
        reduce.removeEventListener('change', motionChanged)
      }
    }
  }

  // One document-wide modality guard, shared by all glass controls. Explicit
  // focus() after pointerdown can match :focus-visible in several browsers.
  // Keep focus and keyboard semantics; only change how the focus cue is drawn.
  const modalityOwners = new WeakMap()
  function installFocusModality(doc = document) {
    let owner=modalityOwners.get(doc)
    if(!owner){
      const root=doc.documentElement
      const previous=root.getAttribute('data-lg-input')
      const events=new AbortController()
      doc.addEventListener('pointerdown',()=>{root.dataset.lgInput='pointer'},{capture:true,signal:events.signal})
      doc.addEventListener('keydown',e=>{
        if(e.metaKey||e.altKey||e.ctrlKey||e.isComposing||['Shift','Control','Alt','Meta'].includes(e.key))return
        root.dataset.lgInput='keyboard'
      },{capture:true,signal:events.signal})
      owner={count:0,events,root,previous}
      modalityOwners.set(doc,owner)
    }
    owner.count++
    let released=false
    return ()=>{
      if(released)return
      released=true
      if(--owner.count===0){
        owner.events.abort()
        if(owner.previous===null)owner.root.removeAttribute('data-lg-input')
        else owner.root.setAttribute('data-lg-input',owner.previous)
        modalityOwners.delete(doc)
      }
    }
  }

  // A fixed native button owns activation. Its decorative child changes size.
  function action(button, {rim, grow = 2, compress = 1.5} = {}) {
    const face = button.querySelector(':scope > .lg-surface')
    if (!face) throw new Error('GlassMotion.action requires a direct .lg-surface child')
    const releaseModality=installFocusModality(button.ownerDocument)
    const events = new AbortController()
    const fine = matchMedia('(any-hover: hover) and (any-pointer: fine)')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)')
    const previous = button.style.getPropertyValue('--lg-reach')
    let hovered = false, pointer = null, key = null
    let pressedAt = 0, releaseTimer = 0
    const disabled = () => button.matches(':disabled,[aria-disabled="true"]')
    const motion = spring(amount => {
      const reach = amount * (amount < 0 ? compress : grow)
      button.style.setProperty('--lg-reach', reach.toFixed(2)+'px')
      rim?.syncSize()
    })
    function update() {
      const down = pointer !== null || key !== null
      const still = disabled() || reduce.matches
      motion.to(still ? 0 : down ? -1 : hovered ? 1 : 0, {press: down, immediate: still})
    }
    function press() {
      clearTimeout(releaseTimer)
      pressedAt = performance.now()
      update()
    }
    function release() {
      // Keep even a one-frame tap visible. Activation remains native and immediate.
      const remaining = 65 - (performance.now() - pressedAt)
      if (remaining > 0 && !reduce.matches) releaseTimer = setTimeout(update, remaining)
      else update()
    }
    function reset() {
      clearTimeout(releaseTimer)
      pointer = key = null
      hovered = false
      update()
    }
    function listen(node, type, callback) {
      node.addEventListener(type, callback, {signal: events.signal, capture: true})
    }
    listen(button, 'pointerenter', event => {
      hovered = event.pointerType !== 'touch' && fine.matches
      update()
    })
    listen(button, 'pointerleave', event => {
      if (event.pointerType === 'touch' && pointer === null) return
      hovered = false
      pointer = null
      update()
    })
    listen(button, 'pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || disabled()) return
      pointer = event.pointerId
      press()
    })
    for (const type of ['pointerup','pointercancel','lostpointercapture']) {
      listen(window, type, event => {
        if (pointer !== event.pointerId) return
        pointer = null
        if (type === 'pointerup') release()
        else reset()
      })
    }
    listen(button, 'keydown', event => {
      if (event.repeat || disabled() || !['Enter',' '].includes(event.key)) return
      key = event.key
      press()
    })
    listen(button, 'keyup', event => {
      if (event.key === key) {
        key = null
        release()
      }
    })
    listen(button, 'blur', reset)
    listen(window, 'blur', event => { if (event.target === window) reset() })
    listen(reduce, 'change', reset)
    const observer = new MutationObserver(reset)
    observer.observe(button, {attributes:true, attributeFilter:['disabled','aria-disabled']})
    return {
      destroy() {
        clearTimeout(releaseTimer)
        events.abort()
        observer.disconnect()
        motion.destroy()
        releaseModality()
        if (previous) button.style.setProperty('--lg-reach', previous)
        else button.style.removeProperty('--lg-reach')
        rim?.syncSize()
      }
    }
  }
  return {action, spring, installFocusModality}
})()
