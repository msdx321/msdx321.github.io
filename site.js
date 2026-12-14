const nameAudio = document.querySelector(".phonetic audio");
const audioStatus = document.querySelector(".phonetic [role=status]");
document.querySelectorAll(".phonetic button").forEach((button) => {
  button.disabled = false;
  button.addEventListener("click", () => {
    audioStatus.textContent = "";
    nameAudio.src = button.dataset.audio;
    nameAudio.play().catch((error) => {
      if (error.name !== "AbortError") audioStatus.textContent = "Couldn’t play the audio. Try again.";
    });
  });
});

const navItems = Array.from(document.querySelectorAll(".rail-nav a"), (link) => ({
  link,
  section: document.getElementById(link.hash.slice(1)),
})).filter((item) => item.section);

let activeItem;
let maxScroll;
let preferredHash = location.hash;
let wasAtBottom = false;

const updateNavigation = () => {
  const y = window.scrollY;
  const atBottom = y > 0 && y >= maxScroll - 1;
  if (wasAtBottom && !atBottom) preferredHash = "";
  wasAtBottom = atBottom;

  let current;
  if (atBottom) {
    // Several anchors can share the same final scroll position on a tall screen.
    current = navItems.find(({ link, top }) => link.hash === preferredHash && top >= y - 1)
      ?? navItems.at(-1);
  } else if (y > 0) {
    for (const item of navItems) {
      if (item.top > y + 1) break;
      current = item;
    }
  }

  if (current === activeItem) return;
  activeItem?.link.removeAttribute("aria-current");
  current?.link.setAttribute("aria-current", "true");
  activeItem = current;
};

const measureNavigation = () => {
  const root = document.documentElement;
  const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
  const y = window.scrollY;
  for (const item of navItems) {
    const margin = parseFloat(getComputedStyle(item.section).scrollMarginTop);
    item.top = y + item.section.getBoundingClientRect().top - padding - margin;
  }
  maxScroll = root.scrollHeight - window.innerHeight;
  updateNavigation();
};

if (navItems.length) {
  // Measure on initial layout and when fonts or expanded details change the page height.
  new ResizeObserver(measureNavigation).observe(document.body);
  window.addEventListener("resize", measureNavigation);
  window.addEventListener("scroll", updateNavigation, { passive: true });
  window.addEventListener("hashchange", () => {
    preferredHash = location.hash;
    updateNavigation();
  });
  // Clicking the current fragment again does not trigger hashchange.
  navItems.forEach(({ link }) => link.addEventListener("click", (event) => {
    if (link.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      preferredHash = link.hash;
      updateNavigation();
    }
  }));
}
