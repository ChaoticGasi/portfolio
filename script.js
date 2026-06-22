/* ================================================================
   CHAOTICGASI PORTFOLIO — interactions
   No dependencies, no build step, GitHub Pages ready.
   ================================================================ */

document.addEventListener("DOMContentLoaded", () => {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile navigation
  const menuButton = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");

  const closeMenu = () => {
    menuButton?.setAttribute("aria-expanded", "false");
    navLinks?.classList.remove("open");
  };

  menuButton?.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!isOpen));
    navLinks.classList.toggle("open", !isOpen);
  });

  navLinks?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  // Hero typing loop
  const typingElement = document.getElementById("typing-text");
  const phrases = [
    "Gaming. Jailbreaking. Customization.",
    "I build tools for things I care about.",
    "Usually working on something new.",
  ];

  if (typingElement && !reducedMotion) {
    let phraseIndex = 0;
    let characterIndex = phrases[0].length;
    let deleting = true;

    const type = () => {
      const phrase = phrases[phraseIndex];
      typingElement.textContent = phrase.slice(0, characterIndex);

      if (deleting) {
        characterIndex -= 1;
        if (characterIndex < 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          characterIndex = 0;
          window.setTimeout(type, 280);
          return;
        }
      } else {
        characterIndex += 1;
        if (characterIndex > phrase.length) {
          deleting = true;
          window.setTimeout(type, 1500);
          return;
        }
      }

      window.setTimeout(type, deleting ? 36 : 70);
    };

    window.setTimeout(type, 1400);
  }

  // Scroll reveals, stat counters, and loadout meters
  const revealElements = document.querySelectorAll(".reveal");
  revealElements.forEach((element) => {
    if (element.dataset.delay) element.style.setProperty("--delay", `${element.dataset.delay}ms`);
  });

  const animateCounter = (element) => {
    if (element.dataset.counted) return;
    element.dataset.counted = "true";
    const target = Number(element.dataset.target);
    const startTime = performance.now();
    const duration = Math.min(1700, 700 + target * 5);

    const update = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      element.textContent = Math.floor(target * eased).toLocaleString();
      if (progress < 1) requestAnimationFrame(update);
    };

    requestAnimationFrame(update);
  };

  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        entry.target.querySelectorAll(".counter").forEach(animateCounter);
        if (entry.target.classList.contains("counter")) animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.13, rootMargin: "0px 0px -35px" });

    revealElements.forEach((element) => observer.observe(element));
    document.querySelectorAll(".counter").forEach((counter) => observer.observe(counter));
  } else {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    document.querySelectorAll(".counter").forEach((counter) => {
      counter.textContent = Number(counter.dataset.target).toLocaleString();
    });
  }

  // Fake terminal boot sequence
  document.querySelectorAll("[data-terminal-line]").forEach((line, index) => {
    if (reducedMotion) {
      line.classList.add("visible");
      return;
    }
    window.setTimeout(() => line.classList.add("visible"), 700 + index * 440);
  });

  // Active navigation state
  const sections = [...document.querySelectorAll("main section[id]")];
  const navigationItems = [...document.querySelectorAll(".nav-links a")];

  const updateActiveLink = () => {
    const current = sections.reduce((active, section) => {
      return window.scrollY >= section.offsetTop - 180 ? section : active;
    }, sections[0]);

    navigationItems.forEach((link) => {
      const active = link.getAttribute("href") === `#${current?.id}`;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };

  window.addEventListener("scroll", updateActiveLink, { passive: true });
  updateActiveLink();

  // Subtle pointer glow; disabled naturally on touch-only devices
  const glow = document.getElementById("cursor-glow");
  if (glow && window.matchMedia("(pointer: fine)").matches && !reducedMotion) {
    document.body.classList.add("has-pointer");
    window.addEventListener("pointermove", (event) => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
    }, { passive: true });
  }

  // Easter egg: type "gasi" or click the logo five times.
  const easterToast = document.getElementById("easter-toast");
  let typedSequence = "";
  let logoClicks = 0;
  let logoTimer;

  const triggerEasterEgg = () => {
    document.body.classList.remove("easter-active");
    void document.body.offsetWidth; // Restart the CSS animation if triggered again.
    document.body.classList.add("easter-active");
    easterToast?.classList.add("show");
    window.setTimeout(() => easterToast?.classList.remove("show"), 2800);
    window.setTimeout(() => document.body.classList.remove("easter-active"), 1600);
  };

  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
    typedSequence = (typedSequence + event.key.toLowerCase()).slice(-4);
    if (typedSequence === "gasi") {
      triggerEasterEgg();
      typedSequence = "";
    }
  });

  document.querySelector("[data-easter-logo]")?.addEventListener("click", () => {
    logoClicks += 1;
    window.clearTimeout(logoTimer);
    logoTimer = window.setTimeout(() => { logoClicks = 0; }, 1800);
    if (logoClicks >= 5) {
      logoClicks = 0;
      triggerEasterEgg();
    }
  });

  document.getElementById("current-year").textContent = new Date().getFullYear();
});
