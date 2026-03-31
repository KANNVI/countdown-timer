// ============================================================
//  Countdown Timer — script.js
// ============================================================

// ── State ────────────────────────────────────────────────────
let targetDate   = null;
let startDate    = null;
let timerInterval = null;

// Previous values (used to detect change → trigger tick animation)
let prevDays    = -1;
let prevHours   = -1;
let prevMinutes = -1;
let prevSeconds = -1;

// ── Helpers ──────────────────────────────────────────────────

/** Zero-pad a number to 2 digits */
const pad = n => String(Math.max(0, n)).padStart(2, '0');

/** Format a Date object into a readable string */
function formatDate(d) {
  return d.toLocaleString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long',
    day: 'numeric', hour: '2-digit', minute: '2-digit'
  });
}

// ── DOM Refs ─────────────────────────────────────────────────
const elDays          = document.getElementById('days');
const elHours         = document.getElementById('hours');
const elMinutes       = document.getElementById('minutes');
const elSeconds       = document.getElementById('seconds');
const elProgressFill  = document.getElementById('progress-fill');
const elProgressPct   = document.getElementById('progress-pct');
const elGrid          = document.getElementById('countdown-grid');
const elProgressWrap  = document.getElementById('progress-wrap');
const elFinished      = document.getElementById('finished-banner');
const elEventLabel    = document.getElementById('event-label');
const elEventHeading  = document.getElementById('event-heading');
const elEventDate     = document.getElementById('event-date-display');

// ── Particle Spawner ─────────────────────────────────────────
(function spawnParticles() {
  const container = document.getElementById('particles');
  const colors = ['#e8ff47', '#ff4f7b', '#7b5fff', '#47ffe8'];

  for (let i = 0; i < 22; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const size = Math.random() * 4 + 2;
    p.style.cssText = `
      width:  ${size}px;
      height: ${size}px;
      left:   ${Math.random() * 100}%;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      animation-duration: ${8 + Math.random() * 14}s;
      animation-delay:    ${Math.random() * 12}s;
    `;
    container.appendChild(p);
  }
})();

// ── Pre-fill: default date = 7 days from now ─────────────────
(function prefill() {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  d.setHours(0, 0, 0, 0);
  document.getElementById('input-date').value = d.toISOString().slice(0, 16);
  document.getElementById('input-name').value = 'New Year 2027';
})();

// ── Apply Config ─────────────────────────────────────────────
function applyConfig() {
  const name  = document.getElementById('input-name').value.trim();
  const dateV = document.getElementById('input-date').value;

  if (!dateV) {
    alert('Please choose a target date & time.');
    return;
  }

  targetDate = new Date(dateV);
  if (isNaN(targetDate.getTime())) {
    alert('Invalid date — please try again.');
    return;
  }

  startDate = new Date();

  // ── Update heading ─────────────────────────────────────────
  elEventLabel.textContent = 'Counting Down To';

  const displayName = name || 'Countdown';
  const words = displayName.split(' ');
  if (words.length > 1) {
    const first = words.slice(0, -1).join(' ');
    const last  = words[words.length - 1];
    elEventHeading.innerHTML = `${first} <span>${last}</span>`;
  } else {
    elEventHeading.innerHTML = `<span>${displayName}</span>`;
  }

  elEventDate.textContent = formatDate(targetDate);

  // Reset UI
  elFinished.style.display    = 'none';
  elGrid.style.display        = 'grid';
  elProgressWrap.style.display = 'block';

  // Reset prev values so first tick triggers animation
  prevDays = prevHours = prevMinutes = prevSeconds = -1;

  // Clear any existing interval and start fresh
  if (timerInterval) clearInterval(timerInterval);
  tick();
  timerInterval = setInterval(tick, 1000);
}

// ── Core Tick ─────────────────────────────────────────────────
function tick() {
  const now  = new Date();
  const diff = targetDate - now;   // milliseconds remaining

  if (diff <= 0) {
    // ── Timer finished ──────────────────────────────────────
    clearInterval(timerInterval);

    setUnit(elDays,    0, 'card-days',    prevDays);
    setUnit(elHours,   0, 'card-hours',   prevHours);
    setUnit(elMinutes, 0, 'card-minutes', prevMinutes);
    setUnit(elSeconds, 0, 'card-seconds', prevSeconds);

    elProgressFill.style.width  = '100%';
    elProgressPct.textContent   = '100%';

    elGrid.style.display         = 'none';
    elProgressWrap.style.display = 'none';
    elFinished.style.display     = 'block';

    launchConfetti();
    return;
  }

  // ── Calculate units ────────────────────────────────────────
  const totalSec = Math.floor(diff / 1000);
  const d = Math.floor(totalSec / 86400);
  const h = Math.floor((totalSec % 86400) / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;

  setUnit(elDays,    d, 'card-days',    prevDays);
  setUnit(elHours,   h, 'card-hours',   prevHours);
  setUnit(elMinutes, m, 'card-minutes', prevMinutes);
  setUnit(elSeconds, s, 'card-seconds', prevSeconds);

  prevDays    = d;
  prevHours   = h;
  prevMinutes = m;
  prevSeconds = s;

  // ── Progress bar ───────────────────────────────────────────
  const totalDuration = targetDate - startDate;
  const elapsed       = now - startDate;
  const pct           = Math.min(100, Math.max(0, (elapsed / totalDuration) * 100));

  elProgressFill.style.width = pct + '%';
  elProgressPct.textContent  = pct.toFixed(1) + '%';
}

// ── Set a unit's display + trigger animation if changed ───────
function setUnit(el, value, cardId, prevValue) {
  el.textContent = pad(value);

  if (prevValue !== value) {
    const card = document.getElementById(cardId);
    card.classList.add('tick');
    setTimeout(() => card.classList.remove('tick'), 400);
  }
}

// ── Confetti Burst ────────────────────────────────────────────
function launchConfetti() {
  const colors = ['#e8ff47', '#ff4f7b', '#7b5fff', '#47ffe8', '#ffb347', '#ffffff'];

  for (let i = 0; i < 60; i++) {
    const p = document.createElement('div');
    const size  = 4 + Math.random() * 6;
    const isRound = Math.random() > 0.5;

    p.style.cssText = `
      position:     fixed;
      width:        ${size}px;
      height:       ${size}px;
      background:   ${colors[Math.floor(Math.random() * colors.length)]};
      border-radius:${isRound ? '50%' : '2px'};
      left:         ${Math.random() * 100}vw;
      top:          ${Math.random() * 100}vh;
      animation:    confettiFall ${1.5 + Math.random() * 2}s ease forwards;
      pointer-events: none;
      z-index:      999;
    `;
    document.body.appendChild(p);
    setTimeout(() => p.remove(), 3500);
  }
}