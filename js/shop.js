let currentPage = 1;
const perPage = 12;

function getSelectedValues(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return [];
  return Array.from(container.querySelectorAll("input:checked")).map(
    (input) => input.value
  );
}

function updateQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const categories = getSelectedValues("filter-categories");
  const brands = getSelectedValues("filter-brands");
  const maxPrice = document.getElementById("price-range")?.value || "2000";
  const sortValue = document.getElementById("sort-select")?.value || "";

  if (categories.length) {
    params.set("cat_id", categories.join(","));
  } else {
    params.delete("cat_id");
  }

  if (brands.length) {
    params.set("brand_id", brands.join(","));
  } else {
    params.delete("brand_id");
  }

  params.set("max_price", maxPrice);

  if (sortValue) {
    const [sortBy, sortOrder] = sortValue.split("-");
    params.set("sort_by", sortBy);
    params.set("sort_order", sortOrder);
  } else {
    params.delete("sort_by");
    params.delete("sort_order");
  }

  params.set("page", currentPage.toString());
  window.history.replaceState({}, "", `${window.location.pathname}?${params}`);
}

function applyParamsToFilters() {
  const params = new URLSearchParams(window.location.search);
  const categoryIds = (params.get("cat_id") || "").split(",").filter(Boolean);
  const brandIds = (params.get("brand_id") || "").split(",").filter(Boolean);
  const maxPrice = params.get("max_price") || "2000";
  const sortBy = params.get("sort_by") || "";
  const sortOrder = params.get("sort_order") || "";
  currentPage = Number(params.get("page") || 1);

  const setChecked = (containerId, values) => {
    const container = document.getElementById(containerId);
    if (!container) return;
    Array.from(container.querySelectorAll("input")).forEach((input) => {
      input.checked = values.includes(input.value);
    });
  };

  setChecked("filter-categories", categoryIds);
  setChecked("filter-brands", brandIds);
  const priceInput = document.getElementById("price-range");
  if (priceInput) {
    priceInput.value = maxPrice;
    document.getElementById("price-value").textContent = maxPrice;
  }

  const sortSelect = document.getElementById("sort-select");
  if (sortSelect) {
    sortSelect.value = sortBy && sortOrder ? `${sortBy}-${sortOrder}` : "";
  }
}

async function loadFilters() {
  const categoriesContainer = document.getElementById("filter-categories");
  const brandsContainer = document.getElementById("filter-brands");
  if (categoriesContainer) {
    categoriesContainer.innerHTML = '<p class="text-sm text-slate-500">Loading...</p>';
  }
  if (brandsContainer) {
    brandsContainer.innerHTML = '<p class="text-sm text-slate-500">Loading...</p>';
  }

  try {
    const categoryData = await fetchJSON(
      `${BASE_URL}/api/vstore/usedcategories/${getSID()}`
    );
    const categories = categoryData.categories || [];
    if (categoriesContainer) {
      categoriesContainer.innerHTML = categories
        .map(
          (category) => `
          <label class="flex items-center gap-2">
            <input type="checkbox" value="${category.category_unique_id}" class="rounded border-slate-300" />
            <span>${category.category_name}</span>
          </label>
        `
        )
        .join("");
    }
  } catch (error) {
    if (categoriesContainer) {
      categoriesContainer.innerHTML = '<p class="text-sm text-red-500">Failed to load categories.</p>';
    }
    console.error(error);
  }

  try {
    const brandData = await fetchJSON(
      `${BASE_URL}/api/vstore/usedbrand/${getSID()}`
    );
    const brands = brandData.brands || [];
    if (brandsContainer) {
      brandsContainer.innerHTML = brands
        .map(
          (brand) => `
          <label class="flex items-center gap-2">
            <input type="checkbox" value="${brand.brand_unique_id}" class="rounded border-slate-300" />
            <span>${brand.brand_name}</span>
          </label>
        `
        )
        .join("");
    }
  } catch (error) {
    if (brandsContainer) {
      brandsContainer.innerHTML = '<p class="text-sm text-red-500">Failed to load brands.</p>';
    }
    console.error(error);
  }

  applyParamsToFilters();
}

function buildPagination(pagination) {
  const container = document.getElementById("pagination");
  if (!container) return;
  if (!pagination || pagination.totalPages <= 1) {
    container.innerHTML = "";
    return;
  }

  const pages = [];
  for (let i = 1; i <= pagination.totalPages; i += 1) {
    pages.push(i);
  }

  container.innerHTML = pages
    .map(
      (page) => `
      <button class="px-3 py-1 rounded-full border ${
        page === pagination.page
          ? "border-blue-600 bg-blue-600 text-white"
          : "border-slate-200 text-slate-600"
      }" data-page="${page}">${page}</button>
    `
    )
    .join("");

  container.querySelectorAll("button").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentPage = Number(btn.dataset.page);
      loadProducts();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

async function loadProducts() {
  const container = document.getElementById("shop-products");
  if (!container) return;
  container.innerHTML = '<p class="text-sm text-slate-500">Loading products...</p>';

  const params = new URLSearchParams(window.location.search);
  const category = params.get("cat_id");
  const brand = params.get("brand_id");
  const maxPrice = params.get("max_price") || "2000";
  const sortBy = params.get("sort_by");
  const sortOrder = params.get("sort_order");

  const query = new URLSearchParams({
    page: currentPage.toString(),
    perPage: perPage.toString(),
    max_price: maxPrice,
  });

  if (category) query.set("cat_id", category);
  if (brand) query.set("brand_id", brand);
  if (sortBy) query.set("sort_by", sortBy);
  if (sortOrder) query.set("sort_order", sortOrder);

  updateQueryParams();

  try {
    const data = await fetchJSON(
      `${BASE_URL}/api/product/${getSID()}?${query.toString()}`
    );
    const products = data.products || [];
    if (!products.length) {
      container.innerHTML = '<p class="text-sm text-slate-500">No products found.</p>';
      buildPagination(data.pagination);
      return;
    }
    const currency = document.getElementById("currency-symbol")?.textContent || "$";
    container.innerHTML = products
      .map((product) => createProductCard(product, currency))
      .join("");
    handleAddToCartClick("shop-products");
    buildPagination(data.pagination);
  } catch (error) {
    container.innerHTML = '<p class="text-sm text-red-500">Failed to load products.</p>';
    console.error(error);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  loadFilters().then(loadProducts);

  const applyBtn = document.getElementById("apply-filters");
  if (applyBtn) {
    applyBtn.addEventListener("click", () => {
      currentPage = 1;
      updateQueryParams();
      loadProducts();
    });
  }

  const priceRange = document.getElementById("price-range");
  if (priceRange) {
    priceRange.addEventListener("input", (event) => {
      document.getElementById("price-value").textContent = event.target.value;
    });
  }

  const sortSelect = document.getElementById("sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", () => {
      currentPage = 1;
      updateQueryParams();
      loadProducts();
    });
  }
});
