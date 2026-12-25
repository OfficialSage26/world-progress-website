// The app's time math (lib/progress.dart), so the page and the app always
// agree, plus the two settings the previews share: accent color and showDate.
(function () {
  "use strict";

  const MONTHS = [
    "January", "February", "March", "April", "May", "June", "July",
    "August", "September", "October", "November", "December",
  ];

  // The app's accent colors, all equally light.
  const ACCENTS = [
    { name: "Sage", hex: "#4c8466" },
    { name: "Blue", hex: "#4b7da7" },
    { name: "Plum", hex: "#836fa6" },
    { name: "Ochre", hex: "#9a712b" },
    { name: "Rose", hex: "#ab6378" },
    { name: "Clay", hex: "#b1634f" },
  ];

  // Start and end of the day, week (from Monday), month or year around `now`.
  function span(scale, now) {
    const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
    if (scale === "day") return [new Date(y, m, d), new Date(y, m, d + 1)];
    if (scale === "week") {
      const monday = d - ((now.getDay() + 6) % 7);
      return [new Date(y, m, monday), new Date(y, m, monday + 7)];
    }
    if (scale === "month") return [new Date(y, m, 1), new Date(y, m + 1, 1)];
    return [new Date(y, 0, 1), new Date(y + 1, 0, 1)];
  }

  const share = (start, end, now) =>
    Math.min(1, Math.max(0, (now - start) / (end - start)));

  // How much of the period has passed, from 0 to 1.
  const fraction = (scale, now) => share(...span(scale, now), now);

  // The same for one month of this year (0 is January).
  const monthFraction = (month, now) =>
    share(new Date(now.getFullYear(), month, 1), new Date(now.getFullYear(), month + 1, 1), now);

  // "98.19", without the percent sign.
  const percentText = (f) => (f * 100).toFixed(2);

  // The two largest units, as in the app: "8d 5h", "5h 12m" or "12m".
  function timeLeftText(end, now) {
    const minutes = Math.max(0, Math.floor((end - now) / 60000));
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor(minutes / 60) % 24;
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${minutes % 60}m`;
    return `${minutes}m`;
  }

  const leftText = (scale, now) => timeLeftText(span(scale, now)[1], now);

  // Calls draw(now) right away and again every second.
  const draws = [];
  function onTick(draw) {
    draws.push(draw);
    draw(new Date());
  }
  function tick() {
    const now = new Date();
    draws.forEach((draw) => draw(now));
    setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  setTimeout(tick, 1000 - (Date.now() % 1000));
  // Hidden tabs are slowed down by the browser, so catch up on return.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) draws.forEach((draw) => draw(new Date()));
  });

  // What the visitor picked in the app preview. `changed(state)` runs right
  // away and after every change. The accent is also the CSS variable --accent.
  const state = { accent: ACCENTS[0].hex, showDate: true };
  const listeners = [];
  function onState(changed) {
    listeners.push(changed);
    changed(state);
  }
  function setState(changes) {
    Object.assign(state, changes);
    document.documentElement.style.setProperty("--accent", state.accent);
    listeners.forEach((changed) => changed(state));
  }

  window.WorldProgress = {
    MONTHS, ACCENTS, span, fraction, monthFraction, percentText,
    timeLeftText, leftText, onTick, onState, setState,
  };
})();
