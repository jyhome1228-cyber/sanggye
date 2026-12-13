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
