const $ = (id) => document.getElementById(id), esc = Eden.esc, S = Eden.dinero;
const ESTADOS = ['Nuevo', 'En cocina', 'En camino', 'Entregado', 'Cancelado'];
function entrar() { $('form-admin').classList.add('oculto'); $('panel').classList.remove('oculto'); carta(); ventas(); mesas(); }
Eden.cabecera('');
if (Eden.esAdmin()) entrar();
$('form-admin').addEventListener('submit', (e) => {
  e.preventDefault();
  if (Eden.loginAdmin($('a-id').value, $('a-clave').value)) entrar(); else $('a-msg').textContent = 'Correo o contraseña incorrectos.';
});
$('salir-admin').onclick = () => { Eden.salirAdmin(); location.reload(); };
document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((x) => { x.setAttribute('aria-selected', String(x === t)); $('v-' + x.dataset.v).classList.toggle('oculto', x !== t); });
}));

/* ---- Carta ---- */
function carta() {
  const m = Eden.menu();
  $('v-carta').innerHTML = `<form class="form-linea" id="nuevo"><div class="campo"><label for="n-nom">Plato</label><input id="n-nom" required></div><div class="campo"><label for="n-cat">Categoría</label><input id="n-cat" list="cats" required><datalist id="cats">${[...new Set(m.map((p) => p.cat))].map((c) => `<option value="${esc(c)}">`).join('')}</datalist></div>
  <div class="campo"><label for="n-pre">Precio (S/)</label><input id="n-pre" type="number" min="0" step="0.5" required></div><div class="campo"><label for="n-des">Descripción</label><input id="n-des"></div><div class="campo"><button class="btn-principal">Agregar plato</button></div></form>
  <div class="tabla-wrap"><table><thead><tr><th>Plato</th><th>Categoría</th><th>Precio</th><th>Disponible</th><th></th></tr></thead><tbody>${m.map((p) => `<tr><td>${esc(p.nombre)}</td><td>${esc(p.cat)}</td>
  <td><input type="number" min="0" step="0.5" value="${p.precio}" data-pre="${p.id}" aria-label="Precio de ${esc(p.nombre)}"></td><td><input type="checkbox" ${p.activo ? 'checked' : ''} data-act="${p.id}" aria-label="Disponible: ${esc(p.nombre)}"></td>
  <td><button class="btn-sec btn-peligro btn-sm" data-del="${p.id}">Eliminar</button></td></tr>`).join('')}</tbody></table></div>`;
}
$('v-carta').addEventListener('submit', (e) => {
  e.preventDefault(); const m = Eden.menu();
  m.push({ id: Date.now(), nombre: $('n-nom').value.trim(), cat: $('n-cat').value.trim(), precio: +$('n-pre').value, desc: $('n-des').value.trim(), activo: true });
  Eden.guardarMenu(m); carta(); Eden.aviso('Plato agregado');
});
$('v-carta').addEventListener('change', (e) => {
  const m = Eden.menu(), t = e.target;
  if (t.dataset.pre) m.find((p) => p.id == t.dataset.pre).precio = +t.value;
  if (t.dataset.act) m.find((p) => p.id == t.dataset.act).activo = t.checked;
  Eden.guardarMenu(m); Eden.aviso('Cambios guardados');
});
$('v-carta').addEventListener('click', (e) => {
  const id = e.target.dataset.del; if (!id || !confirm('¿Eliminar este plato de la carta?')) return;
  Eden.guardarMenu(Eden.menu().filter((p) => p.id != id)); carta();
});

/* ---- Ventas ---- */
function ventas() {
  const ps = Eden.pedidos().slice().reverse(), val = ps.filter((p) => p.estado !== 'Cancelado');
  const tot = val.reduce((a, p) => a + p.total, 0);
  $('v-ventas').innerHTML = `<div class="kpis"><div class="kpi"><b>${S(tot)}</b><span>Ventas totales</span></div><div class="kpi"><b>${val.length}</b><span>Pedidos válidos</span></div><div class="kpi"><b>${S(val.length ? tot / val.length : 0)}</b><span>Ticket promedio</span></div></div>` +
  (ps.length ? `<div class="tabla-wrap"><table><thead><tr><th>Código</th><th>Fecha</th><th>Cliente</th><th>Detalle</th><th>Pago</th><th>Total</th><th>Estado</th></tr></thead><tbody>${ps.map((p) => `<tr><td>${p.codigo}</td><td>${new Date(p.fecha).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' })}</td>
  <td>${esc(p.cliente)}<br><small>${esc(p.telefono)} · ${p.entrega === 'delivery' ? esc(p.direccion) : 'Recojo'}</small></td><td>${p.items.map((i) => `${i.n} × ${esc(i.nombre)}`).join('<br>')}</td><td>${p.pago}</td><td>${S(p.total)}</td>
  <td><select data-est="${p.codigo}" aria-label="Estado de ${p.codigo}">${ESTADOS.map((s) => `<option ${s === p.estado ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div>` : '<p class="vacio">Aún no hay ventas. Los pedidos aparecerán aquí apenas un cliente confirme.</p>');
}
$('v-ventas').addEventListener('change', (e) => {
  if (!e.target.dataset.est) return;
  const ps = Eden.pedidos(); ps.find((p) => p.codigo === e.target.dataset.est).estado = e.target.value; Eden.guardarPedidos(ps); ventas();
});

/* ---- Mesas físicas ---- */
function mesas() {
  const t = Eden.mesas(), libres = t.filter((x) => x.estado === 'libre');
  $('v-mesas').innerHTML = `<div class="mesas">${t.map((x) => `<div class="mesa ${x.estado}"><h3>Mesa ${x.id}</h3><small>${x.cap} personas</small><small>${x.estado === 'libre' ? '' : esc(x.cliente) + (x.hora ? ' · ' + esc(x.hora) : '')}</small>
  <select data-mesa="${x.id}" aria-label="Estado de la mesa ${x.id}">${['libre', 'reservada', 'ocupada'].map((s) => `<option value="${s}" ${s === x.estado ? 'selected' : ''}>${s[0].toUpperCase() + s.slice(1)}</option>`).join('')}</select></div>`).join('')}</div>
  <h2>Nueva reserva</h2>${libres.length ? `<form class="form-linea" id="reserva"><div class="campo"><label for="r-mesa">Mesa</label><select id="r-mesa">${libres.map((x) => `<option value="${x.id}">Mesa ${x.id} (${x.cap})</option>`).join('')}</select></div>
  <div class="campo"><label for="r-cli">Nombre</label><input id="r-cli" required></div><div class="campo"><label for="r-hora">Hora</label><input id="r-hora" type="time" required></div><div class="campo"><label for="r-per">Personas</label><input id="r-per" type="number" min="1" max="8" value="2" required></div><div class="campo"><button class="btn-principal">Reservar</button></div></form>` : '<p class="nota">No quedan mesas libres.</p>'}`;
  listaReservas();
}
function listaReservas() {
  const rs = Eden.reservas().sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
  $('v-mesas').insertAdjacentHTML('beforeend', `<h2 style="margin-top:28px">Reservas de clientes</h2>` + (rs.length ? `<div class="tabla-wrap"><table><thead><tr><th>Código</th><th>Fecha</th><th>Hora</th><th>Mesa</th><th>Personas</th><th>Cliente</th><th></th></tr></thead><tbody>${rs.map((r) => `<tr><td>${r.codigo}</td><td>${r.fecha}</td><td>${r.hora}</td><td>Mesa ${r.mesa}</td><td>${r.personas}</td><td>${esc(r.cliente)}<br><small>${esc(r.telefono)}</small></td><td><button class="btn-sec btn-peligro btn-sm" data-cancelar="${r.codigo}">Cancelar</button></td></tr>`).join('')}</tbody></table></div>` : '<p class="nota">Todavía no hay reservas de clientes.</p>'));
}
$('v-mesas').addEventListener('click', (e) => {
  const c = e.target.dataset.cancelar; if (!c || !confirm('¿Cancelar esta reserva?')) return;
  Eden.guardarReservas(Eden.reservas().filter((r) => r.codigo !== c)); mesas();
});
$('v-mesas').addEventListener('change', (e) => {
  if (!e.target.dataset.mesa) return;
  const t = Eden.mesas(), m = t.find((x) => x.id == e.target.dataset.mesa); m.estado = e.target.value;
  if (m.estado === 'libre') Object.assign(m, { cliente: '', hora: '', personas: 0 });
  Eden.guardarMesas(t); mesas();
});
$('v-mesas').addEventListener('submit', (e) => {
  e.preventDefault(); const t = Eden.mesas(), m = t.find((x) => x.id == $('r-mesa').value), p = +$('r-per').value;
  if (p > m.cap) { Eden.aviso(`La mesa ${m.id} solo admite ${m.cap} personas`); return; }
  Object.assign(m, { estado: 'reservada', cliente: $('r-cli').value.trim(), hora: $('r-hora').value, personas: p });
  Eden.guardarMesas(t); mesas(); Eden.aviso('Reserva guardada');
});
