// ===== ELEMENT REFERENCES =====
// Scene 1
const envelopeFloat = document.getElementById("envelopeFloat");
const envelopeContainer = document.getElementById("envelopeContainer");
const heartSealBtn = document.getElementById("heartSealBtn");
const letterPaper = document.getElementById("letterPaper");

// Scene 2: Scrapbook Polaroid
const sceneTwoOverlay = document.getElementById("sceneTwoOverlay");
const scrapbookScrollArea = document.getElementById("scrapbookScrollArea");
const polaroidTimeline = document.getElementById("polaroidTimeline");
const stringSvg = document.getElementById("stringSvg");
const stringPath = document.getElementById("stringPath");
const polaroidItems = document.querySelectorAll(".polaroid-item");

// Modal Polaroid
const polaroidModal = document.getElementById("polaroidModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalCloseBtn = document.getElementById("modalCloseBtn");
const modalImg = document.getElementById("modalImg");
const modalTitle = document.getElementById("modalTitle");
const modalDate = document.getElementById("modalDate");
const modalNote = document.getElementById("modalNote");

// Transisi Scene 2 -> Scene 3
const turnPageBtn = document.getElementById("turnPageBtn");
const confettiLayer = document.getElementById("confettiLayer");

// Scene 3: One Last Letter for You
const sceneThreeOverlay = document.getElementById("sceneThreeOverlay");
const s3Salutation = document.getElementById("s3Salutation");
const s3Divider = document.getElementById("s3Divider");
const s3Para1 = document.getElementById("s3Para1");
const s3Para2 = document.getElementById("s3Para2");
const s3Para3 = document.getElementById("s3Para3");
const s3SignatureWrap = document.getElementById("s3SignatureWrap");
const s3Signature = document.getElementById("s3Signature");
const readAgainBtn = document.getElementById("readAgainBtn");
const s3ConfettiLayer = document.getElementById("s3ConfettiLayer");

// Background Music (assets/lagu.mp3)
const bgMusic = document.getElementById("bgMusic");
let bgFadeInterval = null;

let isOpening = false;
let audioCtx = null;
let typingRunId = 0;

// ===== ISI SURAT SCENE 3 =====
const FINAL_LETTER_CONTENT = {
  salutation: "Happy New Year, Alin!",
  para1:
    "Happy New Year, Alin! Thank you for all the laughter, the moments we shared together, and for simply being you in 2026. You mean so much to me, and I’m grateful we still have this space to share little moments.",
  para2:
    "This year wasn’t always easy, yet you stayed strong. In 2027, I hope you achieve everything you want, and I hope I can become better for you and for us. Here’s to more good memories and warmer days ahead.",
  para3: "",
  signature: "",
};

// ===== BACKGROUND MUSIC: FADE IN & FADE OUT =====
function playBgMusicWithFadeIn(targetVolume = 0.45, durationMs = 4000) {
  if (!bgMusic) return;

  if (bgFadeInterval) {
    clearInterval(bgFadeInterval);
    bgFadeInterval = null;
  }

  bgMusic.currentTime = 0;
  bgMusic.volume = 0;

  const playPromise = bgMusic.play();
  if (playPromise !== undefined) {
    playPromise.catch((err) => {
      console.warn("Autoplay lagu diblokir browser atau file tidak ditemukan:", err);
    });
  }

  const stepMs = 50;
  const totalSteps = durationMs / stepMs;
  const volumeStep = targetVolume / totalSteps;

  bgFadeInterval = setInterval(() => {
    const nextVol = Math.min(targetVolume, bgMusic.volume + volumeStep);
    bgMusic.volume = nextVol;

    if (nextVol >= targetVolume) {
      clearInterval(bgFadeInterval);
      bgFadeInterval = null;
    }
  }, stepMs);
}

function stopBgMusicWithFadeOut(durationMs = 1500) {
  if (!bgMusic) return;

  if (bgFadeInterval) {
    clearInterval(bgFadeInterval);
    bgFadeInterval = null;
  }

  const startVol = bgMusic.volume;
  if (startVol <= 0 || bgMusic.paused) {
    bgMusic.pause();
    bgMusic.currentTime = 0;
    return;
  }

  const stepMs = 50;
  const totalSteps = durationMs / stepMs;
  const volumeStep = startVol / totalSteps;

  bgFadeInterval = setInterval(() => {
    const nextVol = Math.max(0, bgMusic.volume - volumeStep);
    bgMusic.volume = nextVol;

    if (nextVol <= 0) {
      clearInterval(bgFadeInterval);
      bgFadeInterval = null;
      bgMusic.pause();
      bgMusic.currentTime = 0;
    }
  }, stepMs);
}

// ===== WEB AUDIO API: Cute Aesthetic Soft Sounds =====
function ensureAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playSoftChime(freq, startTime, duration, volume = 0.045) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

function playSoftBreeze(duration, startFreq, endFreq, peakGain) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const bufferSize = Math.floor(audioCtx.sampleRate * duration);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(startFreq, now);
  filter.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakGain, now + duration * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start(now);
  noise.stop(now + duration);
}

// Scene 1 sounds
function playHeartSplitSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  playSoftChime(783.99, now, 0.55, 0.05);
  playSoftChime(1046.5, now + 0.07, 0.7, 0.04);
}

function playFlapOpenSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  playSoftBreeze(1.0, 420, 950, 0.032);
  playSoftChime(523.25, now + 0.12, 0.85, 0.03);
  playSoftChime(659.25, now + 0.28, 0.9, 0.028);
}

function playPaperSlideSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  playSoftBreeze(1.1, 520, 1200, 0.024);
  const sparkleNotes = [587.33, 659.25, 783.99, 1046.5];
  sparkleNotes.forEach((freq, i) => {
    playSoftChime(freq, now + i * 0.11, 0.75, 0.026);
  });
}

function playZoomWhooshSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const duration = 0.95;
  const bufferSize = Math.floor(audioCtx.sampleRate * duration);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.setValueAtTime(1.1, now);
  filter.frequency.setValueAtTime(220, now);
  filter.frequency.exponentialRampToValueAtTime(1600, now + duration * 0.42);
  filter.frequency.exponentialRampToValueAtTime(320, now + duration);

  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + duration * 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start(now);
  noise.stop(now + duration + 0.05);
}

// Scene 2 sounds: Polaroid open & close
function playPolaroidOpenSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  playSoftChime(659.25, now, 0.32, 0.035);
  playSoftChime(987.77, now + 0.055, 0.42, 0.03);
}

function playPolaroidCloseSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  playSoftChime(659.25, now, 0.25, 0.025);
  playSoftChime(523.25, now + 0.045, 0.3, 0.022);
}

// Scene 3 confetti chime (suara typewriter sudah dihapus)
function playConfettiChimeSound() {
  if (!audioCtx) return;
  const now = audioCtx.currentTime;
  const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
  chord.forEach((freq, idx) => {
    playSoftChime(freq, now + idx * 0.09, 0.95, 0.028);
  });
}

// ===== SCENE 1: SMOOTH FULL-SCREEN ZOOM =====
function triggerSmoothZoom() {
  const rect = letterPaper.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const scaleX = vw / rect.width;
  const scaleY = vh / rect.height;
  const targetScale = Math.max(scaleX, scaleY) * 2.0;

  document.body.appendChild(letterPaper);

  letterPaper.style.position = "fixed";
  letterPaper.style.left = `${rect.left}px`;
  letterPaper.style.top = `${rect.top}px`;
  letterPaper.style.right = "auto";
  letterPaper.style.bottom = "auto";
  letterPaper.style.width = `${rect.width}px`;
  letterPaper.style.height = `${rect.height}px`;
  letterPaper.style.margin = "0";
  letterPaper.style.transform = "translate(0px, 0px) scale(1)";

  const deltaX = vw / 2 - (rect.left + rect.width / 2);
  const deltaY = vh / 2 - (rect.top + rect.height / 2);

  requestAnimationFrame(() => {
    letterPaper.classList.add("zoom-active");
    playZoomWhooshSound();
    requestAnimationFrame(() => {
      letterPaper.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(${targetScale})`;
    });
  });
}

heartSealBtn.addEventListener("click", () => {
  if (isOpening) return;
  isOpening = true;
  ensureAudio();

  envelopeFloat.classList.add("paused");
  document.body.classList.add("is-transitioning");

  envelopeContainer.classList.add("seal-broken");
  playHeartSplitSound();

  setTimeout(() => {
    envelopeContainer.classList.add("flap-open");
    playFlapOpenSound();
  }, 850);

  setTimeout(() => {
    envelopeContainer.classList.add("letter-out");
    playPaperSlideSound();
  }, 2250);

  setTimeout(() => {
    triggerSmoothZoom();
  }, 3750);

  setTimeout(() => {
    sceneTwoOverlay.classList.add("active");
    sceneTwoOverlay.setAttribute("aria-hidden", "false");
    drawPolaroidString();
    // Putar lagu dengan efek fade-in saat masuk ke Scene 2 (Polaroid)
    playBgMusicWithFadeIn(0.45, 4000);
  }, 4700);
});

// ===== SCENE 2: SCRAPBOOK POLAROID =====
function drawPolaroidString() {
  if (!polaroidTimeline || !stringPath || !stringSvg) return;
  const timelineRect = polaroidTimeline.getBoundingClientRect();
  if (timelineRect.width === 0 || timelineRect.height === 0) return;

  stringSvg.setAttribute("viewBox", `0 0 ${timelineRect.width} ${timelineRect.height}`);

  const points = [];
  polaroidItems.forEach((item) => {
    const pin = item.querySelector(".polaroid-pin");
    if (!pin) return;
    const pinRect = pin.getBoundingClientRect();
    points.push({
      x: pinRect.left - timelineRect.left + pinRect.width / 2,
      y: pinRect.top - timelineRect.top + pinRect.height / 2,
    });
  });

  if (points.length < 2) return;

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const midX = (curr.x + next.x) / 2;
    const midY = (curr.y + next.y) / 2 + 24;
    d += ` Q ${midX} ${midY}, ${next.x} ${next.y}`;
  }
  stringPath.setAttribute("d", d);
}

window.addEventListener("resize", () => {
  if (sceneTwoOverlay.classList.contains("active")) {
    drawPolaroidString();
  }
});

function openPolaroidModal(item) {
  ensureAudio();
  playPolaroidOpenSound();

  const img = item.querySelector("img");
  modalImg.src = img ? img.src : "";
  modalImg.alt = item.dataset.title || "Memory";
  modalTitle.textContent = item.dataset.title || "";
  modalNote.textContent = item.dataset.note || "";

  polaroidModal.classList.add("open");
  polaroidModal.setAttribute("aria-hidden", "false");
}

function closePolaroidModal() {
  ensureAudio();
  playPolaroidCloseSound();

  polaroidModal.classList.remove("open");
  polaroidModal.setAttribute("aria-hidden", "true");
}

polaroidItems.forEach((item) => {
  item.addEventListener("click", () => openPolaroidModal(item));
  item.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openPolaroidModal(item);
    }
  });
});

if (modalCloseBtn) modalCloseBtn.addEventListener("click", closePolaroidModal);
if (modalBackdrop) modalBackdrop.addEventListener("click", closePolaroidModal);

// Helper Confetti pastel
function spawnConfetti(targetLayer, colors, total = 48) {
  if (!targetLayer) return;
  targetLayer.innerHTML = "";

  for (let i = 0; i < total; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    const isStar = i % 2 === 0;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size = Math.random() * 10 + 7;

    piece.style.left = `${Math.random() * 100}%`;
    piece.style.animationDuration = `${Math.random() * 2 + 2.3}s`;
    piece.style.animationDelay = `${Math.random() * 0.55}s`;

    if (isStar) {
      piece.textContent = "✦";
      piece.style.color = color;
      piece.style.fontSize = `${size + 4}px`;
    } else {
      piece.style.width = `${size}px`;
      piece.style.height = `${size}px`;
      piece.style.borderRadius = "50%";
      piece.style.backgroundColor = color;
    }

    targetLayer.appendChild(piece);
  }
}

// ===== SCENE 3: TYPEWRITER =====
function resetFinalLetterText() {
  s3Salutation.textContent = "";
  s3Para1.textContent = "";
  s3Para2.textContent = "";
  s3Para3.textContent = "";
  s3Signature.textContent = "";
  s3Divider.classList.remove("show");
  s3SignatureWrap.classList.remove("show");

  [s3Salutation, s3Para1, s3Para2, s3Para3, s3Signature].forEach((el) => {
    el.classList.remove("typing-cursor");
  });
}

function typeText(element, text, speed, runId) {
  return new Promise((resolve) => {
    element.classList.add("typing-cursor");
    let index = 0;

    function step() {
      if (runId !== typingRunId) {
        element.classList.remove("typing-cursor");
        resolve(false);
        return;
      }

      if (index < text.length) {
        element.textContent += text.charAt(index);
        index += 1;
        setTimeout(step, speed);
      } else {
        element.classList.remove("typing-cursor");
        resolve(true);
      }
    }

    step();
  });
}

// ===== EFEK SUARA KERTAS UNTUK "READ AGAIN" =====
function playReadAgainPaperSound() {
  if (!audioCtx) return;
  playSoftBreeze(1.45, 900, 320, 0.045);
  playSoftBreeze(1.1, 650, 1100, 0.025);
}

async function startFinalLetterTyping() {
  typingRunId += 1;
  const currentRun = typingRunId;
  resetFinalLetterText();
  s3ConfettiLayer.innerHTML = "";

  const ok1 = await typeText(s3Salutation, FINAL_LETTER_CONTENT.salutation, 52, currentRun);
  if (!ok1) return;

  s3Divider.classList.add("show");
  await new Promise((r) => setTimeout(r, 340));

  const ok2 = await typeText(s3Para1, FINAL_LETTER_CONTENT.para1, 30, currentRun);
  if (!ok2) return;
  await new Promise((r) => setTimeout(r, 320));

  const ok3 = await typeText(s3Para2, FINAL_LETTER_CONTENT.para2, 30, currentRun);
  if (!ok3) return;
  await new Promise((r) => setTimeout(r, 320));

  const ok4 = await typeText(s3Para3, FINAL_LETTER_CONTENT.para3, 30, currentRun);
  if (!ok4) return;
  await new Promise((r) => setTimeout(r, 360));

  s3SignatureWrap.classList.add("show");
  const ok5 = await typeText(s3Signature, FINAL_LETTER_CONTENT.signature, 58, currentRun);
  if (!ok5) return;

  playConfettiChimeSound();
  spawnConfetti(s3ConfettiLayer, ["#F7DAD9", "#FBF2C0", "#FFF8E7", "#6F4E37"], 56);
}

// ===== TOMBOL "READ AGAIN" -> LANGSUNG KE SCENE 1 (AMPLOP) TANPA GLIMPSE POLAROID =====
if (readAgainBtn) {
  readAgainBtn.addEventListener("click", () => {
    ensureAudio();
    playReadAgainPaperSound();
    stopBgMusicWithFadeOut(1500);

    typingRunId += 1;

    // 1. Sembunyikan Scene 2 (Polaroid) & kembalikan surat ke amplop SEKETIKA
    //    saat Scene 3 masih menutupi layar, agar tidak sempat terlihat sama sekali
    sceneTwoOverlay.style.transition = "none";
    sceneTwoOverlay.classList.remove("active", "turning-page");
    sceneTwoOverlay.setAttribute("aria-hidden", "true");
    if (scrapbookScrollArea) {
      scrapbookScrollArea.classList.remove("scroll-locked");
      scrapbookScrollArea.scrollTop = 0;
    }
    if (confettiLayer) confettiLayer.innerHTML = "";
    polaroidModal.classList.remove("open");
    polaroidModal.setAttribute("aria-hidden", "true");

    const envelopeFront = envelopeContainer.querySelector(".envelope-front");
    if (envelopeFront) {
      envelopeContainer.insertBefore(letterPaper, envelopeFront);
    }
    letterPaper.classList.remove("zoom-active");
    letterPaper.removeAttribute("style");
    envelopeContainer.classList.remove("letter-out", "flap-open", "seal-broken");
    document.body.classList.remove("is-transitioning");
    envelopeFloat.classList.remove("paused");

    // 2. Tutup Scene 3 secara perlahan (fade out langsung menampilkan amplop awal)
    sceneThreeOverlay.classList.remove("active");
    sceneThreeOverlay.setAttribute("aria-hidden", "true");
    s3ConfettiLayer.innerHTML = "";

    // 3. Setelah Scene 3 selesai memudar, reset state Scene 3 & aktifkan kembali transisi Scene 2
    setTimeout(() => {
      sceneThreeOverlay.classList.remove("letter-popped", "letter-unfolded");
      resetFinalLetterText();
      sceneTwoOverlay.style.transition = "";
      isOpening = false;
    }, 1450);
  });
}

// Tombol "Turn the Page" di Scene 2 -> Transisi ke Scene 3
if (turnPageBtn) {
  turnPageBtn.addEventListener("click", () => {
    ensureAudio();
    scrapbookScrollArea.classList.add("scroll-locked");
    sceneTwoOverlay.classList.add("turning-page");
    playPaperSlideSound();
    spawnConfetti(confettiLayer, ["#F7DAD9", "#FFD0CD", "#FBF2C0", "#6F4E37"], 48);

    setTimeout(() => {
      sceneThreeOverlay.classList.add("active");
      sceneThreeOverlay.setAttribute("aria-hidden", "false");
    }, 1050);

    setTimeout(() => {
      sceneThreeOverlay.classList.add("letter-popped");
      playPaperSlideSound();
    }, 1450);

    setTimeout(() => {
      sceneThreeOverlay.classList.add("letter-unfolded");
      playFlapOpenSound();
    }, 3050);

    setTimeout(() => {
      startFinalLetterTyping();
    }, 4350);
  });
}