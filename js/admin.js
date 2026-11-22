const $ = (id) => document.getElementById(id), esc = Eden.esc, S = Eden.dinero;
const ses = Eden.requiereRol('admin'); if (!ses) throw new Error('Redirigiendo');
Eden.cabecera('admin.html');
const ESTADOS = ['Nuevo', 'En cocina', 'En camino', 'Entregado', 'Cancelado'];
let sub = 'pedidos';
document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => {
  document.querySelectorAll('.tab').forEach((x) => { x.setAttribute('aria-selected', String(x === t)); $('v-' + x.dataset.v).classList.toggle('oculto', x !== t); });
}));
const fecha = (iso) => new Date(iso).toLocaleString('es-PE', { dateStyle: 'short', timeStyle: 'short' });
const tabla = (cab, filas, vacio) => filas.length ? `<div class="tabla-wrap"><table><thead><tr>${cab.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${filas.join('')}</tbody></table></div>` : `<p class="vacio">${vacio}</p>`;
const hoy = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

/* ---- Carta (con foto del plato) ---- */
/* Reduce la foto a 900 px y la guarda comprimida para no llenar el almacenamiento */
function leerFoto(file) {
  return new Promise((ok, mal) => {
    const r = new FileReader(); r.onerror = mal;
    r.onload = () => {
      const img = new Image(); img.onerror = mal;
      img.onload = () => {
        const k = Math.min(1, 900 / img.width), c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', 0.82));
      };
      img.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
function guardarCarta(m) { try { Eden.guardarMenu(m); return true; } catch { Eden.aviso('No hay espacio para esa foto. Usa una más liviana.'); return false; } }
function carta() {
  const m = Eden.menu();
  $('v-carta').innerHTML = `<form class="form-linea f6" id="nuevo"><div class="campo"><label for="n-nom">Plato</label><input id="n-nom" required></div><div class="campo"><label for="n-cat">Categoría</label><input id="n-cat" list="cats" required><datalist id="cats">${[...new Set(m.map((p) => p.cat))].map((c) => `<option value="${esc(c)}">`).join('')}</datalist></div>
  <div class="campo"><label for="n-pre">Precio (S/)</label><input id="n-pre" type="number" min="0" step="0.5" required></div><div class="campo"><label for="n-des">Descripción</label><input id="n-des"></div>
  <div class="campo"><label for="n-foto">Foto del plato</label><input id="n-foto" type="file" accept="image/*"></div><div class="campo"><button class="btn-principal">Agregar plato</button></div>
  <img id="n-prev" class="miniatura oculto" alt="Vista previa de la foto"></form>
  <div class="tabla-wrap"><table><thead><tr><th>Foto</th><th>Plato</th><th>Categoría</th><th>Precio</th><th>Disponible</th><th></th></tr></thead><tbody>${m.map((p) => `<tr>
  <td><div style="display:flex;align-items:center;gap:10px">${p.img ? `<img class="miniatura" src="${esc(p.img)}" alt="" loading="lazy">` : '<div class="miniatura"></div>'}<label class="btn-sec btn-sm" style="cursor:pointer">Cambiar<input class="sr-only" type="file" accept="image/*" data-foto="${p.id}" aria-label="Cambiar foto de ${esc(p.nombre)}"></label></div></td>
  <td>${esc(p.nombre)}</td><td>${esc(p.cat)}</td>
  <td><input type="number" min="0" step="0.5" value="${p.precio}" data-pre="${p.id}" aria-label="Precio de ${esc(p.nombre)}"></td><td><input type="checkbox" ${p.activo ? 'checked' : ''} data-act="${p.id}" aria-label="Disponible: ${esc(p.nombre)}"></td>
  <td><button class="btn-sec btn-peligro btn-sm" data-del="${p.id}">Eliminar</button></td></tr>`).join('')}</tbody></table></div>`;
}
$('v-carta').addEventListener('submit', async (e) => {
  e.preventDefault(); const f = $('n-foto').files[0]; let img = '';
  try { if (f) img = await leerFoto(f); } catch { Eden.aviso('No se pudo leer esa imagen'); return; }
  const m = Eden.menu();
  m.push({ id: Date.now(), img, nombre: $('n-nom').value.trim(), cat: $('n-cat').value.trim(), precio: +$('n-pre').value, desc: $('n-des').value.trim(), activo: true });
  if (guardarCarta(m)) { carta(); Eden.aviso('Plato agregado'); }
});
$('v-carta').addEventListener('change', async (e) => {
  const t = e.target, m = Eden.menu();
  if (t.id === 'n-foto') { const pv = $('n-prev'); pv.classList.toggle('oculto', !t.files[0]); if (t.files[0]) pv.src = URL.createObjectURL(t.files[0]); return; }
  if (t.dataset.foto) {
    try { m.find((p) => p.id == t.dataset.foto).img = await leerFoto(t.files[0]); } catch { Eden.aviso('No se pudo leer esa imagen'); return; }
    if (guardarCarta(m)) { carta(); Eden.aviso('Foto actualizada'); } return;
  }
  if (t.dataset.pre) m.find((p) => p.id == t.dataset.pre).precio = +t.value;
  else if (t.dataset.act) m.find((p) => p.id == t.dataset.act).activo = t.checked;
  else return;
  if (guardarCarta(m)) Eden.aviso('Cambios guardados');
});
$('v-carta').addEventListener('click', (e) => {
  const id = e.target.dataset.del; if (!id || !confirm('¿Eliminar este plato de la carta?')) return;
  Eden.guardarMenu(Eden.menu().filter((p) => p.id != id)); carta();
});

/* ---- Historial: pedidos / reservas / atenciones en el local ---- */
function historial() {
  const ps = Eden.pedidos().slice().reverse(), at = Eden.atenciones().slice().reverse();
  const rs = Eden.reservas().sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));
  const online = ps.filter((p) => p.estado !== 'Cancelado').reduce((a, p) => a + p.total, 0);
  const local = at.filter((a) => a.estado === 'Cobrada').reduce((a, x) => a + x.total, 0);
  const chips = [['pedidos', `Pedidos (${ps.length})`], ['reservas', `Reservas (${rs.length})`], ['locales', `Atenciones en el local (${at.length})`]];
  let cuerpo;
  if (sub === 'pedidos') cuerpo = tabla(['Código', 'Fecha', 'Cliente', 'Detalle', 'Pago', 'Total', 'Estado'], ps.map((p) => `<tr><td>${p.codigo}</td><td>${fecha(p.fecha)}</td><td>${esc(p.cliente)}<br><small>${esc(p.telefono)} · ${p.entrega === 'delivery' ? esc(p.direccion) : 'Recojo'}</small></td><td>${p.items.map((i) => `${i.n} × ${esc(i.nombre)}`).join('<br>')}</td><td>${p.pago}</td><td>${S(p.total)}</td><td><select data-est="${p.codigo}" aria-label="Estado de ${p.codigo}">${ESTADOS.map((s) => `<option ${s === p.estado ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`), 'Aún no hay pedidos de clientes por la web.');
  else if (sub === 'reservas') cuerpo = tabla(['Código', 'Fecha', 'Hora', 'Mesa', 'Personas', 'Cliente', ''], rs.map((r) => `<tr><td>${r.codigo}</td><td>${r.fecha}</td><td>${r.hora}</td><td>Mesa ${r.mesa}</td><td>${r.personas}</td><td>${esc(r.cliente)}<br><small>${esc(r.telefono)}</small></td><td><button class="btn-sec btn-peligro btn-sm" data-cancelar="${r.codigo}">Cancelar</button></td></tr>`), 'Todavía no hay reservas.');
  else cuerpo = tabla(['Código', 'Fecha', 'Mesa', 'Mozo', 'Detalle', 'Pago', 'Total', 'Estado'], at.map((a) => `<tr><td>${a.codigo}</td><td>${fecha(a.fecha)}</td><td>Mesa ${a.mesa}</td><td>${esc(a.mozo)}</td><td>${a.items.map((i) => `${i.n} × ${esc(i.nombre)}`).join('<br>')}</td><td>${a.pago || '—'}</td><td>${S(a.total)}</td><td><span class="tag ${a.estado === 'Cobrada' ? 'bien' : 'mal'}">${a.estado}</span></td></tr>`), 'Aún no hay atenciones en el local. Aparecen cuando el mozo cobra o anula una mesa.');
  $('v-historial').innerHTML = `<div class="kpis"><div class="kpi"><b>${S(online)}</b><span>Ventas por pedidos web</span></div><div class="kpi"><b>${S(local)}</b><span>Ventas en el local</span></div><div class="kpi"><b>${S(online + local)}</b><span>Ventas totales</span></div><div class="kpi"><b>${rs.length}</b><span>Reservas</span></div></div>
  <div class="filtros" role="group" aria-label="Tipo de historial">${chips.map(([k, t]) => `<button class="chip" data-sub="${k}" aria-pressed="${sub === k}">${t}</button>`).join('')}</div>` + cuerpo;
}
$('v-historial').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.sub) { sub = b.dataset.sub; historial(); }
  if (b.dataset.cancelar && confirm('¿Cancelar esta reserva?')) { Eden.guardarReservas(Eden.reservas().filter((r) => r.codigo !== b.dataset.cancelar)); historial(); mesas(); }
});
$('v-historial').addEventListener('change', (e) => {
  if (!e.target.dataset.est) return;
  const ps = Eden.pedidos(); ps.find((p) => p.codigo === e.target.dataset.est).estado = e.target.value; Eden.guardarPedidos(ps); historial();
});

/* ---- Mesas: 8 del primer piso + 4 del segundo (solo reservas) ---- */
function mesas() {
  const t = Eden.mesas(), p1 = t.filter((m) => m.zona === 'salon'), p2 = t.filter((m) => m.zona === 'reservas'), h = hoy();
  $('v-mesas').innerHTML = `<p class="piso">Primer piso · atención en el local</p><p class="piso-sub">Mesas para clientes que llegan sin reserva. Las maneja el mozo; aquí puedes corregir su estado.</p>
  <div class="mesas">${p1.map((x) => `<div class="mesa ${x.estado}"><h3>Mesa ${x.id}</h3><small>${x.cap} personas</small><small>${x.cuenta.length ? 'Cuenta ' + S(Eden.totalMesa(x)) : ''}</small>
  <select data-mesa="${x.id}" aria-label="Estado de la mesa ${x.id}" ${x.cuenta.length ? 'disabled' : ''}><option value="libre" ${x.estado === 'libre' ? 'selected' : ''}>Libre</option><option value="ocupada" ${x.estado === 'ocupada' ? 'selected' : ''}>Ocupada</option></select></div>`).join('')}</div>
  <p class="piso">Segundo piso · solo reservas</p><p class="piso-sub">Los clientes las reservan desde la web. No se usan para atención sin reserva.</p>
  <div class="mesas">${p2.map((x) => `<div class="mesa reservada"><h3>Mesa ${x.id}</h3><small>${x.cap} personas</small><small>${Eden.reservas().filter((r) => r.mesa === x.id && r.fecha === h).length} reservas hoy</small></div>`).join('')}</div>
  <h2>Reservar para un cliente</h2><form class="form-linea f6" id="reserva"><div class="campo"><label for="r-mesa">Mesa</label><select id="r-mesa">${p2.map((x) => `<option value="${x.id}">Mesa ${x.id} (${x.cap})</option>`).join('')}</select></div>
  <div class="campo"><label for="r-fecha">Fecha</label><input id="r-fecha" type="date" value="${h}" min="${h}" required></div><div class="campo"><label for="r-hora">Hora</label><input id="r-hora" type="time" required></div>
  <div class="campo"><label for="r-per">Personas</label><input id="r-per" type="number" min="1" max="10" value="2" required></div><div class="campo"><label for="r-cli">Nombre</label><input id="r-cli" required></div><div class="campo"><button class="btn-principal">Reservar</button></div></form>`;
}
$('v-mesas').addEventListener('change', (e) => {
  if (!e.target.dataset.mesa) return;
  const t = Eden.mesas(); t.find((x) => x.id == e.target.dataset.mesa).estado = e.target.value; Eden.guardarMesas(t); mesas();
});
$('v-mesas').addEventListener('submit', (e) => {
  e.preventDefault(); const t = Eden.mesas(), m = t.find((x) => x.id == $('r-mesa').value), p = +$('r-per').value, f = $('r-fecha').value, hr = $('r-hora').value;
  if (p > m.cap) { Eden.aviso(`La mesa ${m.id} solo admite ${m.cap} personas`); return; }
  if (Eden.mesaReservada(m.id, f, hr)) { Eden.aviso('Esa mesa ya está reservada en ese horario'); return; }
  Eden.crearReserva({ mesa: m.id, fecha: f, hora: hr, personas: p, cliente: $('r-cli').value.trim(), telefono: 'Reserva tomada en el local', usuario: ses.id });
  mesas(); historial(); Eden.aviso('Reserva guardada');
});

/* ---- Personal: mozos y su permiso para eliminar ---- */
function personal() {
  const ms = Eden.usuarios().filter((u) => u.rol === 'mozo');
  $('v-personal').innerHTML = `<h2>Agregar mozo</h2><form class="form-linea f4" id="nuevo-mozo"><div class="campo"><label for="m-nom">Nombre</label><input id="m-nom" required></div><div class="campo"><label for="m-id">Correo</label><input id="m-id" type="email" required></div><div class="campo"><label for="m-cla">Contraseña</label><input id="m-cla" type="text" minlength="6" required></div><div class="campo"><button class="btn-principal">Crear mozo</button></div></form>
  <p class="nota">Un mozo sin permiso solo puede registrar platos y cobrar. Con permiso también puede quitar platos y anular pedidos de una mesa.</p>` +
  tabla(['Mozo', 'Correo', 'Puede eliminar pedidos'], ms.map((u) => `<tr><td>${esc(u.nombre)}</td><td>${esc(u.id)}</td><td><input type="checkbox" data-perm="${esc(u.id)}" ${u.puedeEliminar ? 'checked' : ''} aria-label="Permiso de eliminar para ${esc(u.nombre)}"></td></tr>`), 'No hay mozos registrados.');
}
$('v-personal').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!Eden.crearMozo({ nombre: $('m-nom').value, id: $('m-id').value, clave: $('m-cla').value })) { Eden.aviso('Ese correo ya existe'); return; }
  personal(); Eden.aviso('Mozo creado');
});
$('v-personal').addEventListener('change', (e) => {
  if (!e.target.dataset.perm) return;
  const us = Eden.usuarios(); us.find((u) => u.id === e.target.dataset.perm).puedeEliminar = e.target.checked;
  Eden.guardarUsuarios(us); Eden.aviso(e.target.checked ? 'Permiso concedido' : 'Permiso retirado');
});

carta(); historial(); mesas(); personal();
