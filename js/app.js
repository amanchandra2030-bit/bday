// ============================================================
// 🎮 APP.JS — Central Application Controller & Top Bar Engine
// ============================================================

const App = {
  currentScreen: "home",
  easterEggCount: 0,

  init() {
    Utils.applyColors();
    Utils.loadMuteState();

    // Setup persistent top bar
    this.setupTopBar();

    // Setup home screen
    Home.init();

    // Check hash for direct linking (e.g. #game1, #game2)
    const initialHash = window.location.hash.replace("#", "");
    if (["game1", "game2", "finale"].includes(initialHash)) {
      this.startGame(initialHash);
    } else {
      this.showScreen("home");
    }

    // Listen to hash changes
    window.addEventListener("hashchange", () => {
      const h = window.location.hash.replace("#", "");
      if (h === "" || h === "home") {
        if (this.currentScreen !== "home") this.goHome();
      } else if (["game1", "game2", "finale"].includes(h) && this.currentScreen !== h) {
        this.startGame(h);
      }
    });

    // Handle window blur / visibility change to avoid stuck keys & music
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        Utils.stopBgMusic();
        if (typeof Game1 !== "undefined" && Game1.keys) Game1.keys = {};
      }
    });

    // Global Esc shortcut for Menu/Pause
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.currentScreen !== "home") {
        this.goHome();
      }
    });

    console.log("Niharika's 20th Birthday app loaded!");
  },

  setupTopBar() {
    const backBtn = document.getElementById("topbar-back-btn");
    const menuBtn = document.getElementById("topbar-menu-btn");
    const resetAllBtn = document.getElementById("topbar-reset-all-btn");
    const restartBtn = document.getElementById("topbar-restart-btn");
    const muteBtn = document.getElementById("topbar-mute-btn");

    if (backBtn) {
      backBtn.innerHTML = `${Utils.getIcon("arrowLeft", 16)}`;
      backBtn.onclick = () => {
        Utils.sfx.click();
        if (this.currentScreen !== "home") {
          App.goHome();
        } else if (window.history.length > 1) {
          window.history.back();
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      };
    }

    if (menuBtn) {
      menuBtn.innerHTML = `${Utils.getIcon("house", 14)} <span class="topbar-btn-text">Menu</span>`;
      menuBtn.onclick = () => {
        Utils.sfx.click();
        App.goHome();
      };
    }

    if (resetAllBtn) {
      resetAllBtn.innerHTML = `${Utils.getIcon("restart", 14)} <span class="topbar-btn-text">Reset All</span>`;
      resetAllBtn.onclick = () => {
        App.confirmResetAll();
      };
    }

    if (restartBtn) {
      restartBtn.innerHTML = `${Utils.getIcon("restart", 16)}`;
      restartBtn.onclick = () => {
        App.confirmRestart(this.currentScreen);
      };
    }

    if (muteBtn) {
      this.updateMuteIcon();
      muteBtn.onclick = () => {
        Utils.toggleMute();
        this.updateMuteIcon();
        if (Utils._muted) Utils.stopBgMusic();
      };
    }
  },

  updateMuteIcon() {
    const muteBtn = document.getElementById("topbar-mute-btn");
    if (!muteBtn) return;
    muteBtn.innerHTML = Utils._muted
      ? Utils.getIcon("speakerMute", 16)
      : Utils.getIcon("speaker", 16);
    muteBtn.title = Utils._muted ? "Unmute Sound" : "Mute Sound";
  },

  updateTopBar() {
    const shell = document.getElementById("app-shell");
    if (shell) {
      const isNightPage =
        this.currentScreen === "home" ||
        (this.currentScreen === "game2" && (typeof Game2 === "undefined" || Game2.phase === "builder"));
      shell.classList.toggle("night-theme-active", isNightPage);
      if (isNightPage) {
        requestAnimationFrame(() => this.shuffleSillyCats());
      }
    }

    const menuBtn = document.getElementById("topbar-menu-btn");
    const resetAllBtn = document.getElementById("topbar-reset-all-btn");
    const titleEl = document.getElementById("topbar-title");
    const restartBtn = document.getElementById("topbar-restart-btn");

    if (this.currentScreen === "home") {
      if (menuBtn) menuBtn.style.display = "none";
      if (resetAllBtn) resetAllBtn.style.display = "inline-flex";
      if (titleEl) titleEl.textContent = "Niharika's 20th";
      if (restartBtn) restartBtn.style.display = "none";
    } else {
      if (menuBtn) menuBtn.style.display = "inline-flex";
      if (resetAllBtn) resetAllBtn.style.display = "none";
      if (restartBtn) restartBtn.style.display = "inline-flex";

      if (titleEl) {
        if (this.currentScreen === "game1") titleEl.textContent = "Cozy Town";
        else if (this.currentScreen === "game2") titleEl.textContent = "Cake Party";
        else if (this.currentScreen === "card") titleEl.textContent = "A Card For You";
        else if (this.currentScreen === "finale") titleEl.textContent = "Birthday Finale";
      }

      // Hide restart button on card screen
      if (this.currentScreen === "card") {
        if (restartBtn) restartBtn.style.display = "none";
      }
    }
  },

  shuffleSillyCats() {
    const leftSide = document.querySelector(".silly-cats-left");
    const rightSide = document.querySelector(".silly-cats-right");
    if (!leftSide || !rightSide) return;

    const gutter = document.querySelector(".silly-cats-gutter");
    if (!gutter) return;

    const contentEl = document.querySelector(
      "#screen-home.active .home-container, #screen-game2.cake-decorating-active .game2-container"
    );
    const gutterRect = gutter.getBoundingClientRect();
    if (gutterRect.height < 100) return;

    let leftW = 0;
    let rightW = 0;
    if (contentEl) {
      const cRect = contentEl.getBoundingClientRect();
      // Account for the 20px inner padding on home-container / game2-container
      leftW = Math.max(0, Math.floor(cRect.left + 12));
      rightW = Math.max(0, Math.floor(window.innerWidth - (cRect.right - 12)));
    }

    leftSide.style.width = `${leftW}px`;
    rightSide.style.width = `${rightW}px`;

    const pool = [
      "assets/silly-cat-cake1.png",
      "assets/silly-cat-cake2.png",
    ];
    for (let i = 1; i <= 25; i++) {
      pool.push(`assets/silly-cat-${i}.png`);
    }
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }

    let poolIdx = 0;
    const populateSide = (sideEl, width) => {
      sideEl.innerHTML = "";
      if (width < 68) return;

      const height = gutterRect.height;
      const pad = 6;
      const minSize = width < 130 ? Math.min(64, width - pad * 2) : 78;
      const maxSize = Math.min(126, width - pad * 2);
      if (maxSize < 48) return;

      const placed = [];
      const maxAttempts = 600;

      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const size = Math.round(minSize + Math.random() * (maxSize - minSize));
        const maxX = width - size - pad;
        const maxY = height - size - pad;
        if (maxX < pad || maxY < pad) continue;

        const x = Math.round(pad + Math.random() * (maxX - pad));
        const y = Math.round(pad + Math.random() * (maxY - pad));
        const cx = x + size / 2;
        const cy = y + size / 2;
        const r = size * 0.48;

        let overlaps = false;
        for (let k = 0; k < placed.length; k++) {
          const p = placed[k];
          const dx = cx - p.cx;
          const dy = cy - p.cy;
          const minDist = r + p.r + 4;
          if (dx * dx + dy * dy < minDist * minDist) {
            overlaps = true;
            break;
          }
        }
        if (overlaps) continue;

        placed.push({ cx, cy, r });

        const img = document.createElement("img");
        img.src = pool[poolIdx % pool.length];
        poolIdx++;
        img.alt = "";
        img.className = "silly-cat";
        img.style.left = `${x}px`;
        img.style.top = `${y}px`;
        img.style.width = `${size}px`;
        img.style.height = `${size}px`;

        const rot = Math.round(Math.random() * 34 - 17);
        img.style.setProperty("--rot", `${rot}deg`);
        img.style.animationDelay = `${((placed.length % 8) * 0.32).toFixed(2)}s`;
        sideEl.appendChild(img);
      }
    };

    populateSide(leftSide, leftW);
    populateSide(rightSide, rightW);

    if (!this._catResizeBound) {
      this._catResizeBound = true;
      let resizeTimer = null;
      window.addEventListener("resize", () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          const shell = document.getElementById("app-shell");
          if (shell && shell.classList.contains("night-theme-active")) {
            this.shuffleSillyCats();
          }
        }, 160);
      });
    }
  },

  showScreen(screenId) {
    this.currentScreen = screenId;
    const currentHash = window.location.hash.replace("#", "");
    const targetHash = screenId === "home" ? "" : screenId;
    if (currentHash !== targetHash) {
      history.replaceState(null, "", targetHash ? `#${targetHash}` : window.location.pathname);
    }
    this.updateTopBar();
    Utils.showScreen(`screen-${screenId}`);
  },

  updateProgress() {
    if (typeof Home !== "undefined" && Home.updateCartridges) {
      Home.updateCartridges();
    }
  },

  goHome() {
    // Stop any active games
    if (typeof Game1 !== "undefined" && Game1.cleanup) Game1.cleanup();
    if (typeof Game2 !== "undefined" && Game2.cleanup) Game2.cleanup();
    if (typeof Card !== "undefined" && Card.cleanup) Card.cleanup();

    Utils.stopBgMusic();
    this.showScreen("home");
    this.updateProgress();
  },

  startGame(gameId) {
    Utils.sfx.pop();

    // Clean up others
    if (typeof Game1 !== "undefined" && Game1.cleanup) Game1.cleanup();
    if (typeof Game2 !== "undefined" && Game2.cleanup) Game2.cleanup();
    if (typeof Card !== "undefined" && Card.cleanup) Card.cleanup();

    this.showScreen(gameId);

    if (gameId === "game1" && typeof Game1 !== "undefined") {
      Game1.init();
    } else if (gameId === "game2" && typeof Game2 !== "undefined") {
      Game2.init();
    } else if (gameId === "card" && typeof Card !== "undefined") {
      Card.init();
    }
  },

  confirmRestart(gameId) {
    let name = "this game";
    if (gameId === "game1") name = "Cozy Town";
    else if (gameId === "game2") name = "Cake Party";

    Utils.showConfirm(
      "Restart Game?",
      `Start over in ${name}? This will reset your progress in this game.`,
      () => {
        Utils.resetGameProgress(gameId);
        App.startGame(gameId);
      }
    );
  },

  confirmResetAll() {
    Utils.showConfirm(
      "Reset Everything?",
      "Start completely over? This will clear both games and your saved progress.",
      () => {
        Utils.clearAll();
        App.goHome();
      }
    );
  },

  showFinale() {
    Utils.sfx.win();
    this.showScreen("finale");

    const nameEl = document.getElementById("finale-name");
    if (nameEl) nameEl.textContent = `Happy 20th Birthday, ${CONFIG.herName}!`;

    const photoBox = document.getElementById("finale-photo");
    if (photoBox) {
      photoBox.innerHTML = "";
      photoBox.appendChild(Utils.createPlaceholder("finalePhoto", 300, 200));
    }

    const confettiCont = document.getElementById("finale-confetti-container");
    if (confettiCont) {
      Utils.showConfetti(confettiCont, 6000);
    }
  },
};

// Auto start when page loads
if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", () => App.init());
} else {
  App.init();
}
