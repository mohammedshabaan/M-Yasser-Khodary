(() => {
  const colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');
  const themeToggleBtn = document.getElementById("theme-toggle");
  const darkMedia = window.matchMedia("(prefers-color-scheme: dark)");

  const getSystemScheme = () => (darkMedia.matches ? "dark" : "light");

  const getCurrentRenderedScheme = () => {
    const content = colorSchemeMeta?.content ?? "light dark";
    if (content === "light" || content === "dark") {
      return content;
    }
    return getSystemScheme();
  };

  if (themeToggleBtn && colorSchemeMeta) {
    themeToggleBtn.addEventListener("click", () => {
      const target = getCurrentRenderedScheme() === "dark" ? "light" : "dark";
      const system = getSystemScheme();

      if (target === system) {
        try {
          localStorage.removeItem("color-scheme");
        } catch {}
        colorSchemeMeta.content = "light dark";
      } else {
        try {
          localStorage.setItem("color-scheme", target);
        } catch {}
        colorSchemeMeta.content = target;
      }
    });

    window.addEventListener("storage", (event) => {
      if (event.key !== "color-scheme") return;
      const val = event.newValue;
      colorSchemeMeta.content = val === "light" || val === "dark" ? val : "light dark";
    });
  }

  // Mobile navigation toggle
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.getElementById("nav-menu");
  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navMenu.classList.toggle("is-open", !expanded);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("is-open");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("is-open")) {
        navToggle.setAttribute("aria-expanded", "false");
        navMenu.classList.remove("is-open");
        navToggle.focus();
      }
    });
  }

  // Quick contact native <dialog>
  const quickDialog = document.getElementById("quick-card-dialog");
  const openQuickBtn = document.getElementById("open-quick-card");
  if (quickDialog && openQuickBtn && typeof quickDialog.showModal === "function") {
    openQuickBtn.addEventListener("click", () => quickDialog.showModal());
  }

  // Print CV button
  const printBtn = document.getElementById("print-cv-btn");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      document.querySelectorAll("details.accordion-card").forEach((el) => {
        el.open = true;
      });
      window.print();
    });
  }

  // Filter training courses by category
  const filterButtons = document.querySelectorAll(".filter-btn");
  const courseItems = document.querySelectorAll("#courses-list > li");
  const coursesStatus = document.getElementById("courses-status");

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter ?? "all";
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      let visibleCount = 0;
      courseItems.forEach((item) => {
        const match = selected === "all" || item.dataset.category === selected;
        item.hidden = !match;
        if (match) visibleCount += 1;
      });

      if (coursesStatus) {
        coursesStatus.textContent =
          selected === "all"
            ? `عرض جميع الدورات التدريبية (${visibleCount} دورة)`
            : `عرض الدورات المطابقة للتخصص المحدد (${visibleCount} دورة)`;
      }
    });
  });

  // Copy contact details with polite screen-reader feedback
  const copyFeedback = document.getElementById("copy-feedback");
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      if (!text || !navigator.clipboard) return;
      try {
        await navigator.clipboard.writeText(text);
        const original = btn.textContent;
        btn.textContent = "تم النسخ";
        if (copyFeedback) {
          copyFeedback.textContent = `تم نسخ ${text} إلى الحافظة`;
        }
        setTimeout(() => {
          btn.textContent = original;
        }, 1800);
      } catch {
        if (copyFeedback) {
          copyFeedback.textContent = "تعذر النسخ التلقائي إلى الحافظة";
        }
      }
    });
  });

  // Scroll-reveal fallback only when native scroll-driven view() timeline isn't supported
  const supportsViewTimeline =
    typeof CSS !== "undefined" &&
    CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
  const prefersNoMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches === false;

  if (!supportsViewTimeline && prefersNoMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("has-reveal-fallback");
    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  }
})();
