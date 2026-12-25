/* EXPERIMENT: the hero photo flies into the header.
   Time-based: once you scroll past TRIGGER the photo takes off and always finishes its flight; the header
   switches to its "scrolled" state when the photo lands. Scrolling back up reverses it.
   Roll back: remove this file, its <script> tag, the "fx-photo-fly" body class, the header's
   data-scrolled-by attribute and the "EXPERIMENT: photo fly" block in css/styles.css. */
(function () {
  "use strict";
  var body = document.body;
  var slot = document.querySelector(".photo-slot");
  var header = document.getElementById("siteHeader");
  if (!body.classList.contains("fx-photo-fly") || !slot || !header) return;

  var photo = slot.firstElementChild;
  var DOWN = 0, UP = 1;              // any scroll (>= 1px) starts the flight; back at 0 sends the photo home
  var DUR_IN = 620, DUR_OUT = 460;   // ms
  var FROM = 64, TO = 36;            // hero photo size -> header photo size
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var prog = 0, target = 0, last = 0, running = false, raf = 0, settled = false;

  function scrollY() { return window.pageYOffset || document.documentElement.scrollTop; }
  function ease(p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }

  var heroId = slot.closest(".hero-id");
  function setNameHidden(on) { if (heroId) heroId.classList.toggle("is-name-hidden", on); }

  var headerPhoto = header.querySelector(".photo-24");
  function pulse(el) {
    el.classList.remove("is-ring");
    void el.offsetWidth;                                       // restart the animation
    el.classList.add("is-ring");
  }

  function setLanded(on) {
    slot.classList.toggle("is-landed", on);
    header.setAttribute("data-scrolled", on ? "true" : "false");
  }

  function render() {
    var e = ease(prog);
    var lift = Math.sin(Math.PI * e);                          // 0 -> 1 -> 0 over the flight
    var r = slot.getBoundingClientRect();                      // natural (un-transformed) spot, follows the page
    var tx = 24 + TO / 2;                                      // header photo centre
    var ty = (header.offsetHeight - TO) / 2 + TO / 2;
    var cx = (r.left + FROM / 2) * (1 - e) + tx * e;
    var cy = (r.top + FROM / 2) * (1 - e) + ty * e;
    var size = (FROM + (TO - FROM) * e) * (1 + 0.14 * lift);   // swells a little mid-flight
    photo.style.transform = "translate(" + (cx - size / 2 - r.left) + "px," + (cy - size / 2 - r.top) + "px) " +
                            "rotate(" + (-6 * lift) + "deg) scale(" + (size / FROM) + ")";
    photo.style.boxShadow = "0 " + (10 * lift) + "px " + (26 * lift) + "px rgba(15,23,42," + (0.22 * lift) + ")";
  }

  function frame(now) {
    var dt = Math.min(48, now - last); last = now;
    if (target > prog) prog = Math.min(target, prog + dt / DUR_IN);
    else if (target < prog) prog = Math.max(target, prog - dt / DUR_OUT);
    render();
    if (prog === target) {
      running = false;
      if (target === 1) { setLanded(true); pulse(headerPhoto); }   // landed: header switches to "scrolled" + ring
      else pulse(photo);                                       // back home: same ring on the hero photo
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  /* jump straight to a state, no animation (page load / coming back from another page) */
  function snap(next) {
    cancelAnimationFrame(raf); running = false;
    body.classList.add("fx-snap");
    target = prog = next;
    setNameHidden(next === 1);
    setLanded(next === 1);
    photo.classList.remove("is-ring"); headerPhoto.classList.remove("is-ring");
    render();
    void header.offsetWidth;
    requestAnimationFrame(function () { requestAnimationFrame(function () { body.classList.remove("fx-snap"); }); });
  }

  function go(next) {
    if (next === target) return;
    target = next;
    setNameHidden(target === 1);                               // the hero name fades out as the photo takes off
    if (reduce) { prog = target; render(); setLanded(target === 1); return; }
    if (target === 0) setLanded(false);                        // taking off again: name hides right away
    if (!running) { running = true; last = performance.now(); raf = requestAnimationFrame(frame); }
  }

  function onScroll() {
    var s = Math.round(scrollY());
    if (!settled) {                                             // browser is still restoring the scroll position
      var want = s > DOWN ? 1 : 0;
      if (want !== target || (want === 1 && !slot.classList.contains("is-landed"))) snap(want);
      else render();
      return;
    }
    if (target === 0 && s > DOWN) go(1);
    else if (target === 1 && s < UP) go(0);
    if (!running) render();                                     // idle: keep the photo glued to its spot
  }

  // first paint: jump straight to the right state (e.g. page reloaded while scrolled)
  snap(Math.round(scrollY()) > DOWN ? 1 : 0);
  // animations start only once the page has settled or the visitor interacts
  function settle() { settled = true; }
  window.addEventListener("load", function () { setTimeout(settle, 350); });
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (ev) { window.addEventListener(ev, settle, { once: true, passive: true }); });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { if (!running) render(); });
  window.addEventListener("pageshow", function (e) { if (e.persisted) { settled = false; onScroll(); setTimeout(settle, 350); } else onScroll(); });
})();
