async function loadDeals() {
  const container = document.getElementById("deals-grid");
  if (!container) return;
  container.innerHTML = '<p class="text-sm text-slate-500">Loading deals...</p>';

  try {
    const data = await fetchJSON(
      `${BASE_URL}/api/product/${getSID()}?perPage=8&sort_by=price&sort_order=asc`
    );
    const products = data.products || [];
    if (!products.length) {
      container.innerHTML = '<p class="text-sm text-slate-500">No deals found.</p>';
      return;
    }
    const currency = document.getElementById("currency-symbol")?.textContent || "$";
    container.innerHTML = products
      .map(
        (product) => `
        <div class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div class="flex items-center justify-between">
            <span class="rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-600">
              ${product.discount_percent || 10}% OFF
            </span>
          </div>
          <div class="mt-3 aspect-square overflow-hidden rounded-xl bg-slate-100">
            <img src="${product.image_url || FALLBACK_IMAGE}" alt="${
          product.product_name
        }" class="h-full w-full object-cover" />
          </div>
          <h3 class="mt-4 text-sm font-semibold">${product.product_name}</h3>
          <p class="text-xs text-slate-500">${product.category_name || "Category"}</p>
          <p class="mt-2 text-sm font-semibold text-slate-900">${formatCurrency(
            product.min_price,
            currency
          )}</p>
          <button class="mt-3 w-full rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">Shop Deal</button>
        </div>
      `
      )
      .join("");
  } catch (error) {
    container.innerHTML = '<p class="text-sm text-red-500">Failed to load deals.</p>';
    console.error(error);
  }
}

window.addEventListener("DOMContentLoaded", loadDeals);
