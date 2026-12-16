/* Soft7 doors: live chain line, elapsed timer, optional next-door countdown, and the door poll.
   No wallet, no cookies, no personal data. Reads public chain state only. */
(function () {
  "use strict";
  var RPC = "https://rpc.mainnet.chain.robinhood.com";
  var GENESIS = "0x5db625c49b2a9DD40464069fc16B9a2f3B11bF3d";
  var MAX = 77;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- live chain line: one batched public read every 8 seconds ---- */
  $all("[data-chain-live]").forEach(function (box) {
    var out = box.querySelector("[data-chain-text]");
    if (!out || !window.fetch) return;
    var staticText = out.textContent;
    var lastOk = 0, timer = null;
    function render(block, supply) {
      box.classList.add("is-live");
      out.textContent = "Live \u00b7 block " + block.toLocaleString("en-US") + " \u00b7 " + supply + " of " + MAX + " on-chain";
    }
    function stale() {
      if (Date.now() - lastOk > 30000) { box.classList.remove("is-live"); out.textContent = staticText; }
    }
    function read() {
      if (document.hidden) return;
      fetch(RPC, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify([
          { jsonrpc: "2.0", id: 1, method: "eth_blockNumber", params: [] },
          { jsonrpc: "2.0", id: 2, method: "eth_call", params: [{ to: GENESIS, data: "0x18160ddd" }, "latest"] }
        ])
      }).then(function (r) { return r.json(); }).then(function (rows) {
        var byId = {};
        (rows || []).forEach(function (x) { byId[x.id] = x; });
        var block = parseInt(byId[1] && byId[1].result, 16);
        var supply = parseInt(byId[2] && byId[2].result, 16);
        if (isFinite(block) && isFinite(supply)) { lastOk = Date.now(); render(block, supply); } else { stale(); }
      }).catch(stale);
    }
    read();
    timer = setInterval(read, 8000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) read(); });
  });

  /* ---- elapsed timer: counts up from a real timestamp in data-since ---- */
  $all("[data-since]").forEach(function (el) {
    var t0 = Date.parse(el.getAttribute("data-since"));
    var val = el.querySelector("[data-since-val]");
    if (!isFinite(t0) || !val) { el.hidden = true; return; }
    function tick() {
      var s = Math.max(0, Math.floor((Date.now() - t0) / 1000));
      var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
      val.textContent = d + "d " + pad(h) + ":" + pad(m) + ":" + pad(x);
    }
    tick();
    setInterval(tick, 1000);
  });

  /* ---- next-door countdown: hidden while data-next-door is empty. Tesla sets the date. ---- */
  $all("[data-next-door]").forEach(function (el) {
    var t1 = Date.parse(el.getAttribute("data-next-door") || "");
    if (!isFinite(t1) || t1 <= Date.now()) { el.hidden = true; return; }
    var u = { d: el.querySelector("[data-nd-d]"), h: el.querySelector("[data-nd-h]"), m: el.querySelector("[data-nd-m]"), s: el.querySelector("[data-nd-s]") };
    var iv;
    function tick() {
      var s = Math.floor((t1 - Date.now()) / 1000);
      if (s <= 0) { el.hidden = true; clearInterval(iv); return; }
      u.d.textContent = pad(Math.floor(s / 86400));
      u.h.textContent = pad(Math.floor(s % 86400 / 3600));
      u.m.textContent = pad(Math.floor(s % 3600 / 60));
      u.s.textContent = pad(s % 60);
    }
    tick();
    el.hidden = false;
    iv = setInterval(tick, 1000);
  });

  /* ---- door poll ----
     data-poll-endpoint is empty today, so nothing is sent and no counts are shown.
     When an endpoint is set later:
       POST {door:"<id>"} (no other data) when a visitor picks.
       GET returns {"reveal":true,"counts":{"<id>":n}}; counts show only when reveal is true. */
  $all("[data-poll]").forEach(function (poll) {
    var KEY = poll.getAttribute("data-poll-key") || "soft7-door-poll";
    var endpoint = (poll.getAttribute("data-poll-endpoint") || "").trim();
    var btns = $all("[data-door]", poll);
    var status = poll.querySelector("[data-poll-status]");
    var note = poll.querySelector("[data-poll-note]");
    var SEALED = "Your vote is saved. The tally opens when the clan is revealed.";
    var voted = null;

    function store(get, v) {
      try { return get ? window.localStorage.getItem(KEY) : window.localStorage.setItem(KEY, v); } catch (e) { return null; }
    }
    function lockAll() {
      btns.forEach(function (b) { b.setAttribute("aria-disabled", "true"); });
      poll.classList.add("has-voted");
    }
    function apply(id, animate) {
      var chosen = null;
      btns.forEach(function (b) {
        var on = b.getAttribute("data-door") === id;
        b.setAttribute("aria-pressed", on ? "true" : "false");
        if (on) { chosen = b; }
      });
      if (!chosen) return;
      voted = id;
      lockAll();
      chosen.classList.add("is-unlocking");
      var done = function () {
        chosen.classList.remove("is-unlocking");
        chosen.classList.add("is-unlocked");
        var tag = chosen.querySelector(".door-tag"); if (tag) tag.textContent = "Your pick";
        if (status) status.textContent = SEALED;
        if (note) note.textContent = "Saved on this device only. No wallet, no email.";
      };
      if (animate && !reduce) { setTimeout(done, 900); } else { done(); }
    }
    function counts() {
      if (!endpoint || !window.fetch) return;
      fetch(endpoint, { headers: { accept: "application/json" } }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || j.reveal !== true || !j.counts) return;
        btns.forEach(function (b) {
          var n = j.counts[b.getAttribute("data-door")];
          var slot = b.querySelector("[data-door-count]");
          if (slot && typeof n === "number" && isFinite(n)) { slot.textContent = n.toLocaleString("en-US"); slot.hidden = false; }
        });
      }).catch(function () {});
    }

    btns.forEach(function (b) {
      b.addEventListener("click", function () {
        if (voted) return;
        var id = b.getAttribute("data-door");
        store(false, id);
        apply(id, true);
        if (endpoint && window.fetch) {
          fetch(endpoint, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ door: id }) }).catch(function () {});
        }
      });
    });

    var saved = store(true);
    if (saved) { apply(saved, false); }
    counts();
  });
})();
