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

  /* ---------------------------------------------------------------
     "See Less Extra Work" section — collapse / expand
     --------------------------------------------------------------- */
  var more = document.getElementById("moreShots");
  var toggle = document.getElementById("moreToggle");
  if (more && toggle) {
    var title = document.getElementById("moreTitle");
    var icon = document.getElementById("moreIcon");
    toggle.addEventListener("click", function () {
      var collapsed = more.classList.toggle("is-collapsed");
      toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      title.textContent = collapsed ? "See More Extra Work" : "See Less Extra Work";
      icon.setAttribute("src", collapsed ? "icons/plus.svg" : "icons/minus.svg");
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
    document.getElementById("caseLogo").setAttribute("src", "icons/" + data.logo);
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
    document.title = data.title + " \u2014 Pavel Belousov";
  }
})();
