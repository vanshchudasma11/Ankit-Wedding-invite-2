/**
 * Ankit & Vanshita — Royal Wedding Invitation
 * True 60fps Three.js / WebGL 3D Silk Envelope Opening Component
 *
 * Preloads all silk, embroidered peony, and official A&V monogram artwork,
 * constructs sculpted multi-layered 3D flaps, center-parting wing doors,
 * metallic 3D spinning medallion seal, additive volumetric rays & stardust,
 * and an emerging ivory invitation card driven by a single coordinated
 * requestAnimationFrame timeline.
 */
(function () {
  "use strict";

  const CARD_W = 3.0;
  const CARD_H = 5.35;
  const TOTAL_DURATION = 4.15; // seconds from trigger to homepage settle
  const REVEAL_TIME = 3.35;    // homepage stays hidden until physical doors & card have opened

  const ASSETS = {
    silk: "assets/luxury/burgundy-silk-bg.webp",
    logo: "assets/luxury/official-av-logo.webp",
    peony: "assets/luxury/embroidered-peony.webp",
  };

  // Smooth deterministic easing curves
  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const seg = (t, start, end) => clamp01((t - start) / (end - start));
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);
  const easeInOutCubic = (x) =>
    x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const easeOutQuart = (x) => 1 - Math.pow(1 - x, 4);
  const easeInOutQuart = (x) =>
    x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
  const smoothstep = (x) => x * x * (3 - 2 * x);

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to preload ${src}`));
      img.src = src;
    });
  }

  async function preloadAllArtwork() {
    const fontsPromise =
      document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    const [silkImg, logoImg, peonyImg] = await Promise.all([
      loadImage(ASSETS.silk),
      loadImage(ASSETS.logo),
      loadImage(ASSETS.peony),
      fontsPromise,
    ]);
    return { silkImg, logoImg, peonyImg };
  }

  /* --------------------------------------------------------------------------
     Procedural Couture Silk, Piping, Crest & Ivory Card Texture Builders
     -------------------------------------------------------------------------- */

  function paintBurgundySilkBase(ctx, w, h, silkImg, knotX, knotY) {
    // Rich silk base scaled cleanly to cover panel
    ctx.save();
    const scale = Math.max(w / silkImg.width, h / silkImg.height);
    const dw = silkImg.width * scale;
    const dh = silkImg.height * scale;
    ctx.drawImage(silkImg, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);

    // Deep wine velvet glaze + warm crimson highlight near center waist knot
    const rad = ctx.createRadialGradient(knotX, knotY, 18, knotX, knotY, Math.max(w, h) * 0.8);
    rad.addColorStop(0, "rgba(148, 18, 52, 0.34)");
    rad.addColorStop(0.45, "rgba(74, 4, 22, 0.54)");
    rad.addColorStop(1, "rgba(22, 1, 7, 0.82)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);

    // Softly blurred couture satin folds converging gently toward center waist
    const foldCanvas = document.createElement("canvas");
    foldCanvas.width = 256;
    foldCanvas.height = 256;
    const fctx = foldCanvas.getContext("2d");
    const kx = (knotX / w) * 256;
    const ky = (knotY / h) * 256;
    fctx.filter = "blur(10px)";
    for (let i = 0; i < 16; i++) {
      const ang = (Math.PI * 2 * i) / 16;
      const spread = 0.08 + (i % 3) * 0.025;
      fctx.beginPath();
      fctx.moveTo(kx, ky);
      fctx.lineTo(kx + Math.cos(ang - spread) * 320, ky + Math.sin(ang - spread) * 320);
      fctx.lineTo(kx + Math.cos(ang + spread) * 320, ky + Math.sin(ang + spread) * 320);
      fctx.closePath();
      fctx.fillStyle = i % 2 === 0 ? "rgba(255, 165, 190, 0.16)" : "rgba(18, 0, 5, 0.36)";
      fctx.fill();
    }
    ctx.globalCompositeOperation = "soft-light";
    ctx.drawImage(foldCanvas, 0, 0, w, h);
    ctx.restore();
  }

  function strokeChampagnePiping(ctx, buildPath, lineWidth) {
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Soft stitched crease shadow under cord
    ctx.save();
    ctx.translate(0, lineWidth * 0.45);
    buildPath();
    ctx.strokeStyle = "rgba(12, 0, 4, 0.72)";
    ctx.lineWidth = lineWidth * 1.65;
    ctx.stroke();
    ctx.restore();

    // Burnished antique-gold base piping
    buildPath();
    const grad = ctx.createLinearGradient(0, 0, ctx.canvas.width, ctx.canvas.height);
    grad.addColorStop(0, "#b88a32");
    grad.addColorStop(0.28, "#f7e7b8");
    grad.addColorStop(0.55, "#d8af52");
    grad.addColorStop(0.82, "#fff5d8");
    grad.addColorStop(1, "#a37522");
    ctx.strokeStyle = grad;
    ctx.lineWidth = lineWidth;
    ctx.stroke();

    // Razor pearl-gold specular crest highlight
    buildPath();
    ctx.strokeStyle = "rgba(255, 250, 232, 0.78)";
    ctx.lineWidth = Math.max(1.5, lineWidth * 0.32);
    ctx.stroke();
    ctx.restore();
  }

  function drawEmbossedFloralBranch(ctx, peonyImg, x, y, size, flipX, rotRad) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotRad);
    if (flipX) ctx.scale(-1, 1);

    // Subtle embroidered gold stem sprays radiating behind peony
    ctx.strokeStyle = "rgba(228, 190, 128, 0.65)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-size * 0.08, -size * 0.36);
    ctx.quadraticCurveTo(-size * 0.14, -size * 0.68, -size * 0.04, -size * 0.92);
    ctx.moveTo(size * 0.14, size * 0.32);
    ctx.quadraticCurveTo(size * 0.28, size * 0.58, size * 0.12, size * 0.84);
    ctx.stroke();

    ctx.shadowColor = "rgba(8, 0, 2, 0.75)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    ctx.drawImage(peonyImg, -size * 0.5, -size * 0.5, size, size);
    ctx.restore();
  }

  function buildWingTexture(side, silkImg, peonyImg) {
    const w = 512;
    const h = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    const isLeft = side === "left";
    // Scalloped wing fills horizontally past center top seam so ZERO cavity shows while closed
    const knotX = isLeft ? w * 0.92 : w * 0.08;
    const knotY = h * 0.5;

    const defineWingShape = () => {
      ctx.beginPath();
      if (isLeft) {
        ctx.moveTo(0, 0);
        ctx.lineTo(w * 0.92, 0);
        ctx.lineTo(w * 0.95, h * 0.5);
        ctx.lineTo(w * 0.9, h);
        ctx.lineTo(0, h);
        ctx.closePath();
      } else {
        ctx.moveTo(w, 0);
        ctx.lineTo(w * 0.08, 0);
        ctx.lineTo(w * 0.05, h * 0.5);
        ctx.lineTo(w * 0.1, h);
        ctx.lineTo(w, h);
        ctx.closePath();
      }
    };

    ctx.save();
    defineWingShape();
    ctx.clip();

    paintBurgundySilkBase(ctx, w, h, silkImg, knotX, knotY);

    // Outer double antique-gold hairline border inside door face
    ctx.strokeStyle = "rgba(232, 200, 126, 0.55)";
    ctx.lineWidth = 2.5;
    const margin = 18;
    ctx.beginPath();
    if (isLeft) {
      ctx.moveTo(margin, h - margin);
      ctx.lineTo(margin, margin);
      ctx.lineTo(w * 0.16, margin);
    } else {
      ctx.moveTo(w - margin, h - margin);
      ctx.lineTo(w - margin, margin);
      ctx.lineTo(w * 0.84, margin);
    }
    ctx.stroke();

    // Embroidered 3D burgundy peonies integrated directly onto the wing panels (frame_00.00s)
    if (isLeft) {
      drawEmbossedFloralBranch(ctx, peonyImg, w * 0.27, h * 0.38, 190, false, -0.14);
      drawEmbossedFloralBranch(ctx, peonyImg, w * 0.21, h * 0.73, 155, false, 0.42);
    } else {
      drawEmbossedFloralBranch(ctx, peonyImg, w * 0.73, h * 0.62, 190, true, 0.14);
      drawEmbossedFloralBranch(ctx, peonyImg, w * 0.79, h * 0.29, 155, true, -0.35);
    }
    ctx.restore();

    // Champagne-gold cord piping along the sculpted scalloped S-seam (matching reference curve)
    strokeChampagnePiping(
      ctx,
      () => {
        ctx.beginPath();
        if (isLeft) {
          ctx.moveTo(w * 0.18, 0);
          ctx.bezierCurveTo(w * 0.44, h * 0.24, w * 0.78, h * 0.38, w * 0.95, h * 0.5);
          ctx.bezierCurveTo(w * 0.72, h * 0.62, w * 0.34, h * 0.8, 0, h);
        } else {
          ctx.moveTo(w * 0.82, 0);
          ctx.bezierCurveTo(w * 0.56, h * 0.24, w * 0.22, h * 0.38, w * 0.05, h * 0.5);
          ctx.bezierCurveTo(w * 0.28, h * 0.62, w * 0.66, h * 0.8, w, h);
        }
      },
      5.5
    );

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildTopFlapTexture(silkImg) {
    const w = 1024;
    const h = 640;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    const buildScallop = () => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h * 0.14);
      ctx.bezierCurveTo(w * 0.86, h * 0.28, w * 0.75, h * 0.24, w * 0.68, h * 0.36);
      ctx.bezierCurveTo(w * 0.61, h * 0.48, w * 0.56, h * 0.78, w * 0.5, h * 0.92);
      ctx.bezierCurveTo(w * 0.44, h * 0.78, w * 0.39, h * 0.48, w * 0.32, h * 0.36);
      ctx.bezierCurveTo(w * 0.25, h * 0.24, w * 0.14, h * 0.28, 0, h * 0.14);
      ctx.closePath();
    };

    ctx.save();
    buildScallop();
    ctx.clip();
    paintBurgundySilkBase(ctx, w, h, silkImg, w * 0.5, h * 0.92);

    // Subtle pearl/gold fleur-de-lis crest centered under top seam
    ctx.save();
    ctx.translate(w * 0.5, h * 0.19);
    const cg = ctx.createLinearGradient(-90, -50, 90, 50);
    cg.addColorStop(0, "#b98a32");
    cg.addColorStop(0.35, "#fff4d1");
    cg.addColorStop(0.7, "#d7ab4b");
    cg.addColorStop(1, "#f7e6b2");
    ctx.fillStyle = cg;
    ctx.shadowColor = "rgba(8, 0, 2, 0.85)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;

    ctx.beginPath();
    ctx.moveTo(0, -52);
    ctx.bezierCurveTo(14, -26, 20, -10, 14, 8);
    ctx.bezierCurveTo(28, -8, 52, -14, 64, 6);
    ctx.bezierCurveTo(44, 14, 28, 18, 18, 18);
    ctx.bezierCurveTo(32, 30, 68, 34, 118, 18);
    ctx.bezierCurveTo(78, 44, 40, 42, 14, 30);
    ctx.lineTo(0, 52);
    ctx.lineTo(-14, 30);
    ctx.bezierCurveTo(-40, 42, -78, 44, -118, 18);
    ctx.bezierCurveTo(-68, 34, -32, 30, -18, 18);
    ctx.bezierCurveTo(-28, 18, -44, 14, -64, 6);
    ctx.bezierCurveTo(-52, -14, -28, -8, -14, 8);
    ctx.bezierCurveTo(-20, -10, -14, -26, 0, -52);
    ctx.closePath();
    ctx.fill();

    // Jewel pearl center
    ctx.beginPath();
    ctx.arc(0, 8, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#fffaf0";
    ctx.fill();
    ctx.restore();
    ctx.restore();

    // Scalloped champagne-gold border piping
    strokeChampagnePiping(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(0, h * 0.14);
        ctx.bezierCurveTo(w * 0.14, h * 0.28, w * 0.25, h * 0.24, w * 0.32, h * 0.36);
        ctx.bezierCurveTo(w * 0.39, h * 0.48, w * 0.44, h * 0.78, w * 0.5, h * 0.92);
        ctx.bezierCurveTo(w * 0.56, h * 0.78, w * 0.61, h * 0.48, w * 0.68, h * 0.36);
        ctx.bezierCurveTo(w * 0.75, h * 0.24, w * 0.86, h * 0.28, w, h * 0.14);
      },
      7.5
    );

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildBottomRibbonTexture(silkImg) {
    const w = 1024;
    const h = 760;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    // Draw full lower envelope pocket with twin cascaded ribbon pleats (frame_00.00s)
    const defineLowerPocket = () => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.bezierCurveTo(w * 0.2, h * 0.62, w * 0.38, h * 0.24, w * 0.5, h * 0.06);
      ctx.bezierCurveTo(w * 0.62, h * 0.24, w * 0.8, h * 0.62, w, h);
      ctx.closePath();
    };

    ctx.save();
    defineLowerPocket();
    ctx.clip();
    paintBurgundySilkBase(ctx, w, h, silkImg, w * 0.5, h * 0.08);
    ctx.restore();

    strokeChampagnePiping(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.bezierCurveTo(w * 0.2, h * 0.62, w * 0.38, h * 0.24, w * 0.5, h * 0.06);
        ctx.bezierCurveTo(w * 0.62, h * 0.24, w * 0.8, h * 0.62, w, h);
      },
      6.5
    );

    // Overlapping cascading left & right silk ribbon bow tails in center foreground
    const drawTail = (buildTail, highlightOffset) => {
      ctx.save();
      buildTail();
      ctx.clip();
      paintBurgundySilkBase(ctx, w, h, silkImg, w * 0.5 + highlightOffset, h * 0.12);
      ctx.restore();
      strokeChampagnePiping(ctx, buildTail, 6);
    };

    drawTail(() => {
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.08);
      ctx.bezierCurveTo(w * 0.36, h * 0.36, w * 0.31, h * 0.56, w * 0.3, h * 0.69);
      ctx.bezierCurveTo(w * 0.39, h * 0.59, w * 0.44, h * 0.57, w * 0.48, h * 0.72);
      ctx.bezierCurveTo(w * 0.53, h * 0.5, w * 0.52, h * 0.25, w * 0.5, h * 0.08);
      ctx.closePath();
    }, -36);

    drawTail(() => {
      ctx.beginPath();
      ctx.moveTo(w * 0.5, h * 0.08);
      ctx.bezierCurveTo(w * 0.45, h * 0.38, w * 0.46, h * 0.58, w * 0.49, h * 0.72);
      ctx.bezierCurveTo(w * 0.61, h * 0.58, w * 0.66, h * 0.4, w * 0.61, h * 0.22);
      ctx.closePath();
    }, 34);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildVelvetBackTexture() {
    const w = 1024;
    const h = 1536;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    const rg = ctx.createRadialGradient(w * 0.5, h * 0.48, 30, w * 0.5, h * 0.48, h * 0.68);
    rg.addColorStop(0, "#7c1130");
    rg.addColorStop(0.45, "#3b0312");
    rg.addColorStop(1, "#160006");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(232, 200, 126, 0.45)";
    ctx.lineWidth = 4;
    ctx.strokeRect(28, 28, w - 56, h - 56);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildInvitationPaperTexture(logoImg) {
    const w = 1024;
    const h = 1480;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    // Warm pearlescent ivory silk parchment
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.36, 40, w * 0.5, h * 0.48, h * 0.75);
    bg.addColorStop(0, "#ffffff");
    bg.addColorStop(0.55, "#fcf5e8");
    bg.addColorStop(1, "#ecdcbf");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Double embossed gold borders
    ctx.strokeStyle = "#cfa747";
    ctx.lineWidth = 6;
    ctx.strokeRect(42, 42, w - 84, h - 84);
    ctx.strokeStyle = "rgba(178, 132, 42, 0.55)";
    ctx.lineWidth = 2.5;
    ctx.strokeRect(64, 64, w - 128, h - 128);

    // Corner filigree flourishes
    const corners = [
      [64, 64, 1, 1],
      [w - 64, 64, -1, 1],
      [64, h - 64, 1, -1],
      [w - 64, h - 64, -1, -1],
    ];
    corners.forEach(([cx, cy, sx, sy]) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(sx, sy);
      ctx.strokeStyle = "#caa040";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 52);
      ctx.quadraticCurveTo(12, 12, 52, 0);
      ctx.stroke();
      ctx.restore();
    });

    // Circular clipped official A&V monogram crest
    const crestY = h * 0.34;
    const crestR = 136;
    ctx.save();
    ctx.shadowColor = "rgba(75, 5, 24, 0.32)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.beginPath();
    ctx.arc(w * 0.5, crestY, crestR, 0, Math.PI * 2);
    ctx.fillStyle = "#4b0518";
    ctx.fill();
    ctx.clip();
    ctx.drawImage(logoImg, w * 0.5 - crestR, crestY - crestR, crestR * 2, crestR * 2);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(w * 0.5, crestY, crestR, 0, Math.PI * 2);
    ctx.strokeStyle = "#d4af37";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Engraved Wedding Typography (stays inside safe center padding)
    ctx.textAlign = "center";
    ctx.fillStyle = "#7a5315";
    ctx.font = '500 26px "Cinzel", Georgia, serif';
    ctx.fillText("ROYAL WEDDING INVITATION", w * 0.5, h * 0.52);

    ctx.fillStyle = "#5e0820";
    ctx.font = '94px "Great Vibes", "Alex Brush", cursive';
    ctx.fillText("Ankit & Vanshita", w * 0.5, h * 0.62);

    // Ornamental divider line + gold diamond
    ctx.strokeStyle = "#caa247";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.675);
    ctx.lineTo(w * 0.46, h * 0.675);
    ctx.moveTo(w * 0.54, h * 0.675);
    ctx.lineTo(w * 0.75, h * 0.675);
    ctx.stroke();
    ctx.save();
    ctx.translate(w * 0.5, h * 0.675);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#caa247";
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();

    ctx.fillStyle = "#9e7220";
    ctx.font = '600 32px "Cinzel", Georgia, serif';
    ctx.fillText("26 JANUARY 2027", w * 0.5, h * 0.735);

    ctx.fillStyle = "#6e4e44";
    ctx.font = '500 24px "Cormorant Garamond", Georgia, serif';
    ctx.fillText("Tuesday · Kabir Farm, Ahmedabad", w * 0.5, h * 0.785);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildCircularLogoTexture(logoImg) {
    const s = 768;
    const canvas = document.createElement("canvas");
    canvas.width = s;
    canvas.height = s;
    const ctx = canvas.getContext("2d");

    ctx.beginPath();
    ctx.arc(s * 0.5, s * 0.5, s * 0.48, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(logoImg, 0, 0, s, s);

    // Subtle specular bevel vignette around rim
    const rim = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.36, s * 0.5, s * 0.5, s * 0.49);
    rim.addColorStop(0, "rgba(0,0,0,0)");
    rim.addColorStop(0.85, "rgba(255,235,170,0.16)");
    rim.addColorStop(1, "rgba(75,45,8,0.45)");
    ctx.fillStyle = rim;
    ctx.fillRect(0, 0, s, s);

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildRadialGlowTexture(innerRgba, outerRgba) {
    const s = 128;
    const canvas = document.createElement("canvas");
    canvas.width = s;
    canvas.height = s;
    const ctx = canvas.getContext("2d");
    const g = ctx.createRadialGradient(s * 0.5, s * 0.5, 0, s * 0.5, s * 0.5, s * 0.5);
    g.addColorStop(0, innerRgba);
    g.addColorStop(0.42, outerRgba);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildSoftShadowTexture(dir) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    const g =
      dir === "left"
        ? ctx.createLinearGradient(0, 0, 256, 0)
        : ctx.createLinearGradient(256, 0, 0, 0);
    g.addColorStop(0, "rgba(8, 0, 2, 0.85)");
    g.addColorStop(0.45, "rgba(12, 0, 4, 0.38)");
    g.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function buildBackdropSilkTexture(silkImg) {
    const w = 1024;
    const h = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(silkImg, 0, 0, w, h);
    const rad = ctx.createRadialGradient(w * 0.5, h * 0.45, 40, w * 0.5, h * 0.45, w * 0.65);
    rad.addColorStop(0, "rgba(110, 14, 42, 0.35)");
    rad.addColorStop(0.65, "rgba(38, 2, 12, 0.72)");
    rad.addColorStop(1, "rgba(16, 0, 5, 0.94)");
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, w, h);
    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  /* --------------------------------------------------------------------------
     Subdivided Cloth Deformation Helper
     -------------------------------------------------------------------------- */
  function createClothPlane(w, h, segX, segY) {
    const geom = new THREE.PlaneGeometry(w, h, segX, segY);
    const baseZ = new Float32Array(geom.attributes.position.count);
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      baseZ[i] = pos.getZ(i);
    }
    geom.userData.baseZ = baseZ;
    geom.userData.w = w;
    geom.userData.h = h;
    return geom;
  }

  function deformWingCloth(geom, openness, phase, side) {
    const pos = geom.attributes.position;
    const baseZ = geom.userData.baseZ;
    const halfW = geom.userData.w * 0.5;
    const halfH = geom.userData.h * 0.5;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Normalized 0 at hinged outer edge, 1 at free inner seam
      const u = side === "left" ? (x + halfW) / geom.userData.w : (halfW - x) / geom.userData.w;
      const v = (y + halfH) / geom.userData.h;
      const wave = Math.sin(u * Math.PI * 1.15 - phase) * Math.sin(v * Math.PI) * 0.14 * openness;
      pos.setZ(i, baseZ[i] + wave * u);
    }
    pos.needsUpdate = true;
  }

  function deformFlapCloth(geom, openness, fromTop) {
    const pos = geom.attributes.position;
    const baseZ = geom.userData.baseZ;
    const halfH = geom.userData.h * 0.5;
    const halfW = geom.userData.w * 0.5;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const v = fromTop ? (halfH - y) / geom.userData.h : (y + halfH) / geom.userData.h;
      const u = (x + halfW) / geom.userData.w;
      const curl = Math.sin(v * Math.PI * 0.9) * Math.cos((u - 0.5) * Math.PI) * 0.12 * openness;
      pos.setZ(i, baseZ[i] + curl * v);
    }
    pos.needsUpdate = true;
  }

  /* --------------------------------------------------------------------------
     Main WebGL Component Controller
     -------------------------------------------------------------------------- */
  window.RoyalEnvelopeOpening = {
    init(options = {}) {
      const stage = document.getElementById("envelope-stage");
      const canvas = document.getElementById("opening-webgl-canvas");
      const sealBtn = document.getElementById("env-seal-btn");
      const tapBtn = document.getElementById("env-tap-btn");
      const inviteMain = document.getElementById("invite-main");

      if (!stage || !canvas || !sealBtn || typeof window.THREE === "undefined") {
        document.documentElement.classList.remove("is-locked");
        document.body.classList.remove("is-locked");
        if (inviteMain) {
          inviteMain.classList.remove("is-hidden-until-open");
          inviteMain.removeAttribute("aria-hidden");
        }
        if (stage) stage.classList.add("is-dismissed");
        if (options.onComplete) options.onComplete();
        return;
      }

      let isReady = false;
      let pendingOpen = false;
      let isOpening = false;
      let isOpened = false;
      let homepageRevealed = false;
      let openElapsed = 0;
      let prevTimestamp = null;
      let idleTime = 0;
      let rafId = 0;
      let baseCameraZ = 9.4;

      window.getOpeningState = () => ({
        isReady,
        isOpening,
        isOpened,
        openElapsed: +openElapsed.toFixed(3),
        homepageVisible: inviteMain ? !inviteMain.classList.contains("is-hidden-until-open") : true,
      });

      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);

      // Balanced warm luxury studio lights
      const ambientLight = new THREE.AmbientLight(0xffe9cf, 0.68);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.18);
      keyLight.position.set(2.4, 3.8, 6.5);
      scene.add(keyLight);

      const rimFill = new THREE.DirectionalLight(0xc24c78, 0.45);
      rimFill.position.set(-3.2, -2.5, 4.0);
      scene.add(rimFill);

      const glintLight = new THREE.PointLight(0xffe291, 1.5, 11);
      glintLight.position.set(-1.6, 0.8, 3.2);
      scene.add(glintLight);

      const innerCavityLight = new THREE.PointLight(0xffefc2, 0.2, 10);
      innerCavityLight.position.set(0, 0.15, 0.1);
      scene.add(innerCavityLight);

      const envelopeRoot = new THREE.Group();
      scene.add(envelopeRoot);

      // Particle System (3D ambient dust + stardust swirl burst)
      const PARTICLE_COUNT = 220;
      const pPositions = new Float32Array(PARTICLE_COUNT * 3);
      const pColors = new Float32Array(PARTICLE_COUNT * 3);
      const pMeta = [];

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const isAmbient = i < 55;
        const ang = (Math.PI * 2 * (i - 55)) / Math.max(1, PARTICLE_COUNT - 55);
        pPositions[i * 3] = isAmbient ? (Math.random() - 0.5) * 4.4 : 0;
        pPositions[i * 3 + 1] = isAmbient ? (Math.random() - 0.5) * 6.2 : 0;
        pPositions[i * 3 + 2] = isAmbient ? 0.35 + Math.random() * 1.4 : 0.22;

        const goldMix = 0.8 + Math.random() * 0.2;
        pColors[i * 3] = 1.0;
        pColors[i * 3 + 1] = 0.88 * goldMix;
        pColors[i * 3 + 2] = 0.58 * goldMix;

        pMeta.push({
          isAmbient,
          baseX: pPositions[i * 3],
          baseY: pPositions[i * 3 + 1],
          baseZ: pPositions[i * 3 + 2],
          vx: Math.cos(ang + (Math.random() - 0.5) * 0.35) * (0.9 + Math.random() * 1.8),
          vy: Math.sin(ang + (Math.random() - 0.5) * 0.35) * (1.1 + Math.random() * 2.1),
          vz: 0.4 + Math.random() * 2.2,
          swirl: 1.5 + Math.random() * 2.8,
          driftSpeed: 0.3 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          delay: isAmbient ? 0 : 0.22 + Math.random() * 0.45,
        });
      }

      const particleGeom = new THREE.BufferGeometry();
      particleGeom.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
      particleGeom.setAttribute("color", new THREE.BufferAttribute(pColors, 3));

      const glowTex = buildRadialGlowTexture("rgba(255,250,220,1)", "rgba(248,204,104,0.65)");
      const particleMat = new THREE.PointsMaterial({
        size: 0.14,
        map: glowTex,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
        opacity: 0.88,
      });
      const particlePoints = new THREE.Points(particleGeom, particleMat);
      particlePoints.position.z = 0.28;
      scene.add(particlePoints);

      // References populated after preloadAllArtwork resolves
      let refs = null;

      function updateLayoutMetrics() {
        const w = Math.max(300, stage.clientWidth || window.innerWidth);
        const h = Math.max(400, stage.clientHeight || window.innerHeight);
        const aspect = w / h;

        renderer.setSize(w, h, false);
        camera.aspect = aspect;

        const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
        if (aspect < 0.72) {
          // Portrait mobile (360px / 390px): edge-to-edge satin envelope filling viewport cleanly
          baseCameraZ = (CARD_W * 0.5) / (tanHalf * aspect);
          const visibleH = 2 * tanHalf * baseCameraZ;
          envelopeRoot.scale.set(1, Math.max(1, visibleH / CARD_H), 1);
        } else {
          // Tablet / Desktop (768px / 1366px / 1920px): framed royal presentation card (~84% height)
          baseCameraZ = (CARD_H * 0.5 / 0.84) / tanHalf;
          envelopeRoot.scale.set(1, 1, 1);
        }
        camera.position.set(0, 0, baseCameraZ);
        camera.updateProjectionMatrix();

        // Keep seal hitbox diameter closely proportional to projected 3D seal radius
        const visibleHeight = 2 * tanHalf * baseCameraZ;
        const sealScreenPx = Math.round(((0.46 * 2) / visibleHeight) * h * 1.15);
        const clampedPx = Math.max(115, Math.min(205, sealScreenPx));
        sealBtn.style.width = `${clampedPx}px`;
        sealBtn.style.height = `${clampedPx}px`;

        if (refs && refs.backdropMesh) {
          const bdZ = -1.6;
          const bdVisH = 2 * tanHalf * (baseCameraZ - bdZ) * 1.2;
          const bdVisW = bdVisH * Math.max(1, aspect);
          refs.backdropMesh.scale.set(bdVisW, bdVisH, 1);
        }
      }

      function buildSceneGraph({ silkImg, logoImg, peonyImg }) {
        // 1. Rich Draped Burgundy Silk Gallery Backdrop behind case
        const backdropTex = buildBackdropSilkTexture(silkImg);
        const backdropMat = new THREE.MeshStandardMaterial({
          map: backdropTex,
          roughness: 0.58,
          metalness: 0.05,
        });
        const backdropMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), backdropMat);
        backdropMesh.position.z = -1.6;
        scene.add(backdropMesh);

        // 2. Outer Case Soft Ambient Drop Shadow (Desktop framing depth)
        const haloShadowTex = buildRadialGlowTexture("rgba(0,0,0,0.88)", "rgba(0,0,0,0.45)");
        const caseDropShadow = new THREE.Mesh(
          new THREE.PlaneGeometry(CARD_W * 1.38, CARD_H * 1.18),
          new THREE.MeshBasicMaterial({ map: haloShadowTex, transparent: true, depthWrite: false, opacity: 0.72 })
        );
        caseDropShadow.position.z = -0.52;
        envelopeRoot.add(caseDropShadow);

        // 3. Velvet Backplate Cavity
        const backTex = buildVelvetBackTexture();
        const backMat = new THREE.MeshStandardMaterial({
          map: backTex,
          roughness: 0.78,
          metalness: 0.12,
          transparent: true,
        });
        const backMesh = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W, CARD_H), backMat);
        backMesh.position.z = -0.34;
        envelopeRoot.add(backMesh);

        // 4. Inner Soft Shadows cast by Doors when closing / parting
        const shadowLeftMat = new THREE.MeshBasicMaterial({
          map: buildSoftShadowTexture("left"),
          transparent: true,
          depthWrite: false,
          opacity: 0.65,
        });
        const shadowRightMat = new THREE.MeshBasicMaterial({
          map: buildSoftShadowTexture("right"),
          transparent: true,
          depthWrite: false,
          opacity: 0.65,
        });
        const shadowLeft = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * 0.52, CARD_H), shadowLeftMat);
        shadowLeft.position.set(-CARD_W * 0.24, 0, -0.29);
        const shadowRight = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * 0.52, CARD_H), shadowRightMat);
        shadowRight.position.set(CARD_W * 0.24, 0, -0.29);
        envelopeRoot.add(shadowLeft, shadowRight);

        // 5. Volumetric Additive Golden Rays inside cavity
        const raysTex = buildRadialGlowTexture("rgba(255,248,220,0.95)", "rgba(255,212,118,0.42)");
        const raysMat = new THREE.MeshBasicMaterial({
          map: raysTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0,
        });
        const raysMesh = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * 1.45, CARD_W * 1.45), raysMat);
        raysMesh.position.set(0, 0.15, -0.26);
        envelopeRoot.add(raysMesh);

        // 6. Embossed Ivory Inner Invitation Paper (hidden behind velvet until flaps start opening)
        const paperTex = buildInvitationPaperTexture(logoImg);
        const paperMat = new THREE.MeshStandardMaterial({
          map: paperTex,
          roughness: 0.36,
          metalness: 0.08,
          transparent: true,
          opacity: 0,
        });
        const paperW = CARD_W * 0.82;
        const paperH = CARD_H * 0.78;
        const paperMesh = new THREE.Mesh(new THREE.PlaneGeometry(paperW, paperH), paperMat);
        paperMesh.position.set(0, -0.14, -0.22);
        paperMesh.scale.setScalar(0.92);
        paperMesh.visible = false;
        envelopeRoot.add(paperMesh);

        // 7. Soft Ivory Bloom Veil for Final Seamless Courtyard Reveal
        const bloomTex = buildRadialGlowTexture("rgba(253,245,228,1)", "rgba(251,232,190,0.85)");
        const bloomMat = new THREE.MeshBasicMaterial({
          map: bloomTex,
          transparent: true,
          depthWrite: false,
          opacity: 0,
        });
        const bloomMesh = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * 3.6, CARD_H * 2.2), bloomMat);
        bloomMesh.position.set(0, 0, 1.4);
        envelopeRoot.add(bloomMesh);

        // 8. Left & Right Scalloped Silk Doors (Pivoted at outer left/right hinges!)
        const wingW = CARD_W * 0.56;
        const doorInnerMat = new THREE.MeshStandardMaterial({
          color: 0x3b0413,
          roughness: 0.72,
          metalness: 0.12,
          side: THREE.BackSide,
          transparent: true,
        });

        const doorLeftPivot = new THREE.Group();
        doorLeftPivot.position.set(-CARD_W * 0.5, 0, 0.035);
        const doorLeftGeom = createClothPlane(wingW, CARD_H, 20, 30);
        const doorLeftMat = new THREE.MeshStandardMaterial({
          map: buildWingTexture("left", silkImg, peonyImg),
          roughness: 0.42,
          metalness: 0.16,
          transparent: true,
          alphaTest: 0.04,
          side: THREE.FrontSide,
        });
        const doorLeftMesh = new THREE.Mesh(doorLeftGeom, doorLeftMat);
        doorLeftMesh.position.x = wingW * 0.5;
        const doorLeftBack = new THREE.Mesh(new THREE.PlaneGeometry(wingW, CARD_H), doorInnerMat);
        doorLeftBack.position.set(wingW * 0.5, 0, -0.008);
        doorLeftPivot.add(doorLeftMesh, doorLeftBack);
        envelopeRoot.add(doorLeftPivot);

        const doorRightPivot = new THREE.Group();
        doorRightPivot.position.set(CARD_W * 0.5, 0, 0.038);
        const doorRightGeom = createClothPlane(wingW, CARD_H, 20, 30);
        const doorRightMat = new THREE.MeshStandardMaterial({
          map: buildWingTexture("right", silkImg, peonyImg),
          roughness: 0.42,
          metalness: 0.16,
          transparent: true,
          alphaTest: 0.04,
          side: THREE.FrontSide,
        });
        const doorRightMesh = new THREE.Mesh(doorRightGeom, doorRightMat);
        doorRightMesh.position.x = -wingW * 0.5;
        const doorRightBack = new THREE.Mesh(new THREE.PlaneGeometry(wingW, CARD_H), doorInnerMat);
        doorRightBack.position.set(-wingW * 0.5, 0, -0.008);
        doorRightPivot.add(doorRightMesh, doorRightBack);
        envelopeRoot.add(doorRightPivot);

        // 9. Bottom Draped Silk Ribbon / Pocket Flap
        const bottomH = CARD_H * 0.52;
        const flapBottomPivot = new THREE.Group();
        flapBottomPivot.position.set(0, -CARD_H * 0.5, 0.068);
        const flapBottomGeom = createClothPlane(CARD_W, bottomH, 22, 16);
        const flapBottomMat = new THREE.MeshStandardMaterial({
          map: buildBottomRibbonTexture(silkImg),
          roughness: 0.4,
          metalness: 0.16,
          transparent: true,
          alphaTest: 0.04,
          side: THREE.DoubleSide,
        });
        const flapBottomMesh = new THREE.Mesh(flapBottomGeom, flapBottomMat);
        flapBottomMesh.position.y = bottomH * 0.5;
        flapBottomPivot.add(flapBottomMesh);
        envelopeRoot.add(flapBottomPivot);

        // 10. Top Scalloped Crest Flap (Pivoted at top edge!)
        const topH = CARD_H * 0.44;
        const flapTopPivot = new THREE.Group();
        flapTopPivot.position.set(0, CARD_H * 0.5, 0.095);
        const flapTopGeom = createClothPlane(CARD_W, topH, 22, 16);
        const flapTopMat = new THREE.MeshStandardMaterial({
          map: buildTopFlapTexture(silkImg),
          roughness: 0.38,
          metalness: 0.18,
          transparent: true,
          alphaTest: 0.04,
          side: THREE.FrontSide,
        });
        const flapTopMesh = new THREE.Mesh(flapTopGeom, flapTopMat);
        flapTopMesh.position.y = -topH * 0.5;
        const flapTopBack = new THREE.Mesh(
          new THREE.PlaneGeometry(CARD_W * 0.96, topH * 0.88),
          new THREE.MeshStandardMaterial({
            color: 0x3b0413,
            roughness: 0.72,
            side: THREE.BackSide,
            transparent: true,
          })
        );
        flapTopBack.position.set(0, -topH * 0.45, -0.008);
        flapTopPivot.add(flapTopMesh, flapTopBack);
        envelopeRoot.add(flapTopPivot);

        // 11. 3D Official A&V Medallion Seal (Thick Metallic Beveled Coin + Logo Texture)
        const sealGroup = new THREE.Group();
        sealGroup.position.set(0, 0, 0.16);
        const sealR = 0.45;

        const sealAuraMat = new THREE.MeshBasicMaterial({
          map: raysTex,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          opacity: 0.45,
        });
        const sealAura = new THREE.Mesh(new THREE.PlaneGeometry(sealR * 3.4, sealR * 3.4), sealAuraMat);
        sealAura.position.z = -0.04;
        sealGroup.add(sealAura);

        const sealCoinEdgeMat = new THREE.MeshStandardMaterial({
          color: 0xe6bf63,
          metalness: 0.88,
          roughness: 0.2,
          transparent: true,
        });
        const sealCoinBody = new THREE.Mesh(
          new THREE.CylinderGeometry(sealR, sealR, 0.085, 64),
          sealCoinEdgeMat
        );
        sealCoinBody.rotation.x = Math.PI * 0.5;
        sealGroup.add(sealCoinBody);

        const sealRim = new THREE.Mesh(
          new THREE.TorusGeometry(sealR * 0.995, 0.024, 16, 72),
          sealCoinEdgeMat
        );
        sealRim.position.z = 0.036;
        sealGroup.add(sealRim);

        const logoFaceTex = buildCircularLogoTexture(logoImg);
        const sealFaceMat = new THREE.MeshStandardMaterial({
          map: logoFaceTex,
          roughness: 0.28,
          metalness: 0.22,
          transparent: true,
        });
        const sealFront = new THREE.Mesh(new THREE.CircleGeometry(sealR * 0.96, 64), sealFaceMat);
        sealFront.position.z = 0.045;
        const sealBack = new THREE.Mesh(new THREE.CircleGeometry(sealR * 0.96, 64), sealFaceMat);
        sealBack.rotation.y = Math.PI;
        sealBack.position.z = -0.045;
        sealGroup.add(sealFront, sealBack);

        envelopeRoot.add(sealGroup);

        return {
          backdropMesh,
          backMat,
          shadowLeftMat,
          shadowRightMat,
          raysMesh,
          raysMat,
          paperMesh,
          paperMat,
          bloomMesh,
          bloomMat,
          doorLeftPivot,
          doorLeftGeom,
          doorLeftMat,
          doorRightPivot,
          doorRightGeom,
          doorRightMat,
          doorInnerMat,
          flapBottomPivot,
          flapBottomGeom,
          flapBottomMat,
          flapTopPivot,
          flapTopGeom,
          flapTopMat,
          sealGroup,
          sealAura,
          sealAuraMat,
          sealCoinEdgeMat,
          sealFaceMat,
        };
      }

      function updateParticles(dt, openElapsed) {
        const pos = particleGeom.attributes.position;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const m = pMeta[i];
          if (m.isAmbient) {
            m.baseY += dt * m.driftSpeed;
            if (m.baseY > 3.2) m.baseY = -3.2;
            const sway = Math.sin(idleTime * 1.4 + m.phase) * 0.16;
            pos.setXYZ(i, m.baseX + sway, m.baseY, m.baseZ);
          } else if (!isOpening && !isOpened) {
            pos.setXYZ(i, 0, 0, -5);
          } else {
            const localT = Math.max(0, openElapsed - m.delay);
            if (localT <= 0) {
              pos.setXYZ(i, 0, 0, -5);
            } else {
              const swirlAng = localT * m.swirl;
              const px = m.vx * localT + Math.cos(swirlAng + m.phase) * 0.25 * localT;
              const py = m.vy * localT + Math.sin(swirlAng + m.phase) * 0.2 * localT - 0.18 * localT * localT;
              const pz = 0.24 + m.vz * localT;
              pos.setXYZ(i, px, py, pz);
            }
          }
        }
        pos.needsUpdate = true;
      }

      function applyAnimationState(elapsed) {
        if (!refs) return;

        // 0.00s - 0.45s: Camera approaches gently + glint light sweeps across medallion
        const camApproach = easeInOutCubic(seg(elapsed, 0.0, 2.8));
        const finalDive = easeInOutCubic(seg(elapsed, 2.75, 4.15));
        camera.position.z =
          baseCameraZ * (1 - 0.08 * camApproach) - 1.35 * finalDive;

        const glintP = easeInOutCubic(seg(elapsed, 0.0, 0.85));
        glintLight.position.x = -1.8 + glintP * 3.8;
        glintLight.intensity = 1.5 + Math.sin(glintP * Math.PI) * 2.4;

        // 0.00s - 0.30s: TAP TO OPEN prompt fades smoothly
        const promptAlpha = 1 - smoothstep(seg(elapsed, 0.0, 0.28));
        if (tapBtn) {
          tapBtn.style.opacity = String(promptAlpha);
          tapBtn.style.transform = `translateX(-50%) translateY(${(1 - promptAlpha) * 14}px)`;
        }

        // 0.10s - 1.25s: A&V 3D Medallion lifts, spins 360+ deg catching metallic rim, & dissolves
        const sealLift = easeOutCubic(seg(elapsed, 0.08, 0.85));
        const sealSpin = easeInOutCubic(seg(elapsed, 0.24, 1.25));
        const sealFade = 1 - smoothstep(seg(elapsed, 0.82, 1.22));
        refs.sealGroup.position.z = 0.16 + sealLift * 0.72;
        refs.sealGroup.position.y = sealLift * 0.12;
        refs.sealGroup.rotation.y = sealSpin * Math.PI * 2.25;
        const sealScale = 1 + sealLift * 0.16;
        refs.sealGroup.scale.setScalar(sealScale);
        refs.sealCoinEdgeMat.opacity = sealFade;
        refs.sealFaceMat.opacity = sealFade;
        refs.sealAuraMat.opacity = (0.45 + Math.sin(seg(elapsed, 0, 0.9) * Math.PI) * 0.55) * sealFade;
        refs.sealGroup.visible = sealFade > 0.01;

        // 0.85s - 2.15s: Top Scalloped Crest Flap hinges upward in 3D with cloth curl
        const topP = easeInOutQuart(seg(elapsed, 0.82, 2.05));
        refs.flapTopPivot.rotation.x = -topP * Math.PI * 0.78;
        refs.flapTopMat.opacity = 1 - smoothstep(seg(elapsed, 1.75, 2.25));
        deformFlapCloth(refs.flapTopGeom, Math.sin(topP * Math.PI), true);

        // 1.30s - 3.05s: Bottom Draped Silk Ribbon glides down in 3D
        const botP = easeInOutQuart(seg(elapsed, 1.28, 2.55));
        refs.flapBottomPivot.rotation.x = botP * Math.PI * 0.68;
        refs.flapBottomPivot.position.y = -CARD_H * 0.5 - botP * 0.35;
        refs.flapBottomMat.opacity = 1 - smoothstep(seg(elapsed, 2.2, 2.75));
        deformFlapCloth(refs.flapBottomGeom, Math.sin(botP * Math.PI), false);

        // 1.35s - 3.15s: Left & Right Satin Wings rotate open smoothly in 3D + part cleanly
        const doorP = easeInOutCubic(seg(elapsed, 1.32, 3.08));
        const doorAngle = doorP * THREE.MathUtils.degToRad(112);
        refs.doorLeftPivot.rotation.y = -doorAngle;
        refs.doorRightPivot.rotation.y = doorAngle;
        refs.doorLeftPivot.position.x = -CARD_W * 0.5 - doorP * 0.42;
        refs.doorRightPivot.position.x = CARD_W * 0.5 + doorP * 0.42;

        const doorWaveOpen = Math.sin(doorP * Math.PI);
        deformWingCloth(refs.doorLeftGeom, doorWaveOpen, elapsed * 3.2, "left");
        deformWingCloth(refs.doorRightGeom, doorWaveOpen, elapsed * 3.2, "right");

        const doorOpacity = 1 - smoothstep(seg(elapsed, 2.8, 3.45));
        refs.doorLeftMat.opacity = doorOpacity;
        refs.doorRightMat.opacity = doorOpacity;
        refs.doorInnerMat.opacity = doorOpacity;

        // Soft cast shadows recede smoothly as wings part
        const shadowOp = 0.65 * (1 - easeOutCubic(seg(elapsed, 1.32, 2.35)));
        refs.shadowLeftMat.opacity = shadowOp;
        refs.shadowRightMat.opacity = shadowOp;

        // Volumetric golden light cavity & rays awaken inside parted doors
        const rayP = easeOutCubic(seg(elapsed, 1.2, 2.95));
        const rayFadeOut = 1 - smoothstep(seg(elapsed, 3.2, 3.9));
        refs.raysMat.opacity = Math.min(0.85, rayP * 0.85) * rayFadeOut;
        refs.raysMesh.rotation.z = elapsed * 0.14;
        innerCavityLight.intensity = 0.25 + rayP * 2.6;

        // Inner Ivory Invitation Paper awakens inside golden glow & glides toward viewer
        const paperFadeIn = smoothstep(seg(elapsed, 0.85, 1.55));
        const paperP = easeOutQuart(seg(elapsed, 1.45, 3.25));
        refs.paperMesh.visible = paperFadeIn > 0.01;
        refs.paperMat.opacity = paperFadeIn * 0.98;
        refs.paperMesh.position.z = -0.22 + paperP * 1.1;
        refs.paperMesh.position.y = -0.14 + paperP * 0.16;
        refs.paperMesh.scale.setScalar(0.92 + paperP * 0.13);

        // 2.85s - 3.65s: Warm luminous ivory-gold transition bloom bridges into Hero courtyard
        const bloomIn = smoothstep(seg(elapsed, 2.85, 3.45));
        refs.bloomMat.opacity = bloomIn * 0.92;
        refs.bloomMesh.scale.setScalar(0.85 + bloomIn * 0.55);

        // Reveal DOM Hero strictly AFTER doors open & invitation paper emerges (t >= 3.35s)
        if (!homepageRevealed && elapsed >= REVEAL_TIME) {
          homepageRevealed = true;
          document.documentElement.classList.remove("is-locked");
          document.body.classList.remove("is-locked");
          if (inviteMain) {
            inviteMain.classList.remove("is-hidden-until-open");
            inviteMain.removeAttribute("aria-hidden");
          }
          stage.style.pointerEvents = "none";
          if (options.onComplete) options.onComplete();
        }

        // Smooth continuous alpha cross-dissolve of WebGL overlay (3.35s -> 4.15s)
        if (elapsed >= REVEAL_TIME) {
          const outP = smoothstep(seg(elapsed, REVEAL_TIME, TOTAL_DURATION));
          stage.style.opacity = String(1 - outP);
        }
      }

      function tick(now) {
        if (!prevTimestamp) prevTimestamp = now;
        const rawDt = (now - prevTimestamp) * 0.001;
        prevTimestamp = now;
        // Clamp per-frame step so slow frames never teleport past opening phases
        const dt = Math.min(0.085, Math.max(0.001, rawDt));
        idleTime += dt;

        if (isOpening) {
          openElapsed += dt;
          applyAnimationState(openElapsed);

          if (openElapsed >= TOTAL_DURATION) {
            isOpening = false;
            isOpened = true;
            stage.classList.add("is-dismissed");
            window.removeEventListener("resize", updateLayoutMetrics);
            renderer.dispose();
            return;
          }
        } else if (refs) {
          // Subtle living idle sheen & floating medallion hover before click
          refs.sealGroup.position.z = 0.16 + Math.sin(idleTime * 2.1) * 0.015;
          refs.sealGroup.rotation.y = Math.sin(idleTime * 0.85) * 0.06;
          glintLight.position.x = Math.sin(idleTime * 0.7) * 1.6;
        }

        updateParticles(dt, openElapsed);
        renderer.render(scene, camera);
        rafId = requestAnimationFrame(tick);
      }

      function triggerOpen(e) {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (isOpening || isOpened) return;
        if (!isReady) {
          pendingOpen = true;
          return;
        }

        isOpening = true;
        openElapsed = 0;
        sealBtn.disabled = true;
        if (tapBtn) tapBtn.disabled = true;
        if (options.onOpenStart) options.onOpenStart();
      }

      sealBtn.addEventListener("click", triggerOpen);
      if (tapBtn) tapBtn.addEventListener("click", triggerOpen);
      stage.addEventListener("click", triggerOpen);

      [sealBtn, tapBtn].filter(Boolean).forEach((btn) => {
        btn.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            triggerOpen(e);
          }
        });
      });

      window.addEventListener("resize", updateLayoutMetrics);

      preloadAllArtwork()
        .then((artwork) => {
          refs = buildSceneGraph(artwork);
          updateLayoutMetrics();
          isReady = true;
          renderer.render(scene, camera);
          rafId = requestAnimationFrame(tick);
          if (pendingOpen) {
            pendingOpen = false;
            triggerOpen();
          }
        })
        .catch(() => {
          // Safe fallback if WebGL/assets fail unexpectedly
          document.documentElement.classList.remove("is-locked");
          document.body.classList.remove("is-locked");
          if (inviteMain) {
            inviteMain.classList.remove("is-hidden-until-open");
            inviteMain.removeAttribute("aria-hidden");
          }
          stage.classList.add("is-dismissed");
          if (options.onComplete) options.onComplete();
        });
    },
  };
})();
