Eden.requiereSesion(); Eden.setModo(true); Eden.cabecera('carrito.html');
function pintar() {
  const ls = Eden.lineas(), box = document.getElementById('contenido');
  if (!ls.length) { box.innerHTML = '<div class="vacio"><p>Tu carrito está vacío. Agrega algo rico de la carta.</p><a class="btn-principal" href="menu.html">Ver la carta</a></div>'; Eden.refrescarBadge(); return; }
  box.innerHTML = `<div class="dos-col"><div>${ls.map((l) => `<div class="linea"><div><h3>${Eden.esc(l.nombre)}</h3><small>${Eden.dinero(l.precio)} c/u</small></div>
    <div class="cant"><button data-id="${l.id}" data-d="-1" aria-label="Quitar uno">−</button><span>${l.n}</span><button data-id="${l.id}" data-d="1" aria-label="Agregar uno">+</button></div><strong>${Eden.dinero(l.precio * l.n)}</strong></div>`).join('')}
    <button class="link-texto" id="vaciar" style="margin-top:12px">Vaciar carrito</button></div>
    <aside class="resumen"><h2>Resumen</h2><div class="fila"><span>Subtotal</span><span>${Eden.dinero(Eden.subtotal())}</span></div><div class="fila"><span>Delivery</span><span>${Eden.dinero(Eden.ENVIO)} (se calcula al elegir entrega)</span></div>
    <div class="fila total"><span>Subtotal a pagar</span><span>${Eden.dinero(Eden.subtotal())}</span></div><a class="btn-principal block" href="checkout.html" style="margin-top:16px">Continuar al pago</a></aside></div>`;
  Eden.refrescarBadge();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-id]'); if (b) { Eden.cambiar(+b.dataset.id, +b.dataset.d); pintar(); }
  if (e.target.id === 'vaciar') { Eden.vaciar(); pintar(); }
});
pintar();
