(() => {
  "use strict";

  const config = window.HOME_CONFIG || { slides: [] };
  // Panel wording per app (tools.config.js), keyed by the card's name.
  const TOOLS = window.TOOLS_CONFIG || {};
  const toolFor = (s) => (s && s.name && TOOLS[s.name]) || null;
  const isFlagship = (s) => Boolean(toolFor(s)?.flagship);

  // A slide's identity survives config edits: its name, else its photo/link.
  const slideKey = (s) => s.name || s.image || s.url || s.scene || "";
  // v2 (2026-12-02): new default order, so earlier drag-arranged orders start fresh.
  const ORDER_KEY = "home-launcher:order:v2";

  // Apply the order the user arranged by dragging (kept in this browser only).
  function applySavedOrder(list) {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(ORDER_KEY) || "null"); } catch { saved = null; }
    if (!Array.isArray(saved)) return list.slice();
    const rank = new Map(saved.map((k, i) => [k, i]));
    // Known slides follow the saved order. A new slide slots in just before the
    // next known slide in config.js, or at the end; a new flagship goes first.
    const rankOf = (i) => {
      const k = slideKey(list[i]);
      if (rank.has(k)) return rank.get(k);
      if (isFlagship(list[i])) {
        // A new flagship goes in front of every app the user has already arranged.
        const firstApp = Math.min(...list.filter((s) => s.name && rank.has(slideKey(s))).map((s) => rank.get(slideKey(s))));
        if (Number.isFinite(firstApp)) return firstApp - 0.5;
      }
      for (let j = i + 1; j < list.length; j++) {
        const kj = slideKey(list[j]);
        if (rank.has(kj)) return rank.get(kj) - 1 + (i + 1) / (list.length + 1);
      }
      return saved.length + i;
    };
    return list
      .map((s, i) => ({ s, i, r: rankOf(i) }))
      .sort((a, b) => a.r - b.r)
      .map((x) => x.s);
  }
  const slides = applySavedOrder(config.slides);

  const stage = document.getElementById("stage");
  const stack = document.getElementById("stack");
  const opener = document.getElementById("opener");
  const live = document.getElementById("live");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ---------- Built-in icons (swap for an image path in config.js) ---------- */
  const ICONS = {
    atlas:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3Z"/></svg>',
    lotus:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 19c-2.8-1.6-4-4.4-4-7.2 0-2.4 1.5-4.8 4-6.8 2.5 2 4 4.4 4 6.8 0 2.8-1.2 5.6-4 7.2Z"/><path d="M12 19c-4.6.2-8-2.2-9-6.4 2.2-.6 4.2-.4 5.6.4M12 19c4.6.2 8-2.2 9-6.4-2.2-.6-4.2-.4-5.6.4"/></svg>',
    sesame:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M5 21V10a7 7 0 0 1 14 0v11Z"/><circle cx="12" cy="11.5" r="2.2"/><path d="M12 13.7V17"/></svg>',
    twilight:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M19.5 14.6A8 8 0 1 1 9.4 4.5a6.4 6.4 0 0 0 10.1 10.1Z"/><path d="M17 3.5v3M15.5 5h3" stroke-linecap="round"/></svg>',
    roster:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.6 2.2M9.5 2.8h5"/></svg>',
    vendor:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/></svg>',
    orbit:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="2.6"/><ellipse cx="12" cy="12" rx="9.5" ry="4.2" transform="rotate(-25 12 12)"/><circle cx="19.6" cy="8.2" r="1.1" fill="currentColor" stroke="none"/></svg>',
    kilo:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H6.5A1.5 1.5 0 0 0 5 6.5v13A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-13A1.5 1.5 0 0 0 17.5 5H15"/><path d="M9 4h6v3H9zM8.5 12h7M8.5 16h5"/></svg>',
    verdi:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 4v4a4 4 0 0 0 4 4h2M18 4v4a4 4 0 0 1-4 4h-2v8"/><path d="m9 17 3 3 3-3"/></svg>',
  };

  const iconMarkup = (icon, name) => {
    if (!icon) return "";
    if (ICONS[icon]) return ICONS[icon];
    const img = document.createElement("img");
    img.src = icon;
    img.alt = "";
    img.decoding = "async";
    img.dataset.name = name;
    return img.outerHTML;
  };

  const isApp = (s) => Boolean(s.name);

  /* ---------- Build the stack ---------- */
  const slots = slides.map((s, i) => {
    const li = document.createElement("li");
    li.className = "slot";
    li.style.setProperty("--i", i);

    const float = document.createElement("div");
    float.className = "float";

    const card = document.createElement("button");
    card.type = "button";
    card.className = `card scene-${s.scene || "mist"}`;
    card.dataset.index = i;
    card.tabIndex = -1;
    card.setAttribute(
      "aria-label",
      isApp(s) ? `${s.name}${isFlagship(s) ? ", flagship" : ""}` : `Empty slot ${i + 1}, no link yet`
    );

    if (isApp(s)) {
      if (toolFor(s)) {
        card.setAttribute("aria-haspopup", "dialog");
        card.setAttribute("aria-controls", "toolPanel");
        card.setAttribute("aria-expanded", "false");
      }
      card.classList.toggle("is-flagship", isFlagship(s));
      card.innerHTML = `
        <span class="go" aria-hidden="true">Open ↗</span>
        <span class="label">
          <span class="icon" aria-hidden="true">${iconMarkup(s.icon, s.name)}</span>
          <span class="name${s.name.length > 12 ? " is-long" : ""}">${escapeHtml(s.name)}</span>
        </span>`;
    }

    // Artwork: your own photo if config gives one, otherwise a painted scene.
    if (s.scene === "blank") {
      // Plain placeholder: no artwork, just the tile colour (styles.css .scene-blank).
    } else if (s.image) {
      const img = document.createElement("img");
      img.className = "art";
      img.src = s.image;
      img.alt = "";
      img.decoding = "async";
      card.prepend(img);
    } else if (window.paintScene) {
      const cv = document.createElement("canvas");
      cv.className = "art";
      cv.setAttribute("aria-hidden", "true");
      window.paintScene(cv, s.scene || "mist");
      card.prepend(cv);
    }
    card.classList.toggle("is-app", isApp(s));
    // Brand toning: wash the photo in the app's accent and fade it into its base colour.
    if (s.color || s.base) {
      card.style.setProperty("--accent", s.color || s.base);
      card.style.setProperty("--base", s.base || s.color);
      card.classList.add("is-branded");
      if (s.theme === "light") card.classList.add("is-light");
      card.querySelector(".art")?.insertAdjacentHTML("afterend", '<span class="tone" aria-hidden="true"></span><span class="shade" aria-hidden="true"></span>');
    }

    float.appendChild(card);
    li.appendChild(float);
    stack.appendChild(li);
    return { li, card, data: s };
  });

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  /* ---------- State ---------- */
  let selected = -1;
  let focusIndex = Math.max(0, slides.findIndex(isApp));
  let opening = false;

  /* ---------- Layout ----------
     Cards sit along a diagonal that climbs to the right and recedes in depth,
     each turned slightly toward the viewer, so front cards overlap the next. */
  function metrics() {
    const w = slots[0]?.li.offsetWidth || 200;
    const h = slots[0]?.li.offsetHeight || 284;
    return { w, h };
  }

  /* The video's cards read as parallelograms (top edge falling to the right)
     shrinking with depth. A 2D skew + scale reproduces that exactly, keeps
     overlap governed purely by z-index (no 3D depth-sorting surprises), and
     every state uses the same function list so transitions interpolate cleanly. */
  // Centre the stack on the live apps so they stay on screen at any width.
  const appIdx = slides.map((s, i) => (isApp(s) ? i : -1)).filter((i) => i >= 0);
  const anchor = appIdx.length
    ? appIdx.reduce((a, b) => a + b, 0) / appIdx.length
    : (slides.length - 1) / 2;

  const SKEW = 14;     // deg, how far each card leans
  const SQUASH = 0.9;  // horizontal foreshortening

  function transformFor(i, { w, h }, { lifted = false } = {}) {
    const c = i - anchor;

    let x = c * w * 0.42;
    let y = -c * w * 0.17;
    let scale = 1 - c * 0.028;
    let skew = SKEW;
    let squash = SQUASH;

    if (opening && i === selected) {
      // Square up to the viewer, centred, ready to expand into the page.
      return `translate3d(0px, ${-h * 0.03}px, 0px) scale(1.3) skewY(0deg) scaleX(1)`;
    }

    if (lifted) {
      // Picked up: rises off the stack and turns a touch toward the viewer.
      y -= h * 0.07;
      scale *= 1.07;
      skew = SKEW * 0.75;
      squash = 0.95;
    } else if (selected >= 0) {
      if (i === selected) {
        // Pull the card up and out of the stack, like a record from a crate,
        // and turn it a little toward the viewer.
        y -= h * 0.2;
        scale *= 1.08;
        skew = SKEW * 0.6;
        squash = 0.97;
      } else if (i < selected) {
        x -= w * 0.5; // part the cards in front so the pick shows in full
      } else {
        x += w * 0.62;
      }
    }

    return `translate3d(${x}px, ${y}px, 0px) scale(${scale}) skewY(${skew}deg) scaleX(${squash})`;
  }

  function layout() {
    const m = metrics();
    slots.forEach((s, i) => {
      if (drag?.active && s === drag.slot) {
        // The held card follows the pointer from where it was picked up.
        s.li.style.transform = `translate3d(${drag.dx}px, ${drag.dy}px, 0px) ` + transformFor(drag.from, m, { lifted: true });
        s.li.style.zIndex = 2000;
        return;
      }
      s.li.style.transform = transformFor(i, m);
      // Front-most card on top; selected card above everything.
      s.li.style.zIndex = i === selected ? 1000 : slots.length - i;
      s.li.classList.toggle("is-selected", i === selected);
    });
    stack.classList.toggle("has-selection", selected >= 0);
    syncPanel(m);
  }

  /* ---------- Roving focus ---------- */
  function setFocus(i, { move = true } = {}) {
    focusIndex = (i + slots.length) % slots.length;
    slots.forEach((s, j) => (s.card.tabIndex = j === focusIndex ? 0 : -1));
    if (move) slots[focusIndex].card.focus({ preventScroll: true });
  }

  /* ---------- Interaction ---------- */
  function announce(msg) {
    live.textContent = "";
    // next frame so repeated messages are re-read
    requestAnimationFrame(() => (live.textContent = msg));
  }

  function select(i) {
    selected = i;
    setFocus(i);
    layout();
    const s = slots[i].data;
    if (panelFor >= 0) {
      // Focus moves into the description panel; its Open app button is the default action.
      panelOpenBtn.focus({ preventScroll: true });
      return;
    }
    announce(
      isApp(s)
        ? `${s.name} selected. Press Enter or click again to open.`
        : `Empty slot ${i + 1} selected. No link yet.`
    );
  }

  function deselect() {
    if (selected < 0 || opening) return;
    const was = selected;
    const hadPanel = panelFor >= 0;
    selected = -1;
    layout();
    if (hadPanel) setFocus(was); // return focus to the card the panel belongs to
    announce("Selection cleared.");
  }

  /* ---------- Description panel ----------
     First click pulls a card out and shows what the app does; a second click on
     the same card, or Open app, launches it exactly as before. While the panel
     is up the whole stack glides aside so the picked card sits beside it. */
  const panel = document.getElementById("toolPanel");
  const panelOpenBtn = panel.querySelector(".panel-open");
  const panelCloseBtn = panel.querySelector(".panel-close");
  let panelFor = -1;      // slot index the panel describes, -1 when closed
  let panelSlot = null;   // the slot object it was filled from

  function fillPanel(s) {
    const data = s.data, t = toolFor(data) || {};
    panel.classList.toggle("is-flagship", Boolean(t.flagship));
    panel.querySelector(".panel-icon").innerHTML = iconMarkup(data.icon, data.name);
    panel.querySelector(".panel-icon").classList.toggle("has-img", !ICONS[data.icon]);
    panel.querySelector(".panel-title").textContent = t.title || data.name;
    panel.querySelector(".panel-headline").textContent = t.headline || "";
    panel.querySelector(".panel-desc").textContent = t.description || "";
    const list = panel.querySelector(".panel-value");
    list.replaceChildren(...(t.value || []).map((v) => {
      const li = document.createElement("li");
      li.textContent = v;
      return li;
    }));
    panel.querySelector(".panel-value-wrap").hidden = !(t.value || []).length;
    panelOpenBtn.setAttribute("aria-label", `Open ${data.name}`);
  }

  function syncPanel(m = metrics()) {
    const want = selected >= 0 && !opening && current < 0 && !drag?.active &&
      toolFor(slots[selected]?.data) ? selected : -1;

    slots.forEach((s, i) => {
      if (s.card.hasAttribute("aria-expanded")) s.card.setAttribute("aria-expanded", String(i === want));
    });

    if (want < 0) {
      if (panelFor >= 0) {
        panelFor = -1;
        panelSlot = null;
        panel.classList.remove("is-open");
        panel.setAttribute("aria-hidden", "true");
        document.body.classList.remove("has-panel");
      }
      stack.style.transform = "";
      return;
    }

    if (panelSlot !== slots[want]) fillPanel(slots[want]);
    panelFor = want;
    panelSlot = slots[want];
    panel.removeAttribute("aria-hidden");
    panel.classList.add("is-open");
    document.body.classList.add("has-panel");
    stack.style.transform = stackShift(want, m);
  }

  // Slide the whole stack so the picked card sits clear of the panel.
  function stackShift(i, { w, h }) {
    const vw = window.innerWidth, vh = window.innerHeight;
    const c = i - anchor;
    const cardX = c * w * 0.42;                 // where transformFor puts it
    const cardY = -c * w * 0.17 - h * 0.2;
    const originX = vw * 0.5, originY = vh * 0.4;
    let tx, ty;
    if (window.matchMedia("(min-width: 900px)").matches) {
      const right = panel.offsetLeft + panel.offsetWidth;
      tx = right + (vw - right) * 0.42;          // a touch left of centre: parted cards fan out right
      ty = vh * 0.47;
    } else {
      tx = vw * 0.5;
      ty = Math.max(h * 0.62, (vh - panel.offsetHeight) * 0.5);
    }
    return `translate3d(${Math.round(tx - originX - cardX)}px, ${Math.round(ty - originY - cardY)}px, 0px)`;
  }

  panelOpenBtn.addEventListener("click", () => {
    if (panelFor >= 0) onCardActivate(panelFor);
  });
  panelCloseBtn.addEventListener("click", () => deselect());

  panel.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      // Focus trap: cycle between the panel's controls.
      const f = [...panel.querySelectorAll("button:not([disabled])")];
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      // Browse to the neighbouring card, as the arrow keys do on the stack.
      e.preventDefault();
      select((focusIndex + (e.key === "ArrowRight" ? 1 : -1) + slots.length) % slots.length);
    }
  });

  function onCardActivate(i) {
    if (opening) return;
    if (selected !== i) return select(i);

    const s = slots[i].data;
    if (!s.url) {
      announce(isApp(s) ? `${s.name} has no link yet. Add one in config.js.` : "This slot has no link yet.");
      return;
    }
    open(i);
  }

  stack.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    if (suppressClick) { suppressClick = false; return; } // the release that ends a drag
    onCardActivate(Number(card.dataset.index));
  });

  /* ---------- Hold and drag to reorder ----------
     Press and hold a card (~0.3s) and it lifts off the stack. Drag along the
     stack and the other cards slide aside to make room; release to drop it. */
  const HOLD_MS = 320;
  const SLOP = 8;                 // px of movement that still counts as a press
  let drag = null;
  let suppressClick = false;

  function reindex() {
    slots.forEach((s, i) => { s.card.dataset.index = i; });
  }

  function saveOrder() {
    try { localStorage.setItem(ORDER_KEY, JSON.stringify(slots.map((s) => slideKey(s.data)))); } catch {}
  }

  function moveSlot(from, to) {
    if (from === to) return;
    const [s] = slots.splice(from, 1);
    slots.splice(to, 0, s);
    reindex();
  }

  const labelOf = (s, i) => (isApp(s.data) ? s.data.name : `Slot ${i + 1}`);

  stack.addEventListener("pointerdown", (e) => {
    const card = e.target.closest(".card");
    if (!card || opening || e.button !== 0 || !e.isPrimary) return;
    const slot = slots[Number(card.dataset.index)];
    drag = { slot, card, pointerId: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, active: false };
    drag.timer = setTimeout(() => beginDrag(), HOLD_MS);
  });

  function beginDrag() {
    if (!drag) return;
    if (selected >= 0) { selected = -1; }
    const from = slots.indexOf(drag.slot);
    Object.assign(drag, { active: true, from, at: from, startOrder: slots.slice() });
    try { drag.card.setPointerCapture(drag.pointerId); } catch {}
    drag.slot.li.classList.add("is-dragging");
    stack.classList.add("is-reordering");
    navigator.vibrate?.(8);
    layout();
    announce(`${labelOf(drag.slot, from)} picked up. Drag to move it, release to drop.`);
  }

  // Which position along the stack does the pointer's travel point to?
  function targetIndex() {
    const { w } = metrics();
    const ax = w * 0.42, ay = -w * 0.17; // one step along the diagonal, in px
    const steps = (drag.dx * ax + drag.dy * ay) / (ax * ax + ay * ay);
    return Math.max(0, Math.min(slots.length - 1, Math.round(drag.from + steps)));
  }

  window.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    drag.dx = e.clientX - drag.x0;
    drag.dy = e.clientY - drag.y0;
    if (!drag.active) {
      // Moved before the hold completed: it's not a reorder.
      if (Math.hypot(drag.dx, drag.dy) > SLOP) { clearTimeout(drag.timer); drag = null; }
      return;
    }
    const to = targetIndex();
    if (to !== drag.at) {
      moveSlot(drag.at, to);
      drag.at = to;
    }
    layout();
  });

  function endDrag(cancel = false) {
    if (!drag) return;
    clearTimeout(drag.timer);
    const d = drag;
    drag = null;
    if (!d.active) return;
    suppressClick = !cancel;
    setTimeout(() => (suppressClick = false), 0); // in case no click follows
    if (cancel) {
      slots.splice(0, slots.length, ...d.startOrder);
      reindex();
    }
    d.slot.li.classList.remove("is-dragging");
    stack.classList.remove("is-reordering");
    layout(); // glides from the pointer into its new place
    const at = slots.indexOf(d.slot);
    setFocus(at, { move: false });
    if (!cancel && at !== d.from) {
      saveOrder();
      announce(`${labelOf(d.slot, at)} moved to position ${at + 1} of ${slots.length}.`);
    } else {
      announce(cancel ? "Move cancelled." : "Dropped in place.");
    }
  }

  window.addEventListener("pointerup", (e) => { if (drag && e.pointerId === drag.pointerId) endDrag(); });
  window.addEventListener("pointercancel", (e) => { if (drag && e.pointerId === drag.pointerId) endDrag(true); });
  // A long press on touch opens the context menu; not while we're holding a card.
  stack.addEventListener("contextmenu", (e) => { if (drag) e.preventDefault(); });
  stack.addEventListener("dragstart", (e) => e.preventDefault());

  // Keyboard reordering: Option/Alt + arrow moves the focused card.
  function keyMove(delta) {
    const from = focusIndex;
    const to = Math.max(0, Math.min(slots.length - 1, from + delta));
    if (to === from) return;
    selected = -1;
    moveSlot(from, to);
    layout();
    setFocus(to);
    saveOrder();
    announce(`${labelOf(slots[to], to)} moved to position ${to + 1} of ${slots.length}.`);
  }

  // Clicking empty space puts the card back.
  stage.addEventListener("click", (e) => {
    if (!e.target.closest(".card")) deselect();
  });

  stack.addEventListener("keydown", (e) => {
    if (e.altKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      e.preventDefault();
      return keyMove(e.key === "ArrowRight" ? 1 : -1);
    }
    const keys = {
      ArrowRight: 1, ArrowDown: 1,
      ArrowLeft: -1, ArrowUp: -1,
    };
    if (e.key in keys) {
      e.preventDefault();
      setFocus(focusIndex + keys[e.key]);
      // If something is pulled out, follow focus so browsing feels continuous.
      if (selected >= 0) select(focusIndex);
    } else if (e.key === "Home") {
      e.preventDefault();
      setFocus(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setFocus(slots.length - 1);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && drag?.active) return endDrag(true);
    if (e.key === "Escape" && current < 0) deselect();
  });

  /* ---------- Open: square up the card, then expand it into the page ---------- */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  function waitForTransform(el, fallback) {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => { if (!done) { done = true; el.removeEventListener("transitionend", onEnd); resolve(); } };
      const onEnd = (e) => { if (e.target === el && e.propertyName === "transform") finish(); };
      el.addEventListener("transitionend", onEnd);
      setTimeout(finish, fallback);
    });
  }

  function navigate(url, mode = config.openIn) {
    if (mode === "new-tab") {
      window.open(url, "_blank", "noopener");
      // Bring the home screen back for when the user returns to this tab.
      setTimeout(reset, 300);
    } else {
      window.location.assign(url);
    }
  }

  async function open(i) {
    if (panel.contains(document.activeElement)) slots[i].card.focus({ preventScroll: true });
    const s = slots[i];
    const data = s.data;
    const mode = data.openIn || config.openIn || "frame";

    // New tabs must open inside the click itself, or Safari/Chrome block the popup.
    if (mode === "new-tab") {
      window.open(data.url, "_blank", "noopener");
      announce(`${data.name} opened in a new tab.`);
      if (reduceMotion.matches) return;
    }

    if (reduceMotion.matches) {
      announce(`Opening ${data.name}.`);
      if (inFrame(data)) { opening = true; stack.classList.add("is-opening"); showApp(i); }
      else if (mode !== "new-tab") navigate(data.url, mode);
      return;
    }

    opening = true;
    stack.classList.add("is-opening");
    announce(`Opening ${data.name}.`);

    // Phase 1 — the card turns to face you and comes forward.
    layout();
    await waitForTransform(s.li, 620);

    // Phase 2 — a full-page sheet grows out of the card's exact footprint.
    const r = s.card.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    opener.className = `opener is-active scene-${data.scene || "mist"}`;
    const art = s.card.querySelector(".art");
    const photo = art ? `url("${art.tagName === "CANVAS" ? art.toDataURL("image/jpeg", 0.9) : art.src}")` : "";
    if (data.color || data.base) {
      // Open into the app's own colours: base wash + accent glow over the toned photo.
      const base = data.base || data.color, accent = data.color || data.base;
      opener.style.backgroundColor = base;
      opener.style.backgroundImage = [
        `radial-gradient(60% 45% at 70% 25%, color-mix(in srgb, ${accent} 35%, transparent), transparent 70%)`,
        `linear-gradient(color-mix(in srgb, ${base} 72%, transparent), color-mix(in srgb, ${base} 92%, transparent))`,
        photo,
      ].filter(Boolean).join(", ");
      opener.classList.toggle("is-light", data.theme === "light");
    } else {
      opener.style.backgroundColor = "";
      opener.style.backgroundImage = photo ? `linear-gradient(rgba(0,0,0,.25), rgba(0,0,0,.25)), ${photo}` : "";
    }
    opener.querySelector(".opener-icon").innerHTML = iconMarkup(data.icon, data.name);
    opener.querySelector(".opener-name").textContent = data.name;

    const ease = "cubic-bezier(0.32, 0.72, 0, 1)";
    const grow = opener.animate(
      [
        { transform: `translate(${r.left}px, ${r.top}px) scale(${r.width / vw}, ${r.height / vh})`, opacity: 0.6 },
        { opacity: 1, offset: 0.15 },
        { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1 },
      ],
      { duration: 560, easing: ease, fill: "forwards" }
    );
    opener.querySelector(".opener-content").animate(
      [
        { opacity: 0, transform: "translateY(10px) scale(0.97)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 320, delay: 300, easing: "cubic-bezier(0.23, 1, 0.32, 1)", fill: "forwards" }
    );

    // Never strand the user on the overlay if the tab is backgrounded mid-way.
    await Promise.race([grow.finished, wait(900)]);

    if (inFrame(data)) {
      // The expanded sheet doubles as the app's splash while it loads.
      await showApp(i);
    } else if (mode === "new-tab") {
      // Already opened; settle the sheet back into the stack for when they return.
      await wait(250);
      reset();
      setFocus(i);
    } else {
      await wait(180);
      navigate(data.url, mode);
    }
  }

  /* ---------- In-page app view with a hover-reveal home bar ---------- */
  const appview = document.getElementById("appview");
  let frame = document.getElementById("appframe");
  const appbar = document.getElementById("appbar");
  const zone = document.getElementById("appbarZone");
  let current = -1;        // slot index of the open app
  let barTimer = 0;

  // Await an animation, but never longer than `ms` (background tabs pause animations).
  const settle = (anim, ms) => Promise.race([anim.finished.catch(() => {}), wait(ms)]);

  const inFrame = (data) => (data?.openIn || config.openIn || "frame") === "frame";

  // Swap in a fresh iframe rather than changing src: changing src adds entries to
  // the tab's history, which would make Back step through the app's pages.
  function loadFrame(url, { force = false } = {}) {
    return new Promise((resolve) => {
      if (!force && frame.dataset.url === url) return resolve(); // still loaded from last time
      const next = frame.cloneNode(false);
      next.removeAttribute("src");
      next.dataset.url = url;
      let settled = false;
      const done = () => { if (!settled) { settled = true; resolve(); } };
      next.addEventListener("load", done, { once: true });
      next.src = url;
      frame.replaceWith(next);
      frame = next;
      setTimeout(done, 12000); // slow servers (e.g. a cold Render app) still get revealed
    });
  }
  function unloadFrame() {
    const blank = frame.cloneNode(false);
    blank.removeAttribute("src");
    blank.dataset.url = "";
    frame.replaceWith(blank);
    frame = blank;
  }

  async function showApp(i) {
    const data = slots[i].data;
    current = i;
    syncPanel();
    frame.title = data.name;
    appview.hidden = false;
    appview.dataset.theme = data.theme || "dark";
    if (history.state?.app !== i) history.pushState({ app: i }, "", `#${encodeURIComponent(data.name.toLowerCase())}`);

    await loadFrame(data.url);

    if (!reduceMotion.matches) {
      await settle(opener.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-out", fill: "forwards" }), 400);
    }
    opener.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    opener.classList.remove("is-active");
    frame.focus();
    announce(`${data.name} is open. Move to the top centre of the page for the home bar.`);
    flashBar(); // let people discover the bar exists
  }

  async function goHome({ unload = false } = {}) {
    if (current < 0) return;
    const i = current;
    const s = slots[i];
    current = -1;
    hideBar(true);

    if (reduceMotion.matches) {
      appview.hidden = true;
      if (unload) unloadFrame();
      reset();
      setFocus(i);
      return;
    }

    // Cover the app with its brand sheet, then shrink the sheet back into the card.
    opener.classList.add("is-active");
    opener.querySelector(".opener-content").style.opacity = "1";
    await settle(opener.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, easing: "ease-out", fill: "forwards" }), 300);
    appview.hidden = true;
    if (unload) unloadFrame();

    const r = s.card.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    opener.querySelector(".opener-content").animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
    const shrink = opener.animate(
      [
        { transform: "translate(0px, 0px) scale(1, 1)", opacity: 1 },
        { opacity: 1, offset: 0.8 },
        { transform: `translate(${r.left}px, ${r.top}px) scale(${r.width / vw}, ${r.height / vh})`, opacity: 0 },
      ],
      { duration: 480, easing: "cubic-bezier(0.32, 0.72, 0, 1)", fill: "forwards" }
    );
    await Promise.race([shrink.finished, wait(700)]);
    opener.querySelector(".opener-content").style.opacity = "";
    reset();          // card slides back into the stack, the others fade in
    setFocus(i);
    announce("Back home.");
  }

  // Bar: hidden until the pointer reaches the top centre, like a macOS menu bar.
  function showBar() {
    clearTimeout(barTimer);
    appview.classList.add("show-bar");
  }
  function hideBar(now = false) {
    clearTimeout(barTimer);
    if (now) return appview.classList.remove("show-bar");
    barTimer = setTimeout(() => {
      if (!appbar.matches(":hover, :focus-within")) appview.classList.remove("show-bar");
    }, 500);
  }
  function flashBar() {
    showBar();
    barTimer = setTimeout(() => hideBar(), 1800);
  }

  zone.addEventListener("pointerenter", showBar);
  zone.addEventListener("pointerleave", () => hideBar());
  zone.addEventListener("click", showBar); // touch: tap the top edge
  appbar.addEventListener("pointerenter", showBar);
  appbar.addEventListener("pointerleave", () => hideBar());
  appbar.addEventListener("focusin", showBar);
  appbar.addEventListener("focusout", () => hideBar());

  appbar.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn || current < 0) return;
    const data = slots[current].data;
    switch (btn.dataset.act) {
      case "home":
      case "close":
        goHome({ unload: btn.dataset.act === "close" });
        // New "home" entry: browser Back from here reopens the app, like a phone.
        history.pushState({ home: true }, "", location.pathname + location.search);
        break;
      case "reload":
        loadFrame(data.url, { force: true });
        break;
      case "newtab":
        window.open(data.url, "_blank", "noopener");
        break;
    }
  });



  // A reload while an app was open shouldn't leave a stale #app in the URL.
  if (location.hash || history.state?.app != null) history.replaceState(null, "", location.pathname + location.search);
  window.addEventListener("popstate", (e) => {
    const app = e.state?.app;
    if (current >= 0 && app == null) goHome();              // Back while in an app
    else if (current < 0 && app != null && !opening && slots[app]) {
      selected = app;                                       // Forward/Back into an app
      layout();
      open(app);
    }
  });

  function reset() {
    opening = false;
    selected = -1;
    stack.classList.remove("is-opening");
    opener.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    opener.className = "opener";
    opener.style.backgroundImage = "";
    opener.style.backgroundColor = "";
    layout();
  }

  // Coming back with the browser's Back button restores the page from cache
  // mid-animation; put the stack back to rest.
  window.addEventListener("pageshow", (e) => { if (e.persisted) reset(); });

  /* ---------- Resize ---------- */
  let resizeRaf = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(layout);
  });

  /* ---------- Entrance: an endless train of cards that brakes to a stop ----------
     On load the cards are already flying forward along the track at top speed,
     looping endlessly: a card that passes the front fades away and rejoins at the
     back. From the first frame the train slows, quickly at first and then in a
     long gentle coast, until it pulls up with every card in its usual place. Driven per frame (the loop wrap can't be a single keyframe), and
     only transform/opacity change. Any press or key skips to the stop. */
  const INTRO = {
    speed: 34,      // track positions per second on the first frame
    duration: 2600, // ms from top speed to a full stop
    power: 4,       // deceleration curve: higher = faster start, longer coast
  };

  function enter() {
    setFocus(focusIndex, { move: false });
    const rest = () => {
      slots.forEach((s) => {
        s.li.style.transition = "none";
        s.li.style.opacity = "";
      });
      layout();
      stack.getBoundingClientRect();
      slots.forEach((s) => (s.li.style.transition = ""));
    };
    if (reduceMotion.matches || slots.length < 2) return rest();

    const m = metrics();
    const n = slots.length;
    const loop = n + 1; // one spare place past the back, where a card rejoins unseen
    const T = INTRO.duration / 1000, k = INTRO.power;
    // Ease-out of power k: distance D·(1-u)^k starts at speed k·D/T, so pick D
    // to make the first frame run at the chosen top speed.
    const total = (INTRO.speed * T) / k;

    // How far each card still has to travel at time s (seconds); 0 = at rest.
    const remaining = (s) => total * Math.pow(1 - Math.min(1, s / T), k);

    const place = (d) => {
      slots.forEach((s, i) => {
        // Track position, wrapped into [-1, n): -1 is just past the front.
        const p = (((i + d + 1) % loop) + loop) % loop - 1;
        s.li.style.transform = transformFor(p, m);
        s.li.style.zIndex = Math.round((n - p) * 10);
        // Fade out leaving the front, fade in joining at the back.
        s.li.style.opacity = Math.max(0, Math.min(1, p + 1, n - p)).toFixed(3);
      });
    };

    slots.forEach((s) => (s.li.style.transition = "none"));
    stack.classList.add("is-intro");
    place(total);
    const fade = stack.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });

    let t0 = 0, raf = 0, finished = false;
    const frame = (now) => {
      if (!t0) t0 = now;
      const s = (now - t0) / 1000;
      if (s >= T) return finish();
      place(remaining(s));
      raf = requestAnimationFrame(frame);
    };
    function finish() {
      if (finished) return;
      finished = true;
      cancelAnimationFrame(raf);
      fade.finish();
      stack.classList.remove("is-intro");
      window.removeEventListener("pointerdown", finish, true);
      window.removeEventListener("keydown", finish, true);
      rest(); // exact resting layout, z-order and opacity
    }
    window.addEventListener("pointerdown", finish, true);
    window.addEventListener("keydown", finish, true);
    raf = requestAnimationFrame(frame);
  }

  // Footer lists the live apps, flagship first, straight from config.js.
  const roll = document.getElementById("appRoll");
  if (roll) roll.textContent = slots.filter((s) => isApp(s.data)).map((s) => s.data.name).join(" · ");

  enter();
})();
