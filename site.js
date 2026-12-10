const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#menu");
const mobileLayout = window.matchMedia("(max-width: 780px)");

function setMenu(open) {
  menuButton.setAttribute("aria-expanded", String(open));
  navigation.hidden = mobileLayout.matches && !open;
}

function updateLayout() {
  menuButton.hidden = !mobileLayout.matches;
  setMenu(false);
}

menuButton.addEventListener("click", () => {
  setMenu(menuButton.getAttribute("aria-expanded") !== "true");
});

navigation.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || !mobileLayout.matches) return;

  setMenu(false);
  const section = link.hash && document.getElementById(link.hash.slice(1));
  if (!section) return;

  section.setAttribute("tabindex", "-1");
  section.focus({ preventScroll: true });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || menuButton.getAttribute("aria-expanded") !== "true") return;

  setMenu(false);
  menuButton.focus();
});

mobileLayout.addEventListener("change", updateLayout);
updateLayout();

const siteHeader = document.querySelector(".site-header");

if (siteHeader) {
  function updateHeaderScroll() {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 16);
  }

  function updateHeaderHeight() {
    document.documentElement.style.setProperty("--header-height", `${siteHeader.offsetHeight}px`);
  }

  window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  window.addEventListener("pageshow", updateHeaderScroll);
  new ResizeObserver(updateHeaderHeight).observe(siteHeader);
  updateHeaderScroll();
  updateHeaderHeight();
}

const hero = document.querySelector(".hero");
const heroControls = hero?.querySelector("[data-hero-controls]");

if (heroControls) {
  const slides = hero.querySelectorAll("[data-hero-slide]");
  const dots = heroControls.querySelectorAll("[data-hero-dot]");
  const status = hero.querySelector("[data-hero-status]");
  const playbackButton = heroControls.querySelector("[data-hero-playback]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const rotationDelay = 3500;
  let currentSlide = 0;
  let playing = !reducedMotion.matches;
  let pointerInside = window.matchMedia("(hover: hover)").matches && hero.matches(":hover");
  let allowPlayAtButton = false;
  let rotationTimer;

  function selectSlide(index, announce = false) {
    const nextSlide = (index + slides.length) % slides.length;
    if (nextSlide === currentSlide) return;

    currentSlide = nextSlide;
    for (const [slideIndex, slide] of slides.entries()) {
      slide.hidden = slideIndex !== currentSlide;
    }
    for (const dot of dots) {
      dot.setAttribute("aria-pressed", String(Number(dot.dataset.heroDot) === currentSlide));
    }
    if (announce) status.textContent = `Destaque ${currentSlide + 1} de ${slides.length}`;
  }

  function restartRotation() {
    window.clearTimeout(rotationTimer);
    if (!playbackButton || !playing || document.hidden) return;

    const focusInside = hero.contains(document.activeElement);
    const focusAllowed = allowPlayAtButton && document.activeElement === playbackButton;
    const hoverAllowed = allowPlayAtButton && playbackButton.matches(":hover");
    if ((focusInside && !focusAllowed) || (pointerInside && !hoverAllowed)) return;

    rotationTimer = window.setTimeout(() => {
      selectSlide(currentSlide + 1);
      restartRotation();
    }, rotationDelay);
  }

  function navigateSlide(index) {
    selectSlide(index, true);
    restartRotation();
  }

  heroControls.querySelector("[data-hero-prev]").addEventListener("click", () => navigateSlide(currentSlide - 1));
  heroControls.querySelector("[data-hero-next]").addEventListener("click", () => navigateSlide(currentSlide + 1));
  for (const dot of dots) {
    dot.addEventListener("click", () => navigateSlide(Number(dot.dataset.heroDot)));
  }
  heroControls.hidden = false;

  if (playbackButton) {
    const playbackLabel = playbackButton.querySelector("[data-hero-playback-label]");
    const playbackIcon = playbackButton.querySelector(".icon");

    function updatePlaybackButton() {
      const label = playing ? "Pausar carrossel" : "Reproduzir carrossel";
      playbackLabel.textContent = label;
      playbackButton.setAttribute("aria-label", label);
      playbackIcon.classList.toggle("pause", playing);
      playbackIcon.classList.toggle("play", !playing);
    }

    function updatePointer(event) {
      if (event.pointerType !== "mouse") return;

      pointerInside = event.type === "pointerenter";
      restartRotation();
    }

    playbackButton.addEventListener("click", () => {
      playing = !playing;
      allowPlayAtButton = playing;
      updatePlaybackButton();
      restartRotation();
    });
    playbackButton.addEventListener("blur", () => {
      allowPlayAtButton = false;
    });
    playbackButton.addEventListener("pointerleave", restartRotation);
    hero.addEventListener("pointerenter", updatePointer);
    hero.addEventListener("pointerleave", updatePointer);
    hero.addEventListener("focusin", restartRotation);
    hero.addEventListener("focusout", () => queueMicrotask(restartRotation));
    document.addEventListener("visibilitychange", restartRotation);
    reducedMotion.addEventListener("change", (event) => {
      if (!event.matches) return;

      playing = false;
      allowPlayAtButton = false;
      updatePlaybackButton();
      restartRotation();
    });

    updatePlaybackButton();
    restartRotation();
  }
}

const planFilters = document.querySelector("[data-plan-filters]");
const planStatus = document.querySelector("[data-plan-status]");

if (planFilters && planStatus) {
  const buttons = planFilters.querySelectorAll("button[data-plan-filter]");
  const cards = document.querySelectorAll("[data-plan-category]");

  function selectPlanFilter(category) {
    let visibleCount = 0;

    for (const card of cards) {
      const visible = category === "all" || card.dataset.planCategory === category;
      card.hidden = !visible;
      visibleCount += Number(visible);
    }
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.planFilter === category));
    }

    planStatus.textContent = visibleCount === 1 ? "1 plano exibido" : `${visibleCount} planos exibidos`;
  }

  for (const button of buttons) {
    button.addEventListener("click", () => selectPlanFilter(button.dataset.planFilter));
  }
  selectPlanFilter("all");
  planFilters.hidden = false;
}
