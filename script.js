document.addEventListener("DOMContentLoaded", () => {
  // Footer ili
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Sürüşdükcə dolan yuxarı xətt, navbar kölgəsi və 3D Scanner hərəkəti
  const progressBar = document.getElementById("scroll-progress");
  const navbar = document.getElementById("navbar");
  const scanViewport = document.getElementById("scan-viewport");
  const scanLens = document.getElementById("scan-lens");
  const scanReadout = document.getElementById("scan-readout");
  const lensLabel = document.getElementById("lens-label");
  const scanInnerPanel = document.getElementById("scan-inner-panel");
  const scanBeam = document.getElementById("scan-beam");

  function updateScrollEffects() {
    const scrollTop = window.scrollY;

    if (navbar) {
      navbar.classList.toggle("scrolled", scrollTop > 12);
    }

    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    }

    // Sürüşdükcə linzanın yaxınlaşması, dönməsi və içinə girməsi
    if (scanViewport && scanLens) {
      const rect = scanViewport.getBoundingClientRect();
      const winH = window.innerHeight;

      // 0 -> 1 arası keçid irəliləyişi
      const rawProgress = (winH - rect.top) / (winH + rect.height * 0.45);
      const p = Math.min(1, Math.max(0, rawProgress));

      const scale = 0.82 + p * 1.45; // 0.82x-dən 2.27x-ə yaxınlaşır
      const rotate = p * 140; // dərəcə dönüş
      const translateY = (0.5 - p) * 28;
      const lensOpacity = p > 0.72 ? Math.max(0.18, 1 - (p - 0.72) * 2.8) : 1;

      scanLens.style.transform = `translate3d(0, ${translateY.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rotate.toFixed(1)}deg)`;
      scanLens.style.opacity = lensOpacity.toFixed(2);

      // Skan şüasının yuxarı-aşağı hərəkəti
      if (scanBeam) {
        const beamY = 22 + ((Math.sin(p * Math.PI * 3) + 1) * 0.5) * 36;
        scanBeam.setAttribute("y1", beamY.toFixed(1));
        scanBeam.setAttribute("y2", beamY.toFixed(1));
      }

      const depthPct = Math.round(p * 100);
      if (scanReadout) {
        const stateText = p < 0.25 ? "STANDBY" : p < 0.68 ? "CAPTURING MESH" : "SUITE ENTERED";
        scanReadout.textContent = `SCAN DEPTH: ${depthPct}% · ${stateText}`;
      }

      if (lensLabel) {
        lensLabel.textContent = p < 0.45 ? "ALIGNING OPTICS" : p < 0.75 ? "SCANNING" : "INSIDE";
      }

      if (scanInnerPanel) {
        scanInnerPanel.classList.toggle("is-entered", p >= 0.52);
      }
    }
  }

  window.addEventListener("scroll", updateScrollEffects, { passive: true });
  window.addEventListener("resize", updateScrollEffects, { passive: true });
  updateScrollEffects();

  // Mobil menyu
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  // Sürüşdürdükcə bölmə elementlərinin gəlməsi
  const revealItems = document.querySelectorAll(".reveal");

  function showElement(el) {
    const delay = Number(el.dataset.delay || 0);
    setTimeout(() => {
      el.classList.add("is-visible");
    }, delay);
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            showElement(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach(showElement);
  }

  // Xidmətlər üzrə filter
  const tabButtons = document.querySelectorAll(".tab-btn");
  const treatmentCards = document.querySelectorAll("#treatments-grid .card");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      treatmentCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
        if (match) card.classList.add("is-visible");
      });
    });
  });

  // Kartdakı "Book →" basılanda formadakı xidməti avtomatik seçmək
  const serviceSelect = document.getElementById("patient-service");
  document.querySelectorAll("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      if (serviceSelect) serviceSelect.value = link.dataset.service;
    });
  });

  // Randevu forması və WhatsApp ötürməsi
  const bookingForm = document.getElementById("booking-form");
  const whatsappBtn = document.getElementById("whatsapp-send");
  const feedbackEl = document.getElementById("form-feedback");

  function getFormData() {
    return {
      name: document.getElementById("patient-name")?.value.trim() || "",
      phone: document.getElementById("patient-phone")?.value.trim() || "",
      service: document.getElementById("patient-service")?.value || "",
      branch: document.getElementById("patient-branch")?.value || "",
      notes: document.getElementById("patient-notes")?.value.trim() || ""
    };
  }

  if (bookingForm && feedbackEl) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = getFormData();
      if (!data.name || !data.phone) {
        feedbackEl.textContent = "Please enter your name and phone number.";
        return;
      }
      feedbackEl.textContent = `Request noted for ${data.name} (${data.service} — ${data.branch}). Our team will confirm shortly.`;
      bookingForm.reset();
    });
  }

  if (whatsappBtn && feedbackEl) {
    whatsappBtn.addEventListener("click", () => {
      const data = getFormData();
      if (!data.name || !data.phone) {
        feedbackEl.textContent = "Please enter your name and phone/WhatsApp number first.";
        return;
      }

      const clinicWhatsApp = "97140000000";
      const text =
        `Hello Aura Dental Dubai, I would like to book an appointment:\n` +
        `Name: ${data.name}\n` +
        `Phone: ${data.phone}\n` +
        `Treatment: ${data.service}\n` +
        `Branch: ${data.branch}` +
        (data.notes ? `\nNotes: ${data.notes}` : "");

      const url = `https://wa.me/${clinicWhatsApp}?text=${encodeURIComponent(text)}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }
});