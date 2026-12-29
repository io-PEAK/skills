// Geometry uses CSS pixels. The renderer owns backing-store scaling.
function assistantFrame(w, h, {
  open=0, thinking=0, merge=0, flash=0,
  x=w<760 ? .5 : .68, y=w<760 ? .51 : .576
}={}) {
  const available = 2*w*Math.min(x,1-x)-12;
  const width = Math.min(w*(w<760 ? .91 : .60), Math.max(400,h*1.07), available);
  const height = Math.min(Math.max(122,width*.26),h*.85,width*.68);
  const compact = height*1.32;
  return {
    x:w*x, y:h*y, width:compact+(width-compact)*open, height,
    radius:height*(.49-.17*open), cornerPower:2.25,
    bevel:height*.23, thickness:height*.32, dispersion:.035,
    bgBlur:Math.min(4,height*.019), blurCarry:.05, glassBlur:.22,
    domeMagnify:.045, saturation:1.08, brightness:.95,
    smokeColor:[.008,.012,.018], smokeTopAlpha:.86+.06*open,
    smokeBottomAlpha:.095, smokeSplit:.17, shadowAlpha:.16,
    rimStrength:.81-.58*open, rimFloor:.14*(1-open),
    ribbonMix:(1-thinking)*(1-open)**4, ribbonIntensity:1,
    dotsMix:thinking*(1-open), dotsMerge:merge, flash
  };
}

function assistantMotion(mode, elapsed, from=0, reduced=false) {
  const clamp = x => Math.max(0, Math.min(1,x));
  const t = reduced ? 10000 : elapsed;
  const p = clamp(t/430)-1;
  const stretch = 1+(1.65*p+.65)*p*p;
  const state = {open:0, thinking:0, merge:0, flash:0, reveal:1};
  if (mode === 'prompt') state.open = from + (1-from)*stretch;
  if (mode === 'closing' || mode === 'thinking') {
    const progress = clamp((t-75)/335);
    state.open = from*(1-progress)**2*(1+2*progress);
    if (mode === 'closing' && !reduced) {
      state.flash = Math.exp(-(((t-274)/82)**2))*from;
    } else if (mode === 'thinking') {
      state.thinking = clamp((t-80)/190);
      state.merge = clamp((t-1550)/420);
    }
  }
  if (mode === 'reply') {
    state.open = stretch;
    state.thinking = 1-clamp(t/160);
    state.merge = 1;
    state.reveal = clamp((t-265)/560);
  }
  return state;
}
