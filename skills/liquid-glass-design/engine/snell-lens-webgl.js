/* snell-lens-webgl.js v11 — Tier-3 WebGL1 SDF liquid-glass hero-lens engine
 *
 * Renders a continuously morphing, thick curved liquid-glass lens / orb over
 * a photo, canvas, or live video using real per-pixel Snell refraction,
 * RGB chromatic dispersion, asymmetric vertical obsidian smoke absorption,
 * zero-wireframe directional Fresnel specular glints, SDF-locked contact
 * shadows, and optional internal assistant-orb optics (horizon ribbon,
 * 6->1 merging thinking dots, and collapse flash).
 *
 * Strictly WebGL1 / GLSL ES 1.00 + ES5 JS for universal browser compatibility.
 */
(function (global) {
  "use strict";

  var REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

  var VERT_SRC = [
    "attribute vec2 aPos;",
    "void main() {",
    "  gl_Position = vec4(aPos, 0.0, 1.0);",
    "}"
  ].join("\n");

  var FRAG_SRC = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH",
    "precision highp float;",
    "#else",
    "precision mediump float;",
    "#endif",
    "",
    "uniform bool uOverlay;",
    "uniform bool uActionFinish;",
    "uniform float uDyeStrength;",
    "uniform sampler2D uBg;",
    "uniform vec2 uResolution;",      // Stage CSS width, height
    "uniform vec2 uBgSize;",          // Source image/video intrinsic width, height
    "uniform float uDpr;",            // Backing store DPR
    "uniform float uTime;",           // Seconds
    "",
    "// Background treatment",
    "uniform float uBgBlur;",         // CSS px mild bokeh blur behind glass (0 = crisp)
    "uniform float uBgExposure;",     // Multiplier (default 1.0)
    "uniform float uBgVignette;",     // 0..1 gentle edge vignette
    "",
    "// Lens geometry (CSS px, top-left origin)",
    "uniform vec2 uLensCenter;",
    "uniform vec2 uLensSize;",
    "uniform float uCornerRadius;",
    "uniform float uCornerPower;",    // 2.0 = circular pill, 2.25..2.8 = plump squircle
    "",
    "// Optical material",
    "uniform float uBevel;",          // Curved meniscus width in CSS px
    "uniform float uThickness;",      // Refraction displacement depth in CSS px
    "uniform float uIor;",            // Base refractive index (e.g. 1.52)
    "uniform float uDispersion;",     // Chromatic IOR spread (e.g. 0.085)
    "uniform float uEdgeWrap;",       // 0.0 = fold-free monotonic convex; 1.0 = steep squircle bead wrap
    "uniform float uDomeMagnify;",    // Subtle belly magnification (0..0.2)
    "uniform float uGlassBlur;",      // Internal frost blur in CSS px
    "uniform float uBlurCarry;",
    "uniform float uSaturation;",     // Color saturation boost through glass
    "uniform float uBrightness;",     // Brightness multiplier through glass
    "uniform float uBevelClear;",     // 0..1 reduces blur near curved meniscus/caps
    "",
    "// Asymmetric vertical Beer-Lambert absorption (obsidian top -> clear bottom)",
    "uniform vec3 uSmokeColor;",
    "uniform float uSmokeTopAlpha;",
    "uniform float uSmokeBottomAlpha;",
    "uniform float uSmokeSplit;",     // Vertical gradient midpoint (-0.5..0.5)
    "uniform float uEdgeDarken;",     // Subtle thickness darkening near outer wall
    "",
    "// Specular rim & shadow (zero-wireframe default: uRimFloor = 0.0)",
    "uniform float uRimStrength;",
    "uniform float uRimFloor;",
    "uniform float uShadowAlpha;",
    "uniform float uShadowBlur;",
    "uniform vec2 uShadowOffset;",
    "uniform float uChromaticRim;",   // 0..1 subtle warm/cool Fresnel fringe
    "",
    "// Optional internal assistant-orb optics",
    "uniform float uRibbonMix;",      // 0..1 resting rainbow plasma horizon ribbon
    "uniform float uRibbonIntensity;",
    "uniform float uDotsMix;",        // 0..1 orbiting 6 thinking dots
    "uniform float uDotsMerge;",      // 0..1 pulls dots inward into 1 glowing dot
    "uniform float uFlash;",          // 0..1 collapse horizontal white flash
    "",
    "// Safe power to avoid pow(0.0, n) NaNs on WebGL1 drivers",
    "float safePow(float x, float e) {",
    "  return pow(max(x, 1e-5), e);",
    "}",
    "",
    "// Continuous superellipse rounded-box SDF",
    "float sdSquircleBox(vec2 p, vec2 b, float r, float n) {",
    "  float rc = min(r, min(b.x, b.y));",
    "  vec2 q = abs(p) - b + vec2(rc);",
    "  vec2 m = max(q, 0.0);",
    "  float corner;",
    "  if (abs(n - 2.0) < 0.02) {",
    "    corner = length(m);",
    "  } else {",
    "    corner = safePow(safePow(m.x, n) + safePow(m.y, n), 1.0 / n);",
    "  }",
    "  return corner + min(max(q.x, q.y), 0.0) - rc;",
    "}",
    "",
    "// Convex Apple-style squircle meniscus height h(u) in [0, 1]",
    "float meniscusHeight(float u) {",
    "  float inv = clamp(1.0 - u, 0.0, 1.0);",
    "  return safePow(max(1.0 - inv * inv * inv, 0.0), 0.333333);",
    "}",
    "",
    "// Map top-left CSS pixel coord to object-fit:cover texture UV",
    "vec2 cssToCoverUv(vec2 pCss) {",
    "  vec2 norm = pCss / max(uResolution, vec2(1.0));",
    "  vec2 t = vec2(norm.x, 1.0 - norm.y);",
    "  float stageAspect = uResolution.x / max(uResolution.y, 1.0);",
    "  float bgAspect = uBgSize.x / max(uBgSize.y, 1.0);",
    "  vec2 scale = stageAspect > bgAspect",
    "    ? vec2(1.0, bgAspect / stageAspect)",
    "    : vec2(stageAspect / bgAspect, 1.0);",
    "  vec2 uv = (t - 0.5) * scale + 0.5;",
    "  return clamp(uv, vec2(0.002), vec2(0.998));",
    "}",
    "",
    "// Energy-conserving 9-tap circular bokeh/Gaussian sampler in CSS px",
    "vec3 sampleBgBlurred(vec2 pCss, float radiusPx) {",
    "  vec3 c0 = texture2D(uBg, cssToCoverUv(pCss)).rgb;",
    "  if (radiusPx <= 0.15) {",
    "    return c0;",
    "  }",
    "  float r = radiusPx;",
    "  float rd = r * 0.70710678;",
    "  vec3 acc = c0 * 0.22;",
    "  acc += texture2D(uBg, cssToCoverUv(pCss + vec2( r,  0.0))).rgb * 0.11;",
    "  acc += texture2D(uBg, cssToCoverUv(pCss + vec2(-r,  0.0))).rgb * 0.11;",
    "  acc += texture2D(uBg, cssToCoverUv(pCss + vec2( 0.0,  r))).rgb * 0.11;",
    "  acc += texture2D(uBg, cssToCoverUv(pCss + vec2( 0.0, -r))).rgb * 0.11;",
    "  acc += texture2D(uBg, cssToCoverUv(pCss + vec2( rd,  rd))).rgb * 0.085;",
    "  acc += texture2D(uBg, cssToCoverUv(pCss + vec2(-rd,  rd))).rgb * 0.085;",
    "  acc += texture2D(uBg, cssToCoverUv(pCss + vec2( rd, -rd))).rgb * 0.085;",
    "  acc += texture2D(uBg, cssToCoverUv(pCss + vec2(-rd, -rd))).rgb * 0.085;",
    "  return acc;",
    "}",
    "",
    "vec3 adjustSatBright(vec3 c, float sat, float bright) {",
    "  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));",
    "  return clamp(mix(vec3(luma), c, sat) * bright, 0.0, 1.0);",
    "}",
    "",
    "void main() {",
    "  vec2 pCss = vec2(gl_FragCoord.x / uDpr, uResolution.y - gl_FragCoord.y / uDpr);",
    "  vec2 halfSize = max(uLensSize * 0.5, vec2(2.0));",
    "  vec2 p = pCss - uLensCenter;",
    "",
    "  // 1. Base background outside lens",
    "  vec3 bgCol = sampleBgBlurred(pCss, uBgBlur) * uBgExposure;",
    "  vec2 vNorm = (pCss / max(uResolution, vec2(1.0))) - 0.5;",
    "  float vig = 1.0 - clamp(dot(vNorm, vNorm) * 1.4, 0.0, 1.0) * uBgVignette;",
    "  bgCol *= vig;",
    "",
    "  // 2. Soft exterior contact shadow locked to live morphing SDF",
    "  float sdShadow = sdSquircleBox(p - uShadowOffset, halfSize, uCornerRadius, uCornerPower);",
    "  float shadowFalloff = max(uShadowBlur, 1.0);",
    "  float shadowMask = (1.0 - smoothstep(-shadowFalloff * 0.25, shadowFalloff, sdShadow)) * uShadowAlpha;",
    "  vec3 sceneWithShadow = bgCol * (1.0 - shadowMask);",
    "",
    "  // 3. Lens SDF and coverage anti-aliasing",
    "  float sd = sdSquircleBox(p, halfSize, uCornerRadius, uCornerPower);",
    "  float aa = max(0.75 / uDpr, 0.5);",
    "  float lensCov = 1.0 - smoothstep(-aa, aa, sd);",
    "  if (lensCov <= 0.001) {",
    "    gl_FragColor = uOverlay ? vec4(0.0) : vec4(sceneWithShadow, 1.0);",
    "    return;",
    "  }",
    "",
    "  // 4. Outward 2D SDF gradient normal",
    "  float eps = 0.75;",
    "  float gx = sdSquircleBox(p + vec2(eps, 0.0), halfSize, uCornerRadius, uCornerPower)",
    "           - sdSquircleBox(p - vec2(eps, 0.0), halfSize, uCornerRadius, uCornerPower);",
    "  float gy = sdSquircleBox(p + vec2(0.0, eps), halfSize, uCornerRadius, uCornerPower)",
    "           - sdSquircleBox(p - vec2(0.0, eps), halfSize, uCornerRadius, uCornerPower);",
    "  vec2 n2 = normalize(vec2(gx, gy) + vec2(1e-6));",
    "",
    "  // 5. Continuous meniscus slope (no profile jumps during morph)",
    "  float distIn = max(0.0, -sd);",
    "  float minHalf = min(halfSize.x, halfSize.y);",
    "  float effBevel = clamp(uBevel, 2.0, minHalf * 0.96);",
    "  float u = clamp(distIn / effBevel, 0.0, 1.0);",
    "  float oneMinusU = 1.0 - u;",
    "  // Default monotonic fold-free convex slope (zero bow-tie inversion)",
    "  float monoSlope = 1.45 * safePow(oneMinusU, 2.15);",
    "  // Optional steep squircle bead wrap when uEdgeWrap > 0",
    "  float h0 = meniscusHeight(u);",
    "  float h1 = meniscusHeight(clamp(u + 0.025, 0.0, 1.0));",
    "  float dhdu = (h1 - h0) / 0.025;",
    "  float rimFalloff = smoothstep(0.0, 1.0, oneMinusU);",
    "  float wrapSlope = clamp(dhdu * 0.52, 0.0, 3.6) * rimFalloff;",
    "  float slope = mix(monoSlope, wrapSlope, clamp(uEdgeWrap, 0.0, 1.0));",
    "  vec3 N = normalize(vec3(n2.x * slope, n2.y * slope, 1.0));",
    "  vec3 I = vec3(0.0, 0.0, -1.0);",
    "",
    "  // 6. Snell refraction with RGB chromatic dispersion (blue bends most, red least)",
    "  float iorR = max(1.01, uIor - uDispersion * 0.55);",
    "  float iorG = max(1.01, uIor);",
    "  float iorB = max(1.01, uIor + uDispersion * 0.65);",
    "  vec3 refrR = refract(I, N, 1.0 / iorR);",
    "  vec3 refrG = refract(I, N, 1.0 / iorG);",
    "  vec3 refrB = refract(I, N, 1.0 / iorB);",
    "",
    "  // Subtle convex belly magnification + continuous curved edge bending",
    "  vec2 relNorm = p / max(halfSize, vec2(1.0));",
    "  float radialSq = clamp(dot(relNorm, relNorm), 0.0, 1.0);",
    "  vec2 domeShift = -p * uDomeMagnify * (1.0 - 0.35 * radialSq);",
    "  vec2 offR = refrR.xy * uThickness + domeShift;",
    "  vec2 offG = refrG.xy * uThickness + domeShift;",
    "  vec2 offB = refrB.xy * uThickness + domeShift;",
    "",
    "  // Keep curved rim & lower curve optically clearer than upper text band",
    "  float edgeClear = smoothstep(0.18, 0.92, oneMinusU) * uBevelClear;",
    "  float lowerClear = smoothstep(-0.15, 0.72, relNorm.y) * 0.55 * uBevelClear;",
    "  float localBlur = uBgBlur * uBlurCarry + uGlassBlur * (1.0 - clamp(edgeClear + lowerClear, 0.0, 0.88));",
    "",
    "  vec3 refrCol;",
    "  refrCol.r = sampleBgBlurred(pCss + offR, localBlur).r;",
    "  refrCol.g = sampleBgBlurred(pCss + offG, localBlur).g;",
    "  refrCol.b = sampleBgBlurred(pCss + offB, localBlur).b;",
    "  refrCol *= uBgExposure;",
    "  refrCol = adjustSatBright(refrCol, uSaturation, uBrightness);",
    "",
    "  // Subtle optical concentration / caustic lift along lower convex meniscus",
    "  float lowerCaustic = smoothstep(0.0, 0.85, n2.y) * rimFalloff * (1.0 - rimFalloff * 0.45);",
    "  refrCol += refrCol * lowerCaustic * 0.22;",
    "",
    "  // 7. Asymmetric vertical Beer-Lambert smoke absorption (obsidian top -> clear bottom)",
    "  float vGrad = smoothstep(-0.85, 0.82, relNorm.y - uSmokeSplit);",
    "  float smokeAlpha = mix(uSmokeTopAlpha, uSmokeBottomAlpha, vGrad);",
    "  float wallAbsorb = exp(-distIn / max(effBevel * 0.28, 1.8)) * uEdgeDarken;",
    "  smokeAlpha = clamp(smokeAlpha + wallAbsorb * (1.0 - smokeAlpha), 0.0, 0.96);",
    "  vec3 glassCol = mix(refrCol, uSmokeColor, smokeAlpha);",
    "",
    "  // An optional action lens transmits scene contrast through a colored medium.",
    "  // smokeColor carries the dye hue. Keep chroma even over a white background.",
    "  if (uOverlay && uActionFinish) {",
    "    float light = dot(refrCol,vec3(.2126,.7152,.0722));",
    "    float edge = exp(-distIn / (minHalf*.19));",
    "    float lip = exp(-distIn / (minHalf*.052));",
    "    float key = pow(max(0.,dot(n2,vec2(-.6,-.8))),2.);",
    "    float bounce = pow(max(0.,dot(n2,vec2(.45,.893))),3.);",
    "    float face = smoothstep(.0,.65,distIn/minHalf);",
    "    vec3 clearGlass = mix(refrCol,vec3(.944,.955,.985),.16+.36*face);",
    "    clearGlass *= 1.0 - .075*exp(-abs(distIn-minHalf*.21)/(minHalf*.16))*(.45+.55*abs(n2.x));",
    "    clearGlass += (.025+.17*key+.10*bounce)*edge + .14*lip;",
    "    vec3 dyed = uSmokeColor * (.51+.49*light) + vec3(0.,.009,.032)*light;",
    "    dyed += uSmokeColor * (.12*edge+.042*face);",
    "    dyed += vec3(.05,.15,.23)*lip*(.34+key+bounce);",
    "    dyed += vec3(.012,.028,.06) * edge * (.25 + bounce);",
    "    dyed *= 1.-.065*pow(abs(relNorm.x),3.)*(1.-lip);",
    "    glassCol = mix(clearGlass,dyed,uDyeStrength);",
    "  }",
    "  // 8. Optional resting rainbow plasma horizon ribbon (inside dark glass)",
    "  if (uRibbonMix > 0.002) {",
    "    float xN = clamp(p.x / max(halfSize.x, 1.0), -1.2, 1.2);",
    "    float envelope = max(0.0, 1.0 - xN*xN);",
    "    float phase = uTime * 2.1;",
    "    float wave = envelope * (0.083*sin(3.6*xN-phase) + 0.022*cos(5.0*xN+phase));",
    "    float y = p.y / halfSize.y - wave;",
    "    float swell = 0.85 + 0.15*cos(phase*1.3);",
    "    float width = 0.012 + 0.068 * envelope * envelope * swell;",
    "    float core = exp(-safePow(abs(y)/width, 2.0));",
    "    float halo = exp(-safePow(abs(y)/0.205, 2.0));",
    "    float flank = smoothstep(0.0, 0.88, abs(xN));",
    "    vec3 warm = mix(vec3(1.0,.66,.18),vec3(1.0,.15,.11),flank);",
    "    vec3 cool = mix(vec3(.55,.22,1.0),vec3(.08,.52,1.0),flank);",
    "    float roll = 0.16*sin(phase) - xN*0.42 + y*cos(phase);",
    "    vec3 hue = mix(warm,cool,smoothstep(-0.17,0.17,-roll));",
    "    float center = exp(-safePow(abs(xN)/.49,2.0));",
    "    vec3 ribbon = mix(hue,vec3(1.0),center)*core*(.52+center);",
    "    ribbon += hue*halo*(.16+.58*center);",
    "    ribbon += hue*exp(-abs(y)*3.5-distIn/3.0)*abs(n2.x)*.18;",
    "    glassCol += ribbon * uRibbonMix * uRibbonIntensity * (.24+.76*envelope);",
    "  }",
    "",
    "  // Six lights converge into a single source.",
    "  if (uDotsMix > 0.002) {",
    "    float mergeT = clamp(uDotsMerge, 0.0, 1.0);",
    "    float ringR = minHalf * 0.39 * (1.0 - smoothstep(0.0, 1.0, mergeT));",
    "    float dotRad = minHalf * mix(.083,.192,mergeT);",
    "    float spin = uTime * 1.85;",
    "    float glowSum = 0.0;",
    "    for (int i = 0; i < 6; i++) {",
    "      float ang = spin + float(i) * 1.04719755;",
    "      vec2 dp = vec2(cos(ang), sin(ang)) * ringR;",
    "      float dDot = length(p - dp);",
    "      float crisp = 1.0 - smoothstep(dotRad * 0.55, dotRad * 1.15, dDot);",
    "      float bloom = exp(-dDot / max(dotRad * 2.2, 4.0)) * 0.36;",
    "      glowSum += crisp + bloom;",
    "    }",
    "    float clampedGlow = min(glowSum / (1.0 + 5.0 * pow(mergeT, 6.0)), 1.85);",
    "    glassCol += vec3(0.96, 0.98, 1.0) * clampedGlow * uDotsMix;",
    "  }",
    "",
    "  // 10. Optional collapse horizontal white optical flash",
    "  if (uFlash > 0.002) {",
    "    float taper = max(0.0, 1.0-relNorm.x*relNorm.x);",
    "    float axis = abs(relNorm.y + .035*taper);",
    "    float line = exp(-safePow(axis/(.025+.145*taper*taper),2.0));",
    "    float bloom = exp(-safePow(axis/.34,2.0))*taper;",
    "    vec3 fringe = mix(vec3(.12,.69,1.),vec3(1.,.14,.3),smoothstep(-.14,.14,relNorm.y));",
    "    glassCol += uFlash * (vec3(line*(.45+1.2*taper)) + (.28+fringe*.52)*bloom);",
    "  }",
    "  // 11. Zero-wireframe directional Fresnel specular rim (zero inner bounce oval)",
    "  float ndotv = clamp(dot(N, vec3(0.0, 0.0, 1.0)), 0.0, 1.0);",
    "  float fresnel = 0.04 + 0.96 * safePow(1.0 - ndotv, 4.5);",
    "  float outerLine = exp(-safePow(distIn / 1.15, 2.0));",
    "  vec2 keyDir = normalize(vec2(-0.18, -0.98));",
    "  vec2 bounceDir = normalize(vec2(0.18, 0.98));",
    "  float topGlint = safePow(max(dot(n2, keyDir), 0.0), 3.4);",
    "  float botGlint = safePow(max(dot(n2, bounceDir), 0.0), 2.8) * 0.85;",
    "  float sideArc = safePow(abs(n2.x), 3.0) * smoothstep(-0.1, 0.85, n2.y) * 0.55;",
    "  float dirMask = uRimFloor + topGlint + botGlint + sideArc;",
    "  float rimSpec = (outerLine * 0.72 + fresnel * exp(-distIn / max(effBevel * 0.24, 3.0)) * 0.28) * dirMask * uRimStrength;",
    "  vec3 rimTint = vec3(1.0);",
    "  if (uChromaticRim > 0.001) {",
    "    float warmSide = max(0.0, -n2.x) * outerLine;",
    "    float coolSide = max(0.0, n2.x) * outerLine;",
    "    rimTint = mix(vec3(1.0), vec3(1.0 + warmSide * 0.18 - coolSide * 0.12, 1.0, 1.0 + coolSide * 0.22 - warmSide * 0.12), uChromaticRim);",
    "  }",
    "  glassCol += rimTint * clamp(rimSpec, 0.0, 1.1);",
    "",
    "  glassCol = clamp(glassCol, 0.0, 1.0);",
    "  vec3 outCol = mix(sceneWithShadow, glassCol, lensCov);",
    "  gl_FragColor = uOverlay ? vec4(glassCol*lensCov, lensCov) : vec4(outCol, 1.0);",
    "}"
  ].join("\n");

  function num(v, fallback) {
    return typeof v === "number" && isFinite(v) ? v : fallback;
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function compileShader(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(sh) || "Shader compile failed";
      gl.deleteShader(sh);
      throw new Error("SnellLensWebGL: " + log);
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    var vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    var fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      var log = gl.getProgramInfoLog(prog) || "Program link failed";
      gl.deleteProgram(prog);
      throw new Error("SnellLensWebGL: " + log);
    }
    return prog;
  }

  function isSupported() {
    if (typeof document === "undefined") return false;
    try {
      var c = document.createElement("canvas");
      var gl = c.getContext("webgl") || c.getContext("experimental-webgl");
      if (!gl) return false;
      var ext = gl.getExtension("WEBGL_lose_context");
      if (ext) ext.loseContext();
      return true;
    } catch (e) {
      return false;
    }
  }

  function create(opts) {
    opts = opts || {};
    var onFallback = typeof opts.onFallback === "function" ? opts.onFallback : null;

    if (typeof document === "undefined") {
      if (onFallback) onFallback("no-document");
      return null;
    }

    var container = opts.container || document.body;
    var createdCanvas = false;
    var canvas = opts.canvas || null;
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.className = "lg-webgl-canvas";
      Object.assign(canvas.style, {
        display: "block", width: "100%", height: "100%", pointerEvents: "none"
      });
      canvas.setAttribute("aria-hidden", "true");
      container.insertBefore(canvas, container.firstChild || null);
      createdCanvas = true;
    }

    var gl = null;
    try {
      gl = canvas.getContext("webgl", {
        alpha: !!opts.overlay,
        antialias: true,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
        preserveDrawingBuffer: !!opts.preserveDrawingBuffer
      }) || canvas.getContext("experimental-webgl");
    } catch (e) {
      gl = null;
    }

    if (!gl) {
      if (createdCanvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      if (onFallback) onFallback("webgl-unavailable");
      return null;
    }

    var program = null;
    var quadBuf = null;
    var bgTex = null;
    try {
      program = createProgram(gl, VERT_SRC, FRAG_SRC);
      quadBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW
      );
      bgTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, bgTex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      // 1x1 dark twilight fallback texel until source finishes loading
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE,
        new Uint8Array([14, 18, 30, 255])
      );
    } catch (err) {
      if (bgTex) gl.deleteTexture(bgTex);
      if (quadBuf) gl.deleteBuffer(quadBuf);
      if (program) gl.deleteProgram(program);
      if (createdCanvas && canvas.parentNode) canvas.parentNode.removeChild(canvas);
      if (onFallback) onFallback(err && err.message ? err.message : "shader-init-failed");
      return null;
    }

    gl.useProgram(program);
    var posLoc = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    var uNames = [
      "uOverlay", "uActionFinish", "uDyeStrength", "uBg", "uResolution", "uBgSize", "uDpr", "uTime",
      "uBgBlur", "uBgExposure", "uBgVignette",
      "uLensCenter", "uLensSize", "uCornerRadius", "uCornerPower",
      "uBevel", "uThickness", "uIor", "uDispersion", "uEdgeWrap", "uDomeMagnify",
      "uGlassBlur", "uBlurCarry", "uSaturation", "uBrightness", "uBevelClear",
      "uSmokeColor", "uSmokeTopAlpha", "uSmokeBottomAlpha", "uSmokeSplit", "uEdgeDarken",
      "uRimStrength", "uRimFloor", "uShadowAlpha", "uShadowBlur", "uShadowOffset", "uChromaticRim",
      "uRibbonMix", "uRibbonIntensity", "uDotsMix", "uDotsMerge", "uFlash"
    ];
    var U = {};
    for (var ui = 0; ui < uNames.length; ui++) {
      U[uNames[ui]] = gl.getUniformLocation(program, uNames[ui]);
    }
    gl.uniform1i(U.uBg, 0);
    gl.uniform1i(U.uOverlay, opts.overlay ? 1 : 0);
    gl.uniform1i(U.uActionFinish, opts.actionFinish === false ? 0 : 1);

    var state = {
      dyeStrength: num(opts.dyeStrength, 0),
      bgBlur: num(opts.bgBlur, 2.2),
      bgExposure: num(opts.bgExposure, 1.0),
      bgVignette: num(opts.bgVignette, 0.25),
      x: num(opts.x, 0),
      y: num(opts.y, 0),
      centerSpecified: opts.x != null || opts.y != null,
      width: num(opts.width, 156),
      height: num(opts.height, 92),
      radius: num(opts.radius, 46),
      cornerPower: num(opts.cornerPower, 2.25),
      bevel: num(opts.bevel, 22),
      thickness: num(opts.thickness, 28),
      ior: num(opts.ior, 1.52),
      dispersion: num(opts.dispersion, 0.085),
      edgeWrap: num(opts.edgeWrap, 0.0),
      domeMagnify: num(opts.domeMagnify, 0.08),
      blurCarry: num(opts.blurCarry, 0.55),
      glassBlur: num(opts.glassBlur, 3.0),
      saturation: num(opts.saturation, 1.45),
      brightness: num(opts.brightness, 1.08),
      bevelClear: num(opts.bevelClear, 0.85),
      smokeColor: Array.isArray(opts.smokeColor) ? opts.smokeColor.slice(0, 3) : [0.02, 0.024, 0.04],
      smokeTopAlpha: num(opts.smokeTopAlpha, 0.72),
      smokeBottomAlpha: num(opts.smokeBottomAlpha, 0.14),
      smokeSplit: num(opts.smokeSplit, 0.04),
      edgeDarken: num(opts.edgeDarken, 0.18),
      rimStrength: num(opts.rimStrength, 0.78),
      rimFloor: num(opts.rimFloor, 0.0),
      shadowAlpha: num(opts.shadowAlpha, 0.36),
      shadowBlur: num(opts.shadowBlur, 28),
      shadowOffsetX: num(opts.shadowOffsetX, 0),
      shadowOffsetY: num(opts.shadowOffsetY, 14),
      chromaticRim: num(opts.chromaticRim, 0.35),
      ribbonMix: num(opts.ribbonMix, 0.0),
      ribbonIntensity: num(opts.ribbonIntensity, 0.92),
      dotsMix: num(opts.dotsMix, 0.0),
      dotsMerge: num(opts.dotsMerge, 0.0),
      flash: num(opts.flash, 0.0),
      time: num(opts.time, 0.0)
    };

    var stageW = 1;
    var stageH = 1;
    var dpr = 1;
    var bgW = 1;
    var bgH = 1;
    var bgSource = null;
    var liveVideo = !!opts.liveVideo;
    var destroyed = false;
    var running = false;
    var rafId = 0;
    var hasPerfNow = !!(global.performance && typeof global.performance.now === "function");
    var startMs = hasPerfNow ? global.performance.now() : Date.now();
    var reducedMotion = false;
    var rmMql = null;

    function syncReducedMotion() {
      if (rmMql) reducedMotion = !!rmMql.matches;
    }
    if (global.matchMedia) {
      rmMql = global.matchMedia(REDUCED_MOTION);
      syncReducedMotion();
      if (typeof rmMql.addEventListener === "function") {
        rmMql.addEventListener("change", syncReducedMotion);
      } else if (typeof rmMql.addListener === "function") {
        rmMql.addListener(syncReducedMotion);
      }
    }

    function uploadTexture(el) {
      if (destroyed || !el) return false;
      var w = el.videoWidth || el.naturalWidth || el.width || 0;
      var h = el.videoHeight || el.naturalHeight || el.height || 0;
      if (w <= 0 || h <= 0) return false;
      try {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, bgTex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
        bgW = w;
        bgH = h;
        return true;
      } catch (err) {
        if (onFallback) onFallback("texture-upload-failed");
        return false;
      }
    }

    function setBackground(source) {
      if (destroyed || !source) return;
      if (typeof source === "string") {
        var img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = function () {
          if (destroyed) return;
          bgSource = img;
          uploadTexture(img);
          renderNow();
        };
        img.onerror = function () {
          if (onFallback) onFallback("image-load-failed");
        };
        img.src = source;
        return;
      }
      bgSource = source;
      if (source.tagName === "IMG" && !source.complete) {
        source.addEventListener("load", function onLoad() {
          source.removeEventListener("load", onLoad);
          if (destroyed) return;
          uploadTexture(source);
          renderNow();
        });
        return;
      }
      uploadTexture(source);
      renderNow();
    }

    function resize() {
      if (destroyed) return;
      var parent = canvas.parentElement || container;
      var rect = opts.overlay ? {width:parent.clientWidth, height:parent.clientHeight} : parent.getBoundingClientRect();
      stageW = Math.max(1, Math.round(rect.width || canvas.clientWidth || 1));
      stageH = Math.max(1, Math.round(rect.height || canvas.clientHeight || 1));
      var maxDpr = clamp(num(opts.maxDpr, 2), 1, 3);
      dpr = clamp(global.devicePixelRatio || 1, 1, maxDpr);
      var pxW = Math.max(1, Math.round(stageW * dpr));
      var pxH = Math.max(1, Math.round(stageH * dpr));
      if (canvas.width !== pxW || canvas.height !== pxH) {
        canvas.width = pxW;
        canvas.height = pxH;
      }
      gl.viewport(0, 0, pxW, pxH);
    }

    function renderNow() {
      if (destroyed) return;
      if (liveVideo && bgSource && bgSource.readyState >= 2) {
        uploadTexture(bgSource);
      }
      var cx = state.centerSpecified ? state.x : stageW * 0.5;
      var cy = state.centerSpecified ? state.y : stageH * 0.5;

      gl.useProgram(program);
      gl.uniform2f(U.uResolution, stageW, stageH);
      gl.uniform2f(U.uBgSize, bgW, bgH);
      gl.uniform1f(U.uDpr, dpr);
      gl.uniform1f(U.uTime, state.time);

      gl.uniform1f(U.uDyeStrength, clamp(state.dyeStrength, 0, 1));
      gl.uniform1f(U.uBgBlur, state.bgBlur);
      gl.uniform1f(U.uBgExposure, state.bgExposure);
      gl.uniform1f(U.uBgVignette, state.bgVignette);

      gl.uniform2f(U.uLensCenter, cx, cy);
      gl.uniform2f(U.uLensSize, Math.max(4, state.width), Math.max(4, state.height));
      gl.uniform1f(U.uCornerRadius, Math.max(0, state.radius));
      gl.uniform1f(U.uCornerPower, clamp(state.cornerPower, 1.5, 6.0));

      gl.uniform1f(U.uBevel, state.bevel);
      gl.uniform1f(U.uThickness, state.thickness);
      gl.uniform1f(U.uIor, state.ior);
      gl.uniform1f(U.uDispersion, state.dispersion);
      gl.uniform1f(U.uEdgeWrap, clamp(state.edgeWrap, 0, 1));
      gl.uniform1f(U.uDomeMagnify, state.domeMagnify);
      gl.uniform1f(U.uBlurCarry, state.blurCarry);
      gl.uniform1f(U.uGlassBlur, state.glassBlur);
      gl.uniform1f(U.uSaturation, state.saturation);
      gl.uniform1f(U.uBrightness, state.brightness);
      gl.uniform1f(U.uBevelClear, state.bevelClear);

      gl.uniform3f(
        U.uSmokeColor,
        state.smokeColor[0],
        state.smokeColor[1],
        state.smokeColor[2]
      );
      gl.uniform1f(U.uSmokeTopAlpha, clamp(state.smokeTopAlpha, 0, 1));
      gl.uniform1f(U.uSmokeBottomAlpha, clamp(state.smokeBottomAlpha, 0, 1));
      gl.uniform1f(U.uSmokeSplit, state.smokeSplit);
      gl.uniform1f(U.uEdgeDarken, clamp(state.edgeDarken, 0, 1));

      gl.uniform1f(U.uRimStrength, state.rimStrength);
      gl.uniform1f(U.uRimFloor, clamp(state.rimFloor, 0, 0.5));
      gl.uniform1f(U.uShadowAlpha, clamp(state.shadowAlpha, 0, 1));
      gl.uniform1f(U.uShadowBlur, Math.max(1, state.shadowBlur));
      gl.uniform2f(U.uShadowOffset, state.shadowOffsetX, state.shadowOffsetY);
      gl.uniform1f(U.uChromaticRim, clamp(state.chromaticRim, 0, 1));

      gl.uniform1f(U.uRibbonMix, clamp(state.ribbonMix, 0, 1));
      gl.uniform1f(U.uRibbonIntensity, state.ribbonIntensity);
      gl.uniform1f(U.uDotsMix, clamp(state.dotsMix, 0, 1));
      gl.uniform1f(U.uDotsMerge, clamp(state.dotsMerge, 0, 1));
      gl.uniform1f(U.uFlash, clamp(state.flash, 0, 2));

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function update(patch) {
      if (destroyed || !patch) return;
      var keys = Object.keys(patch);
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        if (k === "x" || k === "y") state.centerSpecified = true;
        if (k === "smokeColor" && Array.isArray(patch[k])) {
          state.smokeColor = patch[k].slice(0, 3);
        } else if (patch[k] !== undefined) {
          state[k] = patch[k];
        }
      }
      if (!running) renderNow();
    }

    function tick(now) {
      if (destroyed || !running) return;
      if (!reducedMotion) {
        var elapsed = hasPerfNow && typeof now === "number" ? (now - startMs) : (Date.now() - startMs);
        state.time = Math.max(0, elapsed) * 0.001;
      }
      if (typeof opts.onFrame === "function") {
        opts.onFrame(state.time, api);
      }
      renderNow();
      rafId = global.requestAnimationFrame(tick);
    }

    function start() {
      if (destroyed || running) return;
      running = true;
      rafId = global.requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function onContextLost(ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      stop();
      if (onFallback) onFallback("context-lost");
    }
    canvas.addEventListener("webglcontextlost", onContextLost, false);

    var ro = null;
    if (global.ResizeObserver) {
      ro = new global.ResizeObserver(function () {
        resize();
        renderNow();
      });
      ro.observe(canvas.parentElement || container);
    }

    var api = {
      tier: "webgl",
      canvas: canvas,
      update: update,
      setBackground: setBackground,
      setLiveVideo: function (flag) {
        liveVideo = !!flag;
      },
      resize: resize,
      renderNow: renderNow,
      start: start,
      stop: stop,
      getState: function () {
        return Object.assign({}, state, { stageW: stageW, stageH: stageH, dpr: dpr });
      },
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        stop();
        if (ro) {
          ro.disconnect();
          ro = null;
        }
        canvas.removeEventListener("webglcontextlost", onContextLost, false);
        if (rmMql) {
          if (typeof rmMql.removeEventListener === "function") {
            rmMql.removeEventListener("change", syncReducedMotion);
          } else if (typeof rmMql.removeListener === "function") {
            rmMql.removeListener(syncReducedMotion);
          }
          rmMql = null;
        }
        try {
          if (bgTex) gl.deleteTexture(bgTex);
          if (quadBuf) gl.deleteBuffer(quadBuf);
          if (program) gl.deleteProgram(program);
          var loseExt = gl.getExtension("WEBGL_lose_context");
          if (loseExt) loseExt.loseContext();
        } catch (e) {}
        if (createdCanvas && canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
      }
    };

    resize();
    if (opts.background) {
      setBackground(opts.background);
    } else {
      renderNow();
    }
    if (opts.autoStart !== false) {
      start();
    }

    return api;
  }

  var SnellLensWebGL = {
    isSupported: isSupported,
    create: create
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = SnellLensWebGL;
  }

  global.SnellLensWebGL = SnellLensWebGL;
})(typeof window !== "undefined" ? window : globalThis);
