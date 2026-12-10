(function () {
  "use strict";

  const onReady = (fn) => {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  };

  onReady(() => {
    const prefersReducedMotion =
      Boolean(window.matchMedia) && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ----------------------------------------------------------------------
       00. Background GSAP Particle Float Field
       ---------------------------------------------------------------------- */
    const pfCanvas = document.getElementById("particle-float-field");

    if (pfCanvas && window.gsap) {
      const pfRespectReducedMotion = pfCanvas.dataset.pfRespectReducedMotion === "true";

      if (!(pfRespectReducedMotion && prefersReducedMotion)) {
        const pfCtx = pfCanvas.getContext("2d");
        if (pfCtx) {
          const parsedCount = parseInt(pfCanvas.dataset.pfCount || "", 10);
          const desktopCount = Number.isFinite(parsedCount) && parsedCount > 0 ? parsedCount : 68;
          const parsedMobileCount = parseInt(pfCanvas.dataset.pfMobileCount || "", 10);
          const mobileCount = Number.isFinite(parsedMobileCount) && parsedMobileCount > 0 ? parsedMobileCount : 36;
          const parsedSpeed = parseFloat(pfCanvas.dataset.pfSpeed || "");
          const fieldSpeed = Number.isFinite(parsedSpeed) && parsedSpeed > 0 ? parsedSpeed : 0.42;
          const parsedConnectDist = parseFloat(pfCanvas.dataset.pfConnectDistance || "");
          const connectDistance = Number.isFinite(parsedConnectDist) && parsedConnectDist >= 0 ? parsedConnectDist : 125;
          const parsedPointerRadius = parseFloat(pfCanvas.dataset.pfPointerRadius || "");
          const pointerRadius = Number.isFinite(parsedPointerRadius) && parsedPointerRadius > 0 ? parsedPointerRadius : 150;

          const makeGlowSprite = (coreColor, midColor) => {
            const c = document.createElement("canvas");
            c.width = 32;
            c.height = 32;
            const gctx = c.getContext("2d");
            const grad = gctx.createRadialGradient(16, 16, 0, 16, 16, 16);
            grad.addColorStop(0, coreColor);
            grad.addColorStop(0.32, midColor);
            grad.addColorStop(1, "rgba(212, 168, 83, 0)");
            gctx.fillStyle = grad;
            gctx.fillRect(0, 0, 32, 32);
            return c;
          };

          const sprites = [
            makeGlowSprite("rgba(212, 168, 83, 1)", "rgba(212, 168, 83, 0.36)"),
            makeGlowSprite("rgba(236, 208, 149, 1)", "rgba(236, 208, 149, 0.38)"),
            makeGlowSprite("rgba(255, 243, 209, 1)", "rgba(236, 208, 149, 0.34)"),
          ];

          const depthTiers = [
            { depth: 0.35, minSize: 10, maxSize: 16, minAlpha: 0.22, maxAlpha: 0.42, vy: 0.22 },
            { depth: 0.72, minSize: 15, maxSize: 23, minAlpha: 0.34, maxAlpha: 0.62, vy: 0.42 },
            { depth: 1.15, minSize: 20, maxSize: 30, minAlpha: 0.46, maxAlpha: 0.82, vy: 0.65 },
          ];

          const wrapPositive = (val, span) => ((val % span) + span) % span;

          let vw = 0;
          let vh = 0;
          let fieldParticles = [];
          let smoothScrollY = window.scrollY;
          let resizeFieldTimer = null;
          const pfPointer = { x: 0, y: 0, active: false };

          const createField = () => {
            if (fieldParticles.length > 0) {
              window.gsap.killTweensOf(fieldParticles);
            }

            vw = window.innerWidth;
            vh = window.innerHeight;
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            pfCanvas.width = Math.round(vw * dpr);
            pfCanvas.height = Math.round(vh * dpr);
            pfCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const totalCount = vw < 900 ? mobileCount : desktopCount;
            const margin = 48;
            const spanX = vw + margin * 2;
            const spanY = vh + margin * 2;
            const next = [];

            for (let i = 0; i < totalCount; i++) {
              const tierIdx = i % 5 === 0 ? 2 : i % 2 === 0 ? 1 : 0;
              const tier = depthTiers[tierIdx];
              const p = {
                bx: Math.random() * spanX - margin,
                by: Math.random() * spanY - margin,
                vx: (Math.random() - 0.5) * 0.28 * tier.depth,
                vy: tier.vy * (0.75 + Math.random() * 0.55),
                depth: tier.depth,
                size: tier.minSize + Math.random() * (tier.maxSize - tier.minSize),
                baseAlpha: tier.minAlpha + Math.random() * (tier.maxAlpha - tier.minAlpha),
                spriteIdx: Math.floor(Math.random() * sprites.length),
                driftX: 0,
                driftY: 0,
                pulse: 0,
                repelX: 0,
                repelY: 0,
                sx: 0,
                sy: 0,
                alpha: 0,
              };

              window.gsap.to(p, {
                driftX: (Math.random() - 0.5) * 44 * p.depth,
                driftY: (Math.random() - 0.5) * 28 * p.depth,
                duration: 3.6 + Math.random() * 4.8,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                delay: -Math.random() * 6,
              });

              window.gsap.to(p, {
                pulse: 1,
                duration: 2.2 + Math.random() * 3.2,
                repeat: -1,
                yoyo: true,
                ease: "sine.inOut",
                delay: -Math.random() * 4,
              });

              next.push(p);
            }

            fieldParticles = next;
          };

          window.addEventListener(
            "pointermove",
            (event) => {
              pfPointer.x = event.clientX;
              pfPointer.y = event.clientY;
              pfPointer.active = true;
            },
            { passive: true }
          );
          document.addEventListener("pointerleave", () => {
            pfPointer.active = false;
          });
          window.addEventListener("blur", () => {
            pfPointer.active = false;
          });

          const renderField = () => {
            if (document.hidden || fieldParticles.length === 0) return;

            pfCtx.clearRect(0, 0, vw, vh);
            smoothScrollY += (window.scrollY - smoothScrollY) * 0.08;

            const margin = 48;
            const spanX = vw + margin * 2;
            const spanY = vh + margin * 2;
            const connectSq = connectDistance * connectDistance;
            const pointerSq = pointerRadius * pointerRadius;

            for (let i = 0; i < fieldParticles.length; i++) {
              const p = fieldParticles[i];
              p.by -= p.vy * fieldSpeed;
              p.bx += p.vx * fieldSpeed;

              const wrappedX = wrapPositive(p.bx + margin, spanX) - margin;
              const wrappedY = wrapPositive(p.by - smoothScrollY * p.depth * 0.16 + margin, spanY) - margin;

              let x = wrappedX + p.driftX;
              let y = wrappedY + p.driftY;

              if (pfPointer.active) {
                const dx = x + p.repelX - pfPointer.x;
                const dy = y + p.repelY - pfPointer.y;
                const d2 = dx * dx + dy * dy;
                if (d2 < pointerSq && d2 > 0.01) {
                  const dist = Math.sqrt(d2);
                  const push = (1 - dist / pointerRadius) * 1.45 * p.depth;
                  p.repelX += (dx / dist) * push;
                  p.repelY += (dy / dist) * push;
                }
              }

              p.repelX *= 0.92;
              p.repelY *= 0.92;
              x += p.repelX;
              y += p.repelY;

              p.sx = x;
              p.sy = y;
              p.alpha = p.baseAlpha * (0.68 + 0.32 * p.pulse);
            }

            if (connectDistance > 0) {
              pfCtx.lineWidth = 0.85;
              for (let i = 0; i < fieldParticles.length; i++) {
                const a = fieldParticles[i];
                if (a.depth < 0.5) continue;
                for (let j = i + 1; j < fieldParticles.length; j++) {
                  const b = fieldParticles[j];
                  if (b.depth < 0.5) continue;
                  const dx = a.sx - b.sx;
                  const dy = a.sy - b.sy;
                  const d2 = dx * dx + dy * dy;
                  if (d2 < connectSq) {
                    const dist = Math.sqrt(d2);
                    let lineAlpha = (1 - dist / connectDistance) * 0.12;
                    if (pfPointer.active) {
                      const mx = (a.sx + b.sx) * 0.5 - pfPointer.x;
                      const my = (a.sy + b.sy) * 0.5 - pfPointer.y;
                      if (mx * mx + my * my < pointerSq) {
                        lineAlpha = Math.min(0.18, lineAlpha * 1.65);
                      }
                    }
                    pfCtx.strokeStyle = `rgba(212, 168, 83, ${lineAlpha.toFixed(3)})`;
                    pfCtx.beginPath();
                    pfCtx.moveTo(a.sx, a.sy);
                    pfCtx.lineTo(b.sx, b.sy);
                    pfCtx.stroke();
                  }
                }
              }
            }

            for (let i = 0; i < fieldParticles.length; i++) {
              const p = fieldParticles[i];
              const drawSize = p.size * (0.9 + 0.18 * p.pulse);
              pfCtx.globalAlpha = p.alpha;
              pfCtx.drawImage(
                sprites[p.spriteIdx],
                p.sx - drawSize * 0.5,
                p.sy - drawSize * 0.5,
                drawSize,
                drawSize
              );
            }
            pfCtx.globalAlpha = 1;
          };

          createField();
          window.gsap.ticker.add(renderField);

          window.addEventListener(
            "resize",
            () => {
              if (Math.abs(window.innerWidth - vw) <= 4 && Math.abs(window.innerHeight - vh) <= 4) {
                return;
              }
              clearTimeout(resizeFieldTimer);
              resizeFieldTimer = setTimeout(createField, 160);
            },
            { passive: true }
          );
        }
      }
    }

    /* ----------------------------------------------------------------------
       0A. Hero GSAP Interactive Particle Text
       ---------------------------------------------------------------------- */
    const particleTitle = document.querySelector(".js-particle-title");
    const particleCanvas = particleTitle ? particleTitle.querySelector(".hero-particle-canvas") : null;
    const particlePrimaryEl = particleTitle ? particleTitle.querySelector(".hero-title-primary") : null;
    const particleAccentEl = particleTitle ? particleTitle.querySelector(".hero-title-accent") : null;
    const heroSection = document.getElementById("hero");

    if (particleTitle && particleCanvas && particlePrimaryEl && particleAccentEl && window.gsap) {
      const respectParticleReducedMotion = particleTitle.dataset.particleRespectReducedMotion === "true";

      if (!(respectParticleReducedMotion && prefersReducedMotion)) {
        const ctx = particleCanvas.getContext("2d");
        const sampleCanvas = document.createElement("canvas");
        const sctx = sampleCanvas.getContext("2d", { willReadFrequently: true });

        if (ctx && sctx) {
          const PAD_X = 32;
          const PAD_Y = 36;
          const PI2 = Math.PI * 2;

          const parsedGap = parseInt(particleTitle.dataset.particleGap || "", 10);
          const baseGap = Number.isFinite(parsedGap) && parsedGap >= 2 ? parsedGap : 3;
          const parsedRadius = parseFloat(particleTitle.dataset.particleRadius || "");
          const interactRadius = Number.isFinite(parsedRadius) && parsedRadius > 10 ? parsedRadius : 88;
          const parsedForce = parseFloat(particleTitle.dataset.particleForce || "");
          const pushForce = Number.isFinite(parsedForce) && parsedForce > 0 ? parsedForce : 9.5;
          const parsedReturnEase = parseFloat(particleTitle.dataset.particleReturnEase || "");
          const returnEase = Number.isFinite(parsedReturnEase) && parsedReturnEase > 0 ? parsedReturnEase : 0.085;
          const parsedFriction = parseFloat(particleTitle.dataset.particleFriction || "");
          const friction = Number.isFinite(parsedFriction) && parsedFriction > 0 && parsedFriction < 1 ? parsedFriction : 0.84;
          const parsedSize = parseFloat(particleTitle.dataset.particleSize || "");
          const particleSize = Number.isFinite(parsedSize) && parsedSize > 0.5 ? parsedSize : 1.55;

          const primaryText = particleTitle.dataset.particleText || particlePrimaryEl.textContent || "";
          const accentText = particleTitle.dataset.particleAccent || particleAccentEl.textContent || "";

          let particles = [];
          let cssWidth = 0;
          let cssHeight = 0;
          let lastTitleW = 0;
          let lastTitleH = 0;
          let isAssembling = false;
          let introTween = null;
          let isInView = true;
          let resizeTimer = null;

          const pointer = { x: 0, y: 0, active: false };
          const shockwave = { x: 0, y: 0, r: 0, alpha: 0 };

          const buildParticles = ({ animateIntro = true } = {}) => {
            const titleRect = particleTitle.getBoundingClientRect();
            const primaryRect = particlePrimaryEl.getBoundingClientRect();
            const accentRect = particleAccentEl.getBoundingClientRect();
            if (titleRect.width <= 0 || titleRect.height <= 0) return;

            lastTitleW = titleRect.width;
            lastTitleH = titleRect.height;
            cssWidth = Math.ceil(titleRect.width + PAD_X * 2);
            cssHeight = Math.ceil(titleRect.height + PAD_Y * 2);

            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            particleCanvas.width = Math.round(cssWidth * dpr);
            particleCanvas.height = Math.round(cssHeight * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            sampleCanvas.width = cssWidth;
            sampleCanvas.height = cssHeight;
            sctx.clearRect(0, 0, cssWidth, cssHeight);

            const computed = window.getComputedStyle(particleTitle);
            sctx.font = `${computed.fontWeight} ${computed.fontSize} ${computed.fontFamily}`;
            sctx.textAlign = "left";
            sctx.textBaseline = "middle";

            // Use distinct green vs red channels on the offscreen mask for exact primary/accent detection
            sctx.fillStyle = "rgb(0, 255, 0)";
            sctx.fillText(
              primaryText,
              primaryRect.left - titleRect.left + PAD_X,
              primaryRect.top - titleRect.top + PAD_Y + primaryRect.height * 0.52
            );

            sctx.fillStyle = "rgb(255, 0, 0)";
            sctx.fillText(
              accentText,
              accentRect.left - titleRect.left + PAD_X,
              accentRect.top - titleRect.top + PAD_Y + accentRect.height * 0.52
            );

            const imgData = sctx.getImageData(0, 0, cssWidth, cssHeight).data;
            let effectiveGap = baseGap;
            const estPixels = (titleRect.width * titleRect.height * 0.25) / (effectiveGap * effectiveGap);
            if (estPixels > 1600) {
              effectiveGap = baseGap + 1;
            }

            const nextParticles = [];
            for (let y = 0; y < cssHeight; y += effectiveGap) {
              for (let x = 0; x < cssWidth; x += effectiveGap) {
                const idx = (y * cssWidth + x) * 4;
                const alpha = imgData[idx + 3];
                if (alpha > 115) {
                  const isAccent = imgData[idx] >= imgData[idx + 1];
                  nextParticles.push({
                    tx: x,
                    ty: y,
                    x: animateIntro ? x + (Math.random() - 0.5) * 180 : x,
                    y: animateIntro ? y + (Math.random() - 0.5) * 90 : y,
                    vx: 0,
                    vy: 0,
                    r: particleSize * (0.85 + Math.random() * 0.35),
                    alpha: animateIntro ? 0 : 1,
                    isAccent,
                    isSparkle: Math.random() < 0.22,
                    phase: Math.random() * PI2,
                    hot: 0,
                  });
                }
              }
            }

            if (nextParticles.length === 0) return;

            particles = nextParticles;
            particleTitle.classList.add("is-particle-ready");

            if (introTween) {
              introTween.kill();
              introTween = null;
            }

            if (animateIntro) {
              isAssembling = true;
              introTween = window.gsap.to(particles, {
                x: (_i, p) => p.tx,
                y: (_i, p) => p.ty,
                alpha: 1,
                duration: 1.15,
                ease: "power3.out",
                stagger: { amount: 0.45, from: "start" },
                onComplete: () => {
                  isAssembling = false;
                  introTween = null;
                },
              });
            } else {
              isAssembling = false;
            }
          };

          const updatePointerFromEvent = (event) => {
            const rect = particleCanvas.getBoundingClientRect();
            pointer.x = event.clientX - rect.left;
            pointer.y = event.clientY - rect.top;
            pointer.active =
              pointer.x >= -interactRadius &&
              pointer.x <= rect.width + interactRadius &&
              pointer.y >= -interactRadius &&
              pointer.y <= rect.height + interactRadius;
          };

          const pointerTarget = heroSection || window;
          pointerTarget.addEventListener("pointermove", updatePointerFromEvent, { passive: true });
          pointerTarget.addEventListener("pointerleave", () => {
            pointer.active = false;
          });
          pointerTarget.addEventListener("pointercancel", () => {
            pointer.active = false;
          });

          particleTitle.addEventListener("click", (event) => {
            if (particles.length === 0) return;
            if (introTween) {
              introTween.kill();
              introTween = null;
              isAssembling = false;
              for (let i = 0; i < particles.length; i++) {
                particles[i].alpha = 1;
              }
            }

            const rect = particleCanvas.getBoundingClientRect();
            const cx = event.clientX ? event.clientX - rect.left : cssWidth * 0.5;
            const cy = event.clientY ? event.clientY - rect.top : cssHeight * 0.5;
            const burstRadius = interactRadius * 2.4;

            for (let i = 0; i < particles.length; i++) {
              const p = particles[i];
              const dx = p.x - cx;
              const dy = p.y - cy;
              const dist = Math.hypot(dx, dy) || 1;
              if (dist < burstRadius) {
                const power = (1 - dist / burstRadius) * pushForce * 2.1;
                p.vx += (dx / dist) * power + (Math.random() - 0.5) * 2.2;
                p.vy += (dy / dist) * power + (Math.random() - 0.5) * 2.2;
                p.hot = 1;
              } else {
                p.vx += (Math.random() - 0.5) * 2.6;
                p.vy += (Math.random() - 0.5) * 2.6;
                p.hot = Math.max(p.hot, 0.45);
              }
            }

            shockwave.x = cx;
            shockwave.y = cy;
            shockwave.r = 8;
            shockwave.alpha = 0.72;
            window.gsap.killTweensOf(shockwave);
            window.gsap.to(shockwave, {
              r: 175,
              alpha: 0,
              duration: 0.65,
              ease: "power2.out",
            });
          });

          const renderParticles = () => {
            if (!isInView || document.hidden || particles.length === 0) return;

            ctx.clearRect(0, 0, cssWidth, cssHeight);
            const t = window.gsap.ticker.time;
            const radiusSq = interactRadius * interactRadius;

            if (!isAssembling) {
              for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                if (pointer.active) {
                  const dx = p.x - pointer.x;
                  const dy = p.y - pointer.y;
                  const d2 = dx * dx + dy * dy;
                  if (d2 < radiusSq && d2 > 0.001) {
                    const dist = Math.sqrt(d2);
                    const forceFactor = (1 - dist / interactRadius) * pushForce;
                    const nx = dx / dist;
                    const ny = dy / dist;
                    // Radial repulsion + gentle tangential swirl
                    p.vx += nx * forceFactor - ny * forceFactor * 0.25;
                    p.vy += ny * forceFactor + nx * forceFactor * 0.25;
                    p.hot = Math.min(1, p.hot + 0.35);
                  }
                }

                p.vx += (p.tx - p.x) * returnEase;
                p.vy += (p.ty - p.y) * returnEase;
                p.vx *= friction;
                p.vy *= friction;
                p.x += p.vx;
                p.y += p.vy;
                p.hot *= 0.92;
              }

              // Fast 4-bucket batched Canvas2D rendering
              const drawBucket = (fillStyle, predicate) => {
                ctx.fillStyle = fillStyle;
                ctx.beginPath();
                for (let i = 0; i < particles.length; i++) {
                  const p = particles[i];
                  if (!predicate(p)) continue;
                  const rad = p.r * (0.92 + 0.14 * Math.sin(t * 2.2 + p.phase)) + p.hot * 0.9;
                  ctx.moveTo(p.x + rad, p.y);
                  ctx.arc(p.x, p.y, rad, 0, PI2);
                }
                ctx.fill();
              };

              drawBucket("#f6f1e7", (p) => p.hot <= 0.35 && !p.isAccent);
              drawBucket("#d4a853", (p) => p.hot <= 0.35 && p.isAccent && !p.isSparkle);
              drawBucket("#ecd095", (p) => p.hot <= 0.35 && p.isAccent && p.isSparkle);
              drawBucket("#fff5d6", (p) => p.hot > 0.35);
            } else {
              for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                if (p.alpha <= 0.02) continue;
                ctx.globalAlpha = p.alpha;
                ctx.fillStyle = p.isAccent ? (p.isSparkle ? "#ecd095" : "#d4a853") : "#f6f1e7";
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.r, 0, PI2);
                ctx.fill();
              }
              ctx.globalAlpha = 1;
            }

            if (shockwave.alpha > 0.01) {
              ctx.save();
              ctx.strokeStyle = `rgba(236, 208, 149, ${shockwave.alpha.toFixed(3)})`;
              ctx.lineWidth = 1.6;
              ctx.beginPath();
              ctx.arc(shockwave.x, shockwave.y, shockwave.r, 0, PI2);
              ctx.stroke();
              ctx.restore();
            }
          };

          const fontsReady =
            document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();

          fontsReady.then(() => {
            window.requestAnimationFrame(() => {
              buildParticles({ animateIntro: true });
            });
          });

          window.gsap.ticker.add(renderParticles);

          if ("IntersectionObserver" in window && heroSection) {
            const particleObserver = new IntersectionObserver(
              (entries) => {
                entries.forEach((entry) => {
                  isInView = entry.isIntersecting;
                });
              },
              { threshold: 0.05 }
            );
            particleObserver.observe(heroSection);
          }

          if ("ResizeObserver" in window) {
            const titleResizeObserver = new ResizeObserver(() => {
              const rect = particleTitle.getBoundingClientRect();
              if (Math.abs(rect.width - lastTitleW) <= 2 && Math.abs(rect.height - lastTitleH) <= 2) {
                return;
              }
              clearTimeout(resizeTimer);
              resizeTimer = setTimeout(() => {
                buildParticles({ animateIntro: false });
              }, 150);
            });
            titleResizeObserver.observe(particleTitle);
          }
        }
      }
    }

    /* ----------------------------------------------------------------------
       0. Hero GSAP ScrambleText Effect
       ---------------------------------------------------------------------- */
    const scrambleEls = Array.from(document.querySelectorAll(".js-scramble-text"));

    if (scrambleEls.length > 0 && window.gsap && window.ScrambleTextPlugin) {
      window.gsap.registerPlugin(window.ScrambleTextPlugin);

      scrambleEls.forEach((el) => {
        const respectReducedMotion = el.dataset.scrambleRespectReducedMotion === "true";
        if (respectReducedMotion && prefersReducedMotion) return;

        const fallbackText = el.textContent.trim();
        let phrases = [fallbackText];

        if (el.dataset.scramblePhrases) {
          try {
            const parsed = JSON.parse(el.dataset.scramblePhrases);
            if (Array.isArray(parsed) && parsed.length > 0) {
              phrases = parsed.map((item) => String(item)).filter(Boolean);
              if (phrases.length === 0) phrases = [fallbackText];
            }
          } catch (_err) {
            phrases = [fallbackText];
          }
        }

        const chars = el.dataset.scrambleChars || "lowerCase";
        const parsedDuration = parseFloat(el.dataset.scrambleDuration || "");
        const duration = Number.isFinite(parsedDuration) && parsedDuration > 0 ? parsedDuration : 2.2;
        const parsedRevealDelay = parseFloat(el.dataset.scrambleRevealDelay || "");
        const revealDelay = Number.isFinite(parsedRevealDelay) && parsedRevealDelay >= 0 ? parsedRevealDelay : 0.25;
        const parsedSpeed = parseFloat(el.dataset.scrambleSpeed || "");
        const speed = Number.isFinite(parsedSpeed) && parsedSpeed > 0 ? parsedSpeed : 0.45;
        const parsedRepeatDelay = parseFloat(el.dataset.scrambleRepeatDelay || "");
        const repeatDelay = Number.isFinite(parsedRepeatDelay) && parsedRepeatDelay > 0 ? parsedRepeatDelay : 0;

        let currentIndex = 0;
        let activeTween = null;
        let cycleTimer = null;

        const scheduleNext = () => {
          if (phrases.length > 1 && repeatDelay > 0) {
            cycleTimer = setTimeout(() => {
              if (document.hidden) {
                scheduleNext();
                return;
              }
              currentIndex = (currentIndex + 1) % phrases.length;
              playScramble(phrases[currentIndex]);
            }, repeatDelay * 1000);
          }
        };

        const playScramble = (targetText) => {
          if (cycleTimer) {
            clearTimeout(cycleTimer);
            cycleTimer = null;
          }
          if (activeTween) {
            activeTween.kill();
          }
          if (!el.classList.contains("is-scrambling")) {
            const h = el.getBoundingClientRect().height;
            if (h > 0) {
              el.style.minHeight = `${Math.ceil(h)}px`;
            }
          }

          el.classList.add("is-scrambling");
          el.setAttribute("aria-label", targetText);

          const sameLength = el.textContent.length === targetText.length;

          activeTween = window.gsap.to(el, {
            duration,
            ease: "none",
            scrambleText: {
              text: targetText,
              chars,
              revealDelay,
              speed,
              tweenLength: !sameLength,
              newClass: "scramble-revealed",
              oldClass: "scramble-char",
            },
            onComplete: () => {
              el.classList.remove("is-scrambling");
              el.textContent = targetText;
              el.style.minHeight = "";
              activeTween = null;
              scheduleNext();
            },
          });
        };

        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => playScramble(phrases[0]));
        });

        el.addEventListener("click", () => {
          if (phrases.length > 1) {
            currentIndex = (currentIndex + 1) % phrases.length;
          }
          playScramble(phrases[currentIndex]);
        });
      });
    }

    /* ----------------------------------------------------------------------
       1. Sticky Header, Back-to-Top & Scrollspy
       ---------------------------------------------------------------------- */
    const header = document.getElementById("header");
    const backToTop = document.getElementById("back-to-top");
    const navLinks = Array.from(document.querySelectorAll(".desktop-nav .nav-link, .drawer-nav .drawer-link"));
    const sections = Array.from(document.querySelectorAll("main section[id]"));

    const handleScrollState = () => {
      const y = window.scrollY;
      if (header) {
        header.classList.toggle("is-scrolled", y > 40);
      }
      if (backToTop) {
        backToTop.classList.toggle("is-visible", y > 320);
      }
    };

    window.addEventListener("scroll", handleScrollState, { passive: true });
    handleScrollState();

    if (backToTop) {
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    if ("IntersectionObserver" in window && sections.length > 0) {
      const spyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle("active", link.getAttribute("href") === id);
            });
          });
        },
        { rootMargin: "-42% 0px -48% 0px", threshold: 0 }
      );

      sections.forEach((section) => spyObserver.observe(section));
    }

    /* ----------------------------------------------------------------------
       2. Mobile Navigation Drawer
       ---------------------------------------------------------------------- */
    const navToggle = document.getElementById("nav-toggle");
    const drawer = document.getElementById("mobile-drawer");
    const drawerBackdrop = document.getElementById("drawer-backdrop");
    const drawerClose = document.getElementById("drawer-close");

    const setDrawerOpen = (open) => {
      if (!drawer || !drawerBackdrop || !navToggle) return;
      drawer.classList.toggle("is-open", open);
      drawerBackdrop.classList.toggle("is-open", open);
      document.body.classList.toggle("drawer-open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      drawer.setAttribute("aria-hidden", String(!open));
      if (open && drawerClose) {
        drawerClose.focus();
      } else if (!open) {
        navToggle.focus();
      }
    };

    if (navToggle && drawer && drawerBackdrop) {
      navToggle.addEventListener("click", () => {
        const isOpen = drawer.classList.contains("is-open");
        setDrawerOpen(!isOpen);
      });
      if (drawerClose) {
        drawerClose.addEventListener("click", () => setDrawerOpen(false));
      }
      drawerBackdrop.addEventListener("click", () => setDrawerOpen(false));
      drawer.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => setDrawerOpen(false));
      });
    }

    /* ----------------------------------------------------------------------
       3. Live WIB Open/Closed Indicator (07:00 - 17:00 WIB)
       ---------------------------------------------------------------------- */
    const updateOpenStatus = () => {
      const statusPills = document.querySelectorAll(".js-open-status");
      if (statusPills.length === 0) return;

      let hour = 12;
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Jakarta",
          hour: "numeric",
          hour12: false,
        }).format(new Date());
        hour = parseInt(formatted, 10);
      } catch (_err) {
        hour = new Date().getHours();
      }

      const isOpen = hour >= 7 && hour < 17;
      statusPills.forEach((pill) => {
        pill.classList.toggle("is-closed", !isOpen);
        const textEl = pill.querySelector(".js-open-status-text");
        if (textEl) {
          textEl.textContent = isOpen
            ? "Buka Sekarang · 07:00–17:00 WIB"
            : "Tutup · Buka 07:00 WIB";
        }
      });
    };

    updateOpenStatus();

    /* ----------------------------------------------------------------------
       4. Menu Filter, Live Search & GSAP Card Slide-In Stagger
       ---------------------------------------------------------------------- */
    const menuGrid = document.getElementById("menu-grid");
    const filterButtons = Array.from(document.querySelectorAll(".filter-pill[data-filter]"));
    const menuCards = Array.from(document.querySelectorAll("#menu-grid .menu-card"));
    const searchInput = document.getElementById("menu-search");
    const searchClear = document.getElementById("menu-search-clear");
    const statusLine = document.getElementById("menu-status-line");
    const menuEmpty = document.getElementById("menu-empty");

    const staggerEnabled = !menuGrid || menuGrid.dataset.staggerEnabled !== "false";
    const staggerRespectReduced = Boolean(menuGrid && menuGrid.dataset.staggerRespectReducedMotion === "true");
    const parsedStaggerDuration = parseFloat(menuGrid ? menuGrid.dataset.staggerDuration || "" : "");
    const baseDuration = Number.isFinite(parsedStaggerDuration) && parsedStaggerDuration > 0 ? parsedStaggerDuration : 0.62;
    const parsedStaggerStep = parseFloat(menuGrid ? menuGrid.dataset.staggerStep || "" : "");
    const step = Number.isFinite(parsedStaggerStep) && parsedStaggerStep >= 0 ? parsedStaggerStep : 0.085;
    const parsedStaggerDist = parseFloat(menuGrid ? menuGrid.dataset.staggerDistance || "" : "");
    const baseDistance = Number.isFinite(parsedStaggerDist) && parsedStaggerDist >= 0 ? parsedStaggerDist : 44;
    const parsedStaggerY = parseFloat(menuGrid ? menuGrid.dataset.staggerY || "" : "");
    const baseY = Number.isFinite(parsedStaggerY) ? parsedStaggerY : 22;

    const staggerActive = Boolean(
      menuGrid && window.gsap && staggerEnabled && !(staggerRespectReduced && prefersReducedMotion)
    );

    const animateMenuCards = (
      cards,
      { stagger = step, duration = baseDuration, distance = baseDistance, y = baseY } = {}
    ) => {
      const targets = cards.filter((card) => !card.hidden);
      if (targets.length === 0 || !window.gsap) return;

      targets.forEach((card) => {
        card.classList.remove("is-slide-pending");
        card.classList.add("is-sliding");
      });

      window.gsap.fromTo(
        targets,
        {
          autoAlpha: 0,
          x: (i) => (window.innerWidth > 900 ? (i % 2 === 0 ? -distance : distance) : -Math.round(distance * 0.75)),
          y,
          scale: 0.96,
        },
        {
          autoAlpha: 1,
          x: 0,
          y: 0,
          scale: 1,
          duration,
          ease: "power3.out",
          stagger,
          overwrite: "auto",
          clearProps: "transform,opacity,visibility",
          onComplete: () => {
            targets.forEach((card) => card.classList.remove("is-sliding"));
          },
        }
      );
    };

    let menuCardObserver = null;

    if (staggerActive && menuCards.length > 0 && "IntersectionObserver" in window) {
      menuCards.forEach((card) => card.classList.add("is-slide-pending"));

      menuCardObserver = new IntersectionObserver(
        (entries, obs) => {
          const batch = [];
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            obs.unobserve(entry.target);
            if (!entry.target.hidden) {
              batch.push(entry.target);
            }
          });

          if (batch.length > 0) {
            batch.sort((a, b) => Number(a.dataset.cardIndex || 0) - Number(b.dataset.cardIndex || 0));
            animateMenuCards(batch);
          }
        },
        { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
      );

      menuCards.forEach((card) => menuCardObserver.observe(card));
    }

    let activeFilter = "all";

    const applyMenuFilter = ({ animate = true, fast = false } = {}) => {
      if (menuCards.length === 0) return;
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

      if (searchClear) {
        searchClear.hidden = query.length === 0;
      }

      let visibleCount = 0;
      const visibleCards = [];
      menuCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(/\s+/);
        const searchableText = [
          card.dataset.name || "",
          card.querySelector(".menu-card-title")?.textContent || "",
          card.querySelector(".menu-card-desc")?.textContent || "",
        ]
          .join(" ")
          .toLowerCase();

        const matchesCategory = activeFilter === "all" || categories.includes(activeFilter);
        const matchesSearch = query === "" || searchableText.includes(query);
        const show = matchesCategory && matchesSearch;

        card.hidden = !show;
        if (show) {
          visibleCount += 1;
          visibleCards.push(card);
        }
      });

      if (statusLine) {
        statusLine.textContent = `Menampilkan ${visibleCount} dari ${menuCards.length} menu`;
      }
      if (menuEmpty) {
        menuEmpty.hidden = visibleCount > 0;
      }

      if (staggerActive && animate && visibleCards.length > 0) {
        if (menuCardObserver) {
          visibleCards.forEach((card) => menuCardObserver.unobserve(card));
        }
        animateMenuCards(visibleCards, {
          stagger: fast ? 0.035 : 0.055,
          duration: fast ? 0.36 : 0.5,
          distance: fast ? Math.round(baseDistance * 0.55) : baseDistance,
          y: fast ? 14 : baseY,
        });
      } else if (!staggerActive) {
        visibleCards.forEach((card) => card.classList.remove("is-slide-pending"));
      }
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter || "all";
        filterButtons.forEach((b) => {
          const selected = b === btn;
          b.classList.toggle("is-active", selected);
          b.setAttribute("aria-pressed", String(selected));
        });
        applyMenuFilter({ animate: true, fast: false });
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", () => applyMenuFilter({ animate: true, fast: true }));
    }

    if (searchClear && searchInput) {
      searchClear.addEventListener("click", () => {
        searchInput.value = "";
        applyMenuFilter({ animate: true, fast: false });
        searchInput.focus();
      });
    }

    /* ----------------------------------------------------------------------
       5. Specials Accessible Tabs & GSAP 3D Card Flip
       ---------------------------------------------------------------------- */
    const specialTabs = Array.from(document.querySelectorAll(".specials-tab[role='tab']"));
    const specialPanels = Array.from(document.querySelectorAll(".specials-panel[role='tabpanel']"));
    const specialsPanelsBox = document.getElementById("specials-panels");
    const flipCards = Array.from(document.querySelectorAll(".specials-flip-card"));

    const flipEnabled = !specialsPanelsBox || specialsPanelsBox.dataset.flipEnabled !== "false";
    const flipRespectReduced = Boolean(specialsPanelsBox && specialsPanelsBox.dataset.flipRespectReducedMotion === "true");
    const parsedTabFlip = parseFloat(specialsPanelsBox ? specialsPanelsBox.dataset.flipTabDuration || "" : "");
    const tabFlipDuration = Number.isFinite(parsedTabFlip) && parsedTabFlip > 0 ? parsedTabFlip : 0.56;
    const parsedCardFlip = parseFloat(specialsPanelsBox ? specialsPanelsBox.dataset.flipCardDuration || "" : "");
    const cardFlipDuration = Number.isFinite(parsedCardFlip) && parsedCardFlip > 0 ? parsedCardFlip : 0.72;
    const flipOnHover = !specialsPanelsBox || specialsPanelsBox.dataset.flipOnHover !== "false";

    const flipActive = Boolean(
      specialsPanelsBox && window.gsap && flipEnabled && !(flipRespectReduced && prefersReducedMotion)
    );

    const setCardFlipped = (card, flipped, { immediate = false } = {}) => {
      if (!card) return;
      const inner = card.querySelector(".specials-flip-inner");
      const panel = card.closest(".specials-panel");
      const btn = panel ? panel.querySelector(".specials-flip-btn") : null;

      card.classList.toggle("is-flipped", flipped);
      card.setAttribute("aria-pressed", String(flipped));
      if (btn) {
        btn.setAttribute("aria-pressed", String(flipped));
      }

      if (!inner) return;
      const targetRot = flipped ? 180 : 0;

      if (window.gsap) {
        if (immediate || !flipActive) {
          window.gsap.set(inner, { rotationY: targetRot, force3D: true });
        } else {
          window.gsap.to(inner, {
            rotationY: targetRot,
            duration: cardFlipDuration,
            ease: "power3.inOut",
            overwrite: "auto",
            force3D: true,
          });
        }
      } else {
        inner.style.transform = `rotateY(${targetRot}deg)`;
      }
    };

    const resetAllFlipCards = () => {
      flipCards.forEach((card) => {
        card.dataset.flipLocked = "false";
        setCardFlipped(card, false, { immediate: true });
      });
    };

    flipCards.forEach((card) => {
      card.dataset.flipLocked = "false";
      const panel = card.closest(".specials-panel");
      const flipBtn = panel ? panel.querySelector(".specials-flip-btn") : null;

      const toggleCardFlip = () => {
        const nextFlipped = !card.classList.contains("is-flipped");
        card.dataset.flipLocked = String(nextFlipped);
        setCardFlipped(card, nextFlipped);
      };

      card.addEventListener("click", (event) => {
        if (event.target.closest("a")) return;
        toggleCardFlip();
      });

      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          toggleCardFlip();
        }
      });

      if (flipBtn) {
        flipBtn.addEventListener("click", toggleCardFlip);
      }

      if (flipActive && flipOnHover) {
        card.addEventListener("pointerenter", (event) => {
          if (event.pointerType === "mouse") {
            setCardFlipped(card, true);
          }
        });
        card.addEventListener("pointerleave", (event) => {
          if (event.pointerType === "mouse" && card.dataset.flipLocked !== "true") {
            setCardFlipped(card, false);
          }
        });
      }
    });

    let currentSpecialIndex = 0;
    let panelFlipTl = null;

    const activateSpecialTab = (tab) => {
      const targetId = tab.getAttribute("aria-controls");
      const nextIndex = specialTabs.indexOf(tab);

      specialTabs.forEach((t) => {
        const isTarget = t === tab;
        t.classList.toggle("is-active", isTarget);
        t.setAttribute("aria-selected", String(isTarget));
        t.setAttribute("tabindex", isTarget ? "0" : "-1");
      });

      if (nextIndex === -1 || nextIndex === currentSpecialIndex) {
        specialPanels.forEach((panel) => {
          panel.hidden = panel.id !== targetId;
        });
        return;
      }

      const dir = nextIndex > currentSpecialIndex ? 1 : -1;
      currentSpecialIndex = nextIndex;

      if (flipActive) {
        if (panelFlipTl) {
          panelFlipTl.kill();
        }
        panelFlipTl = window.gsap.timeline();
        panelFlipTl
          .to(specialsPanelsBox, {
            rotationY: dir * 90,
            scale: 0.96,
            opacity: 0.45,
            duration: tabFlipDuration * 0.46,
            ease: "power2.in",
            transformPerspective: 1400,
            force3D: true,
          })
          .add(() => {
            resetAllFlipCards();
            specialPanels.forEach((panel) => {
              panel.hidden = panel.id !== targetId;
            });
            window.gsap.set(specialsPanelsBox, { rotationY: -dir * 90 });
          })
          .to(specialsPanelsBox, {
            rotationY: 0,
            scale: 1,
            opacity: 1,
            duration: tabFlipDuration * 0.54,
            ease: "power3.out",
            transformPerspective: 1400,
            force3D: true,
            clearProps: "transform,opacity",
          });
      } else {
        resetAllFlipCards();
        specialPanels.forEach((panel) => {
          panel.hidden = panel.id !== targetId;
        });
      }
    };

    specialTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateSpecialTab(tab));

      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          nextIndex = (index + 1) % specialTabs.length;
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          nextIndex = (index - 1 + specialTabs.length) % specialTabs.length;
        } else if (event.key === "Home") {
          nextIndex = 0;
        } else if (event.key === "End") {
          nextIndex = specialTabs.length - 1;
        }

        if (nextIndex !== null) {
          event.preventDefault();
          const targetTab = specialTabs[nextIndex];
          activateSpecialTab(targetTab);
          targetTab.focus();
        }
      });
    });

    /* ----------------------------------------------------------------------
       5B. Takeaway GSAP Gravity Card Drop
       ---------------------------------------------------------------------- */
    const deliveryGrid = document.getElementById("delivery-grid");
    const gravityCards = Array.from(document.querySelectorAll("#delivery-grid .js-gravity-card"));

    if (deliveryGrid && gravityCards.length > 0 && window.gsap) {
      const dropEnabled = deliveryGrid.dataset.dropEnabled !== "false";
      const dropRespectReduced = deliveryGrid.dataset.dropRespectReducedMotion === "true";
      const parsedHeight = parseFloat(deliveryGrid.dataset.dropHeight || "");
      const dropHeight = Number.isFinite(parsedHeight) && parsedHeight > 0 ? parsedHeight : 190;
      const parsedDuration = parseFloat(deliveryGrid.dataset.dropDuration || "");
      const dropDuration = Number.isFinite(parsedDuration) && parsedDuration > 0 ? parsedDuration : 1.05;
      const parsedStagger = parseFloat(deliveryGrid.dataset.dropStagger || "");
      const dropStagger = Number.isFinite(parsedStagger) && parsedStagger >= 0 ? parsedStagger : 0.14;
      const parsedTilt = parseFloat(deliveryGrid.dataset.dropMaxTilt || "");
      const maxTilt = Number.isFinite(parsedTilt) && parsedTilt >= 0 ? parsedTilt : 7;

      const gravityActive = Boolean(dropEnabled && !(dropRespectReduced && prefersReducedMotion));

      if (gravityActive) {
        const tilts = [-maxTilt, maxTilt * 0.8, -maxTilt * 0.7, maxTilt * 0.9];

        const runGravityDrop = () => {
          gravityCards.forEach((c) => {
            c.classList.remove("is-drop-pending");
            c.classList.add("is-dropping");
          });
          window.gsap.killTweensOf(gravityCards);

          window.gsap.set(gravityCards, {
            autoAlpha: 0,
            y: (i) => -(dropHeight + (i % 2) * 35),
            rotation: (i) => tilts[i % tilts.length],
            scale: 0.92,
            transformOrigin: "50% 80%",
            force3D: true,
          });

          const dropTl = window.gsap.timeline({
            onComplete: () => {
              gravityCards.forEach((c) => c.classList.remove("is-dropping"));
              window.gsap.set(gravityCards, { clearProps: "transform,opacity,visibility,transformOrigin" });
            },
          });

          dropTl
            .to(gravityCards, { autoAlpha: 1, duration: 0.22, stagger: dropStagger, ease: "power1.out" }, 0)
            .to(gravityCards, { y: 0, duration: dropDuration, stagger: dropStagger, ease: "bounce.out" }, 0)
            .to(
              gravityCards,
              {
                rotation: 0,
                scale: 1,
                duration: dropDuration * 0.92,
                stagger: dropStagger,
                ease: "elastic.out(1, 0.55)",
              },
              0.12
            );
        };

        if ("IntersectionObserver" in window) {
          gravityCards.forEach((c) => c.classList.add("is-drop-pending"));

          const dropObserver = new IntersectionObserver(
            (entries, obs) => {
              entries.forEach((entry) => {
                if (entry.isIntersecting) {
                  obs.unobserve(deliveryGrid);
                  runGravityDrop();
                }
              });
            },
            { threshold: 0.15 }
          );
          dropObserver.observe(deliveryGrid);
        } else {
          runGravityDrop();
        }

        gravityCards.forEach((card, idx) => {
          card.addEventListener("click", (event) => {
            if (event.target.closest("a")) return;
            card.classList.add("is-dropping");
            window.gsap.killTweensOf(card);

            const hopTl = window.gsap.timeline({
              onComplete: () => {
                card.classList.remove("is-dropping");
                window.gsap.set(card, { clearProps: "transform,transformOrigin" });
              },
            });

            hopTl
              .to(card, {
                y: -34,
                rotation: idx % 2 === 0 ? -3.5 : 3.5,
                scale: 1.02,
                duration: 0.16,
                ease: "power2.out",
                force3D: true,
              })
              .to(card, { y: 0, duration: 0.68, ease: "bounce.out", force3D: true })
              .to(card, { rotation: 0, scale: 1, duration: 0.55, ease: "elastic.out(1, 0.5)", force3D: true }, 0.18);
          });
        });
      }
    }

    /* ----------------------------------------------------------------------
       6. GSAP 3D Coverflow Gallery Carousel & Lightbox Modal
       ---------------------------------------------------------------------- */
    const coverflowEl = document.getElementById("coverflow-gallery");
    const coverflowPrev = document.getElementById("coverflow-prev");
    const coverflowNext = document.getElementById("coverflow-next");
    const coverflowCounter = document.getElementById("coverflow-counter");
    const coverflowCaption = document.getElementById("coverflow-caption");
    const coverflowZoom = document.getElementById("coverflow-zoom");
    const coverflowDots = Array.from(document.querySelectorAll(".coverflow-dot[data-index]"));
    const galleryItems = Array.from(document.querySelectorAll(".gallery-item[data-full]"));

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxCounter = document.getElementById("lightbox-counter");
    const lightboxClose = document.getElementById("lightbox-close");
    const lightboxPrev = document.getElementById("lightbox-prev");
    const lightboxNext = document.getElementById("lightbox-next");

    let activeIndex = 0;
    let goToCoverflow = null;
    let currentGalleryIndex = 0;
    let lastTrigger = null;

    const renderLightboxItem = (index) => {
      if (galleryItems.length === 0 || !lightboxImg) return;
      currentGalleryIndex = (index + galleryItems.length) % galleryItems.length;
      const item = galleryItems[currentGalleryIndex];
      const fullSrc = item.dataset.full || "";
      const caption = item.dataset.caption || "";

      lightboxImg.src = fullSrc;
      lightboxImg.alt = caption;
      if (lightboxCaption) lightboxCaption.textContent = caption;
      if (lightboxCounter) lightboxCounter.textContent = `${currentGalleryIndex + 1} / ${galleryItems.length}`;
      if (typeof goToCoverflow === "function") {
        goToCoverflow(currentGalleryIndex);
      }
    };

    const openLightbox = (index, trigger) => {
      if (!lightbox) return;
      lastTrigger = trigger || null;
      renderLightboxItem(index);
      lightbox.hidden = false;
      document.body.classList.add("lightbox-open");
      if (lightboxClose) lightboxClose.focus();
    };

    const closeLightbox = () => {
      if (!lightbox || lightbox.hidden) return;
      lightbox.hidden = true;
      document.body.classList.remove("lightbox-open");
      if (lightboxImg) lightboxImg.src = "";
      if (lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    };

    if (coverflowEl && galleryItems.length > 0) {
      const total = galleryItems.length;
      const parsedDuration = parseFloat(coverflowEl.dataset.coverflowDuration || "");
      const duration = Number.isFinite(parsedDuration) && parsedDuration > 0 ? parsedDuration : 0.72;
      const autoplayEnabled = coverflowEl.dataset.coverflowAutoplay !== "false";
      const parsedAutoplayDelay = parseFloat(coverflowEl.dataset.coverflowAutoplayDelay || "");
      const autoplayDelay = Number.isFinite(parsedAutoplayDelay) && parsedAutoplayDelay > 0 ? parsedAutoplayDelay : 4.5;
      const parsedSides = parseInt(coverflowEl.dataset.coverflowVisibleSides || "", 10);
      const visibleSides = Number.isFinite(parsedSides) && parsedSides > 0 ? parsedSides : 3;
      const respectReducedMotion = coverflowEl.dataset.coverflowRespectReducedMotion === "true";

      const prevOffsets = new Array(total).fill(null);
      let isHovered = false;
      let isInView = true;
      let isDragging = false;
      let justDragged = false;
      let autoplayTimer = null;

      const getSpacing = () => {
        const cardWidth = galleryItems[0].offsetWidth || 360;
        const factor = window.innerWidth <= 600 ? 0.5 : 0.58;
        return Math.max(115, Math.round(cardWidth * factor));
      };

      const layoutCoverflow = ({ immediate = false } = {}) => {
        const spacing = getSpacing();
        const useMotion = Boolean(window.gsap) && !(respectReducedMotion && prefersReducedMotion) && !immediate;
        const half = total / 2;

        galleryItems.forEach((card, idx) => {
          let offset = (idx - activeIndex + total) % total;
          if (offset > half) offset -= total;

          const abs = Math.abs(offset);
          const sign = offset < 0 ? -1 : 1;

          let props;
          if (abs === 0) {
            props = { x: 0, z: 0, rotationY: 0, scale: 1, opacity: 1, zIndex: 30 };
          } else if (abs <= visibleSides) {
            props = {
              x: sign * spacing * (0.86 + (abs - 1) * 0.62),
              z: -130 * abs,
              rotationY: -sign * Math.min(52, 26 + abs * 10),
              scale: Math.max(0.56, 1 - abs * 0.14),
              opacity: Math.max(0.18, 1 - abs * 0.26),
              zIndex: 30 - abs * 5,
            };
          } else {
            props = {
              x: sign * spacing * (0.86 + visibleSides * 0.62),
              z: -130 * (visibleSides + 1),
              rotationY: -sign * 56,
              scale: 0.48,
              opacity: 0,
              zIndex: 1,
            };
          }

          const isActive = abs === 0;
          card.classList.toggle("is-active", isActive);
          card.setAttribute("aria-current", isActive ? "true" : "false");
          card.style.pointerEvents = abs <= visibleSides ? "auto" : "none";

          const prevOffset = prevOffsets[idx];
          const wrapped = prevOffset !== null && Math.abs(offset - prevOffset) > visibleSides + 1;

          if (window.gsap) {
            const targetProps = {
              xPercent: -50,
              yPercent: -50,
              transformPerspective: 1200,
              force3D: true,
              ...props,
            };
            if (!useMotion || wrapped) {
              window.gsap.set(card, targetProps);
            } else {
              window.gsap.to(card, {
                ...targetProps,
                duration,
                ease: "power3.out",
                overwrite: "auto",
              });
            }
          } else {
            card.style.transform = `translate3d(-50%, -50%, 0) translate3d(${props.x}px, 0, ${props.z}px) rotateY(${props.rotationY}deg) scale(${props.scale})`;
            card.style.opacity = String(props.opacity);
            card.style.zIndex = String(props.zIndex);
          }

          prevOffsets[idx] = offset;
        });

        const activeCard = galleryItems[activeIndex];
        if (coverflowCounter) {
          coverflowCounter.textContent = `${activeIndex + 1} / ${total}`;
        }
        if (coverflowCaption && activeCard) {
          coverflowCaption.textContent = activeCard.dataset.caption || "";
        }
        coverflowDots.forEach((dot, idx) => {
          const isDotActive = idx === activeIndex;
          dot.classList.toggle("is-active", isDotActive);
          dot.setAttribute("aria-selected", String(isDotActive));
        });
      };

      const stopAutoplay = () => {
        if (autoplayTimer) {
          clearInterval(autoplayTimer);
          autoplayTimer = null;
        }
      };

      const startAutoplay = () => {
        stopAutoplay();
        if (!autoplayEnabled || autoplayDelay <= 0 || total <= 1) return;
        autoplayTimer = setInterval(() => {
          if (isHovered || isDragging || !isInView || document.hidden || (lightbox && !lightbox.hidden)) {
            return;
          }
          activeIndex = (activeIndex + 1) % total;
          layoutCoverflow();
        }, autoplayDelay * 1000);
      };

      goToCoverflow = (nextIndex, opts = {}) => {
        const normalized = ((nextIndex % total) + total) % total;
        activeIndex = normalized;
        layoutCoverflow(opts);
        startAutoplay();
      };

      const stepCoverflow = (delta) => {
        goToCoverflow(activeIndex + delta);
      };

      // Initial layout & start autoplay
      layoutCoverflow({ immediate: true });
      startAutoplay();

      // Hover/focus pause
      const galleryWrap = coverflowEl.closest(".coverflow-gallery-wrap") || coverflowEl;
      galleryWrap.addEventListener("pointerenter", () => {
        isHovered = true;
      });
      galleryWrap.addEventListener("pointerleave", () => {
        isHovered = false;
      });
      galleryWrap.addEventListener("focusin", () => {
        isHovered = true;
      });
      galleryWrap.addEventListener("focusout", (event) => {
        if (!galleryWrap.contains(event.relatedTarget)) {
          isHovered = false;
        }
      });

      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) startAutoplay();
      });

      // Pause autoplay when gallery section is off-screen
      const gallerySection = document.getElementById("gallery");
      if ("IntersectionObserver" in window && gallerySection) {
        const galleryObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              isInView = entry.isIntersecting;
            });
          },
          { threshold: 0.15 }
        );
        galleryObserver.observe(gallerySection);
      }

      // Pointer drag / swipe support
      let pointerDown = false;
      let startX = 0;
      let startY = 0;
      let deltaX = 0;

      coverflowEl.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 && event.pointerType === "mouse") return;
        pointerDown = true;
        isDragging = false;
        startX = event.clientX;
        startY = event.clientY;
        deltaX = 0;
      });

      window.addEventListener("pointermove", (event) => {
        if (!pointerDown) return;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        if (!isDragging && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          isDragging = true;
          coverflowEl.classList.add("is-dragging");
        }
        if (isDragging) {
          deltaX = dx;
        }
      });

      const finishPointerDrag = () => {
        if (!pointerDown) return;
        pointerDown = false;
        if (isDragging) {
          coverflowEl.classList.remove("is-dragging");
          if (Math.abs(deltaX) > 42) {
            stepCoverflow(deltaX < 0 ? 1 : -1);
          }
          justDragged = true;
          setTimeout(() => {
            justDragged = false;
          }, 80);
        }
        isDragging = false;
        deltaX = 0;
      };

      window.addEventListener("pointerup", finishPointerDrag);
      window.addEventListener("pointercancel", finishPointerDrag);

      // Card clicks: center opens Lightbox, side brings to center
      galleryItems.forEach((card, idx) => {
        card.addEventListener("click", () => {
          if (justDragged) return;
          if (idx === activeIndex) {
            openLightbox(idx, card);
          } else {
            goToCoverflow(idx);
          }
        });
      });

      if (coverflowPrev) {
        coverflowPrev.addEventListener("click", () => stepCoverflow(-1));
      }
      if (coverflowNext) {
        coverflowNext.addEventListener("click", () => stepCoverflow(1));
      }
      if (coverflowZoom) {
        coverflowZoom.addEventListener("click", () => openLightbox(activeIndex, coverflowZoom));
      }
      coverflowDots.forEach((dot, idx) => {
        dot.addEventListener("click", () => goToCoverflow(idx));
      });

      coverflowEl.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          stepCoverflow(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          stepCoverflow(1);
        }
      });

      if ("ResizeObserver" in window) {
        const coverflowResizeObserver = new ResizeObserver(() => layoutCoverflow({ immediate: true }));
        coverflowResizeObserver.observe(coverflowEl);
      } else {
        window.addEventListener("resize", () => layoutCoverflow({ immediate: true }), { passive: true });
      }
    } else {
      galleryItems.forEach((item, index) => {
        item.addEventListener("click", () => openLightbox(index, item));
      });
    }

    if (lightboxClose) {
      lightboxClose.addEventListener("click", closeLightbox);
    }
    if (lightboxPrev) {
      lightboxPrev.addEventListener("click", () => renderLightboxItem(currentGalleryIndex - 1));
    }
    if (lightboxNext) {
      lightboxNext.addEventListener("click", () => renderLightboxItem(currentGalleryIndex + 1));
    }
    if (lightbox) {
      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) {
          closeLightbox();
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      if (lightbox && !lightbox.hidden) {
        if (event.key === "Escape") {
          closeLightbox();
        } else if (event.key === "ArrowLeft") {
          renderLightboxItem(currentGalleryIndex - 1);
        } else if (event.key === "ArrowRight") {
          renderLightboxItem(currentGalleryIndex + 1);
        }
        return;
      }

      if (drawer && drawer.classList.contains("is-open") && event.key === "Escape") {
        setDrawerOpen(false);
      }
    });

    /* ----------------------------------------------------------------------
       7. Lazy-Load Google Map & Scroll Reveal
       ---------------------------------------------------------------------- */
    const lazyMap = document.querySelector(".js-lazy-map");
    if (lazyMap) {
      const injectMap = () => {
        if (lazyMap.querySelector("iframe")) return;
        const iframe = document.createElement("iframe");
        iframe.src = lazyMap.dataset.src || "";
        iframe.title = lazyMap.dataset.title || "Peta Lokasi Warung Dapur21";
        iframe.loading = "lazy";
        iframe.referrerPolicy = "no-referrer-when-downgrade";
        iframe.allowFullscreen = true;
        lazyMap.innerHTML = "";
        lazyMap.appendChild(iframe);
      };

      if ("IntersectionObserver" in window) {
        const mapObserver = new IntersectionObserver(
          (entries, obs) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                injectMap();
                obs.unobserve(entry.target);
              }
            });
          },
          { rootMargin: "200px" }
        );
        mapObserver.observe(lazyMap);
      } else {
        injectMap();
      }
    }

    const revealItems = Array.from(document.querySelectorAll(".reveal"));

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealItems.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revealObserver = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );
      revealItems.forEach((el) => revealObserver.observe(el));
    }
  });
})();
