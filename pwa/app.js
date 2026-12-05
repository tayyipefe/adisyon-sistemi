const STORAGE_KEY = "adisyo-demo-data-v2";
const SESSION_KEY = "adisyo-demo-session-v1";

const statusText = {
  empty: "Boş",
  open: "Dolu",
  billing: "Hesap bekliyor",
};

const icons = {
  tables:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h16M6 9l1 11M18 9l-1 11M8 4h8l2 5H6l2-5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  menu:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v16H5zM9 8h6M9 12h6M9 16h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  reports:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19V5M5 19h14M9 16V9M13 16V7M17 16v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  team:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a6 6 0 0 1 12 0M17 11a3 3 0 1 0 0-6M15 16a5 5 0 0 1 7 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  settings:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19.4 15a1.8 1.8 0 0 0 .36 1.98l.04.04a2.1 2.1 0 0 1-2.97 2.97l-.04-.04A1.8 1.8 0 0 0 14.8 19a1.8 1.8 0 0 0-1.08 1.65V20.8a2.1 2.1 0 0 1-4.2 0v-.15A1.8 1.8 0 0 0 8.45 19a1.8 1.8 0 0 0-1.98.36l-.04.04a2.1 2.1 0 0 1-2.97-2.97l.04-.04A1.8 1.8 0 0 0 4 14.4a1.8 1.8 0 0 0-1.65-1.08H2.2a2.1 2.1 0 0 1 0-4.2h.15A1.8 1.8 0 0 0 4 8.05a1.8 1.8 0 0 0-.36-1.98L3.6 6.03a2.1 2.1 0 0 1 2.97-2.97l.04.04A1.8 1.8 0 0 0 8.6 3.6a1.8 1.8 0 0 0 1.08-1.65V1.8a2.1 2.1 0 0 1 4.2 0v.15A1.8 1.8 0 0 0 14.95 3.6a1.8 1.8 0 0 0 1.98-.36l.04-.04a2.1 2.1 0 0 1 2.97 2.97l-.04.04A1.8 1.8 0 0 0 19.4 8.2a1.8 1.8 0 0 0 1.65 1.08h.15a2.1 2.1 0 0 1 0 4.2h-.15A1.8 1.8 0 0 0 19.4 15Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

let state = loadState();
let session = loadSession();
let activeView = "tables";
let selectedTableId = "";
let selectedCategoryId = state.categories[0]?.id ?? "";
let editingTableId = "";
let toastTimer = null;

const app = document.querySelector("#app");

function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}-${Date.now().toString(36)}`;
}

function todayAt(hour, minute) {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

function daysAgo(days, hour) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hour, 15, 0, 0);
  return date.toISOString();
}

function seedData() {
  const tenantId = "tenant-demo";
  return {
    tenantId,
    businesses: [
      {
        id: tenantId,
        name: "LA MONDES",
        code: "demo",
        subscriptionPrice: 499,
      },
    ],
    users: [
      {
        id: "user-admin",
        tenantId,
        name: "İşletme Sahibi",
        role: "admin",
        pin: "1234",
      },
      {
        id: "user-waiter",
        tenantId,
        name: "Garson Demo",
        role: "waiter",
        pin: "1111",
      },
    ],
    tables: Array.from({ length: 20 }, (_, index) => ({
      id: `table-${index + 1}`,
      tenantId,
      name: `Masa ${index + 1}`,
    })),
    categories: [
      { id: "cat-drinks", tenantId, name: "Soğuk" },
      { id: "cat-hot", tenantId, name: "Sıcak" },
      { id: "cat-food", tenantId, name: "Atıştırmalık" },
      { id: "cat-dessert", tenantId, name: "Tatlılar" },
    ],
    products: [
      { id: "prod-kola", tenantId, categoryId: "cat-drinks", name: "Kola", price: 75, active: true },
      { id: "prod-ayran", tenantId, categoryId: "cat-drinks", name: "Ayran", price: 45, active: true },
      { id: "prod-cay", tenantId, categoryId: "cat-hot", name: "Çay", price: 30, active: true },
      { id: "prod-kahve", tenantId, categoryId: "cat-hot", name: "Türk Kahvesi", price: 90, active: true },
      { id: "prod-adana", tenantId, categoryId: "cat-food", name: "Adana", price: 320, active: true },
      { id: "prod-urfa", tenantId, categoryId: "cat-food", name: "Urfa", price: 310, active: true },
      { id: "prod-tavuk", tenantId, categoryId: "cat-food", name: "Tavuk Şiş", price: 260, active: true },
      { id: "prod-kunefe", tenantId, categoryId: "cat-dessert", name: "Künefe", price: 180, active: true },
      { id: "prod-sutlac", tenantId, categoryId: "cat-dessert", name: "Sütlaç", price: 130, active: true },
    ],
    orders: [
      {
        id: "order-demo-1",
        tenantId,
        tableId: "table-2",
        waiterId: "user-waiter",
        status: "open",
        openedAt: todayAt(12, 30),
        lines: [
          { id: "line-1", productId: "prod-adana", name: "Adana", unitPrice: 320, qty: 2 },
          { id: "line-2", productId: "prod-ayran", name: "Ayran", unitPrice: 45, qty: 2 },
        ],
      },
      {
        id: "order-demo-2",
        tenantId,
        tableId: "table-4",
        waiterId: "user-waiter",
        status: "billing",
        openedAt: todayAt(13, 45),
        lines: [
          { id: "line-3", productId: "prod-kunefe", name: "Künefe", unitPrice: 180, qty: 1 },
          { id: "line-4", productId: "prod-cay", name: "Çay", unitPrice: 30, qty: 2 },
        ],
      },
    ],
    sales: [
      {
        id: "sale-1",
        tenantId,
        tableName: "Masa 3",
        waiterId: "user-waiter",
        closedAt: todayAt(10, 50),
        total: 740,
        lines: [
          { productId: "prod-adana", name: "Adana", unitPrice: 320, qty: 2 },
          { productId: "prod-ayran", name: "Ayran", unitPrice: 45, qty: 2 },
        ],
      },
      {
        id: "sale-2",
        tenantId,
        tableName: "Masa 7",
        waiterId: "user-admin",
        closedAt: daysAgo(2, 18),
        total: 520,
        lines: [
          { productId: "prod-urfa", name: "Urfa", unitPrice: 310, qty: 1 },
          { productId: "prod-kola", name: "Kola", unitPrice: 75, qty: 2 },
          { productId: "prod-cay", name: "Çay", unitPrice: 30, qty: 2 },
        ],
      },
      {
        id: "sale-3",
        tenantId,
        tableName: "Masa 1",
        waiterId: "user-waiter",
        closedAt: daysAgo(12, 20),
        total: 570,
        lines: [
          { productId: "prod-tavuk", name: "Tavuk Şiş", unitPrice: 260, qty: 1 },
          { productId: "prod-kunefe", name: "Künefe", unitPrice: 180, qty: 1 },
          { productId: "prod-sutlac", name: "Sütlaç", unitPrice: 130, qty: 1 },
        ],
      },
    ],
  };
}

function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return seedData();

  try {
    return JSON.parse(saved);
  } catch {
    return seedData();
  }
}

function loadSession() {
  const saved = localStorage.getItem(SESSION_KEY);
  if (!saved) return { userId: "" };

  try {
    return JSON.parse(saved);
  } catch {
    return { userId: "" };
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function saveSession() {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

function currency(value) {
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    maximumFractionDigits: 0,
  }).format(value);
}

function dateLabel(value) {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function currentUser() {
  return state.users.find((user) => user.id === session.userId) ?? null;
}

function currentBusiness() {
  return state.businesses.find((business) => business.id === state.tenantId);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function brandLogoMarkup() {
  const business = currentBusiness();
  const logo = business?.logoDataUrl;
  return `<div class="brand-mark ${logo ? "has-logo" : ""}">
    ${logo ? `<img src="${logo}" alt="${escapeHtml(business.name)} logosu" />` : ""}
  </div>`;
}

function canManage() {
  return currentUser()?.role === "admin";
}

function orderTotal(order) {
  return order.lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0);
}

function activeOrder(tableId) {
  return state.orders.find(
    (order) =>
      order.tableId === tableId && (order.status === "open" || order.status === "billing"),
  );
}

function tableStatus(tableId) {
  const order = activeOrder(tableId);
  if (!order) return "empty";
  return order.status;
}

function tableById(tableId) {
  return state.tables.find((table) => table.id === tableId);
}

function productById(productId) {
  return state.products.find((product) => product.id === productId);
}

function roleLabel(role) {
  return role === "admin" ? "İşletme sahibi" : "Garson";
}

function setToast(message) {
  clearTimeout(toastTimer);
  const oldToast = document.querySelector(".toast");
  oldToast?.remove();

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.append(toast);
  toastTimer = setTimeout(() => toast.remove(), 2600);
}

function navItems() {
  return [
    { id: "tables", label: "Masalar", icon: icons.tables, roles: ["admin", "waiter"] },
    { id: "menu", label: "Menü", icon: icons.menu, roles: ["admin"] },
    { id: "reports", label: "Raporlar", icon: icons.reports, roles: ["admin"] },
    { id: "team", label: "Ekip", icon: icons.team, roles: ["admin"] },
    { id: "settings", label: "Ayarlar", icon: icons.settings, roles: ["admin"] },
  ].filter((item) => item.roles.includes(currentUser()?.role));
}

function navMarkup(extraClass = "") {
  return `<nav class="nav-list ${extraClass}" aria-label="Ana menü">
    ${navItems()
      .map(
        (item) => `<button class="nav-button" type="button" data-view="${item.id}" aria-current="${
          activeView === item.id ? "page" : "false"
        }">
          <span class="nav-icon">${item.icon}</span>
          <span>${item.label}</span>
        </button>`,
      )
      .join("")}
  </nav>`;
}

function renderLogin() {
  app.innerHTML = `<main class="login-layout">
    <section class="login-panel">
      <div class="brand-row">
        ${brandLogoMarkup()}
        <div>
          <h1>${escapeHtml(currentBusiness()?.name ?? "Adisyo")}</h1>
          <p>Premium Kasa Sistemi</p>
        </div>
      </div>
      <form class="form-stack" data-form="login">
        <label class="field">
          <span>İşletme kodu</span>
          <input name="businessCode" autocomplete="organization" value="demo" />
        </label>
        <label class="field">
          <span>PIN</span>
          <input name="pin" type="password" inputmode="numeric" autocomplete="current-password" value="1234" />
        </label>
        <button class="btn btn-primary" type="submit">Giriş Yap</button>
        <div class="hint-box">
          <div><strong>Yönetici:</strong> demo / 1234</div>
          <div><strong>Garson:</strong> demo / 1111</div>
        </div>
      </form>
    </section>
  </main>`;
}

function renderShell() {
  const user = currentUser();
  const business = currentBusiness();

  app.innerHTML = `<div class="workspace">
    <aside class="sidebar">
      <div class="brand-row">
        ${brandLogoMarkup()}
        <div>
          <h1>${escapeHtml(business.name)}</h1>
          <p>Premium Kasa Sistemi</p>
        </div>
      </div>
      ${navMarkup()}
      <div class="status-legend" aria-label="Masa durumu">
        <div class="status-legend-title">MASA DURUMU</div>
        <div class="legend-row"><span class="status-dot is-open"></span><span>Dolu Masa</span></div>
        <div class="legend-row"><span class="status-dot is-empty"></span><span>Boş Masa</span></div>
        <div class="legend-row"><span class="status-dot is-billing"></span><span>Hesap Bekliyor</span></div>
      </div>
      <div class="user-box">
        <strong>${escapeHtml(user.name)}</strong>
        <span class="role-pill">${roleLabel(user.role)}</span>
      </div>
    </aside>
    <main class="main">
      ${renderViewHeader()}
      ${renderActiveView()}
    </main>
    ${navMarkup("mobile-nav")}
  </div>`;
}

function renderViewHeader() {
  const user = currentUser();
  const selectedTable = tableById(selectedTableId);
  const titleMap = {
    tables: [`— ${selectedTable?.name ?? "Seçilmedi"} —`, "Aktif masa"],
    menu: ["Menü", "Kategori ve ürün yönetimi"],
    reports: ["Raporlar", "Satış ve performans özeti"],
    team: ["Ekip", "Garson ve yönetici hesapları"],
    settings: ["Ayarlar", "İşletme adı ve logo"],
  };
  const [title, subtitle] = titleMap[activeView] ?? titleMap.tables;

  return `<header class="topbar">
    <div class="section-title">
      <h2>${title}</h2>
      <p>${subtitle}</p>
    </div>
    <div class="topbar-actions">
      <span class="role-pill">${roleLabel(user.role)}</span>
      <button class="btn btn-secondary" type="button" data-action="logout">Çıkış</button>
    </div>
  </header>`;
}

function renderActiveView() {
  if (activeView === "menu" && canManage()) return renderMenuView();
  if (activeView === "reports" && canManage()) return renderReportsView();
  if (activeView === "team" && canManage()) return renderTeamView();
  if (activeView === "settings" && canManage()) return renderSettingsView();
  return renderTablesView();
}

function renderTablesView() {
  const selectedTable = tableById(selectedTableId);

  return `<section class="content-grid ${selectedTable ? "has-table-selection" : ""}">
    <div class="panel panel-pad table-panel">
      <div class="topbar">
        <div class="panel-title">
          <h2>Masalar</h2>
          <p>${state.tables.length} masa</p>
        </div>
        ${
          canManage()
            ? `<button class="btn btn-secondary" type="button" data-action="add-table">+ Masa</button>`
            : ""
        }
      </div>
      <div class="table-grid">
        ${state.tables.map((table) => renderTableCard(table)).join("")}
      </div>
    </div>
    ${selectedTable ? renderProductMenu(selectedTable) : ""}
    <aside class="panel panel-pad order-panel">
      ${selectedTable ? renderOrderPanel(selectedTable) : renderNoTableSelection()}
    </aside>
  </section>`;
}

function renderTableCard(table) {
  const status = tableStatus(table.id);
  const order = activeOrder(table.id);
  const total = order ? orderTotal(order) : 0;
  const isSelected = selectedTableId === table.id;
  const isEditing = editingTableId === table.id;

  if (isEditing) {
    return `<div class="table-card is-editing ${isSelected ? "is-selected" : ""}">
      <form class="table-edit-form" data-form="rename-table" data-table-id="${table.id}">
        <input name="name" value="${escapeHtml(table.name)}" aria-label="Masa adı" required />
        <div class="table-edit-actions">
          <button class="btn btn-primary" type="submit">Kaydet</button>
          <button class="btn btn-secondary" type="button" data-action="cancel-edit-table">Vazgeç</button>
        </div>
      </form>
    </div>`;
  }

  return `<button class="table-card ${isSelected ? "is-selected" : ""}" type="button" data-action="select-table" data-table-id="${
    table.id
  }">
    <div>
      <div class="table-meta">
        <h3>${escapeHtml(table.name)}</h3>
        ${
          canManage()
            ? `<span class="btn btn-secondary btn-icon" role="button" data-action="edit-table" data-table-id="${table.id}" title="Masa adını düzenle">✎</span>`
            : ""
        }
        ${
          canManage() && !order
            ? `<span class="btn btn-danger btn-icon" role="button" data-action="delete-table" data-table-id="${table.id}" title="Masa sil">×</span>`
            : ""
        }
      </div>
      <span class="status status-${status}">
        <span class="status-dot"></span>
        ${statusText[status]}
      </span>
    </div>
    <div class="amount">${total ? currency(total) : currency(0)}</div>
  </button>`;
}

function renderNoTable() {
  return `<div class="empty-state">
    <div>
      <strong>Masa yok</strong>
      <p>Yönetici panelinden masa eklenebilir.</p>
    </div>
  </div>`;
}

function renderNoTableSelection() {
  return `<div class="panel-title">
    <h2>0 ürün</h2>
    <p>Sepet</p>
  </div>
  <div class="empty-state">
    <div>
      <strong>Masa seçilmedi</strong>
      <p>Sipariş almak için bir masa seçin.</p>
    </div>
  </div>
  <div class="total-row">
    <span>Genel toplam</span>
    <strong>${currency(0)}</strong>
  </div>
  <div class="action-row">
    <button class="btn btn-secondary" type="button" disabled>Nakit</button>
    <button class="btn btn-primary" type="button" disabled>Kart</button>
  </div>`;
}

function renderProductMenu(table) {
  const order = activeOrder(table.id);
  const categories = state.categories;
  const activeCategory =
    categories.find((category) => category.id === selectedCategoryId) ?? categories[0];
  if (activeCategory && activeCategory.id !== selectedCategoryId) {
    selectedCategoryId = activeCategory.id;
  }

  const products = state.products.filter(
    (product) => product.active && product.categoryId === selectedCategoryId,
  );
  const isLocked = order?.status === "billing";

  return `<div class="panel panel-pad menu-panel">
    <div class="menu-head">
      <div class="panel-title">
        <h2>Ürünler</h2>
        <p>${table.name} için ürün seç</p>
      </div>
      <div class="menu-actions">
        <span class="role-pill">${order ? statusText[order.status] : "Yeni adisyon"}</span>
        <button class="btn btn-secondary" type="button" data-action="save-table-session">Kaydet ve Masalara Dön</button>
      </div>
    </div>
    <div class="category-tabs" role="tablist">
      ${categories
        .map(
          (category) => `<button class="tab-button" type="button" data-action="select-category" data-category-id="${
            category.id
          }" aria-pressed="${category.id === selectedCategoryId}">
            ${category.name}
          </button>`,
        )
        .join("")}
    </div>
    <div class="product-grid product-grid-main">
      ${
        products.length
          ? products
              .map(
                (product) => `<button class="product-button" type="button" data-action="add-product" data-table-id="${
                  table.id
                }" data-product-id="${product.id}" ${isLocked ? "disabled" : ""}>
            <strong>${product.name}</strong>
            <span>${currency(product.price)}</span>
            <small>${order ? "Sepete ekle" : "Adisyon aç ve ekle"}</small>
          </button>`,
              )
              .join("")
          : `<div class="empty-state"><div><strong>Ürün yok</strong><p>Bu kategori boş.</p></div></div>`
      }
    </div>
  </div>`;
}

function renderOrderPanel(table) {
  const order = activeOrder(table.id);

  if (!order) {
    return `<div class="panel-title">
      <h2>0 ürün</h2>
      <p>Sepet - ${table.name}</p>
    </div>
    <div class="empty-state">
      <div>
        <strong>Adisyon kapalı</strong>
        <p>${table.name} için yeni adisyon açılabilir.</p>
      </div>
    </div>
    <button class="btn btn-primary" type="button" data-action="open-order" data-table-id="${table.id}">Masa Aç</button>`;
  }

  const categories = state.categories;
  const products = state.products.filter(
    (product) => product.active && product.categoryId === selectedCategoryId,
  );
  const targetTables = state.tables.filter((candidate) => {
    const candidateOrder = activeOrder(candidate.id);
    return candidate.id !== table.id && candidateOrder && candidateOrder.status !== "billing";
  });

  return `<div class="panel-title">
    <h2>${order.lines.reduce((sum, line) => sum + line.qty, 0)} ürün</h2>
    <p>Sepet - ${table.name} - ${statusText[order.status]} - ${dateLabel(order.openedAt)}</p>
  </div>
  <div class="line-list">
    ${
      order.lines.length
        ? order.lines.map((line) => renderOrderLine(line, order.status)).join("")
        : `<div class="empty-state"><div><strong>Ürün yok</strong><p>Menüden ürün ekleyin.</p></div></div>`
    }
  </div>
  <div class="total-row">
    <span>Genel toplam</span>
    <strong>${currency(orderTotal(order))}</strong>
  </div>
  <div class="action-row">
    <button class="btn btn-secondary" type="button" data-action="mark-billing" data-table-id="${table.id}" ${
      order.lines.length ? "" : "disabled"
    }>Hesap Bekliyor</button>
    <button class="btn btn-primary" type="button" data-action="close-order" data-table-id="${table.id}" ${
      order.lines.length ? "" : "disabled"
    }>Hesabı Kapat</button>
  </div>
  ${
    targetTables.length
      ? `<div class="merge-row">
        <select aria-label="Birleştirilecek masa" data-merge-target="${table.id}">
          ${targetTables
            .map((target) => `<option value="${target.id}">${target.name}</option>`)
            .join("")}
        </select>
        <button class="btn btn-secondary" type="button" data-action="merge-table" data-table-id="${
          table.id
        }">Birleştir</button>
      </div>`
      : ""
  }
  <hr />
  <div class="category-tabs" role="tablist">
    ${categories
      .map(
        (category) => `<button class="tab-button" type="button" data-action="select-category" data-category-id="${
          category.id
        }" aria-pressed="${category.id === selectedCategoryId}">
          ${category.name}
        </button>`,
      )
      .join("")}
  </div>
  <div class="product-grid">
    ${
      products.length
        ? products
            .map(
              (product) => `<button class="product-button" type="button" data-action="add-product" data-table-id="${
                table.id
              }" data-product-id="${product.id}" ${order.status === "billing" ? "disabled" : ""}>
          <strong>${product.name}</strong>
          <span>${currency(product.price)}</span>
        </button>`,
            )
            .join("")
        : `<div class="empty-state"><div><strong>Ürün yok</strong><p>Bu kategori boş.</p></div></div>`
    }
  </div>`;
}

function renderOrderLine(line, orderStatus) {
  return `<div class="line-item">
    <div>
      <div class="line-name">${line.name}</div>
      <div class="line-price">${currency(line.unitPrice)} x ${line.qty}</div>
    </div>
    <div class="line-controls">
      <button class="btn btn-secondary btn-icon" type="button" data-action="decrease-line" data-line-id="${
        line.id
      }" ${orderStatus === "billing" ? "disabled" : ""}>−</button>
      <span class="qty">${line.qty}</span>
      <button class="btn btn-secondary btn-icon" type="button" data-action="increase-line" data-line-id="${
        line.id
      }" ${orderStatus === "billing" ? "disabled" : ""}>+</button>
    </div>
  </div>`;
}

function renderMenuView() {
  const categories = state.categories;
  return `<section class="management-grid">
    <div class="panel panel-pad">
      <div class="panel-title">
        <h2>Kategoriler</h2>
        <p>${categories.length} kategori</p>
      </div>
      <form class="inline-form" data-form="add-category">
        <input name="name" placeholder="Kategori adı" required />
        <button class="btn btn-primary" type="submit">Kategori Ekle</button>
      </form>
      <div class="list">
        ${categories
          .map(
            (category) => `<div class="list-row">
          <div>
            <strong>${category.name}</strong>
            <small>${state.products.filter((product) => product.categoryId === category.id).length} ürün</small>
          </div>
          <button class="btn btn-danger btn-icon" type="button" data-action="delete-category" data-category-id="${
            category.id
          }" title="Kategori sil">×</button>
        </div>`,
          )
          .join("")}
      </div>
    </div>
    <div class="panel panel-pad">
      <div class="panel-title">
        <h2>Ürünler</h2>
        <p>${state.products.length} ürün</p>
      </div>
      <form class="inline-form two" data-form="add-product">
        <select name="categoryId" required>
          ${categories
            .map((category) => `<option value="${category.id}">${category.name}</option>`)
            .join("")}
        </select>
        <input name="name" placeholder="Ürün adı" required />
        <input name="price" type="number" min="1" step="1" placeholder="Fiyat" required />
        <button class="btn btn-primary" type="submit">Ürün Ekle</button>
      </form>
      <div class="list">
        ${state.products
          .map((product) => {
            const category = categories.find((item) => item.id === product.categoryId);
            return `<div class="list-row">
              <div>
                <strong>${product.name}</strong>
                <small>${category?.name ?? "Kategori yok"} - ${currency(product.price)} - ${
                  product.active ? "Aktif" : "Kapalı"
                }</small>
              </div>
              <div class="line-controls">
                <button class="btn btn-secondary btn-icon" type="button" data-action="toggle-product" data-product-id="${
                  product.id
                }" title="Aktif pasif">${product.active ? "✓" : "○"}</button>
                <button class="btn btn-danger btn-icon" type="button" data-action="delete-product" data-product-id="${
                  product.id
                }" title="Ürün sil">×</button>
              </div>
            </div>`;
          })
          .join("")}
      </div>
    </div>
  </section>`;
}

function renderReportsView() {
  const now = new Date();
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - 7);
  const startOfMonth = new Date(now);
  startOfMonth.setDate(now.getDate() - 30);

  const daily = salesSince(startOfToday);
  const weekly = salesSince(startOfWeek);
  const monthly = salesSince(startOfMonth);
  const popular = aggregateProducts(monthly);
  const waiterRows = aggregateWaiters(monthly);

  return `<section class="panel panel-pad">
    <div class="metrics-grid">
      ${renderMetric("Günlük satış", totalSales(daily))}
      ${renderMetric("Haftalık satış", totalSales(weekly))}
      ${renderMetric("Aylık satış", totalSales(monthly))}
    </div>
  </section>
  <section class="report-grid">
    <div class="panel panel-pad">
      <div class="panel-title">
        <h2>En Çok Satanlar</h2>
        <p>Son 30 gün</p>
      </div>
      ${renderBars(popular, "qty", (row) => `${row.qty} adet`, "Henüz satış yok")}
    </div>
    <div class="panel panel-pad">
      <div class="panel-title">
        <h2>Garson Performansı</h2>
        <p>Son 30 gün</p>
      </div>
      ${renderBars(waiterRows, "total", (row) => currency(row.total), "Henüz satış yok")}
    </div>
  </section>`;
}

function renderMetric(label, value) {
  return `<div class="metric-card">
    <span>${label}</span>
    <strong>${currency(value)}</strong>
  </div>`;
}

function salesSince(startDate) {
  return state.sales.filter((sale) => new Date(sale.closedAt) >= startDate);
}

function totalSales(sales) {
  return sales.reduce((sum, sale) => sum + sale.total, 0);
}

function aggregateProducts(sales) {
  const map = new Map();
  sales.forEach((sale) => {
    sale.lines.forEach((line) => {
      const row = map.get(line.productId) ?? { name: line.name, qty: 0, total: 0 };
      row.qty += line.qty;
      row.total += line.unitPrice * line.qty;
      map.set(line.productId, row);
    });
  });
  return [...map.values()].sort((a, b) => b.qty - a.qty).slice(0, 6);
}

function aggregateWaiters(sales) {
  const map = new Map();
  sales.forEach((sale) => {
    const user = state.users.find((item) => item.id === sale.waiterId);
    const row = map.get(sale.waiterId) ?? { name: user?.name ?? "Silinmiş kullanıcı", total: 0, qty: 0 };
    row.total += sale.total;
    row.qty += 1;
    map.set(sale.waiterId, row);
  });
  return [...map.values()].sort((a, b) => b.total - a.total).slice(0, 6);
}

function renderBars(rows, valueKey, valueLabel, emptyText) {
  if (!rows.length) {
    return `<div class="empty-state"><div><strong>${emptyText}</strong></div></div>`;
  }
  const max = Math.max(...rows.map((row) => row[valueKey]), 1);
  return `<div class="bar-list">
    ${rows
      .map((row) => {
        const width = Math.max(7, Math.round((row[valueKey] / max) * 100));
        return `<div class="bar-row">
          <div class="bar-label">
            <span>${row.name}</span>
            <span>${valueLabel(row)}</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width: ${width}%"></div></div>
        </div>`;
      })
      .join("")}
  </div>`;
}

function renderTeamView() {
  return `<section class="panel panel-pad">
    <div class="panel-title">
      <h2>Kullanıcılar</h2>
      <p>${state.users.length} hesap</p>
    </div>
    <form class="inline-form two" data-form="add-user">
      <select name="role">
        <option value="waiter">Garson</option>
        <option value="admin">İşletme sahibi</option>
      </select>
      <input name="name" placeholder="Ad soyad" required />
      <input name="pin" placeholder="PIN" inputmode="numeric" required />
      <button class="btn btn-primary" type="submit">Hesap Ekle</button>
    </form>
    <div class="list">
      ${state.users
        .map(
          (user) => `<div class="list-row">
          <div>
            <strong>${user.name}</strong>
            <small>${roleLabel(user.role)} - PIN ${user.pin}</small>
          </div>
          <button class="btn btn-danger btn-icon" type="button" data-action="delete-user" data-user-id="${
            user.id
          }" ${user.id === session.userId ? "disabled" : ""} title="Kullanıcı sil">×</button>
        </div>`,
        )
        .join("")}
    </div>
  </section>`;
}

function renderSettingsView() {
  const business = currentBusiness();
  return `<section class="settings-grid">
    <div class="panel panel-pad">
      <div class="panel-title">
        <h2>İşletme</h2>
        <p>Sol menüde görünen marka bilgileri</p>
      </div>
      <form class="inline-form settings-form" data-form="business-settings">
        <label class="field">
          <span>İşletme adı</span>
          <input name="name" value="${escapeHtml(business.name)}" required />
        </label>
        <label class="field">
          <span>İşletme kodu</span>
          <input name="code" value="${escapeHtml(business.code)}" required />
        </label>
        <label class="field">
          <span>Logo</span>
          <input name="logoFile" type="file" accept="image/*" />
        </label>
        <div class="settings-actions">
          <button class="btn btn-primary" type="submit">Kaydet</button>
          ${
            business.logoDataUrl
              ? `<button class="btn btn-secondary" type="button" data-action="remove-logo">Logoyu Kaldır</button>`
              : ""
          }
        </div>
      </form>
    </div>
    <div class="panel panel-pad">
      <div class="panel-title">
        <h2>Önizleme</h2>
        <p>Sol üstte böyle görünecek</p>
      </div>
      <div class="brand-preview">
        ${brandLogoMarkup()}
        <div>
          <strong>${escapeHtml(business.name)}</strong>
          <span>Premium Kasa Sistemi</span>
        </div>
      </div>
    </div>
  </section>`;
}

function render() {
  if (!currentUser()) {
    renderLogin();
    return;
  }
  if (!navItems().some((item) => item.id === activeView)) activeView = "tables";
  renderShell();
}

function handleLogin(form) {
  const formData = new FormData(form);
  const code = String(formData.get("businessCode")).trim().toLowerCase();
  const pin = String(formData.get("pin")).trim();
  const business = state.businesses.find((item) => item.code.toLowerCase() === code);
  const user = state.users.find((item) => item.tenantId === business?.id && item.pin === pin);

  if (!business || !user) {
    setToast("İşletme kodu veya PIN hatalı.");
    return;
  }

  state.tenantId = business.id;
  session.userId = user.id;
  saveSession();
  saveState();
  activeView = "tables";
  selectedTableId = "";
  render();
}

function openOrder(tableId) {
  if (activeOrder(tableId)) return;
  const user = currentUser();
  state.orders.push({
    id: uid("order"),
    tenantId: state.tenantId,
    tableId,
    waiterId: user.id,
    status: "open",
    openedAt: new Date().toISOString(),
    lines: [],
  });
  saveState();
  setToast(`${tableById(tableId)?.name} açıldı.`);
}

function addProduct(tableId, productId) {
  let order = activeOrder(tableId);
  const product = productById(productId);
  if (!product || order?.status === "billing") return;

  if (!order) {
    openOrder(tableId);
    order = activeOrder(tableId);
  }
  if (!order) return;

  const line = order.lines.find((item) => item.productId === productId);
  if (line) {
    line.qty += 1;
  } else {
    order.lines.push({
      id: uid("line"),
      productId: product.id,
      name: product.name,
      unitPrice: product.price,
      qty: 1,
    });
  }

  saveState();
}

function changeLine(lineId, delta) {
  const order = activeOrder(selectedTableId);
  if (!order || order.status === "billing") return;

  const line = order.lines.find((item) => item.id === lineId);
  if (!line) return;

  line.qty += delta;
  if (line.qty <= 0) {
    order.lines = order.lines.filter((item) => item.id !== lineId);
  }

  saveState();
}

function markBilling(tableId) {
  const order = activeOrder(tableId);
  if (!order || !order.lines.length) return;
  order.status = "billing";
  saveState();
  setToast("Masa hesap bekliyor durumuna alındı.");
}

function closeOrder(tableId) {
  const table = tableById(tableId);
  const order = activeOrder(tableId);
  if (!table || !order || !order.lines.length) return;

  state.sales.push({
    id: uid("sale"),
    tenantId: state.tenantId,
    tableName: table.name,
    waiterId: order.waiterId,
    closedAt: new Date().toISOString(),
    total: orderTotal(order),
    lines: order.lines.map((line) => ({ ...line })),
  });
  order.status = "closed";
  order.closedAt = new Date().toISOString();
  saveState();
  setToast(`${table.name} hesabı kapatıldı.`);
}

function mergeTable(sourceTableId) {
  const sourceOrder = activeOrder(sourceTableId);
  const select = document.querySelector(`[data-merge-target="${sourceTableId}"]`);
  const targetTableId = select?.value;
  const targetOrder = activeOrder(targetTableId);
  if (!sourceOrder || !targetOrder || sourceOrder.id === targetOrder.id) return;

  sourceOrder.lines.forEach((line) => {
    const existing = targetOrder.lines.find((targetLine) => targetLine.productId === line.productId);
    if (existing) {
      existing.qty += line.qty;
    } else {
      targetOrder.lines.push({ ...line, id: uid("line") });
    }
  });

  sourceOrder.status = "merged";
  sourceOrder.mergedInto = targetOrder.id;
  selectedTableId = targetTableId;
  saveState();
  setToast("Masalar birleştirildi.");
}

function addTable() {
  const name = prompt("Masa adı", `Masa ${state.tables.length + 1}`);
  if (!name?.trim()) return;
  state.tables.push({
    id: uid("table"),
    tenantId: state.tenantId,
    name: name.trim(),
  });
  selectedTableId = state.tables.at(-1).id;
  saveState();
}

function deleteTable(tableId) {
  if (activeOrder(tableId)) return;
  state.tables = state.tables.filter((table) => table.id !== tableId);
  if (selectedTableId === tableId) selectedTableId = state.tables[0]?.id ?? "";
  saveState();
}

function renameTable(form) {
  const tableId = form.dataset.tableId;
  const name = new FormData(form).get("name").toString().trim();
  const table = tableById(tableId);
  if (!table || !name) return;
  table.name = name;
  editingTableId = "";
  saveState();
  setToast("Masa adı kaydedildi.");
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener("load", () => resolve(reader.result));
    reader.addEventListener("error", () => reject(reader.error));
    reader.readAsDataURL(file);
  });
}

async function saveBusinessSettings(form) {
  const business = currentBusiness();
  const formData = new FormData(form);
  const name = formData.get("name").toString().trim();
  const code = formData.get("code").toString().trim();
  const logoFile = formData.get("logoFile");

  if (!business || !name || !code) return;
  business.name = name;
  business.code = code;

  if (logoFile && logoFile.size) {
    business.logoDataUrl = await readFileAsDataUrl(logoFile);
  }

  saveState();
  setToast("Ayarlar kaydedildi.");
  render();
}

function addCategory(form) {
  const name = new FormData(form).get("name").toString().trim();
  if (!name) return;
  const category = { id: uid("cat"), tenantId: state.tenantId, name };
  state.categories.push(category);
  selectedCategoryId = category.id;
  saveState();
  form.reset();
}

function deleteCategory(categoryId) {
  const hasProducts = state.products.some((product) => product.categoryId === categoryId);
  if (hasProducts) {
    setToast("Önce bu kategorideki ürünleri silin.");
    return;
  }
  state.categories = state.categories.filter((category) => category.id !== categoryId);
  selectedCategoryId = state.categories[0]?.id ?? "";
  saveState();
}

function addMenuProduct(form) {
  const formData = new FormData(form);
  const product = {
    id: uid("prod"),
    tenantId: state.tenantId,
    categoryId: formData.get("categoryId").toString(),
    name: formData.get("name").toString().trim(),
    price: Number(formData.get("price")),
    active: true,
  };
  if (!product.categoryId || !product.name || !product.price) return;
  state.products.push(product);
  selectedCategoryId = product.categoryId;
  saveState();
  form.reset();
}

function toggleProduct(productId) {
  const product = productById(productId);
  if (!product) return;
  product.active = !product.active;
  saveState();
}

function deleteProduct(productId) {
  const inOpenOrder = state.orders.some(
    (order) =>
      (order.status === "open" || order.status === "billing") &&
      order.lines.some((line) => line.productId === productId),
  );
  if (inOpenOrder) {
    setToast("Açık adisyonda olan ürün silinemez.");
    return;
  }
  state.products = state.products.filter((product) => product.id !== productId);
  saveState();
}

function addUser(form) {
  const formData = new FormData(form);
  const user = {
    id: uid("user"),
    tenantId: state.tenantId,
    name: formData.get("name").toString().trim(),
    role: formData.get("role").toString(),
    pin: formData.get("pin").toString().trim(),
  };
  if (!user.name || !user.pin) return;
  state.users.push(user);
  saveState();
  form.reset();
}

function deleteUser(userId) {
  if (userId === session.userId) return;
  state.users = state.users.filter((user) => user.id !== userId);
  saveState();
}

app.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  const formName = form.dataset.form;

  if (formName === "login") handleLogin(form);
  if (formName === "rename-table") renameTable(form);
  if (formName === "add-category") addCategory(form);
  if (formName === "add-product") addMenuProduct(form);
  if (formName === "add-user") addUser(form);
  if (formName === "business-settings") {
    saveBusinessSettings(form);
    return;
  }

  render();
});

app.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action], [data-view]");
  if (!target) return;

  const view = target.dataset.view;
  if (view) {
    activeView = view;
    render();
    return;
  }

  const action = target.dataset.action;
  const tableId = target.dataset.tableId;
  const productId = target.dataset.productId;
  const categoryId = target.dataset.categoryId;
  const lineId = target.dataset.lineId;
  const userId = target.dataset.userId;

  if (action === "logout") {
    session = { userId: "" };
    saveSession();
    render();
    return;
  }
  if (action === "save-table-session") {
    selectedTableId = "";
    editingTableId = "";
    setToast("Masa kaydedildi.");
  }
  if (action === "select-table") selectedTableId = tableId;
  if (action === "open-order") openOrder(tableId);
  if (action === "add-product") addProduct(tableId, productId);
  if (action === "increase-line") changeLine(lineId, 1);
  if (action === "decrease-line") changeLine(lineId, -1);
  if (action === "mark-billing") markBilling(tableId);
  if (action === "close-order") closeOrder(tableId);
  if (action === "merge-table") mergeTable(tableId);
  if (action === "select-category") selectedCategoryId = categoryId;
  if (action === "add-table") addTable();
  if (action === "edit-table") {
    event.stopPropagation();
    editingTableId = tableId;
  }
  if (action === "cancel-edit-table") {
    event.stopPropagation();
    editingTableId = "";
  }
  if (action === "delete-table") {
    event.stopPropagation();
    deleteTable(tableId);
  }
  if (action === "delete-category") deleteCategory(categoryId);
  if (action === "toggle-product") toggleProduct(productId);
  if (action === "delete-product") deleteProduct(productId);
  if (action === "delete-user") deleteUser(userId);
  if (action === "remove-logo") {
    const business = currentBusiness();
    if (business) {
      business.logoDataUrl = "";
      saveState();
      setToast("Logo kaldırıldı.");
    }
  }

  render();
});

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("./service-worker.js").catch(() => {});
}

render();
