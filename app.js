/* ==========================================================================
   PORA — Interactive Product Catalog, Quick View & Bag Drawer
   ========================================================================== */

const PRODUCTS = [
  {
    id: "honeycomb-bath",
    category: "bath",
    categoryLabel: "Bath & Body",
    title: "The Honeycomb Bath Sponge",
    subtitle: "Sustainably Harvested Mediterranean Sea Sponge",
    price: 28,
    spec: "5.5–6.5 in · Hand-trimmed in Kalymnos, Greece",
    shortDesc:
      "Plush, open-cell natural sea sponge that builds dense lather with half the soap and gently exfoliates without scratching sensitive skin.",
    fullDesc:
      "Known by Greek divers as the Kapadiko, the honeycomb sponge is the gold standard for bathing. Its dense network of natural capillaries drinks up water instantly, turns velvety soft the moment it gets wet, and releases a generous, airy foam. Harvested by hand above the root base so every sponge regenerates on the seabed.",
    bestFor: ["Daily showers", "Dry or sensitive skin", "Bar-soap lovers"],
    care: "Rinse thoroughly after every bath, squeeze gently between palms (never wring), and hang dry in open air.",
    image: "assets/images/product-honeycomb.jpg",
    alt: "Large golden-ochre Aegean honeycomb sea sponge resting on a warm cream travertine plinth with soft water droplets",
  },
  {
    id: "walnut-scrubber",
    category: "kitchen",
    categoryLabel: "Kitchen",
    title: "The Walnut & Cellulose Scrubber (3-Pack)",
    subtitle: "Dual-Sided Plant Pulp & Crushed Walnut Dish Sponge",
    price: 16,
    spec: "4.3 × 2.8 × 0.8 in · Wood cellulose + walnut shell fiber",
    shortDesc:
      "Tough on baked-on pans, gentle on ceramic glaze and non-stick coatings. Zero polyester fleece, zero microplastic runoff down your sink.",
    fullDesc:
      "Most yellow-and-green kitchen sponges are blocks of polyurethane glued to nylon mesh—shedding thousands of plastic fibers every week. Ours pairs thick, fast-drying European wood-pulp cellulose with a crisp scrubbing layer bound with finely milled walnut shells. It cuts through grease, dries fast to stay odor-free, and breaks down cleanly in compost when retired.",
    bestFor: ["Non-stick cookware", "Stoneware & glassware", "Everyday dishes"],
    care: "Top-rack dishwasher safe once a week; cut into strips and compost after 6–8 weeks of heavy use.",
    image: "assets/images/product-walnut-scrubber.jpg",
    alt: "Stack of three natural beige wood-cellulose kitchen sponges with textured dark brown walnut-shell scrubbing tops tied with cotton twine",
  },
  {
    id: "silk-facial",
    category: "skincare",
    categoryLabel: "Skincare",
    title: "The Silk Pore Facial Sponge",
    subtitle: "Fine-Grain Aegean Silk Sea Sponge Duo",
    price: 22,
    spec: "2.5–3 in (Set of 2) · Unbleached fine-pore sea fiber",
    shortDesc:
      "Cloud-soft, tightly woven pores lift away daily SPF, clay masks, and cleanser residue without disrupting your skin barrier.",
    fullDesc:
      "Finer and tighter in grain than a bath sponge, the Mediterranean silk sponge was made for delicate skin. Dampen with warm water and glide in slow circles to sweep away mineral sunscreen and stubborn clay masks effortlessly. Naturally rich in trace sea minerals and resistant to trapped buildup when rinsed clean.",
    bestFor: ["Removing clay masks", "Gentle morning cleansing", "Baby bath time"],
    care: "Refresh monthly in a 15-minute soak of warm water and 1 teaspoon of baking soda.",
    image: "assets/images/product-silk-facial.jpg",
    alt: "Pair of two small fine-pored golden-cream Aegean silk facial sponges resting on a matte cream ceramic dish",
  },
  {
    id: "loofah-brick",
    category: "heavy-duty",
    categoryLabel: "Heavy-Duty",
    title: "The Cast-Iron & Counter Brick",
    subtitle: "High-Density Compressed Loofah & Hemp Block",
    price: 18,
    spec: "4.5 × 3.0 × 1.1 in · Stitched Egyptian luffa gourd + hemp loop",
    shortDesc:
      "A structured, unyielding plant-gourd scrubber built for Dutch ovens, cast-iron skillets, cutting boards, and tiled countertops.",
    fullDesc:
      "Grown from sun-dried Luffa aegyptiaca gourds, flattened, and double-stitched with unbleached cotton thread, this heavy-duty brick softens just enough in hot water to conform to curved skillets while keeping real scrubbing bite. Finished with a braided hemp hang loop so it dries completely between meals.",
    bestFor: ["Cast-iron skillets", "Stainless pots", "Wood butcher blocks"],
    care: "Hang by the braided hemp loop after rinsing; boil for 3 minutes whenever you want a full reset.",
    image: "assets/images/product-loofah-brick.jpg",
    alt: "Thick rectangular stitched Egyptian loofah gourd scrubbing brick with braided organic hemp loop on a warm limestone ledge",
  },
];

const FREE_SHIPPING_THRESHOLD = 45;

// State
const state = {
  filter: "all",
  cart: loadCart(),
  activeModalId: null,
};

function loadCart() {
  try {
    const saved = localStorage.getItem("pora_cart_v1");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem("pora_cart_v1", JSON.stringify(state.cart));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

// DOM Elements
const productGrid = document.getElementById("productGrid");
const filterButtons = document.querySelectorAll(".filter-pill");
const overlay = document.getElementById("overlay");
const modal = document.getElementById("productModal");
const cartDrawer = document.getElementById("cartDrawer");
const cartBadge = document.getElementById("cartBadge");
const cartItemsEl = document.getElementById("cartItems");
const cartSubtotalEl = document.getElementById("cartSubtotal");
const shippingMessageEl = document.getElementById("shippingMessage");
const shippingBarFillEl = document.getElementById("shippingBarFill");
const checkoutBtn = document.getElementById("checkoutBtn");
const checkoutNotice = document.getElementById("checkoutNotice");
const toastEl = document.getElementById("toast");

let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("is-visible");
  }, 2600);
}

// Render Products
function renderProducts() {
  productGrid.innerHTML = PRODUCTS.map((p) => {
    const hidden = state.filter !== "all" && p.category !== state.filter ? "is-hidden" : "";
    return `
      <article class="product-card ${hidden}" data-id="${p.id}">
        <div class="product-media" data-action="quickview" data-id="${p.id}">
          <img src="${p.image}" alt="${p.alt}" width="1200" height="900" loading="lazy" />
          <span class="product-tag">${p.categoryLabel}</span>
        </div>
        <div class="product-body">
          <div class="product-head">
            <h3 class="product-title">${p.title}</h3>
            <span class="product-price">$${p.price}</span>
          </div>
          <p class="product-subtitle">${p.subtitle}</p>
          <p class="product-desc">${p.shortDesc}</p>
          <div class="product-spec-line">${p.spec}</div>
          <div class="product-actions">
            <button class="btn btn--subtle" data-action="add" data-id="${p.id}">
              + Add to Bag
            </button>
            <button class="btn-quickview" data-action="quickview" data-id="${p.id}">
              Details
            </button>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

// Filter Tabs
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    state.filter = btn.dataset.filter;
    filterButtons.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    renderProducts();
  });
});

// Product Grid Actions
productGrid.addEventListener("click", (e) => {
  const trigger = e.target.closest("[data-action]");
  if (!trigger) return;
  const { action, id } = trigger.dataset;
  if (action === "add") {
    addToCart(id);
  } else if (action === "quickview") {
    openModal(id);
  }
});

// Quick View Modal
function openModal(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  state.activeModalId = productId;
  document.getElementById("modalImg").src = product.image;
  document.getElementById("modalImg").alt = product.alt;
  document.getElementById("modalCategory").textContent = product.categoryLabel;
  document.getElementById("modalTitle").textContent = product.title;
  document.getElementById("modalPrice").textContent = `$${product.price}`;
  document.getElementById("modalSubtitle").textContent = product.subtitle;
  document.getElementById("modalDesc").textContent = product.fullDesc;
  document.getElementById("modalSpec").textContent = product.spec;
  document.getElementById("modalCare").textContent = product.care;
  document.getElementById("modalPills").innerHTML = product.bestFor
    .map((tag) => `<span class="modal-pill">${tag}</span>`)
    .join("");

  overlay.classList.add("is-open");
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeAllOverlays() {
  overlay.classList.remove("is-open");
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  cartDrawer.classList.remove("is-open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  state.activeModalId = null;
}

document.getElementById("closeModalBtn").addEventListener("click", closeAllOverlays);
document.getElementById("modalAddBtn").addEventListener("click", () => {
  if (!state.activeModalId) return;
  const id = state.activeModalId;
  closeAllOverlays();
  addToCart(id);
  openCart();
});

// Cart Logic
function addToCart(productId) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ id: productId, qty: 1 });
  }
  saveCart();
  renderCart();
  showToast(`Added ${product.title} to your bag`);
}

function updateQty(productId, delta) {
  const idx = state.cart.findIndex((item) => item.id === productId);
  if (idx === -1) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) {
    state.cart.splice(idx, 1);
  }
  saveCart();
  renderCart();
}

function removeItem(productId) {
  state.cart = state.cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

function renderCart() {
  const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
  cartBadge.textContent = String(totalCount);

  let subtotal = 0;

  if (state.cart.length === 0) {
    cartItemsEl.innerHTML = `
      <div class="cart-empty">
        <p style="margin:0 0 1rem; font-family:var(--font-display); font-size:1.5rem; color:var(--ink-primary)">
          Your bag is empty.
        </p>
        <p style="margin:0; font-size:0.9rem">
          Start with a honeycomb bath sponge or our compostable walnut dish scrubbers.
        </p>
      </div>
    `;
  } else {
    cartItemsEl.innerHTML = state.cart
      .map((entry) => {
        const p = PRODUCTS.find((prod) => prod.id === entry.id);
        if (!p) return "";
        const lineTotal = p.price * entry.qty;
        subtotal += lineTotal;
        return `
          <div class="cart-item">
            <img src="${p.image}" alt="${p.alt}" />
            <div>
              <h4 class="cart-item-title">${p.title}</h4>
              <div class="cart-item-meta">$${p.price} each &middot; $${lineTotal}</div>
              <div class="cart-qty-row">
                <div class="qty-control">
                  <button type="button" data-cart-action="dec" data-id="${p.id}" aria-label="Decrease quantity">&minus;</button>
                  <span>${entry.qty}</span>
                  <button type="button" data-cart-action="inc" data-id="${p.id}" aria-label="Increase quantity">+</button>
                </div>
                <button type="button" class="cart-remove" data-cart-action="remove" data-id="${p.id}">
                  Remove
                </button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  cartSubtotalEl.textContent = `$${subtotal}`;

  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));
  shippingBarFillEl.style.width = `${progress}%`;
  if (subtotal >= FREE_SHIPPING_THRESHOLD) {
    shippingMessageEl.textContent = "Unlocked: Free carbon-neutral plastic-free shipping.";
  } else {
    const remaining = FREE_SHIPPING_THRESHOLD - subtotal;
    shippingMessageEl.textContent = `Add $${remaining} more for free carbon-neutral shipping.`;
  }

  checkoutBtn.disabled = state.cart.length === 0;
  checkoutBtn.style.opacity = state.cart.length === 0 ? "0.5" : "1";
}

function openCart() {
  checkoutNotice.textContent = "";
  overlay.classList.add("is-open");
  cartDrawer.classList.add("is-open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeAllOverlays);
overlay.addEventListener("click", closeAllOverlays);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeAllOverlays();
});

cartItemsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cart-action]");
  if (!btn) return;
  const { cartAction, id } = btn.dataset;
  if (cartAction === "inc") updateQty(id, 1);
  if (cartAction === "dec") updateQty(id, -1);
  if (cartAction === "remove") removeItem(id);
});

checkoutBtn.addEventListener("click", () => {
  if (state.cart.length === 0) return;
  checkoutNotice.textContent =
    "Order preview ready — this is a showcase storefront for PORA Goods.";
  showToast("Checkout preview triggered — bag saved locally.");
});

// Newsletter
document.getElementById("newsletterForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = document.getElementById("newsletterEmail");
  const feedback = document.getElementById("newsletterFeedback");
  if (!input.value.trim()) return;
  feedback.textContent = `Welcome aboard, ${input.value.trim()} — use code AEGEAN10 for 10% off your first bundle.`;
  input.value = "";
});

// Initialize
renderProducts();
renderCart();
