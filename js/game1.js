// ============================================================
// 🏘️ GAME 1: COZY TOWN — 3D Low-Poly Diorama RPG (Three.js)
// ============================================================

const Game1 = {
  // Canvas & Three.js core
  canvas: null,
  renderer: null,
  scene: null,
  camera: null,
  running: false,
  animFrame: null,

  // Grid & Scale
  MAP_W: 26,
  MAP_H: 19,
  TILE_SIZE_3D: 2.2,

  // Roblox-style camera & mouse control state
  camYaw: Math.PI, // Horizontal look angle (radians)
  camPitch: 0.52,  // Vertical tilt angle (radians)
  camDistance: 13.0,
  targetCamDistance: 13.0,
  minCamDistance: 2.8,
  maxCamDistance: 32.0,
  isPointerLocked: false,

  // Camera preset modes
  cameraMode: 0,
  camModes: [
    { name: "Roblox 3D", pitch: 0.52, dist: 13.0, fov: 46 },
    { name: "Close-up",  pitch: 0.35, dist: 5.5,  fov: 52 },
    { name: "Diorama",   pitch: 0.85, dist: 22.0, fov: 42 },
  ],

  // Player state
  player: {
    tileX: 13,
    tileY: 11,
    worldX: 0,
    worldZ: 0,
    dirAngle: Math.PI, // Facing direction in radians
    targetDirAngle: Math.PI,
    moving: false,
    speed: 5.5,
    mesh: null,
    parts: {},
    walkCycle: 0,
  },

  navTarget: null, // { worldX, worldZ, tileX, tileY }
  targetMarkerMesh: null,

  // 0: grass, 1: path, 2: water, 3: sakura tree, 4: flowers,
  // 5: door-Memory, 6: door-PostOffice, 7: door-Arcade, 8: door-Cafe, 9: door-GiftShop,
  // 11: fountain, 12: bench, 13: lantern, 14: bridge, 15: secret
  map: [
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
    [3, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 1, 1, 1, 1, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 3],
    [3, 0, 3, 0, 0, 0, 3, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 3, 0, 0, 0, 3, 0, 3],
    [3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [3, 0, 0, 0, 5, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 6, 0, 0, 0, 3],
    [3, 0, 0, 0, 1, 0, 0, 1, 0, 0, 13, 1, 0, 0, 1, 13, 0, 0, 1, 0, 0, 1, 0, 0, 0, 3],
    [3, 0, 4, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 4, 0, 3],
    [3, 2, 2, 2, 14, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 3],
    [3, 2, 2, 2, 14, 2, 2, 0, 12, 0, 0, 11, 11, 0, 0, 12, 0, 0, 0, 0, 0, 0, 4, 0, 0, 3],
    [3, 2, 15, 2, 14, 2, 2, 0, 0, 0, 0, 11, 11, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 3],
    [3, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 3],
    [3, 0, 4, 0, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 15, 0, 3],
    [3, 0, 0, 0, 1, 0, 0, 1, 0, 0, 13, 1, 0, 0, 1, 13, 0, 0, 1, 0, 0, 1, 0, 0, 0, 3],
    [3, 0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 3],
    [3, 0, 0, 0, 7, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 8, 0, 0, 0, 3],
    [3, 0, 15, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 3],
    [3, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 9, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 4, 0, 3],
    [3, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3],
    [3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3],
  ],

  // Buildings info
  buildings: {
    5: { id: "memory", fullName: "Memory House", x: 4, y: 4, roof: "#F7CAD0", wall: "#FFF9F5", sign: "Memory House 📸", mesh: null, heartMesh: null },
    7: { id: "arcade", fullName: "Arcade", x: 4, y: 14, roof: "#FCE38A", wall: "#FFF9F5", sign: "Arcade 🕹️", mesh: null, heartMesh: null },
    8: { id: "cafe", fullName: "Picture Gallery", x: 21, y: 14, roof: "#99B898", wall: "#FFF9F5", sign: "Picture Gallery 📸", mesh: null, heartMesh: null },
    9: { id: "giftshop", fullName: "Gift Shop", x: 12, y: 16, roof: "#E07A5F", wall: "#FFF9F5", sign: "Gift Shop 🎁", mesh: null, heartMesh: null },
  },

  npcs: [
    { id: "buggu", name: "buggu", x: 9, y: 4, hair: "#2C3E50", shirt: "#A3D9FF", dialogue: "Happy 20th birthday Niharika! You deserve all the happiness in the world today. Keep shining!", mesh: null },
  ],

  pets: [
    { id: "cat", name: "Fluffy 🐱", x: 19, y: 11, sound: "meow", dialogue: "*purrrrrr* Fluffy curls around your ankles and purrs happily. She wishes you a sweet birthday!", mesh: null },
    { id: "dog", name: "Bella 🐕", x: 7, y: 11, sound: "bark", dialogue: "*woof! woof!* Bella wags her tail like a propeller and gives your hand a gentle birthday boop!", mesh: null },
  ],

  secretNotes: [
    { x: 2, y: 9, title: "Secret Note: Lotus Pond", text: "Remember our first quiet walk by the water? My heart was beating so fast. I love you more and more every single day.", mesh: null },
    { x: 23, y: 11, title: "Secret Note: Flower Grove", text: "You brighten every room you walk into. Happy 20th Birthday, my favorite person in the entire universe!", mesh: null },
    { x: 2, y: 15, title: "Secret Note: Behind Arcade", text: "You're my Player 2 for life. Infinite continues, zero game overs, and endless love always!", mesh: null },
  ],

  fountainFortunes: [
    "Wish Granted: That your 20s bring you endless warmth, adventure, and dreams fulfilled!",
    "Wish Granted: A lifetime supply of warm hugs, happy laughs, and cozy late-night talks.",
    "Wish Granted: That you always remember how deeply loved and cherished you are.",
    "Wish Granted: Future flights and passport stamps in Paris, Tokyo, and beyond!",
    "Wish Granted: An unforgettable 20th birthday year filled with beautiful surprises!",
  ],
  fountainWishIdx: 0,
  fountainMesh: null,
  fountainCoinMesh: null,

  hearts: { memory: false, arcade: false, cafe: false, giftshop: false },

  // Particles & Animations
  petals3D: [],
  waterSurfaceMesh: null,
  smokePuffs: [],

  // Controls & Interaction
  keys: {},
  dpadDirs: { up: false, down: false, left: false, right: false },
  nearbyInteractable: null,
  activeDialogue: null,
  raycaster: null,
  pointerVector: null,
  groundPlaneMesh: null,

  // ─── INITIALIZATION ───────────────────────────────────────
  init() {
    this.canvas = document.getElementById("game1-canvas");
    if (!this.canvas) return;

    this.hearts = Utils.load("game1_hearts", { memory: false, arcade: false, cafe: false, giftshop: false });
    this.inGiftShopRoom = false;
    this.giftShopScene = null;
    this.giftShopItems = [];
    this.giftShopSavedState = null;

    // Ensure THREE is available
    if (typeof THREE === "undefined") {
      console.error("Three.js is not loaded!");
      return;
    }

    this.initThree();
    this.buildWorld();
    this.buildPlayer();
    this.setupListeners();
    this.updateHUD();

    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame(() => this.resizeCanvas());
    this.gameLoop();

    Utils.startBgMusic();
  },

  tileToWorldX(tx) {
    return (tx - (this.MAP_W - 1) / 2) * this.TILE_SIZE_3D;
  },

  tileToWorldZ(ty) {
    return (ty - (this.MAP_H - 1) / 2) * this.TILE_SIZE_3D;
  },

  worldToTileX(wx) {
    return Math.round(wx / this.TILE_SIZE_3D + (this.MAP_W - 1) / 2);
  },

  worldToTileZ(wz) {
    return Math.round(wz / this.TILE_SIZE_3D + (this.MAP_H - 1) / 2);
  },

  initThree() {
    const container = document.getElementById("game1-canvas-container");
    const width = Math.max(1, (container && container.clientWidth) ? container.clientWidth : window.innerWidth);
    const height = Math.max(1, (container && container.clientHeight) ? container.clientHeight : (window.innerHeight - 54));

    // Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color("#CDE7F5");
    this.scene.fog = new THREE.Fog("#CDE7F5", 52, 120);

    // Camera
    const mode = this.camModes[this.cameraMode];
    this.camera = new THREE.PerspectiveCamera(mode.fov, width / height, 0.5, 200);
    this.updateCameraImmediate();

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance",
    });
    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.NoToneMapping; // Handled in final Colour Grading pass

    // Build procedural PBR textures & post-processing pipeline
    this.pbr = this.createPBRTextures();
    this.setupPostProcessing(width, height);
    this.volumetricUniforms = [];
    this.reflectionUniforms = null;

    // Lighting (Warm cozy pastel sunlight)
    const ambientLight = new THREE.AmbientLight("#FFF5EA", 0.52);
    this.scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight("#FFEBF0", "#78AC78", 0.38);
    hemiLight.position.set(0, 30, 0);
    this.scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight("#FFF8EC", 0.85);
    sunLight.position.set(22, 34, 20);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 90;
    sunLight.shadow.camera.left = -34;
    sunLight.shadow.camera.right = 34;
    sunLight.shadow.camera.top = 34;
    sunLight.shadow.camera.bottom = -34;
    sunLight.shadow.bias = -0.0004;
    this.scene.add(sunLight);

    // Raycasting utilities for ground click
    this.raycaster = new THREE.Raycaster();
    this.pointerVector = new THREE.Vector2();
  },

  // ─── 1. PROCEDURAL PBR TEXTURES (Albedo + Roughness + Bump) ──
  createPBRTextures() {
    const maxAniso = Math.min(8, this.renderer ? this.renderer.capabilities.getMaxAnisotropy() : 4);
    const makeTex = (size, repeat, drawFn) => {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const ctx = c.getContext("2d");
      drawFn(ctx, size);
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeat, repeat);
      tex.anisotropy = maxAniso;
      return tex;
    };

    // Grass PBR
    const grassMap = makeTex(256, 12, (ctx, s) => {
      ctx.fillStyle = "#79B579";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1400; i++) {
        const x = Math.random() * s, y = Math.random() * s;
        ctx.fillStyle = i % 3 === 0 ? "rgba(155,212,135,0.45)" : i % 3 === 1 ? "rgba(82,140,82,0.42)" : "rgba(108,170,102,0.35)";
        ctx.fillRect(x, y, 2 + Math.random() * 2, 4 + Math.random() * 4);
      }
    });
    const grassRough = makeTex(256, 12, (ctx, s) => {
      ctx.fillStyle = "#D8D8D8";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        const v = 185 + Math.floor(Math.random() * 65);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * s, Math.random() * s, 3, 5);
      }
    });
    const grassBump = makeTex(256, 12, (ctx, s) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1000; i++) {
        const v = 90 + Math.floor(Math.random() * 110);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * s, Math.random() * s, 2, 4);
      }
    });

    // Cobblestone PBR (crisp warm sandstone pavers)
    const cobbleMap = makeTex(256, 2, (ctx, s) => {
      ctx.fillStyle = "#9C8970";
      ctx.fillRect(0, 0, s, s);
      const cell = 64;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const ox = (r % 2) * 16;
          const x = (c * cell + ox) % s;
          const y = r * cell;
          const shade = 205 + ((r * 7 + c * 13) % 24);
          ctx.fillStyle = `rgb(${shade}, ${shade - 16}, ${shade - 38})`;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(x + 4, y + 4, cell - 8, cell - 8, 12) : ctx.fillRect(x + 4, y + 4, cell - 8, cell - 8);
          ctx.fill();
        }
      }
    });
    const cobbleBump = makeTex(256, 2, (ctx, s) => {
      ctx.fillStyle = "#303030";
      ctx.fillRect(0, 0, s, s);
      const cell = 64;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const ox = (r % 2) * 16;
          const x = (c * cell + ox) % s;
          const y = r * cell;
          ctx.fillStyle = "#DCDCDC";
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(x + 5, y + 5, cell - 10, cell - 10, 11) : ctx.fillRect(x + 5, y + 5, cell - 10, cell - 10);
          ctx.fill();
        }
      }
    });
    const cobbleRough = makeTex(256, 2, (ctx, s) => {
      ctx.fillStyle = "#ECECEC";
      ctx.fillRect(0, 0, s, s);
      const cell = 64;
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          const ox = (r % 2) * 16;
          const x = (c * cell + ox) % s;
          const y = r * cell;
          ctx.fillStyle = "#9C9C9C";
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(x + 5, y + 5, cell - 10, cell - 10, 11) : ctx.fillRect(x + 5, y + 5, cell - 10, cell - 10);
          ctx.fill();
        }
      }
    });

    // Wood Plank PBR
    const woodMap = makeTex(256, 2, (ctx, s) => {
      ctx.fillStyle = "#8C562C";
      ctx.fillRect(0, 0, s, s);
      for (let p = 0; p < 8; p++) {
        const y = p * 32;
        ctx.fillStyle = p % 2 === 0 ? "#965E32" : "#804C25";
        ctx.fillRect(0, y + 1, s, 30);
        for (let g = 0; g < 18; g++) {
          ctx.fillStyle = "rgba(45,22,8,0.16)";
          ctx.fillRect(0, y + 2 + Math.random() * 26, s, 1.5);
        }
      }
    });
    const woodBump = makeTex(256, 2, (ctx, s) => {
      ctx.fillStyle = "#B8B8B8";
      ctx.fillRect(0, 0, s, s);
      for (let p = 0; p < 8; p++) {
        ctx.fillStyle = "#2A2A2A";
        ctx.fillRect(0, p * 32, s, 2);
        for (let g = 0; g < 14; g++) {
          ctx.fillStyle = "rgba(90,90,90,0.35)";
          ctx.fillRect(0, p * 32 + 3 + Math.random() * 26, s, 1.5);
        }
      }
    });

    // Cottage Stucco PBR
    const stuccoBump = makeTex(256, 3, (ctx, s) => {
      ctx.fillStyle = "#909090";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 1600; i++) {
        const v = 110 + Math.floor(Math.random() * 80);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * s, Math.random() * s, 3, 3);
      }
    });

    // Roof Shingles PBR
    const roofBump = makeTex(256, 4, (ctx, s) => {
      ctx.fillStyle = "#555555";
      ctx.fillRect(0, 0, s, s);
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const x = c * 32 + (r % 2) * 16;
          const y = r * 32;
          ctx.fillStyle = "#D4D4D4";
          ctx.fillRect((x % s) + 2, y + 2, 28, 28);
        }
      }
    });

    // Stone Fountain PBR
    const stoneBump = makeTex(256, 2, (ctx, s) => {
      ctx.fillStyle = "#9A9A9A";
      ctx.fillRect(0, 0, s, s);
      for (let i = 0; i < 900; i++) {
        const v = 100 + Math.floor(Math.random() * 100);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * s, Math.random() * s, 4, 2);
      }
    });

    return {
      grassMap, grassRough, grassBump,
      cobbleMap, cobbleBump, cobbleRough,
      woodMap, woodBump,
      stuccoBump,
      roofBump,
      stoneBump,
    };
  },

  // ─── 3D WORLD CONSTRUCTION ────────────────────────────────
  buildWorld() {
    const T = this.TILE_SIZE_3D;
    const totalW = this.MAP_W * T;
    const totalD = this.MAP_H * T;

    // 1. Base Diorama Island Slab (with Grass PBR)
    const groundGeo = new THREE.BoxGeometry(totalW + 2, 1.2, totalD + 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      map: this.pbr.grassMap,
      roughnessMap: this.pbr.grassRough,
      bumpMap: this.pbr.grassBump,
      bumpScale: 0.06,
      roughness: 0.88,
      metalness: 0.0,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.set(0, -0.6, 0);
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Diorama earth underlayer (rich terracotta brown)
    const earthGeo = new THREE.BoxGeometry(totalW + 2.2, 0.8, totalD + 2.2);
    const earthMat = new THREE.MeshStandardMaterial({
      color: "#6A4A35",
      bumpMap: this.pbr.stuccoBump,
      bumpScale: 0.08,
      roughness: 0.95,
    });
    const earth = new THREE.Mesh(earthGeo, earthMat);
    earth.position.set(0, -1.5, 0);
    this.scene.add(earth);

    // Invisible ground plane for raycasting click-to-move
    const planeGeo = new THREE.PlaneGeometry(totalW + 20, totalD + 20);
    const planeMat = new THREE.MeshBasicMaterial({ visible: false });
    this.groundPlaneMesh = new THREE.Mesh(planeGeo, planeMat);
    this.groundPlaneMesh.rotation.x = -Math.PI / 2;
    this.groundPlaneMesh.position.y = 0;
    this.scene.add(this.groundPlaneMesh);

    // 2. Paths, Water, Bridge, Trees, Props from tile map
    this.generateTerrainFeatures();

    // 2b. Procedural Instanced Grass, Wildflowers, Pebbles & Bushes
    this.generateProceduralInstances();

    // 3. Buildings
    this.generateBuildings();

    // 4. Grand Wishing Fountain
    this.generateFountain();

    // 5. NPCs & Pets
    this.generateNPCsAndPets();

    // 6. Secret Notes
    this.generateSecretNotes();

    // 7. Drifting Sakura Petals
    this.generatePetals();

    // 8. Navigation Target Ring
    this.generateTargetMarker();

    // 9. Chimney Smoke & Fountain Water Spray
    this.createChimneySmoke();
    this.createFountainSpray();

    // 10. Volumetric Sun Shafts
    this.generateVolumetricLights();
  },

  createChimneySmoke() {
    this.smokePuffs = [];
    const smokeGeo = new THREE.SphereGeometry(0.12, 6, 6);
    const smokeMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.65 });

    const chimneys = [
      { x: 4 + 3.2 * 0.32, y: 3.5 - 2.6 * 0.2, h: 2.2 + 0.9 },
      { x: 21 + 3.2 * 0.32, y: 3.5 - 2.6 * 0.2, h: 2.2 + 0.9 },
      { x: 4 + 3.2 * 0.32, y: 13.5 - 2.6 * 0.2, h: 2.2 + 0.9 },
      { x: 21 + 3.2 * 0.32, y: 13.5 - 2.6 * 0.2, h: 2.2 + 0.9 },
      { x: 12 + 3.4 * 0.32, y: 15.5 - 2.6 * 0.2, h: 2.2 + 0.9 },
    ];

    chimneys.forEach(c => {
      const wx = this.tileToWorldX(c.x);
      const wz = this.tileToWorldZ(c.y);
      for (let i = 0; i < 4; i++) {
        const mesh = new THREE.Mesh(smokeGeo, smokeMat.clone());
        mesh.position.set(wx, c.h + i * 0.3, wz);
        mesh.scale.setScalar(1 + i * 0.3);
        this.scene.add(mesh);
        this.smokePuffs.push({
          mesh,
          baseX: wx,
          baseY: c.h,
          baseZ: wz,
          offsetY: i * 0.3,
          speed: 0.4 + Math.random() * 0.2,
        });
      }
    });
  },

  createFountainSpray() {
    this.fountainSpray = [];
    const sprayGeo = new THREE.SphereGeometry(0.06, 4, 4);
    const sprayMat = new THREE.MeshBasicMaterial({ color: "#B8E4F8", transparent: true, opacity: 0.8 });
    const fx = this.tileToWorldX(12.0);
    const fz = this.tileToWorldZ(8.5);

    for (let i = 0; i < 8; i++) {
      const mesh = new THREE.Mesh(sprayGeo, sprayMat);
      mesh.position.set(fx, 2.05, fz);
      this.scene.add(mesh);
      const angle = (i / 8) * Math.PI * 2;
      this.fountainSpray.push({
        mesh,
        angle,
        progress: Math.random(),
        fx,
        fz,
      });
    }
  },

  generateTerrainFeatures() {
    const T = this.TILE_SIZE_3D;

    // PBR Materials
    const pathMat = new THREE.MeshStandardMaterial({
      color: "#F3E9D8",
      map: this.pbr.cobbleMap,
      roughnessMap: this.pbr.cobbleRough,
      bumpMap: this.pbr.cobbleBump,
      bumpScale: 0.05,
      roughness: 0.78,
    });
    const pathDarkMat = new THREE.MeshStandardMaterial({
      color: "#E3D4BC",
      map: this.pbr.cobbleMap,
      roughnessMap: this.pbr.cobbleRough,
      bumpMap: this.pbr.cobbleBump,
      bumpScale: 0.05,
      roughness: 0.82,
    });
    const woodBridgeMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      map: this.pbr.woodMap,
      bumpMap: this.pbr.woodBump,
      bumpScale: 0.06,
      roughness: 0.74,
    });
    const benchMat = new THREE.MeshStandardMaterial({
      color: "#D9B99B",
      map: this.pbr.woodMap,
      bumpMap: this.pbr.woodBump,
      bumpScale: 0.05,
      roughness: 0.78,
    });

    // Planar Reflective Water Pool
    const waterX = this.tileToWorldX(3.5);
    const waterZ = this.tileToWorldZ(8.0);
    const waterW = 6 * T - 0.2;
    const waterD = 3 * T - 0.2;
    this.setupPlanarReflection(waterX, 0.12, waterZ, waterW, waterD);

    // Water basin sunken rim & floor
    const basinGeo = new THREE.BoxGeometry(6 * T + 0.4, 0.6, 3 * T + 0.4);
    const basinMat = new THREE.MeshStandardMaterial({
      color: "#4B7A4B",
      map: this.pbr.grassMap,
      bumpMap: this.pbr.grassBump,
      bumpScale: 0.05,
      roughness: 0.9,
    });
    const basinMesh = new THREE.Mesh(basinGeo, basinMat);
    basinMesh.position.set(waterX, -0.4, waterZ);
    this.scene.add(basinMesh);

    // Lily pads on water
    const padGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.02, 12);
    const padMat = new THREE.MeshStandardMaterial({ color: "#458B45", roughness: 0.7 });
    const flowerGeo = new THREE.SphereGeometry(0.12, 6, 6);
    const flowerMat = new THREE.MeshStandardMaterial({ color: "#FFB5C5", roughness: 0.5 });

    const lilyCoords = [
      { x: 1.8, y: 7.6 },
      { x: 2.7, y: 8.8 },
      { x: 5.4, y: 7.5 },
      { x: 5.6, y: 8.7 },
    ];
    lilyCoords.forEach((lc, i) => {
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(this.tileToWorldX(lc.x), 0.13, this.tileToWorldZ(lc.y));
      this.scene.add(pad);

      if (i % 2 === 0) {
        const fl = new THREE.Mesh(flowerGeo, flowerMat);
        fl.position.set(pad.position.x, 0.22, pad.position.z);
        this.scene.add(fl);
      }
    });

    // Loop through map tiles
    for (let y = 0; y < this.MAP_H; y++) {
      for (let x = 0; x < this.MAP_W; x++) {
        const tile = this.map[y][x];
        const wx = this.tileToWorldX(x);
        const wz = this.tileToWorldZ(y);

        // Cobblestone path
        if (tile === 1 || (tile >= 5 && tile <= 9)) {
          const pathGeo = new THREE.BoxGeometry(T * 0.96, 0.08, T * 0.96);
          const mat = (x + y) % 2 === 0 ? pathMat : pathDarkMat;
          const slab = new THREE.Mesh(pathGeo, mat);
          slab.position.set(wx, 0.04, wz);
          slab.receiveShadow = true;
          this.scene.add(slab);

          // Small decorative stone pavers
          for (let p = 0; p < 2; p++) {
            const paverGeo = new THREE.BoxGeometry(0.35, 0.02, 0.25);
            const paver = new THREE.Mesh(paverGeo, pathDarkMat);
            paver.position.set(wx + (p === 0 ? 0.35 : -0.35), 0.085, wz + (p === 0 ? -0.3 : 0.35));
            this.scene.add(paver);
          }
        }
        // Wooden Bridge over water
        else if (tile === 14) {
          const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(T * 0.98, 0.18, T * 0.98), woodBridgeMat);
          bridgeDeck.position.set(wx, 0.16, wz);
          bridgeDeck.castShadow = true;
          bridgeDeck.receiveShadow = true;
          this.scene.add(bridgeDeck);

          // Bridge railings
          const railGeo = new THREE.BoxGeometry(0.12, 0.45, T * 0.98);
          const railL = new THREE.Mesh(railGeo, woodBridgeMat);
          railL.position.set(wx - T * 0.42, 0.42, wz);
          railL.castShadow = true;
          this.scene.add(railL);

          const railR = new THREE.Mesh(railGeo, woodBridgeMat);
          railR.position.set(wx + T * 0.42, 0.42, wz);
          railR.castShadow = true;
          this.scene.add(railR);
        }
        // Sakura Trees
        else if (tile === 3) {
          this.createTree(wx, wz);
        }
        // Flowers
        else if (tile === 4) {
          this.createFlowerPatch(wx, wz);
        }
        // Benches
        else if (tile === 12) {
          const bench = new THREE.Group();
          const seat = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.5), benchMat);
          seat.position.y = 0.35;
          const back = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.4, 0.1), benchMat);
          back.position.set(0, 0.6, -0.2);
          const legGeo = new THREE.BoxGeometry(0.1, 0.35, 0.4);
          const leg1 = new THREE.Mesh(legGeo, benchMat);
          leg1.position.set(-0.6, 0.175, 0);
          const leg2 = new THREE.Mesh(legGeo, benchMat);
          leg2.position.set(0.6, 0.175, 0);
          bench.add(seat, back, leg1, leg2);
          bench.position.set(wx, 0, wz);
          bench.castShadow = true;
          this.scene.add(bench);
        }
        // Street Lanterns
        else if (tile === 13) {
          this.createStreetLantern(wx, wz);
        }
      }
    }
  },

  createTree(x, z) {
    const tree = new THREE.Group();

    // Trunk
    const trunkMat = new THREE.MeshStandardMaterial({ color: "#6A4526", roughness: 0.9 });
    const trunkGeo = new THREE.CylinderGeometry(0.24, 0.36, 1.8, 8);
    const trunk = new THREE.Mesh(trunkGeo, trunkMat);
    trunk.position.y = 0.9;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    tree.add(trunk);

    // Fluffy Sakura Canopy (overlapping soft pink spheres)
    const foliageMat1 = new THREE.MeshStandardMaterial({ color: "#F7CAD0", roughness: 0.7 });
    const foliageMat2 = new THREE.MeshStandardMaterial({ color: "#FFB5C5", roughness: 0.65 });
    const foliageMat3 = new THREE.MeshStandardMaterial({ color: "#FFF0F4", roughness: 0.6 });

    const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.1, 8, 8), foliageMat1);
    c1.position.set(0, 2.3, 0);
    c1.castShadow = true;
    tree.add(c1);

    const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.85, 7, 7), foliageMat2);
    c2.position.set(-0.55, 2.1, 0.3);
    c2.castShadow = true;
    tree.add(c2);

    const c3 = new THREE.Mesh(new THREE.SphereGeometry(0.9, 7, 7), foliageMat2);
    c3.position.set(0.55, 2.05, -0.25);
    c3.castShadow = true;
    tree.add(c3);

    const c4 = new THREE.Mesh(new THREE.SphereGeometry(0.75, 6, 6), foliageMat3);
    c4.position.set(0.1, 2.75, 0.1);
    c4.castShadow = true;
    tree.add(c4);

    tree.position.set(x, 0, z);
    this.scene.add(tree);
  },

  createFlowerPatch(x, z) {
    const group = new THREE.Group();
    const colors = ["#F7CAD0", "#FCE38A", "#C5A3FF", "#FFFFFF", "#FF9999"];
    const stemGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.3, 4);
    const stemMat = new THREE.MeshStandardMaterial({ color: "#4D854D" });
    const bloomGeo = new THREE.SphereGeometry(0.12, 6, 6);

    for (let i = 0; i < 7; i++) {
      const fx = (Math.random() - 0.5) * 1.3;
      const fz = (Math.random() - 0.5) * 1.3;
      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.position.set(fx, 0.15, fz);

      const bMat = new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.6 });
      const bloom = new THREE.Mesh(bloomGeo, bMat);
      bloom.position.set(fx, 0.32, fz);

      group.add(stem, bloom);
    }

    group.position.set(x, 0, z);
    this.scene.add(group);
  },

  createStreetLantern(x, z) {
    const lantern = new THREE.Group();
    const ironMat = new THREE.MeshStandardMaterial({ color: "#2B212A", roughness: 0.5, metalness: 0.6 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: "#FFEBA8",
      emissive: "#FFD15C",
      emissiveIntensity: 1.55,
      roughness: 0.2,
    });

    // Base & Post
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 0.25, 8), ironMat);
    base.position.y = 0.125;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 8), ironMat);
    post.position.y = 1.25;
    post.castShadow = true;

    // Lamp Top
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.55, 0.45), glassMat);
    lamp.position.y = 2.45;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.3, 4), ironMat);
    roof.position.y = 2.85;
    roof.rotation.y = Math.PI / 4;

    // Warm Point Light
    const pl = new THREE.PointLight("#FFE082", 0.85, 8, 1.8);
    pl.position.set(0, 2.5, 0);

    // Volumetric warm light cone under lantern (subtle)
    const haloCone = this.createVolumetricCone(1.1, 2.2, "#FFE082", 0.08);
    haloCone.position.y = 1.2;

    lantern.add(base, post, lamp, roof, pl, haloCone);
    lantern.position.set(x, 0, z);
    this.scene.add(lantern);
  },

  // ─── 2. PROCEDURAL INSTANCING (Grass, Wildflowers, Pebbles, Bushes) ──
  generateProceduralInstances() {
    const T = this.TILE_SIZE_3D;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    // Collect eligible grass tiles
    const grassTiles = [];
    const shorelineTiles = [];
    for (let y = 0; y < this.MAP_H; y++) {
      for (let x = 0; x < this.MAP_W; x++) {
        const t = this.map[y][x];
        if (t === 0 || t === 4) grassTiles.push({ x, y });
        if (t === 0 && ((x >= 0 && x <= 7 && y >= 6 && y <= 10) || (x >= 10 && x <= 14 && y >= 7 && y <= 10))) {
          shorelineTiles.push({ x, y });
        }
      }
    }

    // A. Instanced Grass Blades (~1,800 blades)
    const grassCount = Math.min(1800, grassTiles.length * 7);
    const bladeGeo = new THREE.ConeGeometry(0.055, 0.32, 3);
    bladeGeo.translate(0, 0.16, 0);
    const bladeMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      roughness: 0.85,
      metalness: 0.0,
    });
    const grassInst = new THREE.InstancedMesh(bladeGeo, bladeMat, grassCount);
    grassInst.receiveShadow = true;

    const grassPalette = ["#6EB46E", "#82C478", "#5E9E5E", "#98D186", "#74BA70"];
    for (let i = 0; i < grassCount; i++) {
      const tile = grassTiles[i % grassTiles.length];
      const wx = this.tileToWorldX(tile.x) + (Math.random() - 0.5) * T * 0.92;
      const wz = this.tileToWorldZ(tile.y) + (Math.random() - 0.5) * T * 0.92;
      dummy.position.set(wx, 0, wz);
      dummy.rotation.set((Math.random() - 0.5) * 0.25, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.25);
      const s = 0.7 + Math.random() * 0.85;
      dummy.scale.set(s, 0.75 + Math.random() * 0.8, s);
      dummy.updateMatrix();
      grassInst.setMatrixAt(i, dummy.matrix);
      color.set(grassPalette[i % grassPalette.length]);
      grassInst.setColorAt(i, color);
    }
    grassInst.instanceMatrix.needsUpdate = true;
    if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
    this.scene.add(grassInst);

    // B. Instanced Wildflowers (~260 blooms)
    const flowerCount = 260;
    const flGeo = new THREE.DodecahedronGeometry(0.08, 0);
    const flMat = new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.6 });
    const flInst = new THREE.InstancedMesh(flGeo, flMat, flowerCount);
    const flPalette = ["#FFB5C5", "#FCE38A", "#FFFFFF", "#D8B5FF", "#FF9AA2"];
    for (let i = 0; i < flowerCount; i++) {
      const tile = grassTiles[(i * 11) % grassTiles.length];
      const wx = this.tileToWorldX(tile.x) + (Math.random() - 0.5) * T * 0.85;
      const wz = this.tileToWorldZ(tile.y) + (Math.random() - 0.5) * T * 0.85;
      dummy.position.set(wx, 0.16 + Math.random() * 0.08, wz);
      dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
      dummy.scale.setScalar(0.75 + Math.random() * 0.6);
      dummy.updateMatrix();
      flInst.setMatrixAt(i, dummy.matrix);
      color.set(flPalette[i % flPalette.length]);
      flInst.setColorAt(i, color);
    }
    flInst.instanceMatrix.needsUpdate = true;
    if (flInst.instanceColor) flInst.instanceColor.needsUpdate = true;
    this.scene.add(flInst);

    // C. Instanced River Pebbles (~220 pebbles along pond & paths)
    const pebbleCount = 220;
    const pebGeo = new THREE.DodecahedronGeometry(0.11, 0);
    const pebMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      bumpMap: this.pbr.stoneBump,
      bumpScale: 0.03,
      roughness: 0.72,
    });
    const pebInst = new THREE.InstancedMesh(pebGeo, pebMat, pebbleCount);
    pebInst.receiveShadow = true;
    const pebPalette = ["#CFC6BA", "#B5ACA0", "#DED5C8", "#9D958B"];
    const pebSource = shorelineTiles.length > 0 ? shorelineTiles : grassTiles;
    for (let i = 0; i < pebbleCount; i++) {
      const tile = pebSource[i % pebSource.length];
      const wx = this.tileToWorldX(tile.x) + (Math.random() - 0.5) * T * 0.9;
      const wz = this.tileToWorldZ(tile.y) + (Math.random() - 0.5) * T * 0.9;
      dummy.position.set(wx, 0.02, wz);
      dummy.rotation.set(Math.random(), Math.random(), Math.random());
      dummy.scale.set(0.8 + Math.random() * 0.9, 0.45, 0.7 + Math.random() * 0.8);
      dummy.updateMatrix();
      pebInst.setMatrixAt(i, dummy.matrix);
      color.set(pebPalette[i % pebPalette.length]);
      pebInst.setColorAt(i, color);
    }
    pebInst.instanceMatrix.needsUpdate = true;
    if (pebInst.instanceColor) pebInst.instanceColor.needsUpdate = true;
    this.scene.add(pebInst);

    // D. Instanced Garden Bushes (~45 bushes)
    const bushCount = 45;
    const bushGeo = new THREE.IcosahedronGeometry(0.36, 1);
    const bushMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      bumpMap: this.pbr.grassBump,
      bumpScale: 0.04,
      roughness: 0.82,
    });
    const bushInst = new THREE.InstancedMesh(bushGeo, bushMat, bushCount);
    bushInst.castShadow = true;
    bushInst.receiveShadow = true;
    const bushPalette = ["#568F56", "#649E62", "#4B804D"];
    for (let i = 0; i < bushCount; i++) {
      const tile = grassTiles[(i * 19 + 3) % grassTiles.length];
      const wx = this.tileToWorldX(tile.x) + (Math.random() - 0.5) * 0.6;
      const wz = this.tileToWorldZ(tile.y) + (Math.random() - 0.5) * 0.6;
      dummy.position.set(wx, 0.22, wz);
      dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
      dummy.scale.set(0.9 + Math.random() * 0.5, 0.7 + Math.random() * 0.4, 0.9 + Math.random() * 0.5);
      dummy.updateMatrix();
      bushInst.setMatrixAt(i, dummy.matrix);
      color.set(bushPalette[i % bushPalette.length]);
      bushInst.setColorAt(i, color);
    }
    bushInst.instanceMatrix.needsUpdate = true;
    if (bushInst.instanceColor) bushInst.instanceColor.needsUpdate = true;
    this.scene.add(bushInst);
  },

  // ─── 3. PLANAR WATER REFLECTIONS ──────────────────────────
  setupPlanarReflection(wx, wy, wz, width, depth) {
    this.reflectionRT = new THREE.WebGLRenderTarget(512, 512, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });
    this.reflectCamera = new THREE.PerspectiveCamera();
    this.waterPlaneY = wy;
    this.textureMatrix = new THREE.Matrix4();

    const waterGeo = new THREE.PlaneGeometry(width, depth, 1, 1);
    this.reflectionUniforms = {
      tReflection: { value: this.reflectionRT.texture },
      uTextureMatrix: { value: this.textureMatrix },
      uTime: { value: 0 },
      uWaterDeep: { value: new THREE.Color("#2D7FA8") },
      uWaterShallow: { value: new THREE.Color("#68C6E8") },
      uSunDir: { value: new THREE.Vector3(22, 34, 20).normalize() },
    };

    const waterMat = new THREE.ShaderMaterial({
      uniforms: this.reflectionUniforms,
      transparent: true,
      vertexShader: `
        uniform mat4 uTextureMatrix;
        varying vec4 vReflectUv;
        varying vec3 vWorldPos;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          vReflectUv = uTextureMatrix * worldPos;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform sampler2D tReflection;
        uniform float uTime;
        uniform vec3 uWaterDeep;
        uniform vec3 uWaterShallow;
        uniform vec3 uSunDir;
        varying vec4 vReflectUv;
        varying vec3 vWorldPos;
        varying vec2 vUv;

        void main() {
          // Animated dual-sine water ripple normal
          float w1 = sin(vWorldPos.x * 3.4 + uTime * 2.1) * cos(vWorldPos.z * 2.8 - uTime * 1.7);
          float w2 = sin((vWorldPos.x + vWorldPos.z) * 5.2 - uTime * 2.6);
          vec2 ripple = vec2(w1 * 0.018 + w2 * 0.008, w1 * 0.014 - w2 * 0.01);
          vec3 N = normalize(vec3(ripple.x * 2.8, 1.0, ripple.y * 2.8));

          // Planar reflection UV projection
          vec2 projUv = vReflectUv.xy / max(vReflectUv.w, 0.0001) + ripple;
          projUv = clamp(projUv, 0.002, 0.998);
          vec3 reflColor = texture2D(tReflection, projUv).rgb;

          // Fresnel blend between water tint & mirror reflection
          vec3 V = normalize(cameraPosition - vWorldPos);
          float fresnel = clamp(0.18 + 0.78 * pow(1.0 - max(dot(V, N), 0.0), 2.5), 0.0, 1.0);

          float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y));
          vec3 baseWater = mix(uWaterShallow, uWaterDeep, smoothstep(0.0, 0.25, edgeDist));
          vec3 color = mix(baseWater, reflColor, fresnel);

          // Sun specular sparkle
          vec3 H = normalize(uSunDir + V);
          float spec = pow(max(dot(N, H), 0.0), 96.0);
          color += vec3(1.0, 0.96, 0.85) * spec * 0.85;

          gl_FragColor = vec4(color, 0.92);
        }
      `,
    });

    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.rotation.x = -Math.PI / 2;
    waterMesh.position.set(wx, wy, wz);
    this.scene.add(waterMesh);
    this.waterSurfaceMesh = waterMesh;
  },

  updatePlanarReflection() {
    if (!this.reflectionRT || !this.waterSurfaceMesh || !this.reflectCamera || !this.camera) return;

    const wy = this.waterPlaneY;
    const camPos = this.camera.position;

    // Reflect camera position across y = wy
    this.reflectCamera.fov = this.camera.fov;
    this.reflectCamera.aspect = this.camera.aspect;
    this.reflectCamera.near = this.camera.near;
    this.reflectCamera.far = this.camera.far;
    this.reflectCamera.updateProjectionMatrix();

    this.reflectCamera.position.set(camPos.x, 2 * wy - camPos.y, camPos.z);

    // Reflect look target across y = wy
    const lookTarget = new THREE.Vector3();
    this.camera.getWorldDirection(lookTarget);
    lookTarget.add(camPos);
    lookTarget.y = 2 * wy - lookTarget.y;

    this.reflectCamera.up.set(0, 1, 0);
    this.reflectCamera.lookAt(lookTarget);
    this.reflectCamera.updateMatrixWorld();

    // Build bias * P * V matrix for projective texture lookup
    this.textureMatrix.set(
      0.5, 0.0, 0.0, 0.5,
      0.0, 0.5, 0.0, 0.5,
      0.0, 0.0, 0.5, 0.5,
      0.0, 0.0, 0.0, 1.0
    );
    this.textureMatrix.multiply(this.reflectCamera.projectionMatrix);
    this.textureMatrix.multiply(this.reflectCamera.matrixWorldInverse);

    // Render reflected scene into reflectionRT
    this.waterSurfaceMesh.visible = false;
    const prevTarget = this.renderer.getRenderTarget();
    this.renderer.setRenderTarget(this.reflectionRT);
    this.renderer.clear();
    this.renderer.render(this.scene, this.reflectCamera);
    this.renderer.setRenderTarget(prevTarget);
    this.waterSurfaceMesh.visible = true;
  },

  // ─── 5. VOLUMETRIC LIGHT SHAFTS & LANTERN HALOS ───────────
  createVolumetricCone(radius, height, hexColor, opacity) {
    const geo = new THREE.ConeGeometry(radius, height, 20, 1, true);
    const u = {
      uColor: { value: new THREE.Color(hexColor) },
      uOpacity: { value: opacity },
      uTime: { value: 0 },
    };
    this.volumetricUniforms.push(u);

    const mat = new THREE.ShaderMaterial({
      uniforms: u,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          vNormalView = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        uniform float uTime;
        varying vec2 vUv;
        varying vec3 vNormalView;
        varying vec3 vViewPos;
        void main() {
          vec3 V = normalize(vViewPos);
          float edgeFade = pow(abs(dot(vNormalView, V)), 1.6);
          float verticalFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.72, vUv.y);
          float shimmer = 0.88 + 0.12 * sin(uTime * 1.4 + vUv.x * 12.0);
          float alpha = uOpacity * edgeFade * verticalFade * shimmer;
          gl_FragColor = vec4(uColor, alpha);
        }
      `,
    });

    return new THREE.Mesh(geo, mat);
  },

  generateVolumetricLights() {
    const sunShaftPositions = [
      { x: -11, z: -7, r: 1.8, h: 15 },
      { x: 11,  z: -6, r: 1.8, h: 15 },
      { x: -10, z: 8,  r: 1.8, h: 15 },
      { x: 10,  z: 8,  r: 1.8, h: 15 },
    ];
    sunShaftPositions.forEach(sp => {
      const shaft = this.createVolumetricCone(sp.r, sp.h, "#FFF6DC", 0.032);
      shaft.position.set(sp.x, 6.8, sp.z);
      // Tilt toward sun direction (22, 34, 20)
      shaft.rotation.z = -0.36;
      shaft.rotation.x = 0.32;
      this.scene.add(shaft);
    });
  },

  // ─── 4 & 6. EMISSIVE BLOOM + COLOUR GRADING PIPELINE ──────
  setupPostProcessing(width, height) {
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.floor(width * pr));
    const h = Math.max(1, Math.floor(height * pr));
    const bw = Math.max(1, Math.floor(w / 2));
    const bh = Math.max(1, Math.floor(h / 2));

    this.sceneRT = new THREE.WebGLRenderTarget(w, h, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });
    this.bloomRT1 = new THREE.WebGLRenderTarget(bw, bh, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });
    this.bloomRT2 = new THREE.WebGLRenderTarget(bw, bh, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });

    this.postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.postScene = new THREE.Scene();
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    const basicVert = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `;

    // Pass 1: Bright-pass extraction for Emissive Bloom (only true glowing highlights)
    this.brightMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uThreshold: { value: 0.93 },
      },
      vertexShader: basicVert,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float uThreshold;
        varying vec2 vUv;
        void main() {
          vec3 col = texture2D(tDiffuse, vUv).rgb;
          float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
          float soft = smoothstep(uThreshold - 0.04, uThreshold + 0.12, lum);
          gl_FragColor = vec4(col * soft, 1.0);
        }
      `,
    });

    // Pass 2: Separable 9-tap Gaussian Blur
    this.blurMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uDirection: { value: new THREE.Vector2(1 / bw, 0) },
      },
      vertexShader: basicVert,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform vec2 uDirection;
        varying vec2 vUv;
        void main() {
          vec3 sum = texture2D(tDiffuse, vUv).rgb * 0.227027;
          sum += texture2D(tDiffuse, vUv + uDirection * 1.384615).rgb * 0.316216;
          sum += texture2D(tDiffuse, vUv - uDirection * 1.384615).rgb * 0.316216;
          sum += texture2D(tDiffuse, vUv + uDirection * 3.230769).rgb * 0.070270;
          sum += texture2D(tDiffuse, vUv - uDirection * 3.230769).rgb * 0.070270;
          gl_FragColor = vec4(sum, 1.0);
        }
      `,
    });

    // Pass 3: Bloom Composite + Crisp Colour Grading
    this.gradeMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: this.sceneRT.texture },
        tBloom: { value: this.bloomRT1.texture },
        uBloomStrength: { value: 0.34 },
      },
      vertexShader: basicVert,
      fragmentShader: `
        uniform sampler2D tScene;
        uniform sampler2D tBloom;
        uniform float uBloomStrength;
        varying vec2 vUv;

        void main() {
          vec3 sceneCol = texture2D(tScene, vUv).rgb;
          vec3 bloomCol = texture2D(tBloom, vUv).rgb;
          vec3 col = sceneCol + bloomCol * uBloomStrength;

          // Subtle warm-sunlight highlight & crisp contrast colour grading
          col = pow(max(col, 0.0), vec3(0.95));
          col = (col - 0.5) * 1.12 + 0.5;
          col = clamp(col, 0.0, 1.0);

          // Warm golden tint on highlights
          float luma = dot(col, vec3(0.299, 0.587, 0.114));
          col *= mix(vec3(0.98, 0.99, 1.02), vec3(1.03, 1.01, 0.96), smoothstep(0.3, 0.9, luma));

          // Vibrance / saturation boost so paths, grass & characters pop
          float luma2 = dot(col, vec3(0.299, 0.587, 0.114));
          col = mix(vec3(luma2), col, 1.16);
          col = clamp(col, 0.0, 1.0);

          // Very gentle edge vignette
          float dist = distance(vUv, vec2(0.5));
          float vig = smoothstep(0.92, 0.42, dist);
          col *= mix(0.94, 1.0, vig);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });

    this.postQuad = new THREE.Mesh(quadGeo, this.gradeMat);
    this.postScene.add(this.postQuad);
  },

  // ─── 3D BUILDINGS ─────────────────────────────────────────
  generateBuildings() {
    const T = this.TILE_SIZE_3D;

    // Building definitions: id, x, y, width, depth, roof color, wall color, sign
    const bConfigs = [
      { id: 5, b: this.buildings[5], specX: 4,  specY: 3.5, w: 3.2, d: 2.6, h: 2.2 }, // Memory House
      { id: 7, b: this.buildings[7], specX: 4,  specY: 13.5, w: 3.2, d: 2.6, h: 2.2 }, // Arcade
      { id: 8, b: this.buildings[8], specX: 21, specY: 13.5, w: 3.2, d: 2.6, h: 2.2 }, // Picture Gallery
      { id: 9, b: this.buildings[9], specX: 12, specY: 15.5, w: 3.4, d: 2.6, h: 2.2 }, // Gift Shop
    ];

    // 4x enlarged Statue at (21, 3.5) with no pedestal and no interactions
    this.generateLoveStatue(this.tileToWorldX(21), this.tileToWorldZ(3.5));

    bConfigs.forEach(item => {
      const b = item.b;
      const wx = this.tileToWorldX(item.specX);
      const wz = this.tileToWorldZ(item.specY);
      const bGroup = new THREE.Group();

      // Materials (with PBR bump/wood maps)
      const wallMat = new THREE.MeshStandardMaterial({
        color: b.wall,
        bumpMap: this.pbr.stuccoBump,
        bumpScale: 0.03,
        roughness: 0.85,
      });
      const roofMat = new THREE.MeshStandardMaterial({
        color: b.roof,
        bumpMap: this.pbr.roofBump,
        bumpScale: 0.06,
        roughness: 0.65,
      });
      const trimMat = new THREE.MeshStandardMaterial({
        color: "#8D623C",
        map: this.pbr.woodMap,
        bumpMap: this.pbr.woodBump,
        bumpScale: 0.04,
        roughness: 0.78,
      });
      const windowMat = new THREE.MeshStandardMaterial({
        color: "#FFF4B8",
        emissive: "#FFD662",
        emissiveIntensity: 1.25,
        roughness: 0.3,
      });
      const doorMat = new THREE.MeshStandardMaterial({
        color: "#6C452A",
        map: this.pbr.woodMap,
        bumpMap: this.pbr.woodBump,
        bumpScale: 0.04,
        roughness: 0.7,
      });

      // 1. Foundation
      const foundGeo = new THREE.BoxGeometry(item.w + 0.3, 0.2, item.d + 0.3);
      const foundation = new THREE.Mesh(foundGeo, trimMat);
      foundation.position.y = 0.1;
      foundation.receiveShadow = true;
      bGroup.add(foundation);

      // 2. Main Walls (Warm cozy cream stone with PBR stucco)
      const wallGeo = new THREE.BoxGeometry(item.w, item.h, item.d);
      const walls = new THREE.Mesh(wallGeo, new THREE.MeshStandardMaterial({
        color: "#FAF4EC",
        bumpMap: this.pbr.stuccoBump,
        bumpScale: 0.04,
        roughness: 0.85,
      }));
      walls.position.y = item.h / 2 + 0.2;
      walls.castShadow = true;
      walls.receiveShadow = true;
      bGroup.add(walls);

      // 3. Timber Corner Columns
      const colGeo = new THREE.BoxGeometry(0.2, item.h, 0.2);
      const colOffsets = [
        [-item.w / 2, -item.d / 2],
        [ item.w / 2, -item.d / 2],
        [-item.w / 2,  item.d / 2],
        [ item.w / 2,  item.d / 2],
      ];
      colOffsets.forEach(([cx, cz]) => {
        const col = new THREE.Mesh(colGeo, trimMat);
        col.position.set(cx, item.h / 2 + 0.2, cz);
        bGroup.add(col);
      });

      // Eave Trim
      const eaveGeo = new THREE.BoxGeometry(item.w * 1.08, 0.12, item.d * 1.08);
      const eave = new THREE.Mesh(eaveGeo, trimMat);
      eave.position.y = item.h + 0.2;
      bGroup.add(eave);

      // 4. Pitched Roof
      const roofHeight = 1.35;
      const roofGeo = new THREE.ConeGeometry(item.w * 0.76, roofHeight, 4);
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.y = item.h + 0.2 + roofHeight / 2;
      roof.rotation.y = Math.PI / 4;
      roof.scale.set(1.15, 1, (item.d / item.w) * 1.4);
      roof.castShadow = true;
      bGroup.add(roof);

      // 5. Windows with Shutters
      const winGeo = new THREE.BoxGeometry(0.55, 0.55, 0.08);
      const winL = new THREE.Mesh(winGeo, windowMat);
      winL.position.set(-item.w / 2 + 0.65, 1.3, item.d / 2 + 0.02);
      const winR = new THREE.Mesh(winGeo, windowMat);
      winR.position.set( item.w / 2 - 0.65, 1.3, item.d / 2 + 0.02);
      bGroup.add(winL, winR);

      // Window shutters
      const shutterGeo = new THREE.BoxGeometry(0.16, 0.55, 0.06);
      const shut1 = new THREE.Mesh(shutterGeo, trimMat);
      shut1.position.set(-item.w / 2 + 0.32, 1.3, item.d / 2 + 0.04);
      const shut2 = new THREE.Mesh(shutterGeo, trimMat);
      shut2.position.set(-item.w / 2 + 0.98, 1.3, item.d / 2 + 0.04);
      const shut3 = new THREE.Mesh(shutterGeo, trimMat);
      shut3.position.set( item.w / 2 - 0.98, 1.3, item.d / 2 + 0.04);
      const shut4 = new THREE.Mesh(shutterGeo, trimMat);
      shut4.position.set( item.w / 2 - 0.32, 1.3, item.d / 2 + 0.04);
      bGroup.add(shut1, shut2, shut3, shut4);

      // 6. Door
      const doorGeo = new THREE.BoxGeometry(0.8, 1.25, 0.08);
      const door = new THREE.Mesh(doorGeo, doorMat);
      door.position.set(0, 0.2 + 1.25 / 2, item.d / 2 + 0.02);
      bGroup.add(door);

      // Welcome Mat
      const matGeo = new THREE.BoxGeometry(1.0, 0.04, 0.4);
      const welMat = new THREE.MeshStandardMaterial({ color: b.roof });
      const welcomeMat = new THREE.Mesh(matGeo, welMat);
      welcomeMat.position.set(0, 0.02, item.d / 2 + 0.28);
      bGroup.add(welcomeMat);

      // 7. Stone Chimney with Smoke
      const chimGeo = new THREE.BoxGeometry(0.45, 1.6, 0.45);
      const chimMat = new THREE.MeshStandardMaterial({ color: "#8E5F38", roughness: 0.9 });
      const chimney = new THREE.Mesh(chimGeo, chimMat);
      chimney.position.set(item.w * 0.32, item.h + 0.8, -item.d * 0.2);
      chimney.castShadow = true;
      bGroup.add(chimney);

      // 8. 3D Facade Signboard
      const signMesh = this.createSignboard(b.sign, b.roof);
      signMesh.position.set(0, item.h + 0.2, item.d / 2 + 0.25);
      bGroup.add(signMesh);

      // 9. Floating 3D Heart above roof
      const heartGroup = this.createFloatingHeart();
      heartGroup.position.set(0, item.h + roofHeight + 1.2, 0);
      bGroup.add(heartGroup);
      b.heartMesh = heartGroup;

      // Update heart state if already collected
      if (this.hearts[b.id]) {
        heartGroup.visible = false;
      }

      bGroup.position.set(wx, 0, wz);
      this.scene.add(bGroup);
      b.mesh = bGroup;
    });
  },

  createSignboard(text, accentColor) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");

    // Board background
    ctx.fillStyle = "#FFF9F5";
    ctx.fillRect(0, 0, 256, 64);
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#3B2A38";
    ctx.strokeRect(3, 3, 250, 58);

    // Accent header strip
    ctx.fillStyle = accentColor || "#F7CAD0";
    ctx.fillRect(6, 6, 244, 8);

    // Text
    ctx.fillStyle = "#3B2A38";
    ctx.font = "bold 18px 'Quicksand', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 128, 38);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    const signMat = new THREE.MeshBasicMaterial({ map: texture });
    const signGeo = new THREE.PlaneGeometry(1.9, 0.48);
    const mesh = new THREE.Mesh(signGeo, signMat);
    return mesh;
  },

  createFloatingHeart() {
    const group = new THREE.Group();

    // Heart shape using 2 spheres + 1 inverted cone
    const heartMat = new THREE.MeshStandardMaterial({
      color: "#FF4D6D",
      emissive: "#FF2A55",
      emissiveIntensity: 0.45,
      roughness: 0.3,
      metalness: 0.1,
    });

    const s1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), heartMat);
    s1.position.set(-0.16, 0.14, 0);
    const s2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 12), heartMat);
    s2.position.set(0.16, 0.14, 0);

    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.55, 12), heartMat);
    cone.position.set(0, -0.12, 0);
    cone.rotation.z = Math.PI;

    group.add(s1, s2, cone);
    group.scale.set(0.85, 0.85, 0.85);
    return group;
  },

  // ─── GRAND WISHING FOUNTAIN ───────────────────────────────
  generateFountain() {
    const fountain = new THREE.Group();
    const stoneMat = new THREE.MeshStandardMaterial({
      color: "#D1C7BD",
      bumpMap: this.pbr.stoneBump,
      bumpScale: 0.05,
      roughness: 0.82,
    });
    const darkStoneMat = new THREE.MeshStandardMaterial({
      color: "#A89C8F",
      bumpMap: this.pbr.stoneBump,
      bumpScale: 0.05,
      roughness: 0.88,
    });
    const waterMat = new THREE.MeshStandardMaterial({
      color: "#5AC3E8",
      roughness: 0.15,
      metalness: 0.2,
      transparent: true,
      opacity: 0.88,
    });

    // Lower Octagonal Basin
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.65, 8), stoneMat);
    basin.position.y = 0.325;
    basin.castShadow = true;
    basin.receiveShadow = true;

    const basinWater = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.1, 8), waterMat);
    basinWater.position.y = 0.55;

    // Center Tiered Pedestal
    const pillar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.6, 1.2, 8), darkStoneMat);
    pillar1.position.y = 1.1;
    pillar1.castShadow = true;

    // Upper Bowl
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.7, 0.35, 8), stoneMat);
    bowl.position.y = 1.7;
    bowl.castShadow = true;

    const bowlWater = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.08, 8), waterMat);
    bowlWater.position.y = 1.82;

    // Center Spout
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 0.5, 8), stoneMat);
    spout.position.y = 2.05;

    // Floating Golden Birthday Coin above fountain!
    const coinMat = new THREE.MeshStandardMaterial({
      color: "#FFD166",
      emissive: "#FFB703",
      emissiveIntensity: 0.6,
      roughness: 0.3,
      metalness: 0.7,
    });
    const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.08, 16), coinMat);
    coin.rotation.x = Math.PI / 2;
    coin.position.y = 2.9;
    this.fountainCoinMesh = coin;

    fountain.add(basin, basinWater, pillar1, bowl, bowlWater, spout, coin);

    const fx = this.tileToWorldX(12.0);
    const fz = this.tileToWorldZ(8.5);
    fountain.position.set(fx, 0, fz);
    this.scene.add(fountain);
    this.fountainMesh = fountain;
  },

  // ─── NPCS & PETS ──────────────────────────────────────────
  generateNPCsAndPets() {
    // NPCs
    this.npcs.forEach(npc => {
      const npcGroup = new THREE.Group();
      const skinMat = new THREE.MeshStandardMaterial({ color: "#FDE6D8", roughness: 0.68 });
      const hairMat = new THREE.MeshStandardMaterial({ color: "#221A22", roughness: 0.8 });
      const pinkShirtMat = new THREE.MeshStandardMaterial({ color: "#E897B4", roughness: 0.72 });
      const denimMat = new THREE.MeshStandardMaterial({ color: "#5C738F", roughness: 0.82 });
      const sneakerMat = new THREE.MeshStandardMaterial({ color: "#E897B4", roughness: 0.65 });
      const soleMat = new THREE.MeshStandardMaterial({ color: "#FFFDFB", roughness: 0.6 });

      // Custom Buldak Carbonara T-Shirt Front Texture (exact reference style)
      const bCanvas = document.createElement("canvas");
      bCanvas.width = 128; bCanvas.height = 128;
      const bCtx = bCanvas.getContext("2d");
      bCtx.fillStyle = "#E897B4";
      bCtx.fillRect(0, 0, 128, 128);
      // Top-right Carbonara sky-blue/cream swirl
      bCtx.fillStyle = "#9ED8EB";
      bCtx.beginPath(); bCtx.arc(112, 16, 26, 0, Math.PI * 2); bCtx.fill();
      bCtx.fillStyle = "#FFF3C4";
      bCtx.beginPath(); bCtx.arc(106, 12, 14, 0, Math.PI * 2); bCtx.fill();
      // "Buldak" red-brown header + bold noodle banner
      bCtx.fillStyle = "#B83B4B";
      bCtx.font = "bold 16px 'Quicksand', sans-serif";
      bCtx.textAlign = "center";
      bCtx.fillText("Buldak", 72, 24);
      bCtx.fillStyle = "#8C2D38";
      bCtx.font = "bold 14px 'Quicksand', sans-serif";
      bCtx.fillText("불닭", 74, 42);
      // Hochi Chicken Mascot in Yellow Shirt (left)
      bCtx.fillStyle = "#FFFFFF";
      bCtx.beginPath(); bCtx.arc(36, 62, 14, 0, Math.PI * 2); bCtx.fill();
      bCtx.fillStyle = "#E6A82E";
      bCtx.fillRect(24, 74, 24, 24);
      bCtx.fillStyle = "#D9383A";
      bCtx.beginPath(); bCtx.arc(36, 46, 5, 0, Math.PI * 2); bCtx.fill();
      bCtx.fillStyle = "#231920";
      bCtx.fillRect(30, 58, 4, 4); bCtx.fillRect(38, 58, 4, 4);
      // Carbonara Noodle Bowl (bottom-right)
      bCtx.fillStyle = "#2B2129";
      bCtx.beginPath(); bCtx.arc(88, 86, 20, 0, Math.PI * 2); bCtx.fill();
      bCtx.fillStyle = "#F5C26B";
      bCtx.beginPath(); bCtx.arc(88, 84, 15, 0, Math.PI * 2); bCtx.fill();
      bCtx.fillStyle = "#E05A47";
      bCtx.fillRect(80, 80, 14, 4);

      const buldakFrontMat = new THREE.MeshStandardMaterial({
        map: new THREE.CanvasTexture(bCanvas),
        roughness: 0.72,
      });
      const torsoMats = [pinkShirtMat, pinkShirtMat, pinkShirtMat, pinkShirtMat, buldakFrontMat, pinkShirtMat];

      // Blocky Male Body / Torso (Buldak Carbonara Tee)
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.68, 0.34), torsoMats);
      torso.position.y = 0.84;
      torso.castShadow = true;

      // Two-Tone Male Arms (Pink short sleeves + bare fair forearms)
      const sleeveL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.22), pinkShirtMat);
      sleeveL.position.set(-0.41, 1.06, 0);
      sleeveL.castShadow = true;
      const sleeveR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.22), pinkShirtMat);
      sleeveR.position.set(0.41, 1.06, 0);
      sleeveR.castShadow = true;

      const forearmL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.2), skinMat);
      forearmL.position.set(-0.41, 0.73, 0);
      forearmL.castShadow = true;
      const forearmR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.2), skinMat);
      forearmR.position.set(0.41, 0.73, 0);
      forearmR.castShadow = true;

      // Legs: Blue Denim Shorts + Fair Lower Legs + Pink & White Sneakers
      const shortsL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.26, 0.27), denimMat);
      shortsL.position.set(-0.15, 0.39, 0);
      const shortsR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.26, 0.27), denimMat);
      shortsR.position.set(0.15, 0.39, 0);

      const calfL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), skinMat);
      calfL.position.set(-0.15, 0.19, 0);
      const calfR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.24), skinMat);
      calfR.position.set(0.15, 0.19, 0);

      const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.28), sneakerMat);
      shoeL.position.set(-0.15, 0.08, 0.01);
      const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.1, 0.28), sneakerMat);
      shoeR.position.set(0.15, 0.08, 0.01);
      const soleL = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 0.29), soleMat);
      soleL.position.set(-0.15, 0.02, 0.01);
      const soleR = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.04, 0.29), soleMat);
      soleR.position.set(0.15, 0.02, 0.01);

      // Head & Facial Eyes
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.46), skinMat);
      head.position.y = 1.44;
      head.castShadow = true;
      const eyeMat = new THREE.MeshBasicMaterial({ color: "#231920" });
      const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.02), eyeMat);
      eyeL.position.set(-0.1, 1.45, 0.24);
      const eyeR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.02), eyeMat);
      eyeR.position.set(0.1, 1.45, 0.24);

      // Short Male Dark Hair
      const hair = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 0.5), hairMat);
      hair.position.set(0, 1.64, -0.02);
      const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.12), hairMat);
      hairBack.position.set(0, 1.46, -0.2);

      // Floating Name Badge
      const badge = this.createHUDBadge(npc.name);
      badge.position.set(0, 2.1, 0);

      npcGroup.add(
        torso, sleeveL, sleeveR, forearmL, forearmR,
        shortsL, shortsR, calfL, calfR, shoeL, shoeR, soleL, soleR,
        head, eyeL, eyeR, hair, hairBack, badge
      );
      npcGroup.position.set(this.tileToWorldX(npc.x), 0, this.tileToWorldZ(npc.y));
      this.scene.add(npcGroup);
      npc.mesh = npcGroup;
      npc.badgeMesh = badge;
    });

    // Pets
    this.pets.forEach(pet => {
      const petGroup = new THREE.Group();
      const isCat = pet.id === "cat";

      if (isCat) {
        const petMat = new THREE.MeshStandardMaterial({ color: "#FFFDF9", roughness: 0.8 });
        const earMat = new THREE.MeshStandardMaterial({ color: "#FFB5C5", roughness: 0.6 });

        const body = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.35, 0.65), petMat);
        body.position.y = 0.25;
        body.castShadow = true;

        const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.35, 0.38), petMat);
        head.position.set(0, 0.45, 0.28);
        head.castShadow = true;

        const earGeo = new THREE.ConeGeometry(0.1, 0.18, 4);
        const earL = new THREE.Mesh(earGeo, earMat);
        earL.position.set(-0.12, 0.68, 0.26);
        const earR = new THREE.Mesh(earGeo, earMat);
        earR.position.set( 0.12, 0.68, 0.26);

        const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.4, 6), petMat);
        tail.position.set(0, 0.38, -0.38);
        tail.rotation.x = Math.PI / 4;
        pet.tailMesh = tail;

        petGroup.add(body, head, earL, earR, tail);
      } else {
        // German Shepherd (Bella): tan coat, black saddle, black muzzle, tall pointed ears, bushy tail
        const tanMat = new THREE.MeshStandardMaterial({ color: "#C88A4B", roughness: 0.8 });
        const blackMat = new THREE.MeshStandardMaterial({ color: "#1E1B18", roughness: 0.85 });
        const noseMat = new THREE.MeshStandardMaterial({ color: "#0D0D0D", roughness: 0.4 });

        // Body & black saddle
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.38, 0.82), tanMat);
        body.position.y = 0.38;
        body.castShadow = true;

        const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.52), blackMat);
        saddle.position.set(0, 0.49, -0.02);
        saddle.castShadow = true;

        // Four tan legs
        const legGeo = new THREE.BoxGeometry(0.12, 0.24, 0.12);
        [[-0.15, 0.12, 0.28], [0.15, 0.12, 0.28], [-0.15, 0.12, -0.28], [0.15, 0.12, -0.28]].forEach(([lx, ly, lz]) => {
          const leg = new THREE.Mesh(legGeo, tanMat);
          leg.position.set(lx, ly, lz);
          leg.castShadow = true;
          petGroup.add(leg);
        });

        // Head, tan cheeks, black snout/muzzle & nose
        const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.38, 0.42), tanMat);
        head.position.set(0, 0.64, 0.38);
        head.castShadow = true;

        const forehead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.34), blackMat);
        forehead.position.set(0, 0.78, 0.38);

        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.26), blackMat);
        snout.position.set(0, 0.58, 0.64);
        snout.castShadow = true;

        const nose = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.06), noseMat);
        nose.position.set(0, 0.63, 0.77);

        // Tall pointed German Shepherd ears
        const earGeo = new THREE.ConeGeometry(0.09, 0.28, 4);
        const earL = new THREE.Mesh(earGeo, blackMat);
        earL.position.set(-0.13, 0.94, 0.34);
        earL.rotation.z = 0.08;
        const earR = new THREE.Mesh(earGeo, blackMat);
        earR.position.set( 0.13, 0.94, 0.34);
        earR.rotation.z = -0.08;

        // Bushy black-tipped tail
        const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 0.46, 6), blackMat);
        tail.position.set(0, 0.44, -0.5);
        tail.rotation.x = Math.PI / 3;
        pet.tailMesh = tail;

        petGroup.add(body, saddle, head, forehead, snout, nose, earL, earR, tail);
      }

      const badge = this.createHUDBadge(pet.name);
      badge.position.set(0, isCat ? 1.0 : 1.28, 0);
      petGroup.add(badge);

      petGroup.position.set(this.tileToWorldX(pet.x), 0, this.tileToWorldZ(pet.y));
      this.scene.add(petGroup);
      pet.mesh = petGroup;
      pet.badgeMesh = badge;
    });
  },

  createHUDBadge(text) {
    const canvas = document.createElement("canvas");
    canvas.width = 192;
    canvas.height = 48;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "rgba(59, 42, 56, 0.88)";
    ctx.roundRect ? ctx.roundRect(4, 4, 184, 40, 10) : ctx.fillRect(4, 4, 184, 40);
    ctx.fill();

    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 16px 'Quicksand', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 96, 25);

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(spriteMat);
    sprite.scale.set(1.4, 0.35, 1);
    return sprite;
  },

  // ─── SECRET NOTES ─────────────────────────────────────────
  generateSecretNotes() {
    this.secretNotes.forEach(note => {
      const group = new THREE.Group();

      // Golden sparkling origami letter / star
      const starMat = new THREE.MeshStandardMaterial({
        color: "#FFD166",
        emissive: "#FFB703",
        emissiveIntensity: 0.8,
        roughness: 0.2,
      });

      const octa = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), starMat);
      octa.position.y = 0.55;

      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 24), starMat);
      ring.position.y = 0.55;
      ring.rotation.x = Math.PI / 2;

      group.add(octa, ring);
      group.position.set(this.tileToWorldX(note.x), 0, this.tileToWorldZ(note.y));
      this.scene.add(group);
      note.mesh = group;
      note.octa = octa;
    });
  },

  // ─── SAKURA PETALS PARTICLES ──────────────────────────────
  generatePetals() {
    const T = this.TILE_SIZE_3D;
    const totalW = this.MAP_W * T;
    const totalD = this.MAP_H * T;

    const petalGeo = new THREE.PlaneGeometry(0.15, 0.15);
    const petalMat = new THREE.MeshBasicMaterial({
      color: "#FFB7C5",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });

    this.petals3D = [];
    for (let i = 0; i < 90; i++) {
      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.position.set(
        (Math.random() - 0.5) * totalW,
        0.5 + Math.random() * 8,
        (Math.random() - 0.5) * totalD
      );
      petal.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);

      this.scene.add(petal);
      this.petals3D.push({
        mesh: petal,
        vx: 0.02 + Math.random() * 0.03,
        vy: -0.015 - Math.random() * 0.02,
        vz: 0.015 + Math.random() * 0.02,
        rotSpeed: 0.02 + Math.random() * 0.03,
      });
    }
  },

  // ─── TARGET MARKER FOR TAP-TO-MOVE ────────────────────────
  generateTargetMarker() {
    const markerGroup = new THREE.Group();

    // Pulse ring
    const ringGeo = new THREE.RingGeometry(0.35, 0.45, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: "#DE899B",
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;

    // Center heart
    const heartShape = this.createFloatingHeart();
    heartShape.scale.set(0.4, 0.4, 0.4);
    heartShape.position.y = 0.35;

    markerGroup.add(ring, heartShape);
    markerGroup.position.set(0, 0.06, 0);
    markerGroup.visible = false;

    this.scene.add(markerGroup);
    this.targetMarkerMesh = markerGroup;
  },

  // ─── 3D PLAYER CHARACTER (NIHARIKA) ───────────────────────
  buildPlayer() {
    const playerGroup = new THREE.Group();

    // Materials
    const skinMat = new THREE.MeshStandardMaterial({ color: "#FFDFBA", roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: "#4A2E1B", roughness: 0.8 });
    const dressMat = new THREE.MeshStandardMaterial({ color: "#DE899B", roughness: 0.7 });
    const crownMat = new THREE.MeshStandardMaterial({
      color: "#FFD166",
      emissive: "#FFB703",
      emissiveIntensity: 0.5,
      roughness: 0.25,
      metalness: 0.8,
    });
    const eyeMat = new THREE.MeshBasicMaterial({ color: "#2B1A28" });

    // 1. Torso & Flared Dress
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.5, 0.32), dressMat);
    torso.position.y = 0.75;
    torso.castShadow = true;

    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.4, 8), dressMat);
    skirt.position.y = 0.48;
    skirt.castShadow = true;

    // 2. Legs
    const legGeo = new THREE.BoxGeometry(0.14, 0.4, 0.16);
    const legL = new THREE.Mesh(legGeo, skinMat);
    legL.position.set(-0.13, 0.2, 0);
    legL.castShadow = true;

    const legR = new THREE.Mesh(legGeo, skinMat);
    legR.position.set( 0.13, 0.2, 0);
    legR.castShadow = true;

    // 3. Arms
    const armGeo = new THREE.BoxGeometry(0.12, 0.42, 0.14);
    const armL = new THREE.Mesh(armGeo, skinMat);
    armL.position.set(-0.31, 0.72, 0);
    armL.castShadow = true;

    const armR = new THREE.Mesh(armGeo, skinMat);
    armR.position.set( 0.31, 0.72, 0);
    armR.castShadow = true;

    // 4. Head
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.48, 0.44), skinMat);
    head.position.y = 1.25;
    head.castShadow = true;

    // 5. Hair (Back, bangs, side strands)
    const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.26, 0.48), hairMat);
    hairTop.position.set(0, 1.44, 0);

    const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.48, 0.2), hairMat);
    hairBack.position.set(0, 1.22, -0.2);

    const hairSideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.28), hairMat);
    hairSideL.position.set(-0.25, 1.2, 0.05);

    const hairSideR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.42, 0.28), hairMat);
    hairSideR.position.set( 0.25, 1.2, 0.05);

    // 6. Birthday Crown / Tiara
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 5), crownMat);
    crown.position.set(0, 1.62, 0.05);
    crown.rotation.y = Math.PI / 5;

    // 7. Eyes
    const eyeGeo = new THREE.BoxGeometry(0.06, 0.08, 0.02);
    const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
    eyeL.position.set(-0.11, 1.24, 0.23);
    const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
    eyeR.position.set( 0.11, 1.24, 0.23);

    // 8. Cheeks and crown gem
    const blushMat = new THREE.MeshBasicMaterial({ color: "#FFA0B2" });
    const blushL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.02), blushMat);
    blushL.position.set(-0.14, 1.15, 0.23);
    const blushR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.05, 0.02), blushMat);
    blushR.position.set( 0.14, 1.15, 0.23);

    const gemMat = new THREE.MeshStandardMaterial({ color: "#FF3366", emissive: "#FF1144", emissiveIntensity: 0.8 });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.07), gemMat);
    gem.position.set(0, 1.76, 0.06);

    playerGroup.add(
      torso, skirt, legL, legR, armL, armR,
      head, hairTop, hairBack, hairSideL, hairSideR,
      crown, eyeL, eyeR, blushL, blushR, gem
    );

    // Scale up player for cute, prominent presence
    playerGroup.scale.set(1.3, 1.3, 1.3);

    // Initial position
    const startX = this.tileToWorldX(this.player.tileX);
    const startZ = this.tileToWorldZ(this.player.tileY);
    playerGroup.position.set(startX, 0, startZ);
    this.scene.add(playerGroup);

    this.player.mesh = playerGroup;
    this.player.worldX = startX;
    this.player.worldZ = startZ;
    this.player.parts = { torso, skirt, legL, legR, armL, armR, head, crown };
  },

  // ─── CURSOR & POINTER LOCK (ROBLOX STYLE) ─────────────────
  lockCursor() {
    if (!this.canvas) return;
    try {
      const fn = this.canvas.requestPointerLock ||
                 this.canvas.mozRequestPointerLock ||
                 this.canvas.webkitRequestPointerLock;
      if (fn) {
        const res = fn.call(this.canvas);
        if (res && res.catch) res.catch(() => {});
      }
    } catch (e) {}
  },

  unlockCursor() {
    try {
      const fn = document.exitPointerLock ||
                 document.mozExitPointerLock ||
                 document.webkitExitPointerLock;
      if (fn && document.pointerLockElement) {
        fn.call(document);
      }
    } catch (e) {}
    this.isPointerLocked = false;
    this.updateCursorUI();
  },

  toggleCursorLock() {
    if (this.isPointerLocked || document.pointerLockElement === this.canvas) {
      this.unlockCursor();
    } else {
      this.lockCursor();
    }
  },

  updateCursorUI() {
    const reticle = document.getElementById("roblox-shiftlock-reticle");
    const container = document.getElementById("game1-canvas-container");
    if (reticle) reticle.classList.toggle("active", this.isPointerLocked);
    if (container) container.classList.toggle("pointer-locked", this.isPointerLocked);
  },

  // ─── LISTENERS & INPUT ────────────────────────────────────
  setupListeners() {
    this._onResize = () => this.resizeCanvas();
    window.addEventListener("resize", this._onResize);

    // Keyboard
    this._onKeyDown = (e) => {
      // Shift Key: Toggle Cursor (Roblox Shift-Lock)
      if (e.key === "Shift") {
        e.preventDefault();
        this.toggleCursorLock();
        Utils.sfx.pop();
        return;
      }

      const k = e.key.toLowerCase();
      this.keys[k] = true;

      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "w", "a", "s", "d"].includes(k)) {
        e.preventDefault();
      }

      if (k === " " || k === "enter" || k === "e") {
        if (this.activeDialogue) {
          this.advanceDialogue();
        } else {
          this.interact();
        }
      }

      if (k === "f" && this.inGiftShopRoom && !this.activeDialogue) {
        this.toggleHoldKitten();
      }

      if (k === "c") {
        this.toggleCameraMode();
      }
    };

    this._onKeyUp = (e) => {
      this.keys[e.key.toLowerCase()] = false;
    };

    document.addEventListener("keydown", this._onKeyDown);
    document.addEventListener("keyup", this._onKeyUp);

    // Pointer Lock change listener
    this._onPointerLockChange = () => {
      this.isPointerLocked = (document.pointerLockElement === this.canvas);
      this.updateCursorUI();
    };
    document.addEventListener("pointerlockchange", this._onPointerLockChange);
    document.addEventListener("mozpointerlockchange", this._onPointerLockChange);
    document.addEventListener("webkitpointerlockchange", this._onPointerLockChange);

    // Mouse Move: Roblox Camera Orbit & Character Aim
    this._onMouseMove = (e) => {
      if (this.isPointerLocked) {
        const sens = 0.0032;
        this.camYaw += (e.movementX || 0) * sens;
        this.camPitch += (e.movementY || 0) * sens;
        this.camPitch = Math.max(-0.15, Math.min(1.30, this.camPitch));

        // In Roblox Shift-Lock: Character faces mouse aim direction
        this.player.dirAngle = this.camYaw;
        this.player.targetDirAngle = this.camYaw;
      } else if (e.buttons > 0) {
        // Drag to orbit when cursor is free
        const sens = 0.005;
        this.camYaw += (e.movementX || 0) * sens;
        this.camPitch += (e.movementY || 0) * sens;
        this.camPitch = Math.max(-0.15, Math.min(1.30, this.camPitch));
      }
    };
    window.addEventListener("mousemove", this._onMouseMove);

    // Mouse Wheel: Zoom in and out on character
    this._onWheel = (e) => {
      e.preventDefault();
      const zoomStep = e.deltaY * 0.015;
      this.targetCamDistance = Math.max(
        this.minCamDistance,
        Math.min(this.maxCamDistance, this.targetCamDistance + zoomStep)
      );
    };
    this.canvas.addEventListener("wheel", this._onWheel, { passive: false });

    // Canvas click: Lock cursor into game (Roblox style)
    this._onCanvasClick = () => {
      if (this.activeDialogue) {
        this.advanceDialogue();
        return;
      }
      if (!this.isPointerLocked) {
        this.lockCursor();
      } else if (this.nearbyInteractable) {
        this.interact();
      }
    };
    this.canvas.addEventListener("click", this._onCanvasClick);

    // Try locking cursor on first user touch/pointer interaction inside canvas
    this._onPointerDown = (e) => {
      if (!this.isPointerLocked && !this.activeDialogue) {
        this.lockCursor();
      }
    };
    this.canvas.addEventListener("pointerdown", this._onPointerDown);

    // Camera view toggle button
    const camBtn = document.getElementById("btn-town-cam");
    if (camBtn) {
      camBtn.onclick = () => this.toggleCameraMode();
    }

    // Prompt click
    const promptEl = document.getElementById("game1-interact-prompt");
    if (promptEl) {
      promptEl.onclick = () => {
        if (this.activeDialogue) this.advanceDialogue();
        else this.interact();
      };
    }

    // Touch D-Pad (for mobile)
    document.querySelectorAll(".dpad-btn").forEach(btn => {
      const dir = btn.dataset.dir;
      const onStart = (e) => {
        e.preventDefault();
        this.dpadDirs[dir] = true;
        this.navTarget = null;
        if (this.targetMarkerMesh) this.targetMarkerMesh.visible = false;
        btn.classList.add("active");
      };
      const onEnd = (e) => {
        e.preventDefault();
        this.dpadDirs[dir] = false;
        btn.classList.remove("active");
      };
      btn.addEventListener("pointerdown", onStart);
      btn.addEventListener("pointerup", onEnd);
      btn.addEventListener("pointercancel", onEnd);
    });

    const actionBtn = document.getElementById("game1-action-btn");
    if (actionBtn) {
      actionBtn.onpointerdown = (e) => {
        e.preventDefault();
        if (this.activeDialogue) this.advanceDialogue();
        else this.interact();
      };
    }
  },

  toggleCameraMode() {
    this.cameraMode = (this.cameraMode + 1) % this.camModes.length;
    const mode = this.camModes[this.cameraMode];
    this.camera.fov = mode.fov;
    this.camera.updateProjectionMatrix();

    const camBtn = document.getElementById("btn-town-cam");
    if (camBtn) {
      camBtn.textContent = `🎥 ${mode.name}`;
    }
    Utils.sfx.pop();
  },

  handlePointerInput(e) {
    if (this.activeDialogue) {
      this.advanceDialogue();
      return;
    }

    const rect = this.canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.pointerVector.set(x, y);
    this.raycaster.setFromCamera(this.pointerVector, this.camera);

    const intersects = this.raycaster.intersectObject(this.groundPlaneMesh);
    if (intersects.length > 0) {
      const hit = intersects[0].point;
      const targetTileX = this.worldToTileX(hit.x);
      const targetTileY = this.worldToTileZ(hit.z);

      if (targetTileX >= 0 && targetTileX < this.MAP_W && targetTileY >= 0 && targetTileY < this.MAP_H) {
        this.navTarget = {
          worldX: hit.x,
          worldZ: hit.z,
          tileX: targetTileX,
          tileY: targetTileY,
        };

        if (this.targetMarkerMesh) {
          this.targetMarkerMesh.position.set(hit.x, 0.05, hit.z);
          this.targetMarkerMesh.visible = true;
        }

        Utils.sfx.pop();
      }
    }
  },

  resizeCanvas() {
    const container = document.getElementById("game1-canvas-container");
    if (!container || !this.renderer || !this.camera) return;

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    if (this.giftShopCamera) {
      this.giftShopCamera.aspect = w / h;
      this.giftShopCamera.updateProjectionMatrix();
    }

    this.renderer.setSize(w, h, false);

    if (this.sceneRT && this.bloomRT1 && this.bloomRT2) {
      const pr = Math.min(window.devicePixelRatio || 1, 2);
      const rw = Math.max(1, Math.floor(w * pr));
      const rh = Math.max(1, Math.floor(h * pr));
      const bw = Math.max(1, Math.floor(rw / 2));
      const bh = Math.max(1, Math.floor(rh / 2));
      this.sceneRT.setSize(rw, rh);
      this.bloomRT1.setSize(bw, bh);
      this.bloomRT2.setSize(bw, bh);
    }
  },

  // ─── GAME LOOP & UPDATE ───────────────────────────────────
  gameLoop() {
    if (!this.running) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastTime) / 1000, 0.08);
    this.lastTime = now;

    this.update(dt);
    this.render();

    this.animFrame = requestAnimationFrame(() => this.gameLoop());
  },

  update(dt) {
    if (this.activeDialogue) return;

    // Handle seated/sleeping pose inside 3D Bedroom
    if (this.inGiftShopRoom && this.roomPlayerPose && this.roomPlayerPose !== "free") {
      this.player.moving = false;
      this.updateRoomPoseAndAnimations(dt);
      this.updateCamera(dt);
      this.updateProximity();
      return;
    }

    // Movement input vector (-1 to 1)
    let inputX = 0; // A (-1) / D (+1)
    let inputZ = 0; // W (-1) / S (+1)

    if (this.keys["arrowup"] || this.keys["w"] || this.dpadDirs.up) inputZ -= 1;
    if (this.keys["arrowdown"] || this.keys["s"] || this.dpadDirs.down) inputZ += 1;
    if (this.keys["arrowleft"] || this.keys["a"] || this.dpadDirs.left) inputX -= 1;
    if (this.keys["arrowright"] || this.keys["d"] || this.dpadDirs.right) inputX += 1;

    let moveX = 0;
    let moveZ = 0;

    if (inputX !== 0 || inputZ !== 0) {
      this.navTarget = null;
      if (this.targetMarkerMesh) this.targetMarkerMesh.visible = false;
      this.player.moving = true;

      // Normalization for diagonal movement
      if (inputX !== 0 && inputZ !== 0) {
        inputX *= 0.7071;
        inputZ *= 0.7071;
      }

      // Camera-relative movement (Roblox style):
      // Forward vector along ground: (sin(camYaw), cos(camYaw))
      // Right vector along ground (Forward x Up): (-cos(camYaw), sin(camYaw))
      const fX = Math.sin(this.camYaw);
      const fZ = Math.cos(this.camYaw);
      const rX = -Math.cos(this.camYaw);
      const rZ = Math.sin(this.camYaw);

      moveX = (-inputZ * fX) + (inputX * rX);
      moveZ = (-inputZ * fZ) + (inputX * rZ);

      // Where the character looks:
      if (this.isPointerLocked) {
        // Locked to mouse look: Character faces where mouse aims
        this.player.targetDirAngle = this.camYaw;
        this.player.dirAngle = this.camYaw;
      } else {
        // Free cursor mode: character turns in movement direction
        this.player.targetDirAngle = Math.atan2(moveX, moveZ);
      }

      this.player.walkCycle += dt * 14;
    } else if (this.navTarget) {
      const dx = this.navTarget.worldX - this.player.worldX;
      const dz = this.navTarget.worldZ - this.player.worldZ;
      const dist = Math.hypot(dx, dz);

      if (dist < 0.4) {
        this.navTarget = null;
        if (this.targetMarkerMesh) this.targetMarkerMesh.visible = false;
        this.player.moving = false;
        if (this.nearbyInteractable) this.interact();
      } else {
        this.player.moving = true;
        moveX = dx / dist;
        moveZ = dz / dist;
        this.player.targetDirAngle = Math.atan2(moveX, moveZ);
        this.player.walkCycle += dt * 14;
      }
    } else {
      this.player.moving = false;
      this.player.walkCycle = 0;
      if (this.isPointerLocked) {
        // Idle character still faces mouse aim direction
        this.player.targetDirAngle = this.camYaw;
        this.player.dirAngle = this.camYaw;
      }
    }

    if (moveX !== 0 || moveZ !== 0) {
      const vx = moveX * this.player.speed * dt;
      const vz = moveZ * this.player.speed * dt;

      const nextWorldX = this.player.worldX + vx;
      const nextWorldZ = this.player.worldZ + vz;

      const nextTileX = this.worldToTileX(nextWorldX);
      const nextTileZ = this.worldToTileZ(nextWorldZ);

      // Collision checks
      if (this.inGiftShopRoom) {
        const canRoomMove = (rx, rz) => {
          // 4x4m enclosed room bounds (girl radius ~0.25)
          if (rx < -1.75 || rx > 1.75 || rz < -1.75 || rz > 1.75) return false;
          // Bed (x: 0.12..1.95, z: -1.92..-0.52)
          if (rx > 0.05 && rz < -0.45) return false;
          // Pink cube shelf (x: 1.3..1.95, z: -0.45..0.38)
          if (rx > 1.25 && rz > -0.48 && rz < 0.42) return false;
          // Pet stairs (x: 0.48..1.25, z: -0.25..0.32)
          if (rx > 0.45 && rx < 1.28 && rz > -0.28 && rz < 0.35) return false;
          // Left desk (x: -1.98..-1.24, z: -0.85..0.6)
          if (rx < -1.18 && rz > -0.88 && rz < 0.64) return false;
          // Gaming chair (circle at -1.12, -0.15)
          if (Math.hypot(rx - (-1.12), rz - (-0.15)) < 0.36) return false;
          // Standing pink fan (circle at -1.42, 1.15)
          if (Math.hypot(rx - (-1.42), rz - 1.15) < 0.28) return false;
          // Round pet bed (circle at -1.62, 0.72)
          if (Math.hypot(rx - (-1.62), rz - 0.72) < 0.34) return false;
          return true;
        };
        if (canRoomMove(nextWorldX, this.player.worldZ)) this.player.worldX = nextWorldX;
        if (canRoomMove(this.player.worldX, nextWorldZ)) this.player.worldZ = nextWorldZ;
      } else {
        if (this.canMoveTo(nextTileX, this.worldToTileZ(this.player.worldZ))) {
          this.player.worldX = nextWorldX;
        }
        if (this.canMoveTo(this.worldToTileX(this.player.worldX), nextTileZ)) {
          this.player.worldZ = nextWorldZ;
        }

        this.player.tileX = this.worldToTileX(this.player.worldX);
        this.player.tileY = this.worldToTileZ(this.player.worldZ);
      }
    }

    // Smooth player rotation when not locked
    if (!this.isPointerLocked) {
      let angleDiff = this.player.targetDirAngle - this.player.dirAngle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      this.player.dirAngle += angleDiff * 0.25;
    }

    // Apply player transform
    if (this.player.mesh) {
      this.player.mesh.position.x = this.player.worldX;
      this.player.mesh.position.z = this.player.worldZ;
      this.player.mesh.rotation.y = this.player.dirAngle;

      // Walk animation bob & limb swinging
      const bob = this.player.moving ? Math.sin(this.player.walkCycle * 2) * 0.06 : Math.sin(performance.now() * 0.003) * 0.02;
      this.player.mesh.position.y = Math.max(0, bob);

      const swing = this.player.moving ? Math.sin(this.player.walkCycle) * 0.45 : 0;
      if (this.player.parts.legL) this.player.parts.legL.rotation.x =  swing;
      if (this.player.parts.legR) this.player.parts.legR.rotation.x = -swing;
      if (this.player.parts.armL) this.player.parts.armL.rotation.x = -swing * 0.8;
      if (this.player.parts.armR) this.player.parts.armR.rotation.x =  swing * 0.8;
    }

    // Update Camera smoothly
    this.updateCamera(dt);

    // Update Proximity for interactions
    this.updateProximity();

    // Environment Animations
    if (this.inGiftShopRoom) {
      this.updateRoomPoseAndAnimations(dt);
    } else {
      this.updateEnvironmentAnimations(dt);
    }

    // Petting arm animation in 3D room
    if (this.inGiftShopRoom && this.roomPetTimer > 0 && this.player.mesh) {
      this.roomPetTimer = Math.max(0, this.roomPetTimer - dt);
      if (this.player.parts.armR) {
        this.player.parts.armR.rotation.x = -1.0 + Math.sin(performance.now() * 0.025) * 0.35;
      }
    }
  },

  canMoveTo(tx, ty) {
    if (tx < 0 || tx >= this.MAP_W || ty < 0 || ty >= this.MAP_H) return false;

    const tile = this.map[ty][tx];
    // Solid: trees (3), water (2 unless bridge 14)
    if (tile === 3 || tile === 2) return false;

    // Solid: building walls (prevent walking through building center)
    for (const b of Object.values(this.buildings)) {
      if (Math.abs(tx - b.x) <= 1 && ty === b.y - 1) return false;
    }

    // NPC collision
    for (const npc of this.npcs) {
      if (tx === npc.x && ty === npc.y) return false;
    }

    return true;
  },

  updateCamera(dt = 0.016) {
    if (!this.camera || !this.player.mesh) return;

    // Smooth distance zoom interpolation (mouse wheel)
    if (this.inGiftShopRoom) {
      this.targetCamDistance = Math.max(1.4, Math.min(3.4, this.targetCamDistance));
    }
    this.camDistance += (this.targetCamDistance - this.camDistance) * 0.16;

    const targetX = this.player.worldX;
    const targetY = (this.player.mesh ? this.player.mesh.position.y : 0) + 1.25;
    const targetZ = this.player.worldZ;

    // Right-shoulder offset in Roblox Shift-Lock mode so crosshair has clear line of sight
    const rightX = -Math.cos(this.camYaw);
    const rightZ = Math.sin(this.camYaw);
    const shoulderOffset = this.isPointerLocked ? 0.95 : 0.0;
    const offX = rightX * shoulderOffset;
    const offZ = rightZ * shoulderOffset;

    // Horizontal distance on X-Z plane, and vertical distance
    const horizDist = this.camDistance * Math.cos(this.camPitch);
    const vertDist  = this.camDistance * Math.sin(this.camPitch);

    // Eye is behind target relative to yaw, offset slightly to shoulder in shift-lock
    const targetEyeX = (targetX + offX) - Math.sin(this.camYaw) * horizDist;
    const targetEyeY = targetY + vertDist;
    const targetEyeZ = (targetZ + offZ) - Math.cos(this.camYaw) * horizDist;

    // Smooth camera damping
    const lerpFactor = this.isPointerLocked ? 0.4 : 0.15;
    this.camera.position.x += (targetEyeX - this.camera.position.x) * lerpFactor;
    this.camera.position.y += (targetEyeY - this.camera.position.y) * lerpFactor;
    this.camera.position.z += (targetEyeZ - this.camera.position.z) * lerpFactor;

    // Prevent third-person follow camera from clipping through 4x4m bedroom walls
    if (this.inGiftShopRoom) {
      this.camera.position.x = Math.max(-1.82, Math.min(1.82, this.camera.position.x));
      this.camera.position.y = Math.max(0.45, Math.min(2.55, this.camera.position.y));
      this.camera.position.z = Math.max(-1.82, Math.min(1.84, this.camera.position.z));
    }

    this.camera.lookAt(targetX + offX, targetY, targetZ + offZ);
  },

  updateCameraImmediate() {
    if (!this.camera) return;
    const targetX = this.tileToWorldX(this.player.tileX);
    const targetY = 1.25;
    const targetZ = this.tileToWorldZ(this.player.tileY);

    const horizDist = this.camDistance * Math.cos(this.camPitch);
    const vertDist  = this.camDistance * Math.sin(this.camPitch);

    this.camera.position.set(
      targetX - Math.sin(this.camYaw) * horizDist,
      targetY + vertDist,
      targetZ - Math.cos(this.camYaw) * horizDist
    );
    this.camera.lookAt(targetX, targetY, targetZ);
  },

  updateEnvironmentAnimations(dt) {
    const time = performance.now() * 0.001;

    // 1. Drifting Sakura Petals
    const totalW = this.MAP_W * this.TILE_SIZE_3D;
    const totalD = this.MAP_H * this.TILE_SIZE_3D;
    this.petals3D.forEach(p => {
      p.mesh.position.x += p.vx;
      p.mesh.position.y += p.vy;
      p.mesh.position.z += p.vz;
      p.mesh.rotation.x += p.rotSpeed;
      p.mesh.rotation.y += p.rotSpeed * 0.7;

      if (p.mesh.position.y < 0.1 || p.mesh.position.x > totalW / 2 || p.mesh.position.z > totalD / 2) {
        p.mesh.position.set(
          -totalW / 2 + Math.random() * (totalW * 0.5),
          5 + Math.random() * 4,
          -totalD / 2 + Math.random() * (totalD * 0.5)
        );
      }
    });

    // 2. Chimney Smoke Puffs
    if (this.smokePuffs) {
      this.smokePuffs.forEach(p => {
        p.offsetY += dt * p.speed;
        if (p.offsetY > 1.5) p.offsetY = 0;
        p.mesh.position.y = p.baseY + p.offsetY;
        p.mesh.position.x = p.baseX + Math.sin(time * 2 + p.offsetY) * 0.12;
        const prog = p.offsetY / 1.5;
        p.mesh.scale.setScalar(0.7 + prog * 1.6);
        p.mesh.material.opacity = (1 - prog) * 0.65;
      });
    }

    // 3. Fountain Water Spray
    if (this.fountainSpray) {
      this.fountainSpray.forEach(s => {
        s.progress += dt * 1.1;
        if (s.progress > 1) s.progress = 0;
        const r = s.progress * 0.9;
        const h = 2.05 + Math.sin(s.progress * Math.PI) * 0.45 - s.progress * 1.0;
        s.mesh.position.set(
          s.fx + Math.cos(s.angle) * r,
          h,
          s.fz + Math.sin(s.angle) * r
        );
      });
    }

    // 4. Water ripple & Volumetric light time uniforms
    if (this.reflectionUniforms) {
      this.reflectionUniforms.uTime.value = time;
    }
    if (this.volumetricUniforms) {
      for (let i = 0; i < this.volumetricUniforms.length; i++) {
        this.volumetricUniforms[i].uTime.value = time;
      }
    }

    // 5. Floating Building Hearts
    Object.values(this.buildings).forEach(b => {
      if (b.heartMesh && b.heartMesh.visible) {
        b.heartMesh.rotation.y = time * 2.2;
        b.heartMesh.position.y = 2.2 + 1.35 + 1.2 + Math.sin(time * 3 + b.x) * 0.15;
      }
    });

    // 6. Wishing Fountain Coin
    if (this.fountainCoinMesh) {
      this.fountainCoinMesh.rotation.z = time * 2.5;
      this.fountainCoinMesh.position.y = 2.9 + Math.sin(time * 3) * 0.12;
    }

    // 5. Secret Notes Sparkle
    this.secretNotes.forEach((note, i) => {
      if (note.mesh) {
        note.mesh.rotation.y = time * 2.0;
        note.mesh.position.y = Math.sin(time * 3.5 + i) * 0.12;
      }
    });

    // 6. Pet tails wagging
    this.pets.forEach(pet => {
      if (pet.tailMesh) {
        pet.tailMesh.rotation.y = Math.sin(time * 7) * 0.45;
      }
    });

    // 7. Target Marker pulsation
    if (this.targetMarkerMesh && this.targetMarkerMesh.visible) {
      const scale = 1.0 + Math.sin(time * 6) * 0.15;
      this.targetMarkerMesh.scale.set(scale, scale, scale);
    }
  },

  // ─── PROXIMITY DETECTION ──────────────────────────────────
  updateProximity() {
    const px = this.player.worldX;
    const pz = this.player.worldZ;
    const T = this.TILE_SIZE_3D;
    let found = null;

    // If inside the 3D Hello Kitty Gift Shop room, check kittens & room items
    if (this.inGiftShopRoom) {
      let bestDist = Infinity;
      const st = this.roomState;

      // Check nearby kittens first (unless currently holding that same kitten)
      if (st && st.kittens) {
        for (const k of st.kittens) {
          if (st.heldKitten === k) continue;
          const d = Math.hypot(k.mesh.position.x - px, k.mesh.position.z - pz);
          if (d < 1.05 && d < bestDist) {
            bestDist = d;
            found = {
              type: "room_kitten",
              data: k,
              name: k.name,
              tag: "KITTEN",
              text: st.heldKitten
                ? `Pet ${k.name} [E] • Put Down ${st.heldKitten.name} [F]`
                : `Pet ${k.name} [E] • Hold [F]`,
            };
          }
        }
      }

      if (!found) {
        for (const item of this.giftShopItems) {
          const d = Math.hypot(item.x - px, item.z - pz);
          if (d < (item.radius || 1.85) && d < bestDist) {
            bestDist = d;
            found = {
              type: "giftshop_item",
              data: item,
              name: item.name,
              tag: item.tag || "INSPECT",
              text: `${item.prompt} [E / Tap]`,
            };
          }
        }
      }

      // Update Hold/Put Down kitten HUD button
      this.updateKittenActionBtn(found);

      this.nearbyInteractable = found;
      const promptEl = document.getElementById("game1-interact-prompt");
      const tagEl = document.getElementById("prompt-tag");
      const textEl = document.getElementById("prompt-text");
      if (promptEl && tagEl && textEl) {
        if (found) {
          tagEl.textContent = found.tag;
          textEl.textContent = found.type === "room_kitten" ? found.text : found.text;
          promptEl.classList.add("visible");
        } else if (st && st.heldKitten) {
          tagEl.textContent = st.heldKitten.sleeping ? "SLEEPING" : "HOLDING";
          textEl.textContent = st.heldKitten.sleeping
            ? `${st.heldKitten.name} is sleeping (zZz) • Put Down [F]`
            : `Holding ${st.heldKitten.name} (${Math.max(0, Math.ceil(5 - st.heldKitten.heldTime))}s to nap) • Put Down [F]`;
          promptEl.classList.add("visible");
        } else {
          promptEl.classList.remove("visible");
        }
      }
      this.updateProximityPhoto(null);
      const locBadge = document.getElementById("game1-location-badge");
      if (locBadge) locBadge.textContent = "Hello Kitty Gift Shop 🎀";
      return;
    }

    // 1. Buildings (door distance < 2.8)
    for (const b of Object.values(this.buildings)) {
      const doorWx = this.tileToWorldX(b.x);
      const doorWz = this.tileToWorldZ(b.y);
      if (Math.hypot(doorWx - px, doorWz - pz) < 2.5) {
        found = {
          type: "building",
          id: b.id,
          name: b.fullName,
          tag: "VISIT",
          text: `Enter ${b.fullName}`,
        };
        break;
      }
    }

    // 2. NPCs (dist < 2.5)
    if (!found) {
      for (const npc of this.npcs) {
        const nx = this.tileToWorldX(npc.x);
        const nz = this.tileToWorldZ(npc.y);
        if (Math.hypot(nx - px, nz - pz) < 2.6) {
          found = {
            type: "npc",
            data: npc,
            name: npc.name,
            tag: "TALK",
            text: `Talk to ${npc.name}`,
          };
          break;
        }
      }
    }

    // 3. Pets (dist < 2.5)
    if (!found) {
      for (const pet of this.pets) {
        const petX = this.tileToWorldX(pet.x);
        const petZ = this.tileToWorldZ(pet.y);
        if (Math.hypot(petX - px, petZ - pz) < 2.5) {
          found = {
            type: "pet",
            data: pet,
            name: pet.name,
            tag: "PET",
            text: `Pet ${pet.name}`,
          };
          break;
        }
      }
    }

    // 4. Wishing Fountain (dist < 3.2)
    if (!found) {
      const fx = this.tileToWorldX(12.0);
      const fz = this.tileToWorldZ(8.5);
      if (Math.hypot(fx - px, fz - pz) < 3.2) {
        found = {
          type: "fountain",
          name: "Wishing Fountain",
          tag: "WISH",
          text: "Make a Birthday Wish (Toss Coin)",
        };
      }
    }

    // 5. Secret Notes (dist < 2.2)
    if (!found) {
      for (const note of this.secretNotes) {
        const nx = this.tileToWorldX(note.x);
        const nz = this.tileToWorldZ(note.y);
        if (Math.hypot(nx - px, nz - pz) < 2.2) {
          found = {
            type: "secret",
            data: note,
            name: note.title,
            tag: "SECRET",
            text: "Read Secret Love Note",
          };
          break;
        }
      }
    }

    this.nearbyInteractable = found;

    // Update Proximity Prompt Element
    const promptEl = document.getElementById("game1-interact-prompt");
    const tagEl = document.getElementById("prompt-tag");
    const textEl = document.getElementById("prompt-text");

    if (promptEl && tagEl && textEl) {
      if (found) {
        tagEl.textContent = found.tag;
        textEl.textContent = `${found.text} [E / Tap]`;
        promptEl.classList.add("visible");
      } else {
        promptEl.classList.remove("visible");
      }
    }

    // Show floating photo preview when moving near Dog (Bella), Home (Memory House), Cat, or buggu
    this.updateProximityPhoto(found);

    // Update Location Badge based on player tile coordinates
    const locBadge = document.getElementById("game1-location-badge");
    if (locBadge) {
      const tx = this.player.tileX;
      const ty = this.player.tileY;
      let loc = "Cozy Town Square";
      if (ty < 6 && tx < 9) loc = "Memory House Plaza";
      else if (ty < 6 && tx > 17) loc = "Love Statue Plaza";
      else if (ty > 12 && tx < 9) loc = "Retro Arcade Corner";
      else if (ty > 12 && tx > 17) loc = "Picture Gallery Patio";
      else if (ty > 14) loc = "Gift Shop Square";
      else if (tx < 7 && ty >= 6 && ty <= 11) loc = "Lotus Pond & Bridge";
      locBadge.textContent = loc;
    }
  },

  render() {
    if (!this.renderer || !this.scene || !this.camera) return;

    // Direct ACES + sRGB render of 3D Bedroom with Roblox follow camera (no bloom)
    if (this.inGiftShopRoom && this.giftShopScene) {
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.giftShopScene, this.camera);
      return;
    }

    // 1. Planar water reflection pass (outdoor Cozy Town only)
    this.updatePlanarReflection();

    // 2. Multi-pass Emissive Bloom + Colour Grading pipeline
    if (this.sceneRT && this.bloomRT1 && this.bloomRT2 && this.postScene && this.postCamera) {
      // Pass A: Render 3D scene into offscreen sceneRT
      this.renderer.setRenderTarget(this.sceneRT);
      this.renderer.clear();
      this.renderer.render(this.scene, this.camera);

      // Pass B: Bright-pass extraction -> bloomRT1
      this.brightMat.uniforms.tDiffuse.value = this.sceneRT.texture;
      this.postQuad.material = this.brightMat;
      this.renderer.setRenderTarget(this.bloomRT1);
      this.renderer.render(this.postScene, this.postCamera);

      // Pass C: Horizontal Gaussian blur -> bloomRT2
      const bw = Math.max(1, this.bloomRT1.width);
      const bh = Math.max(1, this.bloomRT1.height);
      this.blurMat.uniforms.tDiffuse.value = this.bloomRT1.texture;
      this.blurMat.uniforms.uDirection.value.set(1.6 / bw, 0);
      this.postQuad.material = this.blurMat;
      this.renderer.setRenderTarget(this.bloomRT2);
      this.renderer.render(this.postScene, this.postCamera);

      // Pass D: Vertical Gaussian blur -> bloomRT1
      this.blurMat.uniforms.tDiffuse.value = this.bloomRT2.texture;
      this.blurMat.uniforms.uDirection.value.set(0, 1.6 / bh);
      this.postQuad.material = this.blurMat;
      this.renderer.setRenderTarget(this.bloomRT1);
      this.renderer.render(this.postScene, this.postCamera);

      // Pass E: Final Bloom Composite + ACES Tone Mapping + Colour Grading -> Screen
      this.gradeMat.uniforms.tScene.value = this.sceneRT.texture;
      this.gradeMat.uniforms.tBloom.value = this.bloomRT1.texture;
      this.postQuad.material = this.gradeMat;
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.postScene, this.postCamera);
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  },

  // ─── INTERACTION HANDLING ─────────────────────────────────
  interact() {
    if (!this.nearbyInteractable) return;
    const target = this.nearbyInteractable;

    Utils.sfx.pop();

    if (target.type === "building") {
      this.enterBuilding(target.id);
    } else if (target.type === "room_kitten") {
      this.petKitten(target.data);
    } else if (target.type === "giftshop_item") {
      if (target.data && target.data.onInteract) target.data.onInteract();
    } else if (target.type === "npc") {
      this.openBugguGallery(target.data);
    } else if (target.type === "pet") {
      this.openPetPhotoModal(target.data);
      Utils.sfx.heart();
    } else if (target.type === "fountain") {
      const fortune = this.fountainFortunes[this.fountainWishIdx % this.fountainFortunes.length];
      this.fountainWishIdx++;
      this.openTypewriterDialogue("Wishing Fountain", fortune);
      Utils.sfx.confetti();
    } else if (target.type === "secret") {
      this.openTypewriterDialogue(target.data.title, target.data.text);
      Utils.sfx.win();
    }
  },

  openTypewriterDialogue(speaker, fullText) {
    this.unlockCursor();
    this.activeDialogue = {
      speaker,
      fullText,
      displayedLength: 0,
      timer: 0,
      complete: false,
    };

    let overlay = document.getElementById("town-dialogue-box");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "town-dialogue-box";
      overlay.className = "town-dialogue-overlay";
      overlay.onclick = () => this.advanceDialogue();
      document.getElementById("game1-canvas-container")?.appendChild(overlay);
    }

    overlay.innerHTML = `
      <div class="dialogue-speaker-tag">${speaker}</div>
      <div class="dialogue-text-body" id="dialogue-text-content"></div>
      <div class="dialogue-continue-hint">Tap / Space to continue ▶</div>
    `;

    const textEl = document.getElementById("dialogue-text-content");

    // Typewriter loop
    const typeSpeed = 22; // ms per char
    let charIdx = 0;
    if (this._typeInterval) clearInterval(this._typeInterval);

    this._typeInterval = setInterval(() => {
      charIdx++;
      if (textEl) textEl.textContent = fullText.slice(0, charIdx);
      if (charIdx >= fullText.length) {
        clearInterval(this._typeInterval);
        this._typeInterval = null;
        if (this.activeDialogue) this.activeDialogue.complete = true;
      }
    }, typeSpeed);
  },

  advanceDialogue() {
    if (this._typeInterval) {
      // Complete text immediately
      clearInterval(this._typeInterval);
      this._typeInterval = null;
      const textEl = document.getElementById("dialogue-text-content");
      if (textEl && this.activeDialogue) {
        textEl.textContent = this.activeDialogue.fullText;
        this.activeDialogue.complete = true;
      }
      return;
    }

    // Dismiss dialogue
    const overlay = document.getElementById("town-dialogue-box");
    if (overlay) overlay.remove();
    this.activeDialogue = null;
  },

  // ─── BUILDINGS MODALS & MINI-GAMES ────────────────────────
  enterBuilding(type) {
    this.unlockCursor();
    switch (type) {
      case "memory": this.openMemoryHouse(); break;
      case "postoffice": this.openPostOffice(); break;
      case "arcade": this.openArcade(); break;
      case "cafe": this.openCafe(); break;
      case "giftshop": this.openGiftShop(); break;
    }
  },

  collectHeart(buildingId) {
    if (!this.hearts[buildingId]) {
      this.hearts[buildingId] = true;
      Utils.save("game1_hearts", this.hearts);
      Utils.sfx.heart();
      this.updateHUD();

      // Hide 3D floating heart above building
      const b = this.buildings[buildingId] || Object.values(this.buildings).find(item => item.id === buildingId);
      if (b && b.heartMesh) {
        b.heartMesh.visible = false;
      }

      const all = Object.values(this.hearts).every(Boolean);
      if (all) {
        setTimeout(() => {
          Utils.sfx.win();
          Utils.showModal("All 5 Hearts Collected!", "You explored all of 3D Cozy Town and found all 5 hidden hearts! 💕");
        }, 400);
      }
    }
  },

  updateHUD() {
    const badge = document.getElementById("game1-hearts-badge");
    if (badge) {
      const count = Object.values(this.hearts).filter(Boolean).length;
      badge.textContent = `Hearts: ${count} / 4`;
    }
  },

  // 1. Memory House (Childhood Pics)
  openMemoryHouse() {
    const wrapper = document.createElement("div");
    wrapper.className = "building-interior-wrapper";

    const title = document.createElement("h4");
    title.textContent = "Childhood Memories 🏠";
    wrapper.appendChild(title);

    const gallery = document.createElement("div");
    gallery.className = "gallery-grid";

    CONFIG.cozyTown.memoryHouse.photos.forEach(item => {
      const card = document.createElement("div");
      card.className = "gallery-card";
      card.appendChild(Utils.createPlaceholder(item.id, 180, 150));
      const cap = document.createElement("p");
      cap.className = "gallery-caption";
      cap.textContent = item.caption;
      card.appendChild(cap);
      gallery.appendChild(card);
    });
    wrapper.appendChild(gallery);

    if (!this.hearts.memory) {
      const btn = document.createElement("button");
      btn.className = "pixel-btn accent";
      btn.textContent = "Collect Memory Heart ♥";
      btn.onclick = () => {
        this.collectHeart("memory");
        btn.disabled = true;
        btn.textContent = "Heart Collected!";
      };
      wrapper.appendChild(btn);
    }

    Utils.showModal("Memory House", wrapper);
  },

  updateProximityPhoto(found) {
    const container = document.getElementById("game1-canvas-container");
    if (!container) return;

    let card = document.getElementById("town-proximity-photo");
    let photoSrc = null;
    let photoLabel = "";

    if (found) {
      if (found.type === "pet" && found.data && found.data.id === "dog") {
        photoSrc = "pics/032.JPG";
        photoLabel = "Bella 🐕";
      } else if (found.type === "pet" && found.data && found.data.id === "cat") {
        photoSrc = "pics/015.JPG";
        photoLabel = "Fluffy 🐱";
      } else if (found.type === "building" && found.id === "memory") {
        photoSrc = "pics/017.JPG";
        photoLabel = "Childhood Home 🏠";
      } else if (found.type === "npc") {
        photoSrc = "pics/2.JPG";
        photoLabel = "buggu 💕";
      }
    }

    if (!photoSrc) {
      if (card) card.classList.remove("visible");
      return;
    }

    if (!card) {
      card = document.createElement("div");
      card.id = "town-proximity-photo";
      card.className = "town-proximity-photo";
      card.innerHTML = `<img alt="Memory preview"><span></span>`;
      container.appendChild(card);
    }

    const img = card.querySelector("img");
    const span = card.querySelector("span");
    if (img && img.getAttribute("src") !== photoSrc) img.src = photoSrc;
    if (span) span.textContent = photoLabel;
    card.classList.add("visible");
  },

  openPetPhotoModal(pet) {
    this.unlockCursor();
    const wrapper = document.createElement("div");
    wrapper.className = "building-interior-wrapper";

    const imgSrc = pet.id === "dog" ? "pics/032.JPG" : "pics/015.JPG";
    const img = document.createElement("img");
    img.src = imgSrc;
    img.alt = pet.name;
    img.className = "pet-modal-photo";
    wrapper.appendChild(img);

    const msg = document.createElement("p");
    msg.className = "pet-modal-msg";
    msg.textContent = pet.dialogue;
    wrapper.appendChild(msg);

    Utils.showModal(pet.name, wrapper);
  },

  openBugguGallery(npc) {
    this.unlockCursor();
    const wrapper = document.createElement("div");
    wrapper.className = "building-interior-wrapper";

    const msg = document.createElement("p");
    msg.className = "pet-modal-msg";
    msg.textContent = npc.dialogue;
    wrapper.appendChild(msg);

    const title = document.createElement("h4");
    title.textContent = "Us Together 💕";
    wrapper.appendChild(title);

    const couplePics = [
      { src: "pics/1.JPG", cap: "my bugga" },
      { src: "pics/2.JPG", cap: "my nugga" },
      { src: "pics/6.JPG", cap: "mela laddu" },
      { src: "pics/7.JPG", cap: "buggu tuggu" },
      { src: "pics/011.JPG", cap: "maaao" },
      { src: "pics/018.JPG", cap: "my kiddy" },
      { src: "pics/023.JPG", cap: "niggudon" },
      { src: "pics/024.JPG", cap: "my suar" },
      { src: "pics/028.JPG", cap: "shunu punu" },
      { src: "pics/029.JPG", cap: "mela bacchu" },
      { src: "pics/030.JPG", cap: "awlee niggi" },
      { src: "pics/033.JPG", cap: "niggi piggy" },
    ];

    const gallery = document.createElement("div");
    gallery.className = "gallery-grid";

    couplePics.forEach(p => {
      const card = document.createElement("div");
      card.className = "gallery-card";
      const img = document.createElement("img");
      img.src = p.src;
      img.alt = p.cap;
      img.className = "pixel-placeholder";
      img.style.width = "180px";
      img.style.height = "150px";
      img.style.objectFit = "cover";
      card.appendChild(img);

      const cap = document.createElement("p");
      cap.className = "gallery-caption";
      cap.textContent = p.cap;
      card.appendChild(cap);
      gallery.appendChild(card);
    });
    wrapper.appendChild(gallery);

    Utils.showModal(npc.name + " 💕", wrapper);
  },

  // 2. 4x Enlarged Statue (no pedestal, no interactions)
  generateLoveStatue(wx, wz) {
    const texLoader = new THREE.TextureLoader();
    const bustMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    texLoader.load("assets/love-statue-bust.png", (tex) => {
      bustMat.map = tex;
      bustMat.needsUpdate = true;
    });

    // 4x enlarged (7.4 x 9.8) standing directly on the ground (y = 0)
    const bustGroup = new THREE.Group();
    const bustGeo = new THREE.PlaneGeometry(7.4, 9.8);
    const bustFront = new THREE.Mesh(bustGeo, bustMat);
    bustFront.position.z = 0.08;
    bustFront.castShadow = true;
    const bustBack = new THREE.Mesh(bustGeo, bustMat);
    bustBack.position.z = -0.08;
    bustBack.rotation.y = Math.PI;
    const bustMid = new THREE.Mesh(bustGeo, bustMat);
    bustGroup.add(bustFront, bustMid, bustBack);

    // Birthday Cap on top of statue's head
    const capMat = new THREE.MeshStandardMaterial({
      color: "#FFFFFF",
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    texLoader.load("assets/birthday-cap.png", (tex) => {
      capMat.map = tex;
      capMat.needsUpdate = true;
    });
    const capGeo = new THREE.PlaneGeometry(3.2, 4.5);
    const capFront = new THREE.Mesh(capGeo, capMat);
    capFront.position.set(0.15, 5.45, 0.14);
    capFront.rotation.z = -0.14;
    const capBack = new THREE.Mesh(capGeo, capMat);
    capBack.position.set(0.15, 5.45, -0.14);
    capBack.rotation.y = Math.PI;
    capBack.rotation.z = 0.14;
    bustGroup.add(capFront, capBack);

    bustGroup.position.set(wx, 4.9, wz);
    this.scene.add(bustGroup);
  },

  // 3. Arcade
  openArcade() {
    const wrapper = document.createElement("div");
    wrapper.className = "building-interior-wrapper arcade-canvas-box";

    const instr = document.createElement("p");
    instr.textContent = "Catch 10 falling hearts with your basket! (Arrow keys, A/D, or drag)";
    wrapper.appendChild(instr);

    const canvas = document.createElement("canvas");
    canvas.width = 280;
    canvas.height = 320;
    canvas.className = "arcade-canvas-el";
    wrapper.appendChild(canvas);

    const scoreDisplay = document.createElement("p");
    scoreDisplay.style.fontFamily = "var(--font-pixel)";
    scoreDisplay.style.fontSize = "11px";
    scoreDisplay.textContent = "Score: 0 / 10";
    wrapper.appendChild(scoreDisplay);

    let score = 0;
    let active = true;
    let basketX = 140;
    let hearts = [];
    const ctxA = canvas.getContext("2d");

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      basketX = ((clientX - rect.left) / rect.width) * canvas.width;
      basketX = Math.max(25, Math.min(255, basketX));
    };

    canvas.addEventListener("pointermove", onMove);

    const onKey = (e) => {
      if (e.key === "ArrowLeft" || e.key.toLowerCase() === "a") basketX -= 18;
      if (e.key === "ArrowRight" || e.key.toLowerCase() === "d") basketX += 18;
      basketX = Math.max(25, Math.min(255, basketX));
    };
    document.addEventListener("keydown", onKey);

    let spawnTimer = 0;
    let lastT = performance.now();

    const loop = () => {
      if (!active) return;
      const now = performance.now();
      const dt = now - lastT;
      lastT = now;

      spawnTimer += dt;
      if (spawnTimer > 600) {
        hearts.push({ x: 20 + Math.random() * 240, y: -10, speed: 1.8 + Math.random() * 1.5 });
        spawnTimer = 0;
      }

      hearts.forEach(h => { h.y += h.speed; });

      hearts = hearts.filter(h => {
        if (h.y > 280 && Math.abs(h.x - basketX) < 28) {
          score++;
          Utils.sfx.pop();
          scoreDisplay.textContent = `Score: ${score} / 10`;
          return false;
        }
        return h.y < 330;
      });

      ctxA.fillStyle = "#3B2A38";
      ctxA.fillRect(0, 0, 280, 320);

      // Basket
      ctxA.fillStyle = "#DE899B";
      ctxA.fillRect(basketX - 22, 290, 44, 18);
      ctxA.fillStyle = "#FFF8F0";
      ctxA.fillRect(basketX - 18, 293, 36, 12);

      // Hearts
      ctxA.fillStyle = "#E07A5F";
      hearts.forEach(h => {
        ctxA.fillRect(h.x - 6, h.y - 6, 12, 12);
      });

      if (score >= 10) {
        active = false;
        document.removeEventListener("keydown", onKey);
        this.collectHeart("arcade");
        Utils.showModal("Arcade Victory!", "You caught 10 hearts and won the Arcade Heart! ♥");
        return;
      }

      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop);

    Utils.showModal("Retro Arcade Challenge", wrapper, () => {
      active = false;
      document.removeEventListener("keydown", onKey);
    });
  },

  // 4. Picture Gallery (unused pics from pics/)
  openCafe() {
    const wrapper = document.createElement("div");
    wrapper.className = "building-interior-wrapper";

    const title = document.createElement("h4");
    title.textContent = "Picture Gallery 📸";
    wrapper.appendChild(title);

    const galleryPics = [
      { src: "pics/3.JPG",   cap: "best photo taken by best photographer" },
      { src: "pics/4.JPG",   cap: "darubaaz chor" },
      { src: "pics/10.JPG",  cap: "suall" },
      { src: "pics/013.JPG", cap: "oo teri" },
      { src: "pics/016.JPG", cap: "capybaraaaa" },
      { src: "pics/020.JPG", cap: "niggaa😂😂" },
      { src: "pics/021.JPG", cap: "me and don" },
      { src: "pics/022.JPG", cap: "best christmas pic ever" },
      { src: "pics/025.JPG", cap: "awleeee" },
      { src: "pics/026.JPG", cap: "Garden stroll 🌿" },
      { src: "pics/027.JPG", cap: "Sweetest smile 🥰" },
    ];

    const gallery = document.createElement("div");
    gallery.className = "gallery-grid";

    galleryPics.forEach(p => {
      const card = document.createElement("div");
      card.className = "gallery-card";

      const img = document.createElement("img");
      img.src = p.src;
      img.alt = p.cap;
      img.className = "pixel-placeholder";
      img.style.width = "180px";
      img.style.height = "150px";
      img.style.objectFit = "cover";
      card.appendChild(img);

      const cap = document.createElement("p");
      cap.className = "gallery-caption";
      cap.textContent = p.cap;
      card.appendChild(cap);
      gallery.appendChild(card);
    });
    wrapper.appendChild(gallery);

    if (!this.hearts.cafe) {
      const btn = document.createElement("button");
      btn.className = "pixel-btn accent";
      btn.textContent = "Collect Gallery Heart ♥";
      btn.onclick = () => {
        this.collectHeart("cafe");
        btn.disabled = true;
        btn.textContent = "Heart Collected!";
      };
      wrapper.appendChild(btn);
    }

    Utils.showModal("Picture Gallery", wrapper);
  },

  // 5. Gift Shop — Playable 3D Roblox-Style Hello Kitty Bedroom
  openGiftShop() {
    this.enterGiftShopRoom();
  },

  enterGiftShopRoom() {
    if (this.inGiftShopRoom || !this.player.mesh || typeof THREE === "undefined") return;
    this.unlockCursor();

    this.giftShopSavedState = {
      worldX: this.player.worldX,
      worldZ: this.player.worldZ,
      tileX: this.player.tileX,
      tileY: this.player.tileY,
      camYaw: this.camYaw,
      camPitch: this.camPitch,
      camDistance: this.camDistance,
      targetCamDistance: this.targetCamDistance,
      speed: this.player.speed,
    };

    if (!this.giftShopScene) {
      this.buildGiftShopScene();
    }

    this.inGiftShopRoom = true;
    this.roomPlayerPose = "free";
    this.navTarget = null;
    if (this.targetMarkerMesh) this.targetMarkerMesh.visible = false;

    // Move girl into the 4x4m bedroom & scale to realistic room proportions
    this.scene.remove(this.player.mesh);
    this.giftShopScene.add(this.player.mesh);
    this.player.mesh.scale.set(0.58, 0.58, 0.58);
    this.player.mesh.rotation.set(0, Math.PI, 0);
    this.player.worldX = -0.35;
    this.player.worldZ = 1.35;
    this.player.speed = 2.6;
    this.player.dirAngle = Math.PI;
    this.player.targetDirAngle = Math.PI;

    // Roblox follow camera starting near the entrance looking into the room
    this.camYaw = Math.PI - 0.35;
    this.camPitch = 0.28;
    this.camDistance = 2.6;
    this.targetCamDistance = 2.6;
    this.camera.fov = 55;
    this.camera.updateProjectionMatrix();
    this.camera.position.set(-1.35, 1.5, 1.85);

    // ACES Filmic + sRGB output, exposure 0.72 so pastel pinks & whites have rich shading
    if (this.renderer) {
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 0.72;
      this.renderer.outputEncoding = THREE.sRGBEncoding;
    }

    const wrapper = document.querySelector(".town-game-wrapper");
    if (wrapper) wrapper.classList.add("giftshop-room-mode");
    this.resizeCanvas();

    const container = document.getElementById("game1-canvas-container");
    if (container && !document.getElementById("btn-exit-giftshop")) {
      const exitBtn = document.createElement("button");
      exitBtn.id = "btn-exit-giftshop";
      exitBtn.className = "pixel-btn small giftshop-exit-btn";
      exitBtn.textContent = "🚪 Exit Room";
      exitBtn.onclick = () => {
        Utils.sfx.click();
        this.exitGiftShopRoom();
      };
      container.appendChild(exitBtn);
    }

    this.updateProximity();
  },

  exitGiftShopRoom() {
    if (!this.inGiftShopRoom) return;
    this.inGiftShopRoom = false;
    this.roomPlayerPose = "free";

    // Restore girl back to Cozy Town
    if (this.player.mesh && this.giftShopScene) {
      this.giftShopScene.remove(this.player.mesh);
      this.scene.add(this.player.mesh);
      this.player.mesh.scale.set(1.3, 1.3, 1.3);
      this.player.mesh.rotation.set(0, 0, 0);
      if (this.player.parts.legL) this.player.parts.legL.rotation.x = 0;
      if (this.player.parts.legR) this.player.parts.legR.rotation.x = 0;
    }

    if (this.giftShopSavedState) {
      this.player.worldX = this.giftShopSavedState.worldX;
      this.player.worldZ = this.giftShopSavedState.worldZ;
      this.player.tileX = this.giftShopSavedState.tileX;
      this.player.tileY = this.giftShopSavedState.tileY;
      this.player.speed = this.giftShopSavedState.speed;
      this.camYaw = this.giftShopSavedState.camYaw;
      this.camPitch = this.giftShopSavedState.camPitch;
      this.camDistance = this.giftShopSavedState.camDistance;
      this.targetCamDistance = this.giftShopSavedState.targetCamDistance;
    }

    this.camera.fov = this.camModes[this.cameraMode].fov;
    this.camera.updateProjectionMatrix();

    if (this.renderer) {
      this.renderer.toneMapping = THREE.NoToneMapping;
      this.renderer.toneMappingExposure = 1.0;
      this.renderer.outputEncoding = THREE.LinearEncoding;
    }

    const wrapper = document.querySelector(".town-game-wrapper");
    if (wrapper) wrapper.classList.remove("giftshop-room-mode");

    const exitBtn = document.getElementById("btn-exit-giftshop");
    if (exitBtn) exitBtn.remove();
    const holdBtn = document.getElementById("btn-hold-kitten");
    if (holdBtn) holdBtn.remove();
    if (this.roomState) this.roomState.heldKitten = null;

    this.resizeCanvas();
    this.navTarget = null;
    this.updateProximity();
  },

  updateRoomPoseAndAnimations(dt) {
    const time = performance.now() * 0.001;
    const st = this.roomState;
    if (!st) return;

    // 1. Girl sit / sleep / idle pose animations
    if (this.player.mesh) {
      if (this.roomPlayerPose === "sleeping") {
        const breathe = Math.sin(time * 2.1) * 0.01;
        this.player.mesh.position.set(1.18, 0.56 + breathe, -1.22);
        this.player.mesh.rotation.set(0, Math.PI / 2, Math.PI / 2);
        if (this.player.parts.legL) this.player.parts.legL.rotation.x = 0;
        if (this.player.parts.legR) this.player.parts.legR.rotation.x = 0;
        if (this.player.parts.armL) this.player.parts.armL.rotation.x = -0.2;
        if (this.player.parts.armR) this.player.parts.armR.rotation.x = -0.2;
      } else if (this.roomPlayerPose === "sitting") {
        const swivel = -0.55 + Math.sin(time * 1.1) * 0.28;
        this.player.mesh.position.set(-1.12, 0.34, -0.15);
        this.player.mesh.rotation.set(0, swivel - Math.PI / 2, 0);
        if (st.chairGroup) st.chairGroup.rotation.y = swivel;
        if (this.player.parts.legL) this.player.parts.legL.rotation.x = -Math.PI / 2.2;
        if (this.player.parts.legR) this.player.parts.legR.rotation.x = -Math.PI / 2.2;
        if (this.player.parts.armL) this.player.parts.armL.rotation.x = -0.55;
        if (this.player.parts.armR) this.player.parts.armR.rotation.x = -0.55;
      } else {
        this.player.mesh.rotation.x = 0;
        this.player.mesh.rotation.z = 0;
      }
    }

    // 2. Oscillating Fan head, spinning blades & swaying curtains
    if (st.fanHeadGroup && st.fanBlades) {
      if (st.fanOn) {
        st.fanBlades.rotation.x += dt * 18;
        st.fanHeadGroup.rotation.y = Math.sin(time * 1.3) * 0.42;
      } else {
        st.fanHeadGroup.rotation.y += (0 - st.fanHeadGroup.rotation.y) * 0.08;
      }
    }
    st.curtains.forEach((c, idx) => {
      const targetSway = st.fanOn ? Math.sin(time * 2.6 + idx * 0.8) * 0.045 : 0;
      c.rotation.z += (targetSway - c.rotation.z) * 0.1;
    });

    // 3. Blinds open/close tilt
    const targetTilt = st.blindsOpen ? 1.38 : 0.28;
    st.slats.forEach(slat => {
      slat.rotation.x += (targetTilt - slat.rotation.x) * 0.12;
    });

    // 4. Day / Night & Blinds lighting interpolation
    const isNight = st.nightMode || this.roomPlayerPose === "sleeping";
    const targetSun = isNight ? 0.08 : (st.blindsOpen ? 0.95 : 0.68);
    const targetAmb = isNight ? 0.1 : 0.18;
    const targetHemi = isNight ? 0.1 : 0.22;
    const targetFill = isNight ? 0.08 : 0.22;
    const targetLamp = isNight ? 0.95 : 0.0;

    if (st.sun) st.sun.intensity += (targetSun - st.sun.intensity) * 0.08;
    if (st.ambient) st.ambient.intensity += (targetAmb - st.ambient.intensity) * 0.08;
    if (st.hemi) st.hemi.intensity += (targetHemi - st.hemi.intensity) * 0.08;
    if (st.roomFill) st.roomFill.intensity += (targetFill - st.roomFill.intensity) * 0.08;
    if (st.nightLamp) st.nightLamp.intensity += (targetLamp - st.nightLamp.intensity) * 0.08;
    if (st.skyOutside) {
      st.skyOutside.material.color.lerp(new THREE.Color(isNight ? "#2D243C" : "#FFF1ED"), 0.08);
    }

    // 5. Plush idle breathe + hug squash-and-stretch bounce
    if (st.plushGroup) {
      if (st.plushBounce > 0) {
        st.plushBounce = Math.max(0, st.plushBounce - dt * 2.8);
        const s = 1 + Math.sin(st.plushBounce * Math.PI * 2) * 0.18;
        st.plushGroup.scale.set(s, 1 / Math.sqrt(s), s);
        st.plushGroup.position.y = 0.45 + Math.abs(Math.sin(st.plushBounce * Math.PI * 2)) * 0.08;
      } else {
        st.plushGroup.scale.set(1, 1 + Math.sin(time * 2.2) * 0.02, 1);
        st.plushGroup.position.y = 0.45;
      }
    }

    // 6. All Room Kittens: Hold, 5-Second Sleep zZz, Petting & Idle animations
    if (st.kittens) {
      st.kittens.forEach((k, idx) => {
        if (st.heldKitten === k && this.player.mesh) {
          // Held snugly in front of girl's arms
          const dir = this.player.dirAngle;
          const hx = this.player.worldX + Math.sin(dir) * 0.24;
          const hz = this.player.worldZ + Math.cos(dir) * 0.24;
          k.mesh.position.set(hx, 0.44, hz);
          k.mesh.rotation.y = dir;

          // Wrap girl's arms forward to hold kitten
          if (this.player.parts.armL) this.player.parts.armL.rotation.x = -0.95;
          if (this.player.parts.armR) this.player.parts.armR.rotation.x = -0.95;

          // Count hold duration -> fall asleep after 5 seconds!
          k.heldTime += dt;
          if (k.heldTime >= 5.0 && !k.sleeping) {
            k.sleeping = true;
            Utils.sfx.purr();
          }

          if (k.sleeping) {
            k.head.rotation.z = 0.28;
            k.head.rotation.x = 0.22;
            k.zzzSprites.forEach((sp, zi) => {
              sp.visible = true;
              const phase = (time * 1.1 + zi * 0.33) % 1;
              sp.position.set(
                Math.sin(phase * Math.PI * 2) * 0.05,
                0.28 + phase * 0.34,
                0.08
              );
              sp.material.opacity = Math.sin(phase * Math.PI);
            });
          } else {
            k.head.rotation.z = Math.sin(time * 2) * 0.08;
            k.head.rotation.x = 0;
            k.zzzSprites.forEach(sp => { sp.visible = false; });
          }
        } else {
          // Resting / hopping on floor, stairs, or bed
          k.head.rotation.z = 0;
          k.head.rotation.x = 0;
          k.zzzSprites.forEach(sp => { sp.visible = false; });

          if (k.useBedTarget) {
            const targetPos = st.kittenOnBed
              ? new THREE.Vector3(1.18, 0.56, -0.82)
              : new THREE.Vector3(-1.62, 0.14, 0.72);
            k.mesh.position.lerp(targetPos, 0.07);
            const distToTarget = k.mesh.position.distanceTo(targetPos);
            if (distToTarget > 0.06) {
              k.mesh.position.y += Math.abs(Math.sin(time * 11)) * 0.14;
              k.mesh.lookAt(targetPos.x, k.mesh.position.y, targetPos.z);
            } else {
              k.mesh.rotation.y = st.kittenOnBed ? -0.45 : 0.75;
            }
          } else {
            // Gentle idle bounce
            const hop = k.petAnim > 0
              ? Math.abs(Math.sin(k.petAnim * Math.PI * 3)) * 0.12
              : Math.max(0, Math.sin(time * 2.5 + idx * 1.7)) * 0.015;
            k.mesh.position.y = k.homeY + hop;
          }
        }

        // Petting heart pop-up
        if (k.petAnim > 0) {
          k.petAnim = Math.max(0, k.petAnim - dt * 1.2);
          k.heartSprite.visible = true;
          k.heartSprite.position.y = 0.34 + (1 - k.petAnim) * 0.28;
          k.heartSprite.material.opacity = Math.min(1, k.petAnim * 2);
        } else {
          k.heartSprite.visible = false;
        }

        if (k.tail) {
          k.tail.rotation.z = k.sleeping ? 0.1 : Math.sin(time * 5.5 + idx) * 0.35;
        }
      });
    }

    // 7. Computer monitor gentle glow pulse when on
    if (st.monScreen && st.computerOn) {
      const p = 0.92 + Math.sin(time * 3) * 0.08;
      st.monScreen.material.color.setRGB(0.98 * p, 0.84 * p, 0.91 * p);
    }
  },

  buildGiftShopScene() {
    const rScene = new THREE.Scene();
    rScene.background = new THREE.Color("#EFEAE6");

    const rCam = new THREE.PerspectiveCamera(56, 4 / 5, 0.1, 30);
    rCam.position.set(-1.58, 1.56, 2.18);
    rCam.lookAt(0.16, 0.9, -0.62);
    this.giftShopCamera = rCam;

    // Lighting: balanced low ambient + hemisphere + soft fill + window sunlight
    const ambient = new THREE.AmbientLight("#FFF5F0", 0.18);
    rScene.add(ambient);

    const hemi = new THREE.HemisphereLight("#FFF5F2", "#9A7C88", 0.22);
    hemi.position.set(0, 2.8, 0);
    rScene.add(hemi);

    const roomFill = new THREE.PointLight("#FFF3EA", 0.22, 10);
    roomFill.position.set(0, 2.35, 0.2);
    rScene.add(roomFill);

    const sun = new THREE.DirectionalLight("#FFF5E6", 0.68);
    sun.position.set(-0.8, 3.6, -4.8);
    sun.target.position.set(0.5, 0.2, 0.4);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 4;
    sun.shadow.camera.near = 0.5;
    sun.shadow.camera.far = 14;
    sun.shadow.camera.left = -3.2;
    sun.shadow.camera.right = 3.2;
    sun.shadow.camera.top = 3.2;
    sun.shadow.camera.bottom = -3.2;
    sun.shadow.bias = -0.0005;
    sun.shadow.normalBias = 0.025;
    rScene.add(sun, sun.target);

    // Asset loader with plain pink placeholder fallback (never draws characters in code)
    const texLoader = new THREE.TextureLoader();
    const applyAssetOrFallback = (mat, url) => {
      texLoader.load(
        url,
        (tex) => {
          tex.encoding = THREE.sRGBEncoding;
          mat.map = tex;
          mat.color.set("#FFFFFF");
          mat.needsUpdate = true;
        },
        undefined,
        () => {}
      );
    };

    // Procedural wood floor & fabric bump textures
    const makeCanvasTex = (w, h, fn) => {
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      fn(c.getContext("2d"), w, h);
      const t = new THREE.CanvasTexture(c);
      t.encoding = THREE.sRGBEncoding;
      return t;
    };

    const woodTex = makeCanvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = "#C7A684";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? "#BC9976" : "#D1B18E";
        ctx.fillRect(0, i * 32 + 1, w, 30);
        ctx.fillStyle = "rgba(85,58,36,0.18)";
        ctx.fillRect(0, i * 32, w, 1.5);
      }
    });
    woodTex.wrapS = THREE.RepeatWrapping;
    woodTex.wrapT = THREE.RepeatWrapping;
    woodTex.repeat.set(3, 3);

    const fabricBump = makeCanvasTex(128, 128, (ctx, w, h) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 900; i++) {
        const v = 112 + Math.floor(Math.random() * 34);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    });

    // Soft Ambient Occlusion contact-shadow helper
    const aoTex = makeCanvasTex(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2);
      g.addColorStop(0, "rgba(45,30,38,0.34)");
      g.addColorStop(0.65, "rgba(45,30,38,0.12)");
      g.addColorStop(1, "rgba(45,30,38,0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    });
    const addContactAO = (x, z, sx, sz, y = 0.004) => {
      const ao = new THREE.Mesh(
        new THREE.PlaneGeometry(sx, sz),
        new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false })
      );
      ao.rotation.x = -Math.PI / 2;
      ao.position.set(x, y, z);
      rScene.add(ao);
    };

    // Rounded Box helper using ExtrudeGeometry with bevel
    const makeRoundedBox = (w, h, d, radius, mat) => {
      const r = Math.min(radius, w * 0.45, h * 0.45);
      const shape = new THREE.Shape();
      const hw = w / 2 - r, hh = h / 2 - r;
      shape.moveTo(-hw, -h / 2);
      shape.lineTo(hw, -h / 2);
      shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -hh);
      shape.lineTo(w / 2, hh);
      shape.quadraticCurveTo(w / 2, h / 2, hw, h / 2);
      shape.lineTo(-hw, h / 2);
      shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, hh);
      shape.lineTo(-w / 2, -hh);
      shape.quadraticCurveTo(-w / 2, -h / 2, -hw, -h / 2);

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: Math.max(0.01, d - r * 2),
        bevelEnabled: true,
        bevelThickness: r,
        bevelSize: r,
        bevelSegments: 3,
      });
      geo.center();
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };

    // Materials (bright, cheerful pastel-rainbow palette)
    const wallMat = new THREE.MeshStandardMaterial({ color: "#F6E8F2", roughness: 0.88 });
    const backWallMat = new THREE.MeshStandardMaterial({ color: "#EAF4FF", roughness: 0.88 });
    const ceilingMat = new THREE.MeshStandardMaterial({ color: "#FFF6FA", roughness: 0.9 });
    const floorMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72 });
    const whiteFabric = new THREE.MeshStandardMaterial({ color: "#FFFDFB", bumpMap: fabricBump, bumpScale: 0.014, roughness: 0.85 });
    const softPink = new THREE.MeshStandardMaterial({ color: "#FF92BB", bumpMap: fabricBump, bumpScale: 0.014, roughness: 0.76 });
    const midPink = new THREE.MeshStandardMaterial({ color: "#FF4D8D", roughness: 0.62 });
    const woodPink = new THREE.MeshStandardMaterial({ color: "#FF9EC2", roughness: 0.6 });
    const greyFabric = new THREE.MeshStandardMaterial({ color: "#D6C4E8", bumpMap: fabricBump, bumpScale: 0.016, roughness: 0.84 });
    const whiteWood = new THREE.MeshStandardMaterial({ color: "#FFF8F5", roughness: 0.62 });
    const mintMat = new THREE.MeshStandardMaterial({ color: "#95E8C7", roughness: 0.72 });
    const butterMat = new THREE.MeshStandardMaterial({ color: "#FFE380", roughness: 0.68 });
    const skyMat = new THREE.MeshStandardMaterial({ color: "#8ED8FF", roughness: 0.68 });
    const lavMat = new THREE.MeshStandardMaterial({ color: "#C8A8FF", roughness: 0.72 });

    // ─── 1. ROOM SHELL (4m x 4m, height 2.75m) ───
    const floor = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 4.2), floorMat);
    floor.position.set(0, -0.05, 0);
    floor.receiveShadow = true;
    rScene.add(floor);

    const ceiling = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 4.2), ceilingMat);
    ceiling.position.set(0, 2.8, 0);
    rScene.add(ceiling);

    // Back Wall (z = -2.0) built around the 3-panel window opening (x: -1.85..1.35, y: 0.85..2.52)
    const backBottom = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.85, 0.12), backWallMat);
    backBottom.position.set(0, 0.425, -2.06);
    backBottom.receiveShadow = true;
    const backTop = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.28, 0.12), backWallMat);
    backTop.position.set(0, 2.66, -2.06);
    const backLeftPier = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.7, 0.12), backWallMat);
    backLeftPier.position.set(-1.975, 1.7, -2.06);
    const backRightPier = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.7, 0.12), backWallMat);
    backRightPier.position.set(1.725, 1.7, -2.06);
    rScene.add(backBottom, backTop, backLeftPier, backRightPier);

    // Left Wall (x = -2.0), Right Wall (x = +2.0) & Front Entrance Wall (z = +2.0)
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.8, 4.2), wallMat);
    leftWall.position.set(-2.06, 1.4, 0);
    leftWall.receiveShadow = true;
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.8, 4.2), wallMat);
    rightWall.position.set(2.06, 1.4, 0);
    rightWall.receiveShadow = true;
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.8, 0.12), wallMat);
    frontWall.position.set(0, 1.4, 2.06);
    frontWall.receiveShadow = true;
    rScene.add(leftWall, rightWall, frontWall);

    // Exit Door on Front Wall + Wall Light Switch
    const exitDoor = makeRoundedBox(0.85, 1.95, 0.05, 0.02, whiteWood);
    exitDoor.position.set(0, 0.98, 1.99);
    const doorKnob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), midPink);
    doorKnob.position.set(0.32, 0.96, 1.95);
    const switchPlate = makeRoundedBox(0.1, 0.16, 0.03, 0.008, whiteWood);
    switchPlate.position.set(0.62, 1.15, 1.99);
    const switchBtn = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.03), midPink);
    switchBtn.position.set(0.62, 1.15, 1.97);
    rScene.add(exitDoor, doorKnob, switchPlate, switchBtn);

    // Cozy Night Lamp (soft warm glow when sleeping or night mode)
    const nightLamp = new THREE.PointLight("#FFB3D1", 0.0, 6);
    nightLamp.position.set(1.58, 1.15, -0.1);
    rScene.add(nightLamp);

    // Subtle Wall-Floor Ambient Occlusion strip
    const wallAoMat = new THREE.MeshBasicMaterial({ color: "#3A2830", transparent: true, opacity: 0.1 });
    const aoBack = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.14), wallAoMat);
    aoBack.rotation.x = -Math.PI / 2; aoBack.position.set(0, 0.002, -1.93);
    const aoRight = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 4.0), wallAoMat);
    aoRight.rotation.x = -Math.PI / 2; aoRight.position.set(1.93, 0.002, 0);
    const aoLeft = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 4.0), wallAoMat);
    aoLeft.rotation.x = -Math.PI / 2; aoLeft.position.set(-1.93, 0.002, 0);
    rScene.add(aoBack, aoRight, aoLeft);

    // ─── 2. THREE-PANEL WINDOW, PINK BLINDS & BLOSSOM BRANCHES OUTSIDE ───
    const skyOutside = new THREE.Mesh(
      new THREE.PlaneGeometry(5.5, 3.2),
      new THREE.MeshBasicMaterial({ color: "#F7EAE6" })
    );
    skyOutside.position.set(-0.25, 1.75, -2.75);
    rScene.add(skyOutside);

    // Delicate pale blossom branches outside window
    const branchMat = new THREE.MeshStandardMaterial({ color: "#B8A8A2", roughness: 0.9 });
    const blossomMat = new THREE.MeshStandardMaterial({ color: "#F5DCE4", roughness: 0.85 });
    const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 2.4, 6), branchMat);
    b1.position.set(-0.25, 1.95, -2.42);
    b1.rotation.z = 1.24;
    const b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.015, 1.1, 6), branchMat);
    b2.position.set(0.32, 1.68, -2.42);
    b2.rotation.z = -0.58;
    const b3 = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.012, 0.85, 5), branchMat);
    b3.position.set(-0.65, 2.15, -2.42);
    b3.rotation.z = 0.72;
    rScene.add(b1, b2, b3);
    [[-0.95, 2.25], [-0.55, 2.1], [-0.15, 1.92], [0.22, 1.78], [0.6, 1.65], [0.85, 2.05], [-0.35, 1.62]].forEach(([bx, by]) => {
      for (let p = 0; p < 3; p++) {
        const puff = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), blossomMat);
        puff.position.set(bx + (p - 1) * 0.06, by + ((p % 2) - 0.5) * 0.05, -2.39);
        rScene.add(puff);
      }

      
    });

    // Window 3-panel mullions & sill
    const sill = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.04, 0.14), whiteWood);
    sill.position.set(-0.25, 0.86, -1.98);
    rScene.add(sill);
    [-1.84, -0.78, 0.28, 1.34].forEach(mx => {
      const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1.68, 0.08), whiteWood);
      mullion.position.set(mx, 1.7, -2.02);
      rScene.add(mullion);
    });

    // Pink top valance + thin pink horizontal blinds
    const valance = new THREE.Mesh(new THREE.BoxGeometry(3.24, 0.06, 0.06), midPink);
    valance.position.set(-0.25, 2.51, -1.96);
    rScene.add(valance);

    const slats = [];
    const slatGeo = new THREE.BoxGeometry(3.2, 0.018, 0.035);
    for (let i = 0; i < 24; i++) {
      const slat = new THREE.Mesh(slatGeo, softPink);
      slat.position.set(-0.25, 0.92 + i * 0.066, -1.97);
      slat.rotation.x = 0.22;
      slat.castShadow = true;
      rScene.add(slat);
      slats.push(slat);
    }

    // ─── 3. RIGHT WALL HANGING & RUFFLED CURTAINS ───
    const wallHangMat = new THREE.MeshStandardMaterial({ color: "#F2B8CC", roughness: 0.85 });
    applyAssetOrFallback(wallHangMat, "assets/wall_hanging.png");
    const wallHanging = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.95, 1.05), wallHangMat);
    wallHanging.position.set(1.98, 1.88, -1.15);
    wallHanging.castShadow = true;
    rScene.add(wallHanging);

    // Curtain rod + two white curtains with pink ruffles framing headboard
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.85, 8), whiteWood);
    rod.rotation.x = Math.PI / 2;
    rod.position.set(1.92, 2.56, -1.15);
    rScene.add(rod);

    const curtains = [];
    [-1.88, -0.42].forEach(cz => {
      const curtainGrp = new THREE.Group();
      const curtain = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 1.75, 10), whiteFabric);
      curtain.position.set(0, -0.88, 0);
      curtain.castShadow = true;
      curtainGrp.add(curtain);
      for (let r = 0; r < 6; r++) {
        const ruffle = makeRoundedBox(0.035, 0.09, 0.16, 0.01, softPink);
        ruffle.position.set(-0.05, -1.54 + r * 0.25, 0);
        ruffle.rotation.y = 0.25;
        curtainGrp.add(ruffle);
      }
      curtainGrp.position.set(1.91, 2.56, cz);
      rScene.add(curtainGrp);
      curtains.push(curtainGrp);
    });

    // ─── 4. BED (Along window wall, headboard against right wall) ───
    addContactAO(1.08, -1.22, 2.1, 1.5);
    const bedFrame = makeRoundedBox(1.82, 0.24, 1.32, 0.04, whiteFabric);
    bedFrame.position.set(1.07, 0.12, -1.22);
    rScene.add(bedFrame);

    // Rounded white headboard with cat ears flush against right wall
    const headboard = makeRoundedBox(0.12, 0.88, 1.32, 0.05, whiteFabric);
    headboard.position.set(1.93, 0.56, -1.22);
    rScene.add(headboard);
    [-1.62, -0.82].forEach(ez => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), whiteFabric);
      ear.scale.set(0.35, 1.25, 1.0);
      ear.position.set(1.93, 1.02, ez);
      ear.castShadow = true;
      rScene.add(ear);
    });

    // Duvet (white & pink, loads /assets/duvet.png or plain pink placeholder)
    const duvetMat = new THREE.MeshStandardMaterial({ color: "#F4B4CA", bumpMap: fabricBump, bumpScale: 0.016, roughness: 0.85 });
    applyAssetOrFallback(duvetMat, "assets/duvet.png");
    const duvet = makeRoundedBox(1.48, 0.26, 1.36, 0.09, duvetMat);
    duvet.position.set(0.88, 0.34, -1.22);
    rScene.add(duvet);

    // Two colourful plush pillows resting on bed near headboard
    [-1.5, -0.94].forEach((pz, idx) => {
      const pillow = makeRoundedBox(0.32, 0.18, 0.44, 0.08, idx === 0 ? butterMat : mintMat);
      pillow.position.set(1.68, 0.48, pz);
      pillow.rotation.z = 0.22;
      rScene.add(pillow);
    });

    // Rainbow Fairy Lights along top of window & wall hanging
    const fairyColors = ["#FF6EA1", "#FFD166", "#80ED99", "#89CFF0", "#C8A8FF"];
    for (let f = 0; f < 10; f++) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.032, 8, 8),
        new THREE.MeshBasicMaterial({ color: fairyColors[f % fairyColors.length] })
      );
      bulb.position.set(-1.6 + f * 0.34, 2.58 - Math.sin((f / 9) * Math.PI) * 0.08, -1.94);
      rScene.add(bulb);
    }

    // Colourful Wall Posters on Left Wall
    [
      { z: -1.35, y: 1.85, col: "#FFE380" },
      { z: 0.95,  y: 1.85, col: "#95E8C7" },
    ].forEach(p => {
      const frame = makeRoundedBox(0.03, 0.55, 0.44, 0.01, whiteWood);
      frame.position.set(-1.98, p.y, p.z);
      const art = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.44, 0.34), new THREE.MeshStandardMaterial({ color: p.col, roughness: 0.7 }));
      art.position.set(-1.97, p.y, p.z);
      rScene.add(frame, art);
    });

    // Colourful Yarn Balls on floor for the kittens
    [
      { x: 0.55, z: 0.95, mat: butterMat },
      { x: -0.45, z: 0.65, mat: skyMat },
      { x: 1.05, z: 0.72, mat: mintMat },
    ].forEach(yb => {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 10), yb.mat);
      ball.position.set(yb.x, 0.075, yb.z);
      ball.castShadow = true;
      rScene.add(ball);
    });

    // Large sitting plush near foot/window corner resting flush on mattress
    const plushMat = new THREE.MeshStandardMaterial({ color: "#F4BFD2", bumpMap: fabricBump, bumpScale: 0.015, roughness: 0.82 });
    applyAssetOrFallback(plushMat, "assets/plush.png");
    const plushGroup = new THREE.Group();
    const plushBody = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), plushMat);
    plushBody.scale.set(1, 1.05, 0.9);
    plushBody.position.y = 0.16;
    plushBody.castShadow = true;
    const plushHead = new THREE.Mesh(new THREE.SphereGeometry(0.21, 16, 14), whiteFabric);
    plushHead.scale.set(1.18, 0.92, 0.95);
    plushHead.position.y = 0.42;
    plushHead.castShadow = true;
    const pEarL = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 10), whiteFabric);
    pEarL.position.set(-0.15, 0.61, 0); pEarL.rotation.z = 0.3;
    const pEarR = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.14, 10), whiteFabric);
    pEarR.position.set(0.15, 0.61, 0); pEarR.rotation.z = -0.3;
    const pBow = makeRoundedBox(0.13, 0.07, 0.06, 0.02, midPink);
    pBow.position.set(0.14, 0.56, 0.12); pBow.rotation.z = -0.3;
    plushGroup.add(plushBody, plushHead, pEarL, pEarR, pBow);
    plushGroup.position.set(0.36, 0.45, -1.58);
    plushGroup.rotation.y = -0.22;
    rScene.add(plushGroup);

    // ─── 5. LOW PINK CUBE SHELF (Beside bed near headboard) ───
    addContactAO(1.58, -0.1, 0.85, 0.5);
    const shelfGroup = new THREE.Group();
    const sTop = makeRoundedBox(0.8, 0.04, 0.42, 0.015, woodPink);
    sTop.position.y = 0.72;
    const sBot = makeRoundedBox(0.8, 0.04, 0.42, 0.015, woodPink);
    sBot.position.y = 0.02;
    const sMidH = makeRoundedBox(0.76, 0.03, 0.4, 0.01, woodPink);
    sMidH.position.y = 0.37;
    const sLeft = makeRoundedBox(0.04, 0.74, 0.42, 0.015, woodPink);
    sLeft.position.set(-0.38, 0.37, 0);
    const sRight = makeRoundedBox(0.04, 0.74, 0.42, 0.015, woodPink);
    sRight.position.set(0.38, 0.37, 0);
    const sMidV = makeRoundedBox(0.03, 0.7, 0.4, 0.01, woodPink);
    sMidV.position.set(0, 0.37, 0);
    shelfGroup.add(sTop, sBot, sMidH, sLeft, sRight, sMidV);

    // Rainbow books inside cubbies
    ["#FF6B9D", "#FFD166", "#7BDFF2", "#B892FF", "#80ED99"].forEach((col, i) => {
      const book = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, 0.24, 0.28),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.72 })
      );
      book.position.set(-0.28 + i * 0.05, 0.51, 0);
      book.castShadow = true;
      shelfGroup.add(book);
    });
    // Standing vanity mirror & small notebook on top of shelf
    const mirBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.02, 12), midPink);
    mirBase.position.set(0.18, 0.75, 0);
    const mirStem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8), midPink);
    mirStem.position.set(0.18, 0.82, 0);
    const mirFrame = makeRoundedBox(0.22, 0.28, 0.03, 0.012, midPink);
    mirFrame.position.set(0.18, 0.98, 0);
    mirFrame.rotation.y = -0.35;
    const notebook = makeRoundedBox(0.22, 0.03, 0.16, 0.01, whiteFabric);
    notebook.position.set(-0.18, 0.755, 0.02);
    shelfGroup.add(mirBase, mirStem, mirFrame, notebook);

    shelfGroup.position.set(1.58, 0, -0.1);
    shelfGroup.rotation.y = -Math.PI / 2;
    rScene.add(shelfGroup);

    // ─── 6. THREE GREY PET STAIRS WITH RUFFLED PINK PADS ───
    addContactAO(0.95, 0.05, 0.9, 0.55);
    for (let st = 0; st < 3; st++) {
      const h = 0.16 + st * 0.15;
      const sx = 0.65 + st * 0.26;
      const step = makeRoundedBox(0.26, h, 0.44, 0.02, greyFabric);
      step.position.set(sx, h / 2, 0.05);
      const pad = makeRoundedBox(0.22, 0.045, 0.38, 0.018, softPink);
      pad.position.set(sx, h + 0.02, 0.05);
      rScene.add(step, pad);
    }

    // ─── 7. LEFT PINK DESK & CAT-EAR GAMING CHAIR ───
    addContactAO(-1.62, -0.12, 0.78, 1.35);
    const deskTop = makeRoundedBox(0.68, 0.045, 1.32, 0.018, softPink);
    deskTop.position.set(-1.64, 0.74, -0.12);
    const dLeg1 = makeRoundedBox(0.6, 0.72, 0.05, 0.015, whiteWood);
    dLeg1.position.set(-1.64, 0.36, -0.72);
    const dLeg2 = makeRoundedBox(0.6, 0.72, 0.05, 0.015, whiteWood);
    dLeg2.position.set(-1.64, 0.36, 0.48);
    rScene.add(deskTop, dLeg1, dLeg2);

    // Monitor, keyboard & mug resting flush on desk surface (y = 0.76)
    const monStand = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.08, 0.12, 10), whiteWood);
    monStand.position.set(-1.82, 0.82, -0.15);
    const monBody = makeRoundedBox(0.04, 0.34, 0.56, 0.015, whiteWood);
    monBody.position.set(-1.84, 1.04, -0.15);
    const monScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.28), new THREE.MeshBasicMaterial({ color: "#9CE8FF" }));
    monScreen.rotation.y = Math.PI / 2;
    monScreen.position.set(-1.815, 1.04, -0.15);
    const kb = makeRoundedBox(0.16, 0.02, 0.38, 0.008, lavMat);
    kb.position.set(-1.55, 0.77, -0.15);
    const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.09, 12), butterMat);
    mug.position.set(-1.46, 0.805, 0.25);
    mug.castShadow = true;
    rScene.add(monStand, monBody, monScreen, kb, mug);

    // Pink & White Gaming Chair with Cat Ears
    addContactAO(-1.12, -0.15, 0.65, 0.65);
    const chair = new THREE.Group();
    const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.04, 5), whiteWood);
    cBase.position.y = 0.03;
    const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 8), whiteWood);
    cStem.position.y = 0.22;
    const cSeat = makeRoundedBox(0.46, 0.09, 0.46, 0.035, softPink);
    cSeat.position.y = 0.42;
    const cBack = makeRoundedBox(0.1, 0.72, 0.42, 0.04, whiteFabric);
    cBack.position.set(0.19, 0.8, 0);
    const cInlay = makeRoundedBox(0.11, 0.58, 0.28, 0.03, softPink);
    cInlay.position.set(0.18, 0.8, 0);
    const cLumbar = makeRoundedBox(0.08, 0.14, 0.24, 0.03, midPink);
    cLumbar.position.set(0.12, 0.58, 0);
    const cEarL = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.11, 8), softPink);
    cEarL.position.set(0.19, 1.2, -0.13);
    const cEarR = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.11, 8), softPink);
    cEarR.position.set(0.19, 1.2, 0.13);
    chair.add(cBase, cStem, cSeat, cBack, cInlay, cLumbar, cEarL, cEarR);
    chair.position.set(-1.12, 0, -0.15);
    chair.rotation.y = -0.55;
    rScene.add(chair);

    // ─── 8. FRONT LEFT: STANDING PINK FAN & ROUND WHITE PET BED ───
    addContactAO(-1.42, 1.15, 0.42, 0.42);
    const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.035, 16), softPink);
    fanBase.position.set(-1.42, 0.018, 1.15);
    fanBase.castShadow = true;
    const fanPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 0.82, 10), softPink);
    fanPole.position.set(-1.42, 0.43, 1.15);
    fanPole.castShadow = true;
    const fanHeadGroup = new THREE.Group();
    const fanCage = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.02, 8, 20), softPink);
    fanCage.rotation.y = Math.PI / 2;
    fanCage.castShadow = true;
    const fanBlades = new THREE.Group();
    const bladeMats = [midPink, skyMat, butterMat];
    for (let b = 0; b < 3; b++) {
      const blade = makeRoundedBox(0.015, 0.16, 0.06, 0.005, bladeMats[b]);
      blade.position.y = 0.08;
      const holder = new THREE.Group();
      holder.rotation.x = (b * Math.PI * 2) / 3;
      holder.add(blade);
      fanBlades.add(holder);
    }
    fanHeadGroup.add(fanCage, fanBlades);
    fanHeadGroup.position.set(-1.42, 0.92, 1.15);
    rScene.add(fanBase, fanPole, fanHeadGroup);

    // 5 Interactable Small Kittens around the room
    const makeTextSprite = (txt, color) => {
      const c = document.createElement("canvas");
      c.width = 64; c.height = 64;
      const ctx = c.getContext("2d");
      ctx.font = "bold 38px 'Quicksand', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = color;
      ctx.fillText(txt, 32, 32);
      const tex = new THREE.CanvasTexture(c);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      const sp = new THREE.Sprite(mat);
      sp.scale.set(0.22, 0.22, 1);
      sp.visible = false;
      return sp;
    };

    const makeKitten = (name, furHex, earHex, bowHex, x, y, z, rotY = 0, useBedTarget = false) => {
      const kg = new THREE.Group();
      const kMat = new THREE.MeshStandardMaterial({ color: furHex, roughness: 0.75 });
      const eMat = new THREE.MeshStandardMaterial({ color: earHex, roughness: 0.7 });
      const bMat = new THREE.MeshStandardMaterial({ color: bowHex, roughness: 0.5 });

      const kBody = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), kMat);
      kBody.scale.set(0.9, 0.85, 1.25);
      kBody.castShadow = true;
      const kHead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), kMat);
      kHead.position.set(0, 0.1, 0.1);
      kHead.castShadow = true;
      const kEar1 = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.065, 6), eMat);
      kEar1.position.set(-0.055, 0.18, 0.1);
      const kEar2 = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.065, 6), eMat);
      kEar2.position.set(0.055, 0.18, 0.1);
      const kBow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.03), bMat);
      kBow.position.set(0.045, 0.16, 0.14);
      const eyeMat = new THREE.MeshStandardMaterial({ color: "#231920", roughness: 0.35 });
      const kEye1 = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), eyeMat);
      kEye1.position.set(-0.035, 0.11, 0.185);
      const kEye2 = new THREE.Mesh(new THREE.SphereGeometry(0.013, 6, 6), eyeMat);
      kEye2.position.set(0.035, 0.11, 0.185);
      const kTail = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.15, 6), kMat);
      kTail.position.set(0, 0.06, -0.14);
      kTail.rotation.x = Math.PI / 3;

      const z1 = makeTextSprite("z", "#7C5CFF");
      const z2 = makeTextSprite("Z", "#FF5E96");
      const z3 = makeTextSprite("z", "#7C5CFF");
      const heartSp = makeTextSprite("♥", "#FF4D88");

      kg.add(kBody, kHead, kEar1, kEar2, kBow, kEye1, kEye2, kTail, z1, z2, z3, heartSp);
      kg.position.set(x, y, z);
      kg.rotation.y = rotY;
      rScene.add(kg);

      return {
        name,
        mesh: kg,
        head: kHead,
        tail: kTail,
        zzzSprites: [z1, z2, z3],
        heartSprite: heartSp,
        homeY: y,
        heldTime: 0,
        sleeping: false,
        petAnim: 0,
        useBedTarget,
      };
    };

    const kittens = [
      makeKitten("Mochi", "#FFF5EE", "#F48FB1", "#E6538C", 0.22, 0.1, 0.42, 0.4, false),
      makeKitten("Boba", "#F5D0A9", "#E89B72", "#FF6EA1", -1.62, 0.14, 0.72, 0.75, true),
      makeKitten("Peach", "#FFD8C4", "#F48FB1", "#FFFFFF", -0.05, 0.1, 1.32, -0.3, false),
      makeKitten("Luna", "#DCD4E0", "#B8A6C4", "#FF78A9", 0.85, 0.1, -0.45, -0.8, false),
      makeKitten("Milo", "#F7BE8E", "#E69560", "#89CFF0", -0.78, 0.1, -0.58, 0.6, false),
    ];

    addContactAO(-1.62, 0.72, 0.68, 0.68);
    const petBedRim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.075, 10, 22), whiteFabric);
    petBedRim.rotation.x = Math.PI / 2;
    petBedRim.position.set(-1.62, 0.075, 0.72);
    petBedRim.castShadow = true;
    const petBedPad = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.06, 18), softPink);
    petBedPad.position.set(-1.62, 0.035, 0.72);
    rScene.add(petBedRim, petBedPad);

    // ─── 9. THREE FLOOR RUGS (Main, Under-Chair, Foreground Irregular) ───
    const rugMainMat = new THREE.MeshStandardMaterial({ color: "#F7DCE6", roughness: 0.92 });
    applyAssetOrFallback(rugMainMat, "assets/rug_main.png");
    const rugMain = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.012, 1.65), rugMainMat);
    rugMain.position.set(0.32, 0.006, 0.45);
    rugMain.receiveShadow = true;

    const rugChairMat = new THREE.MeshStandardMaterial({ color: "#F2A8C2", roughness: 0.92 });
    applyAssetOrFallback(rugChairMat, "assets/rug_chair.png");
    const rugChair = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.012, 24), rugChairMat);
    rugChair.position.set(-1.35, 0.006, -0.05);
    rugChair.receiveShadow = true;

    const rugFrontMat = new THREE.MeshStandardMaterial({ color: "#EC89AD", roughness: 0.92 });
    applyAssetOrFallback(rugFrontMat, "assets/rug_front.png");
    const rugFront = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.012, 7), rugFrontMat);
    rugFront.scale.set(1.25, 1, 0.85);
    rugFront.position.set(0.05, 0.006, 1.48);
    rugFront.receiveShadow = true;
    rScene.add(rugMain, rugChair, rugFront);

    this.giftShopScene = rScene;
    this.roomState = {
      fanOn: true,
      blindsOpen: false,
      nightMode: false,
      computerOn: true,
      outfitIdx: 0,
      chairSpin: -0.55,
      plushBounce: 0,
      kittenOnBed: false,
      slats,
      curtains,
      sun,
      ambient,
      hemi,
      roomFill,
      nightLamp,
      skyOutside,
      fanHeadGroup,
      fanBlades,
      chairGroup: chair,
      plushGroup,
      kittens,
      heldKitten: null,
      monScreen,
    };

    const outfits = [
      { name: "Pastel Pink", torso: "#FFB5C5", skirt: "#FF8FAB" },
      { name: "Lavender Dream", torso: "#D8B5FF", skirt: "#B892FF" },
      { name: "Mint Berry", torso: "#B5EAD7", skirt: "#88D4AB" },
      { name: "Sky Cloud", torso: "#B5D8FF", skirt: "#82B8FF" },
      { name: "Strawberry Red", torso: "#FF758F", skirt: "#E0536B" },
    ];
    const books = [
      "\"20 Reasons You're Amazing\" — Every single laugh, hug, and late-night talk with you is my favorite chapter! 💕",
      "\"Adventures Together\" — From cozy walks to birthday cakes, here's to 100 more memories with you! ✨",
      "\"Happy 20th Niharika\" — You make every ordinary day feel like a warm pastel dream. Love, buggu 💖",
    ];
    let bookIdx = 0;

    // All Interactive Objects inside the 4x4m Bedroom
    this.giftShopItems = [
      {
        x: 0.45, z: -0.95, radius: 1.25,
        name: "Bed",
        tag: "SLEEP",
        prompt: "Sleep / Wake Up on Bed",
        onInteract: () => {
          Utils.sfx.pop();
          this.roomPlayerPose = this.roomPlayerPose === "sleeping" ? "free" : "sleeping";
          if (this.roomPlayerPose === "free") {
            this.player.worldX = 0.05;
            this.player.worldZ = -0.55;
          }
        },
      },
      {
        x: -1.12, z: -0.15, radius: 1.05,
        name: "Gaming Chair & Desk",
        tag: "SIT",
        prompt: "Sit & Toggle Computer",
        onInteract: () => {
          Utils.sfx.click();
          if (this.roomPlayerPose === "sitting") {
            this.roomPlayerPose = "free";
            this.player.worldX = -0.75;
            this.player.worldZ = -0.15;
          } else {
            this.roomPlayerPose = "sitting";
            this.roomState.computerOn = !this.roomState.computerOn;
            monScreen.material.color.set(this.roomState.computerOn ? "#F7DCE7" : "#2D232A");
          }
        },
      },
      {
        x: -0.4, z: -1.65, radius: 1.15,
        name: "Window Blinds",
        tag: "BLINDS",
        prompt: "Open / Close Pink Blinds",
        onInteract: () => {
          Utils.sfx.click();
          this.roomState.blindsOpen = !this.roomState.blindsOpen;
        },
      },
      {
        x: -1.42, z: 1.15, radius: 1.05,
        name: "Standing Pink Fan",
        tag: "FAN",
        prompt: "Turn Fan On / Off",
        onInteract: () => {
          Utils.sfx.click();
          this.roomState.fanOn = !this.roomState.fanOn;
        },
      },
      {
        x: 0.36, z: -1.45, radius: 1.25,
        name: "Sitting Plush",
        tag: "HUG",
        prompt: "Hug Plushie",
        onInteract: () => {
          Utils.sfx.heart();
          this.roomState.plushBounce = 1.0;
          this.openTypewriterDialogue("Plushie 🎀", "You give the giant plushie a big cozy hug! Happy 20th Birthday, Niharika! 💕");
        },
      },
      {
        x: 1.45, z: -0.1, radius: 1.1,
        name: "Vanity Mirror & Shelf",
        tag: "OUTFIT",
        prompt: "Mirror: Change Outfit / Read Book",
        onInteract: () => {
          Utils.sfx.pop();
          this.roomState.outfitIdx = (this.roomState.outfitIdx + 1) % outfits.length;
          const o = outfits[this.roomState.outfitIdx];
          if (this.player.parts.torso) this.player.parts.torso.material.color.set(o.torso);
          if (this.player.parts.skirt) this.player.parts.skirt.material.color.set(o.skirt);
          const msg = books[bookIdx % books.length];
          bookIdx++;
          this.openTypewriterDialogue(`Outfit: ${o.name} ✨`, `You twirl in front of the mirror and pick a book from the shelf:\n${msg}`);
        },
      },
      {
        x: 0.85, z: 0.05, radius: 1.05,
        name: "Pet Stairs",
        tag: "KITTEN",
        prompt: "Call Kitten to Stairs / Bed",
        onInteract: () => {
          Utils.sfx.heart();
          this.roomState.kittenOnBed = !this.roomState.kittenOnBed;
        },
      },
      {
        x: -1.62, z: 0.72, radius: 1.05,
        name: "Pet Bed",
        tag: "NAP",
        prompt: "Call Kitten to Pet Bed",
        onInteract: () => {
          Utils.sfx.heart();
          this.roomState.kittenOnBed = false;
        },
      },
      {
        x: 0.62, z: 1.7, radius: 1.05,
        name: "Wall Light Switch",
        tag: "LIGHT",
        prompt: "Switch Day / Night",
        onInteract: () => {
          Utils.sfx.click();
          this.roomState.nightMode = !this.roomState.nightMode;
        },
      },
      {
        x: 0, z: 1.7, radius: 0.95,
        name: "Exit Door",
        tag: "EXIT",
        prompt: "Exit to Cozy Town",
        onInteract: () => {
          this.exitGiftShopRoom();
        },
      },
    ];
  },

  petKitten(kitten) {
    if (!kitten) return;
    Utils.sfx.meow();
    setTimeout(() => Utils.sfx.purr(), 160);
    kitten.petAnim = 1.0;
    this.roomPetTimer = 0.7;
  },

  toggleHoldKitten() {
    const st = this.roomState;
    if (!st || !st.kittens) return;

    if (st.heldKitten) {
      // Put down currently held kitten in front of girl
      const k = st.heldKitten;
      const dir = this.player.dirAngle;
      k.mesh.position.set(
        Math.max(-1.7, Math.min(1.7, this.player.worldX + Math.sin(dir) * 0.45)),
        0.1,
        Math.max(-1.7, Math.min(1.7, this.player.worldZ + Math.cos(dir) * 0.45))
      );
      k.homeY = 0.1;
      k.heldTime = 0;
      k.sleeping = false;
      k.zzzSprites.forEach(sp => { sp.visible = false; });
      st.heldKitten = null;
      Utils.sfx.pop();
      this.updateProximity();
      return;
    }

    // Pick up nearest kitten within 1.15m
    const px = this.player.worldX;
    const pz = this.player.worldZ;
    let nearest = null;
    let best = 1.15;
    for (const k of st.kittens) {
      const d = Math.hypot(k.mesh.position.x - px, k.mesh.position.z - pz);
      if (d < best) {
        best = d;
        nearest = k;
      }
    }
    if (nearest) {
      st.heldKitten = nearest;
      nearest.heldTime = 0;
      nearest.sleeping = false;
      Utils.sfx.meow();
      this.updateProximity();
    }
  },

  updateKittenActionBtn(found) {
    const container = document.getElementById("game1-canvas-container");
    if (!container) return;
    let btn = document.getElementById("btn-hold-kitten");
    const st = this.roomState;
    const show = (st && st.heldKitten) || (found && found.type === "room_kitten");

    if (!show) {
      if (btn) btn.remove();
      return;
    }
    if (!btn) {
      btn = document.createElement("button");
      btn.id = "btn-hold-kitten";
      btn.className = "pixel-btn small giftshop-hold-btn";
      btn.onclick = () => this.toggleHoldKitten();
      container.appendChild(btn);
    }
    btn.textContent = st && st.heldKitten ? "🐾 Put Down Kitten [F]" : "🐱 Hold Kitten [F]";
  },

  openGiftShopVouchersModal() {
    this.unlockCursor();
    const wrapper = document.createElement("div");
    wrapper.className = "building-interior-wrapper";

    const desc = document.createElement("p");
    desc.textContent = "Custom Hello Kitty Gift Shop vouchers made just for you — redeemable anytime in real life!";
    wrapper.appendChild(desc);

    const grid = document.createElement("div");
    grid.className = "coupon-grid";

    CONFIG.cozyTown.giftShop.coupons.forEach(cp => {
      const card = document.createElement("div");
      card.className = "coupon-ticket";
      card.innerHTML = `
        <h4>${cp.title}</h4>
        <p>${cp.description}</p>
      `;
      grid.appendChild(card);
    });
    wrapper.appendChild(grid);

    if (!this.hearts.giftshop) {
      const btn = document.createElement("button");
      btn.className = "pixel-btn accent";
      btn.textContent = "Collect Gift Shop Heart ♥";
      btn.onclick = () => {
        this.collectHeart("giftshop");
        btn.disabled = true;
        btn.textContent = "Heart Collected!";
      };
      wrapper.appendChild(btn);
    }

    Utils.showModal("Hello Kitty Gift Vouchers 🎀", wrapper);
  },

  // ─── CLEANUP ──────────────────────────────────────────────
  cleanup() {
    this.running = false;
    this.unlockCursor();

    if (this.animFrame) cancelAnimationFrame(this.animFrame);
    if (this._onResize) window.removeEventListener("resize", this._onResize);
    if (this._onKeyDown) document.removeEventListener("keydown", this._onKeyDown);
    if (this._onKeyUp) document.removeEventListener("keyup", this._onKeyUp);
    if (this._onPointerDown && this.canvas) this.canvas.removeEventListener("pointerdown", this._onPointerDown);
    if (this._onMouseMove) window.removeEventListener("mousemove", this._onMouseMove);
    if (this._onWheel && this.canvas) this.canvas.removeEventListener("wheel", this._onWheel);
    if (this._onCanvasClick && this.canvas) this.canvas.removeEventListener("click", this._onCanvasClick);
    if (this._onPointerLockChange) {
      document.removeEventListener("pointerlockchange", this._onPointerLockChange);
      document.removeEventListener("mozpointerlockchange", this._onPointerLockChange);
      document.removeEventListener("webkitpointerlockchange", this._onPointerLockChange);
    }
    if (this._typeInterval) clearInterval(this._typeInterval);

    const box = document.getElementById("town-dialogue-box");
    if (box) box.remove();
    const exitBtn = document.getElementById("btn-exit-giftshop");
    if (exitBtn) exitBtn.remove();
    const holdBtn = document.getElementById("btn-hold-kitten");
    if (holdBtn) holdBtn.remove();
    if (this.roomState) this.roomState.heldKitten = null;
    this.inGiftShopRoom = false;
    this.giftShopScene = null;
    this.giftShopItems = [];

    const reticle = document.getElementById("roblox-shiftlock-reticle");
    if (reticle) reticle.classList.remove("active");
    const container = document.getElementById("game1-canvas-container");
    if (container) container.classList.remove("pointer-locked");

    this.keys = {};
    this.dpadDirs = { up: false, down: false, left: false, right: false };

    // Dispose Three.js objects & render targets
    if (this.reflectionRT) { this.reflectionRT.dispose(); this.reflectionRT = null; }
    if (this.sceneRT) { this.sceneRT.dispose(); this.sceneRT = null; }
    if (this.bloomRT1) { this.bloomRT1.dispose(); this.bloomRT1 = null; }
    if (this.bloomRT2) { this.bloomRT2.dispose(); this.bloomRT2 = null; }
    if (this.pbr) {
      Object.values(this.pbr).forEach(tex => tex && tex.dispose && tex.dispose());
      this.pbr = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
    this.scene = null;
    this.camera = null;
    this.renderer = null;

    Utils.stopBgMusic();
  },
};
