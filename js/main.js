(() => {
  "use strict";

  const body = document.body;
  const header = document.querySelector("[data-header]");
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const mobileMenu = document.querySelector("[data-mobile-menu]");

  const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 24);
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.toggle("is-open", open);
    mobileMenu.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    body.classList.toggle("menu-open", open);
  };

  menuToggle?.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
  mobileMenu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  window.addEventListener("resize", () => { if (window.innerWidth > 920) setMenu(false); });

  const revealItems = document.querySelectorAll(".reveal, .reveal-image");
  revealItems.forEach((item) => {
    item.style.transitionDelay = `${Number(item.getAttribute("data-delay") || 0)}ms`;
  });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries, instance) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        instance.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -45px" });
    revealItems.forEach((item) => observer.observe(item));
  }

  const tabs = Array.from(document.querySelectorAll("[data-tab]"));
  const panels = Array.from(document.querySelectorAll("[data-panel]"));

  const selectTab = (name) => {
    tabs.forEach((tab) => {
      const active = tab.dataset.tab === name;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.setAttribute("tabindex", active ? "0" : "-1");
    });
    panels.forEach((panel) => {
      const active = panel.dataset.panel === name;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => selectTab(tab.dataset.tab));
    tab.addEventListener("keydown", (event) => {
      if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      tabs[next].focus();
      selectTab(tabs[next].dataset.tab);
    });
  });

  const gallery = Array.from(document.querySelectorAll("[data-gallery]"));
  const lightbox = document.querySelector("[data-lightbox]");
  const lightboxImage = document.querySelector("[data-lightbox-image]");
  const lightboxCaption = document.querySelector("[data-lightbox-caption]");
  const closeButton = document.querySelector("[data-lightbox-close]");
  let activeIndex = 0;
  let previousFocus = null;

  const showImage = () => {
    const item = gallery[activeIndex];
    const source = item?.querySelector("img");
    const label = item?.querySelector("span");
    if (!source || !lightboxImage || !lightboxCaption) return;
    lightboxImage.src = source.src;
    lightboxImage.alt = source.alt;
    lightboxCaption.textContent = `${label?.textContent || "La Vista"} · ${String(activeIndex + 1).padStart(2, "0")} / ${String(gallery.length).padStart(2, "0")}`;
  };

  const openLightbox = (index) => {
    if (!lightbox) return;
    activeIndex = index;
    previousFocus = document.activeElement;
    showImage();
    lightbox.hidden = false;
    body.classList.add("lightbox-open");
    closeButton?.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    body.classList.remove("lightbox-open");
    if (previousFocus instanceof HTMLElement) previousFocus.focus();
  };

  const moveImage = (direction) => {
    activeIndex = (activeIndex + direction + gallery.length) % gallery.length;
    showImage();
  };

  gallery.forEach((item, index) => item.addEventListener("click", () => openLightbox(index)));
  closeButton?.addEventListener("click", closeLightbox);
  document.querySelector("[data-lightbox-prev]")?.addEventListener("click", () => moveImage(-1));
  document.querySelector("[data-lightbox-next]")?.addEventListener("click", () => moveImage(1));
  lightbox?.addEventListener("click", (event) => { if (event.target === lightbox) closeLightbox(); });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setMenu(false);
      closeLightbox();
    }
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "ArrowRight") moveImage(1);
    if (event.key === "ArrowLeft") moveImage(-1);
  });

  document.querySelectorAll("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });
})();
