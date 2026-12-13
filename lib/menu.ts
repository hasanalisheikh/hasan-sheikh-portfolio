export function initMenu() {
  const toggle = document.querySelector<HTMLButtonElement>(".hero > .menu-toggle")!;
  const menu = document.getElementById("mobile-menu")!;
  const close = menu.querySelector<HTMLButtonElement>("button")!;
  function setOpen(open: boolean) {
    menu.hidden = !open;
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    (open ? close : toggle).focus({ preventScroll: true });
  }
  toggle.addEventListener("click", () => setOpen(true));
  menu.addEventListener("click", event => {
    if ((event.target as Element).closest("button, .mobile-menu-link")) setOpen(false);
  });
  window.addEventListener("keydown", event => {
    if (!menu.hidden && event.key === "Escape") setOpen(false);
  });
  window.addEventListener("resize", () => {
    if (!menu.hidden && window.innerWidth > 750) setOpen(false);
  });
}
