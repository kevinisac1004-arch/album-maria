/**
 * ============================================================================
 * MOTOR DE SONIDO DUAL (audioEngine.js)
 * Carga inmediata de música ambiental (.wav/.mp3) + respaldo Web Audio API
 * ============================================================================
 */

export class AudioEngine {
  constructor(audioConfig = {}, onStatusChange = () => {}) {
    this.config = audioConfig;
    this.onStatusChange = onStatusChange;

    this.ctx = null;
    this.isMuted = false;
    this.sfxVolume = 0.75;
    this.ambientVolume = 0.4;
    this.isAmbientPlaying = false;

    this.customTracks = {
      pageFlip: null,
      bookOpen: null,
      ambient: null
    };

    this.ambientFailed = false;
    this.ambientNodes = null;
    this.ambientMasterGain = null;

    this.initAmbientTrack();
    this.detectCustomSfxFiles();
  }

  /** Prepara la pista ambiental de inmediato para evitar desfases al abrir el libro */
  initAmbientTrack() {
    if (!this.config.ambientUrl) return;

    const audio = new Audio(this.config.ambientUrl);
    audio.loop = true;
    audio.preload = "auto";

    audio.addEventListener("loadedmetadata", () => {
      this.ambientFailed = false;
      this.onStatusChange("Música de piano lista");
    });

    audio.addEventListener("error", () => {
      this.ambientFailed = true;
      this.onStatusChange("Motor procedural Web Audio listo (sin archivo de música)");
    });

    this.customTracks.ambient = audio;
  }

  /** Desbloquea el AudioContext en la primera interacción del usuario */
  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  /** Detecta efectos de hoja/tapa personalizados si existen en assets/audio/ */
  async detectCustomSfxFiles() {
    const checks = [
      { key: "pageFlip", url: this.config.pageFlipUrl },
      { key: "bookOpen", url: this.config.bookOpenUrl }
    ];

    await Promise.all(
      checks.map(async ({ key, url }) => {
        if (!url) return;
        try {
          const res = await fetch(url, { method: "HEAD" });
          if (res.ok) {
            const audio = new Audio(url);
            audio.preload = "auto";
            this.customTracks[key] = audio;
          }
        } catch {
          // Respaldo procedural silencioso
        }
      })
    );
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    this.syncAmbientVolume();
  }

  setSfxVolume(value01) {
    this.sfxVolume = Math.max(0, Math.min(1, value01));
  }

  setAmbientVolume(value01) {
    this.ambientVolume = Math.max(0, Math.min(1, value01));
    this.syncAmbientVolume();
  }

  playPageFlip() {
    if (this.isMuted || this.sfxVolume <= 0.01) return;
    this.unlock();

    if (this.customTracks.pageFlip) {
      const clone = this.customTracks.pageFlip.cloneNode();
      clone.volume = this.sfxVolume;
      clone.play().catch(() => {});
      return;
    }

    this.synthesizePaperFlip(0.26, 1350, 520);
  }

  playBookCover() {
    if (this.isMuted || this.sfxVolume <= 0.01) return;
    this.unlock();

    if (this.customTracks.bookOpen) {
      const clone = this.customTracks.bookOpen.cloneNode();
      clone.volume = this.sfxVolume;
      clone.play().catch(() => {});
      return;
    }

    this.synthesizePaperFlip(0.32, 720, 260);
    this.synthesizeSoftThump();
  }

  playUiClick() {
    if (this.isMuted || this.sfxVolume <= 0.01) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.045);

    gain.gain.setValueAtTime(0.06 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.055);
  }

  toggleAmbient() {
    this.unlock();
    if (this.isAmbientPlaying) {
      this.stopAmbient();
      return false;
    } else {
      this.startAmbient();
      return true;
    }
  }

  startAmbient() {
    this.isAmbientPlaying = true;
    this.stopProceduralAmbient();

    const track = this.customTracks.ambient;
    if (track && !this.ambientFailed) {
      track.volume = 0;
      const playPromise = track.play();

      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            if (!this.isAmbientPlaying) {
              track.pause();
              return;
            }
            this.onStatusChange("Música de piano activa");
            this.fadeHtmlAudio(track, this.isMuted ? 0 : this.ambientVolume, 700);
          })
          .catch(() => {
            if (!this.isAmbientPlaying) return;
            this.ambientFailed = true;
            this.onStatusChange("Respaldo procedural activo (revisa assets/audio/)");
            this.startProceduralAmbient();
          });
      } else {
        this.fadeHtmlAudio(track, this.isMuted ? 0 : this.ambientVolume, 700);
      }
      return;
    }

    this.startProceduralAmbient();
  }

  startProceduralAmbient() {
    if (!this.ctx) return;
    this.stopProceduralAmbient();

    const now = this.ctx.currentTime;
    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, now);
    const target = this.isMuted ? 0.0001 : Math.max(0.0001, this.ambientVolume * 0.14);
    master.gain.exponentialRampToValueAtTime(target, now + 1.2);

    const filter = this.ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(420, now);

    const freqs = [146.83, 220.0, 277.18, 329.63];
    const oscs = freqs.map((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx - 1.5) * 4, now);
      g.gain.setValueAtTime(idx === 0 ? 0.32 : 0.18, now);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      return osc;
    });

    filter.connect(master);
    master.connect(this.ctx.destination);

    this.ambientNodes = oscs;
    this.ambientMasterGain = master;
  }

  stopAmbient() {
    this.isAmbientPlaying = false;

    if (this.customTracks.ambient) {
      const track = this.customTracks.ambient;
      this.fadeHtmlAudio(track, 0, 450, () => {
        if (!this.isAmbientPlaying) track.pause();
      });
    }

    this.stopProceduralAmbient();
  }

  stopProceduralAmbient() {
    if (this.ambientMasterGain && this.ctx) {
      const now = this.ctx.currentTime;
      try {
        this.ambientMasterGain.gain.cancelScheduledValues(now);
        this.ambientMasterGain.gain.setTargetAtTime(0.0001, now, 0.15);
      } catch {}
    }

    if (this.ambientNodes) {
      const nodesToStop = this.ambientNodes;
      setTimeout(() => {
        nodesToStop.forEach((osc) => {
          try { osc.stop(); } catch {}
        });
      }, 500);
      this.ambientNodes = null;
      this.ambientMasterGain = null;
    }
  }

  syncAmbientVolume() {
    if (!this.isAmbientPlaying) return;

    if (this.customTracks.ambient && !this.ambientFailed) {
      this.customTracks.ambient.volume = this.isMuted ? 0 : this.ambientVolume;
    }

    if (this.ambientMasterGain && this.ctx) {
      const now = this.ctx.currentTime;
      const target = this.isMuted ? 0.0001 : Math.max(0.0001, this.ambientVolume * 0.14);
      this.ambientMasterGain.gain.setTargetAtTime(target, now, 0.12);
    }
  }

  synthesizePaperFlip(duration, startFreq, endFreq) {
    if (!this.ctx) return;

    const sampleRate = this.ctx.sampleRate;
    const bufferSize = Math.floor(sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);

    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.18 * white) / 1.18;
      lastOut = data[i];
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = this.ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.Q.value = 1.4;

    const now = this.ctx.currentTime;
    bandpass.frequency.setValueAtTime(startFreq, now);
    bandpass.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    const gain = this.ctx.createGain();
    const peak = 0.42 * this.sfxVolume;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + duration * 0.28);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(bandpass);
    bandpass.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start(now);
    noise.stop(now + duration + 0.02);
  }

  synthesizeSoftThump() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.16);

    gain.gain.setValueAtTime(0.18 * this.sfxVolume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  fadeHtmlAudio(audioEl, targetVol, durationMs, onDone) {
    const startVol = audioEl.volume;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      audioEl.volume = startVol + (targetVol - startVol) * progress;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else if (onDone) {
        onDone();
      }
    };
    requestAnimationFrame(step);
  }
}