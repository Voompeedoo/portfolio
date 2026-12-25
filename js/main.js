/* Pavel Belousov — portfolio site (desktop). Vanilla JS, no dependencies. */
(function () {
  "use strict";

  var header = document.getElementById("siteHeader");

  /* ---------------------------------------------------------------
     Header: "Main Page - Scrolled" False -> True once the user scrolls.
     Every page other than Home is locked to True (data-force-scrolled).
     --------------------------------------------------------------- */
  var forceScrolled = header && header.getAttribute("data-force-scrolled") === "true";
  var THRESHOLD = 8; // px

  function updateHeader() {
    if (!header) return;
    var scrolled = forceScrolled || (window.pageYOffset || document.documentElement.scrollTop) > THRESHOLD;
    var atTop = (window.pageYOffset || document.documentElement.scrollTop) <= THRESHOLD;
    header.setAttribute("data-at-top", atTop ? "true" : "false");
    var next = scrolled ? "true" : "false";
    if (header.getAttribute("data-scrolled-by") === "fly") return;   // photo-fly.js owns the state on Home
    if (header.getAttribute("data-scrolled") !== next) header.setAttribute("data-scrolled", next);
  }
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("pageshow", updateHeader);

  /* Name + photo: on the Home page it scrolls back to the top of the page,
     elsewhere it simply navigates to Home (plain link). */
  var nameLink = document.getElementById("namePhoto");
  if (nameLink && document.body.classList.contains("page-home")) {
    nameLink.addEventListener("click", function (e) {
      e.preventDefault();
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
    });
  }

  /* ---------------------------------------------------------------
     Copy to clipboard (header contact buttons).
     Hover  -> tooltip "Click to copy"
     Click  -> text is copied, tooltip becomes check icon + "Copied to clipboard"
     --------------------------------------------------------------- */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      try {
        document.execCommand("copy") ? resolve() : reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(ta);
      }
    });
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-copy]"), function (btn) {
    var wrap = btn.closest(".tt-wrap");
    var tip = wrap && wrap.querySelector(".tooltip");
    var resetTimer;

    function reset() {
      clearTimeout(resetTimer);
      // wait for the fade-out so the text doesn't flip while the tooltip disappears
      resetTimer = setTimeout(function () { if (tip) tip.classList.remove("is-copied"); }, 220);
    }

    btn.addEventListener("click", function () {
      clearTimeout(resetTimer);
      copyText(btn.getAttribute("data-copy")).then(function () {
        if (tip) tip.classList.add("is-copied");
      }, function () { /* clipboard blocked: leave the hint as it is */ });
    });
    wrap.addEventListener("mouseleave", reset);
    btn.addEventListener("blur", reset);
  });

  /* Footer popovers (easter egg + legal details): the tooltip opens on click and closes when the mouse
     leaves, on an outside click or on Escape. */
  var pops = Array.prototype.slice.call(document.querySelectorAll(".egg"));
  pops.forEach(function (el) {
    el.addEventListener("click", function () { el.classList.toggle("is-open"); });
    el.addEventListener("mouseleave", function () { el.classList.remove("is-open"); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); el.classList.toggle("is-open"); }
      if (e.key === "Escape") el.classList.remove("is-open");
    });
    el.addEventListener("blur", function () { el.classList.remove("is-open"); });
  });
  document.addEventListener("click", function (e) {
    pops.forEach(function (el) { if (!el.contains(e.target)) el.classList.remove("is-open"); });
  });

  /* CV: stretch each invisible text line to the width of the matching line in the PDF image,
     so selecting + copying text lines up with what is drawn. */
  var cvText = document.getElementById("cvText");
  if (cvText) {
    var fit = function () {
      Array.prototype.forEach.call(cvText.children, function (sp) {
        sp.style.transform = "none"; sp.style.fontSize = sp.offsetHeight / 1.15 + "px"; sp.style.lineHeight = sp.offsetHeight + "px";
        var want = sp.offsetWidth, natural = sp.scrollWidth;
        if (natural > 0) sp.style.transform = "scaleX(" + (want / natural) + ")";
      });
    };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); else fit();
    window.addEventListener("resize", fit);
    window.addEventListener("load", fit);
  }

  /* ---------------------------------------------------------------
     "See Less Extra Work" section — collapse / expand
     --------------------------------------------------------------- */
  var more = document.getElementById("moreShots");
  var toggle = document.getElementById("moreToggle");
  if (more && toggle) {
    var title = document.getElementById("moreTitle");
    toggle.addEventListener("click", function () {
      var collapsed = more.classList.toggle("is-collapsed");
      toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      title.textContent = collapsed ? "See More Extra Work" : "See Less Extra Work";
    });
  }

  /* ---------------------------------------------------------------
     Case Details page — fills the page from ?case=<slug>
     --------------------------------------------------------------- */
  var CASES = {
    "criticality-assessment": {
      company: "Sberbank Europe", logo: "logo-sber.svg", theme: "sber",
      title: "Reducing Banking IT Services Criticality Assessment Time by 20%",
      tags: ["Web", "iOS & Android", "Internal Tool"],
      industry: "Banking & Financial Services", role: "AI-Native Product Designer"
    },
    "case-2": {
      company: "Sberbank Europe", logo: "logo-sber.svg", theme: "sber",
      title: "Reducing XXXXXXXXXXXXXXX by YYY",
      tags: ["Web", "Internal Tool"],
      industry: "Banking & Financial Services", role: "AI-Native Product Designer"
    },
    "republic-mobile-app": {
      company: "Republic", logo: "logo-republic.svg", theme: "republic",
      title: "Creating The Republic Mobile App",
      tags: ["Web", "iOS & Android", "FinTech"],
      industry: "FinTech", role: "Senior Product Designer"
    },
    "drag-and-drop": {
      company: "Mind AI", logo: "logo-mindai.svg", theme: "mind",
      title: "Drag and Drop",
      tags: ["Web", "iOS & Android", "Internal Tool"],
      industry: "AI", role: "Product Designer"
    }
  };

  var caseTitle = document.getElementById("caseTitle");
  if (caseTitle) {
    var slug = new URLSearchParams(location.search).get("case");
    if (!CASES[slug]) slug = "criticality-assessment";
    var data = CASES[slug];
    caseTitle.textContent = data.title;
    document.getElementById("caseCompany").textContent = data.company;
    document.getElementById("caseLogo").setAttribute("src", (document.documentElement.getAttribute("data-base") || "") + "icons/" + data.logo);
    document.getElementById("caseIndustry").textContent = data.industry;
    document.getElementById("caseRole").textContent = data.role;
    var markersEl = document.getElementById("caseMarkers");
    data.tags.forEach(function (t) {
      var s = document.createElement("span");
      s.className = "marker";
      s.textContent = t;
      markersEl.appendChild(s);
    });
    var hero = document.getElementById("caseDetails");
    hero.className = hero.className.replace(/theme-\w+/, "theme-" + data.theme);
    var v = document.querySelector('.d-right[data-for="' + slug + '"]');
    if (v) v.hidden = false;
    document.title = data.title + " \u2014 " + (document.documentElement.lang === "ru" ? "\u041f\u0430\u0432\u0435\u043b \u0411\u0435\u043b\u043e\u0443\u0441\u043e\u0432" : "Pavel Belousov");
  }

  /* Language switch (temporary): keep the case query (?case=...) when jumping between EN and RU */
  Array.prototype.forEach.call(document.querySelectorAll(".lang-switch"), function (a) {
    if (location.search) a.setAttribute("href", a.getAttribute("href") + location.search);
  });
})();
