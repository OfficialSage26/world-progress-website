// Live copies of the app's Android widgets, on a quiet home screen.
(function () {
  "use strict";

  const W = window.WorldProgress;
  const root = document.getElementById("widgets");
  if (!root) return;

  // The ring as in YearShapes.kt: 512 units wide, one dash per month with a
  // 12 unit gap between them. It starts half a gap (1.4324 degrees) past
  // 12 o'clock.
  const MONTH = (2 * Math.PI * 240) / 12;
  const SLICE = MONTH - 12;
  const circle = (name) =>
    `<circle class="widget-ring-${name}" cx="256" cy="256" r="240" transform="rotate(-88.5676 256 256)"/>`;

  const percent = '<span class="widget-percent figure"></span>';
  const year = '<span class="widget-year"></span>';
  const date = '<span class="widget-date"></span>';
  const bar = `<div class="year-bar widget-bar">${"<i></i>".repeat(12)}</div>`;
  const tall = (top) =>
    `<div class="widget-row">${top}</div>` +
    `<div class="widget-figure">${percent}<span class="widget-unit">%</span></div>${bar}`;

  // Each widget is one picture to a screen reader, described by its label.
  const card = (shape, name, inside) =>
    `<div class="widget-card widget-${shape}" role="img" data-name="${name}">` +
    `<div class="widget-face" aria-hidden="true">${inside}</div></div>`;

  root.innerHTML =
    '<div class="widget-screen">' +
    card("ring", "Ring widget",
      `<svg class="widget-ring-picture" viewBox="0 0 512 512">${circle("track")}${circle("fill")}</svg>` +
      `<div class="widget-ring-text"><div>${percent}<span class="widget-unit">%</span></div>${year}</div>`) +
    card("square", "Square bar widget", tall(year)) +
    card("wide", "Wide bar widget", tall(year + date)) +
    card("strip", "Strip widget",
      `<div class="widget-row"><span>${percent}% of ${year}</span>${date}</div>${bar}`) +
    "</div>";

  const all = (selector) => [...root.querySelectorAll(selector)];
  const screen = all(".widget-screen")[0];
  const cards = all(".widget-card");
  const percents = all(".widget-percent");
  const years = all(".widget-year");
  const dates = all(".widget-date");
  const bars = all(".widget-bar").map((node) => [...node.children]);
  const ringFill = all(".widget-ring-fill")[0];

  const write = (nodes, text) => nodes.forEach((node) => {
    if (node.textContent !== text) node.textContent = text;
  });

  W.onTick((now) => {
    const yearText = String(now.getFullYear());
    const percentText = W.percentText(W.fraction("year", now));
    const parts = W.MONTHS.map((_, month) => W.monthFraction(month, now));

    write(percents, percentText);
    write(years, yearText);
    // No fixed locale: the browser's own language and 12 or 24-hour clock.
    write(dates, new Intl.DateTimeFormat(undefined, {
      month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
    }).format(now));
    cards.forEach((node) => {
      const label = `${node.dataset.name}: ${percentText}% of ${yearText} has passed`;
      if (node.getAttribute("aria-label") !== label) node.setAttribute("aria-label", label);
    });

    // "100.00" is one digit longer than usual and gets a smaller size.
    screen.classList.toggle("widget-long", percentText.length > 5);

    bars.forEach((slices) => slices.forEach((slice, month) => {
      slice.style.setProperty("--part", parts[month]);
    }));
    // For each month: how much is filled, then the rest of it and the gap.
    ringFill.setAttribute("stroke-dasharray", parts
      .map((part) => `${(SLICE * part).toFixed(3)} ${(MONTH - SLICE * part).toFixed(3)}`)
      .join(" "));
  });

  W.onState((state) => dates.forEach((node) => { node.hidden = !state.showDate; }));
})();
