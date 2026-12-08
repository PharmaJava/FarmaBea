/* ==========================================================================
   Tienda online — esqueleto preparado (solo se carga si shop.enabled: true)
   Cesta en localStorage. Para el pago, conecta checkout() con el proveedor
   elegido (Stripe Payment Links, Shopify Buy Button, Snipcart...).
   Recuerda: la venta online de medicamentos sin receta exige notificación a
   la Consejería de Salud y mostrar el logotipo común europeo.
   ========================================================================== */
(() => {
  "use strict";
  const KEY = "fmdp-cart-v1";
  const Cart = {
    items: JSON.parse(localStorage.getItem(KEY) || "[]"),
    save() { localStorage.setItem(KEY, JSON.stringify(this.items)); this.render(); },
    add(p) {
      const it = this.items.find((i) => i.sku === p.sku);
      it ? it.qty++ : this.items.push({ ...p, qty: 1 });
      this.save();
    },
    remove(sku) { this.items = this.items.filter((i) => i.sku !== sku); this.save(); },
    count() { return this.items.reduce((n, i) => n + i.qty, 0); },
    total() { return this.items.reduce((n, i) => n + i.qty * i.price, 0); },
    render() { document.querySelectorAll("[data-cart-count]").forEach((el) => (el.textContent = this.count())); },
    checkout() { alert("La tienda online estará disponible próximamente."); },
  };
  window.FarmaciaCart = Cart;
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add-to-cart]");
    if (b) { Cart.add({ sku: b.dataset.sku, name: b.dataset.name, price: parseFloat(b.dataset.price) }); b.textContent = "Añadido ✓"; }
    if (e.target.closest("[data-cart-toggle]")) Cart.checkout();
  });
  Cart.render();
})();
