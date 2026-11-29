/* app.js — La Cabañita 2 · núcleo compartido (objeto Eden)
   Datos en localStorage hasta conectar el backend. */
const Eden = (() => {
  const K = { u: 'eden_usuarios', s: 'eden_sesion', c: 'eden_carrito', p: 'eden_pedidos', m: 'eden_menu', t: 'eden_mesas_v2', at: 'eden_atenciones' };
  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const guardar = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const norm = (s) => String(s || '').trim().toLowerCase();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const FOTOS = { 1: 'spaghetti,sauce', 2: 'roast,duck', 3: 'roast,chicken', 4: 'roasted,chicken', 5: 'roast,pork', 6: 'purple,juice', 7: 'lemonade' };
  const foto = (id) => `https://loremflickr.com/640/420/${FOTOS[id]}/all?lock=${id}`;
  const ORDENES = [['destacados', 'Destacados'], ['precio-asc', 'Precio: menor a mayor'], ['precio-desc', 'Precio: mayor a menor'], ['nombre', 'Nombre: A–Z']];
  const MENU = [
    { id: 1, img: 'img/sopaseca-carapulcra.jpg', nombre: 'Sopa seca con carapulcra', cat: 'Platos de fondo', precio: 18, desc: 'Fideos en salsa de ají, con carapulcra de papa seca y maní.', activo: true },
    { id: 2, img: 'img/arroz-con-pato.jpg', nombre: 'Arroz con pato', cat: 'Platos de fondo', precio: 22, desc: 'Pato guisado en culantro y cerveza negra, con salsa criolla.', activo: true },
    { id: 3, img: 'img/pollo-al-cilindro.jpg', nombre: 'Pollo al cilindro (1/4)', cat: 'Pollo y parrilla', precio: 16, desc: 'Cuarto de pollo dorado al cilindro, papas y ensalada.', activo: true },
    { id: 4, img: 'img/pollo-al_cilindro_entero.jpg', nombre: 'Pollo al cilindro entero', cat: 'Pollo y parrilla', precio: 58, desc: 'Pollo entero con papas fritas, ensalada y cremas.', activo: true },
    { id: 5, img: 'img/caja-china.jpg', nombre: 'Caja china (porción)', cat: 'Pollo y parrilla', precio: 28, desc: 'Cerdo cocido lento en caja china, camote y salsa criolla.', activo: true },
    { id: 6, img: 'img/chicha-morada.jpg', nombre: 'Chicha morada (jarra)', cat: 'Bebidas', precio: 12, desc: 'Jarra de 1 litro, hecha en casa.', activo: true },
    { id: 7, img: 'img/limonada-frozen.jpg', nombre: 'Limonada frozen', cat: 'Bebidas', precio: 8, desc: 'Vaso grande con hierbabuena.', activo: true }
  ];
  const SEMILLA = [
    { id: 'demo@eden.pe', nombre: 'Cliente Demo', clave: '123456', rol: 'cliente' },
    { id: 'mozo@cabanita.pe', nombre: 'Mozo Demo', clave: 'mozo123', rol: 'mozo', puedeEliminar: false },
    { id: 'admin@cabanita.pe', nombre: 'Administrador', clave: 'admin123', rol: 'admin' }
  ];
  const INICIO = { cliente: 'menu.html', mozo: 'mozo.html', admin: 'admin.html' };
  /* Primer piso: 8 mesas de atención en el local. Segundo piso: 4 mesas solo para reservas. */
  const MESAS = [...[2, 2, 4, 4, 4, 6, 6, 8].map((c) => ['salon', c]), ...[4, 4, 6, 10].map((c) => ['reservas', c])]
    .map(([zona, cap], i) => ({ id: i + 1, zona, cap, estado: 'libre', cuenta: [], mozo: '' }));

  const api = {
    esc,
    dinero: (n) => 'S/ ' + Number(n).toFixed(2),
    ENVIO: 3,

    /* ---- Sesión ---- */
    usuarios() {
      const u = leer(K.u, []); let cambio = false;
      SEMILLA.forEach((x) => { if (!u.some((y) => y.id === x.id)) { u.push({ ...x }); cambio = true; } });
      u.forEach((x) => { if (!x.rol) { x.rol = 'cliente'; cambio = true; } });
      if (cambio) guardar(K.u, u);
      return u;
    },
    guardarUsuarios: (u) => guardar(K.u, u),
    autenticar(id, clave) {
      const u = api.usuarios().find((x) => x.id === norm(id));
      if (!u) return { error: 'No encontramos esa cuenta. Revisa el dato o pulsa Registrarse.' };
      if (u.clave !== clave) return { error: 'La contraseña no es correcta.' };
      return { usuario: { id: u.id, nombre: u.nombre, rol: u.rol } };
    },
    registrar({ nombre, id, clave }) {
      const us = api.usuarios();
      if (us.some((x) => x.id === norm(id))) return false;
      us.push({ id: norm(id), nombre: nombre.trim(), clave, rol: 'cliente' }); guardar(K.u, us); return true;
    },
    crearMozo({ nombre, id, clave }) {
      const us = api.usuarios();
      if (us.some((x) => x.id === norm(id))) return false;
      us.push({ id: norm(id), nombre: nombre.trim(), clave, rol: 'mozo', puedeEliminar: false }); guardar(K.u, us); return true;
    },
    iniciarSesion(u) {
      const anterior = api.sesion();
      if (!anterior || anterior.id !== u.id) api.vaciar();
      sessionStorage.removeItem('eden_modo');
      guardar(K.s, { id: u.id, nombre: u.nombre, rol: u.rol || 'cliente' });
    },
    sesion() {
      const s = leer(K.s, null);
      if (!s) return null;
      if (!s.rol) { s.rol = 'cliente'; guardar(K.s, s); }
      return s;
    },
    inicio: (rol) => INICIO[rol] || 'index.html',
    cerrarSesion() { sessionStorage.removeItem('eden_modo'); localStorage.removeItem(K.s); location.href = 'index.html'; },
    /* Cada pantalla exige su rol; si no coincide, lleva al usuario a la suya */
    requiereRol(rol) {
      const s = api.sesion();
      if (!s) { location.replace('index.html'); return null; }
      if (s.rol !== rol) { location.replace(INICIO[s.rol]); return null; }
      return s;
    },
    requiereSesion() { return api.requiereRol('cliente'); },
    /* Permiso que el administrador da a cada mozo para quitar platos y anular pedidos */
    puedeEliminar() {
      const s = api.sesion(); if (!s) return false;
      if (s.rol === 'admin') return true;
      const u = api.usuarios().find((x) => x.id === s.id); return !!(u && u.puedeEliminar);
    },

    /* ---- Carta ---- */
    menu() {
      const m = leer(K.m, null);
      if (!m) { guardar(K.m, MENU); return MENU.map((x) => ({ ...x })); }
      let cambio = false;
      m.forEach((p) => {
        const semilla = MENU.find((x) => x.id === p.id);
        if (p.img === undefined) { p.img = semilla ? semilla.img : ''; cambio = true; }
        if (p.id === 4 && p.img === 'img/pollo-al-cilindro-entero.jpg') {
          p.img = 'img/pollo-al_cilindro_entero.jpg';
          cambio = true;
        }
      });
      if (cambio) guardar(K.m, m);
      return m;
    },
    guardarMenu: (m) => guardar(K.m, m),

    /* ---- Carrito: [{id, n}] ---- */
    carrito: () => leer(K.c, []),
    cambiar(id, delta) {
      const c = api.carrito(); const it = c.find((x) => x.id === id);
      if (it) it.n += delta; else if (delta > 0) c.push({ id, n: delta });
      guardar(K.c, c.filter((x) => x.n > 0));
    },
    vaciar() { localStorage.removeItem(K.c); },
    lineas() {
      const m = api.menu();
      return api.carrito().map((x) => ({ ...m.find((p) => p.id === x.id), n: x.n })).filter((x) => x.nombre);
    },
    cantidad: () => api.carrito().reduce((a, x) => a + x.n, 0),
    subtotal: () => api.lineas().reduce((a, x) => a + x.precio * x.n, 0),

    /* ---- Pedidos ---- */
    pedidos: () => leer(K.p, []),
    crearPedido(datos) {
      const lineas = api.lineas();
      const sub = api.subtotal(), envio = datos.entrega === 'delivery' ? api.ENVIO : 0;
      const ps = api.pedidos();
      const p = { codigo: 'CB-' + String(ps.length + 1).padStart(4, '0'), fecha: new Date().toISOString(), estado: 'Nuevo', items: lineas.map((l) => ({ nombre: l.nombre, precio: l.precio, n: l.n })), subtotal: sub, envio, total: sub + envio, ...datos };
      ps.push(p); guardar(K.p, ps); api.vaciar(); return p;
    },
    guardarPedidos: (p) => guardar(K.p, p),

    /* ---- Mesas ---- */
    mesas() { const t = leer(K.t, null); if (t) return t; guardar(K.t, MESAS); return MESAS.map((x) => ({ ...x, cuenta: [] })); },
    guardarMesas: (t) => guardar(K.t, t),
    totalMesa: (m) => m.cuenta.reduce((a, l) => a + l.precio * l.n, 0),
    cuentaCambiar(mid, plato, delta) {
      if (!mid || !plato) return false;
      const t = api.mesas(), m = t.find((x) => x.id === mid);
      if (!m) return false;
      const l = m.cuenta.find((x) => x.id === plato.id);
      if (l) l.n += delta; else if (delta > 0) m.cuenta.push({ id: plato.id, nombre: plato.nombre, precio: plato.precio, n: delta });
      m.cuenta = m.cuenta.filter((x) => x.n > 0);
      if (m.cuenta.length) { m.estado = 'ocupada'; m.mozo = m.mozo || (api.sesion() ? api.sesion().nombre : ''); }
      api.guardarMesas(t);
      return true;
    },
    /* Cierra la cuenta de una mesa: con pago = cobrada, sin pago = anulada. Queda en el historial. */
    cerrarMesa(mid, pago) {
      const t = api.mesas(), m = t.find((x) => x.id === mid), at = api.atenciones();
      const r = { codigo: 'AT-' + String(at.length + 1).padStart(4, '0'), fecha: new Date().toISOString(), mesa: mid, mozo: m.mozo || api.sesion().nombre, items: m.cuenta, total: api.totalMesa(m), pago: pago || '', estado: pago ? 'Cobrada' : 'Anulada' };
      at.push(r); guardar(K.at, at);
      Object.assign(m, { estado: 'libre', cuenta: [], mozo: '' }); api.guardarMesas(t); return r;
    },
    atenciones: () => leer(K.at, []),

    /* ---- Reservas (cada una dura 2 h) ---- */
    reservas: () => leer('eden_reservas', []),
    guardarReservas: (r) => guardar('eden_reservas', r),
    minutos: (h) => { const [a, b] = h.split(':'); return +a * 60 + +b; },
    mesaReservada(mesaId, fecha, hora) {
      return api.reservas().some((r) => r.mesa === mesaId && r.fecha === fecha && Math.abs(api.minutos(r.hora) - api.minutos(hora)) < 120);
    },
    crearReserva(d) {
      const rs = api.reservas(); const r = { codigo: 'RS-' + String(rs.length + 1).padStart(4, '0'), creada: new Date().toISOString(), ...d };
      rs.push(r); api.guardarReservas(rs); return r;
    },

    /* ---- UI compartida ---- */
    cabecera(activa) {
      const s = api.sesion(), r = s && s.rol;
      return r === 'admin' || r === 'mozo' ? api.cabeceraStaff(activa, s) : api.cabeceraCliente(activa, s);
    },
    cabeceraStaff(activa, s) {
      const links = s.rol === 'admin' ? [['admin.html', 'Panel']] : [['mozo.html', 'Mesas']];
      document.getElementById('cab').innerHTML =
        `<a class="cab__marca" href="${api.inicio(s.rol)}">La Cabañita 2</a><nav class="cab__nav" aria-label="Principal">` +
        links.map(([h, t]) => `<a href="${h}" ${h === activa ? 'aria-current="page"' : ''}>${t}</a>`).join('') +
        `<button class="link-texto" id="btn-salir">${esc(s.nombre.split(' ')[0])} · Salir</button></nav>`;
      document.getElementById('btn-salir').onclick = () => api.cerrarSesion();
    },
    /* ---- Modo pedido: por defecto la carta es solo lectura ---- */
    modoPedido: () => sessionStorage.getItem('eden_modo') === '1',
    setModo(on) {
      if (on) sessionStorage.setItem('eden_modo', '1'); else sessionStorage.removeItem('eden_modo');
      const b = document.getElementById('btn-pedido'), c = document.getElementById('ico-carrito'), t = document.getElementById('txt-pedido');
      if (b) b.setAttribute('aria-pressed', String(on));
      if (t) t.textContent = on ? 'Pedido activo' : 'Hacer pedido';
      if (c) c.classList.toggle('oculto', !on);
      window.dispatchEvent(new Event('modo'));
    },
    cabeceraCliente(activa, s) {
      const el = document.getElementById('cab'), enMenu = activa === 'menu.html', modo = api.modoPedido();
      el.className = 'cab cab--cliente'; document.body.classList.add('cliente');
      const nav = (h, ico, txt) => `<a class="nav-ico" href="${h}" aria-label="${txt}" ${h === activa ? 'aria-current="page"' : ''}><i class="fa-solid ${ico}" aria-hidden="true"></i><span>${txt}</span></a>`;
      el.innerHTML = `<a class="cab__marca" href="menu.html">La Cabañita 2</a>
      <form class="buscador" id="buscador" role="search"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <input type="search" id="q" placeholder="Buscar platos tradicionales..." aria-label="Buscar platos" autocomplete="off">
        ${enMenu ? `<button type="button" id="btn-filtro" aria-label="Ordenar platos" aria-expanded="false" aria-haspopup="true"><i class="fa-solid fa-sliders" aria-hidden="true"></i></button>
        <div class="menu-filtro oculto" id="menu-filtro">${ORDENES.map(([k, t], i) => `<button type="button" data-orden="${k}" aria-pressed="${i === 0}">${t}</button>`).join('')}</div>` : ''}</form>
      <nav class="cab__acc" aria-label="Principal">${nav('menu.html', 'fa-book-open', 'Carta')}${nav('reserva.html', 'fa-calendar-check', 'Reservar mesa')}
        <button type="button" class="nav-ico" id="btn-salir" aria-label="${s ? 'Cerrar sesión' : 'Ingresar'}"><i class="fa-regular fa-user" aria-hidden="true"></i><span>${s ? 'Salir · ' + esc(s.nombre.split(' ')[0]) : 'Ingresar'}</span></button>
        <button type="button" class="btn-pedido" id="btn-pedido" aria-pressed="${modo}"><i class="fa-solid fa-bell-concierge" aria-hidden="true"></i><span id="txt-pedido">${modo ? 'Pedido activo' : 'Hacer pedido'}</span></button>
        <a class="carrito-ico ${modo ? '' : 'oculto'}" id="ico-carrito" href="carrito.html" aria-label="Ver carrito"><i class="fa-solid fa-cart-shopping" aria-hidden="true"></i><span class="badge" id="badge">${api.cantidad()}</span></a></nav>`;
      const q = document.getElementById('q'), menuF = document.getElementById('menu-filtro'), bF = document.getElementById('btn-filtro');
      if (enMenu) q.value = new URLSearchParams(location.search).get('q') || '';
      q.addEventListener('input', () => { if (enMenu) window.dispatchEvent(new CustomEvent('buscar', { detail: q.value })); });
      document.getElementById('buscador').addEventListener('submit', (e) => { e.preventDefault(); if (!enMenu) location.href = 'menu.html?q=' + encodeURIComponent(q.value); });
      const cerrarF = () => { if (menuF) { menuF.classList.add('oculto'); bF.setAttribute('aria-expanded', 'false'); } };
      if (bF) {
        bF.onclick = (e) => { e.stopPropagation(); const abrir = menuF.classList.contains('oculto'); menuF.classList.toggle('oculto', !abrir); bF.setAttribute('aria-expanded', String(abrir)); };
        menuF.onclick = (e) => {
          const o = e.target.closest('[data-orden]'); if (!o) return;
          menuF.querySelectorAll('[data-orden]').forEach((x) => x.setAttribute('aria-pressed', String(x === o)));
          window.dispatchEvent(new CustomEvent('orden', { detail: o.dataset.orden })); cerrarF();
        };
        document.addEventListener('click', (e) => { if (!menuF.contains(e.target)) cerrarF(); });
        document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarF(); });
      }
      document.getElementById('btn-pedido').onclick = () => { const on = !api.modoPedido(); api.setModo(on); api.aviso(on ? 'Pedido activado: ya puedes agregar platos' : 'Volviste al modo carta'); };
      document.getElementById('btn-salir').onclick = () => (s ? api.cerrarSesion() : (location.href = 'index.html'));
    },
    refrescarBadge() { const b = document.getElementById('badge'); if (b) b.textContent = api.cantidad(); },
    aviso(txt) {
      const t = document.createElement('div'); t.className = 'aviso'; t.setAttribute('role', 'status'); t.textContent = txt;
      document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
    }
  };
  return api;
})();
