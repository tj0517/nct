// In-app browsers on Android (Instagram, Facebook) enlarge every font by the
// phone's system text size. Body copy should grow with it, but the wordmark
// and the hero headline are sized to share a row with the header buttons and
// with the illustration: enlarged, the name was cut to "A Nice Cup of …" and
// Alice shrank to a thumbnail (Anthony 2026-12-13).
//
// This measures the enlargement once, while the <head> is parsed: a 100px
// line of text that renders taller than 100px means fonts are scaled. The
// factor goes into --text-zoom on <html>, and just those two elements divide
// their size by it (`font-size: calc(… / var(--text-zoom, 1))`). Everywhere
// else, and in any browser that does not scale text, it is 1 and nothing changes.
export const TEXT_ZOOM_SCRIPT = `(function(){try{var d=document.createElement("div");d.style.cssText="position:absolute;top:-999px;visibility:hidden;font-size:100px;line-height:1";d.textContent="x";document.documentElement.appendChild(d);var z=d.getBoundingClientRect().height/100;d.remove();if(z>1.01)document.documentElement.style.setProperty("--text-zoom",z.toFixed(3))}catch(e){}})()`;
