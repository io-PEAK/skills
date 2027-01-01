() => {
  const counts = {}, examples = {};
  const report = (issue, el, detail) => {
    counts[issue] = (counts[issue] || 0) + 1;
    const list = examples[issue] ??= [];
    if (list.length < 12) {
      const r = el.getBoundingClientRect();
      list.push({tag: el.localName, role: el.getAttribute('role'), x: Math.round(r.x), y: Math.round(r.y), detail});
    }
  };
  const root = document.scrollingElement || document.documentElement;
  if (root.scrollWidth > root.clientWidth + 1) report('pageOverflow', root, root.scrollWidth - root.clientWidth);
  for (const el of document.querySelectorAll('body *')) {
    if (!(el instanceof HTMLElement)) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.right <= 0 || r.left >= innerWidth || r.bottom <= 0 || r.top >= innerHeight) continue;
    const style = getComputedStyle(el);
    if (style.visibility !== 'visible' || style.opacity === '0') continue;
    if (r.width <= 2 && r.height <= 2 && style.clip !== "auto" && el.tabIndex < 0) continue;
    const control = el.matches('button, select, input, textarea, [role=button], [role=option], [role=combobox]');
    const text = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    const own = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ').trim();
    if (/\s[·|]\s/.test(own)) report('reviewMetadataSeparator',el,'check whether layout or prose communicates the relationship')
    if (el.matches('button,[role=button]') && /^(acknowledged|approved|deleted|completed)$/i.test(el.innerText.trim()))
      report('reviewCompletedCommand',el,'is there still a valid action?')
    if (own && (style.textTransform === 'uppercase' || /^[A-Z][A-Z &]{4,}$/.test(own)))
      report('reviewCaps', el, 'verify ordinary labels use sentence case');
    if (el.matches('button,[role=button]') && !el.matches('[aria-busy=true]') &&
        /^(acknowledge|approve|decline|delete|save|confirm|resolve|dismiss)\b/i.test(el.innerText.trim().replace(/^[✓✔☑]\s*/,'')) &&
        (el.querySelector('svg,img,i,[data-icon]') || /[✓✔☑]/.test(el.innerText)))
      report('reviewCommandIcon', el, 'compare with text only');
    if (el.matches('[data-taste-bar]')) {
      const fill = el.querySelector('[data-taste-fill]');
      const ratio = Number(el.dataset.tasteBar);
      if (ratio > 0 && (!fill || Math.abs(fill.getBoundingClientRect().width - ratio*r.width)>1.5 ||
          getComputedStyle(fill).opacity === '0' || getComputedStyle(fill).visibility !== 'visible'))
        report('reviewBar', el, 'check nonzero fill against track');
    }
    if (el.matches('[role=tooltip]') && document.querySelector('dialog[open],[aria-modal=true]') &&
        !el.closest('dialog[open],[aria-modal=true]')) report('reviewStrayTooltip',el,'check active layer');
    const size = parseFloat(style.fontSize);
    if ((text || control) && size < 14) report('reviewType', el, size);
    if (r.width <= 2 && r.height <= 2 && style.overflow === 'hidden') continue;
    if (el.matches('select') && !el.multiple && el.size <= 1) report('inspectPopup', el, {appearance:style.appearance,hint:'open in real browser; appearance:none on trigger does not style the option popup'});
    if (control && style.boxShadow.includes('inset')) report('reviewInset', el, style.boxShadow);
    if (text && el.clientWidth && /hidden|clip/.test(style.overflowX) && el.scrollWidth > el.clientWidth + 1) report('checkTruncation', el, el.scrollWidth - el.clientWidth);
    if (control && style.transitionProperty === 'all' && parseFloat(style.transitionDuration) > 0) report('reviewTransition', el, style.transitionDuration);
  }
  // Heading-prefix review uses rendered geometry, not CSS class names. Real metadata
  // above a title is still a candidate. This is intentionally a review flag, since
  // breadcrumbs, labels, existing layouts and overlapping columns need human judgment.
  const headings = 'h1,h2,h3,h4,h5,h6,[role=heading]';
  const visible = el => {
    const r = el.getBoundingClientRect(), css = getComputedStyle(el);
    return r.width > 2 && r.height > 2 && r.right > 0 && r.left < innerWidth &&
      r.bottom > 0 && r.top < innerHeight && css.visibility === 'visible' &&
      css.display !== 'none' && Number(css.opacity) > 0 &&
      !el.closest('[hidden], [aria-hidden=true]');
  };
  const exclusion = 'nav,[role=navigation],label,legend,button,input,select,textarea,[role=button],[role=status],[role=alert],time,[role=tooltip]';
  for (const h of document.querySelectorAll(headings)) {
    if (!visible(h)) continue;
    const hr = h.getBoundingClientRect(), hs = parseFloat(getComputedStyle(h).fontSize);
    let branch = h;
    const found = new Set();
    for (let level = 0; branch && branch.parentElement && level < 3; level++, branch = branch.parentElement) {
      const parent = branch.parentElement;
      if (parent.matches('body,html,main')) break;
      for (let sib = branch.previousElementSibling, i = 0; sib && i < 5; sib = sib.previousElementSibling, i++) {
        if (sib.matches(exclusion) || sib.querySelector(headings)) continue;
        const nodes = [sib, ...sib.querySelectorAll('p,span,small,div')];
        for (const el of nodes) {
          if (!(el instanceof HTMLElement) || found.has(el) || !visible(el) ||
              el.closest(exclusion) || el.matches(headings) || el.querySelector(headings)) continue;
          const content = (el.innerText || '').trim();
          if (!content || content.length > 130 || content.split(/\s+/).length > 18) continue;
          // Suppress duplicate wrapper/child reports for the same ink.
          if ([...el.children].some(child => child instanceof HTMLElement && visible(child) &&
              (child.innerText || '').trim() === content)) continue;
          const r = el.getBoundingClientRect(), fs = parseFloat(getComputedStyle(el).fontSize);
          let textR = r;
          try {
            const range = document.createRange(); range.selectNodeContents(el);
            const b = range.getBoundingClientRect(); if (b.width && b.height) textR = b;
          } catch {}
          const gap = hr.top - textR.bottom;
          if (fs > hs * 0.80 || gap < -3 || gap > Math.max(48, Math.min(100, hs * 1.1))) continue;
          const xOverlap = Math.min(hr.right,textR.right)-Math.max(hr.left,textR.left);
          if (xOverlap <= 0 && Math.abs(hr.left-textR.left)>24) continue;
          found.add(el);
          report('reviewHeadingPrefix', el, {heading:h.localName, font:Math.round(fs), headingFont:Math.round(hs),
            gap:Math.round(gap), hint:'inspect small preceding line; move useful facts below or beside the heading'});
        }
      }
    }
  }
  // Craft candidates are review hints, not automatic aesthetic verdicts.
  const isOnscreen = el => {
    const r = el.getBoundingClientRect(), css = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth &&
      r.bottom > 0 && r.top < innerHeight && css.visibility === 'visible' &&
      css.display !== 'none' && Number(css.opacity)>0 && !el.closest('[hidden]');
  };
  const diffuseShadow = value => {
    if (!value || value === 'none') return false;
    // Computed colors may contain commas, so split only separators outside parentheses.
    return value.split(/,(?![^()]*\))/).some(sh => {
      const lengths = [...sh.matchAll(/(-?(?:\d*\.)?\d+)px/g)].map(m=>Number(m[1]));
      return lengths.length >= 3 && lengths[2] > 3;
    });
  };
  const fields='input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=hidden]):not([type=button]):not([type=submit]),textarea,[role=textbox],[role=combobox]';
  const feedback = new Set(document.querySelectorAll('[data-taste-feedback="inline-error"],[data-taste-feedback="inline-success"]'));
  for (const el of document.querySelectorAll(fields)) {
    if (!isOnscreen(el)) continue;
    const css=getComputedStyle(el);
    const parents=[el];
    // Some component libraries draw a focus shadow on a wrapper.
    if(el.parentElement && el.parentElement.children.length <= 3 &&
       el.parentElement.getBoundingClientRect().height <= el.getBoundingClientRect().height+18)
      parents.push(el.parentElement);
    if(parents.some(p=>diffuseShadow(getComputedStyle(p).boxShadow) ||
      /drop-shadow\(/.test(getComputedStyle(p).filter)))
      report('reviewFieldGlow',el,'inspect diffuse focus/rest shadow, use a crisp visible outline');
    const errors=(el.getAttribute('aria-errormessage')||'').split(/\s+/);
    if(el.getAttribute('aria-invalid')==='true') {
      for(const id of (el.getAttribute('aria-describedby')||'').split(/\s+/)) {
        const node=document.getElementById(id);
        if(node?.matches('[role=alert],[data-taste-feedback],.error,.field-error,.error-message')) errors.push(id);
      }
    }
    for(const id of errors) {const node=document.getElementById(id);if(node)feedback.add(node)}
  }
  for(const el of feedback) {
    if(!isOnscreen(el)) continue;
    const css=getComputedStyle(el);
    const bg=css.backgroundColor;
    const hasBg=bg!=='transparent' && !/rgba\([^)]*,\s*0(?:\.0+)?\)$/.test(bg);
    const hasBorder=['Top','Right','Bottom','Left'].some(side=>parseFloat(css['border'+side+'Width'])>0 && css['border'+side+'Style']!=='none');
    if(hasBg || hasBorder || css.backgroundImage!=='none' || css.boxShadow!=='none')
      report('reviewBoxedInlineFeedback',el,'inline feedback should be unboxed semantic text');
  }
  for (const el of document.querySelectorAll('[role=alert],[role=status],[data-taste-feedback]')) {
    if (!isOnscreen(el) || el.closest('[data-taste-diagnostics]')) continue;
    const text=el.textContent||'';
    if(/\b(?:TypeError|ReferenceError|SyntaxError|ECONNREFUSED|ETIMEDOUT|SQLSTATE|UnhandledPromiseRejection)\b|\b(?:stack trace|Traceback \(most recent call last\)|at [\w.]+ \([^)]*:\d+:\d+\))/i.test(text))
      report('reviewRawTechnicalError',el,'translate internal failure into a user-facing consequence and recovery');
  }
  for(const el of document.querySelectorAll('button,a[href],[role=button],[role=tab],[role=menuitem],[role=combobox],[aria-haspopup],[data-taste-icon-label]')) {
    if(!isOnscreen(el)) continue;
    const icons=[...el.querySelectorAll('svg,[data-icon],img')].filter(icon=>isOnscreen(icon) &&
      !icon.parentElement?.closest('svg,[data-icon]'));
    if(icons.length!==1) continue; // multiple adornments need visual review
    const icon=icons[0], ir=icon.getBoundingClientRect();
    if(ir.width>40 || ir.height>40) continue; // not thumbnails/artwork
    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const rects=[];
    for(let n=walker.nextNode();n;n=walker.nextNode()){
      if(!n.textContent.trim() || n.parentElement.closest('svg,[data-icon],[aria-hidden=true]')) continue;
      if(!isOnscreen(n.parentElement)) continue;
      const range=document.createRange();range.selectNodeContents(n);
      for(const r of range.getClientRects()) if(r.width>0&&r.height>0) rects.push(r);
    }
    if(!rects.length)continue;
    const top=Math.min(...rects.map(r=>r.top)),bottom=Math.max(...rects.map(r=>r.bottom));
    const left=Math.min(...rects.map(r=>r.left)),right=Math.max(...rects.map(r=>r.right));
    const fs=parseFloat(getComputedStyle(el).fontSize);
    if(bottom-top>fs*1.6) continue; // multiline may intentionally align first line
    if(ir.right>left+2 && ir.left<right-2) continue; // stacked icon or overlapping artwork
    const cr=el.getBoundingClientRect();
    const trailing=ir.left>=right-2, edge=trailing?cr.right-ir.right:ir.left-cr.left;
    const labelInset=trailing?left-cr.left:cr.right-right;
    const css=getComputedStyle(el);
    const pad=parseFloat(trailing?css.paddingRight:css.paddingLeft)||0;
    if (labelInset>=8 && edge+1<Math.min(labelInset*.5,Math.max(4,pad*.65))) {
      report('reviewIconEdgeInset',el,{edgeInset:Math.round(edge*10)/10,labelInset:Math.round(labelInset*10)/10,
        hint:'inspect the icon ink and match the intended content insets; a different inset may be deliberate'});
    }
    let iconY=ir.top+ir.height/2;
    if(icon instanceof SVGGraphicsElement)try{
      const b=icon.getBBox(),matrix=icon.getScreenCTM();
      if(matrix && b.width>0 && b.height>0)
        iconY=new DOMPoint(b.x+b.width/2,b.y+b.height/2).matrixTransform(matrix).y;
    }catch{}
    const delta=iconY-(top+bottom)/2;
    if(Math.abs(delta)>3.5) report('reviewIconLabelAlignment',el,{delta:Math.round(delta*10)/10,
      hint:'inspect SVG ink, text range and visual centering; multiline or unusual icons may be intentional'});
  }
  const failures = {};
  for (const name of ['pageOverflow','inspectPopup']) if (counts[name]) failures[name] = counts[name];
  const reject = (key, node) => {
    report(key, node, node.type || node.localName);
    failures[key] = counts[key];
  };
  for (const el of document.querySelectorAll('body *')) {
    if (!(el instanceof HTMLElement)) continue;
    const r = el.getBoundingClientRect(), css = getComputedStyle(el);
    if (!r.width || !r.height || css.visibility !== 'visible' || css.opacity === '0' ||
        (r.width <= 2 && r.height <= 2 && css.overflow === 'hidden')) continue;
    if (el.matches('input') && (el.list || ['date','month','week','time','datetime-local','color','file'].includes(el.type)))
      reject('browserPicker',el);
    if (el.matches('input:is([type=checkbox],[type=radio],[type=range])') && css.appearance !== 'none')
      report('reviewAppearance',el,css.appearance);
    if (el.title.trim()) reject('nativeTooltip',el);
    if (el.matches('button,a[href],[role=button]') && !el.innerText.trim() && !el.querySelector('img[alt]')) {
      if (!el.ariaLabel && !el.hasAttribute('aria-labelledby')) reject('missingName',el);
      else report('verifyTooltip',el,'hover and focus');
    }
    if (el.matches('[role=tooltip],[role=listbox],[role=menu],dialog[open]') &&
        (r.left < -1 || r.right > innerWidth+1 || r.top < -1 || r.bottom > innerHeight+1))
      report('checkOverlay',el,'outside viewport');
  }
  return {failures, viewport:[innerWidth,innerHeight], counts, examples};
}
