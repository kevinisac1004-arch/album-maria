/**
 * ============================================================================
 * GESTOR DE GESTOS TÁCTILES (SWIPE) Y ARRASTRE CON MOUSE (gestureHandler.js)
 * ============================================================================
 */

export class GestureHandler {
  constructor(targetElement, { onNext, onPrev }) {
    this.target = targetElement;
    this.onNext = onNext;
    this.onPrev = onPrev;

    this.startX = 0;
    this.startY = 0;
    this.isPointerDown = false;

    this.bindEvents();
  }

  bindEvents() {
    // Soporte táctil (móvil / tablet)
    this.target.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      this.startX = e.touches[0].clientX;
      this.startY = e.touches[0].clientY;
    }, { passive: true });

    this.target.addEventListener("touchend", (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - this.startX;
      const dy = e.changedTouches[0].clientY - this.startY;
      this.evaluateSwipe(dx, dy, 46);
    }, { passive: true });

    // Soporte arrastre con mouse en escritorio (sin estorbar botones ni selección)
    this.target.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      if (e.target.closest("button, input, a, [data-zoomable], .audio-popover")) return;
      this.isPointerDown = true;
      this.startX = e.clientX;
      this.startY = e.clientY;
    });

    window.addEventListener("mouseup", (e) => {
      if (!this.isPointerDown) return;
      this.isPointerDown = false;
      const dx = e.clientX - this.startX;
      const dy = e.clientY - this.startY;
      this.evaluateSwipe(dx, dy, 75);
    });
  }

  evaluateSwipe(dx, dy, threshold) {
    // Ignora si el usuario estaba haciendo scroll vertical
    if (Math.abs(dx) < threshold || Math.abs(dx) <= Math.abs(dy) * 1.2) return;

    if (dx < 0) {
      this.onNext?.();
    } else {
      this.onPrev?.();
    }
  }
}