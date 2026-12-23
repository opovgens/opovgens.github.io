/* ==========================================================================
   Opovgens Agrofoods LTD — Client-side Interactivity
   ========================================================================== */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "2347053941767";
  const EMAIL_ADDRESS = "opovgen@gmail.com";

  // 1. Sticky Header Scroll State
  const header = document.getElementById("site-header");
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // 2. Mobile Navigation Drawer
  const navToggle = document.getElementById("nav-toggle");
  const mobileNav = document.getElementById("mobile-nav");

  const setMobileMenu = (open) => {
    if (!navToggle || !mobileNav) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileNav.setAttribute("aria-hidden", String(!open));
    mobileNav.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  };

  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", () => {
      const isOpen = mobileNav.classList.contains("is-open");
      setMobileMenu(!isOpen);
    });

    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMobileMenu(false));
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileNav.classList.contains("is-open")) {
        setMobileMenu(false);
      }
    });
  }

  // 3. Product Catalog Filtering & Search
  const filterTabs = document.querySelectorAll(".filter-tab");
  const searchInput = document.getElementById("product-search");
  const productRows = Array.from(document.querySelectorAll(".product-row"));
  const catalogEmpty = document.getElementById("catalog-empty");
  let activeCategory = "all";

  // Sync live item count in "All" tab
  const allTab = document.querySelector('.filter-tab[data-filter="all"]');
  if (allTab) {
    allTab.textContent = `All (${productRows.length})`;
  }

  const applyCatalogFilter = () => {
    const query = (searchInput ? searchInput.value : "").trim().toLowerCase();
    let visibleCount = 0;

    productRows.forEach((row) => {
      const category = row.getAttribute("data-category") || "";
      const name = (row.getAttribute("data-name") || "").toLowerCase();
      const text = (row.textContent || "").toLowerCase();

      const matchesCategory = activeCategory === "all" || category === activeCategory;
      const matchesQuery = !query || name.includes(query) || text.includes(query);
      const isVisible = matchesCategory && matchesQuery;

      row.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (catalogEmpty) {
      catalogEmpty.hidden = visibleCount > 0;
    }
  };

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      filterTabs.forEach((t) => {
        t.classList.remove("is-active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");
      activeCategory = tab.getAttribute("data-filter") || "all";
      applyCatalogFilter();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", applyCatalogFilter);
  }

  // 4. Pre-fill Inquiry Form from Services & Products
  const inquirySection = document.getElementById("contact");
  const serviceSelect = document.getElementById("inq-service");
  const messageInput = document.getElementById("inq-message");
  const nameInput = document.getElementById("inq-name");

  const jumpToInquiry = (serviceValue, noteText) => {
    if (serviceSelect && serviceValue) {
      const hasOption = Array.from(serviceSelect.options).some(
        (opt) => opt.value === serviceValue
      );
      if (hasOption) serviceSelect.value = serviceValue;
    }
    if (messageInput && noteText) {
      messageInput.value = noteText;
    }
    if (inquirySection) {
      inquirySection.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => {
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, 450);
    }
  };

  document.querySelectorAll(".js-select-service").forEach((btn) => {
    btn.addEventListener("click", () => {
      const service = btn.getAttribute("data-service") || "Custom Food Dehydration";
      const note = btn.getAttribute("data-note") || "";
      jumpToInquiry(service, note);
    });
  });

  document.querySelectorAll(".js-inquire-product").forEach((btn) => {
    btn.addEventListener("click", () => {
      const product = btn.getAttribute("data-product") || "a product";
      jumpToInquiry(
        "Retail Product Order",
        `Hello, I would like to inquire about ordering: ${product}.\nQuantity: `
      );
    });
  });

  // 5. Accessible FAQ Accordion
  const faqTriggers = document.querySelectorAll(".faq-trigger");
  faqTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const expanded = trigger.getAttribute("aria-expanded") === "true";
      const panelId = trigger.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;

      // Close sibling items for clean editorial rhythm
      faqTriggers.forEach((other) => {
        if (other === trigger) return;
        other.setAttribute("aria-expanded", "false");
        const otherPanel = document.getElementById(other.getAttribute("aria-controls") || "");
        if (otherPanel) otherPanel.style.maxHeight = "0px";
      });

      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) {
        panel.style.maxHeight = !expanded ? `${panel.scrollHeight}px` : "0px";
      }
    });
  });

  // 6. Inquiry Form Validation + WhatsApp Dispatch + Copy Summary
  const form = document.getElementById("inquiry-form");
  const phoneInput = document.getElementById("inq-phone");
  const locationInput = document.getElementById("inq-location");
  const copyBtn = document.getElementById("inq-copy-btn");
  const successBox = document.getElementById("form-success");
  const successSummary = document.getElementById("form-success-summary");
  const whatsappLink = document.getElementById("form-whatsapp-link");

  const setError = (id, message) => {
    const el = document.getElementById(id);
    if (el) el.textContent = message;
  };

  const buildInquiryText = () => {
    const name = (nameInput?.value || "").trim();
    const phone = (phoneInput?.value || "").trim();
    const service = (serviceSelect?.value || "").trim();
    const location = (locationInput?.value || "").trim() || "Not specified";
    const details = (messageInput?.value || "").trim();

    return [
      "Hello Opovgens Agrofoods LTD,",
      "",
      `*Inquiry Type:* ${service}`,
      `*Name:* ${name}`,
      `*Phone/WhatsApp:* ${phone}`,
      `*Delivery Location:* ${location}`,
      `*Details:* ${details}`,
    ].join("\n");
  };

  const validateForm = () => {
    let valid = true;
    const name = (nameInput?.value || "").trim();
    const phone = (phoneInput?.value || "").trim();
    const details = (messageInput?.value || "").trim();

    if (name.length < 2) {
      setError("err-name", "Please enter your name.");
      valid = false;
    } else {
      setError("err-name", "");
    }

    if (phone.replace(/\D/g, "").length < 8) {
      setError("err-phone", "Please enter a valid phone or WhatsApp number.");
      valid = false;
    } else {
      setError("err-phone", "");
    }

    if (details.length < 6) {
      setError("err-message", "Please share a brief note about what you need.");
      valid = false;
    } else {
      setError("err-message", "");
    }

    return valid;
  };

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!validateForm()) return;

      const text = buildInquiryText();
      const plainText = text.replace(/\*/g, "");
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      const emailSubject = `${serviceSelect.value} Inquiry — ${nameInput.value.trim()}`;
      const mailtoUrl = `mailto:${EMAIL_ADDRESS}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(plainText)}`;
      const emailLink = document.getElementById("form-email-link");

      if (successSummary) {
        successSummary.textContent = `Thank you, ${nameInput.value.trim()}. Your ${serviceSelect.value.toLowerCase()} inquiry is ready to send via WhatsApp (0705 394 1767) or email (${EMAIL_ADDRESS}).`;
      }
      if (whatsappLink) {
        whatsappLink.setAttribute("href", waUrl);
      }
      if (emailLink) {
        emailLink.setAttribute("href", mailtoUrl);
      }
      if (successBox) {
        successBox.classList.add("is-visible");
        successBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      if (!validateForm()) return;
      const plain = buildInquiryText().replace(/\*/g, "");
      try {
        await navigator.clipboard.writeText(plain);
        const orig = copyBtn.textContent;
        copyBtn.textContent = "Copied!";
        window.setTimeout(() => {
          copyBtn.textContent = orig;
        }, 2000);
      } catch {
        // Fallback silently if clipboard API is unavailable
        if (successSummary) {
          successSummary.textContent = plain;
          successBox?.classList.add("is-visible");
        }
      }
    });
  }

  // 7. Gentle Scroll Reveal
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealItems.length > 0) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }
})();
