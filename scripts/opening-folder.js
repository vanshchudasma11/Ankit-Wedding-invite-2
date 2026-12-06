/**
 * Ankit & Vanshita — Royal Wedding Invitation
 * GPU-Composited 60fps CSS 3D Invitation Folder Opening Controller
 *
 * Uses lightweight pre-decoded assets, pure GPU transform/opacity Web Animations API
 * keyframes, proper 3D perspective & hinge transform-origins, and deterministic
 * gating so scrolling, double-taps, and premature homepage reveal never occur.
 */
(function () {
  "use strict";

  const COVER_ASSETS = [
    "assets/luxury/burgundy-silk-cover.webp",
    "assets/luxury/official-av-logo-seal.webp",
    "assets/luxury/embroidered-peony-sm.webp",
  ];

  function preloadCoverImages() {
    const loaders = COVER_ASSETS.map((src) => {
      const img = new Image();
      img.decoding = "async";
      img.src = src;
      if (typeof img.decode === "function") {
        return img.decode().catch(() => undefined);
      }
      return new Promise((res) => {
        img.onload = res;
        img.onerror = res;
      });
    });

    const heroSrc =
      window.innerWidth >= 768
        ? "assets/luxury/palace-courtyard-desktop.webp"
        : "assets/luxury/palace-courtyard-mobile.webp";
    const heroImg = new Image();
    heroImg.decoding = "async";
    heroImg.src = heroSrc;
    const heroLoader =
      typeof heroImg.decode === "function"
        ? heroImg.decode().catch(() => undefined)
        : Promise.resolve();

    return Promise.all([...loaders, heroLoader]);
  }

  function runAnim(el, keyframes, options) {
    if (!el || typeof el.animate !== "function") return null;
    return el.animate(keyframes, { fill: "forwards", ...options });
  }

  window.RoyalFolderOpening = {
    init(options = {}) {
      const stage = document.getElementById("envelope-stage");
      const folder = document.getElementById("royal-folder");
      const sealBtn = document.getElementById("env-seal-btn");
      const sealHalo = document.getElementById("env-seal-halo");
      const tapBtn = document.getElementById("env-tap-btn");
      const flapTop = document.getElementById("folder-flap-top");
      const doorLeft = document.getElementById("folder-door-left");
      const doorRight = document.getElementById("folder-door-right");
      const shadowLeft = document.getElementById("folder-shadow-left");
      const shadowRight = document.getElementById("folder-shadow-right");
      const paperGlow = document.getElementById("folder-paper-glow");
      const motes = document.getElementById("folder-motes");
      const paper = document.getElementById("folder-paper");
      const drawRect = document.getElementById("folder-paper-draw-rect");
      const paperHighlight = document.getElementById("folder-paper-highlight");
      const paperLogo = document.getElementById("folder-paper-logo");
      const paperLogoShimmer = document.getElementById("folder-paper-logo-shimmer");
      const paperKicker = document.getElementById("folder-paper-kicker");
      const paperNames = document.getElementById("folder-paper-names");
      const paperDate = document.getElementById("folder-paper-date");
      const paperDateShimmer = document.getElementById("folder-paper-date-shimmer");
      const inviteMain = document.getElementById("invite-main");

      // Prepare hairline border drawing perimeter upfront (zero layout recalculation later)
      let drawLen = 1796;
      if (drawRect && typeof drawRect.getTotalLength === "function") {
        drawLen = drawRect.getTotalLength() || 1796;
        drawRect.style.strokeDasharray = String(drawLen);
        drawRect.style.strokeDashoffset = String(drawLen);
      }

      if (!stage || !folder || !sealBtn || !doorLeft || !doorRight) {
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
      let isOpening = false;
      let isOpened = false;
      let idleSealAnim = null;
      const activeAnims = [];

      window.getOpeningState = () => ({
        isReady,
        isOpening,
        isOpened,
        homepageVisible: inviteMain ? !inviteMain.classList.contains("is-hidden-until-open") : true,
      });

      // Pre-decode lightweight cover textures in background for zero frame-1 stall
      preloadCoverImages().then(() => {
        isReady = true;
      });
      // Allow immediate tap without blocking initial render even while decode finishes
      isReady = true;

      // Subtle GPU idle breath on seal without any subpixel transform fighting
      if (typeof sealBtn.animate === "function") {
        idleSealAnim = sealBtn.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.038)" }],
          {
            duration: 1900,
            iterations: Infinity,
            direction: "alternate",
            easing: "ease-in-out",
          }
        );
      }

      const finishReveal = () => {
        if (isOpened) return;
        document.documentElement.classList.remove("is-locked");
        document.body.classList.remove("is-locked");
        if (inviteMain) {
          inviteMain.classList.remove("is-hidden-until-open");
          inviteMain.removeAttribute("aria-hidden");
        }
        stage.style.pointerEvents = "none";

        if (options.onComplete) options.onComplete();

        const stageFade = runAnim(
          stage,
          [{ opacity: 1 }, { opacity: 0 }],
          { duration: 820, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
        );

        const finalize = () => {
          isOpening = false;
          isOpened = true;
          stage.classList.add("is-dismissed");
          activeAnims.forEach((a) => {
            try {
              a.cancel();
            } catch {}
          });
          activeAnims.length = 0;
        };

        if (stageFade && stageFade.finished) {
          stageFade.finished.then(finalize).catch(finalize);
        } else {
          setTimeout(finalize, 840);
        }
      };

      const startOpening = (e) => {
        if (e) {
          if (e.cancelable) e.preventDefault();
          e.stopPropagation();
        }
        if (isOpening || isOpened) return;
        isOpening = true;

        sealBtn.disabled = true;
        if (tapBtn) tapBtn.disabled = true;

        // Cleanly detach hover/idle breath so no snap occurs on frame 0
        if (idleSealAnim) {
          try {
            idleSealAnim.cancel();
          } catch {}
          idleSealAnim = null;
        }

        if (options.onOpenStart) options.onOpenStart();

        // Fallback if Web Animations API unavailable
        if (typeof doorLeft.animate !== "function") {
          finishReveal();
          return;
        }

        // 1. Fade TAP TO OPEN prompt softly downward (0 -> 280ms)
        if (tapBtn) {
          activeAnims.push(
            runAnim(
              tapBtn,
              [
                { opacity: 1, transform: "translate3d(0, 0, 58px)" },
                { opacity: 0, transform: "translate3d(0, 14px, 58px)" },
              ],
              { duration: 280, easing: "ease-in" }
            )
          );
        }

        // 2. Halo brightens smoothly + official A&V seal lifts & spins away cleanly before doors swing (0 -> 640ms)
        if (sealHalo) {
          activeAnims.push(
            runAnim(
              sealHalo,
              [
                { opacity: 0.45, transform: "scale(1)" },
                { opacity: 0.92, transform: "scale(1.34)", offset: 0.45 },
                { opacity: 0, transform: "scale(1.48)" },
              ],
              { duration: 640, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            )
          );
        }

        activeAnims.push(
          runAnim(
            sealBtn,
            [
              { opacity: 1, transform: "translate3d(0, 0, 0) scale(1) rotateY(0deg)" },
              { opacity: 1, transform: "translate3d(0, -10px, 28px) scale(1.08) rotateY(36deg)", offset: 0.36 },
              { opacity: 0, transform: "translate3d(0, -24px, 44px) scale(0.92) rotateY(170deg)" },
            ],
            { duration: 620, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
          )
        );

        // 3. Top scalloped crest flap hinges upward cleanly (240ms -> 1120ms)
        if (flapTop) {
          activeAnims.push(
            runAnim(
              flapTop,
              [
                { opacity: 1, transform: "translate3d(0, 0, 26px) rotateX(0deg)" },
                { opacity: 1, transform: "translate3d(0, 0, 26px) rotateX(108deg)", offset: 0.62 },
                { opacity: 0, transform: "translate3d(0, 0, 26px) rotateX(168deg)" },
              ],
              { delay: 240, duration: 880, easing: "cubic-bezier(0.32, 0.04, 0.22, 1)" }
            )
          );
        }

        // 4. Cast shadows soften out cleanly as folder covers open (460ms -> 1750ms)
        [shadowLeft, shadowRight].filter(Boolean).forEach((sh) => {
          activeAnims.push(
            runAnim(
              sh,
              [{ opacity: 0.78 }, { opacity: 0 }],
              { delay: 460, duration: 1280, easing: "ease-out" }
            )
          );
        });

        // 5. Left & Right burgundy silk covers swing smoothly open from centre in 3D (460ms -> 2280ms)
        const leftDoorAnim = runAnim(
          doorLeft,
          [
            { transform: "rotateY(0deg)" },
            { transform: "rotateY(-122deg)" },
          ],
          { delay: 460, duration: 1820, easing: "cubic-bezier(0.28, 0.06, 0.2, 1)" }
        );
        const rightDoorAnim = runAnim(
          doorRight,
          [
            { transform: "rotateY(0deg)" },
            { transform: "rotateY(122deg)" },
          ],
          { delay: 460, duration: 1820, easing: "cubic-bezier(0.28, 0.06, 0.2, 1)" }
        );
        activeAnims.push(leftDoorAnim, rightDoorAnim);

        // 6. Soft golden glow behind the invitation card + floating gold particles around perimeter (520ms)
        if (paperGlow) {
          activeAnims.push(
            runAnim(
              paperGlow,
              [
                { opacity: 0, transform: "scale(0.72)" },
                { opacity: 0.92, transform: "scale(1.06)" },
              ],
              { delay: 520, duration: 1500, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            )
          );
        }
        if (motes) motes.classList.add("is-visible");

        // 7. Cream invitation card unfolds forward in smooth 3D palace perspective (650ms -> 2050ms)
        if (paper) {
          activeAnims.push(
            runAnim(
              paper,
              [
                { opacity: 0, transform: "translate3d(0, 22px, -36px) rotateX(14deg) scale(0.9)" },
                { opacity: 1, transform: "translate3d(0, 0, 24px) rotateX(0deg) scale(1)" },
              ],
              { delay: 650, duration: 1380, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            )
          );
        }

        // 8. Golden inner borders draw in smoothly + moving highlight sheen across card (1050ms -> 2350ms)
        if (drawRect) {
          activeAnims.push(
            runAnim(
              drawRect,
              [{ strokeDashoffset: drawLen }, { strokeDashoffset: 0 }],
              { delay: 1050, duration: 1250, easing: "cubic-bezier(0.4, 0, 0.2, 1)" }
            )
          );
        }
        if (paperHighlight) {
          activeAnims.push(
            runAnim(
              paperHighlight,
              [
                { transform: "translate3d(-120%, 0, 0)" },
                { transform: "translate3d(125%, 0, 0)" },
              ],
              { delay: 1500, duration: 1500, easing: "ease-in-out" }
            )
          );
        }

        // 9. Official A&V logo scales up softly with golden shimmer (1320ms -> 2250ms)
        if (paperLogo) {
          activeAnims.push(
            runAnim(
              paperLogo,
              [
                { opacity: 0, transform: "scale(0.82)" },
                { opacity: 1, transform: "scale(1)" },
              ],
              { delay: 1320, duration: 820, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            )
          );
        }
        if (paperLogoShimmer) {
          activeAnims.push(
            runAnim(
              paperLogoShimmer,
              [
                { transform: "translate3d(-135%, 0, 0)" },
                { transform: "translate3d(135%, 0, 0)" },
              ],
              { delay: 1750, duration: 920, easing: "ease-in-out" }
            )
          );
        }

        // 10. "ROYAL WEDDING INVITATION" fade-in -> "Ankit & Vanshita" calligraphy -> "26 JANUARY 2027" + light sweep
        if (paperKicker) {
          activeAnims.push(
            runAnim(
              paperKicker,
              [
                { opacity: 0, transform: "translate3d(0, 10px, 0)" },
                { opacity: 1, transform: "translate3d(0, 0, 0)" },
              ],
              { delay: 1680, duration: 680, easing: "ease-out" }
            )
          );
        }
        if (paperNames) {
          activeAnims.push(
            runAnim(
              paperNames,
              [
                { opacity: 0, transform: "translate3d(0, 12px, 0) scale(0.95)" },
                { opacity: 1, transform: "translate3d(0, 0, 0) scale(1)" },
              ],
              { delay: 2020, duration: 840, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
            )
          );
        }
        if (paperDate) {
          activeAnims.push(
            runAnim(
              paperDate,
              [
                { opacity: 0, transform: "translate3d(0, 8px, 0)" },
                { opacity: 1, transform: "translate3d(0, 0, 0)" },
              ],
              { delay: 2450, duration: 680, easing: "ease-out" }
            )
          );
        }
        let dateShimmerAnim = null;
        if (paperDateShimmer) {
          dateShimmerAnim = runAnim(
            paperDateShimmer,
            [
              { transform: "translate3d(-125%, 0, 0)" },
              { transform: "translate3d(130%, 0, 0)" },
            ],
            { delay: 2780, duration: 1050, easing: "ease-in-out" }
          );
          activeAnims.push(dateShimmerAnim);
        }

        // Reveal homepage strictly AFTER complete invitation card presentation & shimmer finish (~4050ms)
        const waitTarget = dateShimmerAnim || leftDoorAnim;
        if (waitTarget && waitTarget.finished) {
          waitTarget.finished.then(() => setTimeout(finishReveal, 220)).catch(finishReveal);
        } else {
          setTimeout(finishReveal, 4050);
        }
      };

      // Ensure audio always starts inside a valid user-activation event (pointerup / touchend / click)
      const triggerAudioUnlock = () => {
        if (options.onOpenStart) options.onOpenStart();
      };

      // Instant touch/mouse response for folder animation + valid audio gesture retry on release/click
      sealBtn.addEventListener("pointerdown", startOpening);
      sealBtn.addEventListener("pointerup", triggerAudioUnlock);
      sealBtn.addEventListener("click", (e) => {
        triggerAudioUnlock();
        startOpening(e);
      });
      if (tapBtn) {
        tapBtn.addEventListener("pointerdown", startOpening);
        tapBtn.addEventListener("pointerup", triggerAudioUnlock);
        tapBtn.addEventListener("click", (e) => {
          triggerAudioUnlock();
          startOpening(e);
        });
      }
      stage.addEventListener("pointerdown", startOpening);
      stage.addEventListener("pointerup", triggerAudioUnlock);
      stage.addEventListener("touchend", triggerAudioUnlock, { passive: true });
      stage.addEventListener("click", (e) => {
        triggerAudioUnlock();
        startOpening(e);
      });

      [sealBtn, tapBtn].filter(Boolean).forEach((el) => {
        el.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            triggerAudioUnlock();
            startOpening(e);
          }
        });
      });
    },
  };
})();
