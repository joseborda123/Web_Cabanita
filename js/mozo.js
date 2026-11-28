const ses = Eden.requiereRol('mozo'); if (!ses) throw new Error('Redirigiendo');
Eden.cabecera('mozo.html');
const $ = (id) => document.getElementById(id), esc = Eden.esc, S = Eden.dinero;
let sel = null, pago = 'Efectivo';

function pintar() {
  $('salon').innerHTML = Eden.mesas().filter((m) => m.zona === 'salon').map((m) =>
    `<button type="button" class="mesa-sel ${m.estado}" data-m="${m.id}" aria-pressed="${sel === m.id}"><strong>Mesa ${m.id}</strong><small>${m.cap} personas</small><br><small>${m.estado === 'libre' ? 'Libre' : 'Ocupada · ' + S(Eden.totalMesa(m))}</small></button>`).join('');
  panel(); reservasHoy();
}
function panel() {
  const m = Eden.mesas().find((x) => x.id === sel), box = $('panel');
  box.classList.toggle('oculto', !m); if (!m) return;
  const puede = Eden.puedeEliminar(), hay = m.cuenta.length;
  box.innerHTML = `<div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center;margin-bottom:12px"><h2 style="margin:0">Mesa ${m.id} · ${m.cap} personas</h2>
    <select id="estado" aria-label="Estado de la mesa" ${hay ? 'disabled' : ''}><option value="libre" ${m.estado === 'libre' ? 'selected' : ''}>Libre</option><option value="ocupada" ${m.estado === 'ocupada' ? 'selected' : ''}>Ocupada</option></select></div>
    ${hay ? m.cuenta.map((l) => `<div class="linea"><div><h3>${esc(l.nombre)}</h3><small>${S(l.precio)} c/u</small></div><div class="cant"><button data-q="${l.id}" data-d="-1" aria-label="Quitar uno" ${puede ? '' : 'disabled'}>−</button><span>${l.n}</span><button data-q="${l.id}" data-d="1" aria-label="Agregar uno">+</button></div><strong>${S(l.precio * l.n)}</strong></div>`).join('') : '<p class="nota">Esta mesa aún no tiene platos. Agrégalos desde la lista.</p>'}
    ${puede ? '' : '<p class="nota">No tienes permiso para quitar platos ni anular pedidos. Pídeselo al administrador.</p>'}
    <h3 style="font-size:.95rem">Agregar a la cuenta</h3><div class="rapido">${Eden.menu().filter((p) => p.activo).map((p) => `<button type="button" class="btn-sec btn-sm" data-add="${p.id}">${esc(p.nombre)} · ${S(p.precio)}</button>`).join('')}</div>
    ${hay ? `<div class="pie-cuenta"><strong style="margin-right:auto">Total ${S(Eden.totalMesa(m))}</strong><select id="pago" aria-label="Método de pago">${['Efectivo', 'Yape', 'Plin', 'Tarjeta'].map((x) => `<option ${x === pago ? 'selected' : ''}>${x}</option>`).join('')}</select>
    <button class="btn-principal" id="cobrar">Cobrar y liberar mesa</button>${puede ? '<button class="btn-sec btn-peligro" id="anular">Anular pedido</button>' : ''}</div>` : ''}`;
}
function reservasHoy() {
  const hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const rs = Eden.reservas().filter((r) => r.fecha === hoy).sort((a, b) => a.hora.localeCompare(b.hora));
  $('reservas-hoy').innerHTML = rs.length ? `<div class="tabla-wrap"><table><thead><tr><th>Hora</th><th>Mesa</th><th>Personas</th><th>Cliente</th></tr></thead><tbody>${rs.map((r) => `<tr><td>${r.hora}</td><td>Mesa ${r.mesa}</td><td>${r.personas}</td><td>${esc(r.cliente)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="nota">No hay reservas para hoy.</p>';
}
const plato = (id) => Eden.menu().find((p) => p.id === id);
document.addEventListener('click', (e) => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.m) { sel = +t.dataset.m; pintar(); return; }
  if (!sel) return;
  if (t.dataset.add) { Eden.cuentaCambiar(sel, plato(+t.dataset.add), 1); pintar(); }
  if (t.dataset.q) { if (+t.dataset.d < 0 && !Eden.puedeEliminar()) return; Eden.cuentaCambiar(sel, plato(+t.dataset.q) || Eden.mesas().find((m) => m.id === sel).cuenta.find((l) => l.id === +t.dataset.q), +t.dataset.d); pintar(); }
  if (t.id === 'cobrar') { const r = Eden.cerrarMesa(sel, pago); Eden.aviso(`${r.codigo} cobrada · ${S(r.total)}`); pintar(); }
  if (t.id === 'anular' && Eden.puedeEliminar() && confirm('¿Anular todo el pedido de esta mesa?')) { Eden.cerrarMesa(sel, null); Eden.aviso('Pedido anulado'); pintar(); }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'pago') pago = e.target.value;
  if (e.target.id === 'estado') { const t = Eden.mesas(); t.find((m) => m.id === sel).estado = e.target.value; Eden.guardarMesas(t); pintar(); }
});
pintar();
