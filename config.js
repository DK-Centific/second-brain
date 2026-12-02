/*
 * Home launcher config — edit this file to change what each slide opens.
 *
 * Each slide is either an app or a placeholder, listed left (front) to right (back).
 *
 *   App slide:
 *     { name: "Atlas", url: "https://…", icon: "icons/atlas.png", scene: "night" }
 *       name   – label shown on the card
 *       url    – where the second click takes you (leave "" to keep it inert)
 *       icon   – a built-in icon key (atlas | lotus | sesame | twilight)
 *                or a path to an image, e.g. "icons/atlas.png"
 *       image  – photo for the card (any jpg/png path). Leave it out to
 *                use a painted scene instead.
 *       scene  – painted fallback look, any key from SCENES in scenes.js
 *       color  – app accent colour; tones the photo to the app's brand
 *       base   – app background colour the card fades into
 *       theme  – "light" for apps with a light background (dark label text)
 *       openIn – per-slide override of the top-level openIn below
 *
 *   Placeholder slide (a future link):
 *     { scene: "blank" }            plain colour tile
 *     { image: "images/glacier.jpg" } photo tile
 *     Give it a name + url + icon later to turn it into an app slide.
 */
window.HOME_CONFIG = {
  // "frame"    opens the app inside this page, with a hidden home bar at the top
  //            centre (hover there to show Home, Reload, New tab, Close).
  // "same-tab" replaces this page with the app; "new-tab" opens it alongside.
  openIn: "frame",

  slides: [
    // Tiles without an app are placeholders, shown at 15% opacity (styles.css).
    { image: "images/alpine.jpg" },
    { image: "images/lake.jpg" },
    { image: "images/cliff.jpg" },
    { image: "images/glacier.jpg" },

    // The live apps sit in the middle of the stack, where the eye lands, in this order.
    // `color` is the app's accent, `base` its background; the photo is toned to match.
    // Panel wording (headline, description, value, flagship) lives in tools.config.js.
    // Presentation demos: where a card opens a demo (sample data, no sign-in), `liveUrl` keeps the
    // real app's address. Put it back in `url` to point the card at the live app again.
    // Roster App is the flagship: first app in the stack, edged in gold.
    { name: "Roster App", url: "https://dk-centific.github.io/roster-app-1.6.19-downloads/demo/", icon: "roster",
      liveUrl: "https://dk-centific.github.io/roster-app-1.6.19-downloads/#download",
      image: "images/violet-sunset.jpg", color: "#D4AF37", base: "#1E1F22" },
    { name: "Kilo",     url: "demos/kilo/?demo=1",                 icon: "icons/kilo.png",
      liveUrl: "https://dk-centific.github.io/Kilo-Checklist/",
      image: "images/aurora.jpg",      color: "#EF43B3", base: "#1F1420" },
    { name: "Orbit",    url: "demos/orbit/?demo=1",                icon: "icons/orbit.png",
      liveUrl: "https://dk-centific.github.io/Orbit-Tracker/",
      image: "images/shore.jpg",       color: "#22D3EE", base: "#10181C" },
    { name: "Twilight", url: "demos/twilight/?demo=1",             icon: "icons/twilight.png",
      liveUrl: "https://centific-dc.github.io/Twilight-Tracker/",
      image: "images/dunes.jpg",       color: "#E8C24A", base: "#1A1C1E" },
    { name: "Sesame",   url: "demos/sesame/?demo=1#/production",   icon: "icons/sesame.png",
      liveUrl: "https://sesame-tracker-web.onrender.com/",
      image: "images/aerial-sea.jpg",  color: "#17C4B9", base: "#0F0F0E" },
    { name: "Lotus",    url: "demos/lotus/?demo=1#/admin/hours",   icon: "icons/lotus.png",
      liveUrl: "https://centific-dc.github.io/Onsite-Tracker/#/",
      image: "images/misty-hills.jpg", color: "#3C4043", base: "#F2F3F0", theme: "light" },
    { name: "Vendor Management", url: "demos/vendor/?demo=1#/dashboard", icon: "icons/vendor.png",
      liveUrl: "https://asr-vendor-portal.onrender.com/",
      image: "images/clouds.jpg",      color: "#2EC4B6", base: "#141A1A" },
    { name: "Atlas",    url: "demos/atlas/?demo=1",                icon: "icons/atlas.png",
      liveUrl: "https://centific-dc.github.io/Atals-App/",
      image: "images/night.jpg",       color: "#00E5FF", base: "#1A1C1E" },

    { image: "images/meadow.jpg" },
    { image: "images/tree.jpg" },
    { image: "images/purple-lake.jpg" },
  ],
};
