"use strict";

const STORAGE_KEY = "sparkup_completed_days";
const app = document.querySelector("#app");

const categories = {
  art: { label: "Art", subtitle: "Visual Expression", emoji: "🎨", color: "#7C3AED", bg: "#F5F3FF", accent: "#DDD6FE", verb: "Create" },
  writing: { label: "Writing", subtitle: "Storytelling", emoji: "📝", color: "#0E7490", bg: "#ECFEFF", accent: "#A5F3FC", verb: "Write" },
  fitness: { label: "Fitness", subtitle: "Body & Mind", emoji: "💪", color: "#C2410C", bg: "#FFF7ED", accent: "#FED7AA", verb: "Move" },
};

const challenges = {
  art: [
    ["Line Drawing", "Pick any object near you and draw it using only straight lines. Focus on capturing its basic shape and form.", "✏️", "15 min"],
    ["Color Study", "Pick three colors you love and create an abstract composition using only those colors.", "🎨", "20 min"],
    ["Blind Contour", "Draw a portrait of someone nearby without looking at your paper. Embrace the imperfection!", "👀", "10 min"],
    ["Texture Exploration", "Find 3 different textures around you and sketch each one, capturing its unique pattern.", "🌿", "20 min"],
    ["Shadow Play", "Create art using only shadows — place objects near a light source and trace the shadows.", "💡", "25 min"],
    ["Doodle Story", "Fill a page with small doodles that tell the story of your day from morning to now.", "📖", "15 min"],
    ["Geometric Nature", "Draw a natural element (leaf, flower, tree) but simplify it entirely into geometric shapes.", "📐", "20 min"],
  ],
  writing: [
    ["Daily Journal", "Write 100 words about your day. What made you smile? What challenged you? Be honest.", "📝", "10 min"],
    ["Micro Story", "Write a complete story in exactly 6 words. It must have a beginning, middle, and end.", "✍️", "5 min"],
    ["Letter to Future You", "Write a letter to yourself 5 years from now. What do you hope to have achieved?", "💌", "15 min"],
    ["Observation Report", "Look out a window for 2 minutes, then write about everything you observed in vivid detail.", "🔭", "10 min"],
    ["Character Sketch", "Write a paragraph describing a fictional character you just invented — their quirks, dreams, and secrets.", "📚", "10 min"],
    ["Poem in 3 Lines", "Write a haiku (5-7-5 syllables) about something you can see, hear, or feel right now.", "🌸", "5 min"],
    ["Gratitude List", "Write 5 specific things you're grateful for today. Dig deep — no repeating from yesterday!", "🙏", "5 min"],
  ],
  fitness: [
    ["Strength Starter", "Complete 20 squats, 10 push-ups, and 15 sit-ups. Rest 30 seconds between each exercise. You've got this!", "💪", "10 min"],
    ["Core Burn", "Hold a plank for 30 seconds, do 20 crunches, then 10 leg raises. Repeat twice. Feel that burn!", "🔥", "12 min"],
    ["Jump & Stretch", "Do 30 jumping jacks, then spend 5 minutes stretching your legs, back, and shoulders. Stay limber!", "🏃", "10 min"],
    ["Wall Sit Challenge", "Hold a wall sit for 45 seconds, rest 30s, repeat 3 times. Add 5 seconds each day you do this!", "⏱️", "8 min"],
    ["Morning Energizer", "10 burpees, 15 mountain climbers, 20 high knees. Rest 1 minute, then repeat. Wake that body up!", "⚡", "15 min"],
    ["Balance & Stability", "Stand on one foot for 30 seconds each side, then do 10 single-leg squats per leg. Balance is power!", "🌀", "10 min"],
    ["Upper Body Blast", "15 push-ups, 20 tricep dips on a chair, 10 diamond push-ups. Rest 1 minute, do 2 rounds!", "🏆", "12 min"],
  ],
};

const sounds = [
  ["rain", "Pioggia", "🌧️", "https://www.soundjay.com/nature/rain-01.mp3"],
  ["ocean", "Oceano", "🌊", "https://www.soundjay.com/nature/waves-1.mp3"],
  ["forest", "Foresta", "🌲", "https://www.soundjay.com/nature/birds-singing-01.mp3"],
  ["fire", "Fuoco", "🔥", "https://www.soundjay.com/nature/fire-burning-2.mp3"],
  ["wind", "Vento", "💨", "https://www.soundjay.com/nature/wind-howling-01.mp3"],
  ["stream", "Ruscello", "💧", "https://www.soundjay.com/nature/stream-water-1.mp3"],
];

const quotes = ["Every expert was once a beginner.", "Small steps lead to big dreams.", "Consistency is the key to mastery.", "Your passion is your superpower.", "Progress, not perfection."];
let selectedCategory = null;
let soundModalOpen = false;
let activeSoundId = null;
let soundPlayer = null;

function localDate(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}
function getDailyIndex() {
  const start = new Date(new Date().getFullYear(), 0, 0);
  return Math.floor((Date.now() - start.getTime()) / 86400000) % 7;
}
function getChallenge(category) {
  const [title, description, emoji, duration] = challenges[category][getDailyIndex()];
  return { id: `${category}-${getDailyIndex() + 1}`, category, title, description, emoji, duration };
}
function completedDays() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(stored) ? stored.filter((item) => item && typeof item.date === "string") : [];
  } catch { return []; }
}
function saveCompleted(days) { localStorage.setItem(STORAGE_KEY, JSON.stringify(days)); }
function isTodayCompleted() { return completedDays().some((item) => item.date === localDate()); }
function currentStreak() {
  const dates = [...new Set(completedDays().map((item) => item.date))].sort().reverse();
  if (!dates.length) return 0;
  const today = localDate();
  const yesterday = localDate(new Date(Date.now() - 86400000));
  if (dates[0] !== today && dates[0] !== yesterday) return 0;
  let count = 0;
  let cursor = new Date(`${dates[0]}T12:00:00`);
  for (const date of dates) {
    if (date === localDate(cursor)) { count++; cursor.setDate(cursor.getDate() - 1); } else break;
  }
  return count;
}
function week() {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  const all = completedDays();
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name, index) => {
    const date = new Date(monday); date.setDate(monday.getDate() + index);
    const key = localDate(date);
    return { name, date, number: date.getDate(), completed: all.some((item) => item.date === key), today: key === localDate() };
  });
}
function haptic(strength = 12) { if (navigator.vibrate) navigator.vibrate(strength); }
function route() { return location.hash.replace(/^#/, "") || "/"; }
function navigate(path) { location.hash = path; window.scrollTo({ top: 0, behavior: "instant" }); }
function escapeHtml(text) { return String(text).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" })[char]); }
function greeting() { const hour = new Date().getHours(); return hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening"; }

function home() {
  selectedCategory = null;
  const progress = week();
  const count = progress.filter((item) => item.completed).length;
  const done = isTodayCompleted();
  const streak = currentStreak();
  const quote = quotes[new Date().getDay() % quotes.length];
  const cards = Object.keys(categories).map((category) => challengeCard(category)).join("");
  app.innerHTML = `
    <div class="app-shell"><section class="page">
      <header class="home-hero"><i class="orb orb-a"></i><i class="orb orb-b"></i><i class="orb orb-c"></i><div class="hero-inner">
        <div class="hero-top"><div class="brand"><span class="logo-ring"><span class="logo-core">⚡</span></span>SparkUp</div>
          <div class="hero-actions"><button class="round-button" type="button" data-action="open-sounds" aria-label="Open relaxing sounds">${activeSoundId && soundPlayer && !soundPlayer.paused ? "🔊" : activeSoundId ? "🔇" : "🎵"}</button><span class="streak">🔥 <strong>${streak}</strong> ${streak === 1 ? "day" : "days"}</span></div>
        </div>
        <h1 class="greeting">${done ? "Well done today," : `Good ${greeting()},`}<span>${done ? "your spark is alive!" : "ready to spark?"}</span></h1>
        <p class="quote"><b>★</b><span class="quote-text">“${quote}”</span></p>
      </div></header>
      <main class="home-body">
        ${done ? `<div class="done-banner"><span class="done-check">✓</span><div><p class="done-title">Today's challenge done!</p><p class="done-sub">Come back tomorrow to keep your streak.</p></div><b>🔥${streak}</b></div>` : ""}
        <div class="section-row"><div><p class="eyebrow">TODAY ${new Date().toLocaleDateString("en-US", { weekday: "short" }).toUpperCase()}</p><h2 class="section-title">Pick Your Challenge</h2></div><button class="text-link" type="button" data-route="/select-passion">Browse all&nbsp; →</button></div>
        <div class="challenge-scroller" aria-label="Today's challenges">${cards}</div>
        <div class="section-row"><div><p class="eyebrow">TRACKER</p><h2 class="section-title">This Week</h2></div><span class="goal">${count >= 4 ? "🏆" : "🎯"} ${count}/7</span></div>
        ${weekCard(progress, count)}
        <div class="stats">
          ${statCard("📅", completedDays().length || "—", completedDays().length ? "Total Days" : "Start today!", "#2563EB", "#dbeafe")}
          ${statCard("🔥", streak || "—", streak ? "Streak" : "Day 1 awaits", "#F97316", "#ffedd5")}
          ${statCard("🏅", count || "—", count ? "This Week" : "Let's go!", "#0E7490", "#cffafe")}
        </div>
        <button class="primary-cta" type="button" data-route="/select-passion">${done ? "Try Another Passion" : "Choose Your Passion"}</button>
      </main>
    </section></div>${soundModalOpen ? soundModal() : ""}`;
}
function challengeCard(category) {
  const config = categories[category]; const item = getChallenge(category);
  return `<button type="button" class="challenge-card" data-category="${category}" aria-label="Start ${escapeHtml(item.title)}">
    <div class="card-top" style="background:${config.color}"><div class="cat-line"><span class="cat-icon">${config.emoji}</span>${config.label}</div><span class="card-emoji">${item.emoji}</span></div>
    <div class="card-bottom"><h3 class="card-title">${escapeHtml(item.title)}</h3><p class="card-desc">${escapeHtml(item.description)}</p><div class="card-footer"><span class="duration" style="color:${config.color};background:${config.bg}">⏱ ${item.duration}</span><span class="start-mini" style="background:${config.color}">Start</span></div></div>
  </button>`;
}
function statCard(emoji, number, label, color, background) { return `<div class="stat-card"><span class="stat-icon" style="background:${background}">${emoji}</span><strong class="stat-number" style="color:${color}">${number}</strong><span class="stat-label">${label}</span></div>`; }
function weekCard(items, count) {
  const note = count >= 4 ? "Weekly goal reached! Incredible work." : count === 0 ? "Start your first challenge to build your streak!" : `${4 - count} more ${4 - count === 1 ? "day" : "days"} to hit your 4-day goal`;
  return `<div class="week-card"><div class="week-row">${items.map((item) => `<div class="day ${item.completed ? "done" : ""} ${item.today ? "today" : ""}"><span class="day-circle">${item.completed ? "✓" : item.number}</span><span>${item.name}</span>${item.today ? "<i class=\"today-dot\"></i>" : "<i></i>"}</div>`).join("")}</div><div class="progress"><i style="width:${(count / 7) * 100}%"></i></div><p class="progress-note">${note}</p></div>`;
}

function passionSelect() {
  const cards = Object.entries(categories).map(([id, config]) => { const item = getChallenge(id); return `<button class="passion-card" type="button" data-category="${id}" style="--category:${config.color};--category-bg:${config.bg};--category-accent:${config.accent}"><span class="passion-icon-shell"><span class="passion-icon">${config.emoji}</span></span><span class="passion-copy"><span class="passion-eye">${config.subtitle.toUpperCase()}</span><strong class="passion-name">${config.label}</strong><span class="preview">${item.emoji} <b>${escapeHtml(item.title)}</b>&nbsp; ${item.duration}</span></span><span class="passion-arrow">›</span></button>`; }).join("");
  app.innerHTML = `<div class="app-shell"><section class="page"><main class="screen-content"><div class="topbar"><button class="back-button" type="button" data-route="/" aria-label="Back">←</button></div><header class="page-header"><p class="eyebrow">TODAY'S SPARK</p><h1 class="page-title">What fires<br>you up today?</h1><p class="page-subtitle">Each category has a hand-picked daily challenge.</p></header><div class="passion-list">${cards}</div><p class="refresh-note">Challenges refresh every day</p></main></section></div>`;
}

function challengeView() {
  if (!selectedCategory || !categories[selectedCategory]) { navigate("/select-passion"); return; }
  const config = categories[selectedCategory]; const item = getChallenge(selectedCategory); const done = isTodayCompleted();
  app.innerHTML = `<div class="app-shell"><section class="page"><main class="screen-content"><div class="topbar"><button class="back-button" type="button" data-route="/select-passion" aria-label="Back">←</button><span class="category-pill" style="background:${config.bg};color:${config.color}"><i class="category-dot"></i>${config.verb} — ${config.label}</span><span class="duration-top">⏱ ${item.duration}</span></div>
    <article class="challenge-detail"><div class="detail-band" style="background:${config.color}"><span>${item.emoji}</span></div><div class="detail-body"><h1 class="detail-title">${escapeHtml(item.title)}</h1><p class="detail-description">${escapeHtml(item.description)}</p><div class="tips"><span class="tip" style="background:${config.bg};color:${config.color}">⚡ Stay Present</span><span class="tip" style="background:${config.bg};color:${config.color}">❤️ Enjoy It</span><span class="tip" style="background:${config.bg};color:${config.color}">✓ No Judgment</span></div></div></article>
    ${done ? `<div class="success-card"><span class="success-check">✓</span><div><p class="success-title">Challenge Complete!</p><p class="success-sub">You're building something amazing.</p></div></div><div class="post-actions"><button class="outline-button" type="button" data-route="/">Home</button><button class="solid-button" type="button" style="background:${config.color}" data-route="/select-passion">Try Another</button></div>` : `<div class="challenge-action"><button class="complete-button" type="button" data-action="complete" style="background:${config.color}">✓&nbsp; Mark as Complete</button></div><p class="hint" style="color:${config.color}">Completing adds to your weekly streak</p>`}
  </main></section></div>`;
}

function downloadView() {
  const steps = [["📱", "Step 1", "Get Expo Go", "Download the free Expo Go app from the App Store (iPhone) or Google Play (Android).", "#7C3AED", "#F5F3FF"], ["☁️", "Step 2", "Publish SparkUp", "Click the ‘Publish’ button in Replit to deploy your app and get a shareable link.", "#2563EB", "#EEF2FF"], ["📷", "Step 3", "Scan the QR Code", "Open Expo Go and scan the QR code from your published app. SparkUp will open instantly.", "#0E7490", "#ECFEFF"], ["⚡", "Step 4", "Start Sparking!", "That's it! SparkUp runs on your phone. Complete daily challenges and build your streak.", "#F97316", "#FFF7ED"]];
  app.innerHTML = `<div class="app-shell"><section class="page"><main class="screen-content"><div class="topbar"><button class="back-button" type="button" data-route="/" aria-label="Back">←</button></div><header class="page-header download-header"><span class="header-icon">⇩</span><h1 class="page-title">Get the App</h1><p class="page-subtitle">Run SparkUp on your phone in 4 simple steps</p></header><div class="steps-card">${steps.map(([icon, badge, title, description, color, bg]) => `<div class="step"><div class="step-left"><span class="step-icon" style="background:${bg};color:${color}">${icon}</span><i class="connector"></i></div><div class="step-copy"><span class="step-badge" style="background:${bg};color:${color}">${badge}</span><h2 class="step-title">${title}</h2><p class="step-description">${description}</p></div></div>`).join("")}</div><section class="download-section"><h2>Download Expo Go</h2><a class="store-button" style="background:#f2f2f2" href="https://apps.apple.com/app/expo-go/id982107779" target="_blank" rel="noopener"><span class="store-icon" style="background:#000">●</span><span class="store-copy"><b>App Store</b><small>iPhone & iPad</small></span><span class="external">↗</span></a><a class="store-button" style="background:#e6f4ee" href="https://play.google.com/store/apps/details?id=host.exp.exponent" target="_blank" rel="noopener"><span class="store-icon" style="background:#00875a">▶</span><span class="store-copy"><b style="color:#00875a">Google Play</b><small>Android</small></span><span class="external">↗</span></a></section><p class="info-box"><span>ⓘ</span>Expo Go is free and lets you preview any Expo app instantly without going through an app store review. Perfect for testing SparkUp on your device!</p><button class="primary-cta" type="button" style="background:#2563EB" data-route="/">←&nbsp; Back to SparkUp</button></main></section></div>`;
}

function soundModal() {
  return `<div class="modal-backdrop" data-action="close-sounds"><section class="sound-sheet" role="dialog" aria-modal="true" aria-label="Relaxing sounds"><i class="handle"></i><h2 class="modal-title">Suoni Rilassanti</h2><p class="modal-sub">Scegli un suono di sottofondo per concentrarti</p><div class="sound-grid">${sounds.map(([id, label, emoji]) => `<button type="button" class="sound-choice ${id === activeSoundId ? "active" : ""}" data-sound="${id}"><span>${emoji}</span><b>${label}</b>${id === activeSoundId ? `<i>${soundPlayer && !soundPlayer.paused ? "● in riproduzione" : "⏸ in pausa"}</i>` : ""}</button>`).join("")}</div>${activeSoundId ? `<div class="sound-controls"><button type="button" class="sound-control" data-action="toggle-sound">${soundPlayer && !soundPlayer.paused ? "⏸ Pausa" : "▶ Riproduci"}</button><button type="button" class="sound-control sound-stop" data-action="stop-sound">Ferma tutto</button></div>` : ""}<button type="button" class="modal-close" data-action="close-sounds">Chiudi</button></section></div>`;
}

function openSound(id) {
  const definition = sounds.find(([soundId]) => soundId === id); if (!definition) return;
  if (activeSoundId === id && soundPlayer && !soundPlayer.paused) { soundPlayer.pause(); home(); return; }
  if (soundPlayer) { soundPlayer.pause(); soundPlayer.currentTime = 0; }
  activeSoundId = id; soundPlayer = new Audio(definition[3]); soundPlayer.loop = true; soundPlayer.volume = .38;
  soundPlayer.play().catch(() => {}); home();
}
function toggleSound() { if (!soundPlayer && activeSoundId) openSound(activeSoundId); else if (soundPlayer.paused) soundPlayer.play().catch(() => {}); else soundPlayer.pause(); home(); }
function stopSound() { if (soundPlayer) { soundPlayer.pause(); soundPlayer.currentTime = 0; } soundPlayer = null; activeSoundId = null; soundModalOpen = false; home(); }
function markComplete() {
  if (!selectedCategory) return; haptic(25); const item = getChallenge(selectedCategory); const today = localDate(); const updated = [...completedDays().filter((entry) => entry.date !== today), { date: today, category: selectedCategory, challengeId: item.id }]; saveCompleted(updated); challengeView();
}

function render() {
  soundModalOpen = false;
  const current = route();
  if (current === "/select-passion") passionSelect(); else if (current === "/challenge") challengeView(); else if (current === "/download") downloadView(); else home();
}
app.addEventListener("click", (event) => {
  const target = event.target.closest("button, [data-action]"); if (!target) return;
  const path = target.dataset.route; if (path) { haptic(); navigate(path); return; }
  const category = target.dataset.category; if (category) { selectedCategory = category; haptic(18); navigate("/challenge"); return; }
  const sound = target.dataset.sound; if (sound) { openSound(sound); return; }
  const action = target.dataset.action;
  if (action === "close-sounds" && target.classList.contains("modal-backdrop") && event.target !== target) return;
  if (action === "complete") markComplete();
  if (action === "open-sounds") { soundModalOpen = true; home(); }
  if (action === "close-sounds") { soundModalOpen = false; home(); }
  if (action === "toggle-sound") toggleSound();
  if (action === "stop-sound") stopSound();
});
window.addEventListener("hashchange", render);
render();
