/* Warung Dapur21 — Redesign "Sambal Editorial" GSAP layer.
   Desktop gets the full show; mobile stays light (marquee + gentle
   reveals only) so scrolling never lags. Reduced motion: static. */
(function () {
  "use strict";
  /* Particle field removed in redesign (invisible on cream, desktop too) */
  var pf = document.getElementById("particle-float-field");
  if (pf) pf.remove();
  /* ScrambleText leaves hero subtitle invisible on cream — disable it */
  document.querySelectorAll(".hero-subtitle.js-scramble-text").forEach(function (el) {
    el.classList.remove("js-scramble-text");
  });
  /* Gravity Card Drop removed in redesign — fade-in instead (below) */
  var dg = document.getElementById("delivery-grid");
  if (dg) {
    dg.dataset.dropEnabled = "false";
    dg.querySelectorAll(".js-gravity-card").forEach(function (c) {
      c.classList.remove("js-gravity-card", "is-drop-pending");
    });
  }
  if (!window.gsap) return;
  var gsap = window.gsap;
  if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

  /* --- Marquee strip after hero --- */
  var hero = document.querySelector(".hero");
  if (hero) {
    var words = ["Ayam Geprek", "Sambal Dadakan", "Nasi Hangat", "Harga Warung", "Rasa Rumahan", "Dapur21"];
    var track = document.createElement("div");
    track.className = "rd-marquee-track";
    var chunk = words.map(function (w) { return "<span>" + w + "</span>"; }).join("");
    track.innerHTML = chunk + chunk + chunk + chunk;
    var marquee = document.createElement("div");
    marquee.className = "rd-marquee";
    marquee.setAttribute("aria-hidden", "true");
    marquee.appendChild(track);
    hero.after(marquee);
  }

  /* --- Giant outline word in footer --- */
  var footer = document.querySelector(".site-footer .container") || document.querySelector(".site-footer");
  if (footer) {
    var big = document.createElement("div");
    big.className = "rd-footer-big";
    big.setAttribute("aria-hidden", "true");
    big.textContent = "Dapur21 — Dapur21 — Dapur21";
    footer.appendChild(big);
  }

  var mm = gsap.matchMedia();

  mm.add("(prefers-reduced-motion: no-preference)", function () {
    /* Marquee: cheap transform loop, runs everywhere */
    if (track) {
      gsap.to(track, { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
    }

    /* Hero entrance timeline */
    var tl = gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".hero-badge-row > *", { y: 24, opacity: 0, duration: 0.7, stagger: 0.12 })
      .from(".hero-title-primary", { yPercent: 60, rotate: 2, opacity: 0, duration: 1 }, "-=0.35")
      .from(".hero-title-accent", { yPercent: 60, rotate: -3, opacity: 0, duration: 1 }, "-=0.75")
      .from(".hero-subtitle", { y: 26, opacity: 0, duration: 0.8 }, "-=0.55")
      .from(".hero-actions .btn", { y: 22, opacity: 0, scale: 0.94, duration: 0.6, stagger: 0.12, ease: "back.out(1.8)" }, "-=0.45");
  });

  mm.add("(min-width: 769px) and (prefers-reduced-motion: no-preference)", function () {
    if (!window.ScrollTrigger) return;

    /* Eyebrows slide in with a sticker pop */
    gsap.utils.toArray(".section-eyebrow").forEach(function (el) {
      gsap.from(el, {
        x: -40, opacity: 0, rotate: -4, duration: 0.8, ease: "back.out(2)",
        scrollTrigger: { trigger: el, start: "top 88%" }
      });
    });

    /* Menu thumbnails: gentle scale settle */
    gsap.utils.toArray(".menu-thumb-wrap img").forEach(function (img) {
      gsap.fromTo(img, { scale: 1.18 }, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: img, start: "top bottom", end: "top 45%", scrub: 0.4 }
      });
    });

    /* Specials photo parallax inside its frame */
    var specialsImg = document.querySelector(".specials-img-frame img");
    if (specialsImg) {
      gsap.fromTo(specialsImg, { yPercent: -6, scale: 1.12 }, {
        yPercent: 6, scale: 1.12, ease: "none",
        scrollTrigger: { trigger: ".specials-img-frame", start: "top bottom", end: "bottom top", scrub: 0.4 }
      });
    }

    /* Gallery cards tilt in */
    gsap.utils.toArray(".coverflow-card").forEach(function (card, i) {
      gsap.from(card, {
        y: 60, opacity: 0, rotate: i % 2 ? 3 : -3, duration: 0.9, ease: "power3.out",
        scrollTrigger: { trigger: card, start: "top 92%" }
      });
    });

    /* Footer giant word drifts with scroll */
    gsap.fromTo(".rd-footer-big", { x: 40 }, {
      x: -160, ease: "none",
      scrollTrigger: { trigger: ".site-footer", start: "top bottom", end: "bottom bottom", scrub: 0.5 }
    });

    /* Pesan Antar: fade-in (replaces Gravity Card Drop) */
    gsap.from(".delivery-card", {
      y: 28, opacity: 0, duration: 0.9, stagger: 0.14, ease: "power2.out",
      scrollTrigger: { trigger: "#delivery-grid", start: "top 85%" }
    });

    /* Magnetic primary buttons */
    document.querySelectorAll(".hero-actions .btn").forEach(function (btn) {
      var xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3" });
      var yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3" });
      btn.addEventListener("mousemove", function (e) {
        var r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.25);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      btn.addEventListener("mouseleave", function () { xTo(0); yTo(0); });
    });
  });

  mm.add("(max-width: 768px) and (prefers-reduced-motion: no-preference)", function () {
    if (!window.ScrollTrigger) return;
    /* Mobile: one light batch reveal, transform/opacity only */
    window.ScrollTrigger.batch(".menu-card, .delivery-card, .contact-card", {
      start: "top 94%",
      once: true,
      onEnter: function (els) {
        gsap.from(els, { y: 28, opacity: 0, duration: 0.7, stagger: 0.08, ease: "power2.out", overwrite: "auto" });
      }
    });
  });
})();
