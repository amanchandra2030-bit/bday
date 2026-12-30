// ============================================================
// 🎂 GAME 2: CAKE PARTY — 2-Column Cake Studio & 4-Lane Rhythm
// ============================================================

const Game2 = {
  phase: "builder", // "builder" | "rhythm" | "results"
  cake: {
    base: 0,
    frosting: 0,
    toppings: ["strawberry", "hearts"],
    message: "Happy 20th Niharika!",
    candlesLit: false,
  },

  // Rhythm engine state
  rhythm: null,
  animId: null,

  // Cat animations state
  cakeBites: 0,
  litCandleCount: 0,
  _catTimers: [],
  _catChompInterval: null,
  _lightInterval: null,

  init() {
    this.phase = "builder";
    this.cakeBites = 0;
    this.clearCatAnimation();
    const saved = Utils.load("game2_cake", null);
    if (saved) {
      this.cake = Object.assign(this.cake, saved);
    }
    this.litCandleCount = this.cake.candlesLit ? 5 : 0;
    this.renderBuilder();
  },

  // ─── PART 1: CAKE BUILDER STUDIO ─────────────────────────
  renderBuilder() {
    this.phase = "builder";
    document.getElementById("screen-game2")?.classList.add("cake-decorating-active");
    if (typeof App !== "undefined" && App.updateTopBar) App.updateTopBar();

    const container = document.getElementById("game2-content");
    if (!container) return;
    container.innerHTML = "";

    const studio = document.createElement("div");
    studio.className = "cake-studio-layout";

    // ── LEFT COLUMN: Controls ──
    const controls = document.createElement("div");
    controls.className = "cake-controls-panel";

    controls.innerHTML = `
      <h3 class="panel-title">Bake & Decorate Her 20th Cake</h3>

      <!-- Step 1: Base -->
      <div class="builder-step-section">
        <span class="step-label">1. CHOOSE CAKE FLAVOR</span>
        <div class="builder-swatches-grid" id="base-swatches"></div>
      </div>

      <!-- Step 2: Frosting -->
      <div class="builder-step-section">
        <span class="step-label">2. CHOOSE FROSTING</span>
        <div class="builder-swatches-grid" id="frosting-swatches"></div>
      </div>

      <!-- Step 3: Pixel Toppings -->
      <div class="builder-step-section">
        <span class="step-label">3. ADD TOPPINGS (TAP TO TOGGLE)</span>
        <div class="builder-swatches-grid" id="toppings-swatches"></div>
      </div>

      <!-- Step 4: Custom Piped Message -->
      <div class="builder-step-section">
        <span class="step-label">4. PIPED BIRTHDAY MESSAGE</span>
        <input type="text" id="cake-msg-input" class="message-input" maxlength="24" value="${this.cake.message}" placeholder="Write a message...">
      </div>

      <!-- Actions Row -->
      <div class="builder-actions-row">
        <button id="btn-cake-undo" class="pixel-btn small">Clear / Reset</button>
        <button id="btn-cake-light" class="pixel-btn accent">${this.cake.candlesLit ? "Candles Lit 🔥" : "Light the Candles 🔥"}</button>
        <button id="btn-cake-start-rhythm" class="pixel-btn secondary" ${this.cake.candlesLit ? "" : "disabled"}>
          Play Rhythm Track →
        </button>
      </div>
    `;

    // ── RIGHT COLUMN: Live Canvas Preview ──
    const preview = document.createElement("div");
    preview.className = "cake-preview-panel";
    preview.innerHTML = `
      <div class="preview-canvas-box ${this.cake.candlesLit ? "candles-lit" : ""}" id="cake-preview-box">
        <canvas id="cake-preview-canvas" width="480" height="440"></canvas>
        <div id="cake-cat-crumbs" class="cake-cat-crumbs"></div>
        <div id="cake-cat-actor" class="cake-cat-actor" aria-hidden="true">
          <div id="cake-cat-bubble" class="cake-cat-bubble">nom nom! 🎂</div>
          <img id="cake-cat-img" src="cat/cat1.png" alt="Cat eating cake" class="cake-cat-img">
        </div>
        <div id="cake-upright-actor" class="cake-upright-actor" aria-hidden="true">
          <img src="cat/catupright.png" alt="Cat lighting candles" class="cake-upright-img">
        </div>
      </div>
      <div id="cake-status-badge" class="candles-lit-status" style="${this.cake.candlesLit ? "" : "display:none;"}">
        20 Candles are Glowing Bright!
      </div>
    `;

    studio.appendChild(controls);
    studio.appendChild(preview);
    container.appendChild(studio);

    // Populate Swatches
    this.populateBaseSwatches();
    this.populateFrostingSwatches();
    this.populateToppingSwatches();

    // Wire message input
    const msgInput = document.getElementById("cake-msg-input");
    if (msgInput) {
      msgInput.oninput = (e) => {
        this.cake.message = e.target.value;
        this.resetCatState();
        this.saveCake();
        this.drawCakePreview();
      };
    }

    // Wire Undo / Reset
    const undoBtn = document.getElementById("btn-cake-undo");
    if (undoBtn) {
      undoBtn.onclick = () => {
        Utils.sfx.click();
        this.cakeBites = 0;
        this.clearCatAnimation();
        this.cake = {
          base: 0,
          frosting: 0,
          toppings: [],
          message: "Happy 20th Niharika!",
          candlesLit: false,
        };
        this.saveCake();
        this.renderBuilder();
      };
    }

    // Wire Light Candles
    const lightBtn = document.getElementById("btn-cake-light");
    const rhythmBtn = document.getElementById("btn-cake-start-rhythm");
    const statusBadge = document.getElementById("cake-status-badge");

    if (lightBtn) {
      lightBtn.onclick = () => {
        this.resetCatState();
        this.cake.candlesLit = true;
        this.litCandleCount = 0;
        lightBtn.textContent = "Lighting Candles... 🔥";
        if (rhythmBtn) rhythmBtn.disabled = false;
        if (statusBadge) statusBadge.style.display = "none";
        this.saveCake();
        this.drawCakePreview();

        // Step 1: catupright comes and lights each of the 5 candles one by one
        document.getElementById("cake-preview-box")?.classList.add("candles-lit");
        this.startCandleLightingAnimation(() => {
          lightBtn.textContent = "Candles Lit 🔥";
          if (statusBadge) statusBadge.style.display = "block";
          // Step 2: 4 seconds after candles are lit, the other cat comes and eats the cake
          this.scheduleCatAnimation();
        });
      };
    }

    if (rhythmBtn) {
      rhythmBtn.onclick = () => {
        this.clearCatAnimation();
        Utils.sfx.pop();
        this.startRhythmPhase();
      };
    }

    // Preload cat images & render initial cake preview
    this.cakeBites = 0;
    const preload1 = new Image(); preload1.src = "cat/cat1.png";
    const preload2 = new Image(); preload2.src = "cat/cat2.png";
    const preload3 = new Image(); preload3.src = "cat/catupright.png";
    this.drawCakePreview();
  },

  clearCatAnimation() {
    if (this._catTimers && this._catTimers.length) {
      this._catTimers.forEach(t => clearTimeout(t));
      this._catTimers = [];
    }
    if (this._catChompInterval) {
      clearInterval(this._catChompInterval);
      this._catChompInterval = null;
    }
    if (this._lightInterval) {
      clearInterval(this._lightInterval);
      this._lightInterval = null;
    }
  },

  resetCatState() {
    this.clearCatAnimation();
    this.cakeBites = 0;
    const actor = document.getElementById("cake-cat-actor");
    const img = document.getElementById("cake-cat-img");
    const bubble = document.getElementById("cake-cat-bubble");
    const upright = document.getElementById("cake-upright-actor");
    if (actor) actor.classList.remove("entered", "chomping");
    if (img) img.src = "cat/cat1.png";
    if (bubble) bubble.classList.remove("visible");
    if (upright) {
      upright.classList.remove("active", "lighting");
      upright.style.left = "-130px";
    }
  },

  startCandleLightingAnimation(onDone) {
    const upright = document.getElementById("cake-upright-actor");
    if (!upright) {
      this.litCandleCount = 5;
      this.drawCakePreview();
      if (onDone) onDone();
      return;
    }

    // Candle X positions in preview-canvas-box (percentage across 440px)
    const candleLefts = ["24%", "32%", "40%", "48%", "56%"];
    let idx = 0;
    upright.classList.add("active");
    upright.style.left = candleLefts[0];

    const lightNext = () => {
      if (this.phase !== "builder") {
        this.clearCatAnimation();
        return;
      }
      if (idx >= 5) {
        clearInterval(this._lightInterval);
        this._lightInterval = null;
        upright.classList.remove("lighting");
        upright.style.left = "460px";
        const hideTimer = setTimeout(() => {
          upright.classList.remove("active");
          upright.style.left = "-130px";
          if (onDone) onDone();
        }, 420);
        this._catTimers.push(hideTimer);
        return;
      }

      upright.style.left = candleLefts[idx];
      upright.classList.add("lighting");
      setTimeout(() => upright.classList.remove("lighting"), 200);

      this.litCandleCount = idx + 1;
      this.drawCakePreview();
      Utils.playTone(500 + idx * 95, 0.11, "triangle", 0.16);
      idx++;
    };

    const startTimer = setTimeout(() => {
      lightNext();
      this._lightInterval = setInterval(lightNext, 420);
    }, 320);
    this._catTimers.push(startTimer);
  },

  scheduleCatAnimation() {
    this.clearCatAnimation();
    if (this.phase !== "builder") return;

    // Wait 4 seconds after candles are lit, then the cat enters and eats the cake
    const enterTimer = setTimeout(() => {
      if (this.phase !== "builder") return;
      const actor = document.getElementById("cake-cat-actor");
      const img = document.getElementById("cake-cat-img");
      const bubble = document.getElementById("cake-cat-bubble");
      if (!actor || !img) return;

      img.src = "cat/cat1.png"; // closed mouth while sliding in
      actor.classList.add("entered");

      // Start chomping once cat rises from behind the cake (~700ms)
      const startChompTimer = setTimeout(() => {
        if (this.phase !== "builder") return;
        let step = 0;
        const maxBites = 7;

        const doChompStep = () => {
          if (this.phase !== "builder") {
            this.clearCatAnimation();
            return;
          }

          if (step % 2 === 0) {
            // Open mouth (cat2.png)
            img.src = "cat/cat2.png";
            actor.classList.add("chomping");
          } else {
            // Close mouth (cat1.png) -> take a bite out of the cake!
            img.src = "cat/cat1.png";
            actor.classList.remove("chomping");
            if (this.cakeBites < maxBites) {
              this.cakeBites++;
              this.drawCakePreview();
              this.spawnCatCrumbs();
              Utils.sfx.chomp();
            }
          }

          step++;
          if (step >= maxBites * 2) {
            clearInterval(this._catChompInterval);
            this._catChompInterval = null;
            img.src = "cat/cat1.png";
            actor.classList.remove("chomping");
            if (bubble) {
              bubble.textContent = "nom nom! all gone! 🐾";
              bubble.classList.add("visible");
            }
          }
        };

        doChompStep();
        this._catChompInterval = setInterval(doChompStep, 320);
      }, 700);

      this._catTimers.push(startChompTimer);
    }, 4000);

    this._catTimers.push(enterTimer);
  },

  spawnCatCrumbs() {
    const box = document.getElementById("cake-cat-crumbs");
    if (!box) return;
    const baseColor = (CONFIG.cakeParty.bases[this.cake.base] || CONFIG.cakeParty.bases[0]).color;
    const frostColor = (CONFIG.cakeParty.frostings[this.cake.frosting] || CONFIG.cakeParty.frostings[0]).color;

    for (let i = 0; i < 6; i++) {
      const crumb = document.createElement("span");
      crumb.className = "cat-crumb";
      crumb.style.background = i % 2 === 0 ? baseColor : frostColor;
      crumb.style.setProperty("--dx", `${(Math.random() - 0.5) * 64}px`);
      crumb.style.setProperty("--dy", `${-18 - Math.random() * 34}px`);
      box.appendChild(crumb);
      setTimeout(() => crumb.remove(), 650);
    }
  },

  populateBaseSwatches() {
    const box = document.getElementById("base-swatches");
    if (!box) return;
    CONFIG.cakeParty.bases.forEach((b, i) => {
      const btn = document.createElement("button");
      btn.className = `swatch-btn ${this.cake.base === i ? "selected" : ""}`;
      btn.innerHTML = `<span class="swatch-dot" style="background:${b.color};"></span><span>${b.name}</span>`;
      btn.onclick = () => {
        this.cake.base = i;
        box.querySelectorAll(".swatch-btn").forEach(s => s.classList.remove("selected"));
        btn.classList.add("selected");
        Utils.sfx.click();
        this.resetCatState();
        this.saveCake();
        this.drawCakePreview();
      };
      box.appendChild(btn);
    });
  },

  populateFrostingSwatches() {
    const box = document.getElementById("frosting-swatches");
    if (!box) return;
    CONFIG.cakeParty.frostings.forEach((f, i) => {
      const btn = document.createElement("button");
      btn.className = `swatch-btn ${this.cake.frosting === i ? "selected" : ""}`;
      btn.innerHTML = `<span class="swatch-dot" style="background:${f.color};"></span><span>${f.name}</span>`;
      btn.onclick = () => {
        this.cake.frosting = i;
        box.querySelectorAll(".swatch-btn").forEach(s => s.classList.remove("selected"));
        btn.classList.add("selected");
        Utils.sfx.click();
        this.resetCatState();
        this.saveCake();
        this.drawCakePreview();
      };
      box.appendChild(btn);
    });
  },

  populateToppingSwatches() {
    const box = document.getElementById("toppings-swatches");
    if (!box) return;
    CONFIG.cakeParty.toppings.forEach((top) => {
      const btn = document.createElement("button");
      const isSel = this.cake.toppings.includes(top.id);
      btn.className = `swatch-btn ${isSel ? "selected" : ""}`;
      btn.innerHTML = `<span class="swatch-dot" style="background:${top.color};"></span><span>${top.name}</span>`;
      btn.onclick = () => {
        const idx = this.cake.toppings.indexOf(top.id);
        if (idx > -1) {
          this.cake.toppings.splice(idx, 1);
          btn.classList.remove("selected");
        } else {
          this.cake.toppings.push(top.id);
          btn.classList.add("selected");
        }
        Utils.sfx.click();
        this.resetCatState();
        this.saveCake();
        this.drawCakePreview();
      };
      box.appendChild(btn);
    });
  },

  saveCake() {
    Utils.save("game2_cake", this.cake);
  },

  // ─── PIXEL ART CAKE RENDERING (1.5x Bigger, Table, Wavy Drips, Teardrop Flames) ──
  drawCakePreview() {
    const canvas = document.getElementById("cake-preview-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const baseColor = (CONFIG.cakeParty.bases[this.cake.base] || CONFIG.cakeParty.bases[0]).color;
    const frostColor = (CONFIG.cakeParty.frostings[this.cake.frosting] || CONFIG.cakeParty.frostings[0]).color;
    const outline = "#4A142D";
    const centerX = canvas.width / 2;

    // 0. Soft warm glow behind cake when candles are lit
    if (this.cake.candlesLit && this.litCandleCount > 0 && this.cakeBites < 7) {
      ctx.save();
      ctx.fillStyle = "rgba(255, 200, 87, 0.14)";
      ctx.beginPath();
      ctx.arc(centerX, 170, 175, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 200, 87, 0.10)";
      ctx.beginPath();
      ctx.arc(centerX, 130, 115, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 1. Cozy Table Surface & Cake Stand (always visible)
    ctx.fillStyle = "#A8446E";
    ctx.fillRect(0, 366, canvas.width, 74);
    ctx.fillStyle = "#C25784";
    ctx.fillRect(0, 366, canvas.width, 14);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 366);
    ctx.lineTo(canvas.width, 366);
    ctx.stroke();

    // Cake Plate Stand resting on table
    ctx.fillStyle = "#FFF6E9";
    ctx.fillRect(centerX - 195, 342, 390, 16);
    ctx.strokeRect(centerX - 195, 342, 390, 16);

    ctx.fillStyle = "#D6C9BC";
    ctx.fillRect(centerX - 72, 358, 144, 16);
    ctx.strokeRect(centerX - 72, 358, 144, 16);

    // If all 7 bites are taken, the whole cake has been eaten!
    if (this.cakeBites >= 7) {
      return;
    }

    // Helper: Continuous wavy frosting drip path
    const drawWavyFrosting = (x, y, w, baseH, waveCount, amp) => {
      ctx.fillStyle = frostColor;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + baseH);
      const step = w / waveCount;
      for (let i = waveCount - 1; i >= 0; i--) {
        const xEnd = x + i * step;
        const xMid = xEnd + step / 2;
        const drop = baseH + amp + (i % 2) * 8;
        ctx.quadraticCurveTo(xMid, y + drop, xEnd, y + baseH);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = 4;
      ctx.stroke();
    };

    // 2. Bottom Tier (1.5x bigger: Width 340, Height 114, Top Y 228)
    const bW = 340;
    const bH = 114;
    const bX = centerX - bW / 2;
    const bY = 228;

    ctx.fillStyle = baseColor;
    ctx.fillRect(bX, bY, bW, bH);
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;
    ctx.strokeRect(bX, bY, bW, bH);

    drawWavyFrosting(bX, bY, bW, 20, 8, 18);

    // 3. Top Tier (Width 240, Height 96, Top Y 132)
    const tW = 240;
    const tH = 96;
    const tX = centerX - tW / 2;
    const tY = 132;

    ctx.fillStyle = baseColor;
    ctx.fillRect(tX, tY, tW, tH);
    ctx.strokeRect(tX, tY, tW, tH);

    drawWavyFrosting(tX, tY, tW, 18, 6, 16);

    // 4. Chunky Pixel Toppings
    this.cake.toppings.forEach((topId) => {
      this.drawPixelToppings(ctx, topId, tX, tY, tW, bX, bY, bW);
    });

    // 5. 5 Birthday Candles with Flickering Teardrop Flames
    const candleCount = 5;
    const candleSpacing = tW / (candleCount + 1);

    for (let i = 1; i <= candleCount; i++) {
      const cX = tX + i * candleSpacing;
      const cY = tY - 40;

      ctx.fillStyle = i % 2 === 0 ? "#F2668B" : "#FFC857";
      ctx.fillRect(cX - 5, cY, 10, 40);
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.strokeRect(cX - 5, cY, 10, 40);

      // Wick
      ctx.fillStyle = outline;
      ctx.fillRect(cX - 1.5, cY - 6, 3, 6);

      // Teardrop Flame
      if (this.cake.candlesLit && i <= this.litCandleCount) {
        ctx.save();
        // Outer amber teardrop
        ctx.fillStyle = "#FFC857";
        ctx.beginPath();
        ctx.moveTo(cX, cY - 28);
        ctx.bezierCurveTo(cX + 10, cY - 16, cX + 9, cY - 6, cX, cY - 6);
        ctx.bezierCurveTo(cX - 9, cY - 6, cX - 10, cY - 16, cX, cY - 28);
        ctx.fill();
        ctx.strokeStyle = "#F2668B";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Inner cream-white core
        ctx.fillStyle = "#FFF6E9";
        ctx.beginPath();
        ctx.moveTo(cX, cY - 20);
        ctx.bezierCurveTo(cX + 4, cY - 13, cX + 4, cY - 8, cX, cY - 8);
        ctx.bezierCurveTo(cX - 4, cY - 8, cX - 4, cY - 13, cX, cY - 20);
        ctx.fill();
        ctx.restore();
      }
    }

    // 6. Custom Piped Message Plaque (wrapped or resized to always fit inside plaque)
    if (this.cake.message) {
      const text = this.cake.message.trim();
      const plaqueW = bW - 36;
      const plaqueH = 44;
      const plaqueX = centerX - plaqueW / 2;
      const plaqueY = bY + 52;

      ctx.fillStyle = "#FFF6E9";
      ctx.fillRect(plaqueX, plaqueY, plaqueW, plaqueH);
      ctx.strokeStyle = outline;
      ctx.lineWidth = 3;
      ctx.strokeRect(plaqueX, plaqueY, plaqueW, plaqueH);

      const maxTextW = plaqueW - 20;
      let fontSize = 17;
      ctx.font = `700 ${fontSize}px 'Pixelify Sans', sans-serif`;
      let lines = [text];

      if (ctx.measureText(text).width > maxTextW) {
        // Try wrapping into 2 balanced lines at word boundary
        const words = text.split(/\s+/);
        if (words.length > 1) {
          let bestSplit = 1;
          let bestDiff = Infinity;
          for (let s = 1; s < words.length; s++) {
            const l1 = words.slice(0, s).join(" ");
            const l2 = words.slice(s).join(" ");
            const diff = Math.abs(ctx.measureText(l1).width - ctx.measureText(l2).width);
            if (diff < bestDiff) {
              bestDiff = diff;
              bestSplit = s;
            }
          }
          lines = [words.slice(0, bestSplit).join(" "), words.slice(bestSplit).join(" ")];
          fontSize = 14;
        }
        ctx.font = `700 ${fontSize}px 'Pixelify Sans', sans-serif`;
        while (fontSize > 10 && lines.some(l => ctx.measureText(l).width > maxTextW)) {
          fontSize--;
          ctx.font = `700 ${fontSize}px 'Pixelify Sans', sans-serif`;
        }
      }

      ctx.fillStyle = "#6E2546";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (lines.length === 1) {
        ctx.fillText(lines[0], centerX, plaqueY + plaqueH / 2);
      } else {
        const lineH = fontSize + 2;
        ctx.fillText(lines[0], centerX, plaqueY + plaqueH / 2 - lineH / 2);
        ctx.fillText(lines[1], centerX, plaqueY + plaqueH / 2 + lineH / 2);
      }
    }

    // 7. Progressive Cat Bite Marks (eat the whole cake above the plate y < 340)
    if (this.cakeBites > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, canvas.width, 340);
      ctx.clip();
      ctx.globalCompositeOperation = "destination-out";
      const biteClusters = [
        [{ x: centerX - 12, y: 120, r: 52 }, { x: centerX + 42, y: 140, r: 48 }],
        [{ x: centerX - 95, y: 155, r: 58 }, { x: centerX + 95, y: 175, r: 58 }],
        [{ x: centerX,      y: 205, r: 66 }, { x: centerX - 65, y: 230, r: 56 }],
        [{ x: centerX + 108, y: 265, r: 68 }, { x: centerX + 55, y: 295, r: 64 }],
        [{ x: centerX - 115, y: 268, r: 70 }, { x: centerX - 55, y: 298, r: 66 }],
        [{ x: centerX,      y: 285, r: 84 }, { x: centerX,      y: 318, r: 80 }],
      ];
      for (let b = 0; b < Math.min(this.cakeBites, biteClusters.length); b++) {
        biteClusters[b].forEach(c => {
          ctx.beginPath();
          ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
      ctx.restore();
    }
  },

  drawPixelToppings(ctx, type, tX, tY, tW, bX, bY, bW) {
    const outline = "#4A142D";
    ctx.lineWidth = 2.5;

    if (type === "strawberry") {
      [tX + 20, tX + tW - 38, bX + 26, bX + bW - 44].forEach((x, idx) => {
        const y = idx < 2 ? tY - 12 : bY - 12;
        ctx.fillStyle = "#F2668B";
        ctx.fillRect(x, y, 18, 18);
        ctx.strokeStyle = outline;
        ctx.strokeRect(x, y, 18, 18);
        ctx.fillStyle = "#8FD1A8";
        ctx.fillRect(x + 3, y - 5, 12, 6);
        ctx.strokeRect(x + 3, y - 5, 12, 6);
      });
    } else if (type === "cherry") {
      [tX + 58, tX + tW - 72, bX + 64, bX + bW - 78].forEach((x, idx) => {
        const y = idx < 2 ? tY - 12 : bY - 12;
        ctx.fillStyle = "#D9385A";
        ctx.fillRect(x, y, 14, 14);
        ctx.strokeStyle = outline;
        ctx.strokeRect(x, y, 14, 14);
        ctx.fillStyle = "#8FD1A8";
        ctx.fillRect(x + 6, y - 8, 3, 8);
      });
    } else if (type === "blueberry") {
      [tX + 38, tX + tW - 52, bX + 44, bX + bW - 58].forEach((x, idx) => {
        const y = idx < 2 ? tY - 8 : bY - 8;
        ctx.fillStyle = "#5C6BFF";
        ctx.fillRect(x, y, 12, 12);
        ctx.strokeStyle = outline;
        ctx.strokeRect(x, y, 12, 12);
        ctx.fillStyle = "#FFF6E9";
        ctx.fillRect(x + 3, y + 3, 3, 3);
      });
    } else if (type === "choco") {
      [tX + 16, tX + 95, tX + 175, bX + 20, bX + 135, bX + 260].forEach((x, idx) => {
        const y = idx < 3 ? tY + 6 : bY + 6;
        ctx.fillStyle = "#4A2E1F";
        ctx.fillRect(x, y, 10, 10);
        ctx.strokeStyle = outline;
        ctx.strokeRect(x, y, 10, 10);
      });
    } else if (type === "sprinkles") {
      const colors = ["#FFC857", "#F2668B", "#8FD1A8", "#89CFF0"];
      for (let i = 0; i < 16; i++) {
        ctx.fillStyle = colors[i % colors.length];
        const sx = bX + 14 + (i * 20);
        const sy = bY + 34 + (i % 2) * 12;
        ctx.fillRect(sx, sy, 10, 5);
        ctx.strokeStyle = outline;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx, sy, 10, 5);
      }
      ctx.lineWidth = 2.5;
    } else if (type === "stars") {
      [tX + 32, tX + tW - 46, bX + 95, bX + bW - 110].forEach((x, idx) => {
        const y = idx < 2 ? tY + 10 : bY + 28;
        ctx.fillStyle = "#FFC857";
        ctx.fillRect(x, y, 12, 12);
        ctx.strokeStyle = outline;
        ctx.strokeRect(x, y, 12, 12);
        ctx.fillStyle = "#FFF6E9";
        ctx.fillRect(x + 3, y + 3, 6, 6);
      });
    } else if (type === "hearts") {
      [tX + 66, tX + tW - 80, bX + 52, bX + bW - 66].forEach((x, idx) => {
        const y = idx < 2 ? tY + 10 : bY + 28;
        ctx.fillStyle = "#F2668B";
        ctx.fillRect(x, y, 14, 10);
        ctx.fillRect(x + 3, y + 10, 8, 4);
      });
    }
  },

  // ─── PART 2: 4-LANE RHYTHM CHALLENGE ─────────────────────
  startRhythmPhase() {
    this.phase = "rhythm";
    document.getElementById("screen-game2")?.classList.remove("cake-decorating-active");
    if (typeof App !== "undefined" && App.updateTopBar) App.updateTopBar();
    const container = document.getElementById("game2-content");
    if (!container) return;
    container.innerHTML = "";

    const wrapper = document.createElement("div");
    wrapper.className = "rhythm-game-wrapper";

    wrapper.innerHTML = `
      <!-- HUD Bar -->
      <div class="rhythm-header-hud">
        <span class="rhythm-score" id="rhythm-score">Score: 0</span>
        <span class="rhythm-combo" id="rhythm-combo">Combo: 0</span>
        <button id="rhythm-pause-btn" class="pixel-btn small rhythm-pause-btn">Pause</button>
      </div>

      <!-- Playfield Canvas -->
      <div class="rhythm-canvas-box">
        <canvas id="rhythm-canvas" width="380" height="420"></canvas>
        <div id="rhythm-feedback" class="rhythm-feedback-banner">PERFECT!</div>
      </div>

      <!-- Mobile Tap Lanes (Tap anywhere in lane!) -->
      <div class="rhythm-mobile-tap-lanes">
        <button class="tap-lane-btn" data-lane="0">D</button>
        <button class="tap-lane-btn" data-lane="1">F</button>
        <button class="tap-lane-btn" data-lane="2">J</button>
        <button class="tap-lane-btn" data-lane="3">K</button>
      </div>

      <!-- 3-2-1 Countdown Overlay -->
      <div id="rhythm-countdown" class="rhythm-countdown-overlay">
        <span id="countdown-val" class="countdown-number">3</span>
      </div>
    `;

    container.appendChild(wrapper);

    this.initRhythmEngine();
  },

  initRhythmEngine() {
    const canvas = document.getElementById("rhythm-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const LANES = 4;
    const laneW = canvas.width / LANES;
    const hitLineY = canvas.height - 50;

    const state = {
      score: 0,
      combo: 0,
      maxCombo: 0,
      notes: [],
      speed: 3.2,
      active: false,
      paused: false,
      spawnTimer: 0,
      duration: (CONFIG.cakeParty.rhythmGame?.duration || 25) * 1000,
      elapsed: 0,
      laneColors: ["#F7CAD0", "#DE899B", "#FCE38A", "#99B898"],
    };
    this.rhythm = state;

    // Countdown 3... 2... 1... GO!
    const countEl = document.getElementById("countdown-val");
    const countOverlay = document.getElementById("rhythm-countdown");
    let c = 3;

    Utils.sfx.pop();
    const cInterval = setInterval(() => {
      c--;
      if (c > 0) {
        if (countEl) countEl.textContent = `${c}`;
        Utils.sfx.pop();
      } else if (c === 0) {
        if (countEl) countEl.textContent = "GO!";
        Utils.sfx.correct();
      } else {
        clearInterval(cInterval);
        if (countOverlay) countOverlay.remove();
        state.active = true;
        Utils.startBgMusic();
      }
    }, 700);

    // Keyboard controls (D, F, J, K)
    const keyToLane = { d: 0, f: 1, j: 2, k: 3 };
    this._rhythmKeyHandler = (e) => {
      if (!state.active || state.paused) return;
      const lane = keyToLane[e.key.toLowerCase()];
      if (lane !== undefined) {
        e.preventDefault();
        this.hitLane(lane);
        const btn = document.querySelector(`.tap-lane-btn[data-lane="${lane}"]`);
        if (btn) {
          btn.classList.add("active");
          setTimeout(() => btn.classList.remove("active"), 120);
        }
      }
    };
    document.addEventListener("keydown", this._rhythmKeyHandler);

    // Touch / Mobile Lane buttons
    document.querySelectorAll(".tap-lane-btn").forEach(btn => {
      const lane = parseInt(btn.dataset.lane, 10);
      btn.onpointerdown = (e) => {
        e.preventDefault();
        if (!state.active || state.paused) return;
        this.hitLane(lane);
      };
    });

    // Pause Button
    const pauseBtn = document.getElementById("rhythm-pause-btn");
    if (pauseBtn) {
      pauseBtn.onclick = () => {
        state.paused = !state.paused;
        pauseBtn.textContent = state.paused ? "Resume" : "Pause";
        if (state.paused) Utils.stopBgMusic();
        else Utils.startBgMusic();
      };
    }

    // Loop
    let lastTime = performance.now();

    const loop = (now) => {
      if (this.phase !== "rhythm") return;
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (state.active && !state.paused) {
        state.elapsed += dt * 1000;

        // Spawn notes
        state.spawnTimer += dt;
        if (state.spawnTimer > 0.48) {
          state.spawnTimer = 0;
          const lane = Math.floor(Math.random() * LANES);
          state.notes.push({ lane, y: -20, hit: false, missed: false });
        }

        // Update notes
        state.notes.forEach(n => {
          n.y += state.speed * 60 * dt;
          if (!n.hit && !n.missed && n.y > hitLineY + 35) {
            n.missed = true;
            this.showFeedback("MISS", "#DE899B");
            state.combo = 0;
            this.updateHUD();
          }
        });

        // Filter old notes
        state.notes = state.notes.filter(n => n.y < canvas.height + 40);

        // Check completion
        if (state.elapsed >= state.duration) {
          state.active = false;
          setTimeout(() => this.finishRhythmGame(), 600);
          return;
        }
      }

      // Render Rhythm Game
      ctx.fillStyle = "#FFFBF5";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Lanes dividers
      ctx.strokeStyle = "rgba(59, 42, 56, 0.2)";
      ctx.lineWidth = 2;
      for (let i = 1; i < LANES; i++) {
        ctx.beginPath();
        ctx.moveTo(i * laneW, 0);
        ctx.lineTo(i * laneW, canvas.height);
        ctx.stroke();
      }

      // Hit Target Line
      ctx.fillStyle = "rgba(222, 137, 155, 0.25)";
      ctx.fillRect(0, hitLineY - 14, canvas.width, 28);
      ctx.strokeStyle = "#3B2A38";
      ctx.lineWidth = 3;
      ctx.strokeRect(0, hitLineY - 14, canvas.width, 28);

      // Hit Targets in each lane
      for (let i = 0; i < LANES; i++) {
        ctx.fillStyle = state.laneColors[i];
        ctx.fillRect(i * laneW + 8, hitLineY - 10, laneW - 16, 20);
        ctx.strokeRect(i * laneW + 8, hitLineY - 10, laneW - 16, 20);
      }

      // Notes
      state.notes.forEach(n => {
        if (n.hit) return;
        const nx = n.lane * laneW + 10;
        const nw = laneW - 20;

        ctx.fillStyle = state.laneColors[n.lane];
        ctx.fillRect(nx, n.y - 12, nw, 24);
        ctx.strokeStyle = "#3B2A38";
        ctx.lineWidth = 3;
        ctx.strokeRect(nx, n.y - 12, nw, 24);

        // Center pixel heart dot
        ctx.fillStyle = "#FFF";
        ctx.fillRect(nx + nw / 2 - 3, n.y - 3, 6, 6);
      });

      this.animId = requestAnimationFrame(loop);
    };

    this.animId = requestAnimationFrame(loop);
  },

  hitLane(lane) {
    if (!this.rhythm) return;
    const hitLineY = 420 - 50;

    // Find closest note in this lane
    const target = this.rhythm.notes.find(n => n.lane === lane && !n.hit && !n.missed && Math.abs(n.y - hitLineY) < 55);

    if (target) {
      target.hit = true;
      const diff = Math.abs(target.y - hitLineY);

      if (diff < 20) {
        // Perfect
        this.rhythm.score += 100;
        this.rhythm.combo++;
        this.showFeedback("PERFECT!", "#E07A5F");
        Utils.sfx.pop();
      } else {
        // Good
        this.rhythm.score += 60;
        this.rhythm.combo++;
        this.showFeedback("GOOD", "#99B898");
        Utils.sfx.pop();
      }

      if (this.rhythm.combo > this.rhythm.maxCombo) {
        this.rhythm.maxCombo = this.rhythm.combo;
      }
    } else {
      // Empty tap
      Utils.sfx.click();
    }

    this.updateHUD();
  },

  showFeedback(text, color) {
    const el = document.getElementById("rhythm-feedback");
    if (!el) return;
    el.textContent = text;
    el.style.color = color;
    el.classList.remove("show");
    void el.offsetWidth;
    el.classList.add("show");
  },

  updateHUD() {
    const sc = document.getElementById("rhythm-score");
    const cb = document.getElementById("rhythm-combo");
    if (sc) sc.textContent = `Score: ${this.rhythm.score}`;
    if (cb) cb.textContent = `Combo: ${this.rhythm.combo}`;
  },

  finishRhythmGame() {
    this.phase = "results";
    document.getElementById("screen-game2")?.classList.remove("cake-decorating-active");
    if (typeof App !== "undefined" && App.updateTopBar) App.updateTopBar();
    Utils.stopBgMusic();
    Utils.sfx.win();
    Utils.setGameComplete("game2");

    const container = document.getElementById("game2-content");
    if (!container) return;
    container.innerHTML = "";

    const card = document.createElement("div");
    card.className = "rhythm-results-card";

    const stars = this.rhythm.score >= 1200 ? "⭐⭐⭐" : this.rhythm.score >= 600 ? "⭐⭐" : "⭐";

    card.innerHTML = `
      <h2 style="font-size:14px;">Party Celebration Complete!</h2>
      <div class="results-stars">${stars}</div>

      <div class="results-stats-row">
        <span>Score: ${this.rhythm.score}</span>
        <span>Max Combo: ${this.rhythm.maxCombo}</span>
      </div>

      <div class="results-reward-box">
        <strong>A Sweet Note For You:</strong>
        <p>${CONFIG.cakeParty.rewardLetter || "You brought so much melody and joy to this birthday! Happy 20th!"}</p>
      </div>

      <div style="display:flex; gap:10px; justify-content:center;">
        <button class="pixel-btn secondary" id="btn-results-menu">Back to Menu</button>
      </div>
    `;

    container.appendChild(card);

    const menuBtn = document.getElementById("btn-results-menu");
    if (menuBtn) {
      menuBtn.onclick = () => App.goHome();
    }
  },

  cleanup() {
    this.clearCatAnimation();
    document.getElementById("screen-game2")?.classList.remove("cake-decorating-active");
    if (this.animId) cancelAnimationFrame(this.animId);
    if (this._rhythmKeyHandler) document.removeEventListener("keydown", this._rhythmKeyHandler);
    Utils.stopBgMusic();
  },
};
