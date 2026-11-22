Eden.requiereSesion(); Eden.cabecera('menu.html');
const $ = (id) => document.getElementById(id), esc = Eden.esc, S = Eden.dinero;
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const BASE = ['Platos de fondo', 'Pollo y parrilla', 'Bebidas'];
let cat = 'Todo', q = norm($('q').value), orden = 'destacados';

function card(p, modo) {
  const n = (Eden.carrito().find((x) => x.id === p.id) || {}).n || 0;
  const accion = n
    ? `<div class="cant"><button data-id="${p.id}" data-d="-1" aria-label="Quitar uno">−</button><span>${n}</span><button data-id="${p.id}" data-d="1" aria-label="Agregar uno">+</button></div>`
    : `<button class="btn-agregar" data-id="${p.id}" data-d="1">+ AGREGAR</button>`;
  return `<article class="plato"><div class="plato__foto ${p.img ? '' : 'sin-foto'}">${p.img ? `<img src="${esc(p.img)}" alt="${esc(p.nombre)}" loading="lazy">` : ''}</div>
  <div class="plato__cuerpo"><h3>${esc(p.nombre)}</h3><p>${esc(p.desc)}</p><div class="plato__pie"><span class="plato__precio">${S(p.precio)}</span>${modo ? accion : ''}</div></div></article>`;
}
function pintar() {
  const modo = Eden.modoPedido(), todas = Eden.menu().filter((p) => p.activo);
  const cats = ['Todo', ...BASE, ...new Set(todas.map((p) => p.cat).filter((c) => !BASE.includes(c)))];
  $('filtros').innerHTML = cats.map((c) => `<button class="chip" aria-pressed="${c === cat}" data-c="${esc(c)}">${esc(c)}</button>`).join('');
  const lista = todas.filter((p) => (cat === 'Todo' || p.cat === cat) && (!q || norm(`${p.nombre} ${p.desc} ${p.cat}`).includes(q)));
  if (orden === 'precio-asc') lista.sort((a, b) => a.precio - b.precio);
  if (orden === 'precio-desc') lista.sort((a, b) => b.precio - a.precio);
  if (orden === 'nombre') lista.sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  $('carta').innerHTML = lista.map((p) => card(p, modo)).join('') || '<p class="vacio" style="grid-column:1/-1">No encontramos platos con esa búsqueda.</p>';
  const c = Eden.cantidad(), b = $('barra');
  b.classList.toggle('oculto', !modo || !c); b.textContent = `Ver carrito (${c}) · ${Eden.dinero(Eden.subtotal())}`;
  Eden.refrescarBadge();
}
/* Si la foto no carga, se muestra un recuadro neutro en vez de una imagen rota */
document.addEventListener('error', (e) => {
  const i = e.target; if (i.tagName === 'IMG' && i.closest('.plato__foto')) { i.parentElement.classList.add('sin-foto'); i.remove(); }
}, true);
document.addEventListener('click', (e) => {
  const c = e.target.closest('[data-c]'); if (c) { cat = c.dataset.c; pintar(); return; }
  const b = e.target.closest('#carta [data-id]'); if (b) { Eden.cambiar(+b.dataset.id, +b.dataset.d); pintar(); }
});
window.addEventListener('buscar', (e) => { q = norm(e.detail); pintar(); });
window.addEventListener('orden', (e) => { orden = e.detail; pintar(); });
window.addEventListener('modo', pintar);
pintar();
