/**
 * ============================================================================
 * MOTOR DE LIBRO 3D Y RENDERIZADO EDITORIAL (bookEngine.js)
 * Incluye scroll universal 3D (izquierda y derecha) y botón clicable de lectura
 * ============================================================================
 */

export class BookEngine {
  constructor({ config, book3dEl, wrapperEl, mobileSlotEl, audioEngine, onStateChange, onOpenLightbox }) {
    this.config = config;
    this.pages = config.pages;
    this.totalSheets = Math.ceil(this.pages.length / 2);

    this.book3dEl = book3dEl;
    this.wrapperEl = wrapperEl;
    this.mobileSlotEl = mobileSlotEl;
    this.audio = audioEngine;
    this.onStateChange = onStateChange;
    this.onOpenLightbox = onOpenLightbox;

    this.currentSheet = 0;
    this.currentMobilePage = 0;
    this.sheetElements = [];
    this.scrollUpdaters = [];
    this.settleTimer = null;
    this.isMobile = window.innerWidth <= 860;

    this.buildDesktopBook();
    this.renderMobilePage("none");
    this.updateDesktopLayout(false);
    this.bindDesktopWheelScroll();
    this.bindResize();
  }

  /**
   * Garantiza scroll fluido con rueda del mouse o touchpad en AMBAS páginas
   * (soluciona el bug de Chromium/Edge con overflow-y dentro de capas 3D volteadas)
   */
  bindDesktopWheelScroll() {
    this.wrapperEl.addEventListener("wheel", (e) => {
      if (this.isMobile) return;

      const visibleIndices = this.getVisiblePageIndices();
      let targetInner = null;

      for (const idx of visibleIndices) {
        const face = this.book3dEl.querySelector(`.sheet-face[data-page-index="${idx}"]`);
        if (!face) continue;
        const rect = face.getBoundingClientRect();
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          targetInner = face.querySelector(".page-inner");
          break;
        }
      }

      if (!targetInner) return;
      const maxScroll = targetInner.scrollHeight - targetInner.clientHeight;
      if (maxScroll <= 2) return;

      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 28;
      else if (e.deltaMode === 2) delta *= targetInner.clientHeight;

      targetInner.scrollTop = Math.max(0, Math.min(maxScroll, targetInner.scrollTop + delta));
      e.preventDefault();
    }, { passive: false });
  }

  bindResize() {
    window.addEventListener("resize", () => {
      const nowMobile = window.innerWidth <= 860;
      if (nowMobile !== this.isMobile) {
        this.isMobile = nowMobile;
        if (this.isMobile) {
          this.currentMobilePage = this.getPrimaryPageIndex();
          this.renderMobilePage("none");
        } else {
          this.currentSheet = Math.floor((this.currentMobilePage + 1) / 2);
          this.updateDesktopLayout(false);
        }
        this.emitState();
      }
      this.refreshAllScrollCues();
    });
  }

  buildDesktopBook() {
    this.book3dEl.innerHTML = "";
    this.sheetElements = [];
    this.scrollUpdaters = [];

    for (let i = 0; i < this.totalSheets; i++) {
      const frontPage = this.pages[i * 2] || null;
      const backPage = this.pages[i * 2 + 1] || null;

      const sheet = document.createElement("div");
      sheet.className = "sheet";
      sheet.dataset.sheetIndex = String(i);
      sheet.style.zIndex = String(this.totalSheets - i);

      const frontFace = this.createFaceElement(frontPage, i * 2, "front");
      const backFace = this.createFaceElement(backPage, i * 2 + 1, "back");

      sheet.appendChild(frontFace);
      sheet.appendChild(backFace);
      this.book3dEl.appendChild(sheet);
      this.sheetElements.push(sheet);
    }

    requestAnimationFrame(() => this.refreshAllScrollCues());
  }

  createFaceElement(pageData, pageIndex, side) {
    const face = document.createElement("div");
    face.className = `sheet-face ${side}`;
    face.dataset.pageIndex = String(pageIndex);

    const isHardcover = pageData && (pageData.type === "cover" || pageData.type === "album-cover" || pageData.type === "back-cover");
    if (isHardcover) {
      face.classList.add("is-hardcover");
    }

    const inner = document.createElement("div");
    inner.className = `page-inner ${pageData ? `page-type-${pageData.type}` : ""}`;
    inner.innerHTML = pageData ? this.renderPageMarkup(pageData, pageIndex) : "";
    face.appendChild(inner);

    // Botón real interactivo para páginas con contenido extenso
    if (pageData) {
      const scrollCue = document.createElement("div");
      scrollCue.className = "page-scroll-cue";
      scrollCue.innerHTML = `<button type="button" class="scroll-cue-btn" aria-label="Desplazar contenido de la página">↓ Ver más abajo</button>`;
      face.appendChild(scrollCue);
      this.bindScrollCue(inner, scrollCue);

      const corner = document.createElement("div");
      corner.className = "corner-trigger";
      corner.title = side === "front" ? "Pasar a la página siguiente" : "Volver a la página anterior";
      corner.addEventListener("click", (e) => {
        e.stopPropagation();
        if (side === "front") this.next();
        else this.prev();
      });
      face.appendChild(corner);
    }

    this.attachPageInteractions(face);
    return face;
  }

  bindScrollCue(innerEl, cueEl) {
    const btn = cueEl.querySelector(".scroll-cue-btn");

    const update = () => {
      const maxScroll = innerEl.scrollHeight - innerEl.clientHeight;
      const remaining = maxScroll - innerEl.scrollTop;

      if (maxScroll <= 14) {
        cueEl.classList.remove("is-visible", "is-at-bottom");
        return;
      }

      cueEl.classList.add("is-visible");

      if (remaining > 16) {
        cueEl.classList.remove("is-at-bottom");
        btn.textContent = "↓ Ver más abajo";
        btn.dataset.dir = "down";
      } else {
        cueEl.classList.add("is-at-bottom");
        btn.textContent = "↑ Volver arriba";
        btn.dataset.dir = "up";
      }
    };

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.audio.playUiClick();
      if (btn.dataset.dir === "up") {
        innerEl.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        const step = Math.max(170, Math.round(innerEl.clientHeight * 0.65));
        innerEl.scrollBy({ top: step, behavior: "smooth" });
      }
    });

    innerEl.addEventListener("scroll", update, { passive: true });
    innerEl.querySelectorAll("img").forEach((img) => {
      img.addEventListener("load", update);
      img.addEventListener("error", update);
    });

    this.scrollUpdaters.push(update);
    setTimeout(update, 180);
  }

  refreshAllScrollCues() {
    this.scrollUpdaters.forEach((fn) => fn());
  }

  attachPageInteractions(container) {
    container.querySelectorAll("img[data-fallback-key]").forEach((img) => {
      img.addEventListener("error", () => {
        const key = img.dataset.fallbackKey;
        const svgMarkup = this.config.fallbackArtworks?.[key];
        if (svgMarkup) {
          const wrapper = document.createElement("div");
          wrapper.innerHTML = svgMarkup.trim();
          const svgEl = wrapper.firstElementChild;
          if (svgEl) img.replaceWith(svgEl);
        }
      }, { once: true });
    });

    container.querySelectorAll("[data-action='open-book']").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.next();
      });
    });

    container.querySelectorAll("[data-action='go-start']").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.goToPage(0);
      });
    });

    container.querySelectorAll("[data-goto-page]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const targetPage = Number(el.dataset.gotoPage);
        this.goToPage(targetPage);
      });
    });

    container.querySelectorAll("[data-zoomable]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        const caption = el.dataset.caption || "";
        const mediaEl = el.querySelector("img, svg");
        if (mediaEl && this.onOpenLightbox) {
          this.audio.playUiClick();
          this.onOpenLightbox(mediaEl.outerHTML, caption);
        }
      });
    });
  }

  renderMediaMarkup(item) {
    if (item.imageSrc) {
      const fb = item.fallbackKey ? `data-fallback-key="${item.fallbackKey}"` : "";
      return `<img src="${item.imageSrc}" alt="${item.caption || item.title || "Ilustración"}" loading="lazy" ${fb} />`;
    }
    if (item.fallbackKey && this.config.fallbackArtworks?.[item.fallbackKey]) {
      return this.config.fallbackArtworks[item.fallbackKey];
    }
    return item.svg || "";
  }

  renderTableMarkup(table, clickableRows = false) {
    if (!table) return "";
    const headers = (table.headers || []).map((h) => `<th>${h}</th>`).join("");
    const rows = (table.rows || [])
      .map((row) => {
        const isObj = !Array.isArray(row);
        const cells = isObj ? row.cells : row;
        const gotoAttr = clickableRows && isObj && typeof row.gotoPage === "number"
          ? `class="is-clickable" data-goto-page="${row.gotoPage}" title="Haz clic para ir a esta sección"`
          : "";
        const cellsHtml = cells
          .map((cell, idx) => `<td class="${idx === 0 ? "table-col-key" : ""}">${cell}</td>`)
          .join("");
        return `<tr ${gotoAttr}>${cellsHtml}</tr>`;
      })
      .join("");

    return `
      <div class="editorial-table-wrap anim-stagger">
        <table class="editorial-table">
          <thead><tr>${headers}</tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  renderPageMarkup(page, pageIndex) {
    if (page.type === "album-cover") {
      const metaHtml = (page.meta || [])
        .map((m) => `
          <div class="cover-meta-item">
            <span>${m.label}</span>
            <strong>${m.value}</strong>
          </div>
        `)
        .join("");

      return `
        <div class="cover-layout">
          <div class="cover-top-group anim-stagger">
            <p class="cover-institution">${page.institution || ""}</p>
            <p class="cover-submeta">${page.modality || ""}</p>
          </div>

          <div class="cover-center-group anim-stagger">
            <span class="cover-badge">${page.badge || ""}</span>
            <h1 class="cover-title">${page.title || ""}</h1>
            <p class="cover-subtitle">${page.authorWork || ""}</p>

            <div class="cover-art-frame" data-zoomable="true" data-caption="${page.caption || page.title || ""}">
              ${this.renderMediaMarkup(page)}
            </div>
            <p class="cover-submeta" style="font-style:italic;">${page.caption || ""}</p>
          </div>

          <div class="cover-bottom-group anim-stagger">
            <div class="cover-meta-grid">${metaHtml}</div>
            <p class="cover-footer-place">${page.footerPlace || ""}</p>
            <button type="button" class="cover-cta" data-action="open-book">${page.ctaLabel || "Abrir el álbum →"}</button>
          </div>
        </div>
      `;
    }

    if (page.type === "cover" || page.type === "back-cover") {
      const actionAttr = page.type === "cover" ? "open-book" : "go-start";
      const btnText = page.type === "cover" ? (page.ctaLabel || "Abrir libro →") : (page.author || "Volver al inicio ↺");
      return `
        <div class="cover-layout">
          <span class="cover-badge anim-stagger">${page.badge || ""}</span>
          <div class="cover-center-group anim-stagger">
            ${page.svg ? `<div class="cover-emblem">${page.svg}</div>` : ""}
            <h1 class="cover-title">${page.title || ""}</h1>
            <div class="cover-divider"></div>
            <p class="cover-subtitle">${page.subtitle || ""}</p>
          </div>
          <div class="cover-bottom-group anim-stagger">
            ${page.type === "cover" ? `<p class="cover-author">${page.author || ""}</p>` : ""}
            <button type="button" class="cover-cta" data-action="${actionAttr}">${btnText}</button>
          </div>
        </div>
      `;
    }

    const totalDisplay = this.pages.length;
    const header = `
      <div class="page-header-meta">
        <span>${page.headerLeft || this.config.title}</span>
        <span>${this.config.edition || ""}</span>
      </div>
    `;

    const footer = `
      <div class="page-footer-folio">
        <span>${this.config.title}</span>
        <span class="folio-number">Pág. ${String(pageIndex + 1).padStart(2, "0")} / ${String(totalDisplay).padStart(2, "0")}</span>
      </div>
    `;

    let body = "";

    switch (page.type) {
      case "album-intro":
        body = `
          <span class="chapter-kicker anim-stagger">${page.kicker || ""}</span>
          <h2 class="chapter-title anim-stagger">${page.title || ""}</h2>
          ${page.presentation ? `
            <div class="editorial-callout anim-stagger">
              <span class="editorial-callout-title">Presentación</span>
              <p>${page.presentation}</p>
            </div>
          ` : ""}
          ${this.renderTableMarkup(page.table, true)}
        `;
        break;

      case "album-section": {
        const mediaBlock = (page.imageSrc || page.fallbackKey || page.svg) ? `
          <figure class="anim-stagger">
            <div class="media-frame ${page.mediaStyle ? `is-${page.mediaStyle}` : ""}" data-zoomable="true" data-caption="${page.caption || page.title || ""}">
              ${this.renderMediaMarkup(page)}
              <span class="media-zoom-badge">Ampliar</span>
            </div>
            ${page.caption ? `<figcaption class="media-caption">${page.caption}</figcaption>` : ""}
          </figure>
        ` : "";

        const leadParas = (page.paragraphsBefore || [])
          .map((txt, idx) => `<p class="editorial-p ${idx === 0 && page.dropcap ? "has-dropcap" : ""} anim-stagger">${txt}</p>`)
          .join("");

        const afterParas = (page.paragraphsAfter || [])
          .map((txt) => `<p class="editorial-p anim-stagger">${txt}</p>`)
          .join("");

        const calloutTop = page.calloutTop ? `
          <div class="editorial-callout anim-stagger">
            <span class="editorial-callout-title">${page.calloutTop.title}</span>
            <p>${page.calloutTop.text}</p>
          </div>
        ` : "";

        const inlineQuote = page.inlineQuote
          ? `<blockquote class="inline-quote-box anim-stagger">${page.inlineQuote}</blockquote>`
          : "";

        const groupsHtml = (page.groups || [])
          .map((group) => {
            const items = (group.items || [])
              .map((it) => `<li><strong>${it.label}:</strong> ${it.text}</li>`)
              .join("");
            return `
              <div class="anim-stagger" style="display:flex;flex-direction:column;gap:6px;">
                ${group.heading ? `<h3 class="section-subhead">${group.heading}</h3>` : ""}
                <ul class="detail-list ${group.highlight ? "is-primary-list" : ""}">${items}</ul>
              </div>
            `;
          })
          .join("");

        const tableHtml = this.renderTableMarkup(page.table, false);

        const calloutBottom = page.calloutBottom ? `
          <div class="editorial-callout anim-stagger">
            <span class="editorial-callout-title">${page.calloutBottom.title}</span>
            <p>${page.calloutBottom.text}</p>
          </div>
        ` : "";

        const biblioHtml = page.bibliography ? `
          <div class="anim-stagger" style="display:flex;flex-direction:column;gap:5px;">
            <h3 class="section-subhead">Bibliografía / Fuentes</h3>
            <ol class="biblio-list">
              ${page.bibliography.map((ref) => `<li>${ref}</li>`).join("")}
            </ol>
          </div>
        ` : "";

        body = `
          <span class="chapter-kicker anim-stagger">${page.kicker || ""}</span>
          <h2 class="chapter-title anim-stagger">${page.title || ""}</h2>
          ${calloutTop}
          ${leadParas}
          ${mediaBlock}
          ${inlineQuote}
          ${afterParas}
          ${groupsHtml}
          ${tableHtml}
          ${calloutBottom}
          ${biblioHtml}
        `;
        break;
      }

      case "gallery": {
        const cards = (page.items || [])
          .map((item) => `
            <figure class="gallery-card anim-stagger" data-zoomable="true" data-caption="${item.caption || item.title || ""}">
              ${this.renderMediaMarkup(item)}
              <figcaption>${item.title || ""}</figcaption>
            </figure>
          `)
          .join("");
        body = `
          <span class="chapter-kicker anim-stagger">${page.kicker || ""}</span>
          <h2 class="chapter-title anim-stagger">${page.title || ""}</h2>
          ${page.intro ? `<p class="editorial-p anim-stagger">${page.intro}</p>` : ""}
          <div class="gallery-grid">${cards}</div>
        `;
        break;
      }

      default:
        body = `<p class="editorial-p">${page.text || ""}</p>`;
    }

    return `${header}<div class="page-body">${body}</div>${footer}`;
  }

  next() {
    if (this.isMobile) {
      if (this.currentMobilePage >= this.pages.length - 1) return;
      const isCoverMove = this.currentMobilePage === 0 || this.currentMobilePage === this.pages.length - 2;
      this.currentMobilePage++;
      this.playTurnSound(isCoverMove);
      this.renderMobilePage("next");
      this.emitState();
      return;
    }

    if (this.currentSheet >= this.totalSheets) return;
    const movingSheetIndex = this.currentSheet;
    const isCoverMove = movingSheetIndex === 0 || movingSheetIndex === this.totalSheets - 1;
    this.currentSheet++;
    this.playTurnSound(isCoverMove);
    this.animateSheetTurn(movingSheetIndex, true);
    this.updateDesktopLayout(true);
  }

  prev() {
    if (this.isMobile) {
      if (this.currentMobilePage <= 0) return;
      const isCoverMove = this.currentMobilePage === 1 || this.currentMobilePage === this.pages.length - 1;
      this.currentMobilePage--;
      this.playTurnSound(isCoverMove);
      this.renderMobilePage("prev");
      this.emitState();
      return;
    }

    if (this.currentSheet <= 0) return;
    this.currentSheet--;
    const movingSheetIndex = this.currentSheet;
    const isCoverMove = movingSheetIndex === 0 || movingSheetIndex === this.totalSheets - 1;
    this.playTurnSound(isCoverMove);
    this.animateSheetTurn(movingSheetIndex, false);
    this.updateDesktopLayout(true);
  }

  goToPage(pageIndex) {
    const safeIndex = Math.max(0, Math.min(this.pages.length - 1, pageIndex));

    if (this.isMobile) {
      if (safeIndex === this.currentMobilePage) return;
      const dir = safeIndex > this.currentMobilePage ? "next" : "prev";
      this.currentMobilePage = safeIndex;
      this.playTurnSound(safeIndex === 0 || safeIndex === this.pages.length - 1);
      this.renderMobilePage(dir);
      this.emitState();
      return;
    }

    const targetSheet = Math.floor((safeIndex + 1) / 2);
    this.goToSheet(targetSheet);
  }

  goToSheet(targetSheet) {
    const safeTarget = Math.max(0, Math.min(this.totalSheets, targetSheet));
    if (safeTarget === this.currentSheet) return;

    const goingForward = safeTarget > this.currentSheet;
    const start = this.currentSheet;
    this.currentSheet = safeTarget;

    const low = Math.min(start, safeTarget);
    const high = Math.max(start, safeTarget);

    for (let i = low; i < high; i++) {
      const sheet = this.sheetElements[i];
      const priority = goingForward ? (high - i) : (i - low + 1);
      sheet.style.zIndex = String(this.totalSheets + 10 + priority);
      sheet.classList.add("is-turning");
    }

    this.playTurnSound(safeTarget === 0 || safeTarget === this.totalSheets);
    this.updateDesktopLayout(true);
  }

  animateSheetTurn(sheetIndex, toFlipped) {
    const sheet = this.sheetElements[sheetIndex];
    if (!sheet) return;
    sheet.style.zIndex = String(this.totalSheets + 25);
    sheet.classList.add("is-turning");
    sheet.classList.toggle("is-flipped", toFlipped);
  }

  /** Marca exactamente qué caras son interactivas (evita bloqueos en el lado izquierdo) */
  syncVisibleFaces() {
    const visibleSet = new Set(this.getVisiblePageIndices());
    this.book3dEl.querySelectorAll(".sheet-face").forEach((face) => {
      const idx = Number(face.dataset.pageIndex);
      face.classList.toggle("is-visible-face", visibleSet.has(idx));
    });
  }

  updateDesktopLayout(animated) {
    this.wrapperEl.classList.remove("is-closed-front", "is-open", "is-closed-back");
    if (this.currentSheet === 0) {
      this.wrapperEl.classList.add("is-closed-front");
    } else if (this.currentSheet === this.totalSheets) {
      this.wrapperEl.classList.add("is-closed-back");
    } else {
      this.wrapperEl.classList.add("is-open");
    }

    this.sheetElements.forEach((sheet, idx) => {
      sheet.classList.toggle("is-flipped", idx < this.currentSheet);
    });

    this.syncVisibleFaces();

    clearTimeout(this.settleTimer);
    const settleDelay = animated ? 940 : 0;

    this.settleTimer = setTimeout(() => {
      this.sheetElements.forEach((sheet, idx) => {
        sheet.classList.remove("is-turning");
        sheet.style.zIndex = idx < this.currentSheet
          ? String(idx + 1)
          : String(this.totalSheets - idx);
      });
      this.triggerActiveSpreadAnimations();
      this.refreshAllScrollCues();
    }, settleDelay);

    if (!animated) {
      this.triggerActiveSpreadAnimations();
      this.refreshAllScrollCues();
    }

    this.emitState();
  }

  triggerActiveSpreadAnimations() {
    this.book3dEl.querySelectorAll(".sheet-face.is-active-spread").forEach((el) => {
      el.classList.remove("is-active-spread");
    });

    const visibleIndices = this.getVisiblePageIndices();
    visibleIndices.forEach((idx) => {
      const face = this.book3dEl.querySelector(`.sheet-face[data-page-index="${idx}"]`);
      if (face) {
        void face.offsetWidth;
        face.classList.add("is-active-spread");
      }
    });
  }

  renderMobilePage(direction) {
    const page = this.pages[this.currentMobilePage];
    if (!page) return;

    const card = document.createElement("article");
    card.className = "mobile-page-card is-active-spread";
    if (page.type === "cover" || page.type === "album-cover" || page.type === "back-cover") {
      card.classList.add("is-hardcover");
    }
    if (direction === "next") card.classList.add("mobile-enter-next");
    if (direction === "prev") card.classList.add("mobile-enter-prev");

    const inner = document.createElement("div");
    inner.className = `page-inner page-type-${page.type}`;
    inner.innerHTML = this.renderPageMarkup(page, this.currentMobilePage);
    card.appendChild(inner);

    const scrollCue = document.createElement("div");
    scrollCue.className = "page-scroll-cue";
    scrollCue.innerHTML = `<button type="button" class="scroll-cue-btn" aria-label="Desplazar contenido de la página">↓ Ver más abajo</button>`;
    card.appendChild(scrollCue);

    this.bindScrollCue(inner, scrollCue);
    this.attachPageInteractions(card);

    this.mobileSlotEl.innerHTML = "";
    this.mobileSlotEl.appendChild(card);
  }

  playTurnSound(isCover) {
    if (isCover) this.audio.playBookCover();
    else this.audio.playPageFlip();
  }

  getVisiblePageIndices() {
    if (this.isMobile) return [this.currentMobilePage];
    if (this.currentSheet === 0) return [0];
    if (this.currentSheet === this.totalSheets) return [this.pages.length - 1];
    return [this.currentSheet * 2 - 1, this.currentSheet * 2].filter((i) => i < this.pages.length);
  }

  getPrimaryPageIndex() {
    const visible = this.getVisiblePageIndices();
    return visible[0] ?? 0;
  }

  emitState() {
    if (!this.onStateChange) return;

    const visiblePages = this.getVisiblePageIndices();
    const maxStep = this.isMobile ? this.pages.length - 1 : this.totalSheets;
    const currentStep = this.isMobile ? this.currentMobilePage : this.currentSheet;

    this.onStateChange({
      isMobile: this.isMobile,
      currentStep,
      maxStep,
      visiblePages,
      primaryPage: this.getPrimaryPageIndex(),
      canPrev: currentStep > 0,
      canNext: currentStep < maxStep
    });
  }
}