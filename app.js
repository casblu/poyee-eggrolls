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
        desc: "Cabbage, carrot, and mushroom-style filling. Example item.",
        size: "6 pieces · frozen or ready-to-heat",
        price: 11.00,
      },
      {
        id: "pack-shrimp-6",
        name: "Shrimp-Style 6-Pack",
        desc: "Shrimp-style filling. Example item — confirm shellfish if this becomes real.",
        size: "6 pieces · frozen or ready-to-heat",
        price: 15.00,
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
        desc: "A little of each example filling: beef, chicken, veggie, and shrimp-style.",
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
        desc: "Vegetable filling, fried to order. Example item.",
        size: "Sold by the half-dozen",
        price: 9.00,
        unit: "half-dozen",
      },
      {
        id: "fresh-shrimp",
        name: "Fresh Shrimp-Style Eggrolls",
        desc: "Shrimp-style filling, fried to order. Example item.",
        size: "Sold by the half-dozen",
        price: 13.00,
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

  function buildSummary() {
    const lines = [];
    lines.push("Order for " + PLACEHOLDERS.shopName + " (sample menu)");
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
    lines.push("Pickup name: ");
    lines.push("Preferred pickup time: ");
    lines.push("Notes: ");
    lines.push("");
    lines.push("This message was built from the sample website. Prices are examples.");
    return lines.join("\n");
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
      empty.hidden = false;
      totalWrap.hidden = true;
      sms.setAttribute("aria-disabled", "true");
      mail.setAttribute("aria-disabled", "true");
      sms.href = "#";
      mail.href = "#";
      return;
    }

    empty.hidden = true;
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

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) closeCart();
  });

  renderMenu("packs");
  renderMenu("fresh");
  renderCart();
})();
