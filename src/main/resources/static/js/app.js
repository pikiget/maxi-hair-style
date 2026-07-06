// ═══════════════════════════════════════
//  Maison Belle — Public SPA Router
// ═══════════════════════════════════════

const PAGES = {
  home:            { title: 'Inicio',              handler: HomePage,              auth: false },
  servicios:       { title: 'Servicios',           handler: ServiciosPage,         auth: false },
  especialistas:   { title: 'Especialistas',       handler: EspecialistasPage,     auth: false },
  productos:       { title: 'Tienda',              handler: ProductosPage,         auth: false },
  productoDetalle: { title: 'Producto',            handler: ProductoDetallePage,   auth: false },
  servicioDetalle: { title: 'Servicio',            handler: ServicioDetallePage,   auth: false },
  login:           { title: 'Ingresar',            handler: AuthPage,              method: 'renderLogin',          auth: false },
  register:        { title: 'Registro',            handler: AuthPage,              method: 'renderRegister',       auth: false },
  reservar:        { title: 'Reservar Cita',       handler: ReservarPage,          auth: true },
  misCitas:        { title: 'Mis Citas',           handler: MisCitasPage,          auth: true },
  carrito:         { title: 'Carrito',             handler: CarritoPage,           auth: true },
  misPedidos:      { title: 'Mis Pedidos',         handler: MisPedidosPage,        auth: true },
  forgotPassword:  { title: 'Recuperar Contraseña',handler: AuthPage,              method: 'renderForgotPassword', auth: false },
  verifyCode:      { title: 'Verificar Código',    handler: AuthPage,              method: 'renderVerifyCode',     auth: false },
  newPassword:     { title: 'Nueva Contraseña',    handler: AuthPage,              method: 'renderNewPassword',    auth: false },
  siguenos:        { title: 'Síguenos',            handler: SiguenosPage,          auth: false },
  quiz:            { title: 'Quiz Capilar',         handler: QuizPage,              auth: false },
};

let currentPage = 'home';

// ── Renderiza la página SIN tocar el historial (usado por popstate) ──
function _renderPage(page) {
  if (!PAGES[page]) return;
  const cfg = PAGES[page];

  if (cfg.auth && !H.isAuth()) { navigateTo('register'); return; }

  closeMobileNav();
  currentPage = page;

  document.querySelectorAll('.nav-links a').forEach(a => {
    a.classList.toggle('on', a.dataset.page === page);
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (['productoDetalle', 'servicioDetalle'].includes(page)) {
    document.getElementById('pageContent').innerHTML = '';
  }
  const needsLayout = ['home', 'servicios', 'especialistas', 'productos', 'siguenos', 'quiz'].includes(page);
  if (needsLayout) {
    document.getElementById('pageContent').innerHTML = '<div id="content"></div>';
  }

  const method = cfg.method || 'render';
  cfg.handler[method]();
}

// ── navigateTo: push history + render ──
function navigateTo(page) {
  if (!PAGES[page]) return;
  const state = { page };
  if (page === 'productoDetalle') state.id = ProductoDetallePage._id;
  if (page === 'servicioDetalle') state.id = ServicioDetallePage._id;
  history.pushState(state, '', '#' + page);
  _renderPage(page);
}

// ── Botón ← / → del navegador ──
window.addEventListener('popstate', e => {
  const state = e.state;
  const page  = state?.page || 'home';
  if (state?.page === 'productoDetalle' && state.id) ProductoDetallePage._id = state.id;
  if (state?.page === 'servicioDetalle' && state.id) ServicioDetallePage._id = state.id;
  _renderPage(page);
});

// ── Objeto App para home.js, servicios.js, productos.js ──
const App = {
  go(page, params) {
    if (params?.servicioId) {
      ReservarPage._initSrvId = params.servicioId;
    }
    navigateTo(page);
  },
  async addCart(prodId, btn) {
    if (!H.isAuth()) { navigateTo('login'); return; }
    try {
      await CarritoService.add(prodId, 1);
      showToast('✓ Agregado al carrito');
      const b = document.getElementById('cartBadge');
      if (b) b.textContent = +(b.textContent || 0) + 1;
      // Animación GSAP en el botón
      if (typeof gsap !== 'undefined' && btn) {
        gsap.from(btn, { rotation: 90, scale: 1.3, duration: .3, ease: 'back.out(2)' });
      }
    } catch (e) { showToast(e.message, true); }
  }
};

// ── HOME SLIDER CONTROLLER ──────────────────────────────────────────────────
const HS = (() => {
  const state = {};

  function _get(id) {
    if (!state[id]) {
      const track = document.getElementById(id + '-track');
      if (!track) return null;
      const cards  = track.children;
      const vp     = track.parentElement;
      state[id] = { track, idx: 0, total: cards.length, vp };
    }
    return state[id];
  }

  function _cardsVisible(vp, track) {
    const cardW = track.children[0]?.offsetWidth || 240;
    const gap   = 20;
    return Math.max(1, Math.round((vp.offsetWidth + gap) / (cardW + gap)));
  }

  function _initTouch(id) {
    const s = _get(id);
    if (!s || s._touchBound) return;
    s._touchBound = true;
    let startX = 0, startY = 0;
    s.vp.addEventListener('touchstart', e => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });
    s.vp.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = Math.abs(e.changedTouches[0].clientY - startY);
      // Solo deslizamiento horizontal con mínimo 40px y no diagonal
      if (Math.abs(dx) < 40 || dy > Math.abs(dx) * 1.2) return;
      dx < 0 ? HS.next(id) : HS.prev(id);
    }, { passive: true });
  }

  function _goto(id, n) {
    const s = _get(id);
    if (!s || !s.total) return;
    const vis   = _cardsVisible(s.vp, s.track);
    const pages = Math.ceil(s.total / vis);
    s.idx = ((n % pages) + pages) % pages;
    const cardW = s.track.children[0]?.offsetWidth || 240;
    const gap   = 20;
    s.track.style.transform = `translateX(-${s.idx * vis * (cardW + gap)}px)`;
    // dots
    document.querySelectorAll(`#${id}-dots .hs-dot`).forEach((d, i) => {
      d.classList.toggle('on', i === s.idx);
    });
  }

  function _buildDots(id) {
    const s = _get(id);
    if (!s) return;
    const vis   = _cardsVisible(s.vp, s.track);
    const pages = Math.ceil(s.total / vis);
    const box   = document.getElementById(id + '-dots');
    if (!box) return;
    const dark  = box.dataset.dark === '1';
    box.innerHTML = Array.from({length: pages}, (_, i) =>
      `<button class="hs-dot${dark?' hs-dot-dark':''}${i===0?' on':''}" onclick="HS.goto('${id}',${i})"></button>`
    ).join('');
  }

  return {
    init(id) {
      _buildDots(id);
      if (state[id]) state[id].idx = 0;
      _initTouch(id);
    },
    prev(id)  { const s = _get(id); if(s){ const vis=_cardsVisible(s.vp,s.track); _goto(id, s.idx - 1); } },
    next(id)  { const s = _get(id); if(s){ _goto(id, s.idx + 1); } },
    goto(id,n){ _goto(id, n); },
  };
})();

function openModal(title, bodyHtml, footerHtml) {
  document.getElementById('modalTitle').textContent = title;
  // reemplaza id="resStars" div con clase modal-stars para aprovechar el CSS
  document.getElementById('modalBody').innerHTML    = bodyHtml.replace('id="resStars"', 'id="resStars" class="modal-stars"');
  document.getElementById('modalFooter').innerHTML  = footerHtml || '';
  document.getElementById('modalOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

function toggleMobileNav() {
  const links = document.getElementById('navLinks');
  const btn   = document.getElementById('navHamburger');
  if (!links) return;
  const opening = !links.classList.contains('mobile-open');
  links.classList.toggle('mobile-open', opening);
  if (btn) btn.innerHTML = opening
    ? '<i class="fa-solid fa-xmark"></i>'
    : '<i class="fa-solid fa-bars"></i>';
  document.body.classList.toggle('nav-open', opening);
}

function closeMobileNav() {
  const links = document.getElementById('navLinks');
  const btn   = document.getElementById('navHamburger');
  if (!links) return;
  links.classList.remove('mobile-open');
  if (btn) btn.innerHTML = '<i class="fa-solid fa-bars"></i>';
  document.body.classList.remove('nav-open');
}

function updateNavAuth() {
  const auth = H.isAuth();
  const user = H.getUser();
  const navRight  = document.getElementById('navRight');
  const navLinks  = document.getElementById('navLinks');
  if (!navRight) return;

  // ── Links de nav exclusivos para usuarios logueados ──
  if (navLinks) {
    navLinks.querySelectorAll('.nav-auth-link').forEach(el => el.remove());
    // "Síguenos" siempre está al final; los auth-links se insertan antes de él
    const siguenosEl = navLinks.querySelector('[data-page="siguenos"]');
    if (auth) {
      const authHtml = `
        <a class="nav-auth-link" data-page="misCitas"   onclick="closeMobileNav();navigateTo('misCitas')">mis citas</a>
        <a class="nav-auth-link" data-page="misPedidos" onclick="closeMobileNav();navigateTo('misPedidos')">mis pedidos</a>
      `;
      if (siguenosEl) siguenosEl.insertAdjacentHTML('beforebegin', authHtml);
      else navLinks.insertAdjacentHTML('beforeend', authHtml);
    }
  }

  if (auth) {
    navRight.innerHTML = `
      <button class="nav-icon" onclick="navigateTo('carrito')" style="position:relative">
        🛒<span class="cart-badge" id="cartBadge">0</span>
      </button>
      <div class="nav-user" onclick="toggleUserMenu()">
        ${H.esc(user.nombreCompleto?.split(' ')[0] || 'Cuenta')} ▾
        <div class="user-menu" id="userMenu">
          <a onclick="closeUserMenu();navigateTo('carrito')">Mi Carrito</a>
          <hr style="border:none;border-top:1px solid var(--pearl);margin:0">
          <button class="logout" onclick="doLogout()">Cerrar Sesión</button>
        </div>
      </div>`;
    // Cargar contador del carrito
    CarritoService.get().then(c => {
      const b = document.getElementById('cartBadge');
      if (b) b.textContent = c?.totalItems ?? c?.items?.length ?? 0;
    }).catch(() => {});
  } else {
    navRight.innerHTML = `
      <button class="nav-auth" onclick="navigateTo('register')">ingresar</button>`;
  }
}

function toggleUserMenu() {
  document.getElementById('userMenu')?.classList.toggle('show');
}
function closeUserMenu() {
  document.getElementById('userMenu')?.classList.remove('show');
}

function doLogout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  updateNavAuth();
  navigateTo('home');
  showToast('Sesión cerrada');
}

// ── Footer acordeón (solo móvil/tablet) ──────────────────────────────────────
function toggleFooterCol(h4) {
  if (window.innerWidth > 768) return; // en desktop/tablet el footer siempre va expandido
  const col = h4.closest('.footer-col');
  if (!col) return;
  col.classList.toggle('open');
}

// ── Soporte desde el footer ──────────────────────────────────────────────────
function footerWA(tipo) {
  const user   = H.getUser();
  const nombre = user?.nombreCompleto?.split(' ')[0] || 'cliente';
  const msgs = {
    pedido:     `Hola, soy ${nombre} 👋 Tengo un problema con uno de mis pedidos y necesito ayuda. ¿Me pueden asistir?`,
    cita:       `Hola, soy ${nombre} 👋 Quisiera cancelar o modificar una cita que tengo agendada. ¿Me pueden ayudar?`,
    producto:   `Hola, soy ${nombre} 👋 Tengo una consulta sobre uno de sus productos. ¿Me pueden orientar?`,
    devolucion: `Hola, soy ${nombre} 👋 Quisiera solicitar una devolución. ¿Cuál es el proceso?`,
  };
  const texto = encodeURIComponent(msgs[tipo] || `Hola, soy ${nombre} 👋 Necesito ayuda.`);
  window.open(`https://wa.me/51957609397?text=${texto}`, '_blank');
}

// Cerrar menus al hacer click fuera
document.addEventListener('click', e => {
  if (!e.target.closest('.nav-user')) closeUserMenu();
  if (!e.target.closest('.navbar'))   closeMobileNav();
});

// Efecto scroll en navbar
window.addEventListener('scroll', () => {
  document.querySelector('.navbar')?.classList.toggle('scrolled', window.scrollY > 10);
});

// ── INIT ──
(function init() {
  // Loading screen — muestra solo 1 vez por sesión del navegador.
  // Si el usuario ya cargó la página en esta pestaña, salta directo.
  const loader = document.getElementById('appLoader');
  if (loader) {
    const alreadyLoaded = sessionStorage.getItem('mhsLoaded');
    if (alreadyLoaded) {
      loader.style.display = 'none';
    } else {
      sessionStorage.setItem('mhsLoaded', '1');
      // Ocultar a los 2.4 s con fade-out de 0.7 s
      setTimeout(() => {
        loader.classList.add('loader-hide');
        setTimeout(() => { loader.style.display = 'none'; }, 700);
      }, 2400);
    }
  }
  updateNavAuth();
  // Reemplaza el entry inicial (sin agregar historial extra)
  history.replaceState({ page: 'home' }, '', '#home');
  _renderPage('home');
})();
