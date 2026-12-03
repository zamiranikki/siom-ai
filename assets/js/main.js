/* =========================================================
   SIOM AI Solutions: shared site behavior
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Mobile nav toggle ---------- */
  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", navLinks.classList.contains("open"));
    });
    document.querySelectorAll(".has-dropdown > a").forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        if (window.innerWidth <= 760) {
          e.preventDefault();
          trigger.parentElement.classList.toggle("open");
        }
      });
    });
    navLinks.querySelectorAll("a:not(.has-dropdown > a)").forEach((a) => {
      a.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  /* ---------- Sticky header shadow on scroll ---------- */
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Active nav link based on current page ---------- */
  const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll(".nav-links a, .dropdown a").forEach((a) => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    if (href === current || (current === "" && href === "index.html")) {
      a.classList.add("active");
    }
  });

  /* ---------- Reveal-on-scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  /* ---------- FAQ / accordion ---------- */
  document.querySelectorAll(".accordion-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const item = trigger.closest(".accordion-item");
      const panel = item.querySelector(".accordion-panel");
      const isOpen = item.classList.contains("open");

      item.parentElement.querySelectorAll(".accordion-item.open").forEach((openItem) => {
        if (openItem !== item) {
          openItem.classList.remove("open");
          openItem.querySelector(".accordion-panel").style.maxHeight = null;
        }
      });

      item.classList.toggle("open", !isOpen);
      panel.style.maxHeight = !isOpen ? panel.scrollHeight + "px" : null;
    });
  });

  /* ---------- Lightbox (org chart, etc.) ---------- */
  const overlay = document.querySelector(".lightbox-overlay");
  if (overlay) {
    const overlayImg = overlay.querySelector("img");
    document.querySelectorAll("[data-lightbox]").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        overlayImg.src = trigger.getAttribute("data-lightbox");
        overlayImg.alt = trigger.getAttribute("data-lightbox-alt") || "";
        overlay.classList.add("open");
      });
    });
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay || e.target.classList.contains("lightbox-close")) {
        overlay.classList.remove("open");
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") overlay.classList.remove("open");
    });
  }

  /* ---------- Generic form validation + success state ---------- */
  function isValidEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }
  function isValidPhone(v) { return /^[+]?[\d\s\-().]{7,18}$/.test(v.trim()); }

  document.querySelectorAll("form[data-validate]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let valid = true;

      form.querySelectorAll(".field[data-required], .field[data-type]").forEach((field) => {
        const input = field.querySelector("input, select, textarea");
        if (!input) return;
        const val = input.value.trim();
        let fieldValid = true;

        if (field.hasAttribute("data-required") && input.type !== "checkbox" && !val) fieldValid = false;
        if (field.hasAttribute("data-required") && input.type === "checkbox" && !input.checked) fieldValid = false;
        if (val && field.dataset.type === "email" && !isValidEmail(val)) fieldValid = false;
        if (val && field.dataset.type === "phone" && !isValidPhone(val)) fieldValid = false;

        field.classList.toggle("has-error", !fieldValid);
        if (!fieldValid) valid = false;
      });

      if (!valid) return;

      const successEl = form.parentElement.querySelector(".form-success");
      const errorEl = form.parentElement.querySelector(".form-error");
      const submitBtn = form.querySelector('button[type="submit"]');
      if (errorEl) errorEl.classList.remove("show");
      if (submitBtn) { submitBtn.disabled = true; submitBtn.dataset.originalText = submitBtn.dataset.originalText || submitBtn.textContent; submitBtn.textContent = "Sending..."; }

      try {
        const response = await fetch(form.action, {
          method: "POST",
          body: new FormData(form),
          headers: { Accept: "application/json" }
        });
        if (!response.ok) throw new Error("Form submission failed");
        form.style.display = "none";
        if (successEl) successEl.classList.add("show");
        form.reset();
      } catch (err) {
        if (errorEl) errorEl.classList.add("show");
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = submitBtn.dataset.originalText; }
      }
    });
  });
})();
