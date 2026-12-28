(() => {
  "use strict";
  const root = document.documentElement;
  if (root.classList.contains("sg-arrival")) {
    const dismiss = () => {
      root.classList.remove("sg-arrival", "sg-ready");
      for (const type of ["keydown", "click", "pagehide", "wheel", "touchmove"]) {
        window.removeEventListener(type, dismiss);
      }
    };
    for (const type of ["keydown", "click", "pagehide", "wheel", "touchmove"]) {
      window.addEventListener(type, dismiss, {passive: true});
    }
    root.addEventListener("animationend", function finish(event) {
      if (event.animationName !== "sg-veil") return;
      root.removeEventListener("animationend", finish);
      dismiss();
    });
    // Start only once the mark can be painted. Never strand a visitor on the veil.
    const logo = document.querySelector(".brand-logo");
    const reveal = () => requestAnimationFrame(() => {
      if (root.classList.contains("sg-arrival")) root.classList.add("sg-ready");
    });
    if (!logo) dismiss();
    else if (logo.decode) logo.decode().then(reveal, dismiss);
    else reveal();
    setTimeout(dismiss, 4200);
  }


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


  const motionReduced = matchMedia("(prefers-reduced-motion: reduce)");
  const animateIn = (item, delay = 0) => {
    if (motionReduced.matches || !item.animate ||
        item.matches(":target, :focus-within") || item.querySelector(":target")) return;
    const effect = item.animate([
      {opacity: .18, transform: "translateY(14px)"},
      {opacity: 1, transform: "translateY(0)"}
    ], {duration: 460, easing: "cubic-bezier(.2,.7,.25,1)", fill: "backwards", delay});
    effect.id = "sanggye-entry";
  };

  // Never hide the page while waiting for JS. Skip content already in view.
  if ("IntersectionObserver" in window && !motionReduced.matches) {
    const observer = new IntersectionObserver(entries => {
      let lastTop = -Infinity, column = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const item = entry.target;
        observer.unobserve(item);
        const top = entry.boundingClientRect.top;
        if (top < 70) continue;
        column = Math.abs(lastTop - top) < 5 ? column + 1 : 0;
        lastTop = top;
        animateIn(item, Math.min(column, 2) * 60);
      }
    }, {rootMargin: "0px 0px -12px"});
    const blocks = document.querySelectorAll(
      ".ed-history .ed-wrap,.ed-products,.ed-grid a,.ed-about section," +
      ".p5-chapter,.p5-record,.archive-principles,.p5-art-card,.p5-motif,.p5-timeline,.p5-news," +
      ".catalog .range section,.editorial-product-story,.editorial-product-heritage,.editorial-product-info,.detail-related-grid," +
      ".mag-card,.mag-prose section,.paper-questions,.paper-buy ~ .paper-tail,.sg-inquiry-actions"
    );
    blocks.forEach(item => {
      if (item.getBoundingClientRect().top >= innerHeight - 12) observer.observe(item);
    });
    motionReduced.addEventListener("change", () => {
      observer.disconnect();
      document.getAnimations?.().forEach(a => { if (a.id === "sanggye-entry") a.cancel(); });
    }, {once: true});
  }

  const filters = document.querySelector(".mag-filter");
  if (filters) {
    let current = filters.querySelector('[aria-pressed="true"]');
    filters.addEventListener("click", event => {
      const button = event.target.closest("button");
      if (!button || button === current) return;
      current = button;
      document.querySelectorAll("#mag-grid article:not([hidden])").forEach((card, i) => {
        if (card.getBoundingClientRect().top < innerHeight) animateIn(card, (i % 3) * 45);
      });
    });
  }

  const frame = document.querySelector(".ed-frame");
  if (frame) {
    const pager = frame.querySelector(".ed-pager");
    const photos = frame.querySelectorAll("img");
    const dots = pager.querySelectorAll("button");
    let current = 0, start = null;
    function selectPhoto(index) {
      current = (index + photos.length) % photos.length;
      photos.forEach((photo, i) => photo.setAttribute("aria-hidden", String(i !== current)));
      dots.forEach((dot, i) => dot.setAttribute("aria-pressed", String(i === current)));
    }
    pager.hidden = false;
    dots.forEach((button, i) => {
      button.addEventListener("click", () => selectPhoto(i));
    });
    frame.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      selectPhoto(current + (event.key === "ArrowRight" ? 1 : -1));
      dots[current].focus({preventScroll: true});
    });
    frame.addEventListener("pointerdown", e => {
      if (!e.isPrimary || e.button !== 0 || pager.contains(e.target)) return;
      start = e;
      frame.setPointerCapture(e.pointerId);
    });
    frame.addEventListener("pointercancel", () => { start = null; });
    frame.addEventListener("pointerup", e => {
      if (!start || start.pointerId !== e.pointerId) return;
      const dx = e.clientX - start.clientX, dy = e.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(42, Math.abs(dy) * 1.5)) selectPhoto(current + (dx < 0 ? 1 : -1));
    });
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
