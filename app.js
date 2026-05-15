(function () {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  const viewer = document.getElementById("spline-scene");
  const parallaxRoot = document.getElementById("hero-parallax");
  const titleEl = document.querySelector(".overlay__title");

  const SECTION_ORDER = ["hero", "events", "contact"];
  let activeSectionId = "hero";

  function getSections() {
    return SECTION_ORDER.map((id) => document.getElementById(id)).filter(Boolean);
  }

  function updateActiveSectionNav(id) {
    activeSectionId = id;

    document.querySelectorAll(".site-nav__links a[data-section-target]").forEach((link) => {
      const match = link.dataset.sectionTarget === id;
      link.classList.toggle("is-active", match);
      if (match) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    document.querySelectorAll(".scroll-rail__dot[data-section-target]").forEach((dot) => {
      const match = dot.dataset.sectionTarget === id;
      dot.classList.toggle("is-active", match);
      if (match) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    document.querySelectorAll(".site-footer__links a[data-section-target]").forEach((link) => {
      link.classList.toggle("is-active", link.dataset.sectionTarget === id);
    });
  }

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
  }

  function initSectionSpy() {
    const sections = getSections();
    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting && e.intersectionRatio >= 0.42)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible && visible.target.id) {
          updateActiveSectionNav(visible.target.id);
        }
      },
      {
        root: null,
        rootMargin: "-12% 0px -28% 0px",
        threshold: [0.08, 0.22, 0.42, 0.62, 0.85],
      }
    );

    sections.forEach((s) => observer.observe(s));

    document.addEventListener(
      "keydown",
      (e) => {
        if (e.defaultPrevented) return;
        const tag = (e.target && e.target.tagName) || "";
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          (e.target && e.target.isContentEditable)
        ) {
          return;
        }

        const idx = SECTION_ORDER.indexOf(activeSectionId);

        if (e.key === "ArrowDown" || e.key === "PageDown") {
          if (idx >= 0 && idx < SECTION_ORDER.length - 1) {
            e.preventDefault();
            scrollToSection(SECTION_ORDER[idx + 1]);
          }
        } else if (e.key === "ArrowUp" || e.key === "PageUp") {
          if (idx > 0) {
            e.preventDefault();
            scrollToSection(SECTION_ORDER[idx - 1]);
          }
        } else if (e.key === "Home") {
          e.preventDefault();
          scrollToSection(SECTION_ORDER[0]);
        } else if (e.key === "End") {
          e.preventDefault();
          scrollToSection(SECTION_ORDER[SECTION_ORDER.length - 1]);
        }
      },
      false
    );

    window.addEventListener(
      "hashchange",
      () => {
        const raw = window.location.hash.replace(/^#/, "");
        if (SECTION_ORDER.includes(raw)) {
          updateActiveSectionNav(raw);
        }
      },
      false
    );

    const initial = window.location.hash.replace(/^#/, "");
    if (SECTION_ORDER.includes(initial)) {
      updateActiveSectionNav(initial);
    }
  }

  if (viewer) {
    const params = new URLSearchParams(window.location.search);
    const sceneUrl = params.get("scene");
    if (sceneUrl) {
      viewer.setAttribute("url", sceneUrl);
    }
  }

  if (titleEl && !reduceMotion.matches) {
    const raw = titleEl.textContent.trim();
    titleEl.textContent = "";

    [...raw].forEach((ch, i) => {
      const span = document.createElement("span");
      span.className = "overlay__title-char";
      span.style.animationDelay = `${0.38 + i * 0.055}s`;
      span.textContent = ch === " " ? "\u00a0" : ch;
      titleEl.appendChild(span);
    });

    titleEl.classList.add("is-split");
  }

  initSectionSpy();

  if (!parallaxRoot || reduceMotion.matches || !finePointer.matches) {
    return;
  }

  const mqTablet = window.matchMedia("(max-width: 900px)");
  const strengthX = () => (mqTablet.matches ? 8 : 14);
  const strengthY = () => (mqTablet.matches ? 6 : 11);

  window.addEventListener(
    "mousemove",
    (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      parallaxRoot.style.transform = `translate(${-nx * strengthX()}px, ${-ny * strengthY()}px)`;
    },
    { passive: true }
  );
})();
