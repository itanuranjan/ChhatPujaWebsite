async function loadProductDetails() {
  const container = document.getElementById("product-detail");
  if (!container) return;
  const params = new URLSearchParams(window.location.search);
  const productId = params.get("product_id");
  container.innerHTML = '<p class="text-sm text-slate-500">Loading product...</p>';

  try {
    const data = await fetchJSON(
      `${BASE_URL}/api/product/${getSID()}?perPage=20`
    );
    const products = data.products || [];
    const product = products.find((item) => item.unique_id === productId) || products[0];
    if (!product) {
      container.innerHTML = '<p class="text-sm text-slate-500">Product not found.</p>';
      return;
    }
    const currency = document.getElementById("currency-symbol")?.textContent || "$";
    const images = product.image_array && product.image_array.length
      ? product.image_array
      : [product.image_url || FALLBACK_IMAGE];

    container.innerHTML = `
      <div class="rounded-3xl border border-slate-200 bg-white p-6">
        <img src="${images[0]}" alt="${product.product_name}" class="h-80 w-full rounded-2xl object-cover" />
        <div class="mt-4 grid grid-cols-3 gap-3">
          ${images
            .slice(0, 3)
            .map(
              (image) => `
              <img src="${image}" alt="${product.product_name}" class="h-24 w-full rounded-xl object-cover" />
            `
            )
            .join("")}
        </div>
      </div>
      <div>
        <p class="text-xs uppercase text-slate-500">${product.category_name || "Category"}</p>
        <h1 class="mt-2 text-3xl font-bold">${product.product_name}</h1>
        <p class="mt-3 text-sm text-slate-500">Rated ${product.rating || "4.8"} out of 5</p>
        <p class="mt-4 text-2xl font-semibold">${formatCurrency(product.min_price, currency)}</p>
        <p class="mt-2 text-sm text-slate-500">Original: ${formatCurrency(
          product.original_price || product.min_price,
          currency
        )}</p>
        <div class="mt-6 flex flex-wrap gap-3">
          <button class="rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white" data-product-id="${
            product.unique_id
          }">Add to Cart</button>
          <a href="shop.html" class="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600">Back to shop</a>
        </div>
        <div class="mt-6 rounded-2xl bg-slate-100 p-4 text-sm text-slate-600">
          Enjoy premium delivery, easy returns, and curated collections from PrimeStore.
        </div>
      </div>
    `;
    container.querySelector("button[data-product-id]")?.addEventListener("click", () => {
      const cart = JSON.parse(localStorage.getItem("cart") || "[]");
      const existing = cart.find((item) => item.id === product.unique_id);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.push({ id: product.unique_id, qty: 1 });
      }
      localStorage.setItem("cart", JSON.stringify(cart));
      updateCartCount();
    });
  } catch (error) {
    container.innerHTML = '<p class="text-sm text-red-500">Failed to load product.</p>';
    console.error(error);
  }
}

window.addEventListener("DOMContentLoaded", loadProductDetails);
