/* Playwright: page.evaluate(source, {button:'#go',group:'#busy',label:'#copy',spinner:'#ring',previous:idle})
   Run once per settled phase. Supply selectors or elements. Values in CSS px. */
({button, group, label, spinner, previous, centered = true, tolerance = 1.5, edgeIcon = null, edge = "end", expectedInset = null}) => {
  const get = x => typeof x === 'string' ? document.querySelector(x) : x
  const box = x => {
    const el = get(x)
    if (!el) throw Error('Missing control part')
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height || getComputedStyle(el).visibility !== 'visible') throw Error('Hidden control part')
    return {x:r.left+r.width/2, y:r.top+r.height/2, width:r.width, height:r.height}
  }
  const b=box(button), g=box(group), l=box(label), flags=[], delta={}
  function check(name, value) {
    delta[name] = Math.round(value*100)/100
    if (Math.abs(value)>tolerance) flags.push(name)
  }
  if (centered) {
    check('groupX',g.x-b.x)
    check('groupY',g.y-b.y)
  }
  if (previous) {
    check('widthShift',b.width-previous.button.width)
    check('heightShift',b.height-previous.button.height)
  }
  if (edgeIcon) {
    const element=get(edgeIcon), control=get(button);
    if (!element || !control) throw Error('Missing edge icon or control');
    const r=element.getBoundingClientRect(), cr=control.getBoundingClientRect(), css=getComputedStyle(control);
    if(!r.width||!r.height)throw Error('Hidden edge icon');
    const right=(edge==='end')===(css.direction!=='rtl');
    let inkLeft=r.left,inkRight=r.right;
    if(element instanceof SVGGraphicsElement)try {
      const b=element.getBBox(),m=element.getScreenCTM();
      if(m&&b.width>0&&b.height>0){
        const xs=[[b.x,b.y],[b.x+b.width,b.y],[b.x,b.y+b.height],[b.x+b.width,b.y+b.height]].map(([x,y])=>new DOMPoint(x,y).matrixTransform(m).x);
        inkLeft=Math.min(...xs);inkRight=Math.max(...xs);
      }
    }catch{}
    const inset=right?cr.right-inkRight:inkLeft-cr.left;
    const target=expectedInset===null?(parseFloat(right?css.paddingRight:css.paddingLeft)||0):Number(expectedInset);
    delta.edgeInsetMeasured=Math.round(inset*100)/100;
    delta.edgeInsetExpected=target;
    if(inset+tolerance<target)flags.push('edgeInset');
  }
  if (spinner) {
    const s=box(spinner)
    check('spinnerBoxY',s.y-l.y)
    const el=get(label), style=getComputedStyle(el)
    const ctx=document.createElement('canvas').getContext('2d')
    if (ctx && el.textContent.trim() && l.height <= parseFloat(style.fontSize)*1.8) {
      ctx.font=style.font || [style.fontStyle,style.fontWeight,style.fontSize,style.fontFamily].join(' ')
      const m=ctx.measureText(el.textContent.trim())
      const inkOffset=(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent-m.actualBoundingBoxAscent+m.actualBoundingBoxDescent)/2
      if (Number.isFinite(inkOffset)) check('estimatedInkY',s.y-l.y-inkOffset)
    }
  }
  return {button:b,delta,flags}
}
