const ses = Eden.requiereSesion(); Eden.setModo(true); Eden.cabecera('');
if (!Eden.lineas().length) location.replace('carrito.html');
const f = document.getElementById('form-pedido'), $ = (id) => document.getElementById(id);
const val = (n) => f.querySelector(`[name=${n}]:checked`).value;
$('nombre').value = ses && ses.nombre !== 'Cliente Google' ? ses.nombre : '';

function resumen() {
  const envio = val('entrega') === 'delivery' ? Eden.ENVIO : 0;
  $('res').innerHTML = Eden.lineas().map((l) => `<div class="fila"><span>${l.n} × ${Eden.esc(l.nombre)}</span><span>${Eden.dinero(l.precio * l.n)}</span></div>`).join('') +
    `<div class="fila"><span>Delivery</span><span>${Eden.dinero(envio)}</span></div><div class="fila total"><span>Total</span><span>${Eden.dinero(Eden.subtotal() + envio)}</span></div>`;
  $('bloque-dir').classList.toggle('oculto', val('entrega') !== 'delivery');
  $('bloque-efectivo').classList.toggle('oculto', val('pago') !== 'Efectivo');
  $('nota-digital').classList.toggle('oculto', !['Yape', 'Plin'].includes(val('pago')));
}
f.addEventListener('change', resumen); resumen();

f.addEventListener('submit', (e) => {
  e.preventDefault();
  const boton = f.querySelector('button[type="submit"]');
  if (boton.disabled) return;
  boton.disabled = true;
  const d = { entrega: val('entrega'), pago: val('pago'), cliente: $('nombre').value.trim(), telefono: $('tel').value.trim(), direccion: $('dir').value.trim(), referencia: $('ref').value.trim(), paga: $('paga').value, obs: $('obs').value.trim(), usuario: ses.id };
  const errores = [];
  if (d.cliente.length < 3) errores.push(['nombre', 'Escribe tu nombre completo.']);
  if (!/^9\d{8}$/.test(d.telefono)) errores.push(['tel', 'Ingresa un celular de 9 dígitos que empiece con 9.']);
  if (d.entrega === 'delivery' && d.direccion.length < 5) errores.push(['dir', 'Escribe la dirección de entrega.']);
  f.querySelectorAll('input').forEach((i) => i.removeAttribute('aria-invalid'));
  if (errores.length) { errores.forEach(([id]) => $(id).setAttribute('aria-invalid', 'true')); $(errores[0][0]).focus(); $('msg').textContent = errores[0][1]; boton.disabled = false; return; }
  const p = Eden.crearPedido(d);
  $('vista').classList.add('oculto'); $('exito').classList.remove('oculto');
  $('exito-txt').textContent = `Tu código es ${p.codigo}. Total: ${Eden.dinero(p.total)}. ` + (d.entrega === 'delivery' ? 'Te llamaremos al llegar a tu dirección.' : 'Te avisaremos cuando esté listo para recoger.');
});
