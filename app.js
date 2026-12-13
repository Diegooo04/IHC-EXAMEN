// ==========================================================
// DATOS INICIALES Y PERSISTENCIA ENTRE PÁGINAS HTML
// ==========================================================
const defaultData = {
  products: [
    {
      id: 1,
      name: "Mango Kent de Exportación",
      stall: "Puesto 12 - Don José",
      season: "verano",
      seasonLabel: "☀️ Verano",
      price: 6.50,
      unit: "kg",
      weightVerified: "1.02 kg (Balanza Digital)",
      quality: "Grado A • Foto real tomada hoy 06:30 AM",
      image: "https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=500&q=80",
      available: true
    },
    {
      id: 2,
      name: "Papa Amarilla Tumbay",
      stall: "Puesto 05 - Huerta Verde",
      season: "invierno",
      seasonLabel: "❄️ Invierno",
      price: 4.80,
      unit: "kg",
      weightVerified: "1.00 kg (Saco sellado)",
      quality: "Primera • Sin brotes • Foto hoy 07:00 AM",
      image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=500&q=80",
      available: true
    },
    {
      id: 3,
      name: "Palta Hass Cremosa",
      stall: "Puesto 05 - Huerta Verde",
      season: "todo_anio",
      seasonLabel: "🌱 Todo el año",
      price: 8.90,
      unit: "kg",
      weightVerified: "1.05 kg (4 unidades)",
      quality: "Maduración media • Foto hoy 06:45 AM",
      image: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=500&q=80",
      available: true
    },
    {
      id: 4,
      name: "Trucha Fresca Eviscerada",
      stall: "Puesto 19 - Mar y Tierra",
      season: "invierno",
      seasonLabel: "❄️ Invierno",
      price: 16.00,
      unit: "kg",
      weightVerified: "1.00 kg (Cadena de frío 2°C)",
      quality: "Fresca del día • Foto hoy 05:50 AM",
      image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=500&q=80",
      available: true
    }
  ],
  cart: [],
  claims: [
    {
      id: "REC-01",
      stall: "Puesto 05 - Huerta Verde",
      product: "Tomate Italiano (5 kg)",
      reason: "Peso menor al facturado en balanza",
      notes: "Se recibieron 4.4 kg en lugar de 5.0 kg pactados.",
      status: "Pendiente de reposición"
    }
  ],
  lastAlert: ""
};

function loadState() {
  const saved = localStorage.getItem("mercadoVivoState");
  return saved ? JSON.parse(saved) : JSON.parse(JSON.stringify(defaultData));
}

function saveState(newState) {
  localStorage.setItem("mercadoVivoState", JSON.stringify(newState));
}

let state = loadState();

// ==========================================================
// ALERTAS INSTANTÁNEAS ENTRE PÁGINAS
// ==========================================================
const alertBanner = document.getElementById("live-alert-banner");
const alertText = document.getElementById("alert-text");

function showAlert(msg) {
  if (!alertBanner || !alertText || !msg) return;
  alertText.textContent = msg;
  alertBanner.classList.remove("hidden");
}

if (document.getElementById("close-alert")) {
  document.getElementById("close-alert").addEventListener("click", () => {
    alertBanner.classList.add("hidden");
    state.lastAlert = "";
    saveState(state);
  });
}

// Sincronización automática si abres index.html y comerciante.html en dos ventanas
window.addEventListener("storage", () => {
  state = loadState();
  renderAll();
  if (state.lastAlert) showAlert(state.lastAlert);
});

// ==========================================================
// 1. LÓGICA PARA index.html (CLIENTE MÓVIL)
// ==========================================================
const productsGrid = document.getElementById("customer-products-grid");
const filterSeason = document.getElementById("filter-season");
const filterStall = document.getElementById("filter-stall");

function renderCustomerCatalog() {
  if (!productsGrid) return;

  const selectedSeason = filterSeason ? filterSeason.value : "todas";
  const selectedStall = filterStall ? filterStall.value : "todos";

  const filtered = state.products.filter(p => {
    const matchSeason = selectedSeason === "todas" || p.season === selectedSeason;
    const matchStall = selectedStall === "todos" || p.stall === selectedStall;
    return matchSeason && matchStall;
  });

  productsGrid.innerHTML = filtered.map(product => `
    <article class="product-card ${product.available ? "" : "sold-out"}">
      <img src="${product.image}" alt="${product.name}" class="product-img">
      <div class="product-body">
        <div class="tags">
          <span class="tag">${product.seasonLabel}</span>
          <span class="tag">${product.stall}</span>
          ${!product.available ? '<span class="tag agotado">AGOTADO AL INSTANTE</span>' : ''}
        </div>
        <h3>${product.name}</h3>
        <p style="font-size:0.85rem; color:#526358;">${product.quality}</p>
        <div class="price">S/ ${product.price.toFixed(2)} / ${product.unit}</div>
        <button 
          class="btn-cta" 
          style="width:100%;" 
          ${!product.available ? "disabled" : ""}
          onclick="addToCart(${product.id})">
          ${product.available ? "+ Agregar a Canasta" : "No disponible"}
        </button>
      </div>
    </article>
  `).join("");
}

if (filterSeason) filterSeason.addEventListener("change", renderCustomerCatalog);
if (filterStall) filterStall.addEventListener("change", renderCustomerCatalog);

window.addToCart = function(productId) {
  const item = state.products.find(p => p.id === productId);
  if (!item || !item.available) return;
  state.cart.push(item);
  saveState(state);
  updateCartUI();
};

function updateCartUI() {
  const cartList = document.getElementById("cart-items-list");
  const cartCounter = document.getElementById("cart-counter");
  const cartTotal = document.getElementById("cart-total");
  if (!cartList) return;

  cartCounter.textContent = `🛒 Canasta: ${state.cart.length}`;

  if (state.cart.length === 0) {
    cartList.innerHTML = `<li class="empty-msg">Aún no agregas productos a tu canasta.</li>`;
    cartTotal.textContent = "0.00";
    return;
  }

  let total = 0;
  cartList.innerHTML = state.cart.map(item => {
    total += item.price;
    return `<li><span>${item.name} (${item.stall})</span><strong>S/ ${item.price.toFixed(2)}</strong></li>`;
  }).join("");

  cartTotal.textContent = total.toFixed(2);
}

if (document.getElementById("btn-checkout")) {
  document.getElementById("btn-checkout").addEventListener("click", () => {
    if (state.cart.length === 0) return alert("Tu canasta está vacía.");
    alert("✅ Pedido móvil enviado directamente a los puestos.");
    state.cart = [];
    saveState(state);
    updateCartUI();
  });
}

// ==========================================================
// 2. LÓGICA PARA puesto.html (DUEÑO DE PUESTO DE COMIDA)
// ==========================================================
function renderBatchesAndClaims() {
  const batchesList = document.getElementById("batches-list");
  if (batchesList) {
    batchesList.innerHTML = state.products.map(p => `
      <div class="batch-item">
        <img src="${p.image}" alt="${p.name}" style="width:100%; height:110px; object-fit:cover; border-radius:6px; margin-bottom:0.5rem;">
        <div class="batch-header">
          <span>${p.name}</span>
          <span>${p.stall}</span>
        </div>
        <p style="font-size:0.85rem; margin-top:0.3rem;">📸 ${p.quality}</p>
        <span class="weight-badge">⚖️ ${p.weightVerified}</span>
      </div>
    `).join("");
  }

  const claimsHTML = state.claims.map(c => `
    <div class="claim-card">
      <strong>${c.id} • Para: ${c.stall}</strong>
      <p><strong>Producto:</strong> ${c.product}</p>
      <p><strong>Motivo:</strong> ${c.reason}</p>
      <p>${c.notes}</p>
      <small>Estado: <em>${c.status}</em></small>
    </div>
  `).join("");

  const claimsList = document.getElementById("claims-list");
  const merchantInbox = document.getElementById("merchant-claims-inbox");
  if (claimsList) claimsList.innerHTML = claimsHTML;
  if (merchantInbox) merchantInbox.innerHTML = claimsHTML;
}

const claimForm = document.getElementById("claim-form");
if (claimForm) {
  claimForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const newClaim = {
      id: `REC-0${state.claims.length + 1}`,
      stall: document.getElementById("claim-stall").value,
      product: document.getElementById("claim-product").value,
      reason: document.getElementById("claim-reason").value,
      notes: document.getElementById("claim-notes").value,
      status: "Enviado al comerciante"
    };

    state.claims.unshift(newClaim);
    state.lastAlert = `📩 Nuevo reclamo dirigido a ${newClaim.stall}: ${newClaim.product}.`;
    saveState(state);
    renderBatchesAndClaims();
    showAlert(state.lastAlert);
    e.target.reset();
  });
}

// ==========================================================
// 3. LÓGICA PARA comerciante.html (AGOTADO EN 1 TOQUE)
// ==========================================================
function renderMerchantPanel() {
  const merchantList = document.getElementById("merchant-stock-list");
  if (!merchantList) return;

  merchantList.innerHTML = state.products.map(p => `
    <div class="merchant-item">
      <div>
        <strong>${p.name}</strong>
        <p style="font-size:0.85rem; color:#526358;">${p.stall} • ${p.seasonLabel}</p>
        <span class="tag ${p.available ? "" : "agotado"}">
          ${p.available ? "EN STOCK" : "AGOTADO"}
        </span>
      </div>
      <button 
        class="btn-one-tap ${p.available ? "" : "restock"}"
        onclick="toggleStockOneTap(${p.id})">
        ${p.available ? "⚡ MARCAR AGOTADO (1 TOQUE)" : "🔄 REPONER STOCK"}
      </button>
    </div>
  `).join("");
}

window.toggleStockOneTap = function(productId) {
  const product = state.products.find(p => p.id === productId);
  if (!product) return;

  product.available = !product.available;

  if (!product.available) {
    state.cart = state.cart.filter(item => item.id !== productId);
    state.lastAlert = `⚠️ AVISO AL CLIENTE: "${product.name}" (${product.stall}) se acaba de AGOTAR.`;
  } else {
    state.lastAlert = `✅ DISPONIBLE: "${product.name}" volvió a tener stock en ${product.stall}.`;
  }

  saveState(state);
  renderAll();
  showAlert(state.lastAlert);
};

// ==========================================================
// MODAL IHC Y ARRANQUE
// ==========================================================
const modalIhc = document.getElementById("modal-ihc");
if (document.getElementById("btn-ficha-ihc")) {
  document.getElementById("btn-ficha-ihc").addEventListener("click", () => modalIhc.classList.remove("hidden"));
}
if (document.getElementById("close-modal")) {
  document.getElementById("close-modal").addEventListener("click", () => modalIhc.classList.add("hidden"));
}

function renderAll() {
  renderCustomerCatalog();
  updateCartUI();
  renderBatchesAndClaims();
  renderMerchantPanel();
}

renderAll();
if (state.lastAlert) showAlert(state.lastAlert);