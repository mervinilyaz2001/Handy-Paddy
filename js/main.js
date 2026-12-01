/* ==========================================================================
   HANDY PADDY RENOVATIONS: PAGE SCRIPT
   Reads window.SITE from js/config.js. No libraries.
   ========================================================================== */
(function () {
  "use strict";

  var S = window.SITE || {};
  var doc = document;
  function $(sel, root) { return (root || doc).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || doc).querySelectorAll(sel)); }
  function el(tag, attrs, kids) {
    var n = doc.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c != null) n.appendChild(typeof c === "string" ? doc.createTextNode(c) : c); });
    return n;
  }
  function svgEl(tag, attrs) {
    var n = doc.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    return n;
  }
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* storage blocked: list still works for this visit */ } }
  };

  /* ------------------------------------------------------------------ config bindings */
  var links = {
    tel: S.phoneIntl ? "tel:" + S.phoneIntl : "",
    wa: S.whatsapp ? "https://wa.me/" + S.whatsapp : "",
    mailto: S.email ? "mailto:" + S.email : "",
    maps: S.mapsUrl || "",
    facebook: S.facebook || "",
    instagram: S.instagram || "",
    tiktok: S.tiktok || ""
  };
  var has = {
    phone: !!S.phoneIntl, whatsapp: !!S.whatsapp, email: !!S.email,
    facebook: !!S.facebook, instagram: !!S.instagram, tiktok: !!S.tiktok,
    maps: !!S.mapsUrl, rating: !!(S.rating && S.rating.score)
  };
  var binds = {
    phoneDisplay: S.phoneDisplay || "",
    email: S.email || "",
    ratingScore: S.rating ? String(S.rating.score) : "",
    ratingCount: S.rating ? String(S.rating.count) : "",
    ratingSource: S.rating ? S.rating.source : ""
  };

  $$("[data-requires]").forEach(function (n) { if (!has[n.getAttribute("data-requires")]) n.hidden = true; });
  $$("[data-claim]").forEach(function (n) { n.hidden = !(S.claims && S.claims[n.getAttribute("data-claim")]); });
  $$("[data-bind]").forEach(function (n) { n.textContent = binds[n.getAttribute("data-bind")] || ""; });
  $$("[data-bind-href]").forEach(function (n) {
    var href = links[n.getAttribute("data-bind-href")];
    if (href) n.setAttribute("href", href); else if (!n.hasAttribute("data-requires")) n.hidden = true;
  });
  if (S.conceptBanner === false) { var cb = $("#conceptBar"); if (cb) cb.hidden = true; }
  var yr = $("#year"); if (yr) yr.textContent = String(new Date().getFullYear());

  /* header height for sticky offsets */
  var header = $("#siteHeader");
  function setHeaderH() { if (header) doc.documentElement.style.setProperty("--header-h", header.offsetHeight + "px"); }
  setHeaderH();
  window.addEventListener("resize", setHeaderH);

  /* ------------------------------------------------------------------ mobile menu */
  var menuBtn = $("#menuBtn"), menu = $("#mobileMenu");
  function closeMenu() { if (!menu) return; menu.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () {
      var open = menuBtn.getAttribute("aria-expanded") === "true";
      menu.hidden = open; menuBtn.setAttribute("aria-expanded", String(!open));
    });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) closeMenu(); });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
  }

  /* ------------------------------------------------------------------ toast */
  var toastEl = $("#toast"), toastTimer;
  function toast(msg, action) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    if (action) {
      var b = el("button", { type: "button", class: "link-btn", text: action.label });
      b.style.color = "#FF6B1A"; b.style.marginLeft = "10px";
      b.addEventListener("click", function () { action.run(); toastEl.hidden = true; });
      toastEl.appendChild(b);
    }
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, action ? 5000 : 2800);
  }

  /* ------------------------------------------------------------------ hours (Europe/Dublin) */
  var DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  var DAY_SHORT = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };
  var DAY_LONG = { mon: "Monday", tue: "Tuesday", wed: "Wednesday", thu: "Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" };
  function toMins(t) { var p = t.split(":"); return (+p[0]) * 60 + (+p[1]); }
  function fmtTime(t) {
    var m = toMins(t), h = Math.floor(m / 60), mm = m % 60, suf = h >= 12 ? "pm" : "am", h12 = h % 12 || 12;
    return h12 + (mm ? ":" + (mm < 10 ? "0" : "") + mm : "") + suf;
  }
  function dublinNow() {
    try {
      var parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Dublin", weekday: "short", hour: "2-digit", minute: "2-digit", month: "numeric", hourCycle: "h23" }).formatToParts(new Date());
      var o = {}; parts.forEach(function (p) { o[p.type] = p.value; });
      return { day: o.weekday.toLowerCase().slice(0, 3), mins: (+o.hour % 24) * 60 + (+o.minute), month: (+o.month) - 1 };
    } catch (e) {
      var d = new Date();
      return { day: DAYS[(d.getDay() + 6) % 7], mins: d.getHours() * 60 + d.getMinutes(), month: d.getMonth() };
    }
  }
  var hours = S.hours || {};
  function sameHours(a, b) { return (!a && !b) || (a && b && a[0] === b[0] && a[1] === b[1]); }
  function groupHours() {
    var groups = [];
    DAYS.forEach(function (d) {
      var h = hours[d] || null, last = groups[groups.length - 1];
      if (last && sameHours(last.h, h)) last.to = d; else groups.push({ from: d, to: d, h: h });
    });
    return groups;
  }
  var now = dublinNow();
  (function renderHours() {
    var groups = groupHours(), dl = $("#hoursList");
    if (dl) {
      groups.forEach(function (g) {
        var label = g.from === g.to ? DAY_SHORT[g.from] : DAY_SHORT[g.from] + "–" + DAY_SHORT[g.to];
        var isToday = DAYS.indexOf(now.day) >= DAYS.indexOf(g.from) && DAYS.indexOf(now.day) <= DAYS.indexOf(g.to);
        var dt = el("dt", { text: label }), dd = el("dd", { text: g.h ? fmtTime(g.h[0]) + "–" + fmtTime(g.h[1]) : "Closed" });
        if (isToday) { dt.className = "today"; dd.className = "today"; }
        dl.appendChild(dt); dl.appendChild(dd);
      });
    }
    var faq = $("#faqHours");
    if (faq) {
      var bits = groups.filter(function (g) { return g.h; }).map(function (g) {
        var days = g.from === g.to ? DAY_LONG[g.from] : DAY_LONG[g.from] + " to " + DAY_LONG[g.to];
        return days + " " + fmtTime(g.h[0]) + " to " + fmtTime(g.h[1]);
      });
      if (bits.length) faq.textContent = bits.join(", ") + "." + (has.whatsapp ? " Send a WhatsApp any time and Paddy will get back to you." : "");
    }
    var addr = $("#footerAddr"), a = S.address || {};
    if (addr) {
      var line = S.showStreetAddress ? [a.street, a.area, a.town, a.county, a.eircode] : [a.area, a.town, a.county];
      addr.textContent = line.filter(Boolean).join(", ");
    }
  })();

  (function openStatus() {
    var wrap = $("#openStatus"), txt = $("#openText");
    if (!wrap || !txt || !Object.keys(hours).length) return;
    var today = hours[now.day];
    if (today && now.mins >= toMins(today[0]) && now.mins < toMins(today[1])) {
      txt.textContent = "Open now, until " + fmtTime(today[1]);
    } else {
      wrap.classList.add("closed");
      if (today && now.mins < toMins(today[0])) {
        txt.textContent = "Opens today at " + fmtTime(today[0]);
      } else {
        var i = DAYS.indexOf(now.day);
        for (var k = 1; k <= 7; k++) {
          var d = DAYS[(i + k) % 7], h = hours[d];
          if (h) { txt.textContent = "Opens " + (k === 1 ? "tomorrow" : DAY_LONG[d]) + " at " + fmtTime(h[0]); break; }
        }
      }
    }
    wrap.hidden = !txt.textContent;
  })();

  (function season() {
    var box = $("#seasonNote"); if (!box) return;
    var m = now.month, s;
    if (m === 11) s = ["December", "Visitors coming for Christmas? Get the small jobs off the list before the house fills up."];
    else if (m <= 1) s = ["Storm season", "Fence down, a door swollen from the damp, a leak you've only just noticed? Storm repairs, sorted."];
    else if (m <= 4) s = ["Spring", "Outside painting season is starting. Get the front of the house on the list early."];
    else if (m <= 7) s = ["Summer", "Long dry days are the best for outside painting, fences and sheds."];
    else s = ["Before winter", "Cold rooms, draughty doors, thin attic insulation. Sort them before the heating's on full."];
    $("#seasonTag").textContent = s[0]; $("#seasonText").textContent = s[1]; box.hidden = false;
  })();

  /* ------------------------------------------------------------------ jobs catalogue */
  /* x / y are positions on the 800 x 540 house drawing */
  var JOBS = [
    { id: "attic",    room: "Attic",        x: 300, y: 188, label: "Cold upstairs",                   list: "Top up the attic insulation",        detail: "A lot of the heat goes straight out through the roof. Topping up the attic is one of the cheapest ways to a warmer house." },
    { id: "seal",     room: "Bathroom",     x: 215, y: 300, label: "Black mould on the bath seal",    list: "Strip and re-seal round the bath",   detail: "Old sealant out, cleaned and dried, fresh silicone in, so the water stays where it should." },
    { id: "tap",      room: "Bathroom",     x: 305, y: 282, label: "Dripping tap or running toilet",  list: "Fix the dripping tap / running toilet", detail: "Washers, cartridges and cisterns that won't stop filling. Small plumbing repairs, sorted." },
    { id: "hall",     room: "Hall & stairs",x: 390, y: 300, label: "Scuffed hall, stairs and landing",list: "Paint the hall, stairs & landing",   detail: "The busiest part of the house and the first thing visitors see. Walls, ceilings, woodwork and banisters." },
    { id: "door",     room: "Bedroom",      x: 474, y: 282, label: "Door that sticks",                list: "Sort the door that sticks",          detail: "Hinges tightened, door planed and re-hung so it closes with one hand again." },
    { id: "flatpack", room: "Bedroom",      x: 530, y: 330, label: "Flat-pack still in the box",      list: "Build the flat-pack wardrobe",       detail: "Wardrobes, beds, desks and drawers, built, levelled and fixed to the wall where they need to be." },
    { id: "crack",    room: "Bedroom",      x: 596, y: 242, label: "Crack across the ceiling",        list: "Fix and paint the ceiling crack",    detail: "Cracks opened up, filled, sanded and painted, so they don't come straight back." },
    { id: "cupboard", room: "Kitchen",      x: 292, y: 394, label: "Cupboard door hanging off",       list: "Fix the kitchen cupboard doors",     detail: "New hinges, adjusted so the doors line up and close properly." },
    { id: "leak",     room: "Kitchen",      x: 268, y: 462, label: "Leak under the sink",             list: "Fix the leak under the sink",        detail: "Leaking traps and connections found and fixed before they rot the bottom of the unit." },
    { id: "makeover", room: "Front room",   x: 524, y: 394, label: "The whole room needs doing",      list: "Full room makeover",                 detail: "Strip back, insulate, new plasterboard, plaster, paint and floor. See the six steps further down." },
    { id: "tv",       room: "Front room",   x: 608, y: 400, label: "TV and shelves waiting to go up", list: "Mount the TV and put up shelves",    detail: "Fixed properly for the wall you have, level, with the cables tidied away." },
    { id: "floor",    room: "Front room",   x: 504, y: 482, label: "Worn-out floor",                  list: "Lay a new laminate floor",           detail: "Old floor up, underlay down, new laminate laid, with skirting or trims to finish the edges." },
    { id: "paint",    room: "Outside",      x: 110, y: 414, label: "Sea air peeling the paint",       list: "Paint the front of the house",       detail: "This close to the sea, paint takes a beating. Scraped back, primed and repainted with proper exterior paint." },
    { id: "fence",    room: "Garden",       x: 746, y: 462, label: "Fence panel down since the storm",list: "Fix the fence",                      detail: "Panels replaced, posts made solid and gates re-hung." }
  ];
  var byId = {}; JOBS.forEach(function (j) { byId[j.id] = j; });

  /* ------------------------------------------------------------------ the list (shared state) */
  var KEY = "handy-paddy-list";
  var list = (function load() {
    try {
      var a = JSON.parse(store.get(KEY) || "[]");
      return Array.isArray(a) ? a.filter(function (x) { return x && typeof x.text === "string" && typeof x.id === "string"; }).slice(0, 40) : [];
    } catch (e) { return []; }
  })();
  function save() { store.set(KEY, JSON.stringify(list)); }
  function hasJob(id) { return list.some(function (j) { return j.id === id; }); }
  function addJob(id) { if (hasJob(id) || !byId[id]) return false; list.push({ id: id, text: byId[id].list }); save(); render(id); return true; }
  function removeJob(id) { list = list.filter(function (j) { return j.id !== id; }); save(); render(); }
  function addCustom(text) {
    text = String(text || "").replace(/\s+/g, " ").trim().slice(0, 90);
    if (!text) return false;
    var id = "c" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    list.push({ id: id, text: text }); save(); render(id); return true;
  }

  var X_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  function render(newId) {
    $$("[data-joblist]").forEach(function (ol) {
      ol.textContent = "";
      if (!list.length) {
        ol.appendChild(el("li", { class: "empty", text: "Nothing on it yet. Tap the house, or write a job below." }));
        return;
      }
      list.forEach(function (job) {
        var rm = el("button", { type: "button", class: "job-rm", "data-remove": job.id, "aria-label": "Remove " + job.text });
        rm.innerHTML = X_ICON;
        var li = el("li", null, [el("span", { class: "job-text", text: job.text }), rm]);
        if (job.id === newId) li.className = "is-new";
        ol.appendChild(li);
      });
    });
    var n = list.length, label = n === 1 ? "1 job" : n + " jobs";
    $$("[data-list-count]").forEach(function (c) { c.textContent = label; });
    $$("[data-list-badge]").forEach(function (b) { b.textContent = String(n); b.hidden = n === 0; });
    $$("[data-clear-list]").forEach(function (b) { b.hidden = n === 0; });
    $$("[data-job]").forEach(function (b) { b.setAttribute("aria-pressed", String(hasJob(b.getAttribute("data-job")))); });
  }

  doc.addEventListener("click", function (e) {
    var rm = e.target.closest("[data-remove]");
    if (rm) { removeJob(rm.getAttribute("data-remove")); return; }
    var clr = e.target.closest("[data-clear-list]");
    if (clr) {
      var backup = list.slice();
      list = []; save(); render();
      toast("List cleared.", { label: "Undo", run: function () { list = backup; save(); render(); } });
      return;
    }
    var add = e.target.closest("[data-add-job]");
    if (add) { if (addJob(add.getAttribute("data-add-job"))) toast("Added “" + byId[add.getAttribute("data-add-job")].list + "” to your list."); }
  });
  $$("[data-joblist-add]").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = $("input", f);
      if (addCustom(input.value)) { input.value = ""; input.focus(); }
    });
  });

  /* ------------------------------------------------------------------ house hotspots + chips */
  var statusTag = null, statusText = $("#finderStatusText");
  var PLUS_TICK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-plus" d="M12 5v14M5 12h14"/><path class="i-tick" d="M5 12.5l4.5 4.5L19 7"/></svg>';
  function setStatus(job, added) {
    if (!statusText) return;
    statusTag = statusTag || $("#finderStatus .fs-tag");
    statusTag.textContent = added ? "Added" : "Removed";
    statusTag.classList.toggle("added", added);
    statusText.textContent = "";
    statusText.appendChild(el("b", { text: job.list }));
    statusText.appendChild(doc.createTextNode(added ? ". " + job.detail : " is off your list."));
  }
  function toggleFromUi(id) {
    var job = byId[id]; if (!job) return;
    if (hasJob(id)) { removeJob(id); setStatus(job, false); } else { addJob(id); setStatus(job, true); }
  }
  var spots = $("#hotspots");
  if (spots) {
    JOBS.forEach(function (j, i) {
      var b = el("button", { type: "button", class: "hs", "data-job": j.id, "aria-pressed": "false", "aria-label": j.room + ": " + j.label });
      b.style.left = (j.x / 800 * 100) + "%";
      b.style.top = (j.y / 540 * 100) + "%";
      b.style.setProperty("--n", String(i));
      if (j.x > 660) b.classList.add("edge-r");
      if (j.x < 150) b.classList.add("edge-l");
      if (j.y < 170) b.classList.add("below");
      b.innerHTML = PLUS_TICK;
      b.appendChild(el("span", { class: "hs-label", "aria-hidden": "true", text: j.label }));
      b.addEventListener("click", function () { toggleFromUi(j.id); });
      spots.appendChild(b);
    });
  }
  var chips = $("#jobChips");
  if (chips) {
    JOBS.forEach(function (j) {
      var c = el("button", { type: "button", class: "chip", "data-job": j.id, "aria-pressed": "false" }, [j.label]);
      c.addEventListener("click", function () { toggleFromUi(j.id); });
      chips.appendChild(c);
    });
  }
  render();

  /* "Send this list" buttons: focus the form after the jump */
  $$("[data-goto-quote]").forEach(function (a) {
    a.addEventListener("click", function () {
      setTimeout(function () { var t = $("#qTown"); if (t) t.focus({ preventScroll: true }); }, 500);
    });
  });

  /* ------------------------------------------------------------------ makeover cutaway */
  var STEPS = {
    0: ["The whole job", "Each layer only goes on once the one underneath is right. Cut a corner on one and it shows in the finish. Tap a step to see what it's for."],
    1: ["Step 1 · Strip back", "Old, cracked or damp plasterboard comes off, back to the blockwork. Now you can see what's going on behind the wall before anything new goes up."],
    2: ["Step 2 · Insulate", "With the wall open, insulation goes in before it's closed up again. It's the easiest it will ever be to do, and you'll feel it when the heating's on."],
    3: ["Step 3 · Board", "New plasterboard, fixed straight and flat, with the joints taped so they don't show through later."],
    4: ["Step 4 · Plaster", "A skim coat over the boards for a smooth, hard finish. Fresh plaster is pink and has to dry out properly before any paint goes near it."],
    5: ["Step 5 · Paint", "A watered-down mist coat first so the paint grips the new plaster, then the colour you picked, with clean lines at the ceiling and skirting."],
    6: ["Step 6 · Floor", "Old floor up, underlay down, new laminate laid, and skirting or trims to finish the edges."]
  };
  var BANDS = { 1: [20, 40, 130, 360], 2: [150, 40, 118, 360], 3: [268, 40, 118, 360], 4: [386, 40, 118, 360], 5: [504, 40, 276, 340], 6: [622, 380, 158, 70] };
  var cut = $("#cutaway"), spot = $("#cutSpot"), frame = $("#cutFrame");
  function setStep(n) {
    if (!cut) return;
    cut.setAttribute("data-active", String(n));
    $$("#cutSteps button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-step") === n)); });
    $("#stepLabel").textContent = STEPS[n][0];
    $("#stepText").textContent = STEPS[n][1];
    if (n && BANDS[n]) {
      var r = BANDS[n];
      spot.setAttribute("d", "M0 0H800V470H0Z M" + r[0] + " " + r[1] + "h" + r[2] + "v" + r[3] + "h" + (-r[2]) + "Z");
      frame.setAttribute("x", r[0]); frame.setAttribute("y", r[1]); frame.setAttribute("width", r[2]); frame.setAttribute("height", r[3]);
    }
  }
  if (cut) {
    var current = 0;
    $$("#cutSteps button").forEach(function (b) {
      b.addEventListener("click", function () { var n = +b.getAttribute("data-step"); current = current === n ? 0 : n; setStep(current); });
    });
    $("svg", cut).addEventListener("click", function (e) {
      var r = this.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 800, y = (e.clientY - r.top) / r.height * 470;
      var n = 0;
      if (y > 380 && x > 622) n = 6;
      else if (y >= 40 && y <= 400) n = x < 150 ? 1 : x < 268 ? 2 : x < 386 ? 3 : x < 504 ? 4 : 5;
      if (n) { current = current === n ? 0 : n; setStep(current); }
    });
    setStep(0);
  }

  /* ------------------------------------------------------------------ reviews */
  var grid = $("#reviewGrid"), reviews = S.reviews || [];
  if (grid) {
    if (!reviews.length) grid.hidden = true;
    reviews.forEach(function (r) {
      var stars = r.stars ? el("span", { class: "stars", role: "img", "aria-label": r.stars + " out of 5 stars", text: "★★★★★".slice(0, r.stars) }) : null;
      var top = el("div", { style: "display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap" }, [r.tag ? el("span", { class: "review-tag", text: r.tag }) : null, stars]);
      grid.appendChild(el("figure", { class: "review" }, [
        top,
        el("blockquote", null, [el("p", { text: r.text })]),
        el("figcaption", null, [el("b", { text: r.name || "Customer" }), r.meta ? el("span", { text: r.meta }) : null])
      ]));
    });
  }

  /* ------------------------------------------------------------------ areas map + list */
  var areas = (S.areas || []).slice();
  var dots = $("#mapDots"), alist = $("#areaList");
  function km(a) { return Math.round(Math.hypot(a.x || 0, a.y || 0)); }
  if (dots) {
    var homeG = null;
    areas.forEach(function (a) {
      if (typeof a.x !== "number" || typeof a.y !== "number") return;
      var x = a.x, y = -a.y;
      if (a.home) {
        homeG = svgEl("g", {});
        homeG.appendChild(svgEl("path", { class: "home-pin", d: "M" + x + " " + y + "c-1.3-1.5-2.3-2.8-2.3-4a2.3 2.3 0 0 1 4.6 0c0 1.2-1 2.5-2.3 4Z" }));
        homeG.appendChild(svgEl("circle", { cx: x, cy: y - 4.05, r: ".8", fill: "#10263A" }));
        var t = svgEl("text", { class: "home-label", x: x - .6, y: y + 2.3, "text-anchor": "middle" }); t.textContent = a.name;
        homeG.appendChild(t);
        return;
      }
      dots.appendChild(svgEl("circle", { class: "town-dot", cx: x, cy: y, r: ".62" }));
      var left = a.side !== "r";
      var lab = svgEl("text", { class: "town-label" + (a.sea ? " on-sea" : ""), x: x + (left ? -1.1 : 1.1), y: y + .48 + (a.nudge || 0), "text-anchor": left ? "end" : "start" });
      lab.textContent = a.name;
      dots.appendChild(lab);
    });
    if (homeG) dots.appendChild(homeG);
  }
  if (alist) {
    areas.slice().sort(function (a, b) { return km(a) - km(b); }).forEach(function (a) {
      var li = el("li", null, [a.name, " ", el("small", { text: a.home ? "home base" : km(a) + " km" })]);
      if (a.home) li.className = "home";
      alist.appendChild(li);
    });
  }

  /* ------------------------------------------------------------------ quote form */
  var form = $("#quoteForm");
  var townSel = $("#qTown");
  if (townSel) {
    areas.forEach(function (a) { townSel.appendChild(el("option", { value: a.name, text: a.name })); });
    townSel.appendChild(el("option", { value: "Somewhere else nearby", text: "Somewhere else nearby" }));
  }
  function val(name) { var f = form.elements[name]; if (!f) return ""; if (f.length && !f.tagName) { for (var i = 0; i < f.length; i++) if (f[i].checked) return f[i].value; return ""; } return (f.value || "").trim(); }
  function composeMessage() {
    var lines = ["Hi Paddy, I'd like a price for " + (list.length === 1 ? "this job" : "these jobs") + ":"];
    list.forEach(function (j, i) { lines.push((i + 1) + ". " + j.text); });
    var notes = val("notes");
    if (!list.length && notes) lines.push("- " + notes);
    lines.push("");
    if (val("town")) lines.push("Area: " + val("town"));
    if (val("property")) lines.push("Property: " + val("property"));
    if (val("timing")) lines.push("When: " + val("timing"));
    if (notes && list.length) lines.push("Notes: " + notes);
    if (val("name") || val("phone")) { lines.push(""); if (val("name")) lines.push("Name: " + val("name")); if (val("phone")) lines.push("Phone: " + val("phone")); if (val("email")) lines.push("Email: " + val("email")); }
    return lines.join("\n");
  }
  function showError(msg) { var e = $("#qfError"); e.textContent = msg; e.hidden = !msg; if (msg) e.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
  function markInvalid(id, bad) { var f = $("#" + id); if (!f) return; var wrap = f.closest(".field, .consent"); if (wrap) wrap.classList.toggle("invalid", bad); f.setAttribute("aria-invalid", String(bad)); }
  function validate(full) {
    var problems = [];
    var hasWork = list.length > 0 || val("notes").length > 3;
    if (!hasWork) problems.push("add at least one job to your list (or describe it in the box)");
    if (full) {
      var bad = {
        qTown: !val("town"),
        qName: val("name").length < 2,
        qPhone: (val("phone").match(/\d/g) || []).length < 7,
        qConsent: !$("#qConsent").checked
      };
      Object.keys(bad).forEach(function (k) { markInvalid(k, bad[k]); });
      if (bad.qTown) problems.push("pick the town or area");
      if (bad.qName) problems.push("add your name");
      if (bad.qPhone) problems.push("add a phone number Paddy can call");
      if (bad.qConsent) problems.push("tick the box so Paddy can contact you");
    }
    if (problems.length) { showError("Nearly there. Please " + problems.join(", ") + "."); return false; }
    showError(""); return true;
  }
  function done(title, text, preview) {
    $("#qfDoneTitle").textContent = title;
    $("#qfDoneText").textContent = text;
    var pre = $("#qfPreview");
    if (preview) { pre.textContent = preview; pre.hidden = false; } else pre.hidden = true;
    $$(".qf-group, .qf-actions, #qfError", form).forEach(function (n) { n.hidden = true; });
    var d = $("#qfDone"); d.hidden = false; d.focus();
    d.scrollIntoView({ block: "center", behavior: "smooth" });
  }
  function waUrl(text) { return "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text); }

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!validate(true)) return;
      if (form.elements._gotcha && form.elements._gotcha.value) { done("Thanks, that's sent.", "Paddy will be in touch."); return; }
      var message = composeMessage();
      if (S.previewMode) {
        done("Concept preview", "On the live site, this goes straight to Paddy. This is what he'd receive:", message);
        return;
      }
      if (S.formEndpoint) {
        var btn = $("#qfSubmit"); btn.disabled = true; btn.textContent = "Sending…";
        var payload = { name: val("name"), phone: val("phone"), email: val("email"), town: val("town"), property: val("property"), timing: val("timing"), jobs: list.map(function (j) { return j.text; }).join("\n"), notes: val("notes"), message: message, _subject: "New job list from the website" };
        if (S.formAccessKey) payload.access_key = S.formAccessKey;
        fetch(S.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) })
          .then(function (r) { if (!r.ok) throw new Error("bad status"); list = []; save(); render(); done("Your list is with Paddy.", "He'll be in touch to talk it through. Got photos? Send them on WhatsApp."); })
          .catch(function () { showError("That didn't send. Check your connection and try again" + (has.phone ? ", or call " + S.phoneDisplay : "") + "."); })
          .then(function () { btn.disabled = false; btn.textContent = "Send my list to Paddy"; });
        return;
      }
      if (has.whatsapp) { window.open(waUrl(message), "_blank", "noopener"); done("Nearly done.", "WhatsApp has opened with your list ready. Press send there and it's with Paddy."); return; }
      if (has.email) { window.location.href = "mailto:" + S.email + "?subject=" + encodeURIComponent("Job list from the website") + "&body=" + encodeURIComponent(message); done("Nearly done.", "Your email app has opened with your list ready. Press send and it's with Paddy."); }
    });

    var waBtn = $("#qfWhatsApp");
    if (waBtn) waBtn.addEventListener("click", function () {
      if (!validate(false)) return;
      var message = composeMessage();
      if (S.previewMode) { done("Concept preview", "On the live site, this opens WhatsApp with your list typed out and ready to send to Paddy:", message); return; }
      window.open(waUrl(message), "_blank", "noopener");
    });

    $$("input, select, textarea", form).forEach(function (f) {
      f.addEventListener("input", function () { var w = f.closest(".field, .consent"); if (w && w.classList.contains("invalid")) { w.classList.remove("invalid"); f.removeAttribute("aria-invalid"); } });
    });
  }

  /* ------------------------------------------------------------------ hero: the tape measure pulls out of its case */
  (function tapeIntro() {
    var blade = $("#tapeBlade");
    if (!blade || !doc.documentElement.classList.contains("motion") || typeof blade.getBBox !== "function") return;
    var anim = svgEl("animateTransform", { attributeName: "transform", type: "scale", from: "0.04 1", to: "1 1", dur: "1.15s", begin: "indefinite", fill: "freeze", calcMode: "spline", keyTimes: "0;1", keySplines: "0.16 0.84 0.24 1" });
    if (typeof anim.beginElement !== "function") return;
    blade.setAttribute("transform", "scale(0.04 1)");
    blade.appendChild(anim);
    setTimeout(function () {
      try { anim.beginElement(); } catch (e) { blade.removeAttribute("transform"); }
    }, 350);
  })();

  /* ------------------------------------------------------------------ action bar: tuck away over the form */
  var bar = $("#actionBar"), quote = $("#quote");
  if (bar && quote && "IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { bar.classList.toggle("tucked", en.isIntersecting); });
    }, { rootMargin: "0px 0px -30% 0px" }).observe(quote);
  }
})();
