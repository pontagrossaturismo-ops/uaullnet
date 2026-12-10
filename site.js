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

const hero = document.querySelector(".hero");
const heroControls = hero?.querySelector("[data-hero-controls]");

if (heroControls) {
  const slides = hero.querySelectorAll("[data-hero-slide]");
  const dots = heroControls.querySelectorAll("[data-hero-dot]");
  const status = hero.querySelector("[data-hero-status]");
  let currentSlide = 0;

  function selectSlide(index) {
    const nextSlide = (index + slides.length) % slides.length;
    if (nextSlide === currentSlide) return;

    currentSlide = nextSlide;
    for (const [slideIndex, slide] of slides.entries()) {
      slide.hidden = slideIndex !== currentSlide;
    }
    for (const dot of dots) {
      dot.setAttribute("aria-pressed", String(Number(dot.dataset.heroDot) === currentSlide));
    }
    status.textContent = `Destaque ${currentSlide + 1} de ${slides.length}`;
  }

  heroControls.querySelector("[data-hero-prev]").addEventListener("click", () => selectSlide(currentSlide - 1));
  heroControls.querySelector("[data-hero-next]").addEventListener("click", () => selectSlide(currentSlide + 1));
  for (const dot of dots) {
    dot.addEventListener("click", () => selectSlide(Number(dot.dataset.heroDot)));
  }
  heroControls.hidden = false;
}
