# Home launcher

A stacked-card home screen modelled on the screen recording in the parent folder.
Plain HTML/CSS/JS, no build step.

## Run

```bash
python3 ~/Desktop/Projects/Claude/home-app/serve.py
```

Then open http://localhost:5174. (Double-clicking `index.html` also works.)

## Use

- Click a card: it slides up out of the stack and a panel beside it says what the app
  does (headline, short description, value bullets). Close it with ×, `Esc` or a click
  on empty space.
- Click it again, or press **Open app** in the panel: it squares up to you, expands to fill the page, and opens the app inside this page.
- Inside an app, move the pointer to the top centre of the screen to reveal the bar:
  Home (back to the stack, app stays loaded), Reload, New tab, Close (back and unload).
  The browser's Back button also returns home, and Forward reopens the app.
- Click empty space or press `Esc` to put it back.
- Press and hold a card (about a third of a second): it lifts off the stack. Drag along the
  stack and the other cards slide aside; release to drop. `Esc` mid-drag cancels.
  Keyboard: `Option`/`Alt` + `←`/`→` moves the focused card.
  The order is remembered in this browser; `config.js` stays the default order.
- Keyboard: `Tab` into the stack, `←`/`→` to move, `Enter` to pull out, then `Enter` to open.

## Change what a slide opens

Edit `config.js`. Each entry in `slides` is one card, front (left) to back (right):

```js
{ name: "Atlas", url: "https://atlas.example.com", icon: "atlas", scene: "atlas" }
```

- `url` — the address the second click opens. `""` keeps the card inert.
- `icon` — `atlas`, `lotus`, `sesame`, `twilight`, or an image path such as `icons/atlas.png`.
- `image` — the card's photo (any jpg/png path). Leave it out to fall back to a painted scene.
- `scene` — painted fallback look (see `scenes.js`).
- `openIn` (top level) — `"frame"` (default, in-page with the home bar), `"same-tab"` or `"new-tab"`.

Placeholder cards are entries with only an `image` (and `scene`); add `name`, `url` and `icon` to turn one into an app.

## Change what a panel says

Edit `tools.config.js`. Entries are keyed by the card's `name` in `config.js`:
`title`, `headline`, `description`, `value` (a list) and `flagship`. The flagship card
(Roster App) gets the gold edge and FLAGSHIP badge and always sits first among the apps.

## Motion notes

- Only `transform` and `opacity` animate.
- Cards use a 2D skew + scale (not 3D perspective) so overlap order is always exact.
- `prefers-reduced-motion: reduce` turns off the drift and travel; selection still shows and opening goes straight to the link.

## Photo credits

Card photos in `images/` are from Unsplash and used under the Unsplash License
(free to use, no attribution required). Replace any of them with your own by
dropping a file into `images/` and pointing the slide's `image` at it.

## Apps inside the page

Apps load in a full-page frame. Because they live on other sites, browsers keep
their sign-in and storage separate from visiting the app directly, so you may
need to sign in once inside the launcher. Use **New tab** in the bar to open the
app on its own. An app that forbids framing would need `openIn: "same-tab"`.
