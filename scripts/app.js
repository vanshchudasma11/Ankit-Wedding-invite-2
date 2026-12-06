import { WEDDING_DATA } from "./wedding-data.js";

const REDUCED_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const gsap = window.gsap;
const ScrollTrigger = window.ScrollTrigger;
if (gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII"];

const MAP_PIN_ICON = `
<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">
  <path d="M12 21s7-4.5 7-11a7 7 0 1 0-14 0c0 6.5 7 11 7 11z"/>
  <circle cx="12" cy="10" r="2.5"/>
</svg>`;

const PLAY_ICON = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="7,5 19,12 7,19"/></svg>`;
const PAUSE_ICON = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6.5" y="5" width="3.8" height="14" rx="1"/><rect x="13.7" y="5" width="3.8" height="14" rx="1"/></svg>`;

function renderEditorialEvents() {
  const container = document.getElementById("events-list");
  if (!container) return;

  container.innerHTML = WEDDING_DATA.ceremonies
    .map((ev, index) => {
      const reverseClass = index % 2 === 1 ? "editorial-spread--reverse" : "";
      const dressHtml = ev.dressCode
        ? `<div class="editorial-spread__dress"><span class="dress-pill">${ev.dressCode}</span></div>`
        : "";
      const addrHtml = ev.venueAddress
        ? `<p class="editorial-spread__addr">${ev.venueAddress}</p>`
        : "";
      const mapHtml = ev.mapUrl
        ? `<a class="btn-burgundy" href="${ev.mapUrl}" target="_blank" rel="noopener noreferrer">${MAP_PIN_ICON}<span>View on Maps</span></a>`
        : "";

      const separator =
        index < WEDDING_DATA.ceremonies.length - 1
          ? `<div class="editorial-separator" aria-hidden="true">
               <svg class="gold-draw-rule" viewBox="0 0 320 24" fill="none">
                 <path d="M10,12 H130 M190,12 H310 M140,12 C148,4 154,20 160,12 C166,20 172,4 180,12" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
               </svg>
             </div>`
          : "";

      return `
        <article class="editorial-spread ${reverseClass}" id="${ev.id}">
          <div class="editorial-spread__media">
            <img src="${ev.image}" alt="${ev.name}" decoding="async" />
          </div>
          <div class="editorial-spread__content">
            <span class="editorial-spread__chapter">Ceremony ${ROMAN[index] || index + 1} · ${ev.displayDate}</span>
            <h3 class="editorial-spread__title">${ev.name}</h3>
            <svg class="gold-draw-rule" viewBox="0 0 240 16" fill="none" aria-hidden="true">
              <path d="M12,8 H96 M144,8 H228 M104,8 C112,2 116,14 120,8 C124,14 128,2 136,8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
            </svg>
            <p class="editorial-spread__quote">${ev.quote}</p>
            <div class="editorial-spread__datetime">
              <span>${ev.displayDate}</span>
              <span aria-hidden="true">•</span>
              <span class="editorial-spread__time">${ev.time}</span>
            </div>
            ${dressHtml}
            <footer>
              <p class="editorial-spread__venue-label">Venue</p>
              <p class="editorial-spread__venue-name">${ev.venueName}</p>
              ${addrHtml}
              ${mapHtml}
            </footer>
          </div>
        </article>
        ${separator}`;
    })
    .join("");
}

function setupFloatingPetals() {
  const layer = document.getElementById("petals-layer");
  if (!layer || REDUCED_MOTION) return;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 16; i++) {
    const p = document.createElement("span");
    p.className = "petal";
    p.style.left = `${(i * 6.4 + Math.random() * 4) % 97}%`;
    p.style.animationDuration = `${10 + Math.random() * 7}s`;
    p.style.animationDelay = `${-Math.random() * 12}s`;
    p.style.setProperty("--drift", `${(Math.random() - 0.45) * 95}px`);
    frag.appendChild(p);
  }
  layer.appendChild(frag);
}

let heroParticlesStarted = false;

function setupHeroParticles() {
  if (heroParticlesStarted || REDUCED_MOTION) return;
  const canvas = document.getElementById("hero-particles");
  const hero = document.getElementById("hero");
  if (!canvas || !hero) return;

  heroParticlesStarted = true;
  const ctx = canvas.getContext("2d");
  const dots = [];
  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = hero.clientWidth * dpr;
    canvas.height = hero.clientHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < 28; i++) {
    dots.push({
      x: Math.random() * hero.clientWidth,
      y: Math.random() * hero.clientHeight,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.22 - Math.random() * 0.35,
      r: 1.1 + Math.random() * 2.1,
      a: 0.25 + Math.random() * 0.5,
      phase: Math.random() * Math.PI * 2,
    });
  }

  const draw = (time) => {
    ctx.clearRect(0, 0, hero.clientWidth, hero.clientHeight);
    for (const d of dots) {
      d.x += d.vx;
      d.y += d.vy;
      if (d.y < -10) d.y = hero.clientHeight + 10;
      if (d.x < -10) d.x = hero.clientWidth + 10;
      if (d.x > hero.clientWidth + 10) d.x = -10;
      const pulse = 0.55 + 0.45 * Math.sin(time * 0.002 + d.phase);
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 240, 186, ${d.a * pulse})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

function setupAudioPlayer() {
  const audio = document.getElementById("wedding-audio");
  const wrap = document.getElementById("music-player");
  const btn = document.getElementById("music-toggle");
  if (!audio || !wrap || !btn) return { startWithFade: () => { } };

  let playing = false;
  let userPaused = false;
  let fadingForLoop = false;
  let volRaf = 0;
  const TARGET_VOL = 0.6;

  const updateUI = (isPlaying) => {
    playing = isPlaying;
    btn.classList.toggle("is-playing", isPlaying);
    btn.innerHTML = isPlaying ? PAUSE_ICON : PLAY_ICON;
    btn.setAttribute("aria-label", isPlaying ? "Pause background music" : "Play background music");
  };

  const tweenVol = (to, durationMs, onComplete) => {
    if (volRaf) cancelAnimationFrame(volRaf);
    const from = Number.isFinite(audio.volume) ? audio.volume : 0.1;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 2);
      try {
        audio.volume = Math.max(0, Math.min(1, from + (to - from) * eased));
      } catch {}
      if (p < 1) {
        volRaf = requestAnimationFrame(step);
      } else {
        volRaf = 0;
        if (onComplete) onComplete();
      }
    };
    volRaf = requestAnimationFrame(step);
  };

  const detachUnlockListeners = () => {
    ["click", "touchend", "pointerup", "keydown"].forEach((ev) => {
      document.removeEventListener(ev, onFirstValidGesture, true);
    });
  };

  const tryPlayWithFade = (fromAutoLoad = false) => {
    if (userPaused) return;
    if (playing && !audio.paused) return;

    audio.muted = false;
    try {
      audio.volume = 0.08;
    } catch {}

    const promise = audio.play();
    if (promise && typeof promise.then === "function") {
      promise
        .then(() => {
          updateUI(true);
          wrap.classList.add("is-visible");
          detachUnlockListeners();
          tweenVol(TARGET_VOL, 1800);
        })
        .catch(() => {
          updateUI(false);
          if (!fromAutoLoad) wrap.classList.add("is-visible");
        });
    } else if (!audio.paused) {
      updateUI(true);
      wrap.classList.add("is-visible");
      detachUnlockListeners();
      tweenVol(TARGET_VOL, 1800);
    }
  };

  function onFirstValidGesture(e) {
    // Do not auto-start if user explicitly clicked the toggle button to pause/play
    if (btn.contains(e.target)) return;
    tryPlayWithFade(false);
  }

  ["click", "touchend", "pointerup", "keydown"].forEach((ev) => {
    document.addEventListener(ev, onFirstValidGesture, { capture: true, passive: true });
  });

  const startWithFade = () => {
    wrap.classList.add("is-visible");
    tryPlayWithFade(false);
  };

  audio.addEventListener("timeupdate", () => {
    if (!playing || audio.paused || userPaused) return;
    const dur = audio.duration;
    if (!Number.isFinite(dur) || dur < 4) return;
    if (dur - audio.currentTime <= 0.72) {
      if (!fadingForLoop) {
        fadingForLoop = true;
        tweenVol(0.06, 560);
      }
    } else if (fadingForLoop && audio.currentTime < 1.2) {
      fadingForLoop = false;
      tweenVol(TARGET_VOL, 800);
    }
  });

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    if (playing && !audio.paused) {
      userPaused = true;
      fadingForLoop = false;
      tweenVol(0, 500, () => {
        audio.pause();
        updateUI(false);
      });
    } else {
      userPaused = false;
      fadingForLoop = false;
      audio.muted = false;
      try {
        audio.volume = 0.08;
      } catch {}
      audio
        .play()
        .then(() => {
          updateUI(true);
          detachUnlockListeners();
          tweenVol(TARGET_VOL, 1100);
        })
        .catch(() => updateUI(false));
    }
  });

  updateUI(false);
  // Attempt immediate browser autoplay on load; if browser blocks without gesture,
  // first tap/click/touchend/pointerup anywhere automatically starts & fades it in cleanly
  tryPlayWithFade(true);

  return { startWithFade };
}

function playHeroRevealTimeline() {
  if (!gsap || REDUCED_MOTION) return;

  const tl = gsap.timeline();

  // 1. Palace gently appears & camera moves toward palace
  tl.fromTo(
    ".hero__backdrop img",
    { scale: 1.0, opacity: 0.72 },
    { scale: 1.09, opacity: 1, duration: 3.4, ease: "power1.out" },
    0
  )
    // 2. Chandelier illumination comes alive
    .fromTo(
      ".hero__chandelier-glow",
      { opacity: 0.08, scale: 0.65 },
      { opacity: 1, scale: 1.06, duration: 1.8, ease: "power2.out" },
      0.1
    )
    .fromTo(".hero__sunlight", { opacity: 0 }, { opacity: 1, duration: 1.8, ease: "power2.out" }, 0.15)
    // 3. Burgundy curtains sweep open
    .to(".hero__curtain-edge--left", { xPercent: -105, duration: 1.45, ease: "power3.inOut" }, 0.08)
    .to(".hero__curtain-edge--right", { xPercent: 105, duration: 1.45, ease: "power3.inOut" }, 0.08)
    // 4. Decorative flowers & doves reveal elegantly
    .from(".hero__floral--tl", { x: -42, y: -32, opacity: 0, duration: 1.2, ease: "power3.out" }, 0.25)
    .from(".hero__floral--br", { x: 42, y: 32, opacity: 0, duration: 1.2, ease: "power3.out" }, 0.3)
    .from(".hero__dove", { opacity: 0, scale: 0.65, duration: 1.3, stagger: 0.22, ease: "power2.out" }, 0.55)
    // 5. TWO HEARTS... -> ANKIT -> & flourish -> VANSHITA -> 26 JANUARY 2027 -> subtitle
    .from(".hero__kicker", { y: 18, opacity: 0, duration: 0.9, ease: "power2.out" }, 0.25)
    .fromTo(
      ".hero__name--groom",
      { y: 36, opacity: 0, letterSpacing: "0.2em", clipPath: "inset(0 0 100% 0)" },
      { y: 0, opacity: 1, letterSpacing: "0.1em", clipPath: "inset(0 0 0% 0)", duration: 1.05, ease: "power3.out" },
      0.42
    )
    .from(".hero__amp", { scale: 0.3, rotation: -14, opacity: 0, duration: 0.75, ease: "back.out(1.7)" }, 0.75)
    .from(".hero__amp-line", { scaleX: 0, duration: 0.85, ease: "power2.out" }, 0.75)
    .fromTo(
      ".hero__name--bride",
      { y: 36, opacity: 0, letterSpacing: "0.2em", clipPath: "inset(0 0 100% 0)" },
      { y: 0, opacity: 1, letterSpacing: "0.1em", clipPath: "inset(0 0 0% 0)", duration: 1.05, ease: "power3.out" },
      0.92
    )
    .from(".hero__date", { y: 18, opacity: 0, duration: 0.9, ease: "power2.out" }, 1.28)
    .from(".hero__invite-sub", { y: 16, opacity: 0, duration: 0.95, ease: "power2.out" }, 1.44)
    .from(".hero__scroll-btn", { y: 16, opacity: 0, duration: 0.8, ease: "power2.out" }, 1.6);

  document.querySelectorAll(".hero__divider-svg path").forEach((path) => {
    const len = path.getTotalLength();
    gsap.fromTo(
      path,
      { strokeDasharray: len, strokeDashoffset: len },
      { strokeDashoffset: 0, duration: 1.1, delay: 1.15, ease: "power2.out" }
    );
  });
}

function initOpeningController(onOpenCallback) {
  if (window.RoyalFolderOpening && typeof window.RoyalFolderOpening.init === "function") {
    window.RoyalFolderOpening.init({
      onOpenStart: onOpenCallback,
      onComplete: () => {
        if (ScrollTrigger) ScrollTrigger.refresh();
        setupHeroParticles();
        playHeroRevealTimeline();
      },
    });
    return;
  }

  // Fallback only if folder controller is missing
  document.documentElement.classList.remove("is-locked");
  document.body.classList.remove("is-locked");
  const inviteMain = document.getElementById("invite-main");
  const stage = document.getElementById("envelope-stage");
  if (inviteMain) {
    inviteMain.classList.remove("is-hidden-until-open");
    inviteMain.removeAttribute("aria-hidden");
  }
  if (stage) stage.classList.add("is-dismissed");
  setupHeroParticles();
  playHeroRevealTimeline();
}

function setupScrollAnimations() {
  if (!gsap || !ScrollTrigger || REDUCED_MOTION) return;

  // Birds gliding smoothly across the palace
  gsap.to(".hero__dove--left", {
    x: 26,
    y: -16,
    rotation: 5,
    duration: 3.3,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });
  gsap.to(".hero__dove--right", {
    x: -28,
    y: -14,
    rotation: -5,
    duration: 3.7,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
  });

  gsap.to(".hero__backdrop img", {
    yPercent: 12,
    ease: "none",
    scrollTrigger: { trigger: "#hero", start: "top top", end: "bottom top", scrub: true },
  });

  document.querySelectorAll(".gold-draw-rule path").forEach((path) => {
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(path, {
      strokeDashoffset: 0,
      duration: 1.1,
      ease: "power2.out",
      scrollTrigger: { trigger: path.closest("svg"), start: "top 88%", once: true },
    });
  });

  gsap.from(".baroque-card", {
    y: 44,
    opacity: 0,
    duration: 1.0,
    ease: "power3.out",
    scrollTrigger: { trigger: "#invitation", start: "top 78%", once: true },
  });
  gsap.from(".couple-caption", {
    y: 26,
    opacity: 0,
    duration: 0.95,
    delay: 0.24,
    ease: "power3.out",
    scrollTrigger: { trigger: "#invitation", start: "top 78%", once: true },
  });

  document.querySelectorAll(".editorial-spread").forEach((spread) => {
    const media = spread.querySelector(".editorial-spread__media");
    const content = spread.querySelector(".editorial-spread__content");
    if (media) {
      gsap.from(media, {
        y: 38,
        opacity: 0,
        scale: 0.96,
        duration: 0.95,
        ease: "power3.out",
        scrollTrigger: { trigger: spread, start: "top 84%", once: true },
      });
    }
    if (content) {
      gsap.from(content, {
        y: 34,
        opacity: 0,
        duration: 0.95,
        delay: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: spread, start: "top 84%", once: true },
      });
    }
  });

  gsap.from(".venue-panel", {
    y: 40,
    opacity: 0,
    duration: 0.95,
    ease: "power3.out",
    scrollTrigger: { trigger: "#venue-section", start: "top 82%", once: true },
  });

  gsap.from(".attire-box", {
    y: 38,
    opacity: 0,
    duration: 0.9,
    ease: "power3.out",
    scrollTrigger: { trigger: "#attire-section", start: "top 82%", once: true },
  });

  // Animated Thank-You Invitation Case Sequence
  setupThankYouCaseAnimation();
}

function setupThankYouCaseAnimation() {
  const tySection = document.getElementById("thankyou-section");
  const tySparks = document.getElementById("ty-sparks");
  const sealAura = document.getElementById("ty-seal-aura");
  if (!tySection) return;

  const fireGoldSparkles = () => {
    if (!tySparks || REDUCED_MOTION) return;
    const ctx = tySparks.getContext("2d");
    const W = (tySparks.width = 640);
    const H = (tySparks.height = 560);
    const dots = Array.from({ length: 42 }, () => {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.55 + Math.random() * 1.9;
      return {
        x: W / 2 + (Math.random() - 0.5) * 220,
        y: H * 0.62 + (Math.random() - 0.5) * 120,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.75,
        r: 1.2 + Math.random() * 2.2,
        life: 70 + Math.random() * 40,
        maxLife: 110,
      };
    });
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      let alive = false;
      for (const d of dots) {
        if (d.life <= 0) continue;
        alive = true;
        d.x += d.vx;
        d.y += d.vy;
        d.life--;
        ctx.globalAlpha = Math.max(0, d.life / d.maxLife);
        ctx.fillStyle = "#fcebb6";
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (alive) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, W, H);
    };
    tick();
  };

  if (REDUCED_MOTION) {
    if (sealAura) sealAura.classList.add("is-glowing");
    return;
  }
  if (!gsap || !ScrollTrigger) return;

  const tl = gsap.timeline({
    scrollTrigger: { trigger: "#thankyou-section", start: "top 78%", once: true },
  });

  // 1. Burgundy envelope doors open smoothly in 3D
  tl.fromTo(
    ".ty-case-door",
    { opacity: 0.96, rotationY: 0 },
    {
      opacity: 0,
      rotationY: (i) => (i === 0 ? -110 : 110),
      duration: 1.2,
      ease: "power3.inOut",
    },
    0.1
  )
    // 2. Ivory invitation letter rises gently & unfolds from the velvet pocket
    .fromTo(
      "#keepsake-card",
      { y: 110, scaleY: 0.84, opacity: 0 },
      { y: 0, scaleY: 1, opacity: 1, duration: 1.25, ease: "power3.out" },
      0.38
    )
    // 3. Heading & heartfelt gratitude paragraphs appear progressively
    .from(".keepsake-card__heading", { y: 18, opacity: 0, duration: 0.8, ease: "power2.out" }, 0.88)
    .from(".ty-line", { y: 16, opacity: 0, stagger: 0.24, duration: 0.75, ease: "power2.out" }, 1.15)
    // 4. Single A&V logo seal appears LAST with warm golden aura glow & soft sparkles
    .from(".keepsake-pocket__seal", { scale: 0.78, opacity: 0, duration: 0.85, ease: "back.out(1.5)" }, 2.05)
    .call(() => {
      if (sealAura) sealAura.classList.add("is-glowing");
      fireGoldSparkles();
    }, null, 2.2);
}

function setupCountdown() {
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-mins");
  const secsEl = document.getElementById("cd-secs");
  const clockWrap = document.getElementById("countdown-clock");
  const marriedMsg = document.getElementById("countdown-married");
  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;

  const targetMs = new Date(WEDDING_DATA.weddingDateIso).getTime();
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  const setVal = (el, next) => {
    if (el.textContent === next) return;
    el.textContent = next;
    if (gsap && !REDUCED_MOTION) {
      gsap.fromTo(el, { scale: 1.1, opacity: 0.78 }, { scale: 1, opacity: 1, duration: 0.35, ease: "power2.out" });
    }
  };

  const tick = () => {
    const diff = targetMs - Date.now();
    if (diff <= 0) {
      if (clockWrap) clockWrap.hidden = true;
      if (marriedMsg) marriedMsg.hidden = false;
      return;
    }
    setVal(daysEl, String(Math.floor(diff / 86400000)).padStart(2, "0"));
    setVal(hoursEl, pad(Math.floor((diff % 86400000) / 3600000)));
    setVal(minsEl, pad(Math.floor((diff % 3600000) / 60000)));
    setVal(secsEl, pad(Math.floor((diff % 60000) / 1000)));
  };

  tick();
  setInterval(tick, 1000);
}

let goldenRainHasRun = false;

function launchGoldenSparkleRain() {
  if (goldenRainHasRun) return;
  const canvas = document.getElementById("celebration-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  goldenRainHasRun = true;
  canvas.classList.add("is-active");

  // Offscreen radial glow sprite for luminous golden drops (hardware-accelerated drawImage)
  const glowSprite = document.createElement("canvas");
  glowSprite.width = 24;
  glowSprite.height = 24;
  const gctx = glowSprite.getContext("2d");
  const rg = gctx.createRadialGradient(12, 12, 0.5, 12, 12, 12);
  rg.addColorStop(0, "rgba(255, 253, 238, 1)");
  rg.addColorStop(0.28, "rgba(255, 232, 148, 0.92)");
  rg.addColorStop(0.65, "rgba(222, 178, 62, 0.35)");
  rg.addColorStop(1, "rgba(212, 175, 55, 0)");
  gctx.fillStyle = rg;
  gctx.fillRect(0, 0, 24, 24);

  // Offscreen 4-point pinpoint star sparkle sprite
  const starSprite = document.createElement("canvas");
  starSprite.width = 24;
  starSprite.height = 24;
  const stctx = starSprite.getContext("2d");
  stctx.fillStyle = "#fffbe8";
  stctx.beginPath();
  for (let k = 0; k < 8; k++) {
    const a = (Math.PI * k) / 4;
    const rad = k % 2 === 0 ? 11 : 2.2;
    const sx = 12 + Math.cos(a) * rad;
    const sy = 12 + Math.sin(a) * rad;
    if (k === 0) stctx.moveTo(sx, sy);
    else stctx.lineTo(sx, sy);
  }
  stctx.closePath();
  stctx.fill();

  let vw = window.innerWidth;
  let vh = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const onResize = () => {
    vw = window.innerWidth;
    vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  onResize();
  window.addEventListener("resize", onResize);

  // Adaptive sparkle count (still renders smoothly even if Windows reduced-motion OS toggle is on)
  const isMobile = vw < 768 || (navigator.hardwareConcurrency || 4) <= 4;
  const totalCount = REDUCED_MOTION ? (isMobile ? 320 : 520) : isMobile ? 650 : 1200;
  const palette = ["#fffdf0", "#fff4c8", "#f7dc84", "#e5bd5a", "#fae6a2"];
  const sparkles = [];

  for (let i = 0; i < totalCount; i++) {
    const tier = Math.random();
    const kind = tier > 0.88 ? "glow" : tier > 0.72 ? "star" : "micro";
    const speedBase = REDUCED_MOTION ? 120 : 170;
    sparkles.push({
      x: Math.random() * vw,
      // Seed immediately across top entry zone -> upper half so golden rain appears right away
      y: -Math.random() * vh * 0.45 + Math.random() * vh * 0.42 - 16,
      vx: -14 + Math.random() * 28,
      vy:
        kind === "glow"
          ? speedBase + 45 + Math.random() * 145
          : kind === "star"
            ? speedBase + 15 + Math.random() * 135
            : speedBase * 0.8 + Math.random() * 155,
      size:
        kind === "glow"
          ? 9 + Math.random() * 11
          : kind === "star"
            ? 8 + Math.random() * 8
            : 1.6 + Math.random() * 2.4,
      kind,
      swayPhase: Math.random() * Math.PI * 2,
      swayFreq: 1.2 + Math.random() * 2.2,
      swayAmp: 10 + Math.random() * 22,
      twinklePhase: Math.random() * Math.PI * 2,
      twinkleFreq: 4.5 + Math.random() * 7.5,
      baseAlpha: kind === "micro" ? 0.58 + Math.random() * 0.42 : 0.72 + Math.random() * 0.28,
      color: palette[Math.floor(Math.random() * palette.length)],
    });
  }

  const RAIN_SPAWN_END = 4.3;
  const RAIN_FADE_START = 4.4;
  const RAIN_END = 5.8;
  const startTime = performance.now();
  let lastTime = startTime;
  let rafId = 0;

  const cleanup = () => {
    if (rafId) cancelAnimationFrame(rafId);
    window.removeEventListener("resize", onResize);
    canvas.classList.remove("is-active");
    ctx.clearRect(0, 0, vw, vh);
  };

  const frame = (now) => {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
    lastTime = now;
    const elapsed = (now - startTime) * 0.001;

    if (elapsed >= RAIN_END || sparkles.length === 0) {
      cleanup();
      return;
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, vw, vh);
    ctx.globalCompositeOperation = "lighter";

    const masterFade =
      elapsed <= RAIN_FADE_START
        ? Math.min(1, elapsed / 0.35)
        : Math.max(0, 1 - (elapsed - RAIN_FADE_START) / (RAIN_END - RAIN_FADE_START));

    for (let i = sparkles.length - 1; i >= 0; i--) {
      const p = sparkles[i];
      p.swayPhase += p.swayFreq * dt;
      p.twinklePhase += p.twinkleFreq * dt;
      p.x += p.vx * dt + Math.sin(p.swayPhase) * p.swayAmp * dt;
      p.y += p.vy * dt;

      if (p.y > vh + 24) {
        if (elapsed < RAIN_SPAWN_END) {
          p.y = -12 - Math.random() * 44;
          p.x = Math.random() * vw;
        } else {
          sparkles.splice(i, 1);
          continue;
        }
      }
      if (p.x < -20) p.x = vw + 16;
      else if (p.x > vw + 20) p.x = -16;

      if (p.y < -18) continue;

      const twinkle = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(p.twinklePhase));
      const a = p.baseAlpha * twinkle * masterFade;
      if (a <= 0.03) continue;

      ctx.globalAlpha = a;
      if (p.kind === "glow") {
        ctx.drawImage(glowSprite, p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      } else if (p.kind === "star") {
        const s = p.size * (0.65 + 0.45 * Math.abs(Math.sin(p.twinklePhase)));
        ctx.drawImage(starSprite, p.x - s * 0.5, p.y - s * 0.5, s, s);
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x | 0, p.y | 0, p.size, p.size);
      }
    }

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    rafId = requestAnimationFrame(frame);
  };

  rafId = requestAnimationFrame(frame);
  window.addEventListener("beforeunload", cleanup);
}

function setupScratchCard() {
  const cardEl = document.getElementById("scratch-card");
  const canvas = document.getElementById("scratch-foil");
  const sparksCanvas = document.getElementById("scratch-sparks");
  const sheen = document.getElementById("scratch-sheen");
  const dateEl = document.getElementById("scratch-date");
  const hintEl = document.getElementById("scratch-hint");
  if (!canvas || !dateEl) return;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const W = 360;
  const H = 344;
  canvas.width = W;
  canvas.height = H;

  const REVEAL_THRESHOLD = 0.4; // Natural 40% center-zone scratched threshold
  let scratchableOffsets = [];
  let foilReady = false;
  let lastPercent = 0;

  // Pre-bake larger reusable smooth-feather circular brush once for silky-smooth erasing
  const BRUSH_R = 32;
  const brushStamp = document.createElement("canvas");
  brushStamp.width = BRUSH_R * 2;
  brushStamp.height = BRUSH_R * 2;
  const bctx = brushStamp.getContext("2d");
  const bg = bctx.createRadialGradient(BRUSH_R, BRUSH_R, 5, BRUSH_R, BRUSH_R, BRUSH_R);
  bg.addColorStop(0, "rgba(0, 0, 0, 0.99)");
  bg.addColorStop(0.55, "rgba(0, 0, 0, 0.86)");
  bg.addColorStop(0.84, "rgba(0, 0, 0, 0.32)");
  bg.addColorStop(1, "rgba(0, 0, 0, 0)");
  bctx.fillStyle = bg;
  bctx.fillRect(0, 0, brushStamp.width, brushStamp.height);

  // Subtle gold-dust glitter flecks baked into the embossed metallic foil surface
  const paintGoldenGlitterFoil = () => {
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    for (let i = 0; i < 240; i++) {
      const gx = W * (0.14 + Math.random() * 0.72);
      const gy = H * (0.12 + Math.random() * 0.74);
      const gr = 0.6 + Math.random() * 1.4;
      ctx.globalAlpha = 0.25 + Math.random() * 0.55;
      ctx.fillStyle = i % 3 === 0 ? "#fffbe8" : "#fae394";
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const captureScratchableMask = () => {
    const data = ctx.getImageData(0, 0, W, H).data;
    scratchableOffsets = [];
    // Measure strictly inside reachable central heart area (excluding outer filigree rim)
    const minX = Math.floor(W * 0.22);
    const maxX = Math.ceil(W * 0.78);
    const minY = Math.floor(H * 0.18);
    const maxY = Math.ceil(H * 0.74);
    for (let y = minY; y < maxY; y += 6) {
      for (let x = minX; x < maxX; x += 6) {
        const idx = (y * W + x) * 4 + 3;
        if (data[idx] > 180) {
          scratchableOffsets.push(idx);
        }
      }
    }
    foilReady = scratchableOffsets.length > 0;
    if (foilReady && cardEl) {
      cardEl.classList.add("is-foil-ready");
    }
  };

  // Keep ONLY "SCRATCH TO REVEAL" engraved on the gold surface (no extra text inside)
  const drawEngravedPrompt = () => {
    ctx.save();
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = "rgba(88, 52, 16, 0.8)";
    ctx.font = "500 17px Cinzel, serif";
    ctx.textAlign = "center";
    ctx.fillText("SCRATCH TO REVEAL", W / 2, H / 2 + 5);
    ctx.fillStyle = "rgba(255, 248, 224, 0.65)";
    ctx.fillText("SCRATCH TO REVEAL", W / 2 - 0.6, H / 2 + 4.3);
    ctx.restore();
  };

  const medallionImg = new Image();
  medallionImg.onload = () => {
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(medallionImg, 0, 0, W, H);
    paintGoldenGlitterFoil();
    drawEngravedPrompt();
    captureScratchableMask();
  };
  medallionImg.onerror = () => {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, "#f5e3a3");
    g.addColorStop(0.5, "#d4af37");
    g.addColorStop(1, "#a67a21");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    paintGoldenGlitterFoil();
    drawEngravedPrompt();
    captureScratchableMask();
  };
  medallionImg.src = "assets/luxury/gold-heart-medallion.webp";

  const sctx = sparksCanvas ? sparksCanvas.getContext("2d") : null;
  const SW = 420;
  const SH = 404;
  if (sparksCanvas) {
    sparksCanvas.width = SW;
    sparksCanvas.height = SH;
  }
  const sparks = [];
  let sparkRaf = 0;
  let revealed = false;
  let isInViewport = true;

  if (cardEl && typeof IntersectionObserver !== "undefined") {
    const io = new IntersectionObserver(
      (entries) => {
        isInViewport = entries[0]?.isIntersecting ?? true;
        if (isInViewport) ensureSparkLoop();
      },
      { threshold: 0.05 }
    );
    io.observe(cardEl);
  }

  const drawSparkShape = (p, alpha) => {
    sctx.globalAlpha = alpha;
    sctx.fillStyle = p.color;
    if (p.flake) {
      // 3D tumbling metallic gold glitter confetti flake
      const flip = Math.max(0.2, Math.abs(Math.cos(p.shimmer)));
      sctx.save();
      sctx.translate(p.x, p.y);
      sctx.rotate(p.rot);
      sctx.scale(flip, 1);
      sctx.fillRect(-p.r * 1.15, -p.r * 0.75, p.r * 2.3, p.r * 1.5);
      sctx.restore();
    } else if (p.star) {
      const rOuter = p.r * 2.3;
      const rInner = p.r * 0.42;
      sctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const ang = (Math.PI * k) / 4;
        const rad = k % 2 === 0 ? rOuter : rInner;
        const px = p.x + Math.cos(ang) * rad;
        const py = p.y + Math.sin(ang) * rad;
        if (k === 0) sctx.moveTo(px, py);
        else sctx.lineTo(px, py);
      }
      sctx.closePath();
      sctx.fill();
    } else {
      sctx.beginPath();
      sctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      sctx.fill();
    }
  };

  const runSparks = () => {
    if (!sctx) return;
    if (isInViewport && !REDUCED_MOTION && !revealed && sparks.length < 10 && Math.random() < 0.09) {
      sparks.push({
        x: SW * (0.24 + Math.random() * 0.52),
        y: SH * (0.22 + Math.random() * 0.5),
        vx: 0,
        vy: -0.12,
        g: 0,
        r: 1.4 + Math.random() * 1.4,
        star: true,
        flake: false,
        color: "#fffbe6",
        life: 36 + Math.random() * 22,
        maxLife: 58,
      });
    }
    if ((sparks.length === 0 && revealed) || !isInViewport) {
      sctx.clearRect(0, 0, SW, SH);
      sparkRaf = 0;
      return;
    }
    sctx.clearRect(0, 0, SW, SH);
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.g;
      p.rot = (p.rot || 0) + (p.rotSpeed || 0);
      p.shimmer = (p.shimmer || 0) + (p.shimmerSpeed || 0);
      p.life -= 1;
      if (p.life <= 0) {
        sparks.splice(i, 1);
        continue;
      }
      const shimmerGain = p.flake ? 0.55 + 0.45 * Math.abs(Math.sin(p.shimmer)) : 1;
      drawSparkShape(p, Math.max(0, Math.sin((p.life / p.maxLife) * Math.PI) * 0.96 * shimmerGain));
    }
    sctx.globalAlpha = 1;
    sparkRaf = requestAnimationFrame(runSparks);
  };

  function ensureSparkLoop() {
    if (!sparkRaf && sctx && isInViewport) {
      sparkRaf = requestAnimationFrame(runSparks);
    }
  }

  const emitScratchDust = (nx, ny) => {
    if (!sctx || sparks.length > 72) return;
    const cx = SW * (0.18 + nx * 0.64);
    const cy = SH * (0.18 + ny * 0.64);
    const palette = ["#fffbe4", "#fae394", "#d4af37", "#f2c97d"];
    for (let i = 0; i < 4; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.55 + Math.random() * 1.9;
      sparks.push({
        x: cx + (Math.random() - 0.5) * 8,
        y: cy + (Math.random() - 0.5) * 8,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 0.45,
        g: 0.035,
        r: 1.4 + Math.random() * 2.0,
        star: i === 0,
        flake: i % 2 === 1,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.2,
        shimmer: Math.random() * Math.PI * 2,
        shimmerSpeed: 0.25,
        color: palette[Math.floor(Math.random() * palette.length)],
        life: 28 + Math.random() * 16,
        maxLife: 44,
      });
    }
    ensureSparkLoop();
  };

  let scratching = false;
  let movedWhileDown = false;
  let lastPt = null;
  let prevCtrlPt = null;
  let cachedRect = null;
  let pendingSegments = [];
  let drawRaf = 0;
  let lastCheckTime = 0;
  let distanceSinceDust = 0;

  window.getScratchState = () => ({ revealed, percent: lastPercent });

  const invalidateRect = () => { cachedRect = null; };
  const onTouchBlock = (e) => { if (!revealed) e.preventDefault(); };

  const cleanupInteractionListeners = () => {
    if (drawRaf) {
      cancelAnimationFrame(drawRaf);
      drawRaf = 0;
    }
    window.removeEventListener("scroll", invalidateRect);
    window.removeEventListener("resize", invalidateRect);
    canvas.removeEventListener("touchstart", onTouchBlock);
    canvas.removeEventListener("touchmove", onTouchBlock);
    canvas.removeEventListener("pointerdown", onPointerDown);
    canvas.removeEventListener("pointermove", onPointerMove);
    canvas.removeEventListener("pointerup", onPointerEnd);
    canvas.removeEventListener("pointercancel", onPointerEnd);
  };

  const completeReveal = () => {
    if (revealed) return;
    revealed = true;
    scratching = false;
    pendingSegments.length = 0;
    cleanupInteractionListeners();
    canvas.classList.add("is-cleared");
    if (sheen) sheen.classList.add("is-cleared");
    if (cardEl) cardEl.classList.add("is-revealed");
    dateEl.classList.add("is-revealed");
    if (hintEl) hintEl.classList.add("is-done");
    launchGoldenSparkleRain();
  };

  const checkProgress = () => {
    if (!foilReady || revealed) return;
    const data = ctx.getImageData(0, 0, W, H).data;
    let cleared = 0;
    for (let i = 0; i < scratchableOffsets.length; i++) {
      if (data[scratchableOffsets[i]] < 125) cleared++;
    }
    lastPercent = cleared / scratchableOffsets.length;
    if (lastPercent >= REVEAL_THRESHOLD) {
      completeReveal();
    }
  };

  const flushScratchQueue = (now) => {
    drawRaf = 0;
    if (!foilReady || revealed || pendingSegments.length === 0) return;

    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    for (let i = 0; i < pendingSegments.length; i++) {
      const { p0, ctrl, p1 } = pendingSegments[i];
      const approxLen = Math.hypot(ctrl.x - p0.x, ctrl.y - p0.y) + Math.hypot(p1.x - ctrl.x, p1.y - ctrl.y);
      const steps = Math.max(2, Math.ceil(approxLen / 3.5));
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const inv = 1 - t;
        const x = inv * inv * p0.x + 2 * inv * t * ctrl.x + t * t * p1.x;
        const y = inv * inv * p0.y + 2 * inv * t * ctrl.y + t * t * p1.y;
        ctx.drawImage(brushStamp, x - BRUSH_R, y - BRUSH_R);
      }
      distanceSinceDust += approxLen;
      if (distanceSinceDust >= 16) {
        distanceSinceDust = 0;
        emitScratchDust(p1.x / W, p1.y / H);
      }
    }
    ctx.restore();
    pendingSegments.length = 0;

    if (now - lastCheckTime >= 160) {
      lastCheckTime = now;
      checkProgress();
    }
  };

  const updateCachedRect = () => {
    cachedRect = canvas.getBoundingClientRect();
  };

  const toCanvasPt = (clientX, clientY) => {
    const rect = cachedRect || canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H,
    };
  };

  const onPointerDown = (e) => {
    if (revealed || !foilReady) return;
    if (e.cancelable) e.preventDefault();
    updateCachedRect();
    scratching = true;
    movedWhileDown = false;
    lastPt = toCanvasPt(e.clientX, e.clientY);
    prevCtrlPt = lastPt;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch {}
  };

  const onPointerMove = (e) => {
    if (!scratching || revealed) return;
    if (e.cancelable) e.preventDefault();
    const pt = toCanvasPt(e.clientX, e.clientY);
    const dist = Math.hypot(pt.x - lastPt.x, pt.y - lastPt.y);
    if (dist < 1.5) return;
    movedWhileDown = true;
    const mid = { x: (lastPt.x + pt.x) * 0.5, y: (lastPt.y + pt.y) * 0.5 };
    pendingSegments.push({ p0: prevCtrlPt, ctrl: lastPt, p1: mid });
    prevCtrlPt = mid;
    lastPt = pt;
    if (!drawRaf) drawRaf = requestAnimationFrame(flushScratchQueue);
  };

  const onPointerEnd = () => {
    if (!scratching) return;
    scratching = false;
    if (movedWhileDown && lastPt && prevCtrlPt) {
      pendingSegments.push({ p0: prevCtrlPt, ctrl: lastPt, p1: lastPt });
    }
    if (drawRaf) {
      cancelAnimationFrame(drawRaf);
      drawRaf = 0;
    }
    if (pendingSegments.length > 0) {
      flushScratchQueue(performance.now());
    }
    if (movedWhileDown && !revealed) checkProgress();
    lastPt = null;
    prevCtrlPt = null;
  };

  window.addEventListener("scroll", invalidateRect, { passive: true });
  window.addEventListener("resize", invalidateRect);
  canvas.addEventListener("touchstart", onTouchBlock, { passive: false });
  canvas.addEventListener("touchmove", onTouchBlock, { passive: false });
  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", onPointerEnd);
  canvas.addEventListener("pointercancel", onPointerEnd);
}

function setupNavigation() {
  const scrollBtn = document.getElementById("hero-scroll-btn");
  if (scrollBtn) {
    scrollBtn.addEventListener("click", () => {
      document.getElementById("invitation")?.scrollIntoView({ behavior: "smooth" });
    });
  }

  const quickNav = document.getElementById("quick-nav");
  const hero = document.getElementById("hero");
  const navLinks = quickNav ? Array.from(quickNav.querySelectorAll("a")) : [];
  const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);

  if (quickNav && hero) {
    const updateNav = () => {
      quickNav.classList.toggle("is-visible", hero.getBoundingClientRect().bottom < 120);
      let currentId = "";
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= window.innerHeight * 0.42) currentId = sec.id;
      }
      navLinks.forEach((a) => {
        a.classList.toggle("is-current", a.getAttribute("href") === `#${currentId}`);
      });
    };
    window.addEventListener("scroll", updateNav, { passive: true });
    updateNav();
  }
}

function setupCoupleArchReveal() {
  const arch = document.getElementById("couple-arch");
  if (!arch) return;

  if (REDUCED_MOTION) {
    arch.classList.add("is-revealed");
    return;
  }

  const reveal = () => {
    arch.classList.add("is-revealed");
  };

  const rect = arch.getBoundingClientRect();
  if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
    // Already visible in viewport: trigger entrance smoothly on next paint frame
    arch.classList.add("is-entrance-ready");
    requestAnimationFrame(() => requestAnimationFrame(reveal));
    return;
  }

  arch.classList.add("is-entrance-ready");

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          reveal();
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -10px 0px" }
    );
    observer.observe(arch);
  } else {
    reveal();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  renderEditorialEvents();
  setupFloatingPetals();
  setupCountdown();
  setupScratchCard();
  setupCoupleArchReveal();
  setupNavigation();
  setupScrollAnimations();

  const { startWithFade } = setupAudioPlayer();
  initOpeningController(startWithFade);
});
