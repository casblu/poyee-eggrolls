/* Po Yee's Eggrolls — sample cart / order builder. Prices and contacts are placeholders. */
(function () {
  "use strict";

  // PLACEHOLDERS — replace before any public use.
  const PLACEHOLDERS = {
    phone: "+15550100000",
    email: "orders@example.com",
    shopName: "Po Yee's Eggrolls",
  };

  const MENU = {
    packs: [
      {
        id: "pack-beef-6",
        name: "Classic Beef 6-Pack",
        desc: "Six ready-to-heat beef eggrolls. Example filling and pack size.",
        size: "6 pieces · frozen or ready-to-heat",
        price: 12.00,
      },
      {
        id: "pack-beef-12",
        name: "Classic Beef 12-Pack",
        desc: "A dozen beef eggrolls for the freezer. Example item.",
        size: "12 pieces · frozen or ready-to-heat",
        price: 22.00,
      },
      {
        id: "pack-chicken-6",
        name: "Chicken 6-Pack",
        desc: "Six chicken eggrolls, packed to take home. Example item.",
        size: "6 pieces · frozen or ready-to-heat",
        price: 12.00,
      },
      {
        id: "pack-veggie-6",
        name: "Veggie 6-Pack",
        desc: "Cabbage and carrots filling. Example item.",
        size: "6 pieces · frozen or ready-to-heat",
        price: 11.00,
      },
      {
        id: "pack-party-24",
        name: "Party Tray",
        desc: "A mixed tray for gatherings. Example assortment: beef, chicken, and veggie.",
        size: "24 pieces · mixed · frozen or ready-to-heat",
        price: 42.00,
      },
      {
        id: "pack-sampler",
        name: "Mixed Sampler",
        desc: "A little of each example filling: beef, chicken, and veggie.",
        size: "12 pieces · mixed",
        price: 24.00,
      },
    ],
    fresh: [
      {
        id: "fresh-beef",
        name: "Fresh Beef Eggrolls",
        desc: "Made when you order, packed for pickup while crisp. Example item.",
        size: "Sold by the half-dozen",
        price: 10.00,
        unit: "half-dozen",
      },
      {
        id: "fresh-chicken",
        name: "Fresh Chicken Eggrolls",
        desc: "Fried to order. Example item.",
        size: "Sold by the half-dozen",
        price: 10.00,
        unit: "half-dozen",
      },
      {
        id: "fresh-veggie",
        name: "Fresh Veggie Eggrolls",
        desc: "Cabbage and carrots filling, fried to order. Example item.",
        size: "Sold by the half-dozen",
        price: 9.00,
        unit: "half-dozen",
      },
      {
        id: "fresh-dozen-mix",
        name: "Fresh Mixed Dozen",
        desc: "Twelve made-to-order eggrolls. Add a note in your message to choose the mix.",
        size: "12 pieces · mixed",
        price: 20.00,
        unit: "dozen",
      },
    ],
  };

  const money = (n) => "$" + n.toFixed(2);
  const byId = {};
  MENU.packs.concat(MENU.fresh).forEach((item) => {
    byId[item.id] = item;
  });

  const cart = new Map();
  const qtyState = {};

  function renderMenu(section) {
    const root = document.querySelector('[data-menu="' + section + '"]');
    if (!root) return;
    root.innerHTML = MENU[section]
      .map((item) => {
        qtyState[item.id] = qtyState[item.id] || 1;
        return (
          '<article class="card">' +
          '<div class="card-top">' +
          "<div><h3>" +
          escapeHtml(item.name) +
          '</h3><span class="placeholder-flag">sample price</span></div>' +
          '<div class="price">' +
          money(item.price) +
          (item.unit ? '<span class="pack-size"> / ' + escapeHtml(item.unit) + "</span>" : "") +
          "</div></div>" +
          '<p class="pack-size">' +
          escapeHtml(item.size) +
          "</p>" +
          "<p>" +
          escapeHtml(item.desc) +
          "</p>" +
          '<div class="add-row">' +
          '<div class="stepper">' +
          '<button type="button" class="qty-btn" data-dec="' +
          item.id +
          '" aria-label="Decrease quantity">−</button>' +
          '<span class="qty" data-qty="' +
          item.id +
          '">1</span>' +
          '<button type="button" class="qty-btn" data-inc="' +
          item.id +
          '" aria-label="Increase quantity">+</button>' +
          "</div>" +
          '<button type="button" class="add-btn" data-add="' +
          item.id +
          '">Add</button>' +
          "</div></article>"
        );
      })
      .join("");
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getQty(id) {
    return qtyState[id] || 1;
  }

  function setQty(id, n) {
    qtyState[id] = Math.max(1, Math.min(99, n));
    document.querySelectorAll('[data-qty="' + id + '"]').forEach((el) => {
      el.textContent = String(qtyState[id]);
    });
  }

  function addToCart(id) {
    const item = byId[id];
    if (!item) return;
    const add = getQty(id);
    const line = cart.get(id) || { id: id, qty: 0 };
    line.qty += add;
    cart.set(id, line);
    renderCart();
    openCart();
  }

  function removeFromCart(id) {
    cart.delete(id);
    renderCart();
  }

  function cartCount() {
    let n = 0;
    cart.forEach((line) => {
      n += line.qty;
    });
    return n;
  }

  function cartTotal() {
    let t = 0;
    cart.forEach((line) => {
      t += byId[line.id].price * line.qty;
    });
    return t;
  }

  function unitLabel(item, qty) {
    if (item.unit) return qty + " " + (qty === 1 ? item.unit : item.unit + "s");
    return "× " + qty;
  }

  // Order numbers: PY- plus 4 characters, no ambiguous 0/O/1/I/L.
  const ORDER_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let orderNumber = null;
  let orderType = "pickup";

  function newOrderNumber() {
    let out = "";
    const buf = new Uint32Array(4);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(buf);
    } else {
      for (let i = 0; i < 4; i++) buf[i] = Math.floor(Math.random() * 1e9);
    }
    for (let i = 0; i < 4; i++) out += ORDER_ALPHABET[buf[i] % ORDER_ALPHABET.length];
    return "PY-" + out;
  }

  function savedOrder() {
    try {
      return JSON.parse(sessionStorage.getItem("poyeeOrder") || "null");
    } catch (e) {
      return null;
    }
  }

  function saveOrder() {
    try {
      if (orderNumber) sessionStorage.setItem("poyeeOrder", JSON.stringify({ n: orderNumber, t: orderType }));
      else sessionStorage.removeItem("poyeeOrder");
    } catch (e) {}
  }

  (function restoreOrder() {
    const o = savedOrder();
    if (o && typeof o.n === "string") {
      orderNumber = o.n;
      if (o.t === "delivery" || o.t === "pickup") orderType = o.t;
    }
  })();

  function buildSummary() {
    const lines = [];
    lines.push("Order for " + PLACEHOLDERS.shopName + " (sample menu)");
    if (orderNumber) lines.push("Order number: " + orderNumber);
    lines.push("Order type: " + (orderType === "delivery" ? "Delivery" : "Pickup"));
    lines.push("");
    cart.forEach((line) => {
      const item = byId[line.id];
      const sub = item.price * line.qty;
      lines.push(
        "- " + item.name + " " + unitLabel(item, line.qty) + " — " + money(sub)
      );
    });
    lines.push("");
    lines.push("Estimated total (sample prices): " + money(cartTotal()));
    lines.push("");
    lines.push(orderType === "delivery" ? "Name: " : "Pickup name: ");
    if (orderType === "delivery") lines.push("Delivery address: ");
    lines.push(orderType === "delivery" ? "Preferred delivery time: " : "Preferred pickup time: ");
    lines.push("Notes: ");
    lines.push("");
    lines.push("This message was built from the sample website. Prices are examples.");
    return lines.filter((l, i, arr) => !(l === "" && arr[i - 1] === "")).join("\n");
  }

  function renderOrderNumber(count) {
    const wrap = document.querySelector("[data-order-number-wrap]");
    if (!wrap) return;
    if (count === 0) {
      wrap.hidden = true;
      return;
    }
    if (!orderNumber) {
      orderNumber = newOrderNumber();
      saveOrder();
    }
    wrap.hidden = false;
    wrap.querySelector("[data-order-number]").textContent = orderNumber;
    const link = wrap.querySelector("[data-track-link]");
    if (link) link.href = "?order=" + encodeURIComponent(orderNumber) + "#track";
    wrap.querySelectorAll('input[name="order-type"]').forEach((r) => {
      r.checked = r.value === orderType;
    });
  }

  function renderCart() {
    const count = cartCount();
    document.querySelectorAll("[data-cart-count]").forEach((el) => {
      el.textContent = String(count);
    });

    const list = document.querySelector("[data-cart-lines]");
    const empty = document.querySelector("[data-cart-empty]");
    const totalWrap = document.querySelector("[data-cart-total-wrap]");
    const totalEl = document.querySelector("[data-cart-total]");
    const sms = document.querySelector("[data-sms]");
    const mail = document.querySelector("[data-mail]");

    if (!list) return;

    if (count === 0) {
      list.innerHTML = "";
      orderNumber = null;
      saveOrder();
      renderOrderNumber(0);
      empty.hidden = false;
      totalWrap.hidden = true;
      sms.setAttribute("aria-disabled", "true");
      mail.setAttribute("aria-disabled", "true");
      sms.href = "#";
      mail.href = "#";
      return;
    }

    empty.hidden = true;
    renderOrderNumber(count);
    totalWrap.hidden = false;
    totalEl.textContent = money(cartTotal());

    list.innerHTML = Array.from(cart.values())
      .map((line) => {
        const item = byId[line.id];
        const sub = item.price * line.qty;
        return (
          "<li>" +
          '<span class="line-name">' +
          escapeHtml(item.name) +
          "</span>" +
          '<button type="button" class="line-remove" data-remove="' +
          item.id +
          '">Remove</button>' +
          '<span class="line-meta">' +
          escapeHtml(unitLabel(item, line.qty)) +
          " · sample " +
          money(sub) +
          "</span>" +
          "</li>"
        );
      })
      .join("");

    const body = buildSummary();
    const encoded = encodeURIComponent(body);
    sms.href = "sms:" + PLACEHOLDERS.phone + "?body=" + encoded;
    mail.href =
      "mailto:" +
      PLACEHOLDERS.email +
      "?subject=" +
      encodeURIComponent("Eggroll order (sample) — " + PLACEHOLDERS.shopName) +
      "&body=" +
      encoded;
    sms.setAttribute("aria-disabled", "false");
    mail.setAttribute("aria-disabled", "false");
  }

  const panel = document.getElementById("cart-panel");
  const backdrop = document.querySelector("[data-close-cart].cart-backdrop") || document.querySelector(".cart-backdrop");

  function openCart() {
    panel.hidden = false;
    backdrop.hidden = false;
    document.querySelectorAll("[data-open-cart]").forEach((btn) => {
      btn.setAttribute("aria-expanded", "true");
    });
  }

  function closeCart() {
    panel.hidden = true;
    backdrop.hidden = true;
    document.querySelectorAll("[data-open-cart]").forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
    });
  }

  document.addEventListener("click", (e) => {
    const add = e.target.closest("[data-add]");
    if (add) {
      addToCart(add.getAttribute("data-add"));
      return;
    }
    const inc = e.target.closest("[data-inc]");
    if (inc) {
      const id = inc.getAttribute("data-inc");
      setQty(id, getQty(id) + 1);
      return;
    }
    const dec = e.target.closest("[data-dec]");
    if (dec) {
      const id = dec.getAttribute("data-dec");
      setQty(id, getQty(id) - 1);
      return;
    }
    const remove = e.target.closest("[data-remove]");
    if (remove) {
      removeFromCart(remove.getAttribute("data-remove"));
      return;
    }
    if (e.target.closest("[data-open-cart]")) {
      openCart();
      return;
    }
    if (e.target.closest("[data-close-cart]")) {
      closeCart();
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target && e.target.name === "order-type") {
      orderType = e.target.value === "delivery" ? "delivery" : "pickup";
      saveOrder();
      renderCart();
    }
  });

  // ---------- Track your order ----------
  const STATUS_LABELS = {
    received: "Order received",
    preparing: "Preparing",
    frying: "Frying",
    out_for_delivery: "Out for delivery",
    ready_for_pickup: "Ready for pickup",
    delivered: "Delivered",
    picked_up: "Picked up",
  };
  const NOT_FOUND = "We may not have entered your order yet; check back in a few minutes or text us.";
  let trackedOrder = null;
  let refreshTimer = null;

  function stepsFor(type) {
    return type === "delivery"
      ? ["received", "preparing", "frying", "out_for_delivery", "delivered"]
      : ["received", "preparing", "frying", "ready_for_pickup", "picked_up"];
  }

  function normalizeOrder(v) {
    return String(v || "").trim().toUpperCase().replace(/\s+/g, "");
  }

  function formatTime(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || "");
    try {
      return d.toLocaleString("en-US", {
        timeZone: "America/New_York",
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      }) + " ET";
    } catch (e) {
      return d.toLocaleString();
    }
  }

  function resultBox() {
    return document.querySelector("[data-track-result]");
  }

  function renderNotFound(num, problem) {
    const box = resultBox();
    box.hidden = false;
    box.className = "track-result not-found";
    box.innerHTML =
      '<p class="track-order-id">Order <strong>' + escapeHtml(num) + "</strong></p>" +
      "<p>" + (problem ? escapeHtml(problem) : NOT_FOUND) + "</p>" +
      refreshRow();
  }

  function refreshRow() {
    return (
      '<div class="track-refresh"><button type="button" class="btn btn-ghost" data-track-refresh>Refresh</button>' +
      '<span class="muted tiny">Updates automatically every 60 seconds.</span></div>'
    );
  }

  function renderStatus(entry) {
    const type = entry.type === "delivery" ? "delivery" : "pickup";
    const steps = stepsFor(type);
    let idx = steps.indexOf(entry.status);
    // If a status belongs to the other type, map it to the matching step.
    if (idx === -1) {
      const alias = { out_for_delivery: "ready_for_pickup", ready_for_pickup: "out_for_delivery", delivered: "picked_up", picked_up: "delivered" };
      idx = steps.indexOf(alias[entry.status]);
    }
    const box = resultBox();
    box.hidden = false;
    box.className = "track-result";
    let html =
      '<div class="track-head"><p class="track-order-id">Order <strong>' + escapeHtml(entry.order) + "</strong>" +
      (entry.demo ? ' <span class="placeholder-flag">demo</span>' : "") +
      '</p><span class="track-type">' + (type === "delivery" ? "Delivery" : "Pickup") + "</span></div>";
    if (idx === -1) {
      html += "<p>Status: " + escapeHtml(entry.status || "unknown") + "</p>";
    } else {
      html += '<ol class="steps" aria-label="Order progress">';
      steps.forEach((st, i) => {
        const state = i < idx ? "done" : i === idx ? "current" : "todo";
        html +=
          '<li class="step ' + state + '"' + (state === "current" ? ' aria-current="step"' : "") + ">" +
          '<span class="step-dot" aria-hidden="true">' + (state === "done" ? "✓" : String(i + 1)) + "</span>" +
          '<span class="step-label">' + escapeHtml(STATUS_LABELS[st]) + "</span></li>";
      });
      html += "</ol>";
      html += '<p class="track-current">Current step: <strong>' + escapeHtml(STATUS_LABELS[steps[idx]]) + "</strong></p>";
    }
    if (entry.eta) html += '<p class="track-eta">Estimated: <strong>' + escapeHtml(entry.eta) + "</strong></p>";
    if (entry.note) html += '<p class="track-note">' + escapeHtml(entry.note) + "</p>";
    if (entry.updated) html += '<p class="muted tiny">Last updated: ' + escapeHtml(formatTime(entry.updated)) + "</p>";
    html += refreshRow();
    box.innerHTML = html;
  }

  function lookupOrder(num, silent) {
    const box = resultBox();
    if (!num) return;
    trackedOrder = num;
    if (!silent || box.hidden) {
      box.hidden = false;
      box.className = "track-result";
      box.innerHTML = "<p>Checking order " + escapeHtml(num) + "…</p>";
    }
    fetch("orders.json?t=" + Date.now(), { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      })
      .then((data) => {
        if (trackedOrder !== num) return;
        const list = Array.isArray(data) ? data : (data && data.orders) || [];
        const entry = list.find((o) => normalizeOrder(o.order) === num);
        if (entry) renderStatus(entry);
        else renderNotFound(num);
      })
      .catch(() => {
        if (trackedOrder !== num) return;
        renderNotFound(num, "We couldn't load order statuses right now. Please try Refresh in a moment.");
      });
    startAutoRefresh();
  }

  function startAutoRefresh() {
    if (refreshTimer) return;
    refreshTimer = setInterval(() => {
      if (trackedOrder && !document.hidden) lookupOrder(trackedOrder, true);
    }, 60000);
  }

  function orderFromUrl() {
    const q = new URLSearchParams(location.search).get("order");
    if (q) return normalizeOrder(q);
    const h = location.hash || "";
    const m = h.match(/^#track=(.+)$/i);
    if (m) return normalizeOrder(decodeURIComponent(m[1]));
    return null;
  }

  function trackFromUrl(scroll) {
    const num = orderFromUrl();
    if (!num) return;
    const input = document.querySelector("[data-track-input]");
    if (input) input.value = num;
    lookupOrder(num);
    if (scroll) {
      const sec = document.getElementById("track");
      if (sec) setTimeout(() => sec.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
    }
  }

  const trackForm = document.querySelector("[data-track-form]");
  if (trackForm) {
    trackForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.querySelector("[data-track-input]");
      const num = normalizeOrder(input.value);
      if (!num) {
        input.focus();
        return;
      }
      input.value = num;
      lookupOrder(num);
    });
  }

  document.addEventListener("click", (e) => {
    const demo = e.target.closest("[data-demo]");
    if (demo) {
      const num = demo.getAttribute("data-demo");
      const input = document.querySelector("[data-track-input]");
      if (input) input.value = num;
      lookupOrder(num);
      return;
    }
    if (e.target.closest("[data-track-refresh]") && trackedOrder) {
      lookupOrder(trackedOrder, true);
      return;
    }
    if (e.target.closest("[data-track-link]")) closeCart();
  });

  window.addEventListener("hashchange", () => trackFromUrl(true));
  trackFromUrl(true);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) closeCart();
  });

  renderMenu("packs");
  renderMenu("fresh");
  renderCart();
})();
