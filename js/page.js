// The large live number at the top of the page, and the footer line.
(function () {
  "use strict";

  const W = window.WorldProgress;
  const $ = (id) => document.getElementById(id);
  const opened = new Date();

  const slices = W.MONTHS.map((name) => {
    const slice = document.createElement("i");
    const letter = document.createElement("span");
    letter.textContent = name[0];
    $("hero-bar").append(slice);
    $("hero-months").append(letter);
    return { slice, letter };
  });

  // The two largest units are in the app. Here the seconds run along too.
  function longLeft(now) {
    const seconds = Math.max(0, Math.floor((W.span("year", now)[1] - now) / 1000));
    const pad = (n) => String(n).padStart(2, "0");
    return `${Math.floor(seconds / 86400)}d ${pad(Math.floor(seconds / 3600) % 24)}h ` +
      `${pad(Math.floor(seconds / 60) % 60)}m ${pad(seconds % 60)}s`;
  }

  W.onTick((now) => {
    const year = now.getFullYear();
    const percent = W.percentText(W.fraction("year", now));

    $("hero-number").textContent = percent;
    $("hero-year").textContent = year;
    $("hero-left").textContent = longLeft(now);
    $("hero-spoken").textContent = `${percent}% of ${year} has passed`;
    $("footer-year").textContent = year;

    const [start, end] = W.span("year", now);
    $("footer-share").textContent = (((now - opened) / (end - start)) * 100).toFixed(7);

    slices.forEach(({ slice, letter }, month) => {
      slice.style.setProperty("--part", W.monthFraction(month, now));
      letter.classList.toggle("is-now", month === now.getMonth());
    });
  });
})();
