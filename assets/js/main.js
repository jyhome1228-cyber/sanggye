(() => {
  "use strict";

  const menuButton = document.querySelector(".menu-toggle");
  const primaryNav = document.querySelector("#primary-nav");

  if (menuButton && primaryNav) {
    const header = menuButton.closest(".site-header");
    const desktop = matchMedia("(min-width: 761px)");
    const isOpen = () => menuButton.getAttribute("aria-expanded") === "true";

    const setOpen = (requested, restoreFocus = false) => {
      const open = requested && !desktop.matches;
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
      primaryNav.classList.toggle("is-open", open);
      primaryNav.toggleAttribute("inert", !desktop.matches && !open);
      if (restoreFocus && !desktop.matches) menuButton.focus({ preventScroll: true });
    };

    menuButton.addEventListener("click", () => setOpen(!isOpen()));
    primaryNav.addEventListener("click", event => {
      if (event.target.closest("a") && isOpen()) setOpen(false, true);
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && isOpen()) {
        event.preventDefault();
        setOpen(false, true);
      }
    });
    document.addEventListener("focusin", event => {
      if (isOpen() && !primaryNav.contains(event.target) && !menuButton.contains(event.target)) {
        setOpen(false);
      }
    });
    document.addEventListener("click", event => {
      if (isOpen() && !primaryNav.contains(event.target) && !menuButton.contains(event.target)) {
        setOpen(false, primaryNav.contains(document.activeElement));
      }
    });
    desktop.addEventListener("change", event => {
      const active = document.activeElement;
      const navHadFocus = primaryNav.contains(active);
      const toggleHadFocus = active === menuButton;
      const contactHadFocus = active?.classList.contains("header-contact");
      const mobileContactHadFocus = active?.classList.contains("mobile-contact");
      setOpen(false);

      if (!event.matches && (navHadFocus || contactHadFocus)) {
        menuButton.focus({ preventScroll: true });
      } else if (event.matches && (toggleHadFocus || mobileContactHadFocus)) {
        const destination = primaryNav.querySelector('a[aria-current="page"]:not(.mobile-contact)')
          || primaryNav.querySelector("a:not(.mobile-contact)");
        destination?.focus({ preventScroll: true });
      }
    });

    setOpen(false);
    // Without this enhancement class the mobile navigation remains available.
    header?.classList.add("nav-ready");
  }

  document.querySelectorAll("[data-year]").forEach(node => {
    node.textContent = new Date().getFullYear();
  });


  // Progressive enhancement: content stays visible without JS, observers or motion permission.
  const motionReduced = matchMedia("(prefers-reduced-motion: reduce)");
  if ("IntersectionObserver" in window && !motionReduced.matches) {
    const targets = document.querySelectorAll(
      ".heritage-editorial, .identity-bridge, .home-collection, .heritage-band, .home-journal, " +
      ".collection-opening, .collection-list, .collection-gift-story, " +
      ".heritage-story-chapter, .heritage-story-identity, .heritage-story-next, " +
      ".journal-feature, .journal-principles, .journal-design, .journal-motifs"
    );
    if (targets.length) {
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            if (!motionReduced.matches && !entry.target.matches(":focus-within, :target") && !entry.target.querySelector(":target")) {
              entry.target.classList.add("is-visible");
            }
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });
      targets.forEach(target => {
        target.classList.add("reveal-section");
        observer.observe(target);
      });
      motionReduced.addEventListener("change", event => {
        if (event.matches) {
          targets.forEach(target => target.classList.remove("is-visible"));
          observer.disconnect();
        }
      }, { once: true });
    }
  }

  const carousel = document.querySelector(".home-carousel");
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll(".hero-slide")];
  const track = carousel.querySelector(".hero-slides");
  const controls = carousel.querySelector(".hero-controls");
  const pauseButton = carousel.querySelector("[data-pause]");
  const previousButton = carousel.querySelector("[data-prev]");
  const nextButton = carousel.querySelector("[data-next]");

  // Keep a useful static first banner if optional controls are not present.
  slides.forEach((slide, index) => { slide.hidden = index !== 0; });
  if (slides.length < 2 || !track || !controls || !pauseButton || !previousButton || !nextButton) {
    if (controls) controls.hidden = true;
    return;
  }

  const dots = [...carousel.querySelectorAll("[data-slide]")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const labels = slides.map((slide, index) => slide.getAttribute("aria-label") || `배너 ${index + 1}`);
  const status = document.createElement("p");
  status.className = "sr-only";
  status.setAttribute("role", "status");
  status.setAttribute("aria-live", "polite");
  status.setAttribute("aria-atomic", "true");
  carousel.append(status);

  if (!track.id) track.id = "hero-slides";
  track.setAttribute("aria-live", "off");
  previousButton.setAttribute("aria-controls", track.id);
  nextButton.setAttribute("aria-controls", track.id);
  slides.forEach((slide, index) => {
    if (!slide.id) slide.id = `hero-slide-${index + 1}`;
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "슬라이드");
    slide.setAttribute("aria-label", `${index + 1} / ${slides.length}. ${labels[index]}`);
  });

  let current = 0;
  let timer = null;
  let paused = reduced.matches;
  let hovering = false;
  let inView = true;
  let pointerPauseState = null;

  const stop = () => {
    if (timer !== null) clearInterval(timer);
    timer = null;
  };

  function syncTimer() {
    stop();
    if (!paused && !hovering && inView && !document.hidden) {
      timer = setInterval(() => {
        // Never hide a banner containing the keyboard user's current focus.
        if (slides.some(slide => slide.contains(document.activeElement))) {
          setPaused(true);
          return;
        }
        show(current + 1);
      }, 6500);
    }
  }

  function show(index, announce = false, animate = true) {
    const next = (index + slides.length) % slides.length;
    if (next !== current && slides[current].contains(document.activeElement)) {
      pauseButton.focus({ preventScroll: true });
    }
    current = next;
    slides.forEach((slide, position) => {
      slide.hidden = position !== current;
      slide.classList.toggle("is-entering", position === current && animate && !reduced.matches);
    });
    dots.forEach(dot => {
      if (Number(dot.dataset.slide) === current) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    if (announce) status.textContent = `전체 ${slides.length}개 중 ${current + 1}번째 배너, ${labels[current]}`;
  }

  function setPaused(value) {
    paused = value;
    pauseButton.textContent = paused ? "▶" : "Ⅱ";
    pauseButton.setAttribute("aria-label", paused ? "자동 전환 재생" : "자동 전환 일시정지");
    syncTimer();
  }

  function select(index) {
    setPaused(true);
    show(index, true);
  }

  dots.forEach(dot => {
    const index = Number(dot.dataset.slide);
    if (!Number.isInteger(index) || index < 0 || index >= slides.length) {
      dot.disabled = true;
      return;
    }
    dot.setAttribute("aria-controls", slides[index].id);
    dot.addEventListener("click", () => select(index));
  });
  previousButton.addEventListener("click", () => select(current - 1));
  nextButton.addEventListener("click", () => select(current + 1));

  // Pointer focus pauses the carousel before click; preserve the intended action.
  pauseButton.addEventListener("pointerdown", event => {
    if (event.button === 0) pointerPauseState = !paused;
  });
  pauseButton.addEventListener("pointercancel", () => { pointerPauseState = null; });
  pauseButton.addEventListener("focusout", () => { pointerPauseState = null; });
  pauseButton.addEventListener("click", event => {
    const nextPaused = event.detail > 0 && pointerPauseState !== null ? pointerPauseState : !paused;
    pointerPauseState = null;
    setPaused(nextPaused);
  });

  carousel.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") { hovering = true; syncTimer(); }
  });
  carousel.addEventListener("pointerleave", () => { hovering = false; syncTimer(); });
  carousel.addEventListener("focusin", () => setPaused(true));
  document.addEventListener("visibilitychange", syncTimer);
  reduced.addEventListener("change", event => { if (event.matches) setPaused(true); });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      syncTimer();
    }, { threshold: 0.1 });
    observer.observe(carousel);
  }

  controls.hidden = false;
  show(0, false, false);
  setPaused(paused);
})();
