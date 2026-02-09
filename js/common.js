const BASE_URL = "https://website-builder.vyqdapos.com";
const FALLBACK_LOGO = "https://via.placeholder.com/160x60?text=PrimeStore";
const FALLBACK_IMAGE = "https://via.placeholder.com/300x300?text=Product";

function getSID() {
  return "3844f946-a2a8-4633-a026-ac80ce4c01a9";
}

function formatCurrency(value, currency) {
  const amount = Number(value || 0).toFixed(2);
  return `${currency || "$"}${amount}`;
}

async function fetchJSON(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json();
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = value;
  }
}

function setHTML(id, value) {
  const el = document.getElementById(id);
  if (el) {
    el.innerHTML = value;
  }
}

function setupMobileMenu() {
  const toggle = document.getElementById("mobile-menu-toggle");
  const menu = document.getElementById("mobile-menu");
  if (!toggle || !menu) return;

  toggle.addEventListener("click", () => {
    menu.classList.toggle("hidden");
  });
}

function setupDropdown(btnId, panelId) {
  const btn = document.getElementById(btnId);
  const panel = document.getElementById(panelId);
  if (!btn || !panel) return;
  btn.addEventListener("mouseenter", () => panel.classList.remove("hidden"));
  btn.addEventListener("mouseleave", () => panel.classList.add("hidden"));
  panel.addEventListener("mouseenter", () => panel.classList.remove("hidden"));
  panel.addEventListener("mouseleave", () => panel.classList.add("hidden"));
}

function buildCategoryTree(categories) {
  if (!categories || !categories.length) {
    return '<p class="text-sm text-slate-500">No categories found.</p>';
  }

  const renderNode = (node) => {
    const hasChildren = node.children && node.children.length;
    const link = hasChildren
      ? `#`
      : `shop.html?cat_id=${encodeURIComponent(node.unique_id)}`;
    const childrenMarkup = hasChildren
      ? `<div class="ml-4 mt-2 space-y-2">
          ${node.children.map(renderNode).join("")}
        </div>`
      : "";
    return `
      <div>
        <a class="block text-sm font-medium text-slate-700 hover:text-blue-600" href="${link}">
          ${node.category_name}
        </a>
        ${childrenMarkup}
      </div>
    `;
  };

  return categories.map(renderNode).join("");
}

function buildBrandList(brands) {
  if (!brands || !brands.length) {
    return '<p class="text-sm text-slate-500">No brands found.</p>';
  }
  return brands
    .map(
      (brand) => `
      <a class="block text-sm text-slate-700 hover:text-blue-600" href="shop.html?brand_id=${encodeURIComponent(
        brand.brand_unique_id
      )}">
        ${brand.brand_name}
      </a>
    `
    )
    .join("");
}

function updateCartCount() {
  const count = document.getElementById("cart-count");
  if (!count) return;
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  const total = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  count.textContent = total;
}

function createProductCard(product, currency) {
  return `
    <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <a href="product-details.html?product_id=${encodeURIComponent(
        product.unique_id
      )}" class="block aspect-square overflow-hidden rounded-xl bg-slate-100">
        <img src="${product.image_url || FALLBACK_IMAGE}" alt="${product.product_name}" class="h-full w-full object-cover" />
      </a>
      <div class="mt-4 space-y-1">
        <p class="text-xs uppercase text-slate-500">${product.category_name || "Category"}</p>
        <h3 class="text-base font-semibold text-slate-900">
          <a href="product-details.html?product_id=${encodeURIComponent(
            product.unique_id
          )}" class="hover:text-blue-600">
            ${product.product_name}
          </a>
        </h3>
        <p class="text-sm text-slate-600">From ${formatCurrency(product.min_price, currency)}</p>
        <button class="mt-3 w-full rounded-full bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700" data-product-id="${
          product.unique_id
        }">
          Add to Cart
        </button>
      </div>
    </div>
  `;
}

function handleAddToCartClick(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;
  container.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-product-id]");
    if (!button) return;
    const productId = button.dataset.productId;
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }
    localStorage.setItem("cart", JSON.stringify(cart));
    updateCartCount();
  });
}

function setupSearchOverlay() {
  const openBtn = document.getElementById("open-search");
  const overlay = document.getElementById("search-overlay");
  const closeBtn = document.getElementById("close-search");
  const input = document.getElementById("search-input");
  const results = document.getElementById("search-results");
  if (!openBtn || !overlay || !closeBtn || !input || !results) return;

  let timeout;
  const open = () => {
    overlay.classList.remove("hidden");
    input.focus();
  };
  const close = () => {
    overlay.classList.add("hidden");
    input.value = "";
    results.innerHTML = "";
  };

  openBtn.addEventListener("click", open);
  closeBtn.addEventListener("click", close);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });

  input.addEventListener("input", () => {
    clearTimeout(timeout);
    const query = input.value.trim();
    if (!query) {
      results.innerHTML = "";
      return;
    }

    timeout = setTimeout(async () => {
      results.innerHTML = '<p class="text-sm text-slate-500">Searching...</p>';
      try {
        const data = await fetchJSON(
          `${BASE_URL}/api/product/${getSID()}?search=${encodeURIComponent(query)}&perPage=5`
        );
        if (!data.success || !data.products?.length) {
          results.innerHTML = '<p class="text-sm text-slate-500">No results found.</p>';
          return;
        }
        results.innerHTML = data.products
          .slice(0, 5)
          .map(
            (product) => `
            <div class="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
              <img src="${product.image_url || FALLBACK_IMAGE}" alt="${product.product_name}" class="h-14 w-14 rounded-lg object-cover" />
              <div>
                <p class="text-sm font-semibold text-slate-900">${product.product_name}</p>
                <p class="text-xs text-slate-500">${product.category_name || "Category"}</p>
              </div>
            </div>
          `
          )
          .join("");
      } catch (error) {
        results.innerHTML = '<p class="text-sm text-red-500">Search failed. Try again.</p>';
        console.error(error);
      }
    }, 300);
  });
}

async function initCommon() {
  setupMobileMenu();
  setupDropdown("categories-btn", "categories-menu");
  setupDropdown("brands-btn", "brands-menu");
  setupSearchOverlay();

  try {
    const storeData = await fetchJSON(`${BASE_URL}/api/store/info/${getSID()}`);
    if (storeData.success && storeData.store) {
      const { store } = storeData;
      const logo = store.logo || FALLBACK_LOGO;
      const currency = store.currency || "$";
      const logoImg = document.querySelectorAll(".store-logo");
      logoImg.forEach((img) => {
        img.src = logo;
        img.alt = store.store_name;
      });
      setText("store-name", store.store_name);
      setText("footer-store-name", store.store_name);
      setText("footer-description", store.description || "");
      setText("currency-symbol", currency);
      const year = new Date().getFullYear();
      setText("footer-year", year);
      const social = document.getElementById("footer-social");
      if (social) {
        const links = [
          { name: "Facebook", url: store.facebook_url },
          { name: "Instagram", url: store.instagram_url },
          { name: "Twitter", url: store.twitter_url },
          { name: "LinkedIn", url: store.linkedin_url },
          { name: "YouTube", url: store.youtube_url },
          { name: "Pinterest", url: store.pinterest_url },
        ];
        social.innerHTML = links
          .filter((link) => link.url)
          .map(
            (link) =>
              `<a class="text-sm text-slate-500 hover:text-blue-600" href="${link.url}" target="_blank" rel="noreferrer">${link.name}</a>`
          )
          .join("");
      }
    }
  } catch (error) {
    console.error(error);
  }

  try {
    const categoryTree = await fetchJSON(
      `${BASE_URL}/api/vstore/usedcategoriestree/${getSID()}`
    );
    setHTML("categories-menu", buildCategoryTree(categoryTree.categories || []));
  } catch (error) {
    setHTML(
      "categories-menu",
      '<p class="text-sm text-slate-500">Unable to load categories.</p>'
    );
    console.error(error);
  }

  try {
    const brandData = await fetchJSON(
      `${BASE_URL}/api/vstore/usedbrand/${getSID()}`
    );
    setHTML("brands-menu", buildBrandList(brandData.brands || []));
  } catch (error) {
    setHTML(
      "brands-menu",
      '<p class="text-sm text-slate-500">Unable to load brands.</p>'
    );
    console.error(error);
  }

  updateCartCount();
}

window.addEventListener("DOMContentLoaded", initCommon);
