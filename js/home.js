// ============================================================
// 🏠 HOME.JS — Home screen logic with pixel icons & cartridges
// ============================================================

const Home = {
  init() {
    // Hero title element (now displays uploaded Happy Birthday image)
    const titleEl = document.getElementById("home-title");

    const startBtn = document.getElementById("btn-start");
    if (startBtn) {
      startBtn.textContent = (CONFIG.startButtonText || "Start Adventure").replace(/✨/g, "").trim();
      startBtn.onclick = () => {
        Utils.sfx.pop();
        // Start Cozy Town or Cake Party / Finale
        const progress = Utils.getProgress();
        if (!progress.game2) App.startGame("game1");
        else App.showFinale();
      };
    }

    // Insert pixel scenes into world cards: little houses for Cozy Town, cake on a table for Cake Party
    const iconTown = document.getElementById("icon-cartridge-town");
    if (iconTown) {
      iconTown.innerHTML = `
        <svg viewBox="0 0 160 64" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true">
          <rect width="160" height="64" fill="#6E2546"/>
          <rect x="0" y="52" width="160" height="12" fill="#A8446E"/>
          <rect x="18" y="10" width="2" height="2" fill="#FFF6E9"/>
          <rect x="64" y="6" width="2" height="2" fill="#FFC857"/>
          <rect x="136" y="12" width="2" height="2" fill="#FFF6E9"/>
          <rect x="20" y="28" width="28" height="24" fill="#FFF6E9"/>
          <polygon points="16,28 34,14 52,28" fill="#F2668B"/>
          <rect x="30" y="38" width="8" height="14" fill="#6E2546"/>
          <rect x="23" y="32" width="5" height="5" fill="#FFC857"/>
          <rect x="62" y="22" width="36" height="30" fill="#FFF6E9"/>
          <polygon points="57,22 80,6 103,22" fill="#8FD1A8"/>
          <rect x="75" y="36" width="10" height="16" fill="#6E2546"/>
          <rect x="66" y="27" width="6" height="6" fill="#FFC857"/>
          <rect x="88" y="27" width="6" height="6" fill="#FFC857"/>
          <rect x="112" y="30" width="26" height="22" fill="#FFF6E9"/>
          <polygon points="108,30 125,17 142,30" fill="#FFC857"/>
          <rect x="121" y="40" width="8" height="12" fill="#6E2546"/>
          <rect x="115" y="34" width="5" height="5" fill="#F2668B"/>
        </svg>
      `;
    }

    const iconCake = document.getElementById("icon-cartridge-cake");
    if (iconCake) {
      iconCake.innerHTML = `
        <svg viewBox="0 0 160 64" width="100%" height="100%" shape-rendering="crispEdges" aria-hidden="true">
          <rect width="160" height="64" fill="#6E2546"/>
          <rect x="14" y="10" width="2" height="2" fill="#FFF6E9"/>
          <rect x="142" y="14" width="2" height="2" fill="#FFC857"/>
          <rect x="24" y="48" width="112" height="6" fill="#A8446E"/>
          <rect x="34" y="54" width="8" height="10" fill="#A8446E"/>
          <rect x="118" y="54" width="8" height="10" fill="#A8446E"/>
          <rect x="48" y="44" width="64" height="4" fill="#FFF6E9"/>
          <rect x="54" y="30" width="52" height="14" fill="#FFC857"/>
          <rect x="54" y="30" width="52" height="4" fill="#F2668B"/>
          <rect x="64" y="18" width="32" height="12" fill="#FFF6E9"/>
          <rect x="64" y="18" width="32" height="4" fill="#F2668B"/>
          <rect x="70" y="11" width="3" height="7" fill="#FFF6E9"/>
          <rect x="79" y="11" width="3" height="7" fill="#FFF6E9"/>
          <rect x="88" y="11" width="3" height="7" fill="#FFF6E9"/>
          <rect x="70" y="7" width="3" height="4" fill="#FFC857"/>
          <rect x="79" y="7" width="3" height="4" fill="#FFC857"/>
          <rect x="88" y="7" width="3" height="4" fill="#FFC857"/>
        </svg>
      `;
    }

    const iconCard = document.getElementById("icon-cartridge-card");
    if (iconCard) iconCard.innerHTML = Utils.getIcon("mail", 36, "var(--c-plum)");

    // Card NEW! badge visibility based on localStorage
    const isCardOpened = Utils.load("card_opened", false);
    const newBadge = document.getElementById("badge-card-new");
    if (newBadge) {
      newBadge.style.display = isCardOpened ? "none" : "inline-block";
    }

    // Cartridge click handlers
    document.querySelectorAll(".game-cartridge").forEach(card => {
      const gameId = card.dataset.game;
      const launch = (e) => {
        if (e) e.stopPropagation();
        Utils.sfx.click();
        if (gameId) App.startGame(gameId);
      };
      card.onclick = launch;
      const playBtn = card.querySelector(".btn-play-cartridge");
      if (playBtn) {
        playBtn.onclick = launch;
      }
      card.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          launch();
        }
      };
    });

    // Easter Egg — tap title 5 times
    if (titleEl) {
      titleEl.onclick = () => {
        App.easterEggCount++;
        Utils.sfx.pop();
        if (App.easterEggCount >= (CONFIG.easterEggClicks || 5)) {
          App.easterEggCount = 0;
          Utils.sfx.win();
          Utils.showModal("A Secret For You", CONFIG.easterEggMessage);
        }
      };
    }

    // Finale Unlock Button
    const finaleBtn = document.getElementById("btn-finale");
    if (finaleBtn) {
      finaleBtn.onclick = () => {
        App.showFinale();
      };
    }

    this.updateCartridges();
  },

  updateCartridges() {
    const progress = Utils.getProgress();
    ["game2"].forEach(id => {
      const card = document.querySelector(`.game-cartridge[data-game="${id}"]`);
      if (card) {
        if (progress[id]) {
          card.classList.add("completed");
        } else {
          card.classList.remove("completed");
        }
      }
    });

    // Progress bar (Cake Party)
    const completed = [progress.game2].filter(Boolean).length;
    const fill = document.getElementById("progress-fill");
    const countText = document.getElementById("progress-text");
    if (fill) fill.style.width = `${(completed / 1) * 100}%`;
    if (countText) countText.textContent = `${completed} / 1 Complete`;

    // Finale card
    const finaleCard = document.getElementById("home-finale-unlock-card");
    if (finaleCard) {
      finaleCard.style.display = Utils.allGamesComplete() ? "block" : "none";
    }
  },
};
