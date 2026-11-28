const ses = Eden.requiereSesion(); Eden.cabecera('reserva.html');
const $ = (id) => document.getElementById(id), esc = Eden.esc;
let elegida = null;

const hoy = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
$('fecha').min = hoy; $('fecha').value = hoy;
$('nombre').value = ses && ses.nombre !== 'Cliente Google' ? ses.nombre : '';

/* Horarios cada 30 min, de 12:00 a 21:00; si es hoy, solo los que faltan */
function horas() {
  const ahora = new Date(), min = ahora.getHours() * 60 + ahora.getMinutes(), previa = $('hora').value, lista = [];
  for (let m = 720; m <= 1260; m += 30) {
    if ($('fecha').value === hoy && m <= min + 30) continue;
    lista.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'));
  }
  $('hora').innerHTML = lista.length ? lista.map((h) => `<option ${h === previa ? 'selected' : ''}>${h}</option>`).join('') : '<option value="">Sin horarios hoy</option>';
}

function salon() {
  const f = $('fecha').value, h = $('hora').value, n = Math.max(1, +$('personas').value || 1);
  $('salon').innerHTML = Eden.mesas().filter((m) => m.zona === 'reservas').map((m) => {
    const reservada = h && Eden.mesaReservada(m.id, f, h), chica = n > m.cap;
    const estado = reservada ? 'Reservada' : chica ? 'Muy pequeña' : 'Disponible';
    return `<button type="button" class="mesa-sel ${chica && !reservada ? 'chica' : ''}" data-mesa="${m.id}" aria-pressed="${elegida === m.id}" ${reservada || chica || !h ? 'disabled' : ''}><strong>Mesa ${m.id}</strong><small>${m.cap} personas</small><br><small>${estado}</small></button>`;
  }).join('');
  if (elegida && $('salon').querySelector(`[data-mesa="${elegida}"]`).disabled) elegida = null;
  formulario();
}
function formulario() {
  $('form-reserva').classList.toggle('oculto', !elegida);
  if (elegida) $('titulo-form').textContent = `Mesa ${elegida} · ${$('fecha').value} a las ${$('hora').value}`;
}

['fecha', 'hora', 'personas'].forEach((id) => $(id).addEventListener('change', () => { if (id === 'fecha') horas(); salon(); }));
$('personas').addEventListener('input', salon);
$('salon').addEventListener('click', (e) => {
  const b = e.target.closest('[data-mesa]'); if (!b || b.disabled) return;
  elegida = +b.dataset.mesa; salon(); $('nombre').focus();
});

$('form-reserva').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = { mesa: elegida, fecha: $('fecha').value, hora: $('hora').value, personas: +$('personas').value, cliente: $('nombre').value.trim(), telefono: $('tel').value.trim(), usuario: ses.id };
  $('msg').textContent = '';
  if (!elegida) { $('msg').textContent = 'Selecciona una mesa disponible.'; return; }
  if (!d.fecha || !d.hora) { $('msg').textContent = 'Selecciona una fecha y hora válidas.'; return; }
  if (d.cliente.length < 3) { $('msg').textContent = 'Escribe tu nombre completo.'; $('nombre').focus(); return; }
  if (!/^9\d{8}$/.test(d.telefono)) { $('msg').textContent = 'Ingresa un celular de 9 dígitos que empiece con 9.'; $('tel').focus(); return; }
  if (Eden.mesaReservada(d.mesa, d.fecha, d.hora)) { $('msg').textContent = 'Esa mesa acaba de ser reservada. Elige otra.'; elegida = null; salon(); return; }
  const r = Eden.crearReserva(d);
  $('vista').classList.add('oculto'); $('exito').classList.remove('oculto');
  $('exito-txt').textContent = `Tu código es ${r.codigo}. Mesa ${r.mesa} para ${r.personas} ${r.personas === 1 ? 'persona' : 'personas'} el ${r.fecha} a las ${r.hora}. Te esperamos en el salón.`;
});

horas(); salon();
