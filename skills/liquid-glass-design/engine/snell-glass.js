/* snell-glass.js v11 — Optical liquid-glass engine (morph contract, zero-wireframe dark rims, Tier-2 clone & Tier-3 WebGL bridge) */
/*!
 * snell-glass.js
 * Zero-dependency optical refraction, Snell's Law lens engine,
 * concentric corner math, gesture arbitration FSM, and dual-spring physics.
 *
 * Browser:
 * <script src="engine/snell-glass.js"></script>
 *
 * CommonJS:
 * const SnellGlass = require("./snell-glass.js");
 */
(function (global) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";
  var XLINK_NS = "http://www.w3.org/1999/xlink";
  var REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
  var svgInstanceId = 0;

  /* -----------------------------------------------------------------------
   * 1. Geometry
   * -------------------------------------------------------------------- */

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(a, b, x) {
    var t = clamp((x - a) / (b - a || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function concentricRadius(outerRadius, padding, minRadius) {
    return Math.max(
      minRadius == null ? 6 : minRadius,
      Math.round(outerRadius - padding),
    );
  }

  function recommendedCornerRadius(w, h) {
    var minDim = Math.min(w, h);
    var aspect = Math.max(w, h) / Math.max(1, minDim);

    if (aspect > 3 && minDim <= 44) {
      return Math.round(minDim * 0.27);
    }

    if (minDim > 100) {
      return Math.max(16, Math.min(24, Math.round(minDim * 0.1)));
    }

    return Math.round(minDim / 2);
  }

  function sdRoundedBox(px, py, hw, hh, radius) {
    var r = Math.min(radius, hw, hh);
    var qx = Math.abs(px) - (hw - r);
    var qy = Math.abs(py) - (hh - r);

    return (
      Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
      Math.min(Math.max(qx, qy), 0) -
      r
    );
  }

  function validNumber(value, fallback, min, max) {
    var n = Number(value);
    if (!Number.isFinite(n)) n = fallback;
    if (min != null) n = Math.max(min, n);
    if (max != null) n = Math.min(max, n);
    return n;
  }

  function getReducedMotionQuery() {
    return global.matchMedia ? global.matchMedia(REDUCED_MOTION) : null;
  }

  /* -----------------------------------------------------------------------
   * 2. Optical physics
   * -------------------------------------------------------------------- */

  function convexSquircleProfile(u) {
    var uc = clamp(u, 0.004, 1);
    var oneMinus = 1 - uc;
    var p4 = Math.pow(oneMinus, 4);
    var inside = Math.max(1e-6, 1 - p4);

    return {
      h: Math.pow(inside, 0.25),
      slope: Math.pow(oneMinus, 3) / Math.pow(inside, 0.75),
    };
  }

  function snellDeflection(slope, ior, thicknessPx) {
    var safeIor = Math.max(1.0001, ior || 1.52);
    var theta1 = Math.min(1.26, Math.atan(Math.max(0, slope)));
    var sinTheta2 = clamp(Math.sin(theta1) / safeIor, 0, 0.995);
    var theta2 = Math.asin(sinTheta2);

    return thicknessPx * Math.tan(Math.max(0, theta1 - theta2));
  }

  function buildSnellLensMaps(w, h, opts) {
    opts = opts || {};

    if (typeof document === "undefined") {
      throw new Error("buildSnellLensMaps requires a browser canvas.");
    }

    var width = Math.max(4, Math.round(validNumber(w, 4, 4)));
    var height = Math.max(4, Math.round(validNumber(h, 4, 4)));
    var hw = width / 2;
    var hh = height / 2;
    var minDim = Math.min(width, height);
    var aspect = Math.max(width, height) / minDim;

    var isPillProfile = opts.profile === "pill";
    var profile = isPillProfile
      ? "rim"
      : opts.profile ||
        (aspect <= 1.5 && minDim <= 120
          ? "dome"
          : aspect > 3 || minDim > 100
            ? "prism"
            : "rim");
    var rawLighting = opts.lighting;
    var lighting =
      rawLighting === "vertical" || rawLighting === "diagonal"
        ? rawLighting
        : isPillProfile
          ? "vertical"
          : "diagonal";
    var isVerticalLighting = lighting === "vertical";

    var radius = Math.min(
      opts.radius != null
        ? validNumber(opts.radius, recommendedCornerRadius(width, height), 0)
        : recommendedCornerRadius(width, height),
      hw,
      hh,
    );

    var bevel =
      opts.bevel != null
        ? validNumber(opts.bevel, 8, 1)
        : isPillProfile
          ? clamp(minDim * 0.36, 6, 18)
          : profile === "prism"
            ? clamp(minDim * 0.24, 10, 34)
            : clamp(minDim * 0.42, 6, 36);

    var ior = validNumber(opts.ior, 1.52, 1.0001, 3);
    var dispersion = validNumber(opts.dispersion, 0.055, 0, 1);
    var thickness =
      opts.thickness != null
        ? validNumber(opts.thickness, 10, 0)
        : profile === "dome"
          ? minDim * 0.34
          : profile === "prism"
            ? bevel * 1.35
            : bevel * 0.85;

    var strengthX = validNumber(opts.strengthX, 1);
    var strengthY = validNumber(opts.strengthY, 1);
    strengthY *= validNumber(opts.safariVerticalBoost, 1, 0, 10);

    // Default 45 deg (diagonal) places primary peak at top-left matching CSS 135deg.
    // Vertical lighting (90 deg, compact toolbar pills/circles) places peaks at top/bottom
    // (270/90 deg) matching CSS 180deg, with completely quiet left/right flanks (0/180 deg).
    var defaultAngle = isVerticalLighting ? 90 : 45;
    var angle = (validNumber(opts.lightAngleDeg, defaultAngle) * Math.PI) / 180;

    var lx = Math.cos(angle);
    var ly = Math.sin(angle);
    var darkScene = !!opts.darkScene;
    var specDpr = validNumber(opts.dpr, 1, 1, 2);
    var specW = Math.max(4, Math.round(width * specDpr));
    var specH = Math.max(4, Math.round(height * specDpr));
    var dipolePower = validNumber(
      opts.dipolePower,
      isVerticalLighting ? 2.8 : 2.4,
      0.5,
      8,
    );
    var isMorphing = opts.morphMode === "raf" || opts.morphMode === "canvas";
    var rimFloor = validNumber(
      opts.rimFloor,
      isVerticalLighting || darkScene ? 0 : 0.05,
      0,
      0.5,
    );
    var bevelFloor = validNumber(
      opts.bevelFloor,
      isVerticalLighting || darkScene ? 0 : 0.06,
      0,
      0.5,
    );
    var bounceFloor = validNumber(
      opts.bounceFloor,
      isVerticalLighting || darkScene ? 0 : 0.04,
      0,
      0.5,
    );
    var innerBounceEnabled =
      opts.innerBounce != null
        ? !!opts.innerBounce
        : !(isPillProfile || darkScene || isMorphing);
    var chromaticRim = !!opts.chromaticRim;
    var isAiryWeight = opts.weight !== "standard";
    var rimAlphaScale = validNumber(
      opts.rimAlphaScale,
      isAiryWeight ? (darkScene ? 0.62 : 0.52) : 1,
      0,
      2,
    );
    var innerBevelScale = validNumber(
      opts.innerBevelScale,
      isAiryWeight ? 0.42 : 1,
      0,
      2,
    );
    var lightEdgeContrast = validNumber(
      opts.lightEdgeContrast,
      isAiryWeight ? 0.85 : 1,
      0,
      2,
    );
    var cornerDampingEnabled = opts.cornerDamping !== false;
    var cornerDampingStrength =
      typeof opts.cornerDamping === "number"
        ? validNumber(opts.cornerDamping, 0.28, 0, 0.85)
        : 0.28;
    var cornerTightness =
      radius > 0
        ? clamp((bevel - radius * 0.85) / Math.max(1, bevel), 0, 0.65)
        : 0;

    var mapCanvas = document.createElement("canvas");
    var specCanvas = opts.specCanvas || document.createElement("canvas");

    mapCanvas.width = width;
    mapCanvas.height = height;
    specCanvas.width = specW;
    specCanvas.height = specH;

    var mapCtx = mapCanvas.getContext("2d");
    var specCtx = specCanvas.getContext("2d");

    if (!mapCtx || !specCtx) {
      throw new Error("Unable to create canvas contexts.");
    }

    var mapImg = mapCtx.createImageData(width, height);
    var specImg = specCtx.createImageData(specW, specH);
    var md = mapImg.data;
    var sd = specImg.data;

    var dx = new Float32Array(width * height);
    var dy = new Float32Array(width * height);
    var maxMag = 1e-6;

    for (var y = 0; y < height; y++) {
      for (var x = 0; x < width; x++) {
        var i = y * width + x;
        var p = i * 4;

        var px = x + 0.5 - hw;
        var py = y + 0.5 - hh;
        var d = sdRoundedBox(px, py, hw, hh, radius);

        if (d > 0.5) {
          md[p] = 128;
          md[p + 1] = 128;
          md[p + 2] = 128;
          md[p + 3] = 255;
          continue;
        }

        var nx =
          sdRoundedBox(px + 0.5, py, hw, hh, radius) -
          sdRoundedBox(px - 0.5, py, hw, hh, radius);

        var ny =
          sdRoundedBox(px, py + 0.5, hw, hh, radius) -
          sdRoundedBox(px, py - 0.5, hw, hh, radius);

        var normalLength = Math.hypot(nx, ny) || 1;
        nx /= normalLength;
        ny /= normalLength;

        var distIn = Math.max(0, -d);
        var u = clamp(distIn / Math.max(1, bevel), 0, 1);
        var deflection = 0;

        if (profile === "dome") {
          var ux = px / hw;
          var uy = py / hh;
          var radial = Math.sqrt(ux * ux + uy * uy);

          if (radial < 1) {
            var domeProfile = convexSquircleProfile(clamp(1 - radial, 0, 1));

            deflection = snellDeflection(domeProfile.slope, ior, thickness);
          }
        } else if (u < 1) {
          var rimProfile = convexSquircleProfile(u);
          var falloff =
            profile === "prism"
              ? Math.pow(1 - u, 0.95)
              : Math.sin(((1 - u) * Math.PI) / 2);

          deflection =
            snellDeflection(rimProfile.slope, ior, thickness) * falloff;

          // Damp diagonal corner deflection to prevent backdrop folding ("hook" artifacts)
          if (cornerDampingEnabled && radius > 0) {
            var cornerDx = Math.max(0, Math.abs(px) - (hw - radius));
            var cornerDy = Math.max(0, Math.abs(py) - (hh - radius));
            if (cornerDx > 0 && cornerDy > 0) {
              var diagWeight = clamp(2 * Math.abs(nx * ny), 0, 1);
              var cornerDamp =
                1 -
                diagWeight *
                  (cornerDampingStrength + 0.32 * cornerTightness);
              deflection *= cornerDamp;
            }
          }

          var maxDeflection = Math.max(radius, bevel) * 0.9;
          deflection = Math.min(deflection, maxDeflection);
        }

        var gx = -nx * deflection * strengthX;
        var gy = -ny * deflection * strengthY;

        dx[i] = gx;
        dy[i] = gy;

        maxMag = Math.max(maxMag, Math.abs(gx), Math.abs(gy));

      }
    }

    // Specular rim pass at specDpr resolution (3-zone curved bevel):
    //   1. Razor-thin ~1px outer Fresnel peak (dipole symmetric along light axis; quiet unlit sides)
    //   2. Restrained translucent meniscus lip decay (~6-12px, zero dark inner trough)
    //   3. Subtle secondary internal specular bounce near distIn ~= bevel * 0.42 for slab thickness
    //   Light scenes pair pure white diagonal crests with a hairline (~1px) cool-neutral outer
    //   refractive definition on unlit sides (never a chalky white outline or dark inner ring).
    var edgeSigma = Math.max(
      isAiryWeight ? 0.46 : 0.62,
      (isAiryWeight ? 0.66 : 0.92) / Math.sqrt(specDpr),
    );
    var defaultBevelDecay = isVerticalLighting
      ? clamp(bevel * 0.42, 3.6, 6.0)
      : clamp(bevel * 0.55, 6, 12);
    var bevelDecay = validNumber(opts.bevelDecay, defaultBevelDecay, 1.5, 24);
    var bounceCenter = bevel * 0.42;
    var bounceWidth = Math.max(1.2, bevel * 0.14);
    var maxSpecDist = Math.max(bevel * 1.1, bevelDecay * 4.5, 24);
    var edgeAa = 0.75 / specDpr;

    for (var sy = 0; sy < specH; sy++) {
      var spy = (sy + 0.5) / specDpr - hh;
      for (var sx = 0; sx < specW; sx++) {
        var spx = (sx + 0.5) / specDpr - hw;
        var sdVal = sdRoundedBox(spx, spy, hw, hh, radius);

        if (sdVal > edgeAa) continue;

        var distInS = Math.max(0, -sdVal);
        if (distInS > maxSpecDist) continue;

        var snx =
          sdRoundedBox(spx + 0.5, spy, hw, hh, radius) -
          sdRoundedBox(spx - 0.5, spy, hw, hh, radius);
        var sny =
          sdRoundedBox(spx, spy + 0.5, hw, hh, radius) -
          sdRoundedBox(spx, spy - 0.5, hw, hh, radius);
        var snLen = Math.hypot(snx, sny) || 1;
        snx /= snLen;
        sny /= snLen;

        var cov = 1 - smoothstep(-edgeAa, edgeAa, sdVal);
        var litS = snx * -lx + sny * -ly;
        var oppS = -litS;

        // Dipole Fresnel axis (matches Apple Liquid Glass opposite-corner peaks)
        var dipole = Math.pow(Math.abs(litS), dipolePower);

        var edgePeak = Math.exp(-Math.pow(distInS / edgeSigma, 2));
        var innerDecay = Math.exp(-distInS / bevelDecay);
        var innerBounce = innerBounceEnabled
          ? Math.exp(-Math.pow((distInS - bounceCenter) / bounceWidth, 2))
          : 0;

        var specCornerMod = 1;
        if (cornerDampingEnabled && radius > 0) {
          var scx = Math.max(0, Math.abs(spx) - (hw - radius));
          var scy = Math.max(0, Math.abs(spy) - (hh - radius));
          if (scx > 0 && scy > 0) {
            specCornerMod =
              1 - clamp(2 * Math.abs(snx * sny), 0, 1) * 0.25 * cornerTightness;
          }
        }

        var rimPeakGain =
          isVerticalLighting && darkScene
            ? isAiryWeight
              ? 0.34
              : 0.58
            : isAiryWeight
              ? 0.56
              : 0.88;
        var rimAlpha =
          edgePeak *
          (darkScene
            ? rimFloor + rimPeakGain * dipole
            : rimFloor + 0.82 * dipole) *
          rimAlphaScale;
        var bevelAlpha =
          innerDecay *
          ((bevelFloor + 0.26 * dipole) * (darkScene ? 0.72 : 0.28)) *
          innerBevelScale *
          specCornerMod;
        var bounceAlpha = innerBounceEnabled
          ? innerBounce *
            (bounceFloor + 0.14 * dipole) *
            (darkScene ? 0.55 : 0.2) *
            innerBevelScale *
            specCornerMod
          : 0;

        var whiteAlpha = clamp(
          Math.max(rimAlpha, bevelAlpha, bounceAlpha),
          0,
          1,
        );

        // On light scenes, define quiet unlit outer edges (~1px edgePeak only) with a whisper-thin
        // cool-neutral refractive hairline instead of a chalky all-around white border.
        // Compact vertical pills/circles get slightly crisper side contrast so they don't collapse on white canvases.
        var edgeDefBase = isVerticalLighting
          ? isAiryWeight
            ? 0.14
            : 0.15
          : isAiryWeight
            ? 0.1
            : 0.11;
        var edgeDefAlpha =
          !darkScene && lightEdgeContrast > 0
            ? clamp(
                edgePeak *
                  (edgeDefBase * (1 - dipole * 0.82)) *
                  lightEdgeContrast,
                0,
                0.26,
              )
            : 0;

        var outAlphaRaw = whiteAlpha + edgeDefAlpha * (1 - whiteAlpha);
        var totalAlpha = clamp(outAlphaRaw * cov, 0, 1);
        if (totalAlpha <= 0.001) continue;

        var wr = 255;
        var wg = 255;
        var wb = 255;
        if (chromaticRim) {
          var cMask = edgePeak * 0.65 + innerDecay * 0.35;
          var cStr = clamp(dispersion * 2.2, 0, 0.28);
          var warmC = Math.max(0, litS - 0.25) * cMask * cStr * 0.35;
          var coolC = Math.max(0, oppS - 0.25) * cMask * cStr * 0.4;
          var cr = 1 + warmC;
          var cg = 1 + warmC * 0.55 + coolC * 0.65;
          var cb = 1 + coolC;
          var cm = Math.max(cr, cg, cb);
          wr = clamp(cr / cm, 0, 1) * 255;
          wg = clamp(cg / cm, 0, 1) * 255;
          wb = clamp(cb / cm, 0, 1) * 255;
        }

        var sp = (sy * specW + sx) * 4;
        if (edgeDefAlpha > 0.001 && outAlphaRaw > 0.001) {
          var wShare = whiteAlpha / outAlphaRaw;
          var dShare = 1 - wShare;
          sd[sp] = Math.round(wr * wShare + 18 * dShare);
          sd[sp + 1] = Math.round(wg * wShare + 28 * dShare);
          sd[sp + 2] = Math.round(wb * wShare + 48 * dShare);
        } else {
          sd[sp] = Math.round(wr);
          sd[sp + 1] = Math.round(wg);
          sd[sp + 2] = Math.round(wb);
        }
        sd[sp + 3] = Math.round(totalAlpha * 255);
      }
    }

    for (var j = 0; j < dx.length; j++) {
      var q = j * 4;

      md[q] = Math.round(clamp(128 + (dx[j] / maxMag) * 127, 0, 255));
      md[q + 1] = Math.round(clamp(128 + (dy[j] / maxMag) * 127, 0, 255));
      md[q + 2] = 128;
      md[q + 3] = 255;
    }

    mapCtx.putImageData(mapImg, 0, 0);
    specCtx.putImageData(specImg, 0, 0);

    var capScale = profile === "prism" ? minDim * 0.22 : minDim * 0.32;

    var scaleG = Math.max(2, Math.round(Math.min(maxMag * 2, capScale)));

    var ratio = dispersion * 1.25;

    var skipSpecUrl = !!opts.skipSpecUrl;
    var skipMapUrl = !!opts.skipMapUrl;

    return {
      refractMapUrl: skipMapUrl ? "" : mapCanvas.toDataURL("image/png"),
      specularRimUrl: skipSpecUrl ? "" : specCanvas.toDataURL("image/png"),
      specCanvas: specCanvas,
      recommendedScale: scaleG,
      scaleR: Math.max(1, Math.round(scaleG * (1 + ratio))),
      scaleG: scaleG,
      scaleB: Math.max(1, Math.round(scaleG * (1 - ratio))),
      profile: profile,
      lighting: lighting,
      maxMag: maxMag,
      radius: radius,
      bevel: bevel,
      width: width,
      height: height,
    };
  }

  /* -----------------------------------------------------------------------
   * 3. SVG filter definitions and map attachment
   *
   * Each surface receives unique filter and image IDs. This prevents one
   * surface from overwriting another surface's displacement map.
   * -------------------------------------------------------------------- */

  function ensureSvgDefs(root, prefix) {
    var doc =
      root && root.nodeType === 9
        ? root
        : root && root.ownerDocument
          ? root.ownerDocument
          : root || document;

    if (!doc || !doc.createElementNS) {
      throw new Error("ensureSvgDefs requires a document.");
    }

    var idPrefix = prefix || "lg-shared";
    var existing = doc.getElementById(idPrefix + "-svg-defs");

    if (existing) return existing;

    var svg = doc.createElementNS(SVG_NS, "svg");
    svg.setAttribute("id", idPrefix + "-svg-defs");
    svg.setAttribute("class", "lg-defs");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.style.position = "absolute";
    svg.style.width = "0";
    svg.style.height = "0";
    svg.style.overflow = "hidden";

    var filterId = idPrefix + "-refract";
    var rgbFilterId = idPrefix + "-refract-rgb";
    var mapId = idPrefix + "-map";
    var mapRgbId = idPrefix + "-map-rgb";

    var defs = doc.createElementNS(SVG_NS, "defs");

    function makeFilter(id) {
      var filter = doc.createElementNS(SVG_NS, "filter");
      filter.setAttribute("id", id);
      filter.setAttribute("filterUnits", "userSpaceOnUse");
      filter.setAttribute("primitiveUnits", "userSpaceOnUse");
      filter.setAttribute("x", "-24");
      filter.setAttribute("y", "-24");
      filter.setAttribute("width", "240");
      filter.setAttribute("height", "240");
      filter.setAttribute("color-interpolation-filters", "sRGB");
      return filter;
    }

    function makeImage(id) {
      var image = doc.createElementNS(SVG_NS, "feImage");
      image.setAttribute("id", id);
      image.setAttribute("x", "0");
      image.setAttribute("y", "0");
      image.setAttribute("width", "192");
      image.setAttribute("height", "192");
      image.setAttribute("result", "map");
      image.setAttribute("preserveAspectRatio", "none");
      return image;
    }

    function makeDisplacement(scale, result) {
      var node = doc.createElementNS(SVG_NS, "feDisplacementMap");
      node.setAttribute("in", "SourceGraphic");
      node.setAttribute("in2", "map");
      node.setAttribute("scale", String(scale));
      node.setAttribute("xChannelSelector", "R");
      node.setAttribute("yChannelSelector", "G");
      if (result) node.setAttribute("result", result);
      return node;
    }

    function makeColorMatrix(input, values, result) {
      var node = doc.createElementNS(SVG_NS, "feColorMatrix");
      node.setAttribute("in", input);
      node.setAttribute("type", "matrix");
      node.setAttribute("values", values);
      node.setAttribute("result", result);
      return node;
    }

    function makeComposite(input, input2, operator, result) {
      var node = doc.createElementNS(SVG_NS, "feComposite");
      node.setAttribute("in", input);
      node.setAttribute("in2", input2);
      node.setAttribute("operator", operator);
      if (result) node.setAttribute("result", result);
      return node;
    }

    var refract = makeFilter(filterId);
    refract.appendChild(makeImage(mapId));
    refract.appendChild(makeDisplacement(24));

    var rgb = makeFilter(rgbFilterId);
    rgb.appendChild(makeImage(mapRgbId));
    rgb.appendChild(makeDisplacement(28, "dispR"));
    rgb.appendChild(makeDisplacement(24, "dispG"));
    rgb.appendChild(makeDisplacement(20, "dispB"));

    rgb.appendChild(
      makeColorMatrix(
        "dispR",
        "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0",
        "r",
      ),
    );

    rgb.appendChild(
      makeColorMatrix(
        "dispG",
        "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0",
        "g",
      ),
    );

    rgb.appendChild(
      makeColorMatrix(
        "dispB",
        "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0",
        "b",
      ),
    );

    rgb.appendChild(makeComposite("r", "g", "arithmetic", "rg"));
    rgb.lastChild.setAttribute("k1", "0");
    rgb.lastChild.setAttribute("k2", "1");
    rgb.lastChild.setAttribute("k3", "1");
    rgb.lastChild.setAttribute("k4", "0");

    rgb.appendChild(makeComposite("rg", "b", "arithmetic", "rgb"));
    rgb.lastChild.setAttribute("k1", "0");
    rgb.lastChild.setAttribute("k2", "1");
    rgb.lastChild.setAttribute("k3", "1");
    rgb.lastChild.setAttribute("k4", "0");

    rgb.appendChild(makeComposite("rgb", "dispG", "in"));

    var goo = makeFilter(idPrefix + "-goo-rim");

    var blur = doc.createElementNS(SVG_NS, "feGaussianBlur");
    blur.setAttribute("in", "SourceGraphic");
    blur.setAttribute("stdDeviation", "9");
    blur.setAttribute("result", "blur");
    goo.appendChild(blur);

    var gooMatrix = doc.createElementNS(SVG_NS, "feColorMatrix");
    gooMatrix.setAttribute("in", "blur");
    gooMatrix.setAttribute("type", "matrix");
    gooMatrix.setAttribute(
      "values",
      "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9",
    );
    gooMatrix.setAttribute("result", "goo");
    goo.appendChild(gooMatrix);

    var erode = doc.createElementNS(SVG_NS, "feMorphology");
    erode.setAttribute("in", "goo");
    erode.setAttribute("operator", "erode");
    erode.setAttribute("radius", "1.4");
    erode.setAttribute("result", "eroded");
    goo.appendChild(erode);

    goo.appendChild(makeComposite("goo", "eroded", "out", "rimMask"));

    var flood = doc.createElementNS(SVG_NS, "feFlood");
    flood.setAttribute("flood-color", "white");
    flood.setAttribute("flood-opacity", "0.78");
    flood.setAttribute("result", "rimColor");
    goo.appendChild(flood);

    goo.appendChild(makeComposite("rimColor", "rimMask", "in", "rim"));
    goo.appendChild(makeComposite("rim", "goo", "over"));

    defs.appendChild(refract);
    defs.appendChild(rgb);
    defs.appendChild(goo);
    svg.appendChild(defs);

    var parent = doc.body || doc.documentElement;
    parent.appendChild(svg);

    svg._snellIds = {
      prefix: idPrefix,
      filter: filterId,
      rgbFilter: rgbFilterId,
      map: mapId,
      mapRgb: mapRgbId,
      goo: idPrefix + "-goo-rim",
    };

    return svg;
  }

  function setSvgImageHref(image, url) {
    if (!image || !url) return;

    image.setAttribute("href", url);
    image.setAttributeNS(XLINK_NS, "xlink:href", url);
  }

  function attachSnellRim(surfaceEl, opts) {
    opts = opts || {};

    if (!surfaceEl || !surfaceEl.ownerDocument) {
      throw new Error("attachSnellRim requires a surface element.");
    }

    var doc = surfaceEl.ownerDocument;
    var prefix = "lg-snell-" + ++svgInstanceId;
    var defs = ensureSvgDefs(doc, prefix);
    var ids = defs._snellIds;

    var currentOpts = Object.assign({}, opts);
    var morphMode =
      currentOpts.morphMode === "raf" || currentOpts.morphMode === "canvas"
        ? currentOpts.morphMode
        : "static";
    var useCanvasRim = morphMode === "raf" || morphMode === "canvas";

    var createdRim = false;
    var rimEl = surfaceEl.querySelector(useCanvasRim ? ".lg-morph-rim" : ".lg-snell-rim");

    if (!rimEl) {
      if (useCanvasRim) {
        rimEl = doc.createElement("canvas");
        rimEl.className = "lg-morph-rim";
      } else {
        rimEl = doc.createElement("span");
        rimEl.className = "lg-snell-rim";
      }
      rimEl.setAttribute("aria-hidden", "true");

      var content = surfaceEl.querySelector(".lg-content");
      surfaceEl.insertBefore(rimEl, content || null);
      createdRim = true;
    }

    var timer = 0;
    var rafId = 0;
    var destroyed = false;
    var lastWidth = 0;
    var lastHeight = 0;
    var lastDpr = 0;
    var lastRadius = -1;
    var lockedProfile = currentOpts.profile || null;
    var forceNext = false;
    var filtersApplied = false;
    var dprMql = null;
    var watchedDpr = null;

    var hadSnellAttached = surfaceEl.classList.contains("is-snell-attached");
    surfaceEl.classList.add("is-snell-attached");

    var originalFilter = surfaceEl.style.getPropertyValue(
      "--lg-refract-filter",
    );
    var originalRgbFilter = surfaceEl.style.getPropertyValue(
      "--lg-refract-rgb-filter",
    );

    var filterTail =
      " blur(var(--lg-frost)) saturate(var(--lg-sat)) brightness(var(--lg-bright))";

    function applyFilterVars() {
      if (filtersApplied || destroyed) return;
      filtersApplied = true;
      surfaceEl.style.setProperty(
        "--lg-refract-filter",
        "url(#" + ids.filter + ")" + filterTail,
      );
      surfaceEl.style.setProperty(
        "--lg-refract-rgb-filter",
        "url(#" + ids.rgbFilter + ")" + filterTail,
      );
    }

    function rebuild() {
      if (destroyed) return;

      var rect = surfaceEl.getBoundingClientRect();
      var width = Math.round(surfaceEl.offsetWidth || rect.width);
      var height = Math.round(surfaceEl.offsetHeight || rect.height);

      if (width < 8 || height < 8) return;

      var autoDpr = Math.min(2, Math.max(1, global.devicePixelRatio || 1));
      var rawDpr =
        currentOpts.dpr != null ? Number(currentOpts.dpr) : autoDpr;
      var effectiveDpr =
        Number.isFinite(rawDpr) && rawDpr > 0 ? rawDpr : autoDpr;

      var computed = global.getComputedStyle(surfaceEl);
      var radius = parseFloat(computed.borderTopLeftRadius);

      if (!Number.isFinite(radius) || radius <= 0) {
        radius = recommendedCornerRadius(width, height);
      }

      if (
        width === lastWidth &&
        height === lastHeight &&
        effectiveDpr === lastDpr &&
        Math.abs(radius - lastRadius) < 0.5 &&
        !forceNext
      ) {
        return;
      }

      forceNext = false;
      lastWidth = width;
      lastHeight = height;
      lastDpr = effectiveDpr;
      lastRadius = radius;

      var shouldLockProfile =
        currentOpts.lockProfile !== false && !currentOpts.autoSwitchProfile;
      var effectiveProfile = currentOpts.profile || (shouldLockProfile ? lockedProfile : null);

      var autoLighting =
        currentOpts.lighting === "vertical" ||
        currentOpts.lighting === "diagonal"
          ? currentOpts.lighting
          : effectiveProfile === "pill" ||
              surfaceEl.classList.contains("lg-surface--toolbar") ||
              surfaceEl.classList.contains("lg-surface--pill") ||
              surfaceEl.classList.contains("lg-surface--circle") ||
              surfaceEl.classList.contains("lg-surface--orb")
            ? "vertical"
            : "diagonal";

      var mapOpts = Object.assign({}, currentOpts, {
        radius: radius,
        dpr: effectiveDpr,
        lighting: autoLighting,
        morphMode: morphMode,
      });
      if (effectiveProfile) {
        mapOpts.profile = effectiveProfile;
      }
      if (useCanvasRim) {
        mapOpts.specCanvas = rimEl;
        mapOpts.skipSpecUrl = true;
      }

      var maps = buildSnellLensMaps(width, height, mapOpts);

      if (shouldLockProfile && !lockedProfile) {
        lockedProfile = maps.profile;
      }

      if (!useCanvasRim) {
        rimEl.style.backgroundImage = 'url("' + maps.specularRimUrl + '")';
        rimEl.style.backgroundSize = "100% 100%";
        rimEl.style.backgroundRepeat = "no-repeat";
      }

      var pad = Math.ceil(Math.max(18, (maps.scaleR || maps.scaleG || 16) + 8));
      var filterNode = defs.querySelector("#" + ids.filter);
      var rgbFilterNode = defs.querySelector("#" + ids.rgbFilter);
      var mapNode = defs.querySelector("#" + ids.map);
      var mapRgbNode = defs.querySelector("#" + ids.mapRgb);

      [filterNode, rgbFilterNode].forEach(function (fn) {
        if (!fn) return;
        fn.setAttribute("filterUnits", "userSpaceOnUse");
        fn.setAttribute("primitiveUnits", "userSpaceOnUse");
        fn.setAttribute("x", String(-pad));
        fn.setAttribute("y", String(-pad));
        fn.setAttribute("width", String(width + pad * 2));
        fn.setAttribute("height", String(height + pad * 2));
      });

      [mapNode, mapRgbNode].forEach(function (mn) {
        if (!mn) return;
        mn.setAttribute("x", "0");
        mn.setAttribute("y", "0");
        mn.setAttribute("width", String(width));
        mn.setAttribute("height", String(height));
      });

      setSvgImageHref(mapNode, maps.refractMapUrl);
      setSvgImageHref(mapRgbNode, maps.refractMapUrl);

      var displacement = defs.querySelector(
        "#" + ids.filter + " feDisplacementMap",
      );

      var rgbMaps = defs.querySelectorAll(
        "#" + ids.rgbFilter + " feDisplacementMap",
      );

      if (displacement) {
        displacement.setAttribute("scale", String(maps.scaleG));
      }

      if (rgbMaps.length >= 3) {
        rgbMaps[0].setAttribute("scale", String(maps.scaleR));
        rgbMaps[1].setAttribute("scale", String(maps.scaleG));
        rgbMaps[2].setAttribute("scale", String(maps.scaleB));
      }

      // Only swap from CSS blur fallback to SVG url(#...) after valid map hrefs & scales are written.
      applyFilterVars();

      if (typeof currentOpts.onMaps === "function") {
        currentOpts.onMaps(maps, width, height);
      }
    }

    function scheduleRebuild() {
      if (destroyed) return;
      // First transition from hidden / 0px to laid-out >= 8px runs immediately (no 100ms reopen lag).
      if (!filtersApplied || lastWidth === 0 || lastHeight === 0) {
        var r = surfaceEl.getBoundingClientRect();
        var wNow = Math.round(surfaceEl.offsetWidth || r.width);
        var hNow = Math.round(surfaceEl.offsetHeight || r.height);
        if (wNow >= 8 && hNow >= 8) {
          clearTimeout(timer);
          rebuild();
          return;
        }
      }
      if (useCanvasRim) {
        if (rafId) return;
        rafId = global.requestAnimationFrame(function () {
          rafId = 0;
          rebuild();
        });
        return;
      }
      var debounceMs = validNumber(currentOpts.resizeDebounceMs, 100, 0, 1000);
      clearTimeout(timer);
      timer = setTimeout(rebuild, debounceMs);
    }

    function unwatchDpr() {
      if (!dprMql) return;
      if (typeof dprMql.removeEventListener === "function") {
        dprMql.removeEventListener("change", onDprChange);
      } else if (typeof dprMql.removeListener === "function") {
        dprMql.removeListener(onDprChange);
      }
      dprMql = null;
      watchedDpr = null;
    }

    function onDprChange() {
      if (destroyed) return;
      syncDprWatcher();
      scheduleRebuild();
    }

    function syncDprWatcher() {
      if (destroyed || currentOpts.dpr != null || !global.matchMedia) {
        unwatchDpr();
        return;
      }

      var rawGlobalDpr = Number(global.devicePixelRatio);
      var currentDpr =
        Number.isFinite(rawGlobalDpr) && rawGlobalDpr > 0 ? rawGlobalDpr : 1;

      if (dprMql && watchedDpr === currentDpr) return;

      unwatchDpr();

      var mql = global.matchMedia("(resolution: " + currentDpr + "dppx)");
      if (!mql) return;

      dprMql = mql;
      watchedDpr = currentDpr;

      if (typeof dprMql.addEventListener === "function") {
        dprMql.addEventListener("change", onDprChange);
      } else if (typeof dprMql.addListener === "function") {
        dprMql.addListener(onDprChange);
      }
    }

    var ResizeObserverCtor = global.ResizeObserver;
    var observer = ResizeObserverCtor
      ? new ResizeObserverCtor(scheduleRebuild)
      : null;

    if (observer) observer.observe(surfaceEl);

    syncDprWatcher();
    rebuild();

    return {
      rebuild: function () {
        forceNext = true;
        rebuild();
      },

      syncSize: function () {
        if (destroyed) return;
        if (rafId) {
          global.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        clearTimeout(timer);
        rebuild();
      },

      schedule: function () {
        scheduleRebuild();
      },

      warm: function () {
        if (destroyed) return false;
        if (!filtersApplied || lastWidth === 0 || lastHeight === 0 || forceNext) {
          rebuild();
        }
        return filtersApplied;
      },

      isReady: function () {
        return filtersApplied;
      },

      getFilterIds: function () {
        return Object.assign({}, ids);
      },

      getLockedProfile: function () {
        return lockedProfile;
      },

      setOptions: function (nextOpts) {
        if (destroyed || !nextOpts) return;
        currentOpts = Object.assign({}, currentOpts, nextOpts);
        if (nextOpts.profile) lockedProfile = nextOpts.profile;
        if (nextOpts.morphMode === "raf" || nextOpts.morphMode === "canvas" || nextOpts.morphMode === "static") {
          morphMode = nextOpts.morphMode;
        }
        syncDprWatcher();
        forceNext = true;
        rebuild();
      },

      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        filtersApplied = false;

        clearTimeout(timer);
        if (rafId) {
          global.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        unwatchDpr();

        if (observer) observer.disconnect();

        if (!hadSnellAttached) {
          surfaceEl.classList.remove("is-snell-attached");
        }

        if (createdRim && rimEl.parentNode === surfaceEl) {
          surfaceEl.removeChild(rimEl);
        }

        if (originalFilter) {
          surfaceEl.style.setProperty("--lg-refract-filter", originalFilter);
        } else {
          surfaceEl.style.removeProperty("--lg-refract-filter");
        }

        if (originalRgbFilter) {
          surfaceEl.style.setProperty(
            "--lg-refract-rgb-filter",
            originalRgbFilter,
          );
        } else {
          surfaceEl.style.removeProperty("--lg-refract-rgb-filter");
        }

        if (defs.parentNode) {
          defs.parentNode.removeChild(defs);
        }
      },
    };
  }

  /* -----------------------------------------------------------------------
   * 4. Motion and easing
   * -------------------------------------------------------------------- */

  function rubberBand(overshoot, limit, range) {
    if (limit <= 0 || range <= 0) return 0;

    return (1 - 1 / ((Math.max(0, overshoot) * 0.55) / range + 1)) * limit;
  }

  function stretchDimensions(halfW, halfH, stretch) {
    return {
      w: halfW * (1 - 0.2 * stretch) * 2,
      h: halfH * (1 + 0.4 * stretch) * 2,
    };
  }

  function cubicBezier(x1, y1, x2, y2) {
    function sample(t, a, b) {
      return ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t;
    }

    function slope(t, a, b) {
      return 3 * (1 - 3 * b + 3 * a) * t * t + 2 * (3 * b - 6 * a) * t + 3 * a;
    }

    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;

      var t = x;

      for (var i = 0; i < 8; i++) {
        var dx = sample(t, x1, x2) - x;
        var d = slope(t, x1, x2);

        if (Math.abs(dx) < 1e-6 || Math.abs(d) < 1e-6) break;

        t = clamp(t - dx / d, 0, 1);
      }

      return sample(t, y1, y2);
    };
  }

  var EASE_EXPAND = cubicBezier(0.34, 1.36, 0.42, 1);
  var EASE_SETTLE = cubicBezier(0.36, 0, 0.18, 1);

  function prefersReducedMotion() {
    var query = getReducedMotionQuery();
    return !!(query && query.matches);
  }

  function tweenValue(cfg) {
    cfg = cfg || {};

    var raf = 0;
    var stopped = false;
    var start = 0;
    var duration = Math.max(1, validNumber(cfg.duration, 320, 1));
    var ease = cfg.ease || EASE_SETTLE;

    function tick(now) {
      if (stopped) return;

      var t = clamp((now - start) / duration, 0, 1);
      var eased = ease(t);

      if (cfg.onUpdate) {
        cfg.onUpdate(cfg.from + (cfg.to - cfg.from) * eased);
      }

      if (t < 1) {
        raf = global.requestAnimationFrame(tick);
      } else {
        raf = 0;
        if (cfg.onComplete) cfg.onComplete();
      }
    }

    if (prefersReducedMotion()) {
      if (cfg.onUpdate) cfg.onUpdate(cfg.to);
      if (cfg.onComplete) cfg.onComplete();

      return {
        stop: function () {},
      };
    }

    start = global.performance.now();
    raf = global.requestAnimationFrame(tick);

    return {
      stop: function () {
        stopped = true;

        if (raf) {
          global.cancelAnimationFrame(raf);
          raf = 0;
        }
      },
    };
  }

  /* -----------------------------------------------------------------------
   * 5. Canvas track control
   * -------------------------------------------------------------------- */

  function hexToRgb(hex) {
    var value = String(hex || "#0a84ff")
      .replace("#", "")
      .trim();

    if (/^[0-9a-f]{3}$/i.test(value)) {
      value = value[0] + value[0] + value[1] + value[1] + value[2] + value[2];
    }

    if (!/^[0-9a-f]{6}$/i.test(value)) {
      return [10, 132, 255];
    }

    var number = parseInt(value, 16);

    return [(number >> 16) & 255, (number >> 8) & 255, number & 255];
  }

  function createSnellTrackInstance(container, opts) {
    opts = opts || {};

    if (!container || !container.ownerDocument) {
      throw new Error("createSnellTrackControl requires a container element.");
    }

    var doc = container.ownerDocument;
    var mode = opts.mode === "switch" ? "switch" : "slider";
    var dark = opts.dark !== false;
    var compact = !!opts.compact;

    function defaultCavity() {
      return 0;
    }

    var cavityStrength =
      opts.cavityStrength != null
        ? validNumber(opts.cavityStrength, defaultCavity(), 0, 1)
        : defaultCavity();

    var trackDispersion =
      opts.dispersion != null
        ? validNumber(opts.dispersion, mode === "switch" ? 0.06 : 0.05, 0, 0.25)
        : mode === "switch"
          ? 0.06
          : 0.05;

    var accentRgb = hexToRgb(
      opts.accent || (mode === "switch" ? "#30d158" : "#0a84ff"),
    );

    var accent2Rgb = hexToRgb(
      opts.accentEnd ||
        opts.accent ||
        (mode === "switch" ? "#30d158" : "#0a84ff"),
    );

    var trackBgRgb = opts.trackBg
      ? hexToRgb(opts.trackBg)
      : dark
        ? [54, 56, 62]
        : [206, 210, 218];

    var restBgRgb = dark ? [242, 244, 248] : [255, 255, 255];
    var restThumbOpacity =
      opts.restThumbOpacity != null
        ? validNumber(opts.restThumbOpacity, 0.96, 0, 1)
        : 0.96;

    var min = validNumber(opts.min, 0);
    var max = validNumber(opts.max, 100);
    if (max <= min) max = min + 1;

    var step = validNumber(opts.step, 1, 0.000001);
    var initialValue =
      opts.value != null
        ? opts.value
        : mode === "switch"
          ? 0
          : lerp(min, max, 0.48);

    var value =
      mode === "switch"
        ? initialValue
          ? 1
          : 0
        : clamp((initialValue - min) / (max - min), 0, 1);

    var onChange = typeof opts.onChange === "function" ? opts.onChange : null;
    var label =
      opts.label ||
      opts.ariaLabel ||
      (mode === "switch" ? "Toggle" : "Slider");

    var cssW = Math.max(
      40,
      Math.round(
        validNumber(
          opts.width,
          mode === "switch" ? (compact ? 96 : 124) : compact ? 260 : 320,
          40,
        ),
      ),
    );

    var cssH = Math.max(
      40,
      Math.round(
        validNumber(
          opts.height,
          mode === "switch" ? (compact ? 68 : 84) : compact ? 68 : 76,
          40,
        ),
      ),
    );

    var dpr = Math.min(2, global.devicePixelRatio || 1);

    container.classList.add("lg-snell-control");
    container.style.position = "relative";
    container.style.display = "inline-block";
    container.style.width = cssW + "px";
    container.style.height = cssH + "px";
    container.style.touchAction = "none";
    container.style.userSelect = "none";

    var opticalPadX = 18;
    var opticalPadY = 12;
    var canvas = doc.createElement("canvas");
    canvas.width = Math.round((cssW + opticalPadX * 2) * dpr);
    canvas.height = Math.round((cssH + opticalPadY * 2) * dpr);
    canvas.style.width = cssW + opticalPadX * 2 + "px";
    canvas.style.height = cssH + opticalPadY * 2 + "px";
    canvas.style.position = "absolute";
    canvas.style.left = -opticalPadX + "px";
    canvas.style.top = -opticalPadY + "px";
    canvas.style.display = "block";
    canvas.style.pointerEvents = "none";
    canvas.setAttribute("aria-hidden", "true");
    container.appendChild(canvas);

    var a11yEl;

    if (mode === "switch") {
      a11yEl = doc.createElement("button");
      a11yEl.type = "button";
      a11yEl.setAttribute("role", "switch");
      a11yEl.setAttribute("aria-checked", value >= 0.5 ? "true" : "false");
      a11yEl.setAttribute("aria-label", label);
    } else {
      a11yEl = doc.createElement("input");
      a11yEl.type = "range";
      a11yEl.min = String(min);
      a11yEl.max = String(max);
      a11yEl.step = String(step);
      a11yEl.value = String(lerp(min, max, value));
      a11yEl.setAttribute("aria-label", label);
    }

    a11yEl.className = "lg-snell-a11y";
    a11yEl.style.cssText = [
      "position:absolute",
      "inset:0",
      "width:100%",
      "height:100%",
      "opacity:0",
      "margin:0",
      "cursor:pointer",
      "z-index:2",
    ].join(";");

    container.appendChild(a11yEl);

    var ctx = canvas.getContext("2d", { alpha: true });

    if (!ctx) {
      container.removeChild(canvas);
      container.removeChild(a11yEl);
      throw new Error("Unable to create the track canvas context.");
    }

    var fullW = canvas.width;
    var fullH = canvas.height;
    var frameImg = ctx.createImageData(fullW, fullH);

    var trackW =
      mode === "switch"
        ? (compact ? 62 : 76) * dpr
        : (cssW - (compact ? 36 : 56)) * dpr;

    var trackH =
      mode === "switch"
        ? (compact ? 32 : 38) * dpr
        : (compact ? 8 : 10) * dpr;
    var trackLeft = (fullW - trackW) / 2;
    var trackRight = trackLeft + trackW;
    var trackCy = fullH / 2;
    var trackHalfW = trackW / 2;
    var trackHalfH = trackH / 2;

    var restThumbW =
      mode === "switch"
        ? (compact ? 38 : 46) * dpr
        : (compact ? 28 : 34) * dpr;
    var restThumbH =
      mode === "switch"
        ? (compact ? 26 : 32) * dpr
        : (compact ? 18 : 22) * dpr;
    var expThumbW =
      mode === "switch"
        ? (compact ? 54 : 64) * dpr
        : (compact ? 48 : 58) * dpr;
    var expThumbH =
      mode === "switch"
        ? (compact ? 40 : 48) * dpr
        : (compact ? 34 : 42) * dpr;

    // Center the thumb on the geometric center of the rounded end cap.
    var sliderInset = Math.min(trackHalfH, Math.max(0, trackHalfW - dpr));
    var travelMin =
      mode === "switch"
        ? trackLeft + restThumbW / 2 + 3 * dpr
        : trackLeft + sliderInset;

    var travelMax =
      mode === "switch"
        ? trackRight - restThumbW / 2 - 3 * dpr
        : trackRight - sliderInset;

    var liquid = opts.startLiquid ? 1 : 0;
    var targetLiquid = liquid;
    var posNorm = value;
    var overX = 0;
    var stretch = 0;
    var liquidTween = null;
    var posTween = null;
    var focused = false;
    var pointerFocus = false;
    var destroyed = false;
    var lutCache = null;

    function buildLensLut(twPx, thPx) {
      var hw = twPx / 2;
      var hh = thPx / 2;
      var r = hh;
      var pad = Math.ceil(13 * dpr);
      var bw = Math.ceil(twPx) + pad * 2;
      var bh = Math.ceil(thPx) + pad * 2;
      var bcx = bw / 2;
      var bcy = bh / 2;

      var bevel =
        mode === "switch"
          ? Math.min(hh * 0.72, 22 * dpr)
          : Math.min(hh * 0.62, 18 * dpr);

      // Top-left key light (matches dotLit = dot(n, -l) and CSS 135deg gradients)
      var lightX = Math.cos(Math.PI / 4);
      var lightY = Math.sin(Math.PI / 4);
      var len = bw * bh;

      var arrays = {
        pullX: new Float32Array(len),
        pullY: new Float32Array(len),
        magX: new Float32Array(len),
        magY: new Float32Array(len),
        cov: new Float32Array(len),
        cavity: new Float32Array(len),
        specW: new Float32Array(len),
        edgeHair: new Float32Array(len),
        edgeDefMask: new Float32Array(len),
        shadow: new Float32Array(len),
      };

      // Strictly monotonic convex lens pull: maxPull <= 0.42*bevel ensures
      // d(sampleDistIn)/d(distIn) = 1 - (2*maxPull/bevel)*(1-u) >= 0.16 > 0 everywhere
      // (zero sign reversals, zero doubled edges, zero butterfly flare).
      var maxPull = bevel * (mode === "switch" ? 0.42 : 0.24);

      for (var y = 0; y < bh; y++) {
        for (var x = 0; x < bw; x++) {
          var i = y * bw + x;
          var px = x + 0.5 - bcx;
          var py = y + 0.5 - bcy;
          var d = sdRoundedBox(px, py, hw, hh, r);

          var shadowDistance = sdRoundedBox(
            px,
            py - 1.3 * dpr,
            hw * 0.98,
            hh * 0.96,
            r,
          );

          // Clamp inside shadow oval to 0 (no hollow gap beneath thumb or 0->0.65 cliff).
          if (shadowDistance < 9.5 * dpr) {
            var sdShadow = Math.max(0, shadowDistance);
            var edgeFade = 1 - smoothstep(6 * dpr, 9.5 * dpr, sdShadow);
            var ambientShadow =
              Math.exp(-Math.pow(sdShadow / (4.2 * dpr), 1.6)) *
              (dark ? 0.26 : 0.14);
            var contactShadow =
              Math.exp(-Math.pow(sdShadow / (1.8 * dpr), 1.8)) *
              (dark ? 0.16 : 0.09);
            arrays.shadow[i] = clamp(
              (ambientShadow + contactShadow) * edgeFade,
              0,
              0.42,
            );
          }

          if (d > 0.75) continue;

          arrays.cov[i] = 1 - smoothstep(-0.75, 0.75, d);

          var nx =
            sdRoundedBox(px + 0.5, py, hw, hh, r) -
            sdRoundedBox(px - 0.5, py, hw, hh, r);

          var ny =
            sdRoundedBox(px, py + 0.5, hw, hh, r) -
            sdRoundedBox(px, py - 0.5, hw, hh, r);

          var normalLength = Math.hypot(nx, ny) || 1;
          nx /= normalLength;
          ny /= normalLength;

          var distIn = Math.max(0, -d);
          var u = clamp(distIn / Math.max(1, bevel), 0, 1);
          var oneMinusU = 1 - u;
          var pull = maxPull * oneMinusU * oneMinusU;

          arrays.pullX[i] = -nx * pull;
          arrays.pullY[i] = -ny * pull;

          if (mode === "switch") {
            var magS = 0.14 * smoothstep(0.15, 0.85, u);
            arrays.magX[i] = -px * magS;
            arrays.magY[i] = -py * magS;
          } else {
            // Gently magnify slider track vertically inside droplet without folding rims
            var magFactorY = 0.28 * (1 - 0.55 * oneMinusU * oneMinusU);
            var magFactorX = 0.1 * smoothstep(0.15, 0.85, u);
            arrays.magX[i] = -px * magFactorX;
            arrays.magY[i] = -py * magFactorY;
          }

          // Optional cavity tint only when caller explicitly passes opts.cavityStrength > 0
          if (cavityStrength > 0) {
            if (mode === "slider") {
              var wallMask =
                smoothstep(0.2, 0.34, u) * (1 - smoothstep(0.46, 0.62, u));
              var verticalMask = smoothstep(hh * 0.24, hh * 0.62, Math.abs(py));
              var horizontalTrim =
                1 - smoothstep(hw * 0.52, hw * 0.92, Math.abs(px));
              arrays.cavity[i] =
                wallMask * verticalMask * horizontalTrim * cavityStrength;
            } else {
              arrays.cavity[i] =
                Math.exp(-Math.pow((u - 0.36) / 0.16, 2)) *
                cavityStrength *
                0.6;
            }
          } else {
            arrays.cavity[i] = 0;
          }

          // Pure neutral white Fresnel dipole specular + subtle meniscus (zero painted warm/cool tint)
          var dotLit = nx * -lightX + ny * -lightY;
          var dotOpp = nx * lightX + ny * lightY;

          var edgeHair = Math.exp(-Math.pow(distIn / (0.95 * dpr), 2));
          var outerArc = Math.exp(
            -Math.pow((distIn - 1.2 * dpr) / (2.6 * dpr), 2),
          );
          var innerLip = Math.exp(
            -Math.pow((distIn - 2.2 * dpr) / (4.2 * dpr), 2),
          );

          var hiTop =
            Math.pow(Math.max(0, dotLit), 1.5) *
            edgeHair *
            (dark ? 0.94 : 0.88);
          var hiBottom =
            Math.pow(Math.max(0, dotOpp), 1.9) *
            edgeHair *
            (dark ? 0.64 : 0.56);
          var hiSoft = Math.max(0, -ny) * outerArc * (dark ? 0.2 : 0.16);
          var meniscus =
            innerLip *
            (0.06 + 0.1 * Math.max(0, dotLit + dotOpp * 0.5)) *
            (dark ? 0.85 : 0.65);
          var rimBase = edgeHair * (dark ? 0.14 : 0.06);

          arrays.specW[i] = clamp(
            hiTop + hiBottom + hiSoft + meniscus + rimBase,
            0,
            1,
          );
          arrays.edgeHair[i] = edgeHair;
          arrays.edgeDefMask[i] = 1 - clamp(hiTop + hiBottom, 0, 0.85);
        }
      }

      return Object.assign(
        {
          key: Math.round(twPx) + "x" + Math.round(thPx) + (dark ? "D" : "L"),
          bw: bw,
          bh: bh,
          bcx: bcx,
          bcy: bcy,
        },
        arrays,
      );
    }

    var sampleResult = [0, 0, 0, 0];
    var tapOffsets = [
      [-0.38 * dpr, -0.133 * dpr],
      [0.133 * dpr, -0.38 * dpr],
      [0.38 * dpr, 0.133 * dpr],
      [-0.133 * dpr, 0.38 * dpr],
    ];

    function sampleTrackRgb(sx, sy, fillX) {
      var d = sdRoundedBox(
        sx - fullW / 2,
        sy - trackCy,
        trackHalfW,
        trackHalfH,
        trackHalfH,
      );

      if (d > 0.7) {
        sampleResult[0] = 0;
        sampleResult[1] = 0;
        sampleResult[2] = 0;
        sampleResult[3] = 0;
        return sampleResult;
      }

      var alpha = 1 - smoothstep(-0.7, 0.7, d);
      var t = clamp((sx - trackLeft) / Math.max(1, trackW), 0, 1);

      var fillR = lerp(accentRgb[0], accent2Rgb[0], t);
      var fillG = lerp(accentRgb[1], accent2Rgb[1], t);
      var fillB = lerp(accentRgb[2], accent2Rgb[2], t);

      if (mode === "switch") {
        var onMix = smoothstep(0.18, 0.82, posNorm);

        sampleResult[0] = lerp(trackBgRgb[0], fillR, onMix);
        sampleResult[1] = lerp(trackBgRgb[1], fillG, onMix);
        sampleResult[2] = lerp(trackBgRgb[2], fillB, onMix);
        sampleResult[3] = alpha;

        return sampleResult;
      }

      // The semantic fill owns the whole end cap at the two exact limits.
      var edgeFill = posNorm <= 0 ? 0 : posNorm >= 1 ? 1 : smoothstep(fillX + 0.7, fillX - 0.7, sx);

      sampleResult[0] = lerp(trackBgRgb[0], fillR, edgeFill);
      sampleResult[1] = lerp(trackBgRgb[1], fillG, edgeFill);
      sampleResult[2] = lerp(trackBgRgb[2], fillB, edgeFill);
      sampleResult[3] = alpha;

      return sampleResult;
    }

    var softResult = [0, 0, 0, 0];

    // Lightweight 4-tap rotated-grid premultiplied anti-aliased track sampler
    function sampleTrackSoft(sx, sy, fillX) {
      var accR = 0;
      var accG = 0;
      var accB = 0;
      var accA = 0;

      for (var k = 0; k < 4; k++) {
        var off = tapOffsets[k];
        var tap = sampleTrackRgb(sx + off[0], sy + off[1], fillX);
        var ta = tap[3];
        if (ta > 0) {
          accR += tap[0] * ta;
          accG += tap[1] * ta;
          accB += tap[2] * ta;
          accA += ta;
        }
      }

      if (accA <= 0.0004) {
        softResult[0] = 0;
        softResult[1] = 0;
        softResult[2] = 0;
        softResult[3] = 0;
        return softResult;
      }

      softResult[0] = accR / accA;
      softResult[1] = accG / accA;
      softResult[2] = accB / accA;
      softResult[3] = accA * 0.25;
      return softResult;
    }

    // Pointer events, optical expansion and spring travel may all update in
    // the same display frame. Run the expensive pixel renderer only once.
    var renderRaf = 0;
    function render() {
      if (destroyed || renderRaf) return;
      renderRaf = global.requestAnimationFrame(function () {
        renderRaf = 0;
        renderNow();
      });
    }

    function renderNow() {
      if (destroyed) return;

      var data = frameImg.data;
      data.fill(0);

      var thumbCx = lerp(travelMin, travelMax, posNorm) + overX;
      // Fill is semantic; rubber-band overshoot moves the glass, not the value.
      var fillX = mode === "slider" ? lerp(trackLeft, trackRight, posNorm) : trackRight;

      var ty0 = Math.max(0, Math.floor(trackCy - trackHalfH - 2));
      var ty1 = Math.min(fullH - 1, Math.ceil(trackCy + trackHalfH + 2));
      var tx0 = Math.max(0, Math.floor(trackLeft - 2));
      var tx1 = Math.min(fullW - 1, Math.ceil(trackRight + 2));

      for (var y = ty0; y <= ty1; y++) {
        for (var x = tx0; x <= tx1; x++) {
          var track = sampleTrackRgb(x + 0.5, y + 0.5, fillX);

          if (track[3] <= 0) continue;

          var p = (y * fullW + x) * 4;

          data[p] = Math.round(track[0]);
          data[p + 1] = Math.round(track[1]);
          data[p + 2] = Math.round(track[2]);
          data[p + 3] = Math.round(track[3] * 255);
        }
      }

      var baseW = lerp(restThumbW, expThumbW, liquid);
      var baseH = lerp(restThumbH, expThumbH, liquid);
      var absStretch = Math.abs(clamp(stretch, -0.35, 0.35));

      var thumbW = baseW * (1 + 0.24 * absStretch);
      var thumbH = baseH * (1 - 0.14 * absStretch);

      var key = Math.round(thumbW) + "x" + Math.round(thumbH) + (dark ? "D" : "L");

      if (!lutCache || lutCache.key !== key) {
        lutCache = buildLensLut(thumbW, thumbH);
      }

      var ox = Math.round(thumbCx - lutCache.bcx);
      var oy = Math.round(trackCy - lutCache.bcy);
      var bw = lutCache.bw;
      var bh = lutCache.bh;

      var restStrength = clamp(1 - liquid, 0, 1);
      var tintOpacity = Math.pow(restStrength, 1.35) * restThumbOpacity;
      var pullGain = (mode === "switch" ? 0.25 : 0.2) + (mode === "switch" ? 0.75 : 0.8) * liquid;
      var magGain = 0.2 + 0.8 * liquid;
      var dispR = 1 - trackDispersion;
      var dispG = 1;
      var dispB = 1 + trackDispersion;
      var shadowLiquidScale = lerp(1, 0.68, liquid);
      var specScale = 0.25 + 0.75 * liquid;
      var veilBaseA = (dark ? 0.06 : 0.1) * liquid;
      var veilR = dark ? 235 : 255;
      var veilG = dark ? 242 : 255;
      var veilB = 255;

      for (var ly = 0; ly < bh; ly++) {
        var gy = oy + ly;

        if (gy < 0 || gy >= fullH) continue;

        for (var lx = 0; lx < bw; lx++) {
          var gx = ox + lx;

          if (gx < 0 || gx >= fullW) continue;

          var li = ly * bw + lx;
          var p = (gy * fullW + gx) * 4;

          var shadow = lutCache.shadow[li] * shadowLiquidScale;

          if (shadow > 0 && lutCache.cov[li] < 0.99) {
            var existingAlpha = data[p + 3] / 255;

            if (existingAlpha < 0.01) {
              data[p] = 0;
              data[p + 1] = 0;
              data[p + 2] = 0;
              data[p + 3] = Math.round(shadow * 255);
            } else {
              var shadowMix = shadow * 0.88;

              data[p] *= 1 - shadowMix;
              data[p + 1] *= 1 - shadowMix;
              data[p + 2] *= 1 - shadowMix;
            }
          }

          var coverage = lutCache.cov[li];

          if (coverage <= 0.002) continue;

          var sx = gx + 0.5;
          var sy = gy + 0.5;
          var basePx = lutCache.pullX[li] * pullGain;
          var basePy = lutCache.pullY[li] * pullGain;
          var mx = lutCache.magX[li] * magGain;
          var my = lutCache.magY[li] * magGain;

          // Refracted premultiplied RGB samples (zero opaque charcoal fill outside track)
          var sR = sampleTrackSoft(sx + basePx * dispR + mx, sy + basePy * dispR + my, fillX);
          var rA = sR[3];
          var premR = sR[0] * rA;

          var sG = sampleTrackSoft(sx + basePx * dispG + mx, sy + basePy * dispG + my, fillX);
          var gA = sG[3];
          var premG = sG[1] * gA;

          var sB = sampleTrackSoft(sx + basePx * dispB + mx, sy + basePy * dispB + my, fillX);
          var bA = sB[3];
          var premB = sB[2] * bA;

          var pA = clamp(Math.max(rA, gA, bA), 0, 1);

          // Optional cavity darkening only if caller explicitly set cavityStrength > 0
          var cavity = lutCache.cavity[li] * (0.25 + 0.75 * liquid);
          if (cavity > 0.001 && pA > 0.001) {
            premR = lerp(premR, 8 * pA, cavity);
            premG = lerp(premG, 9 * pA, cavity);
            premB = lerp(premB, 12 * pA, cavity);
          }

          // Subtle translucent glass body veil (keeps overhanging droplet legible yet clear)
          var va = veilBaseA * (1 - pA * 0.65);
          if (va > 0.0005) {
            premR = veilR * va + premR * (1 - va);
            premG = veilG * va + premG * (1 - va);
            premB = veilB * va + premB * (1 - va);
            pA = va + pA * (1 - va);
          }

          // Light-mode cool-neutral hairline outer definition on quiet unlit sides
          if (!dark) {
            var edgeDefA = lutCache.edgeHair[li] * 0.14 * lutCache.edgeDefMask[li];
            if (edgeDefA > 0.0005) {
              premR = 18 * edgeDefA + premR * (1 - edgeDefA);
              premG = 28 * edgeDefA + premG * (1 - edgeDefA);
              premB = 48 * edgeDefA + premB * (1 - edgeDefA);
              pA = edgeDefA + pA * (1 - edgeDefA);
            }
          }

          // Pure neutral white Fresnel specular rim on top (source-over)
          var specW = lutCache.specW[li];
          var specA = clamp(specW * specScale, 0, 0.96);
          if (specA > 0.0005) {
            premR = 255 * specA + premR * (1 - specA);
            premG = 255 * specA + premG * (1 - specA);
            premB = 255 * specA + premB * (1 - specA);
            pA = specA + pA * (1 - specA);
          }

          // Smoothly morph to solid crisp resting pill as liquid -> 0
          var lensR = premR;
          var lensG = premG;
          var lensB = premB;
          var lensA = pA;

          if (tintOpacity > 0.0005) {
            var restR = restBgRgb[0];
            var restG = restBgRgb[1];
            var restB = restBgRgb[2];

            var relY = (ly + 0.5 - lutCache.bcy) / Math.max(1, thumbH * 0.5);
            var shadeAmt =
              clamp(relY, 0, 1) * (dark ? 0.08 : 0.04) * restStrength;
            restR = restR * (1 - shadeAmt) + (dark ? 0 : 12 * shadeAmt);
            restG = restG * (1 - shadeAmt) + (dark ? 0 : 14 * shadeAmt);
            restB = restB * (1 - shadeAmt) + (dark ? 0 : 22 * shadeAmt);

            var lipAmt =
              Math.max(0, -relY) *
              specW *
              (dark ? 0.18 : 0.14) *
              restStrength;
            restR = clamp(restR + lipAmt * 255, 0, 255);
            restG = clamp(restG + lipAmt * 255, 0, 255);
            restB = clamp(restB + lipAmt * 255, 0, 255);

            lensR = lerp(premR, restR, tintOpacity);
            lensG = lerp(premG, restG, tintOpacity);
            lensB = lerp(premB, restB, tintOpacity);
            lensA = lerp(pA, 1, tintOpacity);
          }

          // Premultiplied Porter-Duff blend onto canvas buffer
          var dstAlpha = data[p + 3] / 255;
          var outA = lerp(dstAlpha, lensA, coverage);
          if (outA <= 0.001) {
            data[p] = 0;
            data[p + 1] = 0;
            data[p + 2] = 0;
            data[p + 3] = 0;
            continue;
          }

          var outPremR = lerp(data[p] * dstAlpha, lensR, coverage);
          var outPremG = lerp(data[p + 1] * dstAlpha, lensG, coverage);
          var outPremB = lerp(data[p + 2] * dstAlpha, lensB, coverage);

          data[p] = Math.round(clamp(outPremR / outA, 0, 255));
          data[p + 1] = Math.round(clamp(outPremG / outA, 0, 255));
          data[p + 2] = Math.round(clamp(outPremB / outA, 0, 255));
          data[p + 3] = Math.round(clamp(outA, 0, 1) * 255);
        }
      }

      ctx.putImageData(frameImg, 0, 0);

      if (focused) {
        ctx.save();
        ctx.strokeStyle = "#6ab0ff";
        ctx.lineWidth = 2.5 * dpr;

        var focusW = thumbW + 8 * dpr;
        var focusH = thumbH + 8 * dpr;

        ctx.beginPath();
        ctx.roundRect(
          thumbCx - focusW / 2,
          trackCy - focusH / 2,
          focusW,
          focusH,
          focusH / 2,
        );

        ctx.stroke();
        ctx.restore();
      }
    }

    function updateA11yValue() {
      if (mode === "switch") {
        a11yEl.setAttribute("aria-checked", posNorm >= 0.5 ? "true" : "false");
      } else {
        a11yEl.value = String(lerp(min, max, posNorm));
      }
    }

    function setLiquid(next, immediate) {
      next = clamp(next, 0, 1);

      if (liquidTween) {
        liquidTween.stop();
        liquidTween = null;
      }

      targetLiquid = next;

      if (immediate || prefersReducedMotion()) {
        liquid = next;
        render();
        return;
      }

      liquidTween = tweenValue({
        from: liquid,
        to: next,
        duration: next > liquid ? 270 : 320,
        ease: next > liquid ? EASE_EXPAND : EASE_SETTLE,

        onUpdate: function (v) {
          liquid = clamp(v, 0, 1);
          render();
        },

        onComplete: function () {
          liquid = next;
          liquidTween = null;
          render();
        },
      });
    }

    function setValue(nextNorm, emit, immediate) {
      var normalized = clamp(nextNorm, 0, 1);

      if (posTween) {
        posTween.stop();
        posTween = null;
      }

      if (immediate || prefersReducedMotion()) {
        posNorm = normalized;
        updateA11yValue();
        render();
      } else {
        var slideDist = Math.abs(normalized - posNorm);
        var slideMs = validNumber(opts.slideMs, 340, 1);

        posTween = tweenValue({
          from: posNorm,
          to: normalized,
          duration: Math.round(slideMs * (0.35 + 0.65 * slideDist)),
          ease: opts.slideEase || EASE_SETTLE,

          onUpdate: function (v) {
            posNorm = clamp(v, 0, 1);
            updateA11yValue();
            render();
          },

          onComplete: function () {
            posNorm = normalized;
            posTween = null;
            updateA11yValue();
            render();
          },
        });
      }

      if (emit && onChange) {
        onChange(
          mode === "switch" ? normalized >= 0.5 : lerp(min, max, normalized),
          normalized,
        );
      }
    }

    /* Gesture arbitration */

    var pointerId = null;
    var phase = "idle";
    var startX = 0;
    var startNorm = posNorm;
    var cancelNorm = posNorm;
    var overshootPx = 0;
    var lastX = 0;
    var lastT = 0;
    var holdTimer = 0;
    var tapTimer = 0;
    var stretchRaf = 0;
    var dragRelaxRaf = 0;

    function relaxHeldStretch(now) {
      dragRelaxRaf = 0;
      if (destroyed || phase !== "drag") return;
      if (now - lastT >= 42) {
        stretch *= 0.72;
        if (Math.abs(stretch) < 0.005) stretch = 0;
        render();
      }
      if (Math.abs(stretch) >= 0.005) {
        dragRelaxRaf = global.requestAnimationFrame(relaxHeldStretch);
      }
    }

    function clearTimers() {
      clearTimeout(holdTimer);
      clearTimeout(tapTimer);
      holdTimer = 0;
      tapTimer = 0;
    }

    function decayStretch() {
      if (destroyed) {
        stretchRaf = 0;
        return;
      }

      stretch *= 0.8;
      overX *= 0.72;

      if (Math.abs(stretch) < 0.005 && Math.abs(overX) < 0.2) {
        stretch = 0;
        overX = 0;
        stretchRaf = 0;
        render();
        return;
      }

      render();
      stretchRaf = global.requestAnimationFrame(decayStretch);
    }

    function releaseCapture(id) {
      if (id != null && container.releasePointerCapture) {
        try {
          if (!container.hasPointerCapture || container.hasPointerCapture(id)) {
            container.releasePointerCapture(id);
          }
        } catch (_) {}
      }
    }

    function onPointerDown(e) {
      if (destroyed || pointerId !== null || e.button > 0) return;

      clearTimers();

      if (stretchRaf) {
        global.cancelAnimationFrame(stretchRaf);
        stretchRaf = 0;
      }

      // Our canvas owns pointer input; the invisible native input remains
      // the keyboard/assistive-technology control, not a competing drag FSM.
      e.preventDefault();
      // A programmatic focus from a pointer gesture can match :focus-visible
      // on a native range input. Remember the actual input modality.
      pointerFocus = true;
      focused = false;
      if (a11yEl.focus) a11yEl.focus({ preventScroll: true });
      render();
      if (posTween) {
        posTween.stop();
        posTween = null;
      }
      overX = 0;
      stretch = 0;
      overshootPx = 0;
      cancelNorm = posNorm;
      pointerId = e.pointerId;

      if (container.setPointerCapture) {
        try {
          container.setPointerCapture(e.pointerId);
        } catch (_) {}
      }

      phase = "pending";
      startX = lastX = e.clientX;
      startNorm = posNorm;
      lastT = global.performance.now();

      var rect = container.getBoundingClientRect();
      var clickPx = (e.clientX - rect.left + opticalPadX) * dpr;

      if (mode === "slider") {
        var thumbCx = lerp(travelMin, travelMax, posNorm);

        if (Math.abs(clickPx - thumbCx) > restThumbW) {
          var jumpNorm = clamp(
            (clickPx - travelMin) / Math.max(1, travelMax - travelMin),
            0,
            1,
          );

          startNorm = jumpNorm;
          setValue(jumpNorm, true);
        }
      }

      holdTimer = setTimeout(
        function () {
          if (phase !== "pending") return;

          phase = "hold";
          setLiquid(1);
        },
        validNumber(opts.holdMs, 150, 1),
      );
    }

    function onPointerMove(e) {
      if (e.pointerId !== pointerId) return;

      var deltaX = e.clientX - startX;

      if ((phase === "pending" || phase === "hold") && Math.abs(deltaX) >= 3) {
        clearTimeout(holdTimer);
        phase = "drag";

        if (posTween) {
          posTween.stop();
          posTween = null;
        }

        if (targetLiquid < 1) {
          setLiquid(1);
        }
        posNorm = startNorm;
        lastX = startX;
      }

      if (phase !== "drag") return;

      var now = global.performance.now();
      var dt = Math.max(4, now - lastT);
      var movedCss = e.clientX - lastX;
      var velocity = movedCss / dt;

      stretch = clamp(stretch * 0.65 + velocity * 0.16, -0.35, 0.35);

      lastX = e.clientX;
      lastT = now;

      var travelCss = Math.max(1, (travelMax - travelMin) / dpr);

      // Integrate each movement against the *clamped* current value. Do not
      // accumulate a hidden distance beyond the track that must be retraced.
      // Overshoot is a bounded visual offset and never feeds back into value.
      var beforeNorm = posNorm;
      var raw = posNorm + movedCss / travelCss;
      var nextNorm = clamp(raw, 0, 1);
      if (raw < 0 || raw > 1) {
        var excess = (raw - nextNorm) * travelCss;
        if (overshootPx * excess < 0) overshootPx = 0;
        overshootPx = clamp(overshootPx + excess, -80, 80);
        overX = Math.sign(overshootPx) * rubberBand(Math.abs(overshootPx), 10, 38) * dpr;
      } else {
        overshootPx = 0;
        // Retract the decorative offset in the direction of reversal, rather
        // than teleporting the expanded lens back to its semantic center.
        overX = Math.sign(overX) * Math.max(0, Math.abs(overX) - Math.abs(movedCss) * dpr * 0.7);
      }
      if (prefersReducedMotion()) {
        overX = 0;
        stretch = 0;
      }
      posNorm = nextNorm;

      updateA11yValue();

      if (mode === "slider" && onChange && Math.abs(beforeNorm - posNorm) > 1e-7) {
        onChange(lerp(min, max, posNorm), posNorm);
      }

      if (!dragRelaxRaf && Math.abs(stretch) >= 0.005) {
        dragRelaxRaf = global.requestAnimationFrame(relaxHeldStretch);
      }
      render();
    }

    function finish(cancelled) {
      if (pointerId === null) return;

      clearTimers();
      if (dragRelaxRaf) {
        global.cancelAnimationFrame(dragRelaxRaf);
        dragRelaxRaf = 0;
      }

      var previousPhase = phase;
      var activePointerId = pointerId;

      pointerId = null;
      phase = "idle";

      releaseCapture(activePointerId);

      if (cancelled) {
        if (posTween) {
          posTween.stop();
          posTween = null;
        }
        posNorm = cancelNorm;
        overX = 0;
        stretch = 0;
        overshootPx = 0;
        updateA11yValue();
        if (mode === "slider" && onChange) onChange(lerp(min, max, posNorm), posNorm);
        render();

        if (!opts.stayLiquid) setLiquid(0);
        return;
      }

      if (previousPhase === "drag") {
        if (mode === "switch") {
          setValue(posNorm >= 0.5 ? 1 : 0, true);
        }

        if (!opts.stayLiquid) setLiquid(0);

        stretchRaf = global.requestAnimationFrame(decayStretch);
        return;
      }

      if (
        previousPhase === "pending" ||
        (previousPhase === "hold" && mode === "switch")
      ) {
        if (opts.tapBloom !== false) {
          setLiquid(1);

          tapTimer = setTimeout(function () {
            if (!opts.stayLiquid) setLiquid(0);
          }, 290);
        }

        if (mode === "switch") {
          setValue(posNorm >= 0.5 ? 0 : 1, true);
        }

        return;
      }

      if (!opts.stayLiquid) setLiquid(0);

      stretchRaf = global.requestAnimationFrame(decayStretch);
    }

    function onPointerUp(e) {
      if (e.pointerId === pointerId) finish(false);
    }

    function onPointerCancel(e) {
      if (e.pointerId === pointerId) finish(true);
    }

    function onLostCapture(e) {
      if (e.pointerId === pointerId) finish(false);
    }

    function onWindowBlur() {
      finish(true);
    }

    function onBlur() {
      focused = false;
      pointerFocus = false;
      finish(true);
      render();
    }

    function onKeyDown(e) {
      if (e.key === "Escape") finish(true);
      if (doc.activeElement === a11yEl &&
          (e.key.indexOf("Arrow") === 0 || e.key === "Home" || e.key === "End" ||
           e.key === "PageUp" || e.key === "PageDown" || e.key === " " || e.key === "Enter")) {
        pointerFocus = false;
        focused = true;
        render();
      }
    }

    function onFocus() {
      focused = !pointerFocus && (a11yEl.matches ? a11yEl.matches(":focus-visible") : true);
      render();
    }

    function onA11yInput() {
      if (mode !== "slider") return;

      if (pointerId !== null) return;
      if (posTween) {
        posTween.stop();
        posTween = null;
      }
      posNorm = clamp(
        (parseFloat(a11yEl.value) - min) / Math.max(1e-6, max - min),
        0,
        1,
      );

      if (onChange) {
        onChange(parseFloat(a11yEl.value), posNorm);
      }

      render();
    }

    function onA11yClick(e) {
      if (mode === "switch" && e.detail === 0) {
        setValue(posNorm >= 0.5 ? 0 : 1, true);
      }
    }

    container.addEventListener("pointerdown", onPointerDown);
    container.addEventListener("pointermove", onPointerMove);
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerCancel);
    container.addEventListener("lostpointercapture", onLostCapture);
    global.addEventListener("blur", onWindowBlur);

    a11yEl.addEventListener("focus", onFocus);
    a11yEl.addEventListener("blur", onBlur);
    a11yEl.addEventListener("input", onA11yInput);
    a11yEl.addEventListener("click", onA11yClick);

    global.addEventListener("keydown", onKeyDown);

    renderNow();

    var api = {
      _value: function () {
        return mode === "switch" ? posNorm >= 0.5 : lerp(min, max, posNorm);
      },

      _dark: function () {
        return dark;
      },

      _size: function () {
        return { w: cssW, h: cssH };
      },

      setValue: function (v, emit, immediate) {
        var normalized =
          mode === "switch"
            ? v
              ? 1
              : 0
            : (Number(v) - min) / Math.max(1e-6, max - min);

        setValue(normalized, emit, immediate);
      },

      setLiquid: setLiquid,

      setTheme: function (isDark) {
        dark = !!isDark;
        if (opts.cavityStrength == null) {
          cavityStrength = defaultCavity();
          lutCache = null;
        }

        trackBgRgb = opts.trackBg
          ? hexToRgb(opts.trackBg)
          : dark
            ? [54, 56, 62]
            : [206, 210, 218];

        restBgRgb = dark ? [242, 244, 248] : [255, 255, 255];

        lutCache = null;
        render();
      },

      render: render,

      destroy: function () {
        if (destroyed) return;
        destroyed = true;

        clearTimers();

        if (stretchRaf) global.cancelAnimationFrame(stretchRaf);
        if (dragRelaxRaf) global.cancelAnimationFrame(dragRelaxRaf);
        if (renderRaf) global.cancelAnimationFrame(renderRaf);
        if (liquidTween) liquidTween.stop();
        if (posTween) posTween.stop();

        if (pointerId !== null) {
          releaseCapture(pointerId);
        }

        pointerId = null;

        container.removeEventListener("pointerdown", onPointerDown);
        container.removeEventListener("pointermove", onPointerMove);
        container.removeEventListener("pointerup", onPointerUp);
        container.removeEventListener("pointercancel", onPointerCancel);
        container.removeEventListener("lostpointercapture", onLostCapture);
        global.removeEventListener("blur", onWindowBlur);

        a11yEl.removeEventListener("focus", onFocus);
        a11yEl.removeEventListener("blur", onBlur);
        a11yEl.removeEventListener("input", onA11yInput);
        a11yEl.removeEventListener("click", onA11yClick);

        global.removeEventListener("keydown", onKeyDown);

        if (canvas.parentNode === container) {
          container.removeChild(canvas);
        }

        if (a11yEl.parentNode === container) {
          container.removeChild(a11yEl);
        }

        container.classList.remove("lg-snell-control");
      },
    };

    return api;
  }

  function createSnellTrackControl(container, opts) {
    var currentOpts = Object.assign({}, opts || {});
    var current = createSnellTrackInstance(container, currentOpts);
    var wrapperDestroyed = false;

    var handle = {
      setValue: function () {
        if (wrapperDestroyed) return;
        return current.setValue.apply(current, arguments);
      },

      setLiquid: function () {
        if (wrapperDestroyed) return;
        return current.setLiquid.apply(current, arguments);
      },

      setTheme: function () {
        if (wrapperDestroyed) return;
        return current.setTheme.apply(current, arguments);
      },

      render: function () {
        if (wrapperDestroyed) return;
        return current.render.apply(current, arguments);
      },

      resize: function (nextWidth, nextHeight) {
        if (wrapperDestroyed) return null;

        var size = current._size();

        currentOpts = Object.assign({}, currentOpts, {
          value: current._value(),
          dark: current._dark(),
          width: nextWidth == null ? size.w : nextWidth,
          height: nextHeight == null ? size.h : nextHeight,
        });

        current.destroy();
        current = createSnellTrackInstance(container, currentOpts);

        return handle;
      },

      destroy: function () {
        if (wrapperDestroyed) return;
        wrapperDestroyed = true;
        current.destroy();
      },
    };

    return handle;
  }

  /* -----------------------------------------------------------------------
   * 6. Generic tap / hold / drag gesture FSM
   * -------------------------------------------------------------------- */

  function bindTapHoldDrag(el, opts) {
    opts = opts || {};

    if (!el) {
      throw new Error("bindTapHoldDrag requires an element.");
    }

    var axis = opts.axis === "y" ? "y" : "x";
    var min = validNumber(opts.min, 0);
    var max = validNumber(opts.max, 100);
    if (max <= min) max = min + 1;

    var pos = clamp(validNumber(opts.initial, 0), min, max);

    var holdMs = validNumber(opts.holdMs, 170, 1);
    var slopPx = validNumber(opts.slopPx, 3, 0);
    var tapBloomMs = validNumber(opts.tapBloomMs, 290, 1);
    var rubberLimit = validNumber(opts.rubberLimit, 10, 0);
    var rubberRange = validNumber(opts.rubberRange, 60, 0);

    var phase = "idle";
    var pointerId = null;
    var startCoord = 0;
    var startPos = pos;
    var lastCoord = 0;
    var lastTime = 0;
    var stretch = 0;

    var holdTimer = 0;
    var tapTimer = 0;
    var stretchRaf = 0;
    var suppressClick = false;
    var destroyed = false;

    var span = Math.max(1e-6, max - min);

    function coord(e) {
      return axis === "y" ? e.clientY : e.clientX;
    }

    function emit(expanded) {
      if (!opts.onFrame) return;

      opts.onFrame({
        pos: pos,
        progress: clamp((pos - min) / span, 0, 1),
        expanded: expanded,
        stretch: stretch,
        phase: phase,
      });
    }

    function cancelTimers() {
      clearTimeout(holdTimer);
      clearTimeout(tapTimer);
      holdTimer = 0;
      tapTimer = 0;
    }

    function releaseCapture(id) {
      if (id == null || !el.releasePointerCapture) return;

      try {
        if (!el.hasPointerCapture || el.hasPointerCapture(id)) {
          el.releasePointerCapture(id);
        }
      } catch (_) {}
    }

    function decayStretch() {
      if (destroyed) {
        stretchRaf = 0;
        return;
      }

      stretch *= 0.82;

      if (Math.abs(stretch) < 0.004) {
        stretch = 0;
        stretchRaf = 0;
        emit(false);
        return;
      }

      emit(false);
      stretchRaf = global.requestAnimationFrame(decayStretch);
    }

    function onDown(e) {
      if (
        destroyed ||
        el.disabled ||
        el.getAttribute("aria-disabled") === "true" ||
        pointerId !== null ||
        e.button > 0
      )
        return;

      cancelTimers();

      if (stretchRaf) {
        global.cancelAnimationFrame(stretchRaf);
        stretchRaf = 0;
      }

      pointerId = e.pointerId;

      if (el.setPointerCapture) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch (_) {}
      }

      phase = "pending";
      startCoord = lastCoord = coord(e);
      startPos = pos;
      lastTime = global.performance.now();

      holdTimer = setTimeout(function () {
        if (phase !== "pending") return;

        phase = "hold";
        stretch = 0.175;
        emit(true);

        if (typeof opts.onHold === "function") {
          opts.onHold({
            pos: pos,
            progress: clamp((pos - min) / span, 0, 1),
          });
        }
      }, holdMs);
    }

    function onMove(e) {
      if (e.pointerId !== pointerId) return;

      var current = coord(e);
      var delta = current - startCoord;

      if (
        (phase === "pending" || phase === "hold") &&
        Math.abs(delta) >= slopPx
      ) {
        clearTimeout(holdTimer);
        phase = "drag";
      }

      if (phase !== "drag") return;

      var now = global.performance.now();
      var dt = Math.max(4, now - lastTime);
      var velocity = (current - lastCoord) / dt;

      stretch = clamp(stretch * 0.65 + velocity * 0.18, -0.5, 0.5);

      lastCoord = current;
      lastTime = now;

      var raw = startPos + delta;

      if (raw < min) {
        pos = min - rubberBand(min - raw, rubberLimit, rubberRange);
      } else if (raw > max) {
        pos = max + rubberBand(raw - max, rubberLimit, rubberRange);
      } else {
        pos = raw;
      }

      emit(true);
    }

    function finish(cancelled) {
      if (pointerId === null) return;

      cancelTimers();

      var previous = phase;
      var activePointerId = pointerId;

      pointerId = null;
      releaseCapture(activePointerId);

      if (cancelled) {
        pos = startPos;
        phase = "idle";
        stretch = 0;
        emit(false);
        return;
      }

      if (previous === "drag") {
        suppressClick = true;

        global.requestAnimationFrame(function () {
          suppressClick = false;
        });

        pos = clamp(pos, min, max);
        phase = "idle";

        if (opts.onCommit) opts.onCommit(pos);

        stretchRaf = global.requestAnimationFrame(decayStretch);
        return;
      }

      if (previous === "pending") {
        phase = "tap";

        var next = opts.onTap ? opts.onTap() : undefined;

        if (typeof next === "number") {
          pos = clamp(next, min, max);
        }

        emit(true);

        tapTimer = setTimeout(function () {
          phase = "idle";
          stretch = 0;
          emit(false);
        }, tapBloomMs);

        return;
      }

      phase = "idle";
      stretchRaf = global.requestAnimationFrame(decayStretch);
    }

    function onUp(e) {
      if (e.pointerId === pointerId) finish(false);
    }

    function onCancel(e) {
      if (e.pointerId === pointerId) finish(true);
    }

    function onBlur() {
      finish(true);
    }

    function onKeyDown(e) {
      if (e.key === "Escape") finish(true);
    }

    function onClick(e) {
      if (!suppressClick) return;

      e.preventDefault();
      e.stopImmediatePropagation();
    }

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    el.addEventListener("click", onClick, true);

    global.addEventListener("blur", onBlur);
    global.addEventListener("keydown", onKeyDown);

    return {
      setPos: function (v) {
        pos = clamp(v, min, max);
        emit(false);
      },

      destroy: function () {
        if (destroyed) return;
        destroyed = true;

        cancelTimers();

        if (stretchRaf) {
          global.cancelAnimationFrame(stretchRaf);
          stretchRaf = 0;
        }

        if (pointerId !== null) {
          releaseCapture(pointerId);
        }

        pointerId = null;

        el.removeEventListener("pointerdown", onDown);
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onCancel);
        el.removeEventListener("click", onClick, true);

        global.removeEventListener("blur", onBlur);
        global.removeEventListener("keydown", onKeyDown);
      },
    };
  }

  /* -----------------------------------------------------------------------
   * 7. Hold-to-confirm action
   *
   * Ordinary clicks are always suppressed. The action runs only after the
   * hold duration has elapsed. Pointer and keyboard input are both handled.
   * -------------------------------------------------------------------- */

  function bindHoldAction(el, opts) {
    opts = opts || {};

    if (!el) {
      throw new Error("bindHoldAction requires an element.");
    }

    var durationMs = validNumber(opts.durationMs, 650, 1);
    var raf = 0;
    var start = 0;
    var active = false;
    var destroyed = false;
    var pointerId = null;
    var keyboardKey = null;
    var completed = false;

    function setProgress(value) {
      el.style.setProperty("--lg-hold", clamp(value, 0, 1).toFixed(3));
    }

    function reset() {
      if (raf) {
        global.cancelAnimationFrame(raf);
        raf = 0;
      }

      active = false;
      keyboardKey = null;
      completed = false;

      el.classList.remove("is-holding");
      setProgress(0);
    }

    function begin() {
      if (
        destroyed ||
        el.disabled ||
        el.getAttribute("aria-disabled") === "true" ||
        active
      )
        return;

      active = true;
      completed = false;
      start = global.performance.now();

      el.classList.add("is-holding");

      function tick(now) {
        if (!active || destroyed) return;

        var progress = clamp((now - start) / durationMs, 0, 1);
        setProgress(progress);

        if (progress >= 1) {
          completed = true;
          active = false;
          raf = 0;
          el.classList.remove("is-holding");

          if (typeof opts.onComplete === "function") {
            opts.onComplete();
          }

          return;
        }

        raf = global.requestAnimationFrame(tick);
      }

      raf = global.requestAnimationFrame(tick);
    }

    function releaseCapture(id) {
      if (id == null || !el.releasePointerCapture) return;

      try {
        if (!el.hasPointerCapture || el.hasPointerCapture(id)) {
          el.releasePointerCapture(id);
        }
      } catch (_) {}
    }

    function onDown(e) {
      if (e.button > 0 || pointerId !== null) return;

      pointerId = e.pointerId;

      if (el.setPointerCapture) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch (_) {}
      }

      begin();
    }

    function onUp(e) {
      if (e.pointerId !== pointerId) return;

      var id = pointerId;
      pointerId = null;
      releaseCapture(id);
      reset();
    }

    function onKeyDown(e) {
      if (e.key === "Escape") {
        reset();
        return;
      }

      if (!e.repeat && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        keyboardKey = e.key;
        begin();
      }
    }

    function onKeyUp(e) {
      if (keyboardKey && (e.key === " " || e.key === "Enter")) {
        reset();
      }
    }

    function onClick(e) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }

    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onUp);
    el.addEventListener("keydown", onKeyDown);
    el.addEventListener("keyup", onKeyUp);
    el.addEventListener("blur", reset);
    el.addEventListener("click", onClick, true);

    return function destroyHoldAction() {
      if (destroyed) return;
      destroyed = true;

      if (pointerId !== null) {
        releaseCapture(pointerId);
        pointerId = null;
      }

      reset();

      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onUp);
      el.removeEventListener("keydown", onKeyDown);
      el.removeEventListener("keyup", onKeyUp);
      el.removeEventListener("blur", reset);
      el.removeEventListener("click", onClick, true);
    };
  }

  /* -----------------------------------------------------------------------
   * 8. Dual spring indicator
   * -------------------------------------------------------------------- */

  function createDualSpringIndicator(indicatorEl, opts) {
    opts = opts || {};

    if (!indicatorEl) {
      throw new Error("createDualSpringIndicator requires an element.");
    }

    var axis = opts.axis === "y" ? "y" : "x";
    var leadK = validNumber(opts.leadStiffness, 720, 0.01);
    var trailK = validNumber(opts.trailStiffness, 320, 0.01);
    var damping = validNumber(opts.damping, 38, 0.01);

    var reduced = getReducedMotionQuery();

    var s = 0;
    var e = 0;
    var vs = 0;
    var ve = 0;

    var targetS = 0;
    var targetE = 0;

    var kS = leadK;
    var kE = leadK;

    var raf = 0;
    var lastT = 0;
    var initialized = false;
    var destroyed = false;

    function apply() {
      var startPx = Math.round(s);
      var sizePx = Math.max(0, Math.round(e - s));

      if (axis === "y") {
        indicatorEl.style.transform = "translate3d(0, " + startPx + "px, 0)";

        indicatorEl.style.height = sizePx + "px";
      } else {
        indicatorEl.style.transform = "translate3d(" + startPx + "px, 0, 0)";

        indicatorEl.style.width = sizePx + "px";
      }
    }

    function step(now) {
      if (destroyed) {
        raf = 0;
        return;
      }

      var elapsed = clamp((now - lastT) / 1000, 0, 0.1);
      lastT = now;

      var remaining = elapsed;
      var maxStep = 1 / 120;

      while (remaining > 0) {
        var dt = Math.min(maxStep, remaining);
        remaining -= dt;

        vs += ((targetS - s) * kS - vs * damping) * dt;
        ve += ((targetE - e) * kE - ve * damping) * dt;

        s += vs * dt;
        e += ve * dt;
      }

      apply();

      var settled =
        Math.abs(targetS - s) < 0.25 &&
        Math.abs(targetE - e) < 0.25 &&
        Math.abs(vs) < 0.5 &&
        Math.abs(ve) < 0.5;

      if (settled) {
        s = targetS;
        e = targetE;
        vs = 0;
        ve = 0;

        apply();
        raf = 0;
        return;
      }

      raf = global.requestAnimationFrame(step);
    }

    return {
      moveTo: function (nextStart, nextEnd, moveOpts) {
        if (destroyed) return;

        nextStart = validNumber(nextStart, 0);
        nextEnd = validNumber(nextEnd, nextStart);

        var immediate = moveOpts && moveOpts.immediate;

        targetS = nextStart;
        targetE = nextEnd;

        if (!initialized || immediate || (reduced && reduced.matches)) {
          initialized = true;

          s = targetS;
          e = targetE;
          vs = 0;
          ve = 0;

          if (raf) global.cancelAnimationFrame(raf);

          raf = 0;
          apply();

          return;
        }

        if (nextStart + nextEnd >= s + e) {
          kE = leadK;
          kS = trailK;
        } else {
          kS = leadK;
          kE = trailK;
        }

        if (!raf) {
          lastT = global.performance.now();
          raf = global.requestAnimationFrame(step);
        }
      },

      destroy: function () {
        if (destroyed) return;
        destroyed = true;

        if (raf) {
          global.cancelAnimationFrame(raf);
          raf = 0;
        }
      },
    };
  }

  /* -----------------------------------------------------------------------
   * 3b. Browser Refraction Capability Detection, Tier-2 Clone & Tier-3 Bridge
   * -------------------------------------------------------------------- */

  function detectRefractionSupport() {
    var ua = (global.navigator && global.navigator.userAgent) || "";
    var isBlink = /Chrome|Chromium|Edg|OPR|Brave|Vivaldi/i.test(ua) && !/iP(hone|od|ad)/i.test(ua);
    var isWebKit = /AppleWebKit/i.test(ua) && !isBlink;
    var isGecko = /Gecko\//i.test(ua) && !/like Gecko/i.test(ua);
    var hasBackdropFilter = false;
    try {
      hasBackdropFilter =
        !!(global.CSS &&
          global.CSS.supports &&
          (global.CSS.supports("backdrop-filter", "blur(2px)") ||
            global.CSS.supports("-webkit-backdrop-filter", "blur(2px)")));
    } catch (e) {}

    // Chromium/Blink parses backdrop-filter: url(#...) as valid in CSS.supports(),
    // yet silently skips SVG displacement on backdrop pixels.
    var hasSvgBackdropRefraction = !isBlink && (isWebKit || isGecko) && hasBackdropFilter;

    var hasWebGL = false;
    if (global.SnellLensWebGL && typeof global.SnellLensWebGL.isSupported === "function") {
      hasWebGL = global.SnellLensWebGL.isSupported();
    } else if (typeof document !== "undefined") {
      try {
        var c = document.createElement("canvas");
        var gl = c.getContext("webgl") || c.getContext("experimental-webgl");
        if (gl) {
          hasWebGL = true;
          var ext = gl.getExtension("WEBGL_lose_context");
          if (ext) ext.loseContext();
        }
      } catch (e) {}
    }

    return {
      isBlink: isBlink,
      isWebKit: isWebKit,
      isGecko: isGecko,
      hasWebGL: hasWebGL,
      hasBackdropFilter: hasBackdropFilter,
      hasSvgBackdropRefraction: hasSvgBackdropRefraction,
      recommendedTier: function (opts) {
        opts = opts || {};
        var heroOrMorph = !!opts.morph || !!opts.heroLens || !!opts.video || !!opts.internalLights;
        if (heroOrMorph && hasWebGL) return "webgl";
        if (!hasSvgBackdropRefraction && opts.hasStaticSource !== false) return "clone";
        if (hasSvgBackdropRefraction) return "svg-backdrop";
        return hasWebGL ? "webgl" : "css-blur";
      },
    };
  }

  function renderSpecularRimCanvas(canvas, w, h, opts) {
    opts = opts || {};
    return buildSnellLensMaps(
      w,
      h,
      Object.assign({}, opts, {
        specCanvas: canvas,
        skipSpecUrl: true,
        skipMapUrl: true,
      }),
    );
  }

  function sanitizeClonedNode(node) {
    if (!node || node.nodeType !== 1) return;
    var stripAttrs = ["id", "name", "for", "autofocus"];
    for (var i = 0; i < stripAttrs.length; i++) {
      if (node.hasAttribute(stripAttrs[i])) node.removeAttribute(stripAttrs[i]);
    }
    if (node.tagName === "SCRIPT") {
      if (node.parentNode) node.parentNode.removeChild(node);
      return;
    }
    var interactive = /^(A|BUTTON|INPUT|SELECT|TEXTAREA|IFRAME)$/.test(node.tagName);
    if (interactive) {
      node.setAttribute("tabindex", "-1");
      node.setAttribute("aria-hidden", "true");
    }
    var children = node.children ? Array.prototype.slice.call(node.children) : [];
    for (var c = 0; c < children.length; c++) {
      sanitizeClonedNode(children[c]);
    }
  }

  function createCloneRefraction(surfaceEl, opts) {
    opts = opts || {};
    if (!surfaceEl || !surfaceEl.ownerDocument) {
      throw new Error("createCloneRefraction requires a surface element.");
    }
    if (!opts.source) {
      throw new Error("createCloneRefraction requires opts.source element to clone.");
    }

    var doc = surfaceEl.ownerDocument;
    var sourceEl = opts.source;
    var useRgb = opts.useRgb !== false;
    var destroyed = false;
    var ownRim = false;
    var rim = opts.rim || null;

    if (!rim) {
      var lensOpts = Object.assign(
        {
          morphMode: "raf",
          lockProfile: true,
          darkScene: opts.darkScene !== false,
          innerBounce: false,
        },
        opts.lensOpts || {},
      );
      rim = attachSnellRim(surfaceEl, lensOpts);
      ownRim = true;
    }

    var ids = rim.getFilterIds ? rim.getFilterIds() : null;
    var viewport = doc.createElement("div");
    viewport.className = "lg-clone-viewport";
    viewport.setAttribute("aria-hidden", "true");
    viewport.setAttribute("inert", "");

    var inner = doc.createElement("div");
    inner.className = "lg-clone-inner";
    viewport.appendChild(inner);

    var firstAnchor = surfaceEl.querySelector(".lg-morph-rim, .lg-snell-rim, .lg-rim, .lg-content");
    surfaceEl.insertBefore(viewport, firstAnchor || null);
    surfaceEl.classList.add("is-clone-refraction");

    if (ids) {
      var fId = useRgb ? ids.rgbFilter : ids.filter;
      viewport.style.filter = "url(#" + fId + ")";
      viewport.style.webkitFilter = "url(#" + fId + ")";
    }

    function applyFilterChain() {
      var blurPx = validNumber(opts.blurPx, 3, 0, 64);
      var sat = validNumber(opts.saturate, 1.55, 0, 4);
      var bright = validNumber(opts.brightness, 1.06, 0, 3);
      var chain = "blur(" + blurPx + "px) saturate(" + sat + ") brightness(" + bright + ")";
      inner.style.filter = chain;
      inner.style.webkitFilter = chain;
    }

    function refreshClone() {
      if (destroyed) return;
      while (inner.firstChild) inner.removeChild(inner.firstChild);
      var cloned = sourceEl.cloneNode(true);
      sanitizeClonedNode(cloned);
      cloned.style.margin = "0";
      cloned.style.width = "100%";
      cloned.style.height = "100%";
      cloned.style.boxSizing = "border-box";
      cloned.style.pointerEvents = "none";
      inner.appendChild(cloned);
      sync();
    }

    function sync() {
      if (destroyed) return;
      var sr = sourceEl.getBoundingClientRect();
      var er = surfaceEl.getBoundingClientRect();
      var ox = er.left - sr.left;
      var oy = er.top - sr.top;
      inner.style.width = Math.max(1, sr.width) + "px";
      inner.style.height = Math.max(1, sr.height) + "px";
      inner.style.transform = "translate3d(" + (-ox) + "px, " + (-oy) + "px, 0)";
      if (rim && typeof rim.syncSize === "function") {
        rim.syncSize();
      }
    }

    var onScrollOrResize = function () {
      sync();
    };
    if (opts.syncOnScroll !== false) {
      global.addEventListener("scroll", onScrollOrResize, { passive: true, capture: true });
    }
    if (opts.syncOnResize !== false) {
      global.addEventListener("resize", onScrollOrResize, { passive: true });
    }

    var ro = null;
    if (global.ResizeObserver) {
      ro = new global.ResizeObserver(sync);
      ro.observe(sourceEl);
      ro.observe(surfaceEl);
    }

    applyFilterChain();
    refreshClone();

    return {
      tier: "clone",
      viewport: viewport,
      inner: inner,
      rim: rim,
      sync: sync,
      refreshClone: refreshClone,
      setFilterOptions: function (next) {
        if (destroyed || !next) return;
        opts = Object.assign({}, opts, next);
        if (next.useRgb !== undefined) {
          useRgb = !!next.useRgb;
          if (ids) {
            var fId = useRgb ? ids.rgbFilter : ids.filter;
            viewport.style.filter = "url(#" + fId + ")";
            viewport.style.webkitFilter = "url(#" + fId + ")";
          }
        }
        applyFilterChain();
      },
      destroy: function () {
        if (destroyed) return;
        destroyed = true;
        global.removeEventListener("scroll", onScrollOrResize, { capture: true });
        global.removeEventListener("resize", onScrollOrResize);
        if (ro) {
          ro.disconnect();
          ro = null;
        }
        if (viewport.parentNode === surfaceEl) {
          surfaceEl.removeChild(viewport);
        }
        surfaceEl.classList.remove("is-clone-refraction");
        if (ownRim && rim && typeof rim.destroy === "function") {
          rim.destroy();
        }
      },
    };
  }

  function createWebGLLens(opts) {
    opts = opts || {};
    if (global.SnellLensWebGL && typeof global.SnellLensWebGL.create === "function") {
      return global.SnellLensWebGL.create(opts);
    }
    if (typeof opts.onFallback === "function") {
      opts.onFallback("snell-lens-webgl-not-loaded");
    }
    return null;
  }

  /* -----------------------------------------------------------------------
   * 9. Public API
   * -------------------------------------------------------------------- */

  var SnellGlass = {
    concentricRadius: concentricRadius,
    recommendedCornerRadius: recommendedCornerRadius,
    convexSquircleProfile: convexSquircleProfile,
    snellDeflection: snellDeflection,
    buildSnellLensMaps: buildSnellLensMaps,

    detectRefractionSupport: detectRefractionSupport,
    renderSpecularRimCanvas: renderSpecularRimCanvas,
    ensureSvgDefs: ensureSvgDefs,
    attachSnellRim: attachSnellRim,
    createCloneRefraction: createCloneRefraction,
    createWebGLLens: createWebGLLens,

    createSnellTrackControl: createSnellTrackControl,

    rubberBand: rubberBand,
    stretchDimensions: stretchDimensions,
    cubicBezier: cubicBezier,
    EASE_EXPAND: EASE_EXPAND,
    EASE_SETTLE: EASE_SETTLE,
    tweenValue: tweenValue,

    bindTapHoldDrag: bindTapHoldDrag,
    bindHoldAction: bindHoldAction,
    createDualSpringIndicator: createDualSpringIndicator,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = SnellGlass;
  }

  global.SnellGlass = SnellGlass;
})(typeof window !== "undefined" ? window : globalThis);
