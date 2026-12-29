(() => {
  // Compact Live Assignment Typing Preview
  const sampleText = [
    "public class LabAssignment {",
    "    public static void main(String[] args) {",
    '        System.out.println("Submitted via AutoTyper");',
    "    }",
    "}"
  ].join("\n");

  const BALANCED_GAP_MS = 45;
  const FAST_GAP_MS = 28;

  const typedPreviewEl = document.getElementById("simTypedText");
  const progressBarEl = document.getElementById("simProgressBar");
  const percentEl = document.getElementById("simPercent");
  const simToggleBtn = document.getElementById("simToggleBtn");
  const simResetBtn = document.getElementById("simResetBtn");
  const modeBalancedBtn = document.getElementById("modeBalancedBtn");
  const modeFastBtn = document.getElementById("modeFastBtn");

  let mode = "balanced";
  let index = 0;
  let running = true;
  let timerId = null;

  function updateSimulatorUI() {
    if (!typedPreviewEl || !progressBarEl || !percentEl || !simToggleBtn) return;
    const pct = Math.round((index / sampleText.length) * 100);
    typedPreviewEl.textContent = sampleText.slice(0, index);
    progressBarEl.style.width = `${pct}%`;
    percentEl.textContent = `${pct}%`;
    simToggleBtn.textContent =
      index >= sampleText.length ? "Replay" : running ? "Pause" : "Resume";
  }

  function scheduleNextKey() {
    if (timerId) {
      clearTimeout(timerId);
      timerId = null;
    }
    if (!running) return;

    if (index >= sampleText.length) {
      running = false;
      updateSimulatorUI();
      timerId = setTimeout(() => {
        index = 0;
        running = true;
        updateSimulatorUI();
        scheduleNextKey();
      }, 2200);
      return;
    }

    const delay = mode === "balanced" ? BALANCED_GAP_MS : FAST_GAP_MS;
    timerId = setTimeout(() => {
      index += 1;
      updateSimulatorUI();
      scheduleNextKey();
    }, delay);
  }

  function setMode(nextMode) {
    mode = nextMode;
    modeBalancedBtn?.classList.toggle("active", mode === "balanced");
    modeFastBtn?.classList.toggle("active", mode === "fast");
    modeBalancedBtn?.setAttribute("aria-pressed", String(mode === "balanced"));
    modeFastBtn?.setAttribute("aria-pressed", String(mode === "fast"));
    if (running) scheduleNextKey();
  }

  modeBalancedBtn?.addEventListener("click", () => setMode("balanced"));
  modeFastBtn?.addEventListener("click", () => setMode("fast"));

  simToggleBtn?.addEventListener("click", () => {
    if (index >= sampleText.length) {
      index = 0;
      running = true;
    } else {
      running = !running;
    }
    updateSimulatorUI();
    scheduleNextKey();
  });

  simResetBtn?.addEventListener("click", () => {
    index = 0;
    running = false;
    if (timerId) clearTimeout(timerId);
    updateSimulatorUI();
  });

  // Toast helper
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2400);
  }

  async function copyText(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        showToast(okMsg);
      } catch {
        showToast("Copy failed — copy link from address bar");
      }
      document.body.removeChild(ta);
    }
  }

  document.getElementById("sharePageBtn")?.addEventListener("click", async () => {
    const shareData = {
      title: "AutoTyper — Built by Charan",
      text: "100% safe & offline Bluetooth Phone-to-PC AutoTyper for assignments, labs, and text typing.",
      url: window.location.href,
    };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }
    copyText(window.location.href, "Page link copied");
  });

  // Fullscreen Screenshot Galleries (Quick Setup & Typing Issues)
  const GALLERIES = {
    setup: [
      {
        src: "How%20to%20use%20autotyper/img1.jpeg",
        caption: "Step 1: Open AutoTyper on your phone and tap Connect.",
      },
      {
        src: "How%20to%20use%20autotyper/img2.jpeg",
        caption: "Step 2: Select your laptop/PC from the Bluetooth device list.",
      },
      {
        src: "How%20to%20use%20autotyper/img3.jpeg",
        caption: "Step 3: Confirm your computer shows Connected at the top.",
      },
      {
        src: "How%20to%20use%20autotyper/img4.jpeg",
        caption: "Step 4: Paste or type the text you want to send.",
      },
      {
        src: "How%20to%20use%20autotyper/img5.jpeg",
        caption: "Step 5: Click inside a text field on your PC, then tap Send to PC.",
      },
      {
        src: "How%20to%20use%20autotyper/img6.jpeg",
        caption: "Step 6: Track live typing progress and remaining time.",
      },
      {
        src: "How%20to%20use%20autotyper/img7.jpeg",
        caption: "Step 7: Your text types directly on your PC automatically.",
      },
    ],
    issues: [
      {
        src: "Slow%20typing%20issues/img1.jpeg",
        caption: "Step 1: Open Quick Settings on Windows and click the Bluetooth arrow (>).",
      },
      {
        src: "Slow%20typing%20issues/img2.jpeg",
        caption: "Step 2: Scroll down and select More Bluetooth settings.",
      },
      {
        src: "Slow%20typing%20issues/img3.jpeg",
        caption: "Step 3: Remove previously paired devices and reconnect fresh for smooth speed.",
      },
    ],
  };

  const lightboxEl = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImage");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxCounter = document.getElementById("lightboxCounter");
  const lightboxDots = document.getElementById("lightboxDots");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");
  const lightboxClose = document.getElementById("lightboxClose");
  const tabSetup = document.getElementById("tabSetup");
  const tabIssues = document.getElementById("tabIssues");

  let activeGalleryKey = "setup";
  let currentSlideIndex = 0;
  let lastFocusedEl = null;

  function syncBodyScrollLock() {
    const modalOpen = downloadModal?.classList.contains("open");
    const lightboxOpen = lightboxEl && !lightboxEl.hidden;
    document.body.style.overflow = modalOpen || lightboxOpen ? "hidden" : "";
  }

  function preloadAdjacent(slides, idx) {
    if (slides.length <= 1) return;
    const nextUrl = slides[(idx + 1) % slides.length].src;
    const prevUrl = slides[(idx - 1 + slides.length) % slides.length].src;
    [nextUrl, prevUrl].forEach((url) => {
      const img = new Image();
      img.src = url;
    });
  }

  function renderLightbox() {
    const slides = GALLERIES[activeGalleryKey];
    if (!slides || !lightboxImg || !lightboxTitle || !lightboxCounter || !lightboxDots) return;

    const item = slides[currentSlideIndex];
    lightboxImg.src = item.src;
    lightboxImg.alt = item.caption;
    lightboxTitle.textContent = item.caption;
    lightboxCounter.textContent = `${currentSlideIndex + 1} / ${slides.length}`;

    tabSetup?.classList.toggle("active", activeGalleryKey === "setup");
    tabIssues?.classList.toggle("active", activeGalleryKey === "issues");

    lightboxDots.innerHTML = "";
    slides.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `lightbox-dot${idx === currentSlideIndex ? " active" : ""}`;
      dot.setAttribute("aria-label", `Go to slide ${idx + 1}`);
      dot.addEventListener("click", () => {
        currentSlideIndex = idx;
        renderLightbox();
      });
      lightboxDots.appendChild(dot);
    });

    preloadAdjacent(slides, currentSlideIndex);
  }

  function openGallery(galleryKey, startIndex = 0) {
    if (!GALLERIES[galleryKey] || !lightboxEl) return;
    lastFocusedEl = document.activeElement;
    activeGalleryKey = galleryKey;
    currentSlideIndex = startIndex;
    lightboxEl.hidden = false;
    syncBodyScrollLock();
    renderLightbox();
    lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!lightboxEl || lightboxEl.hidden) return;
    lightboxEl.hidden = true;
    syncBodyScrollLock();
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function stepSlide(delta) {
    const slides = GALLERIES[activeGalleryKey];
    if (!slides || slides.length === 0) return;
    currentSlideIndex = (currentSlideIndex + delta + slides.length) % slides.length;
    renderLightbox();
  }

  document.querySelectorAll("[data-open-gallery]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-open-gallery");
      if (key) openGallery(key, 0);
    });
  });

  document.querySelectorAll("[data-switch-gallery]").forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-switch-gallery");
      if (key && GALLERIES[key]) {
        activeGalleryKey = key;
        currentSlideIndex = 0;
        renderLightbox();
      }
    });
  });

  lightboxPrev?.addEventListener("click", () => stepSlide(-1));
  lightboxNext?.addEventListener("click", () => stepSlide(1));
  lightboxClose?.addEventListener("click", closeLightbox);

  lightboxEl?.addEventListener("click", (e) => {
    if (e.target === lightboxEl || e.target.classList.contains("lightbox-stage") || e.target.classList.contains("lightbox-frame")) {
      closeLightbox();
    }
  });

  // Mobile swipe navigation inside fullscreen viewer
  let touchStartX = 0;
  let touchStartY = 0;
  lightboxEl?.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  lightboxEl?.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
        stepSlide(dx < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  // Download modal
  const downloadModal = document.getElementById("downloadModal");
  const closeModalBtn = document.getElementById("closeModalBtn");
  const openGuideFromModal = document.getElementById("openGuideFromModal");

  function openDownloadModal() {
    if (!downloadModal) return;
    downloadModal.classList.add("open");
    syncBodyScrollLock();
    closeModalBtn?.focus();
  }

  function closeDownloadModal() {
    if (!downloadModal) return;
    downloadModal.classList.remove("open");
    syncBodyScrollLock();
  }

  document.querySelectorAll("[data-apk-download]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      setTimeout(openDownloadModal, 180);
    });
  });

  openGuideFromModal?.addEventListener("click", () => {
    closeDownloadModal();
    openGallery("setup", 0);
  });

  closeModalBtn?.addEventListener("click", closeDownloadModal);
  downloadModal?.addEventListener("click", (e) => {
    if (e.target === downloadModal) closeDownloadModal();
  });

  // Global keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (lightboxEl && !lightboxEl.hidden) {
      if (e.key === "Escape") {
        closeLightbox();
      } else if (e.key === "ArrowLeft") {
        stepSlide(-1);
      } else if (e.key === "ArrowRight") {
        stepSlide(1);
      }
      return;
    }

    if (e.key === "Escape" && downloadModal?.classList.contains("open")) {
      closeDownloadModal();
    }
  });

  updateSimulatorUI();
  scheduleNextKey();
})();
