const header = document.getElementById("siteHeader");
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.getElementById("navMenu");
const navLinks = document.querySelectorAll('a[href^="#"]');
const revealItems = document.querySelectorAll(".reveal");
const scrollProgress = document.getElementById("scrollProgress");
const motionScaleItems = document.querySelectorAll(".motion-scale");
const motionFadeItems = document.querySelectorAll(".motion-fade");
const sections = document.querySelectorAll("main section[id]");
let ticking = false;

function updateHeader() {
  if (window.scrollY > 12) {
    header.classList.add("scrolled");
  } else {
    header.classList.remove("scrolled");
  }
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function updateScrollProgress() {
  if (!scrollProgress) {
    return;
  }

  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  scrollProgress.style.width = `${progress}%`;
}

function updateActiveNav() {
  let activeId = "";
  const offset = header.offsetHeight + 80;

  sections.forEach((section) => {
    if (section.offsetTop - offset <= window.scrollY) {
      activeId = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
  });
}

function updateMotion() {
  const viewportCenter = window.innerHeight / 2;

  motionScaleItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    const itemCenter = rect.top + rect.height / 2;
    const distance = Math.abs(viewportCenter - itemCenter);
    const strength = 1 - clamp(distance / window.innerHeight, 0, 1);
    const scale = 0.965 + strength * 0.035;
    const lift = (1 - strength) * 12;

    item.style.transform = `translateY(${lift}px) scale(${scale})`;
  });

  motionFadeItems.forEach((item) => {
    const rect = item.getBoundingClientRect();
    const progress = clamp((window.innerHeight - rect.top) / (window.innerHeight + rect.height), 0, 1);

    item.style.setProperty("--scroll-progress", progress.toFixed(3));
  });
}

function updateOnScroll() {
  ticking = false;
  updateHeader();
  updateScrollProgress();
  updateActiveNav();
  updateMotion();
}

function requestScrollUpdate() {
  if (ticking) {
    return;
  }

  ticking = true;
  window.requestAnimationFrame(updateOnScroll);
}

function closeMenu() {
  menuToggle.classList.remove("open");
  menuToggle.setAttribute("aria-expanded", "false");
  navMenu.classList.remove("open");
}

window.addEventListener("scroll", requestScrollUpdate, { passive: true });
window.addEventListener("load", updateOnScroll);

menuToggle.addEventListener("click", () => {
  const isOpen = navMenu.classList.toggle("open");
  menuToggle.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");

    if (!targetId || targetId === "#") {
      return;
    }

    const target = document.querySelector(targetId);

    if (!target) {
      return;
    }

    event.preventDefault();
    closeMenu();

    const headerHeight = header.offsetHeight;
    const targetTop = target.getBoundingClientRect().top + window.scrollY - headerHeight;

    window.scrollTo({
      top: targetTop,
      behavior: "smooth",
    });
  });
});

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("active");
      observer.unobserve(entry.target);
    });
  },
  {
    threshold: 0.16,
    rootMargin: "0px 0px -80px 0px",
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

window.addEventListener("resize", () => {
  if (window.innerWidth > 720) {
    closeMenu();
  }

  updateOnScroll();
});
