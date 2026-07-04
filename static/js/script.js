// ==========================================================================
// ChurnGuard AI — script.js
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  initAOS();
  initStatCounters();
  initPredictForm();
  initResultGauge();
  initFooterYear();
});

// --------------------------------------------------------------------------
// AOS (Animate On Scroll) init
// --------------------------------------------------------------------------
function initAOS() {
  if (typeof AOS !== "undefined") {
    AOS.init({
      duration: 700,
      easing: "ease-out-cubic",
      once: true,
      offset: 60,
    });
  }
}

// --------------------------------------------------------------------------
// Animated stat counters (index page — #stats section)
// --------------------------------------------------------------------------
function initStatCounters() {
  const counters = document.querySelectorAll(".stat-counter");
  if (!counters.length) return;

  const animateCounter = (el) => {
    const target = parseInt(el.dataset.target, 10) || 0;
    const duration = 1600;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out-cubic
      const value = Math.round(target * eased);
      el.textContent = value.toLocaleString();
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  counters.forEach((counter) => observer.observe(counter));
}

// --------------------------------------------------------------------------
// Prediction form — client-side validation + loading state
// --------------------------------------------------------------------------
function initPredictForm() {
  const form = document.getElementById("churnForm");
  if (!form) return;

  const btn = document.getElementById("predictBtn");
  const btnText = btn.querySelector(".btn-text");
  const btnLoading = btn.querySelector(".btn-loading");

  form.addEventListener("submit", (e) => {
    if (!form.checkValidity()) {
      e.preventDefault();
      e.stopPropagation();
      form.classList.add("was-validated");

      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid) {
        firstInvalid.scrollIntoView({ behavior: "smooth", block: "center" });
        firstInvalid.focus({ preventScroll: true });
      }
      return;
    }

    // Valid — show loading state while the request is in flight
    btn.disabled = true;
    btnText.classList.add("d-none");
    btnLoading.classList.remove("d-none");
  });
}

// --------------------------------------------------------------------------
// Result page — animate the circular churn-probability gauge
// --------------------------------------------------------------------------
function initResultGauge() {
  const gauge = document.querySelector(".result-gauge");
  const circle = document.querySelector("[data-gauge-circle]");
  if (!gauge || !circle) return;

  const probability = parseFloat(gauge.dataset.probability);
  const clamped = Number.isFinite(probability) ? Math.min(Math.max(probability, 0), 1) : 0;

  const circumference = 2 * Math.PI * 60; // r = 60, matches the SVG circle
  circle.style.strokeDasharray = `${circumference}`;
  circle.style.strokeDashoffset = `${circumference}`; // start empty

  // Animate to the actual value after a short delay so the transition is visible
  requestAnimationFrame(() => {
    setTimeout(() => {
      const offset = circumference - circumference * clamped;
      circle.style.strokeDashoffset = `${offset}`;
    }, 200);
  });
}

// --------------------------------------------------------------------------
// Footer year
// --------------------------------------------------------------------------
function initFooterYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}