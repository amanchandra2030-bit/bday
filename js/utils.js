// ============================================================
// 🛠️ UTILS.JS — Shared Utilities, Pixel Icons & Retro Audio
// ============================================================

const Utils = {

  // ─── LOCAL STORAGE (Progress Saving) ─────────────────────
  save(key, value) {
    try {
      localStorage.setItem(`bday_${key}`, JSON.stringify(value));
    } catch (e) {
      console.warn("Could not save to localStorage:", e);
    }
  },

  load(key, fallback = null) {
    try {
      const data = localStorage.getItem(`bday_${key}`);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      console.warn("Could not load from localStorage:", e);
      return fallback;
    }
  },

  remove(key) {
    try {
      localStorage.removeItem(`bday_${key}`);
    } catch (e) {
      console.warn("Could not remove from localStorage:", e);
    }
  },

  clearAll() {
    const keys = Object.keys(localStorage).filter(k => k.startsWith("bday_"));
    keys.forEach(k => localStorage.removeItem(k));
  },

  // ─── PROGRESS TRACKING ──────────────────────────────────
  getProgress() {
    return Utils.load("progress", { game2: false });
  },

  setGameComplete(gameId) {
    const p = Utils.getProgress();
    p[gameId] = true;
    Utils.save("progress", p);
    if (typeof App !== "undefined" && App.updateProgress) {
      App.updateProgress();
    }
  },

  resetGameProgress(gameId) {
    const p = Utils.getProgress();
    p[gameId] = false;
    Utils.save("progress", p);

    if (gameId === "game1") {
      Utils.remove("game1_hearts");
    } else if (gameId === "game2") {
      Utils.remove("game2_cake");
      Utils.remove("game2_score");
    }

    if (typeof App !== "undefined" && App.updateProgress) {
      App.updateProgress();
    }
  },

  allGamesComplete() {
    const p = Utils.getProgress();
    return Boolean(p.game2);
  },

  // ─── PIXEL ICONS (Drawn in pure code, NO emojis!) ───────
  icons: {
    heart: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M2 4h3v2H2zM7 4h2v2H7zM11 4h3v2h-3zM1 6h5v2H1zM10 6h5v2h-5zM1 8h14v2H1zM2 10h12v2H2zM4 12h8v2H4zM6 14h4v2H6z"/></svg>`,
    cake: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M5 1h2v3H5zM9 1h2v3H9zM3 4h10v2H3zM2 6h12v4H2zM1 10h14v5H1zM3 15h10v1H3z"/></svg>`,
    controller: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M3 3h10v2H3zM1 5h14v6H1zM3 11h3v2H3zM10 11h3v2h-3zM4 7h1v2H4zM3 8h3v1H3zM11 7h1v1h-1zM12 8h1v1h-1z"/></svg>`,
    house: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M7 1h2v2H7zM5 3h6v2H5zM3 5h10v2H3zM1 7h14v2H1zM3 9h10v6H3zM6 11h4v4H6z"/></svg>`,
    star: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M7 1h2v3H7zM6 4h4v2H6zM1 6h14v2H1zM3 8h10v2H3zM5 10h6v2H5zM4 12h2v3H4zM10 12h2v3h-2z"/></svg>`,
    check: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M12 2h2v2h-2zM10 4h2v2h-2zM8 6h2v2H8zM6 8h2v2H6zM4 8h2v2H4zM2 6h2v2H2z"/></svg>`,
    lock: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M5 2h6v2H5zM4 4h2v3H4zM10 4h2v3h-2zM2 7h12v7H2zM7 9h2v2H7zM7 11h2v1H7z"/></svg>`,
    speaker: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M2 5h3v6H2zM5 3h2v10H5zM7 1h2v14H7zM11 4h1v2h-1zM11 10h1v2h-1zM13 2h1v3h-1zM13 11h1v3h-1zM14 6h1v4h-1z"/></svg>`,
    speakerMute: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M2 5h3v6H2zM5 3h2v10H5zM7 1h2v14H7zM11 6h1v1h-1zM13 6h1v1h-1zM12 7h1v2h-1zM11 9h1v1h-1zM13 9h1v1h-1z"/></svg>`,
    restart: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M5 2h6v2H5zM11 4h2v2h-2zM13 6h1v4h-1zM11 10h2v2h-2zM5 12h6v2H5zM3 10h2v2H3zM2 6h1v4H2zM2 4h4v2H2zM4 2h2v4H4z"/></svg>`,
    flame: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M7 2h2v2H7zM6 4h4v3H6zM5 7h6v5H5zM6 12h4v2H6zM7 8h2v2H7z"/></svg>`,
    sparkle: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M7 1h2v4H7zM7 11h2v4H7zM1 7h4v2H1zM11 7h4v2h-4zM6 6h4v4H6z"/></svg>`,
    gift: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M4 2h3v2H4zM9 2h3v2H9zM2 4h12v3H2zM3 7h10v8H3zM7 4h2v11H7z"/></svg>`,
    close: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M2 2h3v2H2zM11 2h3v2h-3zM4 4h2v2H4zM10 4h2v2h-2zM6 6h4v4H6zM4 10h2v2H4zM10 10h2v2h-2zM2 12h3v2H2zM11 12h3v2h-3z"/></svg>`,
    mail: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M1 3h14v2H1zM1 5h2v2H1zM13 5h2v2h-2zM1 7h2v2H1zM13 7h2v2h-2zM1 9h2v2H1zM13 9h2v2h-2zM1 11h14v2H1zM3 5h2v2H3zM11 5h2v2h-2zM5 7h2v2H5zM9 7h2v2H9zM7 9h2v2H7z"/></svg>`,
    arrowLeft: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M7 2h2v2H7zM5 4h2v2H5zM3 6h2v2H3zM1 8h14v2H1zM3 10h2v2H3zM5 12h2v2H5zM7 14h2v2H7z"/></svg>`,
    arrowRight: `<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges"><path d="M7 2h2v2H7zM9 4h2v2H9zM11 6h2v2h-2zM1 8h14v2H1zM11 10h2v2h-2zM9 12h2v2H9zM7 14h2v2H7z"/></svg>`,
  },

  getIcon(name, size = 16, color = "currentColor") {
    const raw = Utils.icons[name] || Utils.icons.star;
    return `<span class="pixel-icon" style="display:inline-flex;width:${size}px;height:${size}px;color:${color};vertical-align:middle;">${raw}</span>`;
  },

  // ─── AUDIO ENGINE (Web Audio API, Unlocked on 1st tap) ───
  _audioCtx: null,
  _muted: false,
  _audioUnlocked: false,

  initAudio() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext && !Utils._audioCtx) {
        Utils._audioCtx = new AudioContext();
      }
      if (Utils._audioCtx && Utils._audioCtx.state === "suspended") {
        Utils._audioCtx.resume().catch(() => {});
      }
      if (!Utils._audioUnlocked) {
        Utils._audioUnlocked = true;
        const unlock = () => {
          if (Utils._audioCtx && Utils._audioCtx.state === "suspended") {
            Utils._audioCtx.resume().then(() => {
              if (!Utils._muted && typeof App !== "undefined" && App.currentScreen === "game1" && !Utils._bgMusicPlaying) {
                Utils.startBgMusic();
              }
            }).catch(() => {});
          }
        };
        ["pointerdown", "keydown", "touchstart"].forEach(ev => {
          document.addEventListener(ev, unlock, { capture: true, passive: true });
        });
      }
    } catch (e) {
      console.warn("AudioContext not supported:", e);
    }
  },

  getAudioCtx() {
    if (!Utils._audioCtx) {
      Utils.initAudio();
    }
    if (Utils._audioCtx && Utils._audioCtx.state === "suspended") {
      Utils._audioCtx.resume().catch(() => {});
    }
    return Utils._audioCtx;
  },

  withAudio(fn) {
    if (Utils._muted) return;
    try {
      const ctx = Utils.getAudioCtx();
      if (!ctx) return;
      if (ctx.state === "suspended") {
        ctx.resume().then(() => {
          if (!Utils._muted) fn(ctx);
        }).catch(() => {});
      } else {
        fn(ctx);
      }
    } catch (e) {}
  },

  playTone(freq = 440, duration = 0.12, type = "square", volume = 0.14) {
    Utils.withAudio((ctx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + duration);
    });
  },

  // Predefined gentle retro sounds
  sfx: {
    click() {
      Utils.playTone(660, 0.06, "square", 0.08);
    },
    pop() {
      Utils.playTone(880, 0.05, "sine", 0.14);
      setTimeout(() => Utils.playTone(1200, 0.06, "sine", 0.12), 40);
    },
    meow() {
      Utils.withAudio((ctx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = ctx.currentTime;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(780, t);
        osc.frequency.exponentialRampToValueAtTime(1080, t + 0.09);
        osc.frequency.exponentialRampToValueAtTime(640, t + 0.26);
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    },
    purr() {
      Utils.withAudio((ctx) => {
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const gain = ctx.createGain();
        const t = ctx.currentTime;
        osc.type = "sine";
        osc.frequency.setValueAtTime(125, t);
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(24, t);
        lfoGain.gain.setValueAtTime(0.06, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
        lfo.connect(lfoGain);
        lfoGain.connect(gain.gain);
        osc.connect(gain);
        gain.connect(ctx.destination);
        lfo.start(t);
        osc.start(t);
        lfo.stop(t + 0.58);
        osc.stop(t + 0.58);
      });
    },
    heart() {
      Utils.playTone(523, 0.09, "sine", 0.15);
      setTimeout(() => Utils.playTone(659, 0.12, "sine", 0.15), 80);
      setTimeout(() => Utils.playTone(784, 0.18, "sine", 0.18), 160);
    },
    flame() {
      Utils.playTone(400, 0.08, "triangle", 0.15);
      setTimeout(() => Utils.playTone(600, 0.1, "triangle", 0.15), 60);
      setTimeout(() => Utils.playTone(900, 0.14, "triangle", 0.15), 120);
    },
    chomp() {
      Utils.withAudio((ctx) => {
        const t = ctx.currentTime;
        // "Nom" body thump
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(320, t);
        osc.frequency.exponentialRampToValueAtTime(115, t + 0.12);
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 0.15);

        // Crisp crunch burst
        const bufSize = Math.floor(ctx.sampleRate * 0.07);
        const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < bufSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.35));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1100;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.2, t);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(ctx.destination);
        noise.start(t);
      });
    },
    correct() {
      Utils.playTone(587, 0.08, "triangle", 0.12);
      setTimeout(() => Utils.playTone(880, 0.15, "triangle", 0.14), 90);
    },
    wrong() {
      Utils.playTone(220, 0.18, "sawtooth", 0.09);
    },
    stamp() {
      Utils.playTone(320, 0.06, "square", 0.15);
      setTimeout(() => Utils.playTone(480, 0.1, "sine", 0.12), 50);
    },
    win() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((freq, i) => {
        setTimeout(() => Utils.playTone(freq, 0.16, "triangle", 0.14), i * 110);
      });
    },
    confetti() {
      const notes = [784, 880, 988, 1174, 1318];
      notes.forEach((freq, i) => {
        setTimeout(() => Utils.playTone(freq, 0.12, "sine", 0.09), i * 70);
      });
    },
    pageFlip() {
      Utils.withAudio((ctx) => {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(70, now + 0.13);
        gain.gain.setValueAtTime(0.14, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.13);
      });
    },
    cardOpen() {
      if (Utils._muted) return;
      const notes = [440, 554, 659, 880];
      notes.forEach((freq, i) => {
        setTimeout(() => Utils.playTone(freq, 0.12, "sine", 0.08), i * 80);
      });
    },
  },

  toggleMute() {
    Utils._muted = !Utils._muted;
    Utils.save("muted", Utils._muted);
    return Utils._muted;
  },

  loadMuteState() {
    Utils._muted = Utils.load("muted", false);
    return Utils._muted;
  },

  // ─── BACKGROUND MUSIC (Procedural gentle chiptune loop) ──
  _bgMusic: null,
  _bgMusicPlaying: false,

  startBgMusic() {
    if (Utils._muted || Utils._bgMusicPlaying) return;
    Utils.withAudio((ctx) => {
      if (Utils._muted || Utils._bgMusicPlaying) return;
      const melody = [
        329.63, 392.00, 440.00, 392.00, 329.63, 293.66,
        329.63, 392.00, 523.25, 440.00, 392.00, 329.63
      ];
      let idx = 0;

      const step = () => {
        if (Utils._muted || !Utils._bgMusicPlaying) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = melody[idx % melody.length];
        gain.gain.setValueAtTime(0.055, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.38);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.38);
        idx++;
        Utils._bgMusic = setTimeout(step, 420);
      };

      Utils._bgMusicPlaying = true;
      step();
    });
  },

  stopBgMusic() {
    Utils._bgMusicPlaying = false;
    if (Utils._bgMusic) {
      clearTimeout(Utils._bgMusic);
      Utils._bgMusic = null;
    }
  },

  // ─── PLACEHOLDER RENDERING ──────────────────────────────
  createPlaceholder(mediaKey, width = 240, height = 160, extraClass = "") {
    const info = CONFIG.media.images[mediaKey] || {
      color: "var(--c-cream)",
      label: `PHOTO: ${mediaKey}`,
    };

    if (info.src) {
      const img = document.createElement("img");
      img.src = info.src;
      img.alt = info.label;
      img.className = `pixel-placeholder ${extraClass}`;
      img.style.width = width ? `${width}px` : "100%";
      img.style.height = height ? `${height}px` : "auto";
      img.style.objectFit = "cover";
      return img;
    }

    const box = document.createElement("div");
    box.className = `pixel-placeholder ${extraClass}`;
    box.style.width = width ? `${width}px` : "100%";
    box.style.height = height ? `${height}px` : "160px";
    box.style.backgroundColor = info.color || "var(--c-cream)";

    box.innerHTML = `
      <div class="placeholder-border-inner">
        <span class="placeholder-icon">${Utils.getIcon("sparkle", 18, "var(--c-plum)")}</span>
        <span class="placeholder-tag">${info.label}</span>
      </div>
    `;
    return box;
  },

  // ─── SCREEN MANAGEMENT (With subtle retro fade) ──────────
  showScreen(screenId) {
    const screens = document.querySelectorAll(".screen");
    screens.forEach(s => s.classList.remove("active"));

    const target = document.getElementById(screenId);
    if (target) {
      target.classList.add("active");
      window.scrollTo(0, 0);
    }
  },

  // ─── CONFIRMATION DIALOG (In-Theme Pixel Modal) ──────────
  showConfirm(title, message, onConfirm, onCancel) {
    Utils.sfx.pop();
    const overlay = document.createElement("div");
    overlay.className = "pixel-modal-overlay";

    const box = document.createElement("div");
    box.className = "pixel-modal-box";

    box.innerHTML = `
      <div class="pixel-modal-header">
        <span class="modal-icon">${Utils.getIcon("restart", 18, "var(--c-plum)")}</span>
        <h3>${title}</h3>
      </div>
      <p class="pixel-modal-message">${message}</p>
      <div class="pixel-modal-actions">
        <button class="pixel-btn btn-modal-cancel">Cancel</button>
        <button class="pixel-btn btn-modal-confirm">Restart</button>
      </div>
    `;

    const cancelBtn = box.querySelector(".btn-modal-cancel");
    const confirmBtn = box.querySelector(".btn-modal-confirm");

    const close = () => overlay.remove();

    cancelBtn.onclick = () => {
      Utils.sfx.click();
      close();
      if (onCancel) onCancel();
    };

    confirmBtn.onclick = () => {
      Utils.sfx.pop();
      close();
      if (onConfirm) onConfirm();
    };

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        close();
        if (onCancel) onCancel();
      }
    });

    return overlay;
  },

  // ─── GENERAL ALERT / CONTENT MODAL ───────────────────────
  showModal(title, content, onClose) {
    Utils.sfx.pop();
    const overlay = document.createElement("div");
    overlay.className = "pixel-modal-overlay";

    const box = document.createElement("div");
    box.className = "pixel-modal-box";

    const header = document.createElement("div");
    header.className = "pixel-modal-header";
    header.innerHTML = `<h3>${title}</h3>`;

    const closeTopBtn = document.createElement("button");
    closeTopBtn.className = "pixel-modal-close-icon";
    closeTopBtn.innerHTML = Utils.getIcon("close", 14, "var(--c-plum)");
    header.appendChild(closeTopBtn);
    box.appendChild(header);

    const bodyDiv = document.createElement("div");
    bodyDiv.className = "pixel-modal-body";

    if (typeof content === "string") {
      const p = document.createElement("p");
      p.innerHTML = content.replace(/\n/g, "<br>");
      bodyDiv.appendChild(p);
    } else if (content instanceof HTMLElement) {
      bodyDiv.appendChild(content);
    }
    box.appendChild(bodyDiv);

    const footer = document.createElement("div");
    footer.className = "pixel-modal-footer";
    const okBtn = document.createElement("button");
    okBtn.className = "pixel-btn";
    okBtn.textContent = "Okay!";
    footer.appendChild(okBtn);
    box.appendChild(footer);

    const dismiss = () => {
      Utils.sfx.click();
      overlay.remove();
      if (onClose) onClose();
    };

    okBtn.onclick = dismiss;
    closeTopBtn.onclick = dismiss;

    overlay.appendChild(box);
    document.body.appendChild(overlay);

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) dismiss();
    });

    return overlay;
  },

  // ─── CONFETTI EFFECT ─────────────────────────────────────
  showConfetti(container, duration = 4000) {
    const colors = [
      "var(--c-soft-pink)",
      "var(--c-dusty-rose)",
      "var(--c-butter)",
      "var(--c-sage)",
      "var(--c-accent)",
      "var(--c-cream)",
    ];

    for (let i = 0; i < 45; i++) {
      const piece = document.createElement("div");
      piece.className = "pixel-confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = `${Math.random() * 1.5}s`;
      piece.style.animationDuration = `${2 + Math.random() * 2}s`;
      const size = 6 + Math.floor(Math.random() * 8);
      piece.style.width = `${size}px`;
      piece.style.height = `${size}px`;
      container.appendChild(piece);
    }

    setTimeout(() => {
      container.querySelectorAll(".pixel-confetti-piece").forEach(c => c.remove());
    }, duration);
  },

  // ─── APPLY CSS VARIABLES ─────────────────────────────────
  applyColors() {
    const root = document.documentElement;
    if (CONFIG.colors) {
      Object.entries(CONFIG.colors).forEach(([key, value]) => {
        root.style.setProperty(`--color-${key}`, value);
      });
    }
  },

  isMobile() {
    return window.innerWidth <= 768 || window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  },

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, "0")}`;
  },
};

// Global audio unlock listener on first user interaction
window.addEventListener("pointerdown", () => Utils.initAudio(), { once: true });
window.addEventListener("keydown", () => Utils.initAudio(), { once: true });
