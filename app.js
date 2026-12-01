/* AM NAILS — app.js (home + academia + pago) */
(() => {
'use strict';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

/* ---- CONFIG DEL PAGO ----
   Vacío = modo demo (simulación sin errores).
   Para cobrar de verdad: URL del backend (server.js) + Public Key de Mercado Pago. */
const CONFIG = { API_URL: '', MP_PUBLIC_KEY: '', PRECIO: 199999 };

/* ---- DATOS ---- */
const CATEGORIAS = [
  { id: 'unas', nombre: 'Uñas', emoji: '💅', grupo: 'Manos', desc: 'Esculpidas, semipermanente, soft gel y nail art.', c: ['#A8465A', '#B8935B'], activa: true },
  { id: 'maquillaje', nombre: 'Maquillaje', emoji: '💄', grupo: 'Rostro', desc: 'Social, piel, ojos y maquillaje profesional.', c: ['#862635', '#C77C8A'] },
  { id: 'pestanas', nombre: 'Pestañas', emoji: '👁️', grupo: 'Rostro', desc: 'Lifting, extensiones y diseño de mirada.', c: ['#6B1E2B', '#A8465A'] },
  { id: 'cejas', nombre: 'Cejas', emoji: '✨', grupo: 'Rostro', desc: 'Diseño, laminado y perfilado.', c: ['#B8935B', '#D2A86B'] },
  { id: 'peluqueria', nombre: 'Peluquería', emoji: '💇‍♀️', grupo: 'Cabello', desc: 'Corte, color y peinados.', c: ['#7A3B48', '#C09A52'] },
];
const VIDEOS = ['https://youtu.be/VrskBGygLO0','https://youtube.com/shorts/8_OJ8BcglOY','https://youtube.com/shorts/8xIg_LEuGGo','https://youtube.com/shorts/R8Hm6VHu5AI','https://youtu.be/xap1OobQ4NQ','https://youtube.com/shorts/Nyl4eMJ1tQk','https://youtu.be/VheAReE0C1Y','https://youtu.be/hEzWYjLt8aU','https://youtu.be/tWIuyHXvNxY','https://youtu.be/sq83mhYdJWo'];
const IMGS = ['jpeg','png','png','png','png','png','png','png','png','png'];
const CURSOS = [
  ['Bienvenida y bioseguridad','Inicial','35 min','Bases de bioseguridad para trabajar de forma profesional.','#A8465A','#B8935B'],
  ['Anatomía de la uña','Inicial','40 min','Conocé las partes de la uña y su importancia.','#B8935B','#D2A86B'],
  ['Herramientas y productos','Inicial','45 min','Todas las herramientas y productos profesionales.','#6B1E2B','#A8465A'],
  ['Preparación de la uña natural','Inicial','50 min','La preparación profesional de la uña natural.','#862635','#A8465A'],
  ['Esmaltado semipermanente','Intermedio','45 min','Un esmaltado semipermanente perfecto.','#A8465A','#C77C8A'],
  ['Kapping','Intermedio','55 min','Reforzá la uña natural mediante kapping.','#B8935B','#A8465A'],
  ['Soft Gel','Intermedio','60 min','Kapping de refuerzo utilizando Soft Gel.','#6B1E2B','#B8935B'],
  ['Nail art','Experta','60 min','Diferentes técnicas de decoración.','#A8465A','#862635'],
  ['Mantenimiento y retiro','Experta','50 min','Mantenimiento y retiro correcto de productos.','#A8465A','#B8935B'],
  ['Tips para no cometer errores de principiante','Todos los niveles','40 min','Los errores más comunes y cómo evitarlos.','#6B1E2B','#862635'],
].map((c, i) => ({ id: i + 1, titulo: c[0], nivel: c[1], dur: c[2], desc: c[3], c: [c[4], c[5]], video: VIDEOS[i], img: `assets/img/curso-${i + 1}.${IMGS[i]}` }));

/* ---- ACCESO (por sesión) ---- */
const KEY = 'amn_unlocked';
const tieneAcceso = () => { try { return !!sessionStorage.getItem(KEY); } catch (e) { return false; } };
const darAcceso = () => { try { sessionStorage.setItem(KEY, '1'); } catch (e) {} };

/* ---- UTILES ---- */
function toast(msg, err) {
  const t = document.createElement('div');
  t.className = 'toast' + (err ? ' toast--err' : ''); t.textContent = msg;
  $('.toasts').appendChild(t); setTimeout(() => t.remove(), 3200);
}
const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
$('#year').textContent = new Date().getFullYear();

/* ---- NAVEGACIÓN ENTRE VISTAS ---- */
function ir(vista) {
  $('#view-home').hidden = vista !== 'home';
  $('#view-academia').hidden = vista !== 'academia';
  if (vista === 'academia') renderCursos();
  window.scrollTo({ top: 0 });
}
function rutear() { ir(location.hash === '#academia' ? 'academia' : 'home'); }
window.addEventListener('hashchange', rutear);
$$('[data-go]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  const v = a.dataset.go;
  if (location.hash === (v === 'academia' ? '#academia' : '')) ir(v);
  else history.pushState(null, '', v === 'academia' ? '#academia' : location.pathname);
  ir(v);
}));
window.addEventListener('popstate', rutear);

/* ---- HOME: pestañas de categorías ---- */
let grupo = 'Todos';
function renderCats() {
  const grupos = ['Todos', ...new Set(CATEGORIAS.map(c => c.grupo))];
  $('#catTabs').innerHTML = grupos.map(g => `<button class="tab ${g === grupo ? 'is-on' : ''}" data-g="${g}">${g}</button>`).join('');
  $('#catGrid').innerHTML = CATEGORIAS.filter(c => grupo === 'Todos' || c.grupo === grupo).map(c => `
    <button class="cat ${c.activa ? '' : 'is-soon'}" data-cat="${c.id}">
      <div class="cat__img" style="background:linear-gradient(135deg,${c.c[0]},${c.c[1]})">${c.emoji}</div>
      <div class="cat__body"><span class="badge ${c.activa ? '' : 'badge--soon'}">${c.activa ? '10 clases' : 'Próximamente'}</span>
      <h3>${c.nombre}</h3><p>${c.desc}</p></div></button>`).join('');
}
$('#catTabs').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { grupo = b.dataset.g; renderCats(); } });
$('#catGrid').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  const cat = CATEGORIAS.find(c => c.id === b.dataset.cat);
  if (cat.activa) { history.pushState(null, '', '#academia'); ir('academia'); }
  else toast(`${cat.nombre} llega muy pronto. ¡Seguinos!`);
});
renderCats();

/* ---- ACADEMIA: grilla de clases ---- */
let nivel = 'Todas';
function renderCursos() {
  const niveles = ['Todas', 'Inicial', 'Intermedio', 'Experta'];
  $('#lvlTabs').innerHTML = niveles.map(n => `<button class="tab ${n === nivel ? 'is-on' : ''}" data-n="${n}">${n}</button>`).join('');
  const abierto = tieneAcceso();
  const lista = CURSOS.filter(c => nivel === 'Todas' || c.nivel === nivel || c.nivel === 'Todos los niveles');
  $('#cursosGrid').innerHTML = lista.map(c => `
    <article class="card" data-id="${c.id}" tabindex="0" role="button" aria-label="Ver clase: ${esc(c.titulo)}">
      <div class="thumb" style="background:linear-gradient(135deg,${c.c[0]},${c.c[1]})">
        <img src="${c.img}" alt="" loading="lazy" onerror="this.remove()">
        <span>${abierto ? '▶' : '🔒'}</span><em class="thumb__dur" style="color:#fff;font-style:normal">${c.dur}</em>
      </div>
      <div class="card__body"><span class="badge">${c.nivel}</span><h3>${esc(c.titulo)}</h3><p>${esc(c.desc)}</p></div>
    </article>`).join('');
  $('#heroBuy').hidden = abierto;
}
$('#lvlTabs').addEventListener('click', e => { const b = e.target.closest('[data-n]'); if (b) { nivel = b.dataset.n; renderCursos(); } });
function abrirCard(e) {
  if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return;
  const card = e.target.closest('.card'); if (!card) return;
  e.preventDefault();
  const c = CURSOS.find(x => x.id === Number(card.dataset.id));
  if (tieneAcceso()) window.open(c.video, '_blank', 'noopener');
  else abrirClase(c);
}
$('#cursosGrid').addEventListener('click', abrirCard);
$('#cursosGrid').addEventListener('keydown', abrirCard);

/* ---- MODAL DE CLASE ---- */
const abrir = id => $(id).classList.add('is-open');
const cerrar = id => $(id).classList.remove('is-open');
function abrirClase(c) {
  $('#cTag').textContent = `${c.nivel} · ${c.dur}`;
  $('#cTitle').textContent = c.titulo;
  $('#cDesc').textContent = c.desc;
  $('#cThumb').style.background = `linear-gradient(135deg,${c.c[0]},${c.c[1]})`;
  $('#cThumb').innerHTML = `<img src="${c.img}" alt="" onerror="this.remove()"><span>🔒</span>`;
  $('#cAction').innerHTML = '<button class="btn btn--gold btn--full" id="cBuy">Desbloquear con mi pago único</button>';
  $('#cBuy').onclick = () => { cerrar('#classOv'); abrirPago(); };
  abrir('#classOv');
}

/* ---- MODAL DE PAGO ---- */
const form = $('#payForm'), errBox = $('#payErr'), payBtn = $('#payBtn');
function abrirPago() {
  form.hidden = false; $('#paySuccess').hidden = true; errBox.hidden = true;
  $('#demoNote').hidden = !!(CONFIG.API_URL && CONFIG.MP_PUBLIC_KEY);
  abrir('#payOv');
}
$$('[data-open-pay]').forEach(b => b.addEventListener('click', abrirPago));
$$('[data-close]').forEach(b => b.addEventListener('click', () => $$('.overlay').forEach(o => o.classList.remove('is-open'))));
$$('.overlay').forEach(o => o.addEventListener('click', e => { if (e.target === o) o.classList.remove('is-open'); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape') $$('.overlay').forEach(o => o.classList.remove('is-open')); });

/* Formateo en vivo */
const num = $('#num'), exp = $('#exp'), cvv = $('#cvv'), dni = $('#dni');
const marca = n => /^4/.test(n) ? 'Visa' : /^(5[1-5]|2[2-7])/.test(n) ? 'Mastercard' : /^3[47]/.test(n) ? 'Amex' : /^(5[0-9]|6)/.test(n) ? 'Otra' : '';
num.addEventListener('input', () => {
  const d = num.value.replace(/\D/g, '').slice(0, 16);
  num.value = d.replace(/(\d{4})(?=\d)/g, '$1 ');
  $('#brand').textContent = marca(d);
});
exp.addEventListener('input', () => {
  let v = exp.value.replace(/\D/g, '').slice(0, 4);
  if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
  exp.value = v;
});
cvv.addEventListener('input', () => cvv.value = cvv.value.replace(/\D/g, '').slice(0, 4));
dni.addEventListener('input', () => dni.value = dni.value.replace(/\D/g, '').slice(0, 8));

/* Validación */
function luhn(n) {
  let s = 0, d = false;
  for (let i = n.length - 1; i >= 0; i--) { let x = +n[i]; if (d) { x *= 2; if (x > 9) x -= 9; } s += x; d = !d; }
  return s % 10 === 0;
}
function validar(d) {
  const n = d.numero.replace(/\s/g, '');
  if (d.nombre.trim().length < 3) return ['nombre', 'Ingresá el nombre del titular.'];
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email.trim())) return ['email', 'Revisá el correo electrónico.'];
  if (n.length < 13 || !luhn(n)) return ['numero', 'El número de tarjeta no es válido.'];
  const m = /^(\d{2})\/(\d{2})$/.exec(d.venc);
  if (!m || +m[1] < 1 || +m[1] > 12) return ['venc', 'El vencimiento debe tener formato MM/AA.'];
  const hoy = new Date();
  if (2000 + +m[2] < hoy.getFullYear() || (2000 + +m[2] === hoy.getFullYear() && +m[1] < hoy.getMonth() + 1)) return ['venc', 'La tarjeta está vencida.'];
  if (d.cvv.length < 3) return ['cvv', 'El código de seguridad no es válido.'];
  if (d.dni.length < 7) return ['dni', 'Revisá el número de DNI.'];
  return null;
}
const mostrarError = (msg, campo) => {
  errBox.textContent = msg; errBox.hidden = false;
  $$('.field').forEach(f => f.classList.remove('bad'));
  if (campo) { const i = form.elements[campo]; if (i) { i.closest('.field').classList.add('bad'); i.focus(); } }
};

/* Cobro: demo o real (Mercado Pago, la tarjeta se tokeniza en el navegador) */
async function cobrar(d) {
  if (!(CONFIG.API_URL && CONFIG.MP_PUBLIC_KEY)) { await new Promise(r => setTimeout(r, 1200)); return; }
  if (!window.MercadoPago) throw new Error('No se pudo cargar Mercado Pago. Revisá tu conexión.');
  const mp = new window.MercadoPago(CONFIG.MP_PUBLIC_KEY, { locale: 'es-AR' });
  const n = d.numero.replace(/\s/g, '');
  const pms = await mp.getPaymentMethods({ bin: n.slice(0, 6) });
  const pm = pms.results && pms.results[0];
  if (!pm) throw new Error('No reconocemos esa tarjeta.');
  const [mm, aa] = d.venc.split('/');
  const tk = await mp.createCardToken({
    cardNumber: n, cardholderName: d.nombre, cardExpirationMonth: mm, cardExpirationYear: '20' + aa,
    securityCode: d.cvv, identificationType: 'DNI', identificationNumber: d.dni,
  });
  const res = await fetch(CONFIG.API_URL, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: d.email, cardToken: tk.id, paymentMethodId: pm.id, installments: 1, dni: d.dni, nivel: d.nivel }),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.payment || j.payment.status !== 'approved') throw new Error(j.error || 'El pago fue rechazado. Probá con otra tarjeta.');
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  errBox.hidden = true;
  const d = Object.fromEntries(new FormData(form));
  const v = validar(d);
  if (v) return mostrarError(v[1], v[0]);
  payBtn.disabled = true; payBtn.textContent = 'Procesando pago…';
  try {
    await cobrar(d);
    darAcceso();
    $('#payOk').textContent = `Te enviamos la confirmación a ${d.email}. Te llevamos a tus clases.`;
    form.hidden = true; $('#paySuccess').hidden = false;
    form.reset(); $('#brand').textContent = '';
    nivel = d.nivel || 'Todas';
    toast('¡Acceso activado! Bienvenida a AM Nails.');
    setTimeout(irAClases, 1800);
  } catch (err) {
    mostrarError(err.message || 'No pudimos procesar el pago. Intentá de nuevo.');
  } finally {
    payBtn.disabled = false; payBtn.textContent = 'Confirmar pago — $199.999';
  }
});
function irAClases() {
  cerrar('#payOv');
  if (location.hash !== '#academia') history.pushState(null, '', '#academia');
  ir('academia');
}
$('#goCourses').addEventListener('click', irAClases);

rutear();
})();
