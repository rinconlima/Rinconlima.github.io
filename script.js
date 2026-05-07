/* =============================================
   Rincón Lima — script.js
   ============================================= */

/* ---------- 1. SMOOTH SCROLL para todos los links de nav ---------- */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // cierra menú móvil si está abierto
    document.getElementById('nav-links')?.classList.remove('open');
  });
});

/* ---------- 2. NAV — resaltar sección activa al hacer scroll ---------- */
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('#nav-links a');

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(a => a.classList.remove('active'));
      const active = document.querySelector(`#nav-links a[href="#${entry.target.id}"]`);
      if (active) active.classList.add('active');
    }
  });
}, { threshold: 0.35 });

sections.forEach(s => observer.observe(s));

/* ---------- 3. NAV — fondo sólido al bajar ---------- */
const nav = document.querySelector('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 60);
});

/* ---------- 4. HAMBURGER — cerrar al hacer click fuera ---------- */
document.addEventListener('click', e => {
  const navList = document.getElementById('nav-links');
  const hamburger = document.querySelector('.hamburger');
  if (navList?.classList.contains('open') &&
      !navList.contains(e.target) &&
      !hamburger.contains(e.target)) {
    navList.classList.remove('open');
  }
});

/* ---------- 5. ANIMACIÓN DE ENTRADA — fade-in al hacer scroll ---------- */
const fadeEls = document.querySelectorAll(
  '.info-block, .color-card, .contact-item, .historia-text, .about-wrap'
);

const fadeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      fadeObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

fadeEls.forEach(el => {
  el.classList.add('fade-in');
  fadeObserver.observe(el);
});

/* ---------- 6. CARRUSEL REUTILIZABLE ---- */
function initCarrusel(trackId, prevId, nextId, dotsId) {
  const track  = document.getElementById(trackId);
  const dotsEl = document.getElementById(dotsId);
  if (!track || !dotsEl) return;

  const cards = Array.from(track.querySelectorAll('.cr-card'));
  if (!cards.length) return;

  let cur = 0;
  let busy = false;
  let timer;

  function setHeight() {
    let max = 0;
    cards.forEach(c => {
      const prev = c.style.cssText;
      c.style.cssText = 'position:relative;opacity:1;transform:none;transition:none;';
      max = Math.max(max, c.offsetHeight);
      c.style.cssText = prev;
    });
    track.style.minHeight = max + 'px';
  }

  cards.forEach((_, i) => {
    const d = document.createElement('button');
    d.className = 'cr-dot' + (i === 0 ? ' cr-dot-active' : '');
    d.setAttribute('aria-label', 'Elemento ' + (i + 1));
    d.addEventListener('click', () => { stopAuto(); go(i); startAuto(); });
    dotsEl.appendChild(d);
  });

  function updateDots() {
    dotsEl.querySelectorAll('.cr-dot').forEach((d, i) =>
      d.classList.toggle('cr-dot-active', i === cur));
  }

  function go(next) {
    if (busy || next === cur) return;
    busy = true;
    const prev = cur;
    const forward = ((next - prev + cards.length) % cards.length) <= cards.length / 2;
    cur = (next + cards.length) % cards.length;

    cards[cur].style.transition = 'none';
    cards[cur].style.transform  = forward ? 'translateX(100%)' : 'translateX(-100%)';
    cards[cur].style.opacity    = '0';
    cards[cur].offsetHeight;

    cards[cur].style.transition = '';
    cards[cur].style.transform  = 'translateX(0)';
    cards[cur].style.opacity    = '1';
    cards[prev].style.transform = forward ? 'translateX(-100%)' : 'translateX(100%)';
    cards[prev].style.opacity   = '0';

    setTimeout(() => {
      cards[prev].classList.remove('cr-active');
      cards[prev].style.cssText = '';
      cards[cur].classList.add('cr-active');
      cards[cur].style.cssText  = '';
      updateDots();
      busy = false;
    }, 460);
  }

  function startAuto() { timer = setInterval(() => go((cur + 1) % cards.length), 3000); }
  function stopAuto()  { clearInterval(timer); }

  document.getElementById(prevId)?.addEventListener('click', () => { stopAuto(); go((cur - 1 + cards.length) % cards.length); startAuto(); });
  document.getElementById(nextId)?.addEventListener('click', () => { stopAuto(); go((cur + 1) % cards.length); startAuto(); });

  setHeight();
  window.addEventListener('resize', setHeight);
  startAuto();
}

// Inicializar los tres carruseles
initCarrusel('cr-track',  'cr-prev',  'cr-next',  'cr-dots');
initCarrusel('beb-track', 'beb-prev', 'beb-next', 'beb-dots');
initCarrusel('pos-track', 'pos-prev', 'pos-next', 'pos-dots');;

/* ---------- 7. BOTÓN "VOLVER ARRIBA" ---------- */
const backBtn = document.createElement('button');
backBtn.id = 'back-top';
backBtn.innerHTML = '▲';
backBtn.title = 'Volver arriba';
document.body.appendChild(backBtn);

window.addEventListener('scroll', () => {
  backBtn.classList.toggle('show', window.scrollY > 400);
});

backBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* ---------- 8. TOAST al hacer click en un plato ---------- */
const toast = document.createElement('div');
toast.id = 'toast';
document.body.appendChild(toast);

let toastTimer;
function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
}

document.querySelectorAll('.menu-card').forEach(item => {
  item.addEventListener('click', () => {
    const name = item.querySelector('h3').textContent;
    showToast(`🍽️ ¡${name} — una elección top!`);
  });
});

/* ---------- 9. AÑO DINÁMICO en el footer ---------- */
const footerYear = document.querySelector('footer p');
if (footerYear) {
  footerYear.innerHTML = footerYear.innerHTML.replace('2026', new Date().getFullYear());
}


/* =============================================
   PEDIDOS — Formulario + WhatsApp + Estadísticas
   ============================================= */

const WHATSAPP_NUMBER = '18098501209'; // sin guiones, con código de país

// ← PEGA AQUÍ la URL de tu Google Apps Script Web App
const SHEETS_URL = 'https://script.google.com/macros/s/AKfycbym7WTTehOGempz8uFlB8BFV1F1cJmhsYMN1CoPAx4yq_h30sHaJ0xVvgrx5usHjY5R/exec';

// Platos disponibles para inicializar contadores
const DISHES = [
  'La de la Casa',
  'La Rompe Dieta',
  'Papa Loca',
  'Perro con Flow',
  'El Atrevido',
  'El Poderoso'
];

/* --- Cargar / guardar stats en localStorage --- */
function loadStats() {
  const saved = localStorage.getItem('rinconlima_stats');
  if (saved) return JSON.parse(saved);
  const fresh = {};
  DISHES.forEach(d => fresh[d] = 0);
  return fresh;
}

function saveStats(stats) {
  localStorage.setItem('rinconlima_stats', JSON.stringify(stats));
}

/* --- Renderizar modal de estadísticas --- */
function renderStats() {
  const stats = loadStats();
  const total = Object.values(stats).reduce((a, b) => a + b, 0);
  document.getElementById('total-orders').textContent = total;

  const list = document.getElementById('stats-list');
  list.innerHTML = '';

  const max = Math.max(...Object.values(stats), 1);

  DISHES.forEach(dish => {
    const count = stats[dish] || 0;
    const pct = Math.round((count / max) * 100);

    const row = document.createElement('div');
    row.className = 'stat-row';
    row.innerHTML = `
      <div class="stat-row-header">
        <span>${dish}</span>
        <span>${count} pedido${count !== 1 ? 's' : ''}</span>
      </div>
      <div class="stat-bar-bg">
        <div class="stat-bar-fill" style="width:0%"></div>
      </div>`;
    list.appendChild(row);

    // animar barra después de insertar
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        row.querySelector('.stat-bar-fill').style.width = pct + '%';
      });
    });
  });
}

/* --- Abrir / cerrar modal --- */
const modal = document.getElementById('stats-modal');

document.getElementById('btn-stats')?.addEventListener('click', () => {
  renderStats();
  modal.hidden = false;
});

document.getElementById('modal-close')?.addEventListener('click', () => {
  modal.hidden = true;
});

modal?.addEventListener('click', e => {
  if (e.target === modal) modal.hidden = true;
});

/* --- Registrar pedido --- */
document.getElementById('order-form')?.addEventListener('submit', async e => {
  e.preventDefault();

  const name  = document.getElementById('customer-name').value.trim();
  const radio = document.querySelector('input[name="dish"]:checked');
  const notes = document.getElementById('order-notes')?.value.trim() || '';

  if (!name || !radio) return;

  const [dish, price] = radio.value.split('|');

  // 1. Guardar en localStorage (estadísticas locales)
  const stats = loadStats();
  stats[dish] = (stats[dish] || 0) + 1;
  saveStats(stats);

  // 2. Enviar a Google Sheets
  const btn = document.getElementById('btn-register');
  btn.disabled = true;
  btn.textContent = 'Enviando…';

  try {
    await fetch(SHEETS_URL, {
      method: 'POST',
      mode: 'no-cors',           // Apps Script requiere no-cors
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre: name, plato: dish, precio: '$' + price, notas: notes })
    });
    showToast(`✅ Pedido de ${name} registrado — ${dish}`);
    e.target.reset();
  } catch {
    // no-cors no lanza error real, pero por si acaso
    showToast(`✅ Pedido de ${name} registrado — ${dish}`);
    e.target.reset();
  } finally {
    btn.disabled = false;
    btn.textContent = '✔ Registrar Pedido';
  }
});

/* --- Pedir por WhatsApp --- */
document.getElementById('btn-whatsapp')?.addEventListener('click', () => {
  const name  = document.getElementById('customer-name').value.trim();
  const radio = document.querySelector('input[name="dish"]:checked');
  const drink = document.querySelector('input[name="drink"]:checked');
  const snack = document.querySelector('input[name="snack"]:checked');
  const notes = document.getElementById('order-notes').value.trim();

  if (!name) {
    showToast('⚠️ Escribe tu nombre primero');
    document.getElementById('customer-name').focus();
    return;
  }
  if (!radio) {
    showToast('⚠️ Selecciona un plato');
    return;
  }

  const [dish, price] = radio.value.split('|');

  let msg = `🍽️ *Pedido — Rincón Lima*\n\n`;
  msg += `👤 Nombre: ${name}\n`;
  msg += `🥘 Plato: ${dish} ($${price})\n`;
  if (drink) {
    const [d, dp] = drink.value.split('|');
    msg += `🥤 Bebida: ${d} ($${dp})\n`;
  }
  if (snack) {
    const [s, sp] = snack.value.split('|');
    msg += `🍩 Snack: ${s} (RD$${sp})\n`;
  }
  if (notes) msg += `📝 Notas: ${notes}\n`;
  msg += `\n_Enviado desde la página web_`;

  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
});

