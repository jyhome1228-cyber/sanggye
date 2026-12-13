const menuButton = document.querySelector(".menu-toggle");
const primaryNav = document.querySelector("#primary-nav");
if (menuButton && primaryNav) {
  const setOpen = (open, restoreFocus = false) => {
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    primaryNav.classList.toggle("is-open", open);
    if (restoreFocus) menuButton.focus();
  };
  const isOpen = () => menuButton.getAttribute("aria-expanded") === "true";
  menuButton.addEventListener("click", () => setOpen(!isOpen()));
  primaryNav.addEventListener("click", event => { if (event.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", event => { if (event.key === "Escape" && isOpen()) setOpen(false, true); });
  document.addEventListener("click", event => { if (isOpen() && !primaryNav.contains(event.target) && !menuButton.contains(event.target)) setOpen(false); });
  const desktop = matchMedia("(min-width: 761px)");
  desktop.addEventListener("change", event => { if (event.matches) setOpen(false); });
}
document.querySelectorAll("[data-year]").forEach(node => { node.textContent = new Date().getFullYear(); });

/* D03 — accessible hero rotation */
const heroCarousel = document.querySelector(".home-carousel");
if (heroCarousel) {
  const slides = [...heroCarousel.querySelectorAll(".hero-slide")];
  const controls = heroCarousel.querySelector(".hero-controls");
  const dots = [...heroCarousel.querySelectorAll("[data-slide]")];
  const pauseButton = heroCarousel.querySelector("[data-pause]");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0, timer = null, paused = reduced.matches, hovering = false;
  const stop = () => { if (timer !== null) clearInterval(timer); timer = null; };
  const syncTimer = () => {
    stop();
    if (!paused && !hovering && !document.hidden && slides.length > 1)
      timer = setInterval(() => show(current + 1), 6500);
  };
  function show(index, animate = true) {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
      slide.classList.remove("is-entering");
      if (i === current && animate && !reduced.matches) slide.classList.add("is-entering");
    });
    dots.forEach((dot, i) => {
      if (i === current) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
  }
  function setPaused(value) {
    paused = value;
    pauseButton.textContent = paused ? "▶" : "Ⅱ";
    pauseButton.setAttribute("aria-label", paused ? "자동 전환 재생" : "자동 전환 일시정지");
    syncTimer();
  }
  dots.forEach(dot => dot.addEventListener("click", () => { setPaused(true); show(Number(dot.dataset.slide)); }));
  heroCarousel.querySelector("[data-prev]").addEventListener("click", () => { setPaused(true); show(current - 1); });
  heroCarousel.querySelector("[data-next]").addEventListener("click", () => { setPaused(true); show(current + 1); });
  pauseButton.addEventListener("click", () => setPaused(!paused));
  heroCarousel.addEventListener("pointerenter", event => { if(event.pointerType === "mouse"){ hovering = true; syncTimer(); } });
  heroCarousel.addEventListener("pointerleave", () => { hovering = false; syncTimer(); });
  heroCarousel.addEventListener("focusin", event => { if(event.target !== pauseButton) setPaused(true); });
  document.addEventListener("visibilitychange", syncTimer);
  reduced.addEventListener("change", event => { if(event.matches) setPaused(true); });
  controls.hidden = false;
  show(0, false);
  setPaused(paused);
}
