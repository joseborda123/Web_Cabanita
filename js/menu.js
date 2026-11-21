Eden.requiereSesion(); Eden.cabecera('menu.html');
let cat = 'Todo';
const cats = ['Todo', ...new Set(Eden.menu().filter((p) => p.activo).map((p) => p.cat))];
function pintar() {
  document.getElementById('filtros').innerHTML = cats.map((c) => `<button class="chip" aria-pressed="${c === cat}" data-c="${Eden.esc(c)}">${Eden.esc(c)}</button>`).join('');
  const lista = Eden.menu().filter((p) => p.activo && (cat === 'Todo' || p.cat === cat));
  document.getElementById('carta').innerHTML = lista.map((p) => {
    const n = (Eden.carrito().find((x) => x.id === p.id) || {}).n || 0;
    return `<article class="plato"><div class="plato__fila"><h3>${Eden.esc(p.nombre)}</h3><span class="plato__precio">${Eden.dinero(p.precio)}</span></div><p>${Eden.esc(p.desc)}</p>
    <div class="plato__pie"><span class="cat">${Eden.esc(p.cat)}</span>${n ? `<div class="cant"><button data-id="${p.id}" data-d="-1" aria-label="Quitar uno">−</button><span>${n}</span><button data-id="${p.id}" data-d="1" aria-label="Agregar uno">+</button></div>` : `<button class="btn-sec btn-sm" data-id="${p.id}" data-d="1">Agregar</button>`}</div></article>`;
  }).join('') || '<p class="vacio">No hay platos disponibles en esta categoría.</p>';
  const q = Eden.cantidad(), b = document.getElementById('barra');
  b.classList.toggle('oculto', !q); b.textContent = `Ver carrito (${q}) · ${Eden.dinero(Eden.subtotal())}`;
  Eden.refrescarBadge();
}
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-c]'); if (c) { cat = c.dataset.c; pintar(); return; }
  const b = e.target.closest('[data-id]'); if (b) { Eden.cambiar(+b.dataset.id, +b.dataset.d); pintar(); }
});
pintar();
