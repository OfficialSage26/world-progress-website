// A live copy of the app's screen (lib/main.dart), drawn inside <div id="phone">.
(function () {
  "use strict";

  const {
    MONTHS, ACCENTS, span, fraction, monthFraction, percentText, leftText,
    onTick, onState, setState,
  } = window.WorldProgress;

  // The moving figures are hidden from screen readers, which get the same as a
  // sentence in .phone-spoken.
  const row = (kind) => `
    <div class="phone-row phone-${kind}">
      <span class="phone-spoken"></span>
      <div aria-hidden="true">
        <div class="phone-line">
          <span class="phone-label"></span>
          <span class="phone-value figure"></span>
        </div>
        <div class="phone-bar"></div>
      </div>
    </div>`;

  const phone = document.getElementById("phone");
  phone.classList.add("phone-frame");
  phone.innerHTML = `
    <div class="phone-header">
      <span class="phone-date figure"></span>
      <div class="phone-options" role="group" aria-label="Time passed or left">
        <button type="button" class="phone-button phone-option" aria-pressed="true"><span>Passed</span></button>
        <button type="button" class="phone-button phone-option" aria-pressed="false"><span>Left</span></button>
      </div>
    </div>

    <div class="phone-year">
      <span class="phone-spoken"></span>
      <div aria-hidden="true">
        <div class="phone-figure figure"><span></span><span></span><span></span><span></span></div>
        <div class="phone-caption"></div>
        <div class="year-bar">${"<i></i>".repeat(12)}</div>
        <div class="phone-months">${MONTHS.map((name) => `<span>${name[0]}</span>`).join("")}</div>
      </div>
    </div>

    ${row("day")}
    ${row("week")}
    ${row("month")}

    <div class="phone-heading">Countdowns</div>
    ${row("countdown")}

    <div class="phone-heading">Appearance</div>
    <div class="phone-colors" role="group" aria-label="Accent color">
      ${ACCENTS.map(({ name, hex }) => `
        <button type="button" class="phone-button phone-color" aria-label="${name}" style="--phone-color: ${hex}"></button>`).join("")}
    </div>
    <button type="button" class="phone-button phone-setting" role="switch">
      <span>Date and time on the bar widget</span>
      <span class="phone-switch"></span>
    </button>`;

  const find = (selector) => phone.querySelector(selector);
  const findAll = (selector) => [...phone.querySelectorAll(selector)];

  const date = find(".phone-date");
  const options = findAll(".phone-option");
  const yearSpoken = find(".phone-year .phone-spoken");
  const figure = findAll(".phone-figure span");
  const caption = find(".phone-caption");
  const slices = findAll(".year-bar i");
  const letters = findAll(".phone-months span");
  const colors = findAll(".phone-color");
  const dateSwitch = find(".phone-setting");

  const rows = {};
  for (const kind of ["day", "week", "month", "countdown"]) {
    const part = (name) => find(`.phone-${kind} .phone-${name}`);
    rows[kind] = {
      spoken: part("spoken"), label: part("label"), value: part("value"), bar: part("bar"),
    };
  }

  const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" });
  const timeFormat = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });

  let showLeft = false;

  // Leaves unchanged text alone, so a selection or reading position survives.
  function write(element, text) {
    if (element.textContent !== text) element.textContent = text;
  }

  function drawRow(kind, label, value, part, spoken) {
    const { spoken: sentence, label: name, value: number, bar } = rows[kind];
    write(name, label);
    write(number, value);
    write(sentence, spoken);
    bar.style.setProperty("--part", part);
  }

  function draw(now) {
    const year = now.getFullYear();
    const month = now.getMonth();
    const textFor = (scale) =>
      showLeft ? leftText(scale, now) : `${percentText(fraction(scale, now))}%`;

    write(date, `${dateFormat.format(now)} at ${timeFormat.format(now)}`);

    // Numbers and units take turns: "98.19", "%" or "6", "d ", "9", "h".
    const yearText = textFor("year");
    const pieces = yearText.match(/[\d.]+|[^\d.]+/g);
    figure.forEach((element, i) => write(element, pieces[i] || ""));
    const yearLine = showLeft ? `left in ${year}` : `of ${year} has passed`;
    write(caption, yearLine);
    write(yearSpoken, `${yearText} ${yearLine}`);
    slices.forEach((slice, i) => slice.style.setProperty("--part", monthFraction(i, now)));
    letters.forEach((letter, i) => letter.classList.toggle("phone-current", i === month));

    const drawPeriod = (scale, label, period) => {
      const text = textFor(scale);
      drawRow(
        scale, label, showLeft ? `${text} left` : text, fraction(scale, now),
        showLeft ? `${text} left ${period}` : `${text} of ${period} has passed`,
      );
    };
    drawPeriod("day", "Today", "today");
    drawPeriod("week", "This week", "this week");
    drawPeriod("month", MONTHS[month], "this month");

    // The app fills this bar from the day the countdown was added. Here that is
    // October 1, or January 1 when October is still to come.
    const [january, newYear] = span("year", now);
    const added = month < 9 ? january : new Date(year, 9, 1);
    const newYearLeft = `${leftText("year", now)} left`;
    drawRow(
      "countdown", "New Year", newYearLeft, (now - added) / (newYear - added),
      `${newYearLeft} until New Year`,
    );
  }

  options.forEach((option, i) => option.addEventListener("click", () => {
    showLeft = i === 1;
    options.forEach((other) => other.setAttribute("aria-pressed", other === option));
    draw(new Date());
  }));

  let showDate;
  colors.forEach((color, i) =>
    color.addEventListener("click", () => setState({ accent: ACCENTS[i].hex })));
  dateSwitch.addEventListener("click", () => setState({ showDate: !showDate }));

  onState((state) => {
    showDate = state.showDate;
    dateSwitch.setAttribute("aria-checked", showDate);
    colors.forEach((color, i) =>
      color.setAttribute("aria-pressed", ACCENTS[i].hex === state.accent));
  });
  onTick(draw);
})();
