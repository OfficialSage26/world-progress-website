# World Progress website

The landing page for World Progress, a small Android app that shows how much of
your day, week, month and year has passed. The app itself is on this repo's
[releases page](https://github.com/OfficialSage26/world-progress-website/releases/latest).

Everything on the page is live and drawn in the browser. There are no
libraries, no trackers and no build step.

## Files

- `index.html`: the page and its text
- `css/base.css`: colors, type and the 12-month bar, the same as in the app
- `css/page.css`: the layout
- `js/time.js`: the time math, copied from the app
- `js/page.js`: the large number at the top
- `js/phone.js`, `css/phone.css`: the working copy of the app's screen
- `js/widgets.js`, `css/widgets.css`: the home screen widgets
- `assets/`: icon and favicon

## See it on your computer

Open `index.html` in a browser.

## Publish

GitHub Pages shows whatever is on `main`.
