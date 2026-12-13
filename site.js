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

const navLinks = Array.from(document.querySelectorAll(".rail-nav a"));
const navSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

let activeId;
let preferredHash = location.hash;
let wasAtBottom = false;

const updateNavigation = () => {
  const atBottom = window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
  if (wasAtBottom && !atBottom) preferredHash = "";
  wasAtBottom = atBottom;

  let id = null;
  if (window.scrollY > 0) {
    const scrollPadding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const inset = scrollPadding + parseFloat(getComputedStyle(navSections[0]).scrollMarginTop);
    for (const section of navSections) {
      if (section.getBoundingClientRect().top > inset + 1) break;
      id = section.id;
    }
    if (atBottom) {
      const target = navSections.find((section) => `#${section.id}` === preferredHash);
      // Several anchors can share the same final scroll position on a tall screen.
      id = target && target.getBoundingClientRect().top >= inset - 1
        ? target.id
        : navSections[navSections.length - 1].id;
    }
  }

  if (id === activeId) return;
  activeId = id;
  navLinks.forEach((link) => {
    if (id && link.getAttribute("href") === `#${id}`) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
};

if (navSections.length) {
  updateNavigation();
  window.addEventListener("scroll", updateNavigation, { passive: true });
  window.addEventListener("resize", updateNavigation);
  window.addEventListener("hashchange", () => {
    preferredHash = location.hash;
    updateNavigation();
  });
  // Clicking the current fragment again does not trigger hashchange.
  navLinks.forEach((link) => link.addEventListener("click", (event) => {
    if (link.hash === location.hash && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      preferredHash = link.hash;
      updateNavigation();
    }
  }));
  window.addEventListener("load", updateNavigation);
}
