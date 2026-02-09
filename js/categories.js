async function loadCategoriesGrid() {
  const container = document.getElementById("categories-grid");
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
      .map(
        (category) => `
        <a href="shop.html?cat_id=${encodeURIComponent(
          category.category_unique_id
        )}" class="group rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div class="h-32 w-full overflow-hidden rounded-xl bg-slate-100">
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

window.addEventListener("DOMContentLoaded", loadCategoriesGrid);
