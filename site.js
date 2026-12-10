const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#menu");
const mobileLayout = window.matchMedia("(max-width: 780px)");
let sectionScrollFrame = null;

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

function cancelSectionScroll() {
  if (sectionScrollFrame === null) return;

  cancelAnimationFrame(sectionScrollFrame);
  sectionScrollFrame = null;
  document.documentElement.classList.remove("is-scrolling-to-section");
}

function sectionScrollPosition(section) {
  const scroller = document.scrollingElement;
  const padding = parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0;
  const target = window.scrollY + section.getBoundingClientRect().top - padding;
  return Math.max(0, Math.min(target, scroller.scrollHeight - scroller.clientHeight));
}

function scrollToSection(section) {
  cancelSectionScroll();
  const start = window.scrollY;
  const distance = sectionScrollPosition(section) - start;
  if (Math.abs(distance) < 1) return;

  const duration = Math.min(820, Math.max(340, Math.abs(distance) * .24));
  const startedAt = performance.now();
  document.documentElement.classList.add("is-scrolling-to-section");

  function animateScroll(now) {
    const progress = Math.min(Math.max((now - startedAt) / duration, 0), 1);
    if (progress === 1) {
      window.scrollTo(0, sectionScrollPosition(section));
      cancelSectionScroll();
      return;
    }

    const eased = progress * progress * (3 - 2 * progress);
    window.scrollTo(0, start + distance * eased);
    sectionScrollFrame = requestAnimationFrame(animateScroll);
  }

  sectionScrollFrame = requestAnimationFrame(animateScroll);
}

window.addEventListener("wheel", cancelSectionScroll, { passive: true });
window.addEventListener("touchstart", cancelSectionScroll, { passive: true });
window.addEventListener("popstate", cancelSectionScroll);

document.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link || event.defaultPrevented || event.button > 0 ||
      event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  if (mobileLayout.matches && navigation.contains(link)) setMenu(false);

  const fragment = link.getAttribute("href");
  if (!fragment?.startsWith("#") || link.hasAttribute("download") ||
      (link.target && link.target !== "_self")) return;

  const section = document.getElementById(fragment.slice(1));
  if (!section) return;

  event.preventDefault();
  if (window.location.hash !== fragment) {
    try {
      window.history.pushState(null, "", fragment);
    } catch (error) {
      if (error.name !== "SecurityError") throw error;
    }
  }
  if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
  section.focus({ preventScroll: true });
  scrollToSection(section);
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
  const rotationDelay = 3500;
  let currentSlide = 0;
  let playing = true;
  let rotationTimer;

  function selectSlide(index, announce = false) {
    const nextSlide = (index + slides.length) % slides.length;
    if (nextSlide === currentSlide) return;

    currentSlide = nextSlide;
    hero.classList.add("has-slide-transition");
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
    if (!playing || document.hidden || slides[currentSlide].contains(document.activeElement)) return;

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

    playbackButton.addEventListener("click", () => {
      playing = !playing;
      updatePlaybackButton();
      restartRotation();
    });

    updatePlaybackButton();
  }

  hero.addEventListener("focusin", restartRotation);
  hero.addEventListener("focusout", () => queueMicrotask(restartRotation));
  document.addEventListener("visibilitychange", restartRotation);
  restartRotation();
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
