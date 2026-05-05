/* =========================================================
   Jewish Music — Final Project
   Simple scale preview using the Web Audio API + pill highlight.
   To edit a scale, change data-notes / data-frequencies in
   the HTML on each .scale-card.
   ========================================================= */

(function () {
  // One shared AudioContext, created on first click (browsers require a user gesture).
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    return audioCtx;
  }

  // Play a single note for `duration` seconds with a soft envelope.
  function playNote(freq, when, duration) {
    const ctx = getAudioCtx();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle"; // gentle, woody tone
    osc.frequency.value = freq;

    // soft attack / release so the notes don't click
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(0.18, when + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    osc.connect(gain).connect(ctx.destination);
    osc.start(when);
    osc.stop(when + duration + 0.05);
  }

  // Highlight a single pill, then clear it after `holdMs`.
  function highlightPill(pill, holdMs) {
    pill.classList.add("active");
    setTimeout(function () {
      pill.classList.remove("active");
    }, holdMs);
  }

  // Wire up every .scale-card on the page.
  const cards = document.querySelectorAll(".scale-card");
  cards.forEach(function (card) {
    const btn = card.querySelector(".preview-btn");
    const pills = card.querySelectorAll(".note-pill");
    const freqAttr = card.getAttribute("data-frequencies") || "";
    const freqs = freqAttr.split(",").map(function (s) { return parseFloat(s.trim()); });

    if (!btn) return;

    btn.addEventListener("click", function () {
      const ctx = getAudioCtx();

      // step length per note
      const stepSec = 0.42;
      const noteSec = 0.38;
      const stepMs  = stepSec * 1000;

      btn.disabled = true;

      // schedule audio + matching visual highlight per pill
      pills.forEach(function (pill, i) {
        const freq = freqs[i];
        const startSec = (ctx ? ctx.currentTime : 0) + i * stepSec;

        if (ctx && !isNaN(freq)) {
          playNote(freq, startSec, noteSec);
        }

        setTimeout(function () {
          highlightPill(pill, stepMs - 30);
        }, i * stepMs);
      });

      // re-enable after the scale finishes
      setTimeout(function () {
        btn.disabled = false;
      }, pills.length * stepMs + 100);
    });
  });
})();
