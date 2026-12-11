/* ==========================================================================
   Neuro Orientación — Interactividad y Animaciones
   ========================================================================== */

(function () {
  "use strict";

  const config = window.NEURO_CONFIG || {};
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Hidratación desde js/config.js
     ------------------------------------------------------------------------ */
  function hydrateConfig() {
    document.querySelectorAll("[data-ig-link]").forEach((el) => {
      el.setAttribute("href", config.instagramUrl || "https://www.instagram.com/neuroorienta.team/");
    });

    document.querySelectorAll("[data-ig-handle]").forEach((el) => {
      el.textContent = config.instagramHandle || "@neuroorienta.team";
    });

    const waNumber = config.whatsappNumber || "18492060193";
    const defaultWaMsg = config.whatsappDefaultMessage || "Hola Neuro Orientación, me gustaría solicitar información.";
    const defaultWaUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(defaultWaMsg)}`;

    document.querySelectorAll("[data-wa-link]").forEach((el) => {
      el.setAttribute("href", defaultWaUrl);
    });

    document.querySelectorAll("[data-phone-display]").forEach((el) => {
      el.textContent = config.phoneDisplay || "849-206-0193";
    });

    if (config.mapsUrl) {
      document.querySelectorAll("[data-maps-link]").forEach((el) => {
        el.setAttribute("href", config.mapsUrl);
      });
    }

    if (config.address) {
      document.querySelectorAll("[data-address-text]").forEach((el) => {
        el.textContent = config.address;
      });
    }

    const addressEl = document.getElementById("contact-address");
    if (addressEl && config.address) addressEl.textContent = config.address;

    const scheduleEl = document.getElementById("contact-schedule");
    if (scheduleEl && config.schedule) scheduleEl.textContent = config.schedule;

    const phoneEl = document.getElementById("contact-phone");
    if (phoneEl && config.phoneDisplay) phoneEl.textContent = config.phoneDisplay;

    const yearEl = document.getElementById("current-year");
    if (yearEl) yearEl.textContent = new Date().getFullYear();
  }

  /* ------------------------------------------------------------------------
     2. Toast helper
     ------------------------------------------------------------------------ */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     3. Header sticky & Indicador deslizante de navegación
     ------------------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const navDesktop = document.querySelector(".nav-desktop");
  const navIndicator = document.getElementById("nav-indicator");
  const navLinks = Array.from(document.querySelectorAll(".nav-desktop .nav-link"));
  const mobileNavLinks = Array.from(document.querySelectorAll(".mobile-nav-link"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  function moveNavIndicator(targetLink) {
    if (!navIndicator || !navDesktop || !targetLink) return;
    const navRect = navDesktop.getBoundingClientRect();
    const linkRect = targetLink.getBoundingClientRect();
    if (navRect.width === 0 || linkRect.width === 0) return;

    const offsetLeft = linkRect.left - navRect.left - 5;
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translateX(${offsetLeft}px)`;
    navIndicator.style.opacity = "1";
  }

  function setActiveSection(id) {
    let activeLink = null;
    navLinks.forEach((link) => {
      const match = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", match);
      if (match) activeLink = link;
    });
    mobileNavLinks.forEach((link) => {
      const match = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", match);
    });
    if (activeLink) moveNavIndicator(activeLink);
  }

  function handleScroll() {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 20);
    }

    const scrollPosition = window.scrollY + 180;
    let currentId = sections[0]?.id || "inicio";

    for (const sec of sections) {
      if (sec.offsetTop <= scrollPosition) {
        currentId = sec.id;
      }
    }
    setActiveSection(currentId);
  }

  navLinks.forEach((link) => {
    link.addEventListener("mouseenter", () => moveNavIndicator(link));
  });

  if (navDesktop) {
    navDesktop.addEventListener("mouseleave", () => {
      const active = navDesktop.querySelector(".nav-link.active");
      if (active) moveNavIndicator(active);
    });
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  window.addEventListener("resize", () => {
    const active = navDesktop?.querySelector(".nav-link.active");
    if (active) moveNavIndicator(active);
    refreshAllSegmentedSliders();
  });

  /* ------------------------------------------------------------------------
     4. Menú móvil (Drawer con animación escalonada)
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const mobileClose = document.getElementById("mobile-close");
  const mobileBackdrop = document.getElementById("mobile-backdrop");

  function openMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.add("open");
    mobileDrawer.setAttribute("aria-hidden", "false");
    menuToggle?.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeMobileDrawer() {
    if (!mobileDrawer) return;
    mobileDrawer.classList.remove("open");
    mobileDrawer.setAttribute("aria-hidden", "true");
    menuToggle?.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  menuToggle?.addEventListener("click", openMobileDrawer);
  mobileClose?.addEventListener("click", closeMobileDrawer);
  mobileBackdrop?.addEventListener("click", closeMobileDrawer);
  mobileNavLinks.forEach((link) => link.addEventListener("click", closeMobileDrawer));

  /* ------------------------------------------------------------------------
     5. Controles Segmentados con Píldora Deslizante (Evaluaciones & Tarifas)
     ------------------------------------------------------------------------ */
  const segmentedControllers = [];

  function initSegmentedControl(container, onSelect) {
    if (!container) return;
    const slider = container.querySelector(".segment-slider");
    const buttons = Array.from(container.querySelectorAll(".segment-btn"));

    function positionSlider(btn) {
      if (!slider || !btn || window.innerWidth <= 640) return;
      const parentRect = container.getBoundingClientRect();
      const btnRect = btn.getBoundingClientRect();
      if (btnRect.width === 0) return;

      slider.style.width = `${btnRect.width}px`;
      slider.style.height = `${btnRect.height}px`;
      slider.style.transform = `translate(${btnRect.left - parentRect.left - 6}px, ${btnRect.top - parentRect.top - 6}px)`;
    }

    function activate(btn) {
      buttons.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", isActive ? "true" : "false");
      });
      positionSlider(btn);
      if (onSelect) onSelect(btn.dataset.target || btn.dataset.filter);
    }

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => activate(btn));
    });

    const initial = buttons.find((b) => b.classList.contains("active")) || buttons[0];
    if (initial) {
      requestAnimationFrame(() => positionSlider(initial));
    }

    segmentedControllers.push(() => {
      const active = buttons.find((b) => b.classList.contains("active"));
      if (active) positionSlider(active);
    });
  }

  function refreshAllSegmentedSliders() {
    segmentedControllers.forEach((fn) => fn());
  }

  // Filtro de Evaluaciones
  const evalCards = Array.from(document.querySelectorAll(".eval-card"));
  initSegmentedControl(document.getElementById("eval-filter-control"), (filter) => {
    let visibleIdx = 0;
    evalCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(" ");
      const show = filter === "todas" || categories.includes(filter);
      card.classList.toggle("is-hidden", !show);
      if (show) {
        card.classList.remove("is-filtering-in");
        void card.offsetWidth; // reflow para reiniciar animación
        card.style.animationDelay = `${Math.min(visibleIdx * 45, 280)}ms`;
        card.classList.add("is-filtering-in");
        visibleIdx++;
      }
    });
  });

  // Tabs de Tarifas
  const pricingPanels = Array.from(document.querySelectorAll(".pricing-panel"));
  initSegmentedControl(document.getElementById("pricing-tabs-control"), (targetId) => {
    pricingPanels.forEach((panel) => {
      const isMatch = panel.id === targetId;
      panel.classList.toggle("active", isMatch);
    });
  });

  /* ------------------------------------------------------------------------
     6. Modal de Detalle para Evaluaciones
     ------------------------------------------------------------------------ */
  const modalOverlay = document.getElementById("detail-modal");
  const modalClose = document.getElementById("modal-close");
  const modalBadge = document.getElementById("modal-badge");
  const modalTitle = document.getElementById("modal-title");
  const modalDesc = document.getElementById("modal-desc");
  const modalPrice = document.getElementById("modal-price");
  const modalCta = document.getElementById("modal-cta");

  function openDetailModal(card) {
    if (!modalOverlay) return;
    const title = card.dataset.title || card.querySelector("h3")?.textContent || "";
    const badge = card.dataset.badge || "";
    const desc = card.dataset.detail || card.querySelector("p")?.textContent || "";
    const price = card.dataset.price || "Consultar tarifa al agendar";

    if (modalBadge) modalBadge.textContent = badge;
    if (modalTitle) modalTitle.textContent = title;
    if (modalDesc) modalDesc.textContent = desc;
    if (modalPrice) modalPrice.textContent = price;
    if (modalCta) modalCta.dataset.service = `Evaluación: ${title}`;

    modalOverlay.classList.add("open");
    modalOverlay.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeDetailModal() {
    if (!modalOverlay) return;
    modalOverlay.classList.remove("open");
    modalOverlay.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  evalCards.forEach((card) => {
    card.addEventListener("click", () => openDetailModal(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openDetailModal(card);
      }
    });
  });

  modalClose?.addEventListener("click", closeDetailModal);
  modalOverlay?.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeDetailModal();
  });

  modalCta?.addEventListener("click", () => {
    const selectedService = modalCta.dataset.service || "Evaluación neuropsicológica";
    closeDetailModal();
    preselectContactService("Evaluación neuropsicológica", `Me gustaría recibir orientación sobre ${selectedService}.`);
  });

  /* ------------------------------------------------------------------------
     7. Micro-inclinación 3D en tarjetas de Terapias (hover táctil)
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion && window.matchMedia("(pointer: fine)").matches) {
    document.querySelectorAll(".therapy-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty("--rx", `${(-y * 5).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(x * 6).toFixed(2)}deg`);
      });

      card.addEventListener("mouseleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  // Botones "Consultar servicio" en tarjetas de terapia y modalidades
  document.querySelectorAll("[data-select-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const chipLabel = btn.dataset.selectService;
      const customNote = btn.dataset.selectNote || "";
      preselectContactService(chipLabel, customNote);
    });
  });

  /* ------------------------------------------------------------------------
     8. Explorador interactivo de zonas de Masaje Infantil
     ------------------------------------------------------------------------ */
  const areaChips = Array.from(document.querySelectorAll(".area-chip"));
  const areaFeedback = document.getElementById("area-feedback");

  areaChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      areaChips.forEach((c) => {
        c.classList.toggle("active", c === chip);
        c.setAttribute("aria-pressed", c === chip ? "true" : "false");
      });
      if (areaFeedback) {
        areaFeedback.style.opacity = "0";
        setTimeout(() => {
          areaFeedback.textContent = chip.dataset.desc || "";
          areaFeedback.style.opacity = "1";
        }, 140);
      }
    });
  });

  /* ------------------------------------------------------------------------
     9. Acordeón animado de Preguntas Frecuentes
     ------------------------------------------------------------------------ */
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  faqItems.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    trigger?.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");
      faqItems.forEach((other) => {
        other.classList.remove("open");
        other.querySelector(".faq-trigger")?.setAttribute("aria-expanded", "false");
      });
      if (!isOpen) {
        item.classList.add("open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ------------------------------------------------------------------------
     10. Formulario Interactivo de Contacto / Cita con Chips Animados
     ------------------------------------------------------------------------ */
  const serviceChips = Array.from(document.querySelectorAll(".option-chip"));
  const contactForm = document.getElementById("contact-form");
  const messageTextarea = document.getElementById("contact-message");
  const formResultBox = document.getElementById("form-result-box");
  const generatedMsgEl = document.getElementById("generated-message-preview");
  const copyMsgBtn = document.getElementById("copy-message-btn");
  const sendChannelBtn = document.getElementById("send-channel-btn");

  serviceChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      chip.classList.toggle("selected");
      chip.setAttribute("aria-pressed", chip.classList.contains("selected") ? "true" : "false");
    });
  });

  function preselectContactService(label, note) {
    serviceChips.forEach((chip) => {
      if (chip.dataset.value === label) {
        chip.classList.add("selected");
        chip.setAttribute("aria-pressed", "true");
      }
    });
    if (messageTextarea && note) {
      messageTextarea.value = note;
    }
    const contactSection = document.getElementById("contacto");
    contactSection?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    setTimeout(() => {
      document.getElementById("parent-name")?.focus();
    }, 550);
  }

  let latestMessageText = "";

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("parent-name")?.value.trim() || "";
    const age = document.getElementById("child-age")?.value.trim() || "";
    const notes = messageTextarea?.value.trim() || "";
    const selectedServices = serviceChips
      .filter((c) => c.classList.contains("selected"))
      .map((c) => c.dataset.value);

    const servicesText = selectedServices.length
      ? selectedServices.join(", ")
      : "Orientación general";

    latestMessageText = [
      `Hola Neuro Orientación, mi nombre es ${name}.`,
      `Me gustaría solicitar información / agendar una cita para: ${servicesText}.`,
      age ? `Edad o etapa: ${age}.` : "",
      notes ? `Comentario: ${notes}` : ""
    ]
      .filter(Boolean)
      .join(" ");

    if (generatedMsgEl) generatedMsgEl.textContent = latestMessageText;

    if (sendChannelBtn) {
      if (config.whatsappNumber) {
        const waUrl = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(latestMessageText)}`;
        sendChannelBtn.setAttribute("href", waUrl);
        sendChannelBtn.textContent = "Abrir en WhatsApp";
        sendChannelBtn.classList.remove("btn-instagram");
        sendChannelBtn.classList.add("btn-whatsapp");
        window.open(waUrl, "_blank", "noopener,noreferrer");
      } else {
        sendChannelBtn.setAttribute("href", config.instagramUrl || "https://www.instagram.com/neuroorienta.team/");
        sendChannelBtn.textContent = `Enviar por Instagram (${config.instagramHandle || "@neuroorienta.team"})`;
      }
    }

    if (formResultBox) {
      formResultBox.classList.add("visible");
      formResultBox.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "nearest" });
    }
    showToast(config.whatsappNumber ? "Abriendo WhatsApp con tu mensaje..." : "¡Mensaje listo para enviar a Neuro Orientación!");
  });

  copyMsgBtn?.addEventListener("click", async () => {
    if (!latestMessageText) return;
    try {
      await navigator.clipboard.writeText(latestMessageText);
      showToast("Mensaje copiado al portapapeles");
    } catch {
      showToast("Selecciona y copia el texto de arriba");
    }
  });

  /* ------------------------------------------------------------------------
     11. Animaciones de entrada al hacer scroll (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  /* ------------------------------------------------------------------------
     12. Tecla Escape para cerrar modales / menú
     ------------------------------------------------------------------------ */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeDetailModal();
      closeMobileDrawer();
    }
  });

  // Inicialización
  hydrateConfig();
  window.addEventListener("load", () => {
    handleScroll();
    refreshAllSegmentedSliders();
  });
  handleScroll();
})();
