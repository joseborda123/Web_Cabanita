/* login.js — La Cabañita 2
   Pestañas, mostrar/ocultar contraseña y conexión con js/app.js (objeto Eden). */

const tabLogin = document.getElementById('tab-login');
const tabRegistro = document.getElementById('tab-registro');
const formLogin = document.getElementById('form-login');
const formRegistro = document.getElementById('form-registro');
const msgLogin = document.getElementById('msg-login');
const msgRegistro = document.getElementById('msg-registro');

/* ---------- Mensajes ---------- */
function mostrarMensaje(el, texto, esInfo) {
    el.textContent = texto;
    el.classList.toggle('es-info', Boolean(esInfo));
}

/* ---------- Pestañas ---------- */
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

/* ---------- Ojo de contraseña ---------- */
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

/* ---------- Iniciar sesión -> Menú ---------- */
formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('login-id').value;
    const clave = document.getElementById('input-password-login').value;
    const resultado = Eden.autenticar(id, clave);

    if (resultado.error) {
        mostrarMensaje(msgLogin, resultado.error.replace('Registrarse', 'Crear cuenta'));
        return;
    }
    Eden.iniciarSesion(resultado.usuario);
    window.location.href = 'menu.html';
});

/* ---------- Registrarse -> crea la cuenta y pasa al Menú ---------- */
formRegistro.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('registro-nombre').value;
    const id = document.getElementById('registro-id').value;
    const clave = document.getElementById('input-password-registro').value;

    if (clave.length < 6) {
        mostrarMensaje(msgRegistro, 'La contraseña debe tener al menos 6 caracteres.');
        return;
    }
    if (!Eden.registrar({ nombre: nombre, id: id, clave: clave })) {
        mostrarMensaje(msgRegistro, 'Ese correo ya está registrado. Inicia sesión.');
        return;
    }
    Eden.iniciarSesion({ id: id.trim().toLowerCase(), nombre: nombre.trim() });
    window.location.href = 'menu.html';
});

/* ---------- Cuenta de demostración ---------- */
document.getElementById('btn-demo').addEventListener('click', () => {
    document.getElementById('login-id').value = 'demo@eden.pe';
    document.getElementById('input-password-login').value = '123456';
    mostrarMensaje(msgLogin, '');
    document.querySelector('#form-login .btn-principal').focus();
});

/* ---------- Funciones pendientes (se activan con el backend) ---------- */
document.getElementById('link-olvido').addEventListener('click', () => {
    mostrarMensaje(msgLogin, 'La recuperación de contraseña se activará cuando el sistema esté conectado al servidor.', true);
});
document.getElementByI/* login.js — La Cabañita 2
   Pestañas, mostrar/ocultar contraseña y conexión con js/app.js (objeto Eden). */

const tabLogin = document.getElementById('tab-login');
const tabRegistro = document.getElementById('tab-registro');
const formLogin = document.getElementById('form-login');
const formRegistro = document.getElementById('form-registro');
const msgLogin = document.getElementById('msg-login');
const msgRegistro = document.getElementById('msg-registro');

/* ---------- Mensajes ---------- */
function mostrarMensaje(el, texto, esInfo) {
    el.textContent = texto;
    el.classList.toggle('es-info', Boolean(esInfo));
}

/* ---------- Pestañas ---------- */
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

/* ---------- Ojo de contraseña ---------- */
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

/* ---------- Iniciar sesión -> Menú ---------- */
formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('login-id').value;
    const clave = document.getElementById('input-password-login').value;
    const resultado = Eden.autenticar(id, clave);

    if (resultado.error) {
        mostrarMensaje(msgLogin, resultado.error.replace('Registrarse', 'Crear cuenta'));
        return;
    }
    Eden.iniciarSesion(resultado.usuario);
    window.location.href = Eden.inicio(Eden.sesion().rol);
});

/* ---------- Registrarse -> crea la cuenta y pasa al Menú ---------- */
formRegistro.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = document.getElementById('registro-nombre').value;
    const id = document.getElementById('registro-id').value;
    const clave = document.getElementById('input-password-registro').value;

    if (clave.length < 6) {
        mostrarMensaje(msgRegistro, 'La contraseña debe tener al menos 6 caracteres.');
        return;
    }
    if (!Eden.registrar({ nombre: nombre, id: id, clave: clave })) {
        mostrarMensaje(msgRegistro, 'Ese correo ya está registrado. Inicia sesión.');
        return;
    }
    Eden.iniciarSesion({ id: id.trim().toLowerCase(), nombre: nombre.trim(), rol: 'cliente' });
    window.location.href = Eden.inicio(Eden.sesion().rol);
});

/* ---------- Cuenta de demostración ---------- */
document.getElementById('btn-demo').addEventListener('click', () => {
    document.getElementById('login-id').value = 'demo@eden.pe';
    document.getElementById('input-password-login').value = '123456';
    mostrarMensaje(msgLogin, '');
    document.querySelector('#form-login .btn-principal').focus();
});

/* ---------- Funciones pendientes (se activan con el backend) ---------- */
document.getElementById('link-olvido').addEventListener('click', () => {
    mostrarMensaje(msgLogin, 'La recuperación de contraseña se activará cuando el sistema esté conectado al servidor.', true);
});

/* ---------- Google (simulado hasta tener OAuth real) ---------- */
document.getElementById('btn-google').addEventListener('click', () => {
    Eden.iniciarSesion({ id: 'google', nombre: 'Cliente Google', rol: 'cliente' });
    window.location.href = Eden.inicio(Eden.sesion().rol);
});
d('link-admin').addEventListener('click', () => {
    window.location.href = 'admin.html';
});

/* ---------- Google (simulado hasta tener OAuth real) ---------- */
document.getElementById('btn-google').addEventListener('click', () => {
    Eden.iniciarSesion({ id: 'google', nombre: 'Cliente Google' });
    window.location.href = 'menu.html';
});
