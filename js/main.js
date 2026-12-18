/**
 * ============================================================================
 * CONTROLADOR PRINCIPAL DE LA APLICACIÓN (main.js)
 * ============================================================================
 */

import { BOOK_CONFIG } from "./data/bookData.js";
import { AudioEngine } from "./audioEngine.js";
import { BookEngine } from "./bookEngine.js";
import { GestureHandler } from "./gestureHandler.js";

const STORAGE_KEYS = {
  theme: "libroBase_theme",
  bookmark: "libroBase_bookmark"
};

const THEMES = [
  { id: "ivory", label: "Modo Papel Marfil" },
  { id: "sepia", label: "Modo Sepia Clásico" },
  { id: "night", label: "Modo Noche" }
];

const dom = {
  headerTitle: document.getElementById("headerBookTitle"),
  bookStage: document.getElementById("bookStage"),
  bookWrapper: document.getElementById("bookWrapper"),
  book3d: document.getElementById("book3d"),
  bookRibbon: document.getElementById("bookRibbon"),
  mobileSlot: document.getElementById("mobilePageSlot"),

  btnPrev: document.getElementById("btnPrevPage"),
  btnNext: document.getElementById("btnNextPage"),
  btnToc: document.getElementById("btnToc"),
  btnCloseToc: document.getElementById("btnCloseToc"),
  tocDrawer: document.getElementById("tocDrawer"),
  tocBackdrop: document.getElementById("tocBackdrop"),
  tocList: document.getElementById("tocList"),

  btnBookmark: document.getElementById("btnBookmark"),
  bookmarkJumpBox: document.getElementById("bookmarkJumpBox"),
  btnJumpBookmark: document.getElementById("btnJumpBookmark"),
  bookmarkSavedLabel: document.getElementById("bookmarkSavedLabel"),

  btnTheme: document.getElementById("btnTheme"),
  btnFullscreen: document.getElementById("btnFullscreen"),

  btnAudioPanel: document.getElementById("btnAudioPanel"),
  audioPopover: document.getElementById("audioPopover"),
  btnMuteAll: document.getElementById("btnMuteAll"),
  rangeSfx: document.getElementById("rangeSfx"),
  btnAmbientToggle: document.getElementById("btnAmbientToggle"),
  rangeAmbient: document.getElementById("rangeAmbient"),
  audioStatusText: document.getElementById("audioStatusText"),

  pageCounter: document.getElementById("pageCounter"),
  progressFill: document.getElementById("progressFill"),
  pageScrubber: document.getElementById("pageScrubber"),

  lightboxModal: document.getElementById("lightboxModal"),
  btnCloseLightbox: document.getElementById("btnCloseLightbox"),
  lightboxMedia: document.getElementById("lightboxMedia"),
  lightboxCaption: document.getElementById("lightboxCaption"),

  toastNotice: document.getElementById("toastNotice")
};

let toastTimer = null;
let lastState = null;

function showToast(message) {
  dom.toastNotice.textContent = message;
  dom.toastNotice.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toastNotice.classList.remove("is-visible");
  }, 2300);
}

// 1. Título y tema guardado
document.title = BOOK_CONFIG.title;
dom.headerTitle.textContent = BOOK_CONFIG.title;

const savedTheme = localStorage.getItem(STORAGE_KEYS.theme) || BOOK_CONFIG.defaultTheme || "ivory";
let currentThemeIdx = Math.max(0, THEMES.findIndex((t) => t.id === savedTheme));
document.body.dataset.theme = THEMES[currentThemeIdx].id;

// 2. Motor de Sonido
const audioEngine = new AudioEngine(BOOK_CONFIG.audio, (statusMsg) => {
  dom.audioStatusText.textContent = statusMsg;
});

// 3. Lightbox
function openLightbox(mediaHtml, caption) {
  dom.lightboxMedia.innerHTML = mediaHtml;
  dom.lightboxCaption.textContent = caption || "";
  dom.lightboxModal.hidden = false;
}

function closeLightbox() {
  dom.lightboxModal.hidden = true;
  dom.lightboxMedia.innerHTML = "";
}

// 4. Marcapáginas (numeración real 1..14)
function getSavedBookmark() {
  const raw = localStorage.getItem(STORAGE_KEYS.bookmark);
  return raw !== null ? Number(raw) : null;
}

function syncBookmarkUI(visiblePages = []) {
  const saved = getSavedBookmark();
  const hasBookmark = saved !== null && !Number.isNaN(saved);

  dom.bookmarkJumpBox.hidden = !hasBookmark;
  if (hasBookmark) {
    const label = saved === 0 ? "Portada" : `Pág. ${String(saved + 1).padStart(2, "0")}`;
    dom.bookmarkSavedLabel.textContent = label;
  }

  const isViewingBookmarked = hasBookmark && visiblePages.includes(saved);
  dom.btnBookmark.classList.toggle("is-active", isViewingBookmarked);
  dom.bookRibbon.classList.toggle("is-visible", isViewingBookmarked);
}

// 5. Índice lateral sincronizado con el número real de hoja
function buildTocList() {
  dom.tocList.innerHTML = "";
  const total = BOOK_CONFIG.pages.length;

  BOOK_CONFIG.pages.forEach((page, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "toc-item";
    btn.dataset.pageIndex = String(idx);

    const pageTag = idx === 0
      ? "Portada"
      : idx === total - 1
        ? "Cierre"
        : `Pág. ${String(idx + 1).padStart(2, "0")}`;

    btn.innerHTML = `
      <div>
        <span class="toc-item-title">${page.tocTitle || page.title || `Página ${idx + 1}`}</span>
        ${page.tocSubtitle ? `<span class="toc-item-sub">${page.tocSubtitle}</span>` : ""}
      </div>
      <span class="toc-item-page">${pageTag}</span>
    `;

    btn.addEventListener("click", () => {
      bookEngine.goToPage(idx);
      closeToc();
    });

    dom.tocList.appendChild(btn);
  });
}

function openToc() {
  audioEngine.playUiClick();
  dom.tocBackdrop.hidden = false;
  dom.tocDrawer.classList.add("is-open");
  dom.tocDrawer.setAttribute("aria-hidden", "false");
}

function closeToc() {
  dom.tocBackdrop.hidden = true;
  dom.tocDrawer.classList.remove("is-open");
  dom.tocDrawer.setAttribute("aria-hidden", "true");
}

// 6. Motor del Libro 3D
const bookEngine = new BookEngine({
  config: BOOK_CONFIG,
  book3dEl: dom.book3d,
  wrapperEl: dom.bookWrapper,
  mobileSlotEl: dom.mobileSlot,
  audioEngine,
  onOpenLightbox: openLightbox,
  onStateChange: (state) => {
    lastState = state;

    dom.btnPrev.disabled = !state.canPrev;
    dom.btnNext.disabled = !state.canNext;

    dom.pageScrubber.max = String(state.maxStep);
    dom.pageScrubber.value = String(state.currentStep);
    const pct = state.maxStep > 0 ? (state.currentStep / state.maxStep) * 100 : 0;
    dom.progressFill.style.width = `${pct}%`;

    const totalPages = BOOK_CONFIG.pages.length;
    if (state.visiblePages.length === 1) {
      const p = state.visiblePages[0];
      dom.pageCounter.textContent = p === 0
        ? `Portada (1 de ${totalPages})`
        : p === totalPages - 1
          ? `Contraportada (${totalPages} de ${totalPages})`
          : `Página ${p + 1} de ${totalPages}`;
    } else {
      dom.pageCounter.textContent = `Páginas ${state.visiblePages[0] + 1} – ${state.visiblePages[1] + 1} de ${totalPages}`;
    }

    dom.tocList.querySelectorAll(".toc-item").forEach((item) => {
      const idx = Number(item.dataset.pageIndex);
      item.classList.toggle("is-current", state.visiblePages.includes(idx));
    });

    syncBookmarkUI(state.visiblePages);
  }
});

buildTocList();
bookEngine.emitState();

// 7. Gestos táctiles y arrastre
new GestureHandler(dom.bookStage, {
  onNext: () => bookEngine.next(),
  onPrev: () => bookEngine.prev()
});

// 8. Eventos de controles UI
dom.btnPrev.addEventListener("click", () => bookEngine.prev());
dom.btnNext.addEventListener("click", () => bookEngine.next());

dom.btnToc.addEventListener("click", openToc);
dom.btnCloseToc.addEventListener("click", closeToc);
dom.tocBackdrop.addEventListener("click", closeToc);

dom.btnBookmark.addEventListener("click", () => {
  audioEngine.playUiClick();
  const current = lastState ? lastState.primaryPage : 0;
  const saved = getSavedBookmark();

  if (saved !== null && lastState?.visiblePages.includes(saved)) {
    localStorage.removeItem(STORAGE_KEYS.bookmark);
    showToast("Marcapáginas retirado");
  } else {
    localStorage.setItem(STORAGE_KEYS.bookmark, String(current));
    showToast(current === 0 ? "Marcapáginas guardado en Portada" : `Marcapáginas guardado en Pág. ${String(current + 1).padStart(2, "0")}`);
  }
  syncBookmarkUI(lastState?.visiblePages || []);
});

dom.btnJumpBookmark.addEventListener("click", () => {
  const saved = getSavedBookmark();
  if (saved !== null) {
    bookEngine.goToPage(saved);
    closeToc();
  }
});

dom.btnTheme.addEventListener("click", () => {
  audioEngine.playUiClick();
  currentThemeIdx = (currentThemeIdx + 1) % THEMES.length;
  const nextTheme = THEMES[currentThemeIdx];
  document.body.dataset.theme = nextTheme.id;
  localStorage.setItem(STORAGE_KEYS.theme, nextTheme.id);
  showToast(nextTheme.label);
});

dom.btnFullscreen.addEventListener("click", () => {
  audioEngine.playUiClick();
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else {
    document.exitFullscreen?.().catch(() => {});
  }
});

// Panel de audio
dom.btnAudioPanel.addEventListener("click", (e) => {
  e.stopPropagation();
  audioEngine.unlock();
  dom.audioPopover.hidden = !dom.audioPopover.hidden;
  dom.btnAudioPanel.classList.toggle("is-active", !dom.audioPopover.hidden);
});

document.addEventListener("click", (e) => {
  if (!dom.audioPopover.hidden && !e.target.closest(".audio-control-wrap")) {
    dom.audioPopover.hidden = true;
    dom.btnAudioPanel.classList.remove("is-active");
  }
});

dom.btnMuteAll.addEventListener("click", () => {
  const nextMuted = !audioEngine.isMuted;
  audioEngine.setMuted(nextMuted);
  dom.btnMuteAll.textContent = nextMuted ? "Silencio" : "Activo";
  dom.btnMuteAll.classList.toggle("is-muted", nextMuted);
});

dom.rangeSfx.addEventListener("input", (e) => {
  audioEngine.setSfxVolume(Number(e.target.value) / 100);
});

dom.btnAmbientToggle.addEventListener("click", () => {
  const isPlaying = audioEngine.toggleAmbient();
  dom.btnAmbientToggle.textContent = isPlaying ? "Pausar" : "Reproducir";
  dom.btnAmbientToggle.classList.toggle("secondary", !isPlaying);
  showToast(isPlaying ? "Atmósfera ambiental activada" : "Atmósfera ambiental pausada");
});

dom.rangeAmbient.addEventListener("input", (e) => {
  audioEngine.setAmbientVolume(Number(e.target.value) / 100);
});

// Barra de progreso interactiva
dom.pageScrubber.addEventListener("input", (e) => {
  const val = Number(e.target.value);
  if (bookEngine.isMobile) {
    bookEngine.goToPage(val);
  } else {
    bookEngine.goToSheet(val);
  }
});

// Lightbox
dom.btnCloseLightbox.addEventListener("click", closeLightbox);
dom.lightboxModal.addEventListener("click", (e) => {
  if (e.target === dom.lightboxModal) closeLightbox();
});

// Atajos de teclado
window.addEventListener("keydown", (e) => {
  if (!dom.lightboxModal.hidden) {
    if (e.key === "Escape") closeLightbox();
    return;
  }

  if (e.key === "Escape") {
    closeToc();
    dom.audioPopover.hidden = true;
    dom.btnAudioPanel.classList.remove("is-active");
    return;
  }

  if (e.key === "ArrowRight" || e.key === " ") {
    e.preventDefault();
    bookEngine.next();
  } else if (e.key === "ArrowLeft") {
    e.preventDefault();
    bookEngine.prev();
  }
});

// ============================================================================
// INICIO AUTOMÁTICO DE LA MÚSICA AL ABRIR EL ÁLBUM POR PRIMERA VEZ
// ============================================================================
let musicAutoStarted = false;

function autoStartAmbientMusic() {
  if (musicAutoStarted || audioEngine.isMuted || audioEngine.isAmbientPlaying) return;
  musicAutoStarted = true;
  const isPlaying = audioEngine.toggleAmbient();
  dom.btnAmbientToggle.textContent = isPlaying ? "Pausar" : "Reproducir";
  dom.btnAmbientToggle.classList.toggle("secondary", !isPlaying);
}

const originalNext = bookEngine.next.bind(bookEngine);
bookEngine.next = () => {
  autoStartAmbientMusic();
  originalNext();
};

const originalGoToPage = bookEngine.goToPage.bind(bookEngine);
bookEngine.goToPage = (pageIndex) => {
  if (pageIndex > 0) autoStartAmbientMusic();
  originalGoToPage(pageIndex);
};

dom.btnAmbientToggle.addEventListener("click", () => {
  musicAutoStarted = true;
});