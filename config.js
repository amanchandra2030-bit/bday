// ============================================================
// 🎂 BIRTHDAY GIFT CONFIG — EDIT THIS FILE TO PERSONALIZE!
// ============================================================
// Replace all placeholder values with real names, messages,
// photos, and audio files. See README.md for full instructions.
// ============================================================

const CONFIG = {

  // ─── PERSONAL INFO ───────────────────────────────────────
  herName: "Niharika",
  hisName: "buggu",
  petNames: ["baby", "love"],        // pet names used in letters

  // ─── COLORS (warm, cozy limited pixel palette) ───────────
  colors: {
    cream: "#FFF8F0",   // warm cream / ivory
    softPink: "#F7CAD0",   // soft strawberry blush
    dustyRose: "#DE899B",   // warm dusty rose
    sage: "#99B898",   // soothing sage green
    butterYellow: "#FCE38A",   // butter yellow
    deepPlum: "#3B2A38",   // deep cozy plum (borders, text, shadows)
    accent: "#E07A5F",   // warm terracotta coral accent
    bg: "#FBF4EC",   // warm cozy background
    cardBg: "#FFFBF5",   // crisp cream card surface
    text: "#3B2A38",   // primary plum text
    textLight: "#FFF8F0",   // cream text on dark chips

    // Backwards compatibility aliases
    primary: "#F7CAD0",
    secondary: "#DE899B",
    accent1: "#99B898",
    accent2: "#FCE38A",
    accent3: "#99B898",
    accent4: "#FCE38A",
    bgLight: "#FFFBF5",
    textDark: "#3B2A38",
  },

  // ─── HOME SCREEN ─────────────────────────────────────────
  welcomeTitle: "Niharika's 20th Birthday",
  welcomeMessage: "Happy Birthday, my love! 🎂\nI made this little world just for you.\nExplore, play, and find all the surprises I've hidden inside. 💕",
  startButtonText: "✨ Start Adventure ✨",
  easterEggMessage: "You found the secret! 🥺\nI've loved you since the moment I met you,\nand I'll love you for a million more moments.\nYou are my entire universe. 💗",
  easterEggClicks: 5,

  // ─── GAME CARDS ──────────────────────────────────────────
  game1: {
    title: "Cozy Town",
    icon: "house",
    tagline: "Explore, visit friends & collect hearts",
    description: "Explore our cozy little town, talk to friends, make a wish, and discover hidden surprises!",
  },
  game2: {
    title: "Cake Party",
    icon: "cake",
    tagline: "Bake a cake & play the rhythm track",
    description: "Design your custom birthday cake, light the 20 candles, and jam in the rhythm challenge!",
  },

  // ─── GAME 1: COZY TOWN ──────────────────────────────────
  cozyTown: {
    // NPCs in the overworld
    npcs: [
      { id: "buggu", name: "buggu", dialogue: "Happy birthday Niharika!! 🎉 You deserve the world!" },
      { id: "pet1", name: "Fluffy 🐱", dialogue: "*purrs loudly* Meow! (Translation: Happy birthday, human. Now give me treats.)" },
      { id: "pet2", name: "Bella 🐕", dialogue: "*tail wagging intensely* WOOF WOOF! (Translation: YOU'RE THE BEST HUMAN EVER!)" },
    ],

    // Building 1: Memory House — childhood photo gallery
    memoryHouse: {
      title: "Memory House 📸",
      photos: [
        { id: "memory1", caption: "chotu sa laddu" },
        { id: "memory2", caption: "nepali babu" },
        { id: "memory3", caption: "chor daku" },
        { id: "memory4", caption: "awle babu" },
        { id: "memory5", caption: "rockstar niggi" },
        { id: "memory6", caption: "chotu sa piggy" },
        { id: "memory7", caption: "aww phool mela" },
      ],
    },

    // Building 2: Love Statue
    postOffice: {
      title: "Love Statue 💕",
    },

    // Building 3: Arcade — catch falling hearts mini-game
    arcade: {
      title: "Arcade 🕹️",
      instruction: "Catch the falling hearts! Use arrow keys or tilt your phone!",
      targetScore: 10,
      gameDuration: 15, // seconds
    },

    // Building 4: Picture Gallery
    cafe: {
      title: "Picture Gallery 📸",
      instruction: "How well does she know us? Let's find out!",
      questions: [
        {
          question: "Where did we have our first date?",
          options: ["A coffee shop", "The park", "A movie theater", "Online"],
          correct: 0, // index of correct answer
        },
        {
          question: "What's my favorite thing about you?",
          options: ["Your smile", "Your laugh", "Your eyes", "Everything!"],
          correct: 3,
        },
        {
          question: "What was the first movie we watched together?",
          options: ["A rom-com", "An action movie", "A horror film", "An animated film"],
          correct: 0,
        },
        {
          question: "What do I always order for you?",
          options: ["Hot chocolate", "Iced latte", "Chai tea", "Bubble tea"],
          correct: 0,
        },
        {
          question: "What's our song?",
          options: ["Perfect by Ed Sheeran", "Love Story by Taylor Swift", "Tum Hi Ho", "All of the Above"],
          correct: 3,
        },
      ],
    },

    // Building 5: Gift Shop — coupons
    giftShop: {
      title: "Gift Shop 🎁",
      instruction: "Birthday coupons — redeem anytime! 💝",
      coupons: [
        { title: "🍽️ One Free Dinner Date", description: "Anywhere you want, my treat!" },
        { title: "🎬 Movie Night of Your Choice", description: "You pick the movie AND the snacks" },
        { title: "🛋️ Lazy Day Together", description: "Pajamas all day, no responsibilities" },
        { title: "💆 Spa Day", description: "Full pampering session, at home or out" },
        { title: "🌅 Sunrise/Sunset Adventure", description: "We'll chase the sky together" },
        { title: "📱 No Phone Evening", description: "Just us, no screens, all connection" },
        { title: "🍰 Homemade Cake", description: "I'll bake you whatever you want (results may vary 😂)" },
        { title: "🎵 Playlist of Love", description: "A custom playlist of songs that remind me of you" },
      ],
    },
  },

  // ─── GAME 2: CAKE PARTY ──────────────────────────────────
  cakeParty: {
    // Cake builder options (colors used for simple shapes)
    bases: [
      { name: "Vanilla", color: "#FFF5E1" },
      { name: "Chocolate", color: "#8B5E3C" },
      { name: "Strawberry", color: "#FFB5C5" },
      { name: "Red Velvet", color: "#C41E3A" },
    ],
    frostings: [
      { name: "Cream", color: "#FFFDD0" },
      { name: "Pink", color: "#FFB6C1" },
      { name: "Lavender", color: "#C5A3FF" },
      { name: "Mint", color: "#A3FFD1" },
    ],
    toppings: [
      { id: "strawberry", name: "Strawberries", color: "#E05353" },
      { id: "cherry", name: "Cherries", color: "#C02E4C" },
      { id: "blueberry", name: "Blueberries", color: "#5465FF" },
      { id: "choco", name: "Choco Chips", color: "#5C3D28" },
      { id: "sprinkles", name: "Rainbow Sprinkles", color: "#FCE38A" },
      { id: "stars", name: "Sugar Stars", color: "#FFD166" },
      { id: "flowers", name: "Sugar Flowers", color: "#F7CAD0" },
      { id: "hearts", name: "Fondant Hearts", color: "#FF758F" },
    ],

    // Rhythm game
    rhythmGame: {
      bpm: 120,
      duration: 30,  // seconds
      laneKeys: ["D", "F", "J", "K"],
      // Note: these get generated procedurally. Add a real song file below.
    },

    // Reward after rhythm game
    rewardLetter: `You did it! 🎉

That was beautiful! Just like everything you do.
Here's a secret: I actually tried to learn your favorite song just for this game.
(I probably failed, but it's the thought that counts, right? 😅)

I hope this cake is as sweet as you are.
Happy birthday, birthday girl! 🎂💕`,
  },

  // ─── MEDIA PLACEHOLDERS ──────────────────────────────────
  // Replace these with real file paths when you have them.
  // Images: set `src` to a real image URL/path
  // Audio: set `src` to a real audio file URL/path
  // Until then, colored rectangles and silent audio are used.
  media: {
    images: {
      // Sprites
      herSprite: { src: null, color: "#FFB5C5", label: "HER" },
      friend1Sprite: { src: null, color: "#A3D9FF", label: "FRIEND 1" },
      friend2Sprite: { src: null, color: "#C5A3FF", label: "FRIEND 2" },
      friend3Sprite: { src: null, color: "#A3FFD1", label: "FRIEND 3" },
      pet1Sprite: { src: null, color: "#FFD1A3", label: "PET 1 🐱" },
      pet2Sprite: { src: null, color: "#FFF1A3", label: "PET 2 🐕" },

      // Memory House childhood photos
      memory1: { src: "pics/8.JPG", color: "#FFB5C5", label: "Childhood: Baby Niharika" },
      memory2: { src: "pics/014.JPG", color: "#FFD1A3", label: "Childhood: Baby Portrait" },
      memory3: { src: "pics/5.JPG", color: "#C5A3FF", label: "Childhood: School ID" },
      memory4: { src: "pics/9.JPG", color: "#A3D9FF", label: "Childhood: Winter Coat" },
      memory5: { src: "pics/012.JPG", color: "#A3FFD1", label: "Childhood: Silly Giggles" },
      memory6: { src: "pics/017.JPG", color: "#FFF1A3", label: "Childhood: Birthday Party" },
      memory7: { src: "pics/031.JPG", color: "#F7CAD0", label: "Childhood: Flower Princess" },

      // Pets
      dogBella: { src: "pics/032.JPG", color: "#FFD1A3", label: "Bella 🐕" },
      catFluffy: { src: "pics/015.JPG", color: "#FFF1A3", label: "Fluffy 🐱" },

      // Finale
      finalePhoto: { src: "pics/2.JPG", color: "#FFB5C5", label: "Us Together 💕" },

      // Birthday Card placeholders
      cardPhoto1: { src: null, color: "#F7CAD0", label: "PHOTO: our first picture together" },
      cardMem1: { src: null, color: "#FFF8F0", label: "PHOTO: our favorite cafe date" },
      cardMem2: { src: null, color: "#FCE38A", label: "PHOTO: road trip sunset adventure" },
      cardMem3: { src: null, color: "#99B898", label: "PHOTO: goofy selfie in funny hats" },
      cardMedia: { src: null, color: "#DE899B", label: "VIDEO / AUDIO: birthday voice memo" },
    },

    audio: {
      // Background music for Cozy Town
      bgMusic: { src: null, label: "BG MUSIC: cozy_town_theme.mp3" },
      // Song for rhythm game
      rhythmSong: { src: null, label: "SONG: rhythm_game_song.mp3" },
      // Sound effects
      sfxClick: { src: null, label: "SFX: click.mp3" },
      sfxHeart: { src: null, label: "SFX: heart_collect.mp3" },
      sfxCorrect: { src: null, label: "SFX: correct.mp3" },
      sfxWrong: { src: null, label: "SFX: wrong.mp3" },
      sfxWin: { src: null, label: "SFX: win.mp3" },
      sfxConfetti: { src: null, label: "SFX: confetti.mp3" },
      sfxPageFlip: { src: null, label: "SFX: page_flip.mp3" },
    },
  },

  // ─── BIRTHDAY CARD (Interactive 3D Flipping Book) ────────
  birthdayCard: {
    // If true, letter pages (Pages 8-9) stay locked until both games are finished!
    unlockLetterAfterGames: false,

    frontCover: {
      tagline: "✦ A VERY SPECIAL CARD ✦",
      title: "Happy 20th Birthday, Niharika!",
      subtitle: "Handmade with all my love for 20 years of you",
      hintText: "Tap or swipe to open →",
    },

    page1Message: {
      title: "To My Favorite Person",
      text: "Today is all about celebrating you! 20 years ago, the universe got so much brighter, and every day since you walked into my life has felt like a warm, cozy dream.\n\nFlip through this little handmade book to find reasons I adore you, memories we've made together, and a few sweet surprises along the way.",
      signoff: "Turn the page to continue →",
    },

    page2Photo: {
      title: "Where It All Began",
      caption: "Our first picture together — you were smiling so shyly, and my heart was beating so fast!",
      note: "Every picture with you is my new favorite memory.",
    },

    // 20 reasons spread across 2 pages (10 per page)
    reasonsILoveYou: [
      "1. The way your eyes light up when you laugh so hard you can't breathe.",
      "2. How you always remember the tiniest details I mention in passing.",
      "3. Your sleepy morning voice and messy hair that looks effortlessly cute.",
      "4. The warmth of your hand fitting perfectly into mine whenever we walk.",
      "5. How passionately you talk about the stories and things you love.",
      "6. Your unmatched kindness toward animals and everyone around you.",
      "7. The funny little happy dances you do whenever good food arrives.",
      "8. How safe and completely at peace I feel just sitting beside you.",
      "9. Your infectious giggle that instantly cures my worst, gloomiest days.",
      "10. The silly nicknames and inside jokes that only you and I understand.",
      "11. How brave and hardworking you are, even when things get tough.",
      "12. The soft way you look at me when you think I'm not looking.",
      "13. Your warm hugs that feel like coming home after a long journey.",
      "14. How you turn even a quick grocery run into an adorable mini-date.",
      "15. Your gentle and caring heart that always seeks to comfort others.",
      "16. The cute little way you scrunch your nose when you're concentrating.",
      "17. How you always believe in me, especially when I doubt myself.",
      "18. Every single late-night talk where we lose all track of time.",
      "19. That you are unapologetically, beautifully, wonderfully yourself.",
      "20. Simply because you exist, and loving you is the easiest thing I will ever do.",
    ],

    memoriesCollage: {
      title: "Snapshots of Us",
      subtitle: "A few moments frozen in time...",
      photos: [
        { labelKey: "cardMem1", caption: "Sweet coffee & sweeter company ☕" },
        { labelKey: "cardMem2", caption: "Chasing sunsets with you 🌅" },
        { labelKey: "cardMem3", caption: "Partners in crime forever 🐱" },
      ],
    },

    scratchSurprise: {
      title: "A Secret Birthday Wish",
      subtitle: "Rub or scratch the golden foil with your finger/mouse to reveal!",
      couponBadge: "★ BIRTHDAY GOLDEN PASS ★",
      couponTitle: "ONE UNLIMITED WISH DAY",
      couponText: "Valid for: Breakfast in bed, any adventure or date you pick, zero chores, and infinite warm cuddles!",
      couponCode: "COUPON: NIHU-20-FOREVER-VIP",
      disclaimer: "No expiration date. Redeemable at any time forever. Non-refundable because you're stuck with me!",
    },

    multimediaMessage: {
      title: "A Voice from the Heart",
      subtitle: "A special melody recorded just for you",
      label: "VIDEO / AUDIO: her favorite song or birthday voice note",
      quote: "“You are my today and all of my tomorrows.”",
      note: "Press play to listen to your birthday audio message 🎵",
    },

    backCover: {
      title: "The End of the Card,\nBeginning of Forever",
      authorNote: "Handcrafted with infinite love by your boyfriend",
      dateStamp: "October 2026 • Niharika's 20th Birthday",
      backButtonText: "↺ Back to Front Cover",
    },
  },
};
