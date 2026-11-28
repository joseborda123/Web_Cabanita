/* login.js — La Cabañita 2
   Pestañas, mostrar/ocultar contraseña y conexión con Eden. */

const tabLogin = document.getElementById('tab-login');
const tabRegistro = document.getElementById('tab-registro');
const formLogin = document.getElementById('form-login');
const formRegistro = document.getElementById('form-registro');
const msgLogin = document.getElementById('msg-login');
const msgRegistro = document.getElementById('msg-registro');

function mostrarMensaje(el, texto, esInfo = false) {
  el.textContent = texto;
  el.classList.toggle('es-info', Boolean(esInfo));
}

function cambiarPestana(aRegistro) {
  tabLogin.classList.toggle('activa', !aRegistro);
  tabRegistro.classList.toggle('activa', aRegistro);
  tabLogin.setAttribute('aria-selected', String(!aRegistro));
  tabRegistro.setAttribute('aria-selected', String(aRegistro));
  formLogin.classList.toggle('oculto', aRegistro);
  formRegistro.classList.toggle('oculto', !aRegistro);
  mostrarMensaje(msgLogin, '');
  mostrarMensaje(msgRegistro, '');
}

tabLogin.addEventListener('click', () => cambiarPestana(false));
tabRegistro.addEventListener('click', () => cambiarPestana(true));

function configurarBotonOjo(inputId, btnId) {
  const input = document.getElementById(inputId);
  const btn = document.getElementById(btnId);
  btn.addEventListener('click', () => {
    const mostrar = input.type === 'password';
    input.type = mostrar ? 'text' : 'password';
    const icono = btn.querySelector('i');
    icono.classList.toggle('fa-eye', !mostrar);
    icono.classList.toggle('fa-eye-slash', mostrar);
    btn.setAttribute('aria-pressed', String(mostrar));
    btn.setAttribute('aria-label', mostrar ? 'Ocultar contraseña' : 'Mostrar contraseña');
  });
}

configurarBotonOjo('input-password-login', 'btn-ver-pass-login');
configurarBotonOjo('input-password-registro', 'btn-ver-pass-registro');

formLogin.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = document.getElementById('login-id').value.trim();
  const clave = document.getElementById('input-password-login').value;
  const resultado = Eden.autenticar(id, clave);

  if (resultado.error) {
    mostrarMensaje(msgLogin, resultado.error);
    return;
  }

  Eden.iniciarSesion(resultado.usuario);
  window.location.href = Eden.inicio(resultado.usuario.rol);
});

formRegistro.addEventListener('submit', (e) => {
  e.preventDefault();
  const nombre = document.getElementById('registro-nombre').value.trim();
  const id = document.getElementById('registro-id').value.trim();
  const clave = document.getElementById('input-password-registro').value;

  if (nombre.length < 3) {
    mostrarMensaje(msgRegistro, 'Escribe tu nombre completo.');
    return;
  }
  if (clave.length < 6) {
    mostrarMensaje(msgRegistro, 'La contraseña debe tener al menos 6 caracteres.');
    return;
  }
  if (!Eden.registrar({ nombre, id, clave })) {
    mostrarMensaje(msgRegistro, 'Ese correo ya está registrado. Inicia sesión.');
    return;
  }

  Eden.iniciarSesion({ id: id.toLowerCase(), nombre, rol: 'cliente' });
  window.location.href = Eden.inicio('cliente');
});

document.getElementById('btn-demo').addEventListener('click', () => {
  document.getElementById('login-id').value = 'demo@eden.pe';
  document.getElementById('input-password-login').value = '123456';
  mostrarMensaje(msgLogin, '');
  document.querySelector('#form-login .btn-principal').focus();
});

document.getElementById('link-olvido').addEventListener('click', () => {
  mostrarMensaje(msgLogin, 'La recuperación de contraseña estará disponible al conectar el sistema a un servidor.', true);
});

document.getElementById('btn-google').addEventListener('click', () => {
  const usuario = { id: 'google', nombre: 'Cliente Google', rol: 'cliente' };
  Eden.iniciarSesion(usuario);
  window.location.href = Eden.inicio('cliente');
});
