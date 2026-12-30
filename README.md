# 🎂 Niharika's 20th Birthday Gift Website

A personalized birthday gift website with three playable pixel-art games, built with love using plain HTML, CSS, and JavaScript.

## 🎮 What's Inside

| Game | Description |
|------|-------------|
| **Cozy Town** 🏘️ | A pixel RPG town to explore — talk to NPCs, visit buildings, collect hearts |
| **Cake Party** 🎂 | Build a dream birthday cake + play a rhythm game |
| **Level Up to 20** 🎮 | A bingo board with 20 mini-games, one for each year of her life |
| **A Card For You** 💌 | A handmade 3D flipping card with 11 pages, memories, interactive scratch-off coupon & romantic letter |

Plus: Easter egg, progress tracking, confetti finale, and a heartfelt birthday letter!

---

## ✏️ How to Personalize

All personal content lives in **one file**: `config.js`. Open it and replace the placeholder values:

### 1. Personal Info
```javascript
herName: "Niharika",       // ← Change her name
hisName: "Your Name",      // ← Change your name
```

### 2. Colors (her favorite palette)
```javascript
colors: {
  primary:   "#F2A7C3",    // ← Main color (pink)
  secondary: "#C5A3FF",    // ← Secondary (lavender)
  accent1:   "#A3D9FF",    // ← Accent (sky blue)
  // ... change any of these to her favorite colors!
}
```

### 3. Messages & Letters
- `welcomeMessage` — The greeting on the home screen
- `easterEggMessage` — Secret message (click the title 5 times!)
- `finaleLetter` — The big birthday letter at the end
- `cozyTown.postOffice.letter` — The love letter in the Post Office building
- `cakeParty.rewardLetter` — Letter shown after the rhythm game

### 4. NPC Dialogues
```javascript
cozyTown.npcs: [
  { id: "friend1", name: "Best Friend", dialogue: "Happy birthday! ..." },
  // ← Add real friend names and personalized messages
]
```

### 5. Memory Photos & Captions
```javascript
cozyTown.memoryHouse.photos: [
  { id: "memory1", caption: "Our first selfie..." },
  // ← Change captions to match your real photos
]
```

### 6. Quiz Questions
```javascript
cozyTown.cafe.questions: [
  { question: "Where did we have our first date?", options: [...], correct: 0 },
  // ← Replace with your actual relationship trivia
]
```

### 7. Gift Coupons
```javascript
cozyTown.giftShop.coupons: [
  { title: "🍽️ One Free Dinner Date", description: "Anywhere you want!" },
  // ← Add your own redeemable coupons
]
```

### 8. Year-by-Year Memories (Level Up to 20)
```javascript
levelUp.squares: [
  { year: 1, title: "Born! 👶", memory: "...", miniGame: "tap" },
  // ← Customize each year's title, memory text, and trivia
]
```

### 9. Digital Birthday Card ("A Card For You")
The 3D flipping card has 11 pages customizable under `CONFIG.birthdayCard`:
- `frontCover` — Front title, bunting, subtitle, and tap hint
- `page1Message` — Introduction message on inside left
- `page2Photo` — Caption and note for your first photo together
- `reasonsILoveYou` — The 20 reasons you love her (spread over 2 pages)
- `memoriesCollage` — 3 Polaroid photo captions
- `scratchSurprise` — Golden ticket title, text, and secret promo code
- `heartfeltLetter` — Romantic letter split across 2 pages (`part1` & `part2`)
- `unlockLetterAfterGames` — Set to `true` if you want the letter locked until she completes all 3 games!
- `multimediaMessage` — Song/voice memo caption and quote
- `backCover` — Sign-off and "Back to Front Cover" button

---

## 🖼️ Adding Real Images

All image placeholders are in `config.js` under `media.images`. To replace a placeholder with a real image:

1. Put your image file in the project folder (e.g., `images/our_selfie.jpg`)
2. Find the placeholder in `config.js` → `media.images`
3. Set the `src` property:

```javascript
media: {
  images: {
    memory1: { src: "images/our_selfie.jpg", color: "#FFB5C5", label: "..." },
    //         ↑ Add the file path here!
  }
}
```

### Image placeholders to replace:
- `herSprite` — Her character in Cozy Town
- `friend1Sprite` ... `pet2Sprite` — NPC characters
- `memory1` ... `memory6` — Memory House photos
- `year1` ... `year20` — Level Up to 20 memory photos
- `finalePhoto` — Final celebration photo/video
- `cardPhoto1` — Birthday Card first photo (Page 3)
- `cardMem1`, `cardMem2`, `cardMem3` — Birthday Card memory snapshots (Page 6)
- `cardMedia` — Birthday Card video/audio note (Page 10)

---

## 🎵 Adding Real Audio

Similarly, audio placeholders are in `config.js` → `media.audio`:

```javascript
media: {
  audio: {
    bgMusic:    { src: "audio/cozy_music.mp3",    label: "..." },
    rhythmSong: { src: "audio/birthday_song.mp3", label: "..." },
    //            ↑ Add file paths here!
  }
}
```

Until you add real files, the app uses procedurally generated chiptune sounds via the Web Audio API — it works perfectly without any files!

---

## 🚀 How to Host (Free!)

### Option 1: GitHub Pages (Recommended)

1. Create a GitHub account at [github.com](https://github.com)
2. Create a new repository (e.g., `birthday-gift`)
3. Upload all files from this folder to the repository
4. Go to **Settings** → **Pages** → set source to `main` branch
5. Your site will be live at `https://yourusername.github.io/birthday-gift/`

### Option 2: Netlify

1. Go to [netlify.com](https://netlify.com) and sign up
2. Drag and drop this entire folder onto the Netlify dashboard
3. Done! You'll get a unique URL to share

### Option 3: Vercel

1. Go to [vercel.com](https://vercel.com) and sign up
2. Import your GitHub repo or drag-and-drop the folder
3. Deploy and share the link!

---

## 📁 File Structure

```
├── index.html          # Main HTML hub (all screens + game cartridges)
├── card.html           # Standalone page for the 3D Birthday Card
├── config.js           # ⭐ ALL personalizable content lives here
├── README.md           # This file
├── css/
│   ├── main.css        # Global styles, design tokens, top bar
│   ├── home.css        # Home screen styles, cartridge cards
│   ├── card.css        # 3D Flipping Card, envelope, scratch card styles
│   ├── game1.css       # Cozy Town RPG styles
│   ├── game2.css       # Cake Party & Rhythm game styles
│   └── game3.css       # Level Up to 20 bingo & mini-game styles
└── js/
    ├── utils.js        # Shared utilities (pixel icons, audio, modal, storage)
    ├── app.js          # Central application controller & persistent top bar
    ├── home.js         # Home screen logic & cartridge interactions
    ├── card.js         # 3D Flipping Card engine & scratch card logic
    ├── game1.js        # Cozy Town RPG engine & camera
    ├── game2.js        # Cake Party live canvas builder + rhythm game
    └── game3.js        # Level Up to 20 bingo board & mini-games
```

---

## 🎯 Features

- ✅ **No backend required** — pure HTML/CSS/JS
- ✅ **Mobile-friendly** — touch controls, joystick, responsive design
- ✅ **Progress saves automatically** — uses localStorage
- ✅ **Mute button** — toggle all sounds
- ✅ **Pixel-art aesthetic** — Press Start 2P font, pastel colors
- ✅ **Easter egg** — click the title 5 times!
- ✅ **Procedural audio** — works without any audio files
- ✅ **Confetti celebration** — when all games are complete

---

## 🔧 Troubleshooting

**Q: The site looks broken on my phone**
- Make sure you're viewing it in a modern browser (Chrome, Safari, Firefox)
- Check that all files are uploaded correctly

**Q: Progress isn't saving**
- The site uses localStorage, which can be cleared if you clear browser data
- Private/incognito mode may not persist localStorage

**Q: I want to reset all progress**
- Open the browser console (F12) and type: `Utils.clearAll()`
- Or clear localStorage for the site

**Q: The audio isn't playing**
- Browsers require a user interaction (click/tap) before playing audio
- Make sure the mute button (🔊) is not set to muted (🔇)

---

Made with 💕 as a birthday gift.
