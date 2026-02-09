function renderCartItems() {
  const container = document.getElementById("cart-items");
  if (!container) return;
  const cart = JSON.parse(localStorage.getItem("cart") || "[]");
  if (!cart.length) {
    container.innerHTML = '<div class="rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">Your cart is empty.</div>';
    document.getElementById("cart-subtotal").textContent = "$0.00";
    document.getElementById("cart-total").textContent = "$15.00";
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.qty || 1) * 199, 0);
  document.getElementById("cart-subtotal").textContent = `$${subtotal.toFixed(2)}`;
  document.getElementById("cart-total").textContent = `$${(subtotal + 15).toFixed(2)}`;

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4">
        <div>
          <p class="text-sm font-semibold text-slate-900">Product ${item.id}</p>
          <p class="text-xs text-slate-500">Quantity: ${item.qty}</p>
        </div>
        <p class="text-sm font-semibold text-slate-900">$${(
          (item.qty || 1) * 199
        ).toFixed(2)}</p>
      </div>
    `
    )
    .join("");
}

window.addEventListener("DOMContentLoaded", renderCartItems);
