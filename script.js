/* =====================================================================
   KONFIGURASI UNDANGAN (Silakan ubah data di bawah sesuai kebutuhan Anda)
   ===================================================================== */
const CONFIG = {
  monogram: "B & D",
  brideShort: "Bubu",
  brideFull: "Bubu",
  brideInitial: "B",
  brideFather: "Bpk. Hendra Kusuma",
  brideMother: "Ibu Ratna Dewi",
  brideHandle: "@bubu",
  brideIg: "https://instagram.com/bubu",
  bridePhoto: "assets-web/bride-jawa.webp",

  groomShort: "Dudu",
  groomFull: "Dudu",
  groomInitial: "D",
  groomFather: "Bpk. Agus Santoso",
  groomMother: "Ibu Siti Aminah",
  groomHandle: "@dudu",
  groomIg: "https://instagram.com/dudu",
  groomPhoto: "assets-web/groom-jawa.webp",

  // Target tanggal untuk hitung mundur (format ISO dengan zona WIB +07:00)
  eventIso: "2027-02-14T08:00:00+07:00",
  eventEndIso: "2027-02-14T14:00:00+07:00",
  dateShort: "14 · 02 · 2027",
  dateFull: "Sabtu, 14 Februari 2027",
  cityShort: "Bandung, Jawa Barat",

  akadDate: "Sabtu, 14 Februari 2027",
  akadTime: "08.00 – 10.00 WIB",
  akadVenue: "Paviliun Taman Anggrek",
  akadAddr: "Jl. Ciumbuleuit No. 88, Bandung, Jawa Barat",
  akadMap: "https://maps.google.com/?q=Ciumbuleuit+Bandung",

  resepsiDate: "Sabtu, 14 Februari 2027",
  resepsiTime: "11.00 – 14.00 WIB",
  resepsiVenue: "Glasshouse Meadow Bandung",
  resepsiAddr: "Jl. Dago Pakar Barat No. 12, Bandung, Jawa Barat",
  resepsiMap: "https://maps.google.com/?q=Dago+Pakar+Bandung",

  // Opsional: isi URL/path file MP3 Anda. Jika kosong, musik kotak-musik lembut dimainkan otomatis lewat Web Audio.
  musicUrl: "",

  // Galeri: ganti `src` dengan foto prewedding Anda dan set `isPhoto: true`
  gallery: [
    { src: "assets-web/arr-1.webp", caption: "Taman Pagi yang Hangat", isPhoto: false },
    { src: "assets-web/arr-2.webp", caption: "Awal Cerita Berdua", isPhoto: false },
    { src: "assets-web/arr-3.webp", caption: "Bunga & Janji Kecil", isPhoto: false, wide: true },
    { src: "assets-web/fl-pink-peony.webp", caption: "Langkah Menuju Selamanya", isPhoto: false },
    { src: "assets-web/arr-4.webp", caption: "Doa di Balik Pita", isPhoto: false },
  ],

  gifts: [
    { bank: "BCA", number: "7840 1928 3310", holder: "a.n. Bubu", label: "Salin Rekening" },
    { bank: "Bank Mandiri", number: "1310 0092 8471 2", holder: "a.n. Dudu", label: "Salin Rekening" },
    { bank: "Alamat Kado Fisik", number: "Jl. Ciumbuleuit No. 88, Bandung 40142", holder: "Penerima: Bubu / Dudu (0812-3456-7890)", label: "Salin Alamat" },
  ],
};

const STORAGE_KEY = "invita_colourful_meadow_wishes_v1";

/* =====================================================================
   DATA BINDING & URL ?to=Nama+Tamu
   ===================================================================== */
function bindConfig() {
  document.querySelectorAll("[data-bind]").forEach((el) => {
    const key = el.dataset.bind;
    if (CONFIG[key] != null) el.textContent = CONFIG[key];
  });

  document.querySelectorAll("[data-bind-href]").forEach((el) => {
    const key = el.dataset.bindHref;
    if (CONFIG[key]) el.href = CONFIG[key];
  });

  // Read recipient name from ?to= or ?kepada=
  const params = new URLSearchParams(window.location.search);
  const rawGuest = params.get("to") || params.get("kepada");
  if (rawGuest) {
    const clean = rawGuest.replace(/\+/g, " ").trim().slice(0, 60);
    if (clean) {
      document.getElementById("guestName").textContent = clean;
      const rsvpName = document.getElementById("rsvpName");
      if (rsvpName && !rsvpName.value) rsvpName.value = clean;
    }
  }

  // Optional bride/groom portraits
  if (CONFIG.bridePhoto) {
    const box = document.getElementById("bridePortrait");
    box.innerHTML = `<img src="${CONFIG.bridePhoto}" alt="${CONFIG.brideFull}" class="portrait-photo" />`;
  }
  if (CONFIG.groomPhoto) {
    const box = document.getElementById("groomPortrait");
    box.innerHTML = `<img src="${CONFIG.groomPhoto}" alt="${CONFIG.groomFull}" class="portrait-photo" />`;
  }

  // Populate Gallery
  const grid = document.getElementById("galleryGrid");
  CONFIG.gallery.forEach((item, idx) => {
    const fig = document.createElement("figure");
    fig.className = `gallery-card reveal${item.wide ? " wide" : ""}`;
    fig.dataset.tilt = idx % 2 === 0 ? "-3" : "3";
    fig.innerHTML = `
      <div class="gallery-art-box">
        <img src="${item.src}" alt="${item.caption}" loading="lazy" class="${item.isPhoto ? "photo-cover" : ""}" />
      </div>
      <figcaption class="gallery-cap">${item.caption}</figcaption>
    `;
    fig.addEventListener("click", (e) => {
      fig.style.transition = "transform 0.18s ease";
      fig.style.transform = "scale(0.95)";
      setTimeout(() => {
        fig.style.transition = "";
      }, 200);
      openLightbox(item, e.clientX, e.clientY);
    });
    grid.appendChild(fig);
  });

  // Populate Gifts as Interactive 3D ATM Cards
  const giftList = document.getElementById("giftList");
  CONFIG.gifts.forEach((g) => {
    const isAddr = g.bank.toLowerCase().includes("alamat");
    const theme = g.bank.toLowerCase().includes("bca")
      ? "theme-bca"
      : g.bank.toLowerCase().includes("mandiri")
      ? "theme-mandiri"
      : "theme-address";
    const floraSrc = theme === "theme-bca" ? "assets-web/arr-2.webp" : theme === "theme-mandiri" ? "assets-web/arr-3.webp" : "assets-web/arr-1.webp";
    const holderClean = g.holder.replace(/^a\.n\.\s*/i, "");

    const wrap = document.createElement("div");
    wrap.className = "atm-card-wrap";
    wrap.innerHTML = `
      <div class="atm-card ${theme}">
        <img src="${floraSrc}" alt="" class="atm-flora" />
        <div class="atm-glare" aria-hidden="true"></div>
        <div class="atm-top">
          <div class="atm-bank-group">
            <span class="atm-bank-name">${escapeHtml(g.bank)}</span>
            <span class="atm-tag">${isAddr ? "Shipping Gift" : "Digital Gift Card"}</span>
          </div>
          ${
            isAddr
              ? `<svg class="atm-nfc" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`
              : `<div class="atm-chip-row">
                   <div class="atm-chip" aria-hidden="true"></div>
                   <svg class="atm-nfc" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8.5 14.5a4 4 0 0 1 0-5"/><path d="M12 17a7.5 7.5 0 0 1 0-10"/><path d="M15.5 19.5a11 11 0 0 1 0-15"/></svg>
                 </div>`
          }
        </div>
        <div class="atm-mid">
          <p class="atm-number">${escapeHtml(g.number)}</p>
        </div>
        <div class="atm-bot">
          <div class="atm-holder-wrap">
            <span class="atm-holder-lbl">${isAddr ? "Penerima" : "Atas Nama"}</span>
            <span class="atm-holder">${escapeHtml(holderClean)}</span>
          </div>
          <button type="button" class="atm-copy-btn">
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            <span>${isAddr ? "Salin" : "Salin"}</span>
          </button>
        </div>
      </div>
    `;

    const card = wrap.querySelector(".atm-card");
    const copyBtn = wrap.querySelector(".atm-copy-btn");

    copyBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      copyText(g.number.replace(/\s+/g, isAddr ? " " : ""));
    });

    // Interactive 3D tilt following cursor/pointer position dynamically
    const updateTilt = (clientX, clientY) => {
      const rect = card.getBoundingClientRect();
      const px = clamp((clientX - rect.left) / rect.width, 0, 1);
      const py = clamp((clientY - rect.top) / rect.height, 0, 1);
      const rx = (0.5 - py) * 24; // -12deg..+12deg
      const ry = (px - 0.5) * 28; // -14deg..+14deg
      card.classList.add("is-tilting");
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.03, 1.03, 1.03)`;
    };

    const resetTilt = () => {
      card.classList.remove("is-tilting");
      card.style.transform = "rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
    };

    card.addEventListener("pointermove", (e) => updateTilt(e.clientX, e.clientY));
    card.addEventListener("pointerenter", (e) => updateTilt(e.clientX, e.clientY));
    card.addEventListener("pointerleave", resetTilt);
    card.addEventListener("pointercancel", resetTilt);

    giftList.appendChild(wrap);
  });
}

/* =====================================================================
   TOAST & CLIPBOARD
   ===================================================================== */
let toastTimer;
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2300);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  showToast("Berhasil disalin ke clipboard ✓");
}

/* =====================================================================
   GENTLE AMBIENT MUSIC (Custom MP3 OR Built-in Web Audio Music Box)
   ===================================================================== */
class GentleAudio {
  constructor(url) {
    this.url = url;
    this.playing = false;
    this.audioEl = null;
    this.ctx = null;
    this.timer = null;
    this.step = 0;
  }

  toggle() {
    this.playing ? this.pause() : this.play();
    return this.playing;
  }

  play() {
    if (this.playing) return;
    if (this.url) {
      if (!this.audioEl) {
        this.audioEl = new Audio(this.url);
        this.audioEl.loop = true;
        this.audioEl.volume = 0.45;
      }
      this.audioEl.play().catch(() => {});
      this.playing = true;
      updateAudioBtn(true);
      return;
    }

    // Built-in soft romantic harp/music-box progression (Fmaj7 -> Dm7 -> Bbmaj7 -> C6)
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!this.ctx) this.ctx = new AC();
      if (this.ctx.state === "suspended") this.ctx.resume();

      const chords = [
        [349.23, 440.0, 523.25, 659.25], // Fmaj7
        [293.66, 349.23, 440.0, 523.25], // Dm7
        [233.08, 293.66, 349.23, 440.0], // Bbmaj7
        [261.63, 329.63, 392.0, 440.0],  // C6
      ];
      const pattern = [0, 1, 2, 3, 2, 1];

      const playNote = (freq, duration = 2.4, gainAmt = 0.032) => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        overtone.type = "triangle";
        overtone.frequency.value = freq * 2;
        const oGain = this.ctx.createGain();
        oGain.gain.value = 0.14;

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(gainAmt, now + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

        osc.connect(gain);
        overtone.connect(oGain);
        oGain.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        overtone.start(now);
        osc.stop(now + duration + 0.05);
        overtone.stop(now + duration + 0.05);
      };

      const tick = () => {
        const chordIdx = Math.floor(this.step / pattern.length) % chords.length;
        const noteIdx = pattern[this.step % pattern.length];
        playNote(chords[chordIdx][noteIdx], 2.3, 0.028);
        if (this.step % pattern.length === 0) {
          playNote(chords[chordIdx][0] * 0.5, 3.6, 0.022);
        }
        this.step++;
      };

      tick();
      this.timer = setInterval(tick, 680);
      this.playing = true;
      updateAudioBtn(true);
    } catch {
      this.playing = false;
    }
  }

  pause() {
    this.playing = false;
    if (this.audioEl) this.audioEl.pause();
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    updateAudioBtn(false);
  }
}

const audio = new GentleAudio(CONFIG.musicUrl);
function updateAudioBtn(playing) {
  document.getElementById("audioToggle").classList.toggle("playing", playing);
}

/* =====================================================================
   SEMUA 6 KUPU-KUPU KINI TWO-SIDED (TAMPAK ATAS SIMETRIS) + SAYAP 3D
   Kepala seluruh butterfly menghadap lurus ke atas (-90°), dengan
   file sayap kiri (`-l.webp`) & sayap kanan (`-r.webp`) berengsel 3D!
   ===================================================================== */
const SPRITE_META = {
  bf1:  { mode: "3d", left: "assets-web/bf1-l.webp", right: "assets-web/bf1-r.webp", headDeg: -90 },
  bf2:  { mode: "3d", left: "assets-web/bf2-l.webp", right: "assets-web/bf2-r.webp", headDeg: -90 },
  bf3:  { mode: "3d", left: "assets-web/bf3-l.webp", right: "assets-web/bf3-r.webp", headDeg: -90 },
  bf4:  { mode: "3d", left: "assets-web/bf4-l.webp", right: "assets-web/bf4-r.webp", headDeg: -90 },
  bf5:  { mode: "3d", left: "assets-web/bf5-l.webp", right: "assets-web/bf5-r.webp", headDeg: -90 },
  bf6:  { mode: "3d", left: "assets-web/bf6-l.webp", right: "assets-web/bf6-r.webp", headDeg: -90 },
  bee1: { mode: "side", facing: 1 },
  bee2: { mode: "side", facing: -1 },
};

function apply3DWingFlap(wingL, wingR, flapCycle, isBurst = false) {
  // Pure compositor-only 3D rotateY wingbeat (no per-frame filter repaint lag!)
  const shaped = Math.pow(flapCycle, 0.72);
  const maxFold = isBurst ? 76 : 70;
  const wingDeg = -16 + shaped * (maxFold + 16);

  if (wingL) {
    wingL.style.transform = `rotateY(${wingDeg.toFixed(1)}deg)`;
  }
  if (wingR) {
    wingR.style.transform = `rotateY(${(-wingDeg).toFixed(1)}deg)`;
  }
  return 0.94 + (1 - shaped) * 0.08;
}

function computeBeeTransform(meta, vx, vy, flapVal) {
  const goingRight = vx >= 0;
  const flipX = goingRight === (meta.facing === 1) ? 1 : -1;
  const pitch = clamp((Math.atan2(vy, Math.max(8, Math.abs(vx))) * 180) / Math.PI, -34, 34);
  const outerRot = goingRight ? pitch : -pitch;
  const bob = (flapVal - 0.5) * 4;
  return {
    outerRot,
    innerTransform: `scaleX(${flipX}) translateY(${bob.toFixed(1)}px)`,
  };
}

/* =====================================================================
   BURST SWARM: 38 KUPU-KUPU 3D MUNGIL MENYEBAR LUAS KE SEGALA ARAH
   ===================================================================== */
function launchEnvelopeButterflySwarm(originX, originY) {
  if (prefersReduced) return;
  const container = document.getElementById("envelopeSwarm");
  if (!container) return;
  container.innerHTML = "";

  const keys = ["bf1", "bf2", "bf3", "bf4", "bf5", "bf6"];
  const vh = window.innerHeight;
  const count = 22; // Crisp & lightweight on mobile GPUs while still feeling lush!
  const butterflies = [];

  for (let i = 0; i < count; i++) {
    const key = keys[i % keys.length];
    const meta = SPRITE_META[key];
    // Delicate small two-sided 3D butterflies (18px - 36px)
    const size = 18 + Math.random() * 18;
    const el = document.createElement("div");
    el.className = "burst-bf bf-3d";
    el.style.width = `${size.toFixed(0)}px`;

    const rig = document.createElement("div");
    rig.className = "bf-rig";
    const wingL = document.createElement("img");
    wingL.className = "wing wing-l";
    wingL.src = meta.left;
    wingL.alt = "";
    const wingR = document.createElement("img");
    wingR.className = "wing wing-r";
    wingR.src = meta.right;
    wingR.alt = "";
    rig.appendChild(wingL);
    rig.appendChild(wingR);
    el.appendChild(rig);
    container.appendChild(el);

    // Wide 360° radial scatter across the whole screen
    const ringAngle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
    const spawnDist = 18 + Math.random() * 96;
    const x0 = originX + Math.cos(ringAngle) * spawnDist;
    const y0 = originY + Math.sin(ringAngle) * (spawnDist * 0.85);

    const waveGroup = i % 3;
    const delay =
      waveGroup === 0
        ? Math.random() * 0.14
        : waveGroup === 1
        ? 0.14 + Math.random() * 0.28
        : 0.34 + Math.random() * 0.36;

    const speed = 260 + Math.random() * 340;
    const duration = 2.35 + Math.random() * 1.45;

    butterflies.push({
      el,
      wingL,
      wingR,
      meta,
      delay,
      duration,
      x0,
      y0,
      vx0: Math.cos(ringAngle) * speed,
      vy0: Math.sin(ringAngle) * speed - 75,
      curveAmp: (Math.random() - 0.5) * 260,
      waveAmp: 16 + Math.random() * 32,
      waveFreq: 3.2 + Math.random() * 3.4,
      flapFreq: 7.5 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
      prevX: null,
      prevY: null,
    });
  }

  const start = performance.now();

  const step = (now) => {
    const elapsed = (now - start) / 1000;
    let alive = 0;

    butterflies.forEach((b) => {
      const tRaw = elapsed - b.delay;
      if (tRaw < 0) {
        b.el.style.opacity = "0";
        alive++;
        return;
      }
      const p = tRaw / b.duration;
      if (p >= 1) {
        b.el.style.opacity = "0";
        return;
      }
      alive++;

      const easeOut = 1 - Math.pow(1 - p, 2.0);
      const travel = easeOut * 1.38;
      const x =
        b.x0 +
        b.vx0 * travel * 0.85 +
        Math.pow(p, 2) * b.curveAmp +
        Math.sin(p * Math.PI * b.waveFreq + b.phase) * b.waveAmp;
      const y =
        b.y0 +
        b.vy0 * travel * 0.85 -
        Math.pow(p, 1.4) * (vh * 0.12) +
        Math.cos(p * Math.PI * b.waveFreq * 0.8 + b.phase) * 14;

      const vx = b.prevX === null ? b.vx0 : x - b.prevX;
      const vy = b.prevY === null ? b.vy0 : y - b.prevY;
      b.prevX = x;
      b.prevY = y;

      const flapCycle = (Math.sin(elapsed * b.flapFreq + b.phase) + 1) * 0.5;
      const liftScale = apply3DWingFlap(b.wingL, b.wingR, flapCycle, true);

      const moveDeg = (Math.atan2(vy, vx) * 180) / Math.PI;
      const outerRot = moveDeg - b.meta.headDeg;

      const scale = clamp(p / 0.14, 0.3, 1) * liftScale;
      const fadeIn = clamp(p / 0.08);
      const fadeOut = clamp((1 - p) / 0.32);

      b.el.style.opacity = (fadeIn * fadeOut * 0.96).toFixed(3);
      b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${outerRot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    });

    if (alive > 0) {
      requestAnimationFrame(step);
    } else {
      container.innerHTML = "";
    }
  };

  requestAnimationFrame(step);
}

/* =====================================================================
   COVER GATE — 3D BLOOMING FLORAL ZOOM-IN OPENING
   ===================================================================== */
function initCoverGate() {
  const gate = document.getElementById("coverGate");
  const crest = document.getElementById("coverCrest");
  const openBtn = document.getElementById("openInviteBtn");
  const audioBtn = document.getElementById("audioToggle");
  let opened = false;

  const openGarden = () => {
    if (opened) return;
    opened = true;

    audio.play();

    // STAGE 1 (0ms): 10-flower 3D rosette & outer blooms visibly UNFURL & BLOOM WIDE OPEN!
    gate.classList.add("phase-bloom");

    // Launch 38 dainty butterflies right as the blooming flower heart opens!
    const shell = document.getElementById("inviteShell");
    const originX = (shell ? shell.clientWidth : Math.min(window.innerWidth, 430)) / 2;
    const originY = window.innerHeight * 0.4;
    setTimeout(() => {
      launchEnvelopeButterflySwarm(originX, originY);
    }, 320);

    // STAGE 2 (540ms): Camera zooms in 3D straight THROUGH the wide-open blooming flowers into Hero!
    setTimeout(() => {
      gate.classList.add("phase-zoom");
      document.body.classList.remove("locked");
      audioBtn.classList.add("visible");
      updateScrollAnimations(true);
      startAmbientButterflyLoop();
    }, 540);

    // STAGE 3 (1700ms): Remove cover gate cleanly after 3D bloom fly-through finishes
    setTimeout(() => {
      gate.style.display = "none";
    }, 1700);
  };

  openBtn.addEventListener("click", openGarden);
  if (crest) {
    crest.addEventListener("click", openGarden);
    crest.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openGarden();
      }
    });
  }

  audioBtn.addEventListener("click", () => {
    audio.toggle();
  });
}

/* =====================================================================
   COUNTDOWN & SAVE TO CALENDAR (.ics)
   ===================================================================== */
function initCountdown() {
  const target = new Date(CONFIG.eventIso).getTime();
  const dEl = document.getElementById("cdDays");
  const hEl = document.getElementById("cdHours");
  const mEl = document.getElementById("cdMins");
  const sEl = document.getElementById("cdSecs");
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");

  const tick = () => {
    const diff = target - Date.now();
    if (diff <= 0) {
      dEl.textContent = hEl.textContent = mEl.textContent = sEl.textContent = "00";
      return;
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    dEl.textContent = pad(days);
    hEl.textContent = pad(hours);
    mEl.textContent = pad(mins);
    sEl.textContent = pad(secs);
  };
  tick();
  setInterval(tick, 1000);

  document.getElementById("saveCalendarBtn").addEventListener("click", () => {
    const toIcsDate = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Colourful Meadow//Wedding Invitation//ID",
      "BEGIN:VEVENT",
      `DTSTART:${toIcsDate(CONFIG.eventIso)}`,
      `DTEND:${toIcsDate(CONFIG.eventEndIso)}`,
      `SUMMARY:Pernikahan ${CONFIG.brideShort} & ${CONFIG.groomShort}`,
      `LOCATION:${CONFIG.resepsiVenue}, ${CONFIG.resepsiAddr}`,
      `DESCRIPTION:Akad: ${CONFIG.akadTime} di ${CONFIG.akadVenue}. Resepsi: ${CONFIG.resepsiTime} di ${CONFIG.resepsiVenue}.`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `pernikahan-${CONFIG.brideShort.toLowerCase()}-${CONFIG.groomShort.toLowerCase()}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast("Kalender (.ics) berhasil diunduh ✓");
  });
}

/* =====================================================================
   GALLERY LIGHTBOX (ANIMATED POP-IN + FEW 3D BUTTERFLIES) & GIFT PANEL
   ===================================================================== */
function launchGalleryButterflies(originX, originY) {
  if (prefersReduced) return;
  let layer = document.getElementById("galleryBfLayer");
  if (!layer) {
    layer = document.createElement("div");
    layer.id = "galleryBfLayer";
    layer.className = "gallery-bf-layer";
    layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
  }
  const keys = ["bf1", "bf2", "bf3", "bf4", "bf5", "bf6"];
  const count = 6; // Delicate handful of butterflies!
  const start = performance.now();
  const items = [];

  for (let i = 0; i < count; i++) {
    const key = keys[(i + Math.floor(Math.random() * 6)) % keys.length];
    const meta = SPRITE_META[key];
    const size = 22 + Math.random() * 14;

    const el = document.createElement("div");
    el.className = "burst-bf bf-3d";
    el.style.width = `${size.toFixed(0)}px`;
    const rig = document.createElement("div");
    rig.className = "bf-rig";
    const wingL = document.createElement("img");
    wingL.className = "wing wing-l";
    wingL.src = meta.left;
    wingL.alt = "";
    const wingR = document.createElement("img");
    wingR.className = "wing wing-r";
    wingR.src = meta.right;
    wingR.alt = "";
    rig.appendChild(wingL);
    rig.appendChild(wingR);
    el.appendChild(rig);
    layer.appendChild(el);

    const ang = -Math.PI / 2 + ((i / (count - 1)) * 2 - 1) * 1.15 + (Math.random() - 0.5) * 0.35;
    const speed = 130 + Math.random() * 120;
    items.push({
      el,
      wingL,
      wingR,
      meta,
      delay: i * 0.07,
      duration: 1.9 + Math.random() * 0.7,
      x0: originX + (Math.random() - 0.5) * 44,
      y0: originY + (Math.random() - 0.5) * 28,
      vx0: Math.cos(ang) * speed,
      vy0: Math.sin(ang) * speed - 40,
      curveAmp: (Math.random() - 0.5) * 90,
      waveAmp: 12 + Math.random() * 16,
      waveFreq: 2.8 + Math.random() * 1.6,
      flapFreq: 6.2 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
      prevX: null,
      prevY: null,
    });
  }

  const step = (now) => {
    const elapsed = (now - start) / 1000;
    let alive = 0;

    items.forEach((b) => {
      const tRaw = elapsed - b.delay;
      if (tRaw < 0) {
        b.el.style.opacity = "0";
        alive++;
        return;
      }
      const p = tRaw / b.duration;
      if (p >= 1) {
        b.el.remove();
        return;
      }
      alive++;

      const easeOut = 1 - Math.pow(1 - p, 2);
      const x = b.x0 + b.vx0 * easeOut + Math.pow(p, 2) * b.curveAmp + Math.sin(p * Math.PI * b.waveFreq + b.phase) * b.waveAmp;
      const y = b.y0 + b.vy0 * easeOut + Math.cos(p * Math.PI * b.waveFreq * 0.7 + b.phase) * 8;
      const vx = b.prevX === null ? b.vx0 : x - b.prevX;
      const vy = b.prevY === null ? b.vy0 : y - b.prevY;
      b.prevX = x;
      b.prevY = y;

      const flapCycle = (Math.sin(elapsed * b.flapFreq + b.phase) + 1) * 0.5;
      const liftScale = apply3DWingFlap(b.wingL, b.wingR, flapCycle, false);
      const outerRot = (Math.atan2(vy, vx) * 180) / Math.PI - b.meta.headDeg;

      const scale = clamp(p / 0.14, 0.35, 1) * liftScale;
      const fadeIn = clamp(p / 0.1);
      const fadeOut = clamp((1 - p) / 0.35);

      b.el.style.opacity = (fadeIn * fadeOut * 0.94).toFixed(3);
      b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${outerRot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
    });

    if (alive > 0) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

function openLightbox(item, cx, cy) {
  const lb = document.getElementById("lightbox");
  document.getElementById("lightboxImg").src = item.src;
  document.getElementById("lightboxImg").alt = item.caption;
  document.getElementById("lightboxCap").textContent = item.caption;
  lb.hidden = false;
  requestAnimationFrame(() => {
    lb.classList.add("open");
  });
  launchGalleryButterflies(cx || window.innerWidth / 2, cy || window.innerHeight / 2);
}

function closeLightbox() {
  const lb = document.getElementById("lightbox");
  lb.classList.remove("open");
  setTimeout(() => {
    lb.hidden = true;
  }, 360);
}

function initModalsAndToggles() {
  const lb = document.getElementById("lightbox");
  document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
  lb.addEventListener("click", (e) => {
    if (e.target === lb) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lb.hidden) closeLightbox();
  });

  const giftBtn = document.getElementById("toggleGiftBtn");
  const giftPanel = document.getElementById("giftPanel");
  giftBtn.addEventListener("click", () => {
    const open = giftPanel.hidden;
    giftPanel.hidden = !open;
    giftBtn.setAttribute("aria-expanded", String(open));
    giftBtn.querySelector("span").textContent = open ? "Tutup Amplop Digital" : "Kirim Hadiah";
    refreshLayoutMetrics();
  });

  document.getElementById("backToTop").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* =====================================================================
   RSVP & LOCAL WISHES FEED
   ===================================================================== */
const SEED_WISHES = [
  { name: "Dina & Fajar", status: "Hadir", guests: 2, wish: "Barakallahu lakuma! Semoga menjadi keluarga sakinah, mawaddah, warahmah selamanya.", ts: "2 jam lalu" },
  { name: "Bpk. Ridwan & Keluarga", status: "Hadir", guests: 2, wish: "Selamat menempuh hidup baru untuk Bubu & Dudu. InsyaAllah kami hadir di hari bahagia.", ts: "Kemarin" },
  { name: "Tania Saraswati", status: "Masih Ragu", guests: 1, wish: "Cantik banget undangannya! Semoga lancar sampai hari H ya, nanti aku kabari lagi.", ts: "2 hari lalu" },
];

function loadWishes() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {}
  return SEED_WISHES.slice();
}

function saveWishes(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {}
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function initRsvp() {
  let wishes = loadWishes();
  let guestCount = 1;

  const countOut = document.getElementById("guestCountVal");
  const countField = document.getElementById("guestCountField");
  const form = document.getElementById("rsvpForm");

  const render = () => {
    const listEl = document.getElementById("wishesList");
    let hadir = 0, ragu = 0, absen = 0;
    listEl.innerHTML = "";

    wishes.forEach((w) => {
      if (w.status === "Hadir") hadir += Number(w.guests || 1);
      else if (w.status === "Masih Ragu") ragu += 1;
      else absen += 1;

      const badgeCls = w.status === "Masih Ragu" ? "ragu" : w.status === "Berhalangan" ? "absen" : "";
      const div = document.createElement("div");
      div.className = "wish-item";
      div.innerHTML = `
        <div class="wish-head">
          <span class="wish-name">${escapeHtml(w.name)}</span>
          <span class="wish-badge ${badgeCls}">${escapeHtml(w.status)}${w.status === "Hadir" ? ` · ${w.guests}` : ""}</span>
        </div>
        <p class="wish-text">${escapeHtml(w.wish)}</p>
        <p class="wish-time">${escapeHtml(w.ts)}</p>
      `;
      listEl.appendChild(div);
    });

    document.getElementById("statHadir").textContent = hadir;
    document.getElementById("statRagu").textContent = ragu;
    document.getElementById("statAbsen").textContent = absen;
  };

  document.getElementById("decGuest").addEventListener("click", () => {
    guestCount = Math.max(1, guestCount - 1);
    countOut.textContent = guestCount;
  });
  document.getElementById("incGuest").addEventListener("click", () => {
    guestCount = Math.min(5, guestCount + 1);
    countOut.textContent = guestCount;
  });

  form.querySelectorAll('input[name="attendance"]').forEach((r) => {
    r.addEventListener("change", () => {
      countField.style.display = r.value === "Berhalangan" && r.checked ? "none" : "flex";
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("rsvpName").value.trim();
    const wish = document.getElementById("rsvpWish").value.trim();
    const status = form.querySelector('input[name="attendance"]:checked').value;

    if (!name || !wish) {
      showToast("Mohon lengkapi nama dan ucapan Anda.");
      return;
    }

    wishes.unshift({
      name,
      status,
      guests: status === "Hadir" ? guestCount : 0,
      wish,
      ts: "Baru saja",
    });
    saveWishes(wishes);
    render();
    document.getElementById("rsvpWish").value = "";
    showToast("Terima kasih atas konfirmasi & doa Anda!");
  });

  render();
}

/* =====================================================================
   CONTINUOUS 60FPS SCROLL-DRIVEN ANIMATION ENGINE
   - Parallax + horizontal drift + rotation on every botanical element
   - Bloom-on-scroll scale & uncurl as flowers traverse the viewport
   - Butterflies & bees gliding across curved scroll-mapped flight paths
   - Central timeline botanical vine drawing itself down with scroll
   - Gallery subtle tilt-on-scroll
   - Top scroll progress ribbon + traveling rosebud
   ===================================================================== */
const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let smoothY = window.scrollY;
let targetY = window.scrollY;
let rafId = null;

// Cache animated DOM references
let parallaxEls = [];
let bloomEls = [];
let storyNodes = [];
let depthCards = [];
let tiltCards = [];
let flyerEls = {};
let vinePath = null;
let vineLen = 0;

function cacheScrollTargets() {
  parallaxEls = Array.from(document.querySelectorAll("[data-parallax]")).map((el, i) => ({
    el,
    phase: (i * 1.73) % (Math.PI * 2),
    freq: 0.75 + ((i * 37) % 10) * 0.09,
    swayDeg: 2.4 + ((i * 23) % 7) * 0.55,
    bobPx: 4.0 + ((i * 19) % 6) * 0.85,
    breathe: 0.03 + ((i * 13) % 5) * 0.008,
    isFlora: el.classList.contains("flora") || el.classList.contains("event-accent") || el.classList.contains("ladybug"),
    visible: false,
  }));
  bloomEls = Array.from(document.querySelectorAll("[data-bloom]"))
    .filter((el) => !el.hasAttribute("data-parallax"))
    .map((el, i) => ({
      el,
      phase: (i * 2.11) % (Math.PI * 2),
      freq: 0.95 + ((i * 29) % 8) * 0.11,
      swayDeg: 3.4 + ((i * 17) % 6) * 0.6,
      visible: false,
    }));
  storyNodes = Array.from(document.querySelectorAll(".story-node img"));
  depthCards = Array.from(
    document.querySelectorAll(".section-head, .quote-card, .profile-card, .ribbon-box, .event-card")
  );
  tiltCards = Array.from(document.querySelectorAll(".gallery-card[data-tilt]"));

  // Track which floral elements are actually near the viewport so off-screen ones cost 0ms!
  const visMap = new WeakMap();
  parallaxEls.forEach((item) => visMap.set(item.el, item));
  bloomEls.forEach((item) => visMap.set(item.el, item));

  const visObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        const rec = visMap.get(e.target);
        if (rec) rec.visible = e.isIntersecting;
      });
    },
    { rootMargin: "180px 0px 180px 0px" }
  );
  parallaxEls.forEach((item) => visObserver.observe(item.el));
  bloomEls.forEach((item) => visObserver.observe(item.el));

  document.querySelectorAll(".flyer[data-fly]").forEach((el) => {
    flyerEls[el.dataset.fly] = el;
  });

  vinePath = document.getElementById("vinePath");
  if (vinePath) {
    vineLen = vinePath.getTotalLength();
    vinePath.style.strokeDasharray = `${vineLen}`;
    vinePath.style.strokeDashoffset = `${vineLen}`;
  }
}

// Smooth Cubic Bezier flight paths parameterized strictly forward (0..1)
// Control points in viewport percentages (x0..x3, y0..y3)
const FLIGHT_PATHS = {
  bf1:  { start: 0.0,  end: 0.32, p0: [92, 18], p1: [62, 6],  p2: [38, 64], p3: [-14, 52], amp: 20, freq: 2.4 },
  bf2:  { start: 0.12, end: 0.46, p0: [108, 68], p1: [68, 48], p2: [34, 74], p3: [-14, 24], amp: 18, freq: 2.8 },
  bf3:  { start: 0.24, end: 0.58, p0: [-14, 42], p1: [26, 18], p2: [68, 66], p3: [112, 34], amp: 19, freq: 2.5 },
  bf5:  { start: 0.38, end: 0.72, p0: [-14, 30], p1: [30, 12], p2: [66, 70], p3: [112, 42], amp: 22, freq: 2.2 },
  bf4:  { start: 0.52, end: 0.88, p0: [110, 56], p1: [72, 20], p2: [36, 76], p3: [-14, 26], amp: 18, freq: 2.6 },
  bf6:  { start: 0.68, end: 1.0,  p0: [-14, 62], p1: [28, 30], p2: [64, 58], p3: [108, 18], amp: 16, freq: 2.1 },
  bee1: { start: 0.22, end: 0.60, p0: [-10, 44], p1: [28, 34], p2: [66, 58], p3: [108, 38], amp: 24, freq: 4.5, isBee: true },
  bee2: { start: 0.62, end: 0.98, p0: [108, 36], p1: [72, 54], p2: [30, 32], p3: [-10, 58], amp: 22, freq: 4.1, isBee: true },
};

function cubicBezier(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  return (
    mt * mt * mt * p0 +
    3 * mt * mt * t * p1 +
    3 * mt * t * t * p2 +
    t * t * t * p3
  );
}

function evalFlightPoint(p, local, timeSec, shellW, vh) {
  const xBase = cubicBezier(p.p0[0], p.p1[0], p.p2[0], p.p3[0], local);
  const yBase = cubicBezier(p.p0[1], p.p1[1], p.p2[1], p.p3[1], local);
  const waveY = Math.sin(local * Math.PI * p.freq + timeSec * 1.4) * p.amp;
  const hoverX = Math.cos(timeSec * 1.15 + p.freq) * 5;
  return {
    x: (xBase / 100) * shellW + hoverX,
    y: (yBase / 100) * vh + waveY,
  };
}

let ambientLoopStarted = false;
let ambientClock = 0;
let lastScrollDir = 1; // +1 scrolling down, -1 scrolling up
let lastTargetY = window.scrollY;
let scrollEnergy = 0;
const flyerHeadings = {};
const flyerPhases = {};
let lastFlyerTime = null;

function updateFlyers(progress, shellW, vh, nowSec) {
  const dt = lastFlyerTime === null ? 0.016 : clamp(nowSec - lastFlyerTime, 0, 0.05);
  lastFlyerTime = nowSec;
  scrollEnergy *= 0.93;
  Object.entries(FLIGHT_PATHS).forEach(([key, p], idx) => {
    const el = flyerEls[key];
    if (!el) return;
    const img = el.querySelector("img");
    const meta = SPRITE_META[key];
    const local = (progress - p.start) / (p.end - p.start);
    if (local <= 0 || local >= 1) {
      el.style.opacity = "0";
      return;
    }

    const fadeIn = clamp(local / 0.12);
    const fadeOut = clamp((1 - local) / 0.12);
    const opacity = Math.min(fadeIn, fadeOut) * 0.95;

    const pt = evalFlightPoint(p, local, nowSec + idx * 1.3, shellW, vh);
    const eps = 0.015;
    const ptAhead = evalFlightPoint(
      p,
      clamp(local + eps * lastScrollDir, 0, 1),
      nowSec + idx * 1.3,
      shellW,
      vh
    );
    const vx = ptAhead.x - pt.x;
    const vy = ptAhead.y - pt.y;

    if (!flyerHeadings[key]) {
      flyerHeadings[key] = { vx, vy };
    } else {
      flyerHeadings[key].vx += (vx - flyerHeadings[key].vx) * 0.18;
      flyerHeadings[key].vy += (vy - flyerHeadings[key].vy) * 0.18;
    }

    // Smooth phase accumulation prevents rapid phase jumps when scroll speed changes!
    if (flyerPhases[key] === undefined) flyerPhases[key] = idx * 2.1;
    const beatRate = p.isBee ? 20 : 4.8 + scrollEnergy * 2.0;
    flyerPhases[key] += dt * beatRate;
    const flapCycle = (Math.sin(flyerPhases[key]) + 1) * 0.5;

    el.style.opacity = opacity.toFixed(3);

    if (meta.mode === "3d") {
      const wingL = el.querySelector(".wing-l");
      const wingR = el.querySelector(".wing-r");
      const liftScale = apply3DWingFlap(wingL, wingR, flapCycle, false);
      const moveDeg = (Math.atan2(flyerHeadings[key].vy, flyerHeadings[key].vx) * 180) / Math.PI;
      const outerRot = moveDeg - meta.headDeg;
      el.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${outerRot.toFixed(1)}deg) scale(${liftScale.toFixed(3)})`;
    } else {
      const { outerRot, innerTransform } = computeBeeTransform(
        meta,
        flyerHeadings[key].vx,
        flyerHeadings[key].vy,
        flapCycle
      );
      el.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${outerRot.toFixed(1)}deg)`;
      if (img) img.style.transform = innerTransform;
    }
  });
}

function updateLivingFlowers(vh, nowSec) {
  // ONLY animate flowers flagged visible by IntersectionObserver (zero off-screen layout thrashing!)
  for (let i = 0; i < parallaxEls.length; i++) {
    const item = parallaxEls[i];
    if (!item.visible) continue;
    const { el, phase, freq, swayDeg, bobPx, breathe, isFlora } = item;
    const rect = el.getBoundingClientRect();

    const speed = parseFloat(el.dataset.parallax || 0);
    const driftX = parseFloat(el.dataset.driftX || 0);
    const rot = parseFloat(el.dataset.rotate || 0);
    const scaleAttr = el.dataset.scaleRange;

    const norm = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
    const wave = Math.sin(nowSec * freq + phase);
    const wave2 = Math.cos(nowSec * (freq * 0.72) + phase);

    const ty = norm * speed * 200 + (isFlora ? wave * bobPx : 0);
    const tx = norm * driftX * 1.25 + (isFlora ? wave2 * (bobPx * 0.55) : 0);
    const r = norm * rot * 1.2 + (isFlora ? wave * swayDeg : 0);

    let scaleVal = 1;
    if (scaleAttr) {
      const [s0, s1] = scaleAttr.split(",").map(Number);
      const t = clamp(1 - Math.abs(norm));
      scaleVal = s1 + (s0 - s1) * t;
    } else if (el.dataset.bloom === "true") {
      scaleVal = clamp(1.14 - Math.abs(norm) * 1.1, 0.6, 1.1) + wave * breathe;
    } else if (isFlora) {
      scaleVal = 1 + wave * (breathe * 0.7);
    }

    el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${r.toFixed(1)}deg) scale(${scaleVal.toFixed(3)})`;
  }

  for (let i = 0; i < bloomEls.length; i++) {
    const item = bloomEls[i];
    if (!item.visible) continue;
    const { el, phase, freq, swayDeg } = item;
    const rect = el.getBoundingClientRect();
    const norm = clamp((vh - rect.top) / (vh * 0.92), 0, 1);
    const baseRot = parseFloat(el.dataset.rotate || 0);
    const wave = Math.sin(nowSec * freq + phase);
    const scale = 0.56 + Math.sin(norm * Math.PI * 0.5) * 0.5 + wave * 0.035;
    const deg = baseRot * (1 - norm) + wave * swayDeg;
    el.style.transform = `scale(${scale.toFixed(3)}) rotate(${deg.toFixed(1)}deg)`;
  }

  for (let idx = 0; idx < storyNodes.length; idx++) {
    const img = storyNodes[idx];
    const rect = img.getBoundingClientRect();
    if (rect.bottom < -40 || rect.top > vh + 40) continue;
    const norm = clamp((vh * 0.85 - rect.top) / (vh * 0.55), 0, 1);
    const wave = Math.sin(nowSec * 1.4 + idx * 1.5);
    const scale = 0.5 + norm * 0.54 + wave * 0.035;
    const deg = (1 - norm) * -28 + wave * 3.5;
    img.style.transform = `scale(${scale.toFixed(3)}) rotate(${deg.toFixed(1)}deg)`;
  }
}

let cachedShellW = Math.min(window.innerWidth, 430);
let cachedMaxScroll = 1;
let ambientFrameCount = 0;

function refreshLayoutMetrics() {
  const shell = document.getElementById("inviteShell");
  cachedShellW = shell ? shell.clientWidth : Math.min(window.innerWidth, 430);
  cachedMaxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
}

function startAmbientButterflyLoop() {
  if (ambientLoopStarted || prefersReduced) return;
  ambientLoopStarted = true;
  refreshLayoutMetrics();
  const tick = (now) => {
    ambientClock = now / 1000;
    ambientFrameCount++;
    const vh = window.innerHeight;
    const progress = clamp(smoothY / cachedMaxScroll, 0, 1);
    updateFlyers(progress, cachedShellW, vh, ambientClock);
    // Throttle ambient breeze on flowers to 30fps (silky smooth while cutting CPU load in half!)
    if (ambientFrameCount % 2 === 0) {
      updateLivingFlowers(vh, ambientClock);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

function clamp(v, min = 0, max = 1) {
  return Math.max(min, Math.min(max, v));
}

function updateScrollAnimations(forceInstant = false) {
  if (prefersReduced) return;

  targetY = window.scrollY;
  const deltaY = targetY - lastTargetY;
  if (Math.abs(deltaY) > 1.5) {
    lastScrollDir = deltaY > 0 ? 1 : -1;
    scrollEnergy = clamp(scrollEnergy + Math.abs(deltaY) * 0.006, 0, 0.8);
  }
  lastTargetY = targetY;

  if (forceInstant) smoothY = targetY;
  else smoothY += (targetY - smoothY) * 0.14;

  const vh = window.innerHeight;
  const shell = document.getElementById("inviteShell");
  const shellW = shell ? shell.clientWidth : Math.min(window.innerWidth, 430);
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
  const progress = clamp(smoothY / maxScroll, 0, 1);

  // 1. Top progress ribbon + flying upright honeybee indicator + scenic watercolor parallax!
  const fill = document.getElementById("progressFill");
  const bee = document.getElementById("progressBud");
  if (fill) fill.style.transform = `scaleX(${progress.toFixed(4)})`;
  if (bee) {
    const hoverY = Math.sin(progress * Math.PI * 18) * 2.5;
    const tilt = Math.cos(progress * Math.PI * 18) * 6;
    bee.style.transform = `translate3d(${(progress * shellW).toFixed(1)}px, ${hoverY.toFixed(1)}px, 0) translateX(-50%) rotate(${tilt.toFixed(1)}deg)`;
  }

  const scenicBg = document.querySelector(".scenic-bg");
  if (scenicBg) {
    const bgShift = (progress - 0.5) * -72;
    scenicBg.style.transform = `translateX(-50%) translate3d(0, ${bgShift.toFixed(1)}px, 0) scale(1.06)`;
  }

  // Subtle foreground card depth parallax (only after entrance finishes so zero transition fight!)
  depthCards.forEach((card) => {
    if (!card.classList.contains("parallax-ready")) return;
    const rect = card.getBoundingClientRect();
    if (rect.bottom < -80 || rect.top > vh + 80) return;
    const norm = (rect.top + rect.height / 2 - vh / 2) / vh;
    card.style.transform = `translate3d(0, ${(norm * -18).toFixed(1)}px, 0)`;
  });

  // 2 & 3. Parallax + unique living breeze + bloom-on-scroll on every botanical ornament
  updateLivingFlowers(vh, performance.now() / 1000);

  // 4. Flying butterflies & bees (also smoothly driven by ambient rAF loop)
  updateFlyers(progress, shellW, vh, performance.now() / 1000);

  // 5. Central Love Story botanical vine self-drawing with scroll
  const tl = document.getElementById("storyTimeline");
  if (tl && vinePath && vineLen > 0) {
    const rect = tl.getBoundingClientRect();
    const startDraw = vh * 0.8;
    const endDraw = -rect.height * 0.25 + vh * 0.45;
    const drawP = clamp((startDraw - rect.top) / Math.max(1, startDraw - endDraw));
    vinePath.style.strokeDashoffset = `${(vineLen * (1 - drawP)).toFixed(1)}`;
  }

  // 6. Subtle tilt-on-scroll for gallery cards
  tiltCards.forEach((card) => {
    const rect = card.getBoundingClientRect();
    if (rect.bottom < -60 || rect.top > vh + 60) return;
    const norm = (rect.top + rect.height / 2 - vh / 2) / vh;
    const tilt = parseFloat(card.dataset.tilt || 0) * norm;
    card.style.transform = `translateY(${(norm * -14).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg)`;
  });

  if (Math.abs(targetY - smoothY) > 0.35) {
    rafId = requestAnimationFrame(() => updateScrollAnimations(false));
  } else {
    rafId = null;
  }
}

function initScrollRevealAndParallax() {
  cacheScrollTargets();

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          setTimeout(() => entry.target.classList.add("parallax-ready"), 950);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  const onScroll = () => {
    if (!rafId) rafId = requestAnimationFrame(() => updateScrollAnimations(false));
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    refreshLayoutMetrics();
    updateScrollAnimations(true);
  }, { passive: true });

  // Initial pass
  updateScrollAnimations(true);
}

/* =====================================================================
   PARALLEL ASSET PRELOADER (so assets appear cleanly together, not 1-by-1)
   ===================================================================== */
function runPreloader() {
  const preloader = document.getElementById("preloader");
  const bar = document.getElementById("preloaderBar");
  if (!preloader) return;

  const criticalUrls = new Set([
    "assets-web/bg-meadow-hero.webp",
    "assets-web/bg-meadow-soft.webp",
    "assets-web/arr-1.webp",
    "assets-web/arr-2.webp",
    "assets-web/arr-3.webp",
    "assets-web/arr-4.webp",
    "assets-web/arr-5.webp",
    "assets-web/bride-jawa.webp",
    "assets-web/groom-jawa.webp",
    "assets-web/bee-1.webp",
  ]);
  ["bf1", "bf2", "bf3", "bf4", "bf5", "bf6"].forEach((k) => {
    criticalUrls.add(`assets-web/${k}-l.webp`);
    criticalUrls.add(`assets-web/${k}-r.webp`);
  });

  // Also grab all <img> srcs actually in the DOM so everything warms in parallel
  document.querySelectorAll("img[src]").forEach((img) => {
    if (img.src) criticalUrls.add(img.getAttribute("src"));
  });

  const urls = Array.from(criticalUrls);
  let loaded = 0;
  let dismissed = false;

  const finish = () => {
    if (dismissed) return;
    dismissed = true;
    if (bar) bar.style.transform = "scaleX(1)";
    preloader.classList.add("hide");
    setTimeout(() => preloader.remove(), 500);
  };

  // Fast safety timeout (2.6s) so guests on slow networks are never stuck
  const timer = setTimeout(finish, 2600);

  urls.forEach((src) => {
    const img = new Image();
    const done = () => {
      loaded++;
      if (bar) bar.style.transform = `scaleX(${Math.max(0.08, loaded / urls.length).toFixed(3)})`;
      if (loaded >= urls.length) {
        clearTimeout(timer);
        finish();
      }
    };
    img.onload = done;
    img.onerror = done;
    img.src = src;
  });
}

/* =====================================================================
   TOUCH / CLICK ANYWHERE -> DAINTY 3D BUTTERFLY BURST
   ===================================================================== */
function initTapButterflies() {
  if (prefersReduced) return;
  let layer = null;
  let liveCount = 0;
  const MAX_LIVE = 36;
  const keys = ["bf1", "bf2", "bf3", "bf4", "bf5", "bf6"];

  const spawnAt = (clientX, clientY) => {
    if (!layer) {
      layer = document.getElementById("galleryBfLayer");
      if (!layer) {
        layer = document.createElement("div");
        layer.id = "galleryBfLayer";
        layer.className = "gallery-bf-layer";
        layer.setAttribute("aria-hidden", "true");
        document.body.appendChild(layer);
      }
    }

    const available = MAX_LIVE - liveCount;
    if (available <= 0) return;
    const count = Math.min(available, 9);
    liveCount += count;

    const start = performance.now();
    const items = [];

    for (let i = 0; i < count; i++) {
      const key = keys[(i + Math.floor(Math.random() * 6)) % keys.length];
      const meta = SPRITE_META[key];
      const size = 18 + Math.random() * 14;

      const el = document.createElement("div");
      el.className = "burst-bf bf-3d";
      el.style.width = `${size.toFixed(0)}px`;
      const rig = document.createElement("div");
      rig.className = "bf-rig";
      const wingL = document.createElement("img");
      wingL.className = "wing wing-l";
      wingL.src = meta.left;
      wingL.alt = "";
      const wingR = document.createElement("img");
      wingR.className = "wing wing-r";
      wingR.src = meta.right;
      wingR.alt = "";
      rig.appendChild(wingL);
      rig.appendChild(wingR);
      el.appendChild(rig);
      layer.appendChild(el);

      const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.5;
      const speed = 120 + Math.random() * 165;
      items.push({
        el,
        wingL,
        wingR,
        meta,
        delay: i * 0.03,
        duration: 1.55 + Math.random() * 0.65,
        x0: clientX + (Math.random() - 0.5) * 18,
        y0: clientY + (Math.random() - 0.5) * 18,
        vx0: Math.cos(ang) * speed,
        vy0: Math.sin(ang) * speed - 45,
        curveAmp: (Math.random() - 0.5) * 90,
        waveAmp: 10 + Math.random() * 16,
        waveFreq: 2.6 + Math.random() * 1.8,
        flapFreq: 5.8 + Math.random() * 2.6,
        phase: Math.random() * Math.PI * 2,
        prevX: null,
        prevY: null,
      });
    }

    const step = (now) => {
      const elapsed = (now - start) / 1000;
      let alive = 0;

      for (let i = 0; i < items.length; i++) {
        const b = items[i];
        if (b.done) continue;
        const tRaw = elapsed - b.delay;
        if (tRaw < 0) {
          b.el.style.opacity = "0";
          alive++;
          continue;
        }
        const p = tRaw / b.duration;
        if (p >= 1) {
          b.el.remove();
          b.done = true;
          liveCount = Math.max(0, liveCount - 1);
          continue;
        }
        alive++;

        const easeOut = 1 - Math.pow(1 - p, 2);
        const x = b.x0 + b.vx0 * easeOut + Math.pow(p, 2) * b.curveAmp + Math.sin(p * Math.PI * b.waveFreq + b.phase) * b.waveAmp;
        const y = b.y0 + b.vy0 * easeOut + Math.cos(p * Math.PI * b.waveFreq * 0.7 + b.phase) * 8;
        const vx = b.prevX === null ? b.vx0 : x - b.prevX;
        const vy = b.prevY === null ? b.vy0 : y - b.prevY;
        b.prevX = x;
        b.prevY = y;

        const flapCycle = (Math.sin(elapsed * b.flapFreq + b.phase) + 1) * 0.5;
        const liftScale = apply3DWingFlap(b.wingL, b.wingR, flapCycle, false);
        const outerRot = (Math.atan2(vy, vx) * 180) / Math.PI - b.meta.headDeg;

        const scale = clamp(p / 0.14, 0.35, 1) * liftScale;
        const fadeIn = clamp(p / 0.1);
        const fadeOut = clamp((1 - p) / 0.35);

        b.el.style.opacity = (fadeIn * fadeOut * 0.94).toFixed(3);
        b.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${outerRot.toFixed(1)}deg) scale(${scale.toFixed(3)})`;
      }

      if (alive > 0) requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  document.addEventListener("pointerdown", (e) => {
    const tag = e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    // Skip duplicate burst when tapping gallery cards (they already have their own gentle burst)
    if (e.target.closest && e.target.closest(".gallery-card")) return;
    spawnAt(e.clientX, e.clientY);
  }, { passive: true });
}

/* =====================================================================
   BOOTSTRAP
   ===================================================================== */
document.addEventListener("DOMContentLoaded", () => {
  bindConfig();
  initCoverGate();
  initCountdown();
  initModalsAndToggles();
  initRsvp();
  initScrollRevealAndParallax();
  initTapButterflies();
  runPreloader();
});
