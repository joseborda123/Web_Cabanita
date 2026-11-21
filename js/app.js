/* app.js — La Cabañita 2 · núcleo compartido (objeto Eden)
   Datos en localStorage hasta conectar el backend. */
const Eden = (() => {
  const K = { u: 'eden_usuarios', s: 'eden_sesion', c: 'eden_carrito', p: 'eden_pedidos', m: 'eden_menu', t: 'eden_mesas', a: 'eden_admin' };
  const leer = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } };
  const guardar = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const norm = (s) => String(s || '').trim().toLowerCase();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const MENU = [
    { id: 1, nombre: 'Sopa seca con carapulcra', cat: 'Platos de fondo', precio: 18, desc: 'Fideos en salsa de ají, con carapulcra de papa seca y maní.', activo: true },
    { id: 2, nombre: 'Arroz con pato', cat: 'Platos de fondo', precio: 22, desc: 'Pato guisado en culantro y cerveza negra, con salsa criolla.', activo: true },
    { id: 3, nombre: 'Pollo al cilindro (1/4)', cat: 'Pollo y parrilla', precio: 16, desc: 'Cuarto de pollo dorado al cilindro, papas y ensalada.', activo: true },
    { id: 4, nombre: 'Pollo al cilindro entero', cat: 'Pollo y parrilla', precio: 58, desc: 'Pollo entero con papas fritas, ensalada y cremas.', activo: true },
    { id: 5, nombre: 'Caja china (porción)', cat: 'Pollo y parrilla', precio: 28, desc: 'Cerdo cocido lento en caja china, camote y salsa criolla.', activo: true },
    { id: 6, nombre: 'Chicha morada (jarra)', cat: 'Bebidas', precio: 12, desc: 'Jarra de 1 litro, hecha en casa.', activo: true },
    { id: 7, nombre: 'Limonada frozen', cat: 'Bebidas', precio: 8, desc: 'Vaso grande con hierbabuena.', activo: true }
  ];
  const MESAS = [2, 2, 4, 4, 4, 6, 6, 8].map((cap, i) => ({ id: i + 1, cap, estado: 'libre', cliente: '', hora: '', personas: 0 }));

  const api = {
    esc,
    dinero: (n) => 'S/ ' + Number(n).toFixed(2),
    ENVIO: 3,

    /* ---- Sesión ---- */
    usuarios() {
      const u = leer(K.u, null);
      if (u) return u;
      const base = [{ id: 'demo@eden.pe', nombre: 'Cliente Demo', clave: '123456' }];
      guardar(K.u, base); return base;
    },
    autenticar(id, clave) {
      const u = api.usuarios().find((x) => x.id === norm(id));
      if (!u) return { error: 'No encontramos esa cuenta. Revisa el dato o pulsa Registrarse.' };
      if (u.clave !== clave) return { error: 'La contraseña no es correcta.' };
      return { usuario: { id: u.id, nombre: u.nombre } };
    },
    registrar({ nombre, id, clave }) {
      const us = api.usuarios();
      if (us.some((x) => x.id === norm(id))) return false;
      us.push({ id: norm(id), nombre: nombre.trim(), clave }); guardar(K.u, us); return true;
    },
    iniciarSesion(u) { guardar(K.s, u); },
    sesion: () => leer(K.s, null),
    cerrarSesion() { localStorage.removeItem(K.s); location.href = 'login.html'; },
    requiereSesion() { const s = api.sesion(); if (!s) location.replace('login.html'); return s; },

    /* ---- Admin (demo: admin@cabanita.pe / admin123) ---- */
    loginAdmin(id, clave) {
      if (norm(id) === 'admin@cabanita.pe' && clave === 'admin123') { guardar(K.a, true); return true; }
      return false;
    },
    esAdmin: () => leer(K.a, false),
    salirAdmin() { localStorage.removeItem(K.a); },

    /* ---- Carta ---- */
    menu() { const m = leer(K.m, null); if (m) return m; guardar(K.m, MENU); return MENU.map((x) => ({ ...x })); },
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
    mesas() { const t = leer(K.t, null); if (t) return t; guardar(K.t, MESAS); return MESAS.map((x) => ({ ...x })); },
    guardarMesas: (t) => guardar(K.t, t),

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
      const s = api.sesion(), links = [['menu.html', 'Carta'], ['reserva.html', 'Reservar mesa'], ['carrito.html', 'Carrito']];
      document.getElementById('cab').innerHTML =
        `<a class="cab__marca" href="menu.html">La Cabañita 2</a><nav class="cab__nav" aria-label="Principal">` +
        links.map(([h, t]) => `<a href="${h}" ${h === activa ? 'aria-current="page"' : ''}>${t}${h === 'carrito.html' ? `<span class="badge" id="badge">${api.cantidad()}</span>` : ''}</a>`).join('') +
        `<button class="link-texto" id="btn-salir">${s ? esc(s.nombre.split(' ')[0]) + ' · Salir' : 'Ingresar'}</button></nav>`;
      document.getElementById('btn-salir').onclick = () => (s ? api.cerrarSesion() : (location.href = 'login.html'));
    },
    refrescarBadge() { const b = document.getElementById('badge'); if (b) b.textContent = api.cantidad(); },
    aviso(txt) {
      const t = document.createElement('div'); t.className = 'aviso'; t.setAttribute('role', 'status'); t.textContent = txt;
      document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
    }
  };
  return api;
})();
