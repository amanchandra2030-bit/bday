// ============================================================
// 💌 CARD.JS — Interactive 3D Flipping Birthday Card & Book
// ============================================================

const Card = {
  opened: false,
  currentPage: 1,
  totalPages: 11,
  isScratchRevealed: false,
  pointerStartX: 0,
  pointerStartY: 0,
  isSwiping: false,

  init() {
    this.opened = Utils.load("card_opened", false);
    const lastPage = parseInt(Utils.load("card_last_page", "1"), 10) || 1;
    this.currentPage = Math.min(Math.max(lastPage, 1), this.totalPages);

    const container = document.getElementById("card-content");
    if (!container) return;
    container.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "card-screen-wrapper";
    wrapper.id = "card-screen-wrapper";

    // 1. Envelope Stage (Initial closed state)
    const envelopeStage = document.createElement("div");
    envelopeStage.className = "envelope-stage";
    envelopeStage.id = "envelope-stage";
    envelopeStage.innerHTML = `
      <div class="envelope-box" id="envelope-box">
        <div class="envelope-flap"></div>
        <div class="envelope-seal" id="envelope-seal" title="Break the seal!">
          ${Utils.getIcon("heart", 24, "var(--c-white)")}
        </div>
        <span class="envelope-stamp-badge">AIR MAIL 20✦</span>
        <div class="envelope-address-card">
          <div class="envelope-for-tag">FOR MY FAVORITE PERSON</div>
          <div class="envelope-name-text">Niharika 💕</div>
        </div>
      </div>
      <div class="envelope-tap-hint">
        <span>👆 Tap or click envelope to open</span>
        <span class="blinking-cursor">_</span>
      </div>
    `;

    // 2. Book Stage (3D Flipping Book)
    const bookStage = document.createElement("div");
    bookStage.className = "book-stage";
    bookStage.id = "book-stage";

    // Desktop Spread Container (Two pages side-by-side)
    bookStage.innerHTML = `
      <div class="book-wrapper" id="book-wrapper">
        <!-- Desktop Spread -->
        <div class="book-spread book-spread-desktop" id="book-spread-desktop">
          <div class="page-flip-zone zone-left" id="zone-desktop-left" title="Previous Page">
            <span class="flip-arrow-badge">${Utils.getIcon("arrowLeft", 16, "var(--c-plum)")}</span>
          </div>

          <div class="book-page-half left-page" id="desktop-page-left">
            <!-- Left page content dynamically injected -->
          </div>

          <div class="book-spine-crease"></div>

          <div class="book-page-half right-page" id="desktop-page-right">
            <!-- Right page content dynamically injected -->
          </div>

          <div class="page-flip-zone zone-right" id="zone-desktop-right" title="Next Page">
            <span class="flip-arrow-badge">${Utils.getIcon("arrowRight", 16, "var(--c-plum)")}</span>
          </div>
        </div>

        <!-- Mobile Single Page -->
        <div class="book-spread book-spread-mobile" id="book-spread-mobile" style="display:none;">
          <div class="book-page-half" id="mobile-page-single">
            <!-- Single mobile page content -->
          </div>
        </div>
      </div>

      <!-- Bottom Nav Controls -->
      <div class="card-bottom-controls">
        <button id="btn-card-prev" class="pixel-btn small btn-card-nav" aria-label="Previous Page">
          ${Utils.getIcon("arrowLeft", 14, "var(--c-plum)")} <span>Prev</span>
        </button>

        <div class="card-page-indicator">
          <span id="card-page-counter" class="card-page-counter">Page 1 of 11</span>
          <div class="card-dots-row" id="card-dots-row"></div>
        </div>

        <button id="btn-card-next" class="pixel-btn small btn-card-nav" aria-label="Next Page">
          <span>Next</span> ${Utils.getIcon("arrowRight", 14, "var(--c-plum)")}
        </button>
      </div>
    `;

    wrapper.appendChild(envelopeStage);
    wrapper.appendChild(bookStage);
    container.appendChild(wrapper);

    // Build pagination dots
    this.buildDots();

    // Wire up Envelope click
    envelopeStage.onclick = () => {
      this.openEnvelope();
    };

    // Wire Nav Buttons
    const prevBtn = document.getElementById("btn-card-prev");
    const nextBtn = document.getElementById("btn-card-next");
    if (prevBtn) prevBtn.onclick = () => this.prevPage();
    if (nextBtn) nextBtn.onclick = () => this.nextPage();

    // Wire Desktop click zones
    const zoneLeft = document.getElementById("zone-desktop-left");
    const zoneRight = document.getElementById("zone-desktop-right");
    if (zoneLeft) zoneLeft.onclick = () => this.prevPage();
    if (zoneRight) zoneRight.onclick = () => this.nextPage();

    // Wire Keyboard navigation
    this.boundKeyHandler = (e) => {
      if (App.currentScreen !== "card") return;
      if (e.key === "ArrowRight" || e.key === " ") {
        e.preventDefault();
        this.nextPage();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        this.prevPage();
      } else if (e.key === "Escape") {
        App.goHome();
      }
    };
    window.addEventListener("keydown", this.boundKeyHandler);

    // Responsive resize re-rendering
    this.boundResizeHandler = () => {
      this.renderSpread();
    };
    window.addEventListener("resize", this.boundResizeHandler);

    // Wire Touch / Pointer swipe gestures
    this.setupSwipeGestures(wrapper);

    // If already previously opened, offer to jump or open directly
    if (this.opened) {
      this.openEnvelope(false);
      if (this.currentPage > 1) {
        this.showResumeToast(this.currentPage);
      }
    }
  },

  buildDots() {
    const dotsRow = document.getElementById("card-dots-row");
    if (!dotsRow) return;
    dotsRow.innerHTML = "";
    for (let i = 1; i <= this.totalPages; i++) {
      const dot = document.createElement("span");
      dot.className = `card-dot ${i === this.currentPage ? "active" : ""}`;
      dot.title = `Page ${i}`;
      dot.onclick = () => this.goToPage(i);
      dotsRow.appendChild(dot);
    }
  },

  openEnvelope(animate = true) {
    const envelopeStage = document.getElementById("envelope-stage");
    const bookStage = document.getElementById("book-stage");
    const envelopeBox = document.getElementById("envelope-box");

    Utils.save("card_opened", true);
    this.opened = true;

    // Remove NEW badge on home screen tile
    const newBadge = document.getElementById("badge-card-new");
    if (newBadge) newBadge.style.display = "none";

    if (animate) {
      Utils.sfx.cardOpen();
      if (envelopeBox) envelopeBox.classList.add("opening");
      setTimeout(() => {
        if (envelopeStage) envelopeStage.style.display = "none";
        if (bookStage) {
          bookStage.classList.add("active");
          this.renderSpread();
        }
      }, 550);
    } else {
      if (envelopeStage) envelopeStage.style.display = "none";
      if (bookStage) {
        bookStage.classList.add("active");
        this.renderSpread();
      }
    }
  },

  showResumeToast(targetPage) {
    const wrapper = document.getElementById("card-screen-wrapper");
    if (!wrapper) return;
    const toast = document.createElement("div");
    toast.className = "card-resume-toast";
    toast.innerHTML = `
      <span>Welcome back! Resume on Page ${targetPage}?</span>
      <button class="pixel-btn small" id="btn-resume-yes">Resume</button>
      <button class="pixel-btn small secondary" id="btn-resume-no">Start Over</button>
    `;
    wrapper.appendChild(toast);

    toast.querySelector("#btn-resume-yes").onclick = () => {
      toast.remove();
      this.goToPage(targetPage, false);
    };
    toast.querySelector("#btn-resume-no").onclick = () => {
      toast.remove();
      this.goToPage(1, false);
    };

    setTimeout(() => {
      if (toast.parentElement) toast.remove();
    }, 6000);
  },

  nextPage() {
    const isMobile = window.innerWidth <= 820;
    if (isMobile) {
      if (this.currentPage < this.totalPages) {
        this.goToPage(this.currentPage + 1);
      }
    } else {
      if (this.currentPage === 1) {
        this.goToPage(2);
      } else if (this.currentPage < 10) {
        this.goToPage(this.currentPage + 2);
      }
    }
  },

  prevPage() {
    const isMobile = window.innerWidth <= 820;
    if (isMobile) {
      if (this.currentPage > 1) {
        this.goToPage(this.currentPage - 1);
      }
    } else {
      if (this.currentPage <= 2) {
        this.goToPage(1);
      } else {
        this.goToPage(this.currentPage - 2);
      }
    }
  },

  goToPage(pageIdx, playSound = true) {
    const isMobile = window.innerWidth <= 820;
    if (isMobile) {
      this.currentPage = Math.min(Math.max(pageIdx, 1), this.totalPages);
    } else {
      if (pageIdx <= 1) {
        this.currentPage = 1;
      } else if (pageIdx >= 10) {
        this.currentPage = 10;
      } else {
        this.currentPage = pageIdx % 2 === 0 ? pageIdx : pageIdx - 1;
      }
    }

    Utils.save("card_last_page", this.currentPage);

    if (playSound) {
      Utils.sfx.pageFlip();
    }

    this.renderSpread();

    // Trigger confetti on back cover spread
    if (this.currentPage >= 10) {
      const wrapper = document.getElementById("card-screen-wrapper");
      if (wrapper) Utils.showConfetti(wrapper, 4000);
    }
  },

  renderSpread() {
    const isMobile = window.innerWidth <= 820;
    const desktopSpread = document.getElementById("book-spread-desktop");
    const mobileSpread = document.getElementById("book-spread-mobile");

    // Update Counter & Nav state
    const counter = document.getElementById("card-page-counter");
    const prevBtn = document.getElementById("btn-card-prev");
    const nextBtn = document.getElementById("btn-card-next");

    if (isMobile) {
      if (counter) counter.textContent = `Page ${this.currentPage} of ${this.totalPages}`;
      if (prevBtn) prevBtn.disabled = this.currentPage <= 1;
      if (nextBtn) nextBtn.disabled = this.currentPage >= this.totalPages;
    } else {
      if (this.currentPage === 1) {
        if (counter) counter.textContent = `Front Cover (1 of ${this.totalPages})`;
        if (prevBtn) prevBtn.disabled = true;
        if (nextBtn) nextBtn.disabled = false;
      } else {
        const leftP = this.currentPage;
        const rightP = Math.min(this.currentPage + 1, this.totalPages);
        if (counter) counter.textContent = `Pages ${leftP} - ${rightP} of ${this.totalPages}`;
        if (prevBtn) prevBtn.disabled = false;
        if (nextBtn) nextBtn.disabled = rightP >= this.totalPages;
      }
    }

    // Update Dots
    const dots = document.querySelectorAll(".card-dot");
    dots.forEach((dot, idx) => {
      const pageNum = idx + 1;
      if (isMobile) {
        dot.classList.toggle("active", pageNum === this.currentPage);
      } else {
        if (this.currentPage === 1) {
          dot.classList.toggle("active", pageNum === 1);
        } else {
          dot.classList.toggle(
            "active",
            pageNum === this.currentPage || pageNum === this.currentPage + 1
          );
        }
      }
    });

    if (isMobile) {
      if (desktopSpread) desktopSpread.style.display = "none";
      if (mobileSpread) mobileSpread.style.display = "flex";

      const mobileContainer = document.getElementById("mobile-page-single");
      if (mobileContainer) {
        mobileContainer.innerHTML = "";
        mobileContainer.appendChild(this.buildPageDOM(this.currentPage));
      }
    } else {
      if (desktopSpread) desktopSpread.style.display = "flex";
      if (mobileSpread) mobileSpread.style.display = "none";

      const leftContainer = document.getElementById("desktop-page-left");
      const rightContainer = document.getElementById("desktop-page-right");

      if (leftContainer) {
        leftContainer.innerHTML = "";
        if (this.currentPage === 1) {
          leftContainer.appendChild(this.buildInsideCoverDOM());
        } else {
          leftContainer.appendChild(this.buildPageDOM(this.currentPage));
        }
      }

      if (rightContainer) {
        rightContainer.innerHTML = "";
        if (this.currentPage === 1) {
          rightContainer.appendChild(this.buildPageDOM(1));
        } else {
          const rightPageIdx = Math.min(this.currentPage + 1, this.totalPages);
          rightContainer.appendChild(this.buildPageDOM(rightPageIdx));
        }
      }
    }
  },

  buildInsideCoverDOM() {
    const page = document.createElement("div");
    page.className = "card-page-content-inner";
    page.style.width = "100%";
    page.style.height = "100%";
    page.style.display = "flex";
    page.style.flexDirection = "column";
    page.style.justifyContent = "center";
    page.style.alignItems = "center";
    page.style.textAlign = "center";
    page.innerHTML = `
      <div style="background: var(--c-white); border: 2px dashed var(--c-plum); padding: 24px 20px; box-shadow: var(--shadow-pixel-sm); max-width: 280px; width: 88%;">
        <span class="card-page-tag" style="margin-bottom: 8px;">✦ SPECIAL DELIVERY ✦</span>
        <div style="font-size: 38px; margin: 12px 0 8px;">💌</div>
        <h3 style="font-family: var(--font-pixel); font-size: 12px; color: var(--c-plum); margin: 6px 0; line-height: 1.5;">
          A Little Book<br>For Your 20th
        </h3>
        <p style="font-family: var(--font-body); font-size: 13.5px; color: var(--c-dusty-rose); margin: 8px 0 16px;">
          Handmade with memories, reasons, surprises and love.
        </p>
        <button class="pixel-btn small" id="btn-open-first-spread">
          Open Card →
        </button>
      </div>
    `;
    setTimeout(() => {
      const btn = page.querySelector("#btn-open-first-spread");
      if (btn) btn.onclick = () => this.nextPage();
    }, 0);
    return page;
  },

  buildPageDOM(pageIndex) {
    const page = document.createElement("div");
    page.className = "card-page-content-inner";
    page.style.width = "100%";
    page.style.height = "100%";
    page.style.display = "flex";
    page.style.flexDirection = "column";
    page.style.justifyContent = "space-between";

    const cfg = CONFIG.birthdayCard;

    switch (pageIndex) {
      // ─── PAGE 1: FRONT COVER ─────────────────────────────
      case 1: {
        page.innerHTML = `
          <div class="cover-layout">
            <span class="card-page-tag">${cfg.frontCover.tagline}</span>
            <h2 class="card-page-title" style="font-size: clamp(14px, 2.2vw, 18px); margin: 6px 0;">
              ${cfg.frontCover.title}
            </h2>

            <div class="cover-cake-art">
              <div class="cake-illustration" style="transform: scale(0.95);">
                <div class="candle c1"><div class="flame"></div></div>
                <div class="candle c2"><div class="flame"></div></div>
                <div class="cake-tier tier-top"><span class="tier-frosting"></span></div>
                <div class="cake-tier tier-base"><span class="cake-number">20</span></div>
                <div class="cake-plate"></div>
              </div>
            </div>

            <p style="font-size: 14px; line-height: 1.45; color: var(--c-plum); margin-top: 4px;">
              ${cfg.frontCover.subtitle}
            </p>

            <button class="pixel-btn small" id="btn-cover-turn" style="margin-top: 8px;">
              ${cfg.frontCover.hintText}
            </button>
          </div>
        `;
        setTimeout(() => {
          const btn = page.querySelector("#btn-cover-turn");
          if (btn) btn.onclick = () => this.nextPage();
        }, 0);
        break;
      }

      // ─── PAGE 2: INSIDE LEFT (SWEET MESSAGE) ─────────────
      case 2: {
        page.innerHTML = `
          <div class="card-page-header">
            <span class="card-page-tag">✦ CHAPTER 01</span>
            <h3 class="card-page-title">${cfg.page1Message.title}</h3>
          </div>
          <div class="card-page-body">
            <p class="card-page-text">${cfg.page1Message.text}</p>
          </div>
          <div class="card-page-footer">
            <span>PAGE 2</span>
            <span>${cfg.page1Message.signoff}</span>
          </div>
        `;
        break;
      }

      // ─── PAGE 3: INSIDE RIGHT (FIRST PICTURE TOGETHER) ────
      case 3: {
        const photoBox = Utils.createPlaceholder("cardPhoto1", 240, 150);
        page.innerHTML = `
          <div class="card-page-header">
            <span class="card-page-tag">✦ CHAPTER 02</span>
            <h3 class="card-page-title">${cfg.page2Photo.title}</h3>
          </div>
          <div class="card-page-body">
            <div class="polaroid-box">
              <div class="washi-tape-strip"></div>
              <div class="polaroid-img-slot" id="slot-card-photo1"></div>
              <div class="polaroid-caption">${cfg.page2Photo.caption}</div>
            </div>
            <p style="font-size: 13.5px; text-align: center; font-style: italic; color: var(--c-dusty-rose); margin-top: 4px;">
              "${cfg.page2Photo.note}"
            </p>
          </div>
          <div class="card-page-footer">
            <span>PAGE 3</span>
            <span>MEMORIES ✦</span>
          </div>
        `;
        setTimeout(() => {
          const slot = page.querySelector("#slot-card-photo1");
          if (slot) slot.appendChild(photoBox);
        }, 0);
        break;
      }

      // ─── PAGE 4: 20 REASONS I LOVE YOU (PART 1, 1-10) ────
      case 4: {
        const list1 = cfg.reasonsILoveYou.slice(0, 10);
        page.innerHTML = `
          <div class="card-page-header">
            <span class="card-page-tag">✦ CHAPTER 03</span>
            <h3 class="card-page-title">20 Reasons I Love You (1–10)</h3>
          </div>
          <div class="card-page-body" style="overflow-y: auto;">
            <ul class="reasons-list">
              ${list1.map(r => `<li class="reason-item">${r}</li>`).join("")}
            </ul>
          </div>
          <div class="card-page-footer">
            <span>PAGE 4</span>
            <span>CONTINUES ON PAGE 5 →</span>
          </div>
        `;
        break;
      }

      // ─── PAGE 5: 20 REASONS I LOVE YOU (PART 2, 11-20) ───
      case 5: {
        const list2 = cfg.reasonsILoveYou.slice(10, 20);
        page.innerHTML = `
          <div class="card-page-header">
            <span class="card-page-tag">✦ CHAPTER 03 (CONT.)</span>
            <h3 class="card-page-title">20 Reasons I Love You (11–20)</h3>
          </div>
          <div class="card-page-body" style="overflow-y: auto;">
            <ul class="reasons-list">
              ${list2.map(r => `<li class="reason-item">${r}</li>`).join("")}
            </ul>
          </div>
          <div class="card-page-footer">
            <span>PAGE 5</span>
            <span>...AND A BILLION MORE 💕</span>
          </div>
        `;
        break;
      }

      // ─── PAGE 6: MEMORIES COLLAGE (3 POLAROIDS) ──────────
      case 6: {
        page.innerHTML = `
          <div class="card-page-header">
            <span class="card-page-tag">✦ CHAPTER 04</span>
            <h3 class="card-page-title">${cfg.memoriesCollage.title}</h3>
          </div>
          <div class="card-page-body" style="overflow-y: auto;">
            <div class="memories-collage-grid">
              <div class="collage-polaroid tilt-left">
                <div id="slot-card-mem1"></div>
                <div class="collage-caption">${cfg.memoriesCollage.photos[0].caption}</div>
              </div>
              <div class="collage-polaroid tilt-right">
                <div id="slot-card-mem2"></div>
                <div class="collage-caption">${cfg.memoriesCollage.photos[1].caption}</div>
              </div>
              <div class="collage-polaroid">
                <div id="slot-card-mem3"></div>
                <div class="collage-caption">${cfg.memoriesCollage.photos[2].caption}</div>
              </div>
            </div>
          </div>
          <div class="card-page-footer">
            <span>PAGE 6</span>
            <span>OUR JOURNEY ✦</span>
          </div>
        `;
        setTimeout(() => {
          const s1 = page.querySelector("#slot-card-mem1");
          const s2 = page.querySelector("#slot-card-mem2");
          const s3 = page.querySelector("#slot-card-mem3");
          if (s1) s1.appendChild(Utils.createPlaceholder("cardMem1", 160, 54));
          if (s2) s2.appendChild(Utils.createPlaceholder("cardMem2", 160, 54));
          if (s3) s3.appendChild(Utils.createPlaceholder("cardMem3", 160, 54));
        }, 0);
        break;
      }

      // ─── PAGE 7: INTERACTIVE SCRATCH-OFF SURPRISE ────────
      case 7: {
        page.innerHTML = `
          <div class="card-page-header">
            <span class="card-page-tag">✦ CHAPTER 05</span>
            <h3 class="card-page-title">${cfg.scratchSurprise.title}</h3>
          </div>
          <div class="card-page-body">
            <p style="font-size: 13.5px; text-align: center; color: var(--c-plum); margin-bottom: 6px;">
              ${cfg.scratchSurprise.subtitle}
            </p>
            <div class="scratch-card-container">
              <div class="scratch-canvas-wrapper">
                <div class="scratch-hidden-coupon">
                  <span class="coupon-badge-top">${cfg.scratchSurprise.couponBadge}</span>
                  <div class="coupon-main-title">${cfg.scratchSurprise.couponTitle}</div>
                  <div class="coupon-details-text">${cfg.scratchSurprise.couponText}</div>
                  <span class="coupon-code-chip">${cfg.scratchSurprise.couponCode}</span>
                </div>
                <canvas class="scratch-foil-canvas" id="scratch-canvas" width="310" height="170"></canvas>
              </div>
              <div class="scratch-actions">
                <button class="pixel-btn small" id="btn-scratch-reveal">Scratch All ✦</button>
              </div>
            </div>
          </div>
          <div class="card-page-footer">
            <span>PAGE 7</span>
            <span>NO EXPIRY DATE!</span>
          </div>
        `;
        setTimeout(() => {
          this.initScratchCanvas(page);
        }, 0);
        break;
      }

      // ─── PAGE 8: HEARTFELT LETTER (PART 1) ───────────────
      case 8: {
        const isLocked = cfg.unlockLetterAfterGames && !Utils.allGamesComplete();
        if (isLocked) {
          page.innerHTML = `
            <div class="locked-page-box">
              <div class="lock-badge-icon">${Utils.getIcon("lock", 44, "var(--c-accent)")}</div>
              <h3 class="locked-page-title">Letter Locked for Now 🔒</h3>
              <p class="locked-page-text">${cfg.heartfeltLetter.lockedNotice}</p>
              <button class="pixel-btn small secondary" onclick="App.startGame('game1')">
                Play Cozy Town →
              </button>
            </div>
          `;
        } else {
          page.innerHTML = `
            <div class="card-page-header">
              <span class="card-page-tag">✦ CHAPTER 06</span>
              <h3 class="card-page-title">${cfg.heartfeltLetter.title} (Part 1)</h3>
            </div>
            <div class="card-page-body" style="overflow-y: auto;">
              <div class="letter-text-flow">
                <span class="letter-dropcap">M</span>${cfg.heartfeltLetter.part1.replace(/^My\s+/, "y ")}
              </div>
            </div>
            <div class="card-page-footer">
              <span>PAGE 8</span>
              <span>CONTINUES ON PAGE 9 →</span>
            </div>
          `;
        }
        break;
      }

      // ─── PAGE 9: HEARTFELT LETTER (PART 2) ───────────────
      case 9: {
        const isLocked = cfg.unlockLetterAfterGames && !Utils.allGamesComplete();
        if (isLocked) {
          page.innerHTML = `
            <div class="locked-page-box">
              <div class="lock-badge-icon">${Utils.getIcon("lock", 44, "var(--c-accent)")}</div>
              <h3 class="locked-page-title">Locked Surprise 🔒</h3>
              <p class="locked-page-text">Complete both games to unveil the full romantic letter!</p>
            </div>
          `;
        } else {
          page.innerHTML = `
            <div class="card-page-header">
              <span class="card-page-tag">✦ CHAPTER 06 (CONT.)</span>
              <h3 class="card-page-title">${cfg.heartfeltLetter.title} (Part 2)</h3>
            </div>
            <div class="card-page-body" style="overflow-y: auto;">
              <div class="letter-text-flow">
                ${cfg.heartfeltLetter.part2}
              </div>
            </div>
            <div class="card-page-footer">
              <span>PAGE 9</span>
              <span>WITH ALL MY LOVE 💕</span>
            </div>
          `;
        }
        break;
      }

      // ─── PAGE 10: MULTIMEDIA VOICE / VIDEO MESSAGE ───────
      case 10: {
        const mediaBox = Utils.createPlaceholder("cardMedia", 260, 140);
        page.innerHTML = `
          <div class="card-page-header">
            <span class="card-page-tag">✦ CHAPTER 07</span>
            <h3 class="card-page-title">${cfg.multimediaMessage.title}</h3>
          </div>
          <div class="card-page-body">
            <div class="media-player-box">
              <div id="slot-card-media"></div>
              <div class="audio-waveform-bar">
                <span class="waveform-bar"></span>
                <span class="waveform-bar"></span>
                <span class="waveform-bar"></span>
                <span class="waveform-bar"></span>
                <span class="waveform-bar"></span>
                <span class="waveform-bar"></span>
              </div>
              <p style="font-size: 13.5px; text-align: center; color: var(--c-plum); margin: 0;">
                ${cfg.multimediaMessage.note}
              </p>
            </div>
            <p style="font-size: 13.5px; text-align: center; font-style: italic; color: var(--c-dusty-rose); margin-top: 4px;">
              ${cfg.multimediaMessage.quote}
            </p>
          </div>
          <div class="card-page-footer">
            <span>PAGE 10</span>
            <span>A MELODY FOR YOU 🎵</span>
          </div>
        `;
        setTimeout(() => {
          const slot = page.querySelector("#slot-card-media");
          if (slot) slot.appendChild(mediaBox);
        }, 0);
        break;
      }

      // ─── PAGE 11: BACK COVER ─────────────────────────────
      case 11: {
        page.innerHTML = `
          <div class="back-cover-layout">
            <span class="card-page-tag">✦ THE END OF THE CARD ✦</span>
            <h2 class="card-page-title" style="font-size: 16px; margin: 4px 0;">
              ${cfg.backCover.title.replace(/\n/g, "<br>")}
            </h2>
            <div style="font-size: 32px; color: var(--c-accent); margin: 4px 0;">
              ${Utils.getIcon("heart", 36, "var(--c-accent)")}
            </div>
            <p style="font-size: 14.5px; line-height: 1.5; color: var(--c-plum);">
              ${cfg.backCover.authorNote}
            </p>
            <div style="font-family: var(--font-pixel); font-size: 8.5px; color: var(--c-dusty-rose);">
              ${cfg.backCover.dateStamp}
            </div>
            <button class="pixel-btn small" id="btn-card-back-cover" style="margin-top: 8px;">
              ${cfg.backCover.backButtonText}
            </button>
          </div>
        `;
        setTimeout(() => {
          const btn = page.querySelector("#btn-card-back-cover");
          if (btn) btn.onclick = () => this.goToPage(1);
        }, 0);
        break;
      }

      default:
        page.innerHTML = `<p>Page ${pageIndex}</p>`;
        break;
    }

    return page;
  },

  // ─── INTERACTIVE SCRATCH CARD LOGIC ──────────────────────
  initScratchCanvas(pageContainer) {
    const canvas = pageContainer.querySelector("#scratch-canvas");
    const revealBtn = pageContainer.querySelector("#btn-scratch-reveal");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;

    // Draw shimmering golden scratch foil
    ctx.fillStyle = "#E8C872";
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "#FCE38A";
    for (let i = 0; i < width; i += 8) {
      for (let j = 0; j < height; j += 8) {
        if ((i + j) % 16 === 0) {
          ctx.fillRect(i, j, 4, 4);
        }
      }
    }

    ctx.fillStyle = "#3B2A38";
    ctx.font = "bold 11px 'Press Start 2P', monospace";
    ctx.textAlign = "center";
    ctx.fillText("✦ SCRATCH ME! ✦", width / 2, height / 2 - 6);

    ctx.font = "10px sans-serif";
    ctx.fillText("Rub gently with finger or mouse", width / 2, height / 2 + 18);

    let isDrawing = false;
    let scratchedPixels = 0;

    const scratch = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (clientX - rect.left) * scaleX;
      const y = (clientY - rect.top) * scaleY;

      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(x, y, 18, 0, Math.PI * 2);
      ctx.fill();

      scratchedPixels += 25;
      if (scratchedPixels > 140 && !this.isScratchRevealed) {
        this.revealScratchCard(canvas);
      }
    };

    canvas.onpointerdown = (e) => {
      isDrawing = true;
      scratch(e.clientX, e.clientY);
    };

    canvas.onpointermove = (e) => {
      if (!isDrawing) return;
      scratch(e.clientX, e.clientY);
    };

    window.addEventListener("pointerup", () => {
      isDrawing = false;
    });

    if (revealBtn) {
      revealBtn.onclick = () => {
        this.revealScratchCard(canvas);
      };
    }
  },

  revealScratchCard(canvas) {
    if (this.isScratchRevealed) return;
    this.isScratchRevealed = true;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.pointerEvents = "none";
    Utils.sfx.win();

    const wrapper = document.getElementById("card-screen-wrapper");
    if (wrapper) Utils.showConfetti(wrapper, 3000);
  },

  // ─── SWIPE GESTURES (Pointer Events) ─────────────────────
  setupSwipeGestures(container) {
    let startX = 0;
    let startY = 0;
    let isDown = false;

    container.addEventListener("pointerdown", (e) => {
      // Don't intercept button or canvas scratch interactions
      if (e.target.closest("button") || e.target.closest("canvas") || e.target.closest(".page-flip-zone")) {
        return;
      }
      isDown = true;
      startX = e.clientX;
      startY = e.clientY;
    });

    container.addEventListener("pointerup", (e) => {
      if (!isDown) return;
      isDown = false;
      const diffX = e.clientX - startX;
      const diffY = e.clientY - startY;

      // Ensure horizontal swipe
      if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
        if (diffX < 0) {
          // Swiped left -> next page
          this.nextPage();
        } else {
          // Swiped right -> prev page
          this.prevPage();
        }
      }
    });

    container.addEventListener("pointercancel", () => {
      isDown = false;
    });
  },

  cleanup() {
    if (this.boundKeyHandler) {
      window.removeEventListener("keydown", this.boundKeyHandler);
    }
    if (this.boundResizeHandler) {
      window.removeEventListener("resize", this.boundResizeHandler);
    }
  },
};
