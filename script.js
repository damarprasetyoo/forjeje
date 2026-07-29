/* ============================================
   PREMIUM BIRTHDAY WEBSITE — SCRIPT
   Semua konfigurasi ada di bagian CONFIG di bawah.
   ============================================ */

// ══════════════════════════════════════════════
// CONFIG — Edit semua teks & data di sini
// ══════════════════════════════════════════════
const CONFIG = {
  name: "Jeje",
  birthDate: "2014-07-29",       // Tanggal lahir: 29 Juli 2014
  birthday: "2026-07-29",        // Ultah tahun ini (2026): 29 Juli
  pin: "29072014",               // PIN = DDMMYYYY tanggal lahir

  // Musik latar
  music: "assets/music/music.mp3",
  musicVolume: 0.4,

  // Halaman PIN
  pinTitle: "For You,",

  // Halaman Countdown
  countdownTitle: "Her Special Day Is Coming",
  countdownDoneMessage: "Happy Birthday ❤️",
  countdownButton: "Open My Gift",

  // Halaman Photo Wall (29 foto)
  photoWallTitle: "12 Things I Love About You",
  photoCount: 12,
  photoPath: "assets/photos/foto", // + nomor + .jpeg
  photoExt: ".jpeg",

  // Halaman Letter — isi surat (array = satu paragraf per baris)
  letterContent: [
    "Untuk Jeje.",
    "Selamat ulang tahun ya.",
    "Semoga sehat terus, segala urusannya lancar, dan semoga tahun ini jadi tahun yang lebih baik buat kamu.",
    "Semoga apa yang lagi kamu usahain bisa berjalan sesuai harapan.",
    "Semoga di umur yang sekarang makin banyak pengalaman baru dan makin banyak hal baik yang datang.",
    "Ini hadiah kecil, semoga kamu suka.",
    "With all my love, always.",
  ],

  // Halaman Cake (tap saja — tanpa mikrofon)
  cakeWishText: "Make a wish...",
  cakeBlowText: "Klik tombolnya buat tiup lilinnya 🕯️",
  cakeDoneMessage: "Happy Birthday ❤️",
  cakeContinueButton: "Continue",
  tapToBlowButton: "Tap to Blow 🌬️",

  // Halaman Photo Wall — kecepatan animasi
  photoDriftDuration: 22,   // detik (semakin kecil = semakin cepat)
  photoDriftX: -14,         // % pergerakan horizontal
  photoDriftY: -18,         // % pergerakan vertikal

  // Halaman Ending
  finalPhoto: "assets//photos/foto19.jpeg",
  endingMessages: [
    "Happy Birthday My Love ❤️",
    "Semoga tahun ini jadi tahun yang lebih baik buat kamu.",
    "Semoga semua yang lagi kamu usahain berjalan lancar.",
    "Semoga sehat terus dan jangan lupa nikmatin hari ulang tahun kamu.",
    "Semoga kamu suka sama hadiah kecil ini.",
    "Udah, itu aja😄",
    "See you, and have a great birthday!",
    "I Love You Forever.",
  ],
  endingCredit: "Made with ❤️ just for you.",

  // Opening
  openingText1: "Loading your surprise...",
  openingText2: "This gift was made with love.",
  loadingDuration: 4000, // ms (3–5 detik)
};

// ══════════════════════════════════════════════
// STATE
// ══════════════════════════════════════════════
const state = {
  currentPage: "opening",
  musicOverlayDismissed: false,
  musicPlaying: false,
  pinInput: "",
  letterOpened: false,
  candleBlown: false,
  countdownInterval: null,
};

// ══════════════════════════════════════════════
// DOM REFS
// ══════════════════════════════════════════════
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const pages = {
  opening: $("#page-opening"),
  pin: $("#page-pin"),
  countdown: $("#page-countdown"),
  photos: $("#page-photos"),
  letter: $("#page-letter"),
  cake: $("#page-cake"),
  ending: $("#page-ending"),
};

const bgMusic = $("#bgMusic");
const musicOverlay = $("#musicOverlay");
const btnMusicStart = $("#btnMusicStart");
const particleCanvas = $("#particleCanvas");
const confettiCanvas = $("#confettiCanvas");
const fallingCanvas = $("#fallingCanvas");
const cursorGlow = $("#cursorGlow");

// ══════════════════════════════════════════════
// INIT
// ══════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", init);

function init() {
  applyConfig();
  initCursorGlow();
  initParticles();
  initOpeningBokeh();
  initOpeningSparkles();
  initKeypad();
  initMusic();
  initPhotoWall();
  applyPhotoWallSpeed();
  initLetterDecorations();
  initStars();
  initRippleButtons();
  bindEvents();
  runOpeningSequence();
}

function applyConfig() {
  $("#pinName").textContent = CONFIG.name;
  $("#countdownTitle").textContent = CONFIG.countdownTitle;
  $("#photoWallTitle").textContent = CONFIG.photoWallTitle;
  $("#openingText1").textContent = CONFIG.openingText1;
  $("#openingText2").textContent = CONFIG.openingText2;

  const pinDots = $("#pinDots");
  pinDots.innerHTML = "";
  for (let i = 0; i < CONFIG.pin.length; i++) {
    const dot = document.createElement("span");
    dot.className = "pin-dot";
    pinDots.appendChild(dot);
  }

  bgMusic.src = CONFIG.music;
  bgMusic.volume = CONFIG.musicVolume;

  $("#cakeInstruction").textContent = CONFIG.cakeWishText;
  $(".cake-instruction-sub").textContent = CONFIG.cakeBlowText;
  $("#btnTapBlow").textContent = CONFIG.tapToBlowButton;
  $("#btnOpenGift").textContent = CONFIG.countdownButton;
  $("#btnCakeContinue").textContent = CONFIG.cakeContinueButton;

  loadEndingPhoto();
}

// ══════════════════════════════════════════════
// PAGE NAVIGATION
// ══════════════════════════════════════════════
function navigateTo(pageName) {
  if (pageName === state.currentPage) return;

  const current = pages[state.currentPage];
  const next = pages[pageName];
  if (!current || !next) return;

  current.classList.remove("page-active");
  current.classList.add("page-exiting");

  next.classList.remove("page-exiting");
  next.classList.add("page-entering");
  next.style.visibility = "visible";

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      next.classList.remove("page-entering");
      next.classList.add("page-active");
    });
  });

  setTimeout(() => {
    current.classList.remove("page-exiting");
    if (state.currentPage !== pageName) {
      current.style.visibility = "hidden";
    }
  }, 1200);

  state.currentPage = pageName;
  onPageEnter(pageName);
}

function onPageEnter(page) {
  switch (page) {
    case "countdown":
      startCountdown();
      break;
    case "photos":
      revealPhotoTitle();
      break;
    case "letter":
      resetLetter();
      break;
    case "cake":
      resetCake();
      break;
    case "ending":
      runEndingSequence();
      break;
  }
}

// ══════════════════════════════════════════════
// MUSIC
// ══════════════════════════════════════════════
function initMusic() {
  if (!btnMusicStart || !musicOverlay || !bgMusic) return;

  btnMusicStart.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    startMusic();
  });

  // File mp3 belum ada? Tidak apa-apa — website tetap jalan tanpa error
  bgMusic.addEventListener("error", () => {}, { passive: true });

  bgMusic.addEventListener("canplaythrough", () => {
    tryAutoplay();
  });

  setTimeout(tryAutoplay, 800);
}

function showMusicOverlay() {
  if (state.musicOverlayDismissed || !musicOverlay) return;
  musicOverlay.classList.remove("dismissed");
}

async function tryAutoplay() {
  if (state.musicOverlayDismissed || state.musicPlaying) return;
  if (!CONFIG.music) {
    dismissMusicOverlay();
    return;
  }
  try {
    await bgMusic.play();
    state.musicPlaying = true;
    dismissMusicOverlay();
  } catch {
    showMusicOverlay();
  }
}

async function startMusic() {
  // Overlay SELALU hilang saat diklik — meski musik gagal / file belum ada
  dismissMusicOverlay();
  state.musicOverlayDismissed = true;

  if (!CONFIG.music) return;

  try {
    if (!bgMusic.getAttribute("src")) {
      bgMusic.src = CONFIG.music;
    }
    bgMusic.load();
    await bgMusic.play();
    state.musicPlaying = true;
  } catch {
    // Musik opsional — pengalaman website tidak terganggu
  }
}

function dismissMusicOverlay() {
  if (!musicOverlay) return;
  musicOverlay.classList.add("dismissed");
  state.musicOverlayDismissed = true;
}

// ══════════════════════════════════════════════
// OPENING SEQUENCE
// ══════════════════════════════════════════════
function runOpeningSequence() {
  const text1 = $("#openingText1");
  const text2 = $("#openingText2");
  const barWrap = $(".loading-bar-wrap");
  const barFill = $("#loadingBarFill");
  const percent = $("#loadingPercent");

  setTimeout(() => text1.classList.add("visible"), 400);
  setTimeout(() => text2.classList.add("visible"), 1200);
  setTimeout(() => barWrap.classList.add("visible"), 1800);

  const duration = CONFIG.loadingDuration;
  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = easeOutCubic(progress);
    const pct = Math.floor(eased * 100);

    barFill.style.width = pct + "%";
    percent.textContent = pct + "%";

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      setTimeout(() => navigateTo("pin"), 600);
    }
  }

  requestAnimationFrame(tick);
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function initOpeningBokeh() {
  const container = $("#openingBokeh");
  for (let i = 0; i < 12; i++) {
    const b = document.createElement("div");
    b.className = "bokeh";
    const size = 40 + Math.random() * 120;
    b.style.cssText = `
      width:${size}px;height:${size}px;
      left:${Math.random() * 100}%;top:${Math.random() * 100}%;
      --dur:${6 + Math.random() * 8}s;
      --delay:${Math.random() * 4}s;
      --tx:${(Math.random() - 0.5) * 60}px;
      --ty:${(Math.random() - 0.5) * 60}px;
    `;
    container.appendChild(b);
  }
}

function initOpeningSparkles() {
  const container = $("#openingSparkles");
  for (let i = 0; i < 30; i++) {
    const s = document.createElement("div");
    s.className = "sparkle";
    s.style.cssText = `
      left:${Math.random() * 100}%;top:${Math.random() * 100}%;
      --dur:${2 + Math.random() * 4}s;
      --delay:${Math.random() * 3}s;
    `;
    container.appendChild(s);
  }
}

// ══════════════════════════════════════════════
// PIN
// ══════════════════════════════════════════════
function initKeypad() {
  const keypad = $("#keypad");
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"];

  keys.forEach((key) => {
    const btn = document.createElement("button");
    btn.className = "keypad-btn" + (key === "⌫" ? " action" : key === "" ? " action hidden-key" : "");
    btn.type = "button";
    btn.textContent = key;

    if (key === "") {
      btn.style.visibility = "hidden";
      btn.disabled = true;
    } else {
      btn.addEventListener("click", () => handleKeyPress(key, btn));
    }
    keypad.appendChild(btn);
  });
}

function handleKeyPress(key, btn) {
  btn.classList.add("pressed");
  setTimeout(() => btn.classList.remove("pressed"), 150);

  if (key === "⌫") {
    state.pinInput = state.pinInput.slice(0, -1);
    updatePinDots();
    return;
  }

  if (state.pinInput.length >= CONFIG.pin.length) return;

  state.pinInput += key;
  updatePinDots();

  if (state.pinInput.length === CONFIG.pin.length) {
    setTimeout(validatePin, 300);
  }
}

function updatePinDots() {
  const dots = $$(".pin-dot");
  dots.forEach((dot, i) => {
    dot.classList.toggle("filled", i < state.pinInput.length);
  });
}

function validatePin() {
  const container = $(".pin-container");
  const error = $("#pinError");

  if (state.pinInput === CONFIG.pin) {
    error.classList.remove("show");
    $$(".pin-dot").forEach((dot) => dot.classList.add("glow"));
    setTimeout(() => navigateTo("countdown"), 1200);
  } else {
    error.textContent = "Wrong code, try again 🤍";
    error.classList.add("show");
    container.classList.add("shake");
    setTimeout(() => {
      container.classList.remove("shake");
      state.pinInput = "";
      updatePinDots();
    }, 600);
  }
}

// ══════════════════════════════════════════════
// COUNTDOWN
// ══════════════════════════════════════════════
function startCountdown() {
  if (state.countdownInterval) clearInterval(state.countdownInterval);

  const target = new Date(CONFIG.birthday + "T00:00:00");
  if (isNaN(target.getTime())) return;
  const timer = $("#countdownTimer");
  const done = $("#countdownDone");

  function update() {
    const now = new Date();
    const diff = target - now;

    if (diff <= 0) {
      clearInterval(state.countdownInterval);
      timer.classList.add("hidden");
      done.classList.remove("hidden");
      done.querySelector(".birthday-msg").textContent = CONFIG.countdownDoneMessage;
      launchConfetti();
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    $("#cdDays").textContent = String(days).padStart(2, "0");
    $("#cdHours").textContent = String(hours).padStart(2, "0");
    $("#cdMinutes").textContent = String(minutes).padStart(2, "0");
    $("#cdSeconds").textContent = String(seconds).padStart(2, "0");
  }

  update();
  state.countdownInterval = setInterval(update, 1000);
}

// ══════════════════════════════════════════════
// PHOTO WALL
// ══════════════════════════════════════════════
const PHOTO_GRADIENTS = [
  "linear-gradient(135deg, #f5e6e0, #e8cfc4, #d4a59a)",
  "linear-gradient(135deg, #fff5f0, #f5c6d0, #e8a0b0)",
  "linear-gradient(135deg, #e8ddd0, #d4a59a, #c9787a)",
  "linear-gradient(135deg, #fce4ec, #f8bbd9, #f48fb1)",
  "linear-gradient(135deg, #fff8e1, #ffe0b2, #ffcc80)",
  "linear-gradient(135deg, #efebe9, #d7ccc8, #bcaaa4)",
  "linear-gradient(135deg, #f3e5f5, #e1bee7, #ce93d8)",
  "linear-gradient(135deg, #e0f2f1, #b2dfdb, #80cbc4)",
];

function initPhotoWall() {
  const grid = $("#photoWallGrid");
  grid.innerHTML = "";

  const total = CONFIG.photoCount;
  const rows = Math.ceil(total / 6) + 4;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 6; c++) {
      const idx = (r * 6 + c) % total + 1;
      grid.appendChild(createPhotoCard(idx));
    }
  }
}

function createPhotoCard(index) {
  const card = document.createElement("div");
  card.className = "photo-card";
  card.style.cssText = `
    --float-dur:${2.5 + Math.random() * 2}s;
    --float-delay:${Math.random() * 2}s;
  `;

  const inner = document.createElement("div");
  inner.className = "photo-card-inner";
  inner.style.background = PHOTO_GRADIENTS[index % PHOTO_GRADIENTS.length];

  const img = document.createElement("img");
  img.alt = `Photo ${index}`;
  img.style.display = "none";

  img.onload = () => {
    img.style.display = "block";
    icon.remove();
  };

  img.onerror = () => {
    img.remove();
  };

  img.src = `${CONFIG.photoPath}${index}${CONFIG.photoExt || ".jpg"}`;

  const icon = document.createElement("div");
  icon.className = "photo-card-icon";
  icon.innerHTML = `<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.6)" stroke-width="1.5"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`;

  inner.appendChild(img);
  inner.appendChild(icon);
  card.appendChild(inner);
  return card;
}

function applyPhotoWallSpeed() {
  const grid = $("#photoWallGrid");
  if (!grid) return;
  const dur = CONFIG.photoDriftDuration || 22;
  const x = CONFIG.photoDriftX ?? -14;
  const y = CONFIG.photoDriftY ?? -18;
  grid.style.setProperty("--photo-drift-dur", dur + "s");
  grid.style.setProperty("--drift-x", x + "%");
  grid.style.setProperty("--drift-y", y + "%");
}

function revealPhotoTitle() {
  const title = $("#photoWallTitle");
  title.classList.remove("revealed");
  void title.offsetWidth;
  title.classList.add("revealed");

  setTimeout(() => {
    $("#btnPhotosNext").classList.remove("hidden");
  }, 2500);
}

// ══════════════════════════════════════════════
// LETTER
// ══════════════════════════════════════════════
function initLetterDecorations() {
  $("#letterFlower").innerHTML = createFlowerSVG();
  $("#letterCamera").innerHTML = createCameraSVG();
}

function createFlowerSVG() {
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <g transform="translate(60,60)">
      ${[0, 60, 120, 180, 240, 300].map((a) => `
        <ellipse cx="0" cy="-22" rx="10" ry="18" fill="#f5c6d0" transform="rotate(${a})" opacity="0.85"/>
      `).join("")}
      <circle r="10" fill="#e8a0b0"/>
      <circle r="5" fill="#c9787a"/>
    </g>
    <path d="M60,75 Q58,95 60,110" stroke="#4caf50" stroke-width="3" fill="none"/>
    <ellipse cx="52" cy="90" rx="8" ry="4" fill="#66bb6a" transform="rotate(-30 52 90)"/>
    <ellipse cx="68" cy="95" rx="8" ry="4" fill="#66bb6a" transform="rotate(30 68 95)"/>
  </svg>`;
}

function createCameraSVG() {
  return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg">
    <rect x="15" y="25" width="90" height="60" rx="8" fill="#5c3d2e" stroke="#3d2518" stroke-width="2"/>
    <rect x="25" y="35" width="70" height="45" rx="4" fill="#3d2518"/>
    <circle cx="60" cy="57" r="18" fill="#2d1f1a" stroke="#8b6b5e" stroke-width="3"/>
    <circle cx="60" cy="57" r="12" fill="#1a1210" stroke="#c9787a" stroke-width="1"/>
    <circle cx="60" cy="57" r="6" fill="#3d2518" opacity="0.5"/>
    <rect x="40" y="18" width="30" height="12" rx="3" fill="#5c3d2e" stroke="#3d2518" stroke-width="1"/>
    <circle cx="90" cy="38" r="4" fill="#c9787a"/>
    <rect x="20" y="30" width="12" height="8" rx="2" fill="#8b6b5e"/>
  </svg>`;
}

function resetLetter() {
  state.letterOpened = false;
  const wrap = $("#envelopeWrap");
  const content = $("#letterContent");
  const hint = $("#envelopeHint");

  wrap.classList.remove("opened", "expanded");
  wrap.style.opacity = "1";
  wrap.style.pointerEvents = "auto";
  content.classList.add("hidden");
  hint.style.display = "block";
  $("#btnLetterNext").classList.add("hidden");
}

function openEnvelope() {
  if (state.letterOpened) return;
  state.letterOpened = true;

  const wrap = $("#envelopeWrap");
  wrap.classList.add("opened");
  $("#envelopeHint").style.display = "none";

  setTimeout(() => {
    wrap.classList.add("expanded");
    showLetterContent();
  }, 1500);
}

function showLetterContent() {
  const content = $("#letterContent");
  const textEl = $("#letterText");
  content.classList.remove("hidden");

  textEl.innerHTML = "";
  CONFIG.letterContent.forEach((line, i) => {
    const p = document.createElement("p");
    p.className = "letter-line";
    p.textContent = line;
    textEl.appendChild(p);

    setTimeout(() => p.classList.add("visible"), 600 + i * 800);
  });

  const totalDelay = 600 + CONFIG.letterContent.length * 800 + 500;
  setTimeout(() => {
    $("#btnLetterNext").classList.remove("hidden");
  }, totalDelay);
}

// ══════════════════════════════════════════════
// CAKE (tap to blow — tanpa mikrofon)
// ══════════════════════════════════════════════
function resetCake() {
  state.candleBlown = false;
  $(".cake-scene").classList.remove("celebrating");
  $("#candleFlame").classList.remove("extinguished");
  $("#cakeDone").classList.add("hidden");
  $("#btnTapBlow").classList.remove("hidden");
  $("#smokeContainer").innerHTML = "";
  $("#cakeInstruction").textContent = CONFIG.cakeWishText;
  $(".cake-instruction-sub").textContent = CONFIG.cakeBlowText;
}

function blowOutCandle() {
  if (state.candleBlown) return;
  state.candleBlown = true;

  $("#candleFlame").classList.add("extinguished");
  $("#btnTapBlow").classList.add("hidden");
  createSmoke();
  launchConfetti();
  createSparkleBurst();

  setTimeout(() => {
    $(".cake-scene").classList.add("celebrating");
    $("#cakeDone").classList.remove("hidden");
    $("#cakeDone .birthday-msg").textContent = CONFIG.cakeDoneMessage;
  }, 1500);
}

function createSmoke() {
  const container = $("#smokeContainer");
  for (let i = 0; i < 8; i++) {
    setTimeout(() => {
      const puff = document.createElement("div");
      puff.className = "smoke-puff";
      puff.style.left = (-10 + Math.random() * 20) + "px";
      puff.style.top = "30px";
      container.appendChild(puff);
      setTimeout(() => puff.remove(), 2000);
    }, i * 150);
  }
}

function createSparkleBurst() {
  const wrap = $("#cakeSvgWrap");
  for (let i = 0; i < 20; i++) {
    const s = document.createElement("div");
    s.className = "sparkle";
    s.style.cssText = `
      position:absolute;
      left:${40 + Math.random() * 60}%;
      top:${10 + Math.random() * 30}%;
      --dur:1s;
    `;
    wrap.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }
}

// ══════════════════════════════════════════════
// ENDING
// ══════════════════════════════════════════════
function loadEndingPhoto() {
  const wrap = $("#endingPhotoWrap");
  const img = new Image();
  img.onload = () => {
    wrap.innerHTML = "";
    img.style.width = "100%";
    img.style.height = "100%";
    img.style.objectFit = "cover";
    wrap.appendChild(img);
  };
  img.src = CONFIG.finalPhoto;
}

function runEndingSequence() {
  const container = $("#endingMessages");
  container.innerHTML = "";

  CONFIG.endingMessages.forEach((msg, i) => {
    const p = document.createElement("p");
    p.className = "ending-line";
    p.textContent = msg;
    container.appendChild(p);

    setTimeout(() => p.classList.add("visible"), 800 + i * 1200);
  });

  const totalDelay = 800 + CONFIG.endingMessages.length * 1200 + 800;
  setTimeout(() => {
    const credit = $("#endingCredit");
    credit.textContent = CONFIG.endingCredit;
    credit.classList.remove("hidden");
    initFallingParticles();
  }, totalDelay);
}

function initStars() {
  const container = $("#starsContainer");
  for (let i = 0; i < 60; i++) {
    const star = document.createElement("div");
    star.className = "star";
    star.style.cssText = `
      left:${Math.random() * 100}%;top:${Math.random() * 100}%;
      --dur:${2 + Math.random() * 4}s;
      --delay:${Math.random() * 3}s;
      width:${2 + Math.random() * 3}px;
      height:${2 + Math.random() * 3}px;
    `;
    container.appendChild(star);
  }
}

// ══════════════════════════════════════════════
// PARTICLES (Canvas)
// ══════════════════════════════════════════════
let particleCtx, particleAnimId;
const particles = [];

function initParticles() {
  const canvas = particleCanvas;
  const ctx = canvas.getContext("2d");
  particleCtx = ctx;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < 50; i++) {
    particles.push(createParticle(canvas));
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.y -= p.speed;
      p.x += Math.sin(p.phase) * 0.3;
      p.phase += 0.02;
      if (p.y < -10) {
        p.y = canvas.height + 10;
        p.x = Math.random() * canvas.width;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.opacity;
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    particleAnimId = requestAnimationFrame(animate);
  }
  animate();
}

function createParticle(canvas) {
  const colors = ["rgba(255,220,210,0.4)", "rgba(201,120,122,0.3)", "rgba(255,254,249,0.5)", "rgba(232,207,196,0.35)"];
  return {
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: 1 + Math.random() * 3,
    speed: 0.2 + Math.random() * 0.5,
    color: colors[Math.floor(Math.random() * colors.length)],
    opacity: 0.2 + Math.random() * 0.5,
    phase: Math.random() * Math.PI * 2,
  };
}

// ══════════════════════════════════════════════
// CONFETTI
// ══════════════════════════════════════════════
let confettiPieces = [];
let confettiAnimId;

function launchConfetti() {
  const canvas = confettiCanvas;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ["#f5c6d0", "#c9787a", "#fffef9", "#d4a59a", "#ffb74d", "#e8a0b0"];

  confettiPieces = [];
  for (let i = 0; i < 120; i++) {
    confettiPieces.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      w: 6 + Math.random() * 6,
      h: 4 + Math.random() * 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 10,
      speedY: 2 + Math.random() * 4,
      speedX: (Math.random() - 0.5) * 3,
      opacity: 0.8 + Math.random() * 0.2,
    });
  }

  if (confettiAnimId) cancelAnimationFrame(confettiAnimId);

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let active = false;

    confettiPieces.forEach((p) => {
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotationSpeed;
      p.speedY += 0.05;

      if (p.y < canvas.height + 20) active = true;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    if (active) {
      confettiAnimId = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  animate();
}

// ══════════════════════════════════════════════
// FALLING HEARTS/FLOWERS (Ending)
// ══════════════════════════════════════════════
function initFallingParticles() {
  const canvas = fallingCanvas;
  const ctx = canvas.getContext("2d");
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const items = [];
  const types = ["heart", "flower", "petal"];

  for (let i = 0; i < 40; i++) {
    items.push({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height,
      type: types[Math.floor(Math.random() * types.length)],
      size: 8 + Math.random() * 12,
      speed: 0.5 + Math.random() * 1.5,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.02,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 2,
      color: ["#f5c6d0", "#c9787a", "#e8a0b0", "#ffb74d"][Math.floor(Math.random() * 4)],
    });
  }

  function drawHeart(x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    const s = size / 20;
    ctx.moveTo(0, s * 3);
    ctx.bezierCurveTo(-s * 10, -s * 5, -s * 10, s * 5, 0, s * 12);
    ctx.bezierCurveTo(s * 10, s * 5, s * 10, -s * 5, 0, s * 3);
    ctx.fill();
    ctx.restore();
  }

  function drawPetal(x, y, size, color, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.4, size * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    items.forEach((item) => {
      item.y += item.speed;
      item.sway += item.swaySpeed;
      item.x += Math.sin(item.sway) * 0.8;
      item.rotation += item.rotSpeed;

      if (item.y > canvas.height + 30) {
        item.y = -20;
        item.x = Math.random() * canvas.width;
      }

      if (item.type === "heart") {
        drawHeart(item.x, item.y, item.size, item.color);
      } else {
        drawPetal(item.x, item.y, item.size, item.color, item.rotation);
      }
    });

    requestAnimationFrame(animate);
  }
  animate();
}

// ══════════════════════════════════════════════
// CURSOR GLOW
// ══════════════════════════════════════════════
function initCursorGlow() {
  document.addEventListener("mousemove", (e) => {
    cursorGlow.style.left = e.clientX + "px";
    cursorGlow.style.top = e.clientY + "px";
  });
}

// ══════════════════════════════════════════════
// RIPPLE BUTTONS
// ══════════════════════════════════════════════
function initRippleButtons() {
  $$(".btn-ripple").forEach((btn) => {
    btn.addEventListener("click", function (e) {
      const rect = this.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      const size = Math.max(rect.width, rect.height);
      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = e.clientX - rect.left - size / 2 + "px";
      ripple.style.top = e.clientY - rect.top - size / 2 + "px";
      this.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

// ══════════════════════════════════════════════
// EVENT BINDINGS
// ══════════════════════════════════════════════
function bindEvents() {
  $("#btnOpenGift").addEventListener("click", () => navigateTo("photos"));
  $("#btnPhotosNext").addEventListener("click", () => navigateTo("letter"));
  $("#btnLetterNext").addEventListener("click", () => navigateTo("cake"));
  $("#btnTapBlow").addEventListener("click", blowOutCandle);
  $("#btnCakeContinue").addEventListener("click", () => navigateTo("ending"));
  $("#envelopeWrap").addEventListener("click", openEnvelope);

  document.addEventListener("touchmove", (e) => e.preventDefault(), { passive: false });
}
