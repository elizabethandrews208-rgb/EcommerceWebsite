 (function () {
  var $ = function (id) { return document.getElementById(id); };

  // ---- Settings: change these to suit your store ----
  var CURRENCY = "$";
  var FREE_SHIPPING_AT = 75;
  var SHIPPING_FEE = 6;

  // ---- Products (each image lives in the images/ folder; swap in your own photos) ----
  var PRODUCTS = [
    { id: 1, name: "Stoneware Mug Set", cat: "Kitchen", price: 28, rating: 4.8, img: "images/p1.svg" },
    { id: 2, name: "Cast Iron Skillet", cat: "Kitchen", price: 45, rating: 4.9, img: "images/p2.svg" },
    { id: 3, name: "Walnut Cutting Board", cat: "Kitchen", price: 38, rating: 4.7, img: "images/p3.svg" },
    { id: 4, name: "Linen Throw Blanket", cat: "Living", price: 64, rating: 4.6, img: "images/p4.svg" },
    { id: 5, name: "Soy Wax Candle", cat: "Living", price: 18, rating: 4.5, img: "images/p5.svg" },
    { id: 6, name: "Ceramic Plant Pot", cat: "Living", price: 22, rating: 4.4, img: "images/p6.svg" },
    { id: 7, name: "Desk Lamp", cat: "Desk", price: 52, rating: 4.7, img: "images/p7.svg" },
    { id: 8, name: "Hardcover Notebook", cat: "Desk", price: 14, rating: 4.8, img: "images/p8.svg" },
    { id: 9, name: "Wireless Charger", cat: "Desk", price: 30, rating: 4.3, img: "images/p9.svg" }
  ];

  var cart = {}, cat = "All";
  try { cart = JSON.parse(localStorage.getItem("shop-cart") || "{}"); } catch (e) { cart = {}; }

  function money(n) { return CURRENCY + n.toFixed(2); }
  function byId(id) { return PRODUCTS.filter(function (p) { return p.id === +id; })[0]; }
  function save() { try { localStorage.setItem("shop-cart", JSON.stringify(cart)); } catch (e) {} }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  // ---- Product grid ----
  function renderCats() {
    var box = $("cats"); box.innerHTML = "";
    ["All"].concat(PRODUCTS.map(function (p) { return p.cat; }).filter(function (c, i, a) { return a.indexOf(c) === i; })).forEach(function (c) {
      var b = el("button", "", c); b.type = "button";
      b.setAttribute("aria-pressed", c === cat);
      b.onclick = function () { cat = c; renderCats(); renderGrid(); };
      box.appendChild(b);
    });
  }

  function renderGrid() {
    var q = $("q").value.trim().toLowerCase(), s = $("sort").value;
    var list = PRODUCTS.filter(function (p) {
      return (cat === "All" || p.cat === cat) && p.name.toLowerCase().indexOf(q) > -1;
    });
    if (s === "low") list.sort(function (a, b) { return a.price - b.price; });
    if (s === "high") list.sort(function (a, b) { return b.price - a.price; });
    if (s === "rating") list.sort(function (a, b) { return b.rating - a.rating; });
    var g = $("grid"); g.innerHTML = "";
    $("empty").hidden = list.length > 0;
    list.forEach(function (p) {
      var c = el("article", "card");
      c.innerHTML = "<div class='pic'><img src='" + p.img + "' alt='" + p.name + "' loading='lazy'></div><div class='body'><h3>" + p.name +
        "</h3><span class='meta'>" + p.cat + " · ★ " + p.rating.toFixed(1) + "</span><span class='price'>" + money(p.price) + "</span></div>";
      var b = el("button", "add", "Add to cart"); b.type = "button";
      b.onclick = function () { add(p.id); b.textContent = "Added ✓"; setTimeout(function () { b.textContent = "Add to cart"; }, 900); };
      c.querySelector(".body").appendChild(b);
      g.appendChild(c);
    });
  }

  // ---- Cart ----
  function add(id) { cart[id] = (cart[id] || 0) + 1; save(); renderCart(); }
  function setQty(id, n) { if (n <= 0) delete cart[id]; else cart[id] = Math.min(n, 99); save(); renderCart(); }

  function renderCart() {
    var ul = $("items"); ul.innerHTML = "";
    var ids = Object.keys(cart), sub = 0, n = 0;
    ids.forEach(function (id) {
      var p = byId(id); if (!p) { delete cart[id]; return; }
      var q = cart[id]; sub += p.price * q; n += q;
      var li = el("li", "", "<div class='t'><img src='" + p.img + "' alt=''></div><div><div class='n'>" + p.name + "</div><div class='qty'></div></div><strong>" + money(p.price * q) + "</strong>");
      var qty = li.querySelector(".qty");
      var minus = el("button", "", "−"), plus = el("button", "", "+"), rm = el("button", "rm", "Remove");
      minus.setAttribute("aria-label", "Decrease quantity"); plus.setAttribute("aria-label", "Increase quantity");
      minus.onclick = function () { setQty(id, q - 1); }; plus.onclick = function () { setQty(id, q + 1); }; rm.onclick = function () { setQty(id, 0); };
      qty.appendChild(minus); qty.appendChild(el("span", "", String(q))); qty.appendChild(plus); qty.appendChild(rm);
      ul.appendChild(li);
    });
    var ship = sub === 0 ? 0 : (sub >= FREE_SHIPPING_AT ? 0 : SHIPPING_FEE);
    $("count").textContent = n;
    $("cartEmpty").hidden = n > 0;
    $("foot").hidden = n === 0;
    $("sub").textContent = money(sub);
    $("ship").textContent = ship === 0 ? "Free" : money(ship);
    $("total").textContent = money(sub + ship);
  }

  // ---- Drawer & checkout ----
  function open(v) {
    $("drawer").classList.toggle("open", v);
    $("drawer").setAttribute("aria-hidden", !v);
    $("scrim").hidden = !v;
    if (v) $("close").focus(); else $("cartBtn").focus();
  }
  $("cartBtn").onclick = function () { $("done").hidden = true; renderCart(); open(true); };
  $("close").onclick = $("scrim").onclick = function () { open(false); };
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") open(false); });

  $("checkout").onclick = function () {
    // Demo only: connect a payment provider (Stripe, Paystack, Flutterwave...) here.
    $("orderNo").textContent = "#" + Math.floor(100000 + Math.random() * 900000);
    cart = {}; save(); renderCart();
    $("foot").hidden = true; $("cartEmpty").hidden = true; $("done").hidden = false;
  };
  $("again").onclick = function () { open(false); };

  Array.prototype.forEach.call(document.querySelectorAll(".tile"), function (t) {
    t.onclick = function () { cat = t.getAttribute("data-cat"); renderCats(); renderGrid(); $("shop").scrollIntoView({ behavior: "smooth" }); };
  });
  $("q").oninput = renderGrid;
  $("sort").onchange = renderGrid;
  $("freeAt").textContent = money(FREE_SHIPPING_AT);

  renderCats(); renderGrid(); renderCart();
})();