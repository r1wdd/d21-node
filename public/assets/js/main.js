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
       4. Menu Filter & Live Search
       ---------------------------------------------------------------------- */
    const filterButtons = Array.from(document.querySelectorAll(".filter-pill[data-filter]"));
    const menuCards = Array.from(document.querySelectorAll("#menu-grid .menu-card"));
    const searchInput = document.getElementById("menu-search");
    const searchClear = document.getElementById("menu-search-clear");
    const statusLine = document.getElementById("menu-status-line");
    const menuEmpty = document.getElementById("menu-empty");

    let activeFilter = "all";

    const applyMenuFilter = () => {
      if (menuCards.length === 0) return;
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

      if (searchClear) {
        searchClear.hidden = query.length === 0;
      }

      let visibleCount = 0;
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
        if (show) visibleCount += 1;
      });

      if (statusLine) {
        statusLine.textContent = `Menampilkan ${visibleCount} dari ${menuCards.length} menu`;
      }
      if (menuEmpty) {
        menuEmpty.hidden = visibleCount > 0;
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
        applyMenuFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyMenuFilter);
    }

    if (searchClear && searchInput) {
      searchClear.addEventListener("click", () => {
        searchInput.value = "";
        applyMenuFilter();
        searchInput.focus();
      });
    }

    /* ----------------------------------------------------------------------
       5. Specials Accessible Tabs
       ---------------------------------------------------------------------- */
    const specialTabs = Array.from(document.querySelectorAll(".specials-tab[role='tab']"));
    const specialPanels = Array.from(document.querySelectorAll(".specials-panel[role='tabpanel']"));

    const activateSpecialTab = (tab) => {
      const targetId = tab.getAttribute("aria-controls");
      specialTabs.forEach((t) => {
        const isTarget = t === tab;
        t.classList.toggle("is-active", isTarget);
        t.setAttribute("aria-selected", String(isTarget));
        t.setAttribute("tabindex", isTarget ? "0" : "-1");
      });
      specialPanels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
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
       6. 3D Wave Transition Gallery & Lightbox Modal
       ---------------------------------------------------------------------- */
    const waveGallery = document.getElementById("wave-gallery");
    const waveHelp = document.getElementById("wave-gallery-help");
    const waveZoomBtn = document.getElementById("wave-gallery-zoom");
    const galleryItems = Array.from(document.querySelectorAll(".gallery-item[data-full]"));
    const backInners = waveGallery
      ? Array.from(waveGallery.querySelectorAll(".wave-tile-back-inner"))
      : [];

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const lightboxCounter = document.getElementById("lightbox-counter");
    const lightboxClose = document.getElementById("lightbox-close");
    const lightboxPrev = document.getElementById("lightbox-prev");
    const lightboxNext = document.getElementById("lightbox-next");

    const DEFAULT_HELP_TEXT = "Pilih salah satu foto untuk melihat tampilan penuh";
    let waveState = "front"; // "front" | "to-back" | "back" | "to-front"
    let activeWaveIndex = 0;
    let waveTimers = [];

    const clearWaveTimers = () => {
      waveTimers.forEach((timerId) => clearTimeout(timerId));
      waveTimers = [];
    };

    const syncWaveMetrics = () => {
      if (!waveGallery) return;
      waveGallery.style.setProperty("--board-w", `${waveGallery.clientWidth}px`);
      waveGallery.style.setProperty("--board-h", `${waveGallery.clientHeight}px`);
      galleryItems.forEach((tile) => {
        tile.style.setProperty("--tile-x", `${tile.offsetLeft}px`);
        tile.style.setProperty("--tile-y", `${tile.offsetTop}px`);
      });
    };

    if (waveGallery) {
      syncWaveMetrics();
      if ("ResizeObserver" in window) {
        const waveResizeObserver = new ResizeObserver(() => syncWaveMetrics());
        waveResizeObserver.observe(waveGallery);
      } else {
        window.addEventListener("resize", syncWaveMetrics, { passive: true });
      }
    }

    const setWaveHelpExpanded = (caption) => {
      if (!waveHelp) return;
      waveHelp.textContent = "";
      waveHelp.classList.add("is-expanded");

      const titleEl = document.createElement("strong");
      titleEl.textContent = caption;

      const hintEl = document.createElement("span");
      hintEl.className = "wave-help-hint";
      hintEl.textContent = " — Klik ubin mana saja untuk kembali";

      waveHelp.appendChild(titleEl);
      waveHelp.appendChild(hintEl);
    };

    const setWaveHelpIdle = () => {
      if (!waveHelp) return;
      waveHelp.classList.remove("is-expanded");
      waveHelp.textContent = DEFAULT_HELP_TEXT;
    };

    const triggerWaveExpand = (index) => {
      if (waveState !== "front" || !galleryItems[index]) return;
      waveState = "to-back";
      activeWaveIndex = index;
      clearWaveTimers();
      syncWaveMetrics();

      const originTile = galleryItems[index];
      const originRow = parseInt(originTile.dataset.row || "1", 10);
      const originCol = parseInt(originTile.dataset.col || "1", 10);
      const fullSrc = originTile.dataset.full || "";
      const caption = originTile.dataset.caption || "";
      const thumbImg = originTile.querySelector("img");
      const thumbSrc = (thumbImg && (thumbImg.currentSrc || thumbImg.getAttribute("src"))) || fullSrc;

      const bgLayers =
        fullSrc && thumbSrc && fullSrc !== thumbSrc
          ? `url("${fullSrc}"), url("${thumbSrc}")`
          : `url("${fullSrc || thumbSrc}")`;

      backInners.forEach((inner) => {
        inner.style.backgroundImage = bgLayers;
      });

      setWaveHelpExpanded(caption);
      if (waveZoomBtn) waveZoomBtn.hidden = false;

      const staggerMs = prefersReducedMotion ? 0 : 115;
      const flipMs = prefersReducedMotion ? 0 : 360;
      let maxDistance = 0;

      galleryItems.forEach((tile) => {
        const r = parseInt(tile.dataset.row || "1", 10);
        const c = parseInt(tile.dataset.col || "1", 10);
        const distance = Math.abs(r - originRow) + Math.abs(c - originCol);
        if (distance > maxDistance) maxDistance = distance;

        if (distance === 0 || staggerMs === 0) {
          tile.classList.remove("show-front");
        } else {
          const timerId = setTimeout(() => {
            tile.classList.remove("show-front");
          }, distance * staggerMs);
          waveTimers.push(timerId);
        }
      });

      const doneId = setTimeout(() => {
        waveState = "back";
      }, maxDistance * staggerMs + flipMs);
      waveTimers.push(doneId);
    };

    const triggerWaveReset = () => {
      if (waveState !== "back") return;
      waveState = "to-front";
      clearWaveTimers();

      setWaveHelpIdle();
      if (waveZoomBtn) waveZoomBtn.hidden = true;

      const stepMs = prefersReducedMotion ? 0 : 28;
      const flipMs = prefersReducedMotion ? 0 : 360;

      galleryItems.forEach((tile, idx) => {
        if (stepMs === 0 || idx === 0) {
          tile.classList.add("show-front");
        } else {
          const timerId = setTimeout(() => {
            tile.classList.add("show-front");
          }, idx * stepMs);
          waveTimers.push(timerId);
        }
      });

      const doneId = setTimeout(() => {
        waveState = "front";
      }, Math.max(0, galleryItems.length - 1) * stepMs + flipMs);
      waveTimers.push(doneId);
    };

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

    galleryItems.forEach((item, index) => {
      // Warm up high-res image on hover/focus so wave flip renders crisply
      const preloadFull = () => {
        if (item.dataset.preloaded || !item.dataset.full) return;
        item.dataset.preloaded = "1";
        const preloader = new Image();
        preloader.src = item.dataset.full;
      };
      item.addEventListener("pointerenter", preloadFull, { passive: true });
      item.addEventListener("focus", preloadFull);

      item.addEventListener("click", () => {
        if (!waveGallery) {
          openLightbox(index, item);
          return;
        }
        if (waveState === "front") {
          triggerWaveExpand(index);
        } else if (waveState === "back") {
          triggerWaveReset();
        }
      });
    });

    if (waveZoomBtn) {
      waveZoomBtn.addEventListener("click", () => {
        openLightbox(activeWaveIndex, waveZoomBtn);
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

      if (waveState === "back" && event.key === "Escape") {
        triggerWaveReset();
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
