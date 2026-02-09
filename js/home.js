async function loadHomeCategories() {
  const container = document.getElementById("home-categories");
  if (!container) return;
  container.innerHTML = '<p class="text-sm text-slate-500">Loading categories...</p>';
  try {
    const data = await fetchJSON(
      `${BASE_URL}/api/vstore/usedcategories/${getSID()}`
    );
    const categories = data.categories || [];
    if (!categories.length) {
      container.innerHTML = '<p class="text-sm text-slate-500">No categories available.</p>';
      return;
    }
    container.innerHTML = categories
      .slice(0, 8)
      .map(
        (category) => `
        <a href="shop.html?cat_id=${encodeURIComponent(
          category.category_unique_id
        )}" class="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div class="h-28 w-full overflow-hidden rounded-xl bg-slate-100">
            <img src="${category.categories_image || FALLBACK_IMAGE}" alt="${
          category.category_name
        }" class="h-full w-full object-cover transition group-hover:scale-105" />
          </div>
          <p class="mt-4 text-sm font-semibold text-slate-900">${category.category_name}</p>
        </a>
      `
      )
      .join("");
  } catch (error) {
    container.innerHTML = '<p class="text-sm text-red-500">Failed to load categories.</p>';
    console.error(error);
  }
}

async function loadFeaturedProducts() {
  const container = document.getElementById("featured-products");
  if (!container) return;
  container.innerHTML = '<p class="text-sm text-slate-500">Loading products...</p>';
  try {
    const data = await fetchJSON(
      `${BASE_URL}/api/product/${getSID()}?perPage=8&sort_by=visual_search`
    );
    const products = data.products || [];
    if (!products.length) {
      container.innerHTML = '<p class="text-sm text-slate-500">No products available.</p>';
      return;
    }
    const currency = document.getElementById("currency-symbol")?.textContent || "$";
    container.innerHTML = products
      .map((product) => createProductCard(product, currency))
      .join("");
    handleAddToCartClick("featured-products");
  } catch (error) {
    container.innerHTML = '<p class="text-sm text-red-500">Failed to load products.</p>';
    console.error(error);
  }
}

async function loadHomeBrands() {
  const container = document.getElementById("home-brands");
  if (!container) return;
  container.innerHTML = '<p class="text-sm text-slate-500">Loading brands...</p>';
  try {
    const data = await fetchJSON(
      `${BASE_URL}/api/vstore/usedbrand/${getSID()}`
    );
    const brands = data.brands || [];
    if (!brands.length) {
      container.innerHTML = '<p class="text-sm text-slate-500">No brands found.</p>';
      return;
    }
    container.innerHTML = brands
      .slice(0, 12)
      .map(
        (brand) =>
          `<a href="shop.html?brand_id=${encodeURIComponent(
            brand.brand_unique_id
          )}" class="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:border-blue-600 hover:text-blue-600">${
            brand.brand_name
          }</a>`
      )
      .join("");
  } catch (error) {
    container.innerHTML = '<p class="text-sm text-red-500">Failed to load brands.</p>';
    console.error(error);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  loadHomeCategories();
  loadFeaturedProducts();
  loadHomeBrands();
});
