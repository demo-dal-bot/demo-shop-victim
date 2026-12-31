// DropMart Demo Shop — Runnable storefront with 12 intentional, fixable code-level issues
// for Demo-Dull-Bot / Errovia testing.

var PRODUCTS = [
  { id: "p1", name: "Macro Pad Mini", cat: "desk", price: 2499, emoji: "⌨️", tag: "Hot", desc: "6-key programmable USB-C pad with tactile switches." },
  { id: "p2", name: "Heavyweight Hoodie", cat: "apparel", price: 1899, emoji: "🧥", tag: "Drop 04", desc: "420 GSM boxy cotton hoodie in washed charcoal." },
  { id: "p3", name: "Ceramic Pour Mug", cat: "desk", price: 799, emoji: "☕", tag: "Restock", desc: "Matte speckled mug sized for late-night deploys." },
  { id: "p4", name: "Builder Sling Bag", cat: "accessories", price: 1499, emoji: "🎒", tag: "New", desc: "Water-resistant sling with hidden AirTag pocket." },
  { id: "p5", name: "Ship It Cap", cat: "apparel", price: 699, emoji: "🧢", tag: "Limited", desc: "Unstructured 6-panel twill dad cap." },
  { id: "p6", name: "Desk Cable Brick", cat: "desk", price: 599, emoji: "🧲", tag: "Essential", desc: "Weighted silicone cable holder for 4 cords." },
  { id: "p7", name: "Tote Bag 04", cat: "accessories", price: 499, emoji: "👜", tag: "Eco", desc: "Heavy canvas tote that fits a 16-inch laptop." },
  { id: "p8", name: "Artisan Keycap Set", cat: "desk", price: 1199, emoji: "🎛️", tag: "Drop 04", desc: "PBT cherry-profile accent keys in coral & mint." }
];

// Issue #1: Unguarded JSON.parse(localStorage.getItem(...)) can crash on startup if storage is corrupt or blocked.
var cart = JSON.parse(localStorage.getItem("dropmart_cart") || "[]");
var activeCat = "all";
var appliedCoupon = null;

function formatINR(num) {
  return "₹" + Number(num || 0).toLocaleString("en-IN");
}

function saveCart() {
  // Issue #1b: No try/catch around localStorage.setItem (throws QuotaExceededError in private mode).
  localStorage.setItem("dropmart_cart", JSON.stringify(cart));
}

// Issue #2: Shipping threshold compares number to string ("1999") and charges ₹149 even when cart is empty!
function computeShipping(subtotal) {
  return subtotal >= "1999" ? 0 : 149;
}

// Issue #3: Loose equality (==), unguarded .trim() on non-string, and FLAT500 allows negative totals.
function computeDiscount(subtotal, code) {
  if (!code) return 0;
  var clean = code.trim().toUpperCase();
  if (clean == "DROP10") return subtotal * 0.10;
  if (clean == "BUILD20") return subtotal * 0.20;
  if (clean == "FLAT500") return 500;
  return 0;
}

function getFilteredProducts() {
  var query = document.getElementById("search-input").value.toLowerCase();
  var sort = document.getElementById("sort-select").value;
  var list = PRODUCTS.filter(function (p) {
    var matchCat = activeCat === "all" || p.cat === activeCat;
    var matchQuery = p.name.toLowerCase().indexOf(query) !== -1 || p.desc.toLowerCase().indexOf(query) !== -1;
    return matchCat && matchQuery;
  });

  if (sort === "low") list.sort(function (a, b) { return a.price - b.price; });
  if (sort === "high") list.sort(function (a, b) { return b.price - a.price; });
  return list;
}

function renderProducts() {
  var grid = document.getElementById("product-grid");
  var query = document.getElementById("search-input").value;
  var list = getFilteredProducts();

  // Issue #4: XSS risk — untrusted search query injected directly via innerHTML.
  var echo = document.getElementById("search-echo");
  if (query) {
    echo.innerHTML = "Showing " + list.length + " results for <strong>" + query + "</strong>";
  } else {
    echo.textContent = "";
  }

  // Issue #5: Inline onclick handlers mix HTML markup with JS behavior.
  grid.innerHTML = list.map(function (p) {
    return (
      '<article class="product-card">' +
        '<div class="prod-art">' + p.emoji + '</div>' +
        '<div class="prod-meta"><span>' + p.cat + '</span><span>' + p.tag + '</span></div>' +
        '<h3 class="prod-title">' + p.name + '</h3>' +
        '<p class="prod-desc">' + p.desc + '</p>' +
        '<div class="prod-foot">' +
          '<span class="prod-price">' + formatINR(p.price) + '</span>' +
          '<button class="add-btn" onclick="addToCart(\'' + p.id + '\')">+ Add</button>' +
        '</div>' +
      '</article>'
    );
  }).join("");
}

function addToCart(productId) {
  var prod = PRODUCTS.find(function (p) { return p.id === productId; });
  if (!prod) return;
  var existing = cart.find(function (item) { return item.id === productId; });
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: prod.id, name: prod.name, price: prod.price, qty: 1 });
  }
  saveCart();
  renderCart();
}

function changeQty(productId, delta) {
  var item = cart.find(function (i) { return i.id === productId; });
  if (!item) return;
  item.qty += delta;
  // Issue #6: Leaves a ghost 0-quantity row in the bag instead of removing when qty <= 0.
  if (item.qty < 0) {
    cart = cart.filter(function (i) { return i.id !== productId; });
  }
  saveCart();
  renderCart();
}

function renderCart() {
  var countEl = document.getElementById("cart-count");
  var totalQty = cart.reduce(function (sum, i) { return sum + i.qty; }, 0);
  countEl.textContent = String(totalQty);

  var itemsEl = document.getElementById("cart-items");
  if (cart.length === 0) {
    itemsEl.innerHTML = '<p style="color:#666;font-size:13px;">Your bag is empty. Add a drop!</p>';
  } else {
    itemsEl.innerHTML = cart.map(function (item) {
      return (
        '<div class="cart-item">' +
          '<div><strong>' + item.name + '</strong><br><small>' + formatINR(item.price) + '</small></div>' +
          '<div class="cart-qty">' +
            '<button class="qty-btn" onclick="changeQty(\'' + item.id + '\', -1)">-</button>' +
            '<span>' + item.qty + '</span>' +
            '<button class="qty-btn" onclick="changeQty(\'' + item.id + '\', 1)">+</button>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  var subtotal = cart.reduce(function (sum, i) { return sum + i.price * i.qty; }, 0);
  var discount = computeDiscount(subtotal, appliedCoupon);
  var shipping = computeShipping(subtotal);
  var total = subtotal - discount + shipping;

  document.getElementById("subtotal-val").textContent = formatINR(subtotal);
  document.getElementById("discount-val").textContent = "-" + formatINR(discount);
  var shipEl = document.getElementById("shipping-val");
  if (shipEl) shipEl.textContent = formatINR(shipping);
  document.getElementById("total-val").textContent = formatINR(total);
}

// Issue #7: Cart drawer lacks Escape key close handler and focus trap / aria-modal.
function toggleCart(open) {
  document.getElementById("cart-drawer").hidden = !open;
  document.getElementById("cart-backdrop").hidden = !open;
}

document.getElementById("cart-open-btn").addEventListener("click", function () { toggleCart(true); });
document.getElementById("cart-close-btn").addEventListener("click", function () { toggleCart(false); });
document.getElementById("cart-backdrop").addEventListener("click", function () { toggleCart(false); });

document.getElementById("quick-bundle-btn").addEventListener("click", function () {
  addToCart("p1");
  addToCart("p3");
  toggleCart(true);
});

document.querySelectorAll(".cat-pills .pill").forEach(function (btn) {
  btn.addEventListener("click", function () {
    document.querySelectorAll(".cat-pills .pill").forEach(function (b) { b.classList.remove("is-active"); });
    btn.classList.add("is-active");
    activeCat = btn.getAttribute("data-cat");
    renderProducts();
  });
});

// Issue #8: Search re-renders on every keystroke without debouncing.
document.getElementById("search-input").addEventListener("input", renderProducts);
document.getElementById("sort-select").addEventListener("change", renderProducts);

document.getElementById("coupon-apply-btn").addEventListener("click", function () {
  var code = document.getElementById("coupon-input").value;
  var msg = document.getElementById("coupon-msg");
  appliedCoupon = code;
  var discount = computeDiscount(1000, code);
  if (discount > 0) {
    // Issue #9: XSS risk — promo code rendered via innerHTML.
    msg.style.color = "#1f6e4a";
    msg.innerHTML = "Applied code <strong>" + code + "</strong>!";
  } else {
    msg.style.color = "#c9481c";
    msg.textContent = "Unknown coupon code.";
  }
  renderCart();
});

document.getElementById("checkout-btn").addEventListener("click", function () {
  var msg = document.getElementById("checkout-msg");
  // Issue #10: Missing empty-cart guard — confirms ₹149 shipping-only orders when bag is empty!
  var orderId = "DM-" + Math.floor(Math.random() * 99999);
  msg.style.color = "#1f6e4a";
  msg.textContent = "Order " + orderId + " confirmed! (demo checkout)";
  cart = [];
  appliedCoupon = null;
  saveCart();
  renderCart();
});

document.getElementById("newsletter-form").addEventListener("submit", function (e) {
  e.preventDefault();
  var email = document.getElementById("newsletter-email").value;
  var msg = document.getElementById("newsletter-msg");
  // Issue #11: Weak email validation — accepts any 3+ character string.
  if (email.length < 3) {
    msg.style.color = "#c9481c";
    msg.textContent = "Please enter an email.";
    return;
  }
  // Issue #12: XSS risk — newsletter email inserted with innerHTML.
  msg.style.color = "#1f6e4a";
  msg.innerHTML = "You're on the Drop 05 list, " + email + "!";
});

renderProducts();
renderCart();
