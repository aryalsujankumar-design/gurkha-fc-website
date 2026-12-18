function GFC_initTabs() {
  var tabBtns = document.querySelectorAll(".tab-btn");
  if (!tabBtns.length) return;
  tabBtns.forEach(function (btn) {
    if (btn._gfcBound) return;
    btn._gfcBound = true;
    btn.addEventListener("click", function () {
      var target = btn.getAttribute("data-tab");

      document.querySelectorAll(".tab-btn").forEach(function (b) {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-selected", b === btn ? "true" : "false");
      });

      document.querySelectorAll(".tab-panel").forEach(function (panel) {
        panel.hidden = panel.id !== "tab-" + target;
      });
    });
  });
}
window.GFC_initTabs = GFC_initTabs;

document.addEventListener("DOMContentLoaded", function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".main-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
      var expanded = nav.classList.contains("open");
      toggle.setAttribute("aria-expanded", expanded);
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("open");
      });
    });
  }

  // Achievements page: Interstate / Queensland tabs (Gallery page tabs are bound after their
  // content loads, via GFC_initTabs called from js/gallery.js)
  GFC_initTabs();

  var form = document.querySelector(".contact-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = form.querySelector(".form-status");
      var btn = form.querySelector("button[type=submit]");
      function show(msg) {
        if (status) { status.textContent = msg; status.style.display = "block"; }
      }
      var ph = form.querySelector("[name=phone]");
      if (ph) {
        var raw = ph.value.replace(/[\s\-().]/g, "");
        var ok = /^(\+?61|0)4\d{8}$/.test(raw) || /^(\+?61|0)[2378]\d{8}$/.test(raw);
        if (!ok) {
          show("Please enter a valid Australian phone number, for example 0412 345 678 or 02 1234 5678.");
          ph.focus();
          return;
        }
        ph.value = raw;
      }
      if (btn) btn.disabled = true;
      var body = new URLSearchParams(new FormData(form)).toString();
      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body
      }).then(function (r) {
        if (!r.ok) throw new Error("bad status " + r.status);
        form.reset();
        show("Thanks for reaching out — we'll be in touch soon.");
      }).catch(function () {
        show("Sorry, something went wrong. Please email us at gurkhafc2008@yahoo.com instead.");
      }).then(function () {
        if (btn) btn.disabled = false;
      });
    });
  }
});


// Footer legal links (Privacy Policy, Terms of Service, Cookie Policy) on every page
(function () {
  function addLegal() {
    var fb = document.querySelector(".footer-bottom");
    if (!fb || fb.querySelector(".legal-links")) return;
    var s = document.createElement("span");
    s.className = "legal-links";
    s.innerHTML = '<a href="/privacy-policy">Privacy Policy</a> · <a href="/terms-of-service">Terms of Service</a> · <a href="/cookie-policy">Cookie Policy</a>';
    fb.insertBefore(s, fb.lastElementChild);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addLegal);
  else addLegal();
})();


/* Home hero photo slider */
(function () {
  var track = document.querySelector(".hero-track");
  if (!track) return;
  var slides = track.querySelectorAll(".hero-slide");
  var n = slides.length;
  if (n < 2) return;
  var hero = track.closest(".hero");
  var i = 0, timer = null;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var dotsBox = document.createElement("div");
  dotsBox.className = "hero-dots";
  var dots = [];
  for (var k = 0; k < n; k++) {
    (function (k) {
      var d = document.createElement("button");
      d.type = "button";
      d.className = "hero-dot";
      d.setAttribute("aria-label", "Show photo " + (k + 1));
      d.addEventListener("click", function () { go(k); restart(); });
      dotsBox.appendChild(d);
      dots.push(d);
    })(k);
  }
  function arrow(cls, label, txt, step) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "hero-arrow " + cls;
    b.setAttribute("aria-label", label);
    b.innerHTML = txt;
    b.addEventListener("click", function () { go(i + step); restart(); });
    hero.appendChild(b);
  }
  arrow("hero-prev", "Previous photo", "&#8249;", -1);
  arrow("hero-next", "Next photo", "&#8250;", 1);
  hero.appendChild(dotsBox);

  function go(x) {
    i = (x + n) % n;
    track.style.transform = "translateX(" + (-100 * i) + "%)";
    for (var k = 0; k < n; k++) dots[k].classList.toggle("is-active", k === i);
  }
  function start() { if (!reduce) timer = setInterval(function () { go(i + 1); }, 5500); }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function restart() { stop(); start(); }

  hero.addEventListener("mouseenter", stop);
  hero.addEventListener("mouseleave", start);
  var x0 = null;
  hero.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; stop(); }, { passive: true });
  hero.addEventListener("touchend", function (e) {
    if (x0 !== null) {
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
    }
    x0 = null; start();
  });
  go(0);
  start();
})();
