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
 *     { image: "images/glacier.jpg" }
 *     Give it a name + url + icon later to turn it into an app slide.
 */
window.HOME_CONFIG = {
  // "frame"    opens the app inside this page, with a hidden home bar at the top
  //            centre (hover there to show Home, Reload, New tab, Close).
  // "same-tab" replaces this page with the app; "new-tab" opens it alongside.
  openIn: "frame",

  slides: [
    { image: "images/alpine.jpg" },
    { image: "images/lake.jpg" },
    { image: "images/cliff.jpg" },
    { image: "images/glacier.jpg" },

    // Presentation demos: where a card opens a demo (sample data, no sign-in), `liveUrl` keeps the
    // real app's address. Put it back in `url` to point the card at the live app again.
    // The live apps sit in the middle of the stack, where the eye lands.
    // `color` is the app's accent, `base` its background; the photo is toned to match.
    // Panel wording (headline, description, value, flagship) lives in tools.config.js.
    // Roster App is the flagship: first app in the stack, marked in gold.
    { name: "Roster App", url: "https://dk-centific.github.io/roster-app-1.6.19-downloads/demo/", icon: "roster",
      liveUrl: "https://dk-centific.github.io/roster-app-1.6.19-downloads/#download",
      image: "images/violet-sunset.jpg", color: "#D4AF37", base: "#1E1F22" },
    { name: "Atlas",    url: "https://centific-dc.github.io/Atals-App/",        icon: "icons/atlas.png",
      image: "images/night.jpg",       color: "#00E5FF", base: "#1A1C1E" },
    { name: "Lotus",    url: "https://centific-dc.github.io/Onsite-Tracker/#/", icon: "icons/lotus.png",
      image: "images/misty-hills.jpg", color: "#3C4043", base: "#F2F3F0", theme: "light" },
    { name: "Sesame",   url: "https://sesame-tracker-web.onrender.com/",        icon: "icons/sesame.png",
      image: "images/aerial-sea.jpg",  color: "#17C4B9", base: "#0F0F0E" },
    { name: "Twilight", url: "https://centific-dc.github.io/Twilight-Tracker/", icon: "icons/twilight.png",
      image: "images/dunes.jpg",       color: "#E8C24A", base: "#1A1C1E" },

    // SharePoint refuses to load inside other pages, so DC Hub always opens in a new tab.
    { name: "DC Hub",   url: "https://digitaltechedge.sharepoint.com/sites/DataCollectionUSHUB/Shared%20Documents/Forms/AllItems.aspx?viewid=93e612a3%2D9378%2D40e3%2Dbcd6%2Ddfbf0a60e60d&p=true&ct=1776973102591&or=Teams%2DHL&LOF=1",
      icon: "icons/sharepoint.svg", image: "images/fog.jpg", color: "#37C6D0", base: "#036C70", openIn: "new-tab" },
    { name: "Vendor Portal", url: "https://asr-vendor-portal.onrender.com/", icon: "vendor",
      image: "images/clouds.jpg",      color: "#5B8DEF", base: "#141A26" },
    { name: "Orbit",         url: "demos/orbit/?demo=1", icon: "orbit",
      liveUrl: "https://dk-centific.github.io/Orbit-Tracker/",
      image: "images/shore.jpg",       color: "#7AA2FF", base: "#141A26" },
    { name: "Verdi QC",      url: "https://verdi-merge-auto-qc.onrender.com/", icon: "verdi",
      image: "images/meadow.jpg",      color: "#B48CF2", base: "#1B1626" },
    { name: "Kilo",          url: "demos/kilo/?demo=1", icon: "kilo",
      liveUrl: "https://dk-centific.github.io/Kilo-Checklist/",
      image: "images/aurora.jpg",      color: "#EF43B3", base: "#1F1420" },
    { image: "images/tree.jpg" },
    { image: "images/purple-lake.jpg" },
  ],
};
