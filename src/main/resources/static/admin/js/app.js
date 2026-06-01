// ═══════════════════════════════════════════════════════
//  Maxi Hair Style — Admin App (Router + Sidebar + Modal)
// ═══════════════════════════════════════════════════════

const PAGES = {
  dashboard:     { title: 'Dashboard',          handler: () => DashboardPage },
  productos:     { title: 'Productos',          handler: () => ProductosPage },
  servicios:     { title: 'Servicios',          handler: () => ServiciosPage },
  especialistas: { title: 'Especialistas',      handler: () => EspecialistasPage },
  citas:         { title: 'Citas',              handler: () => CitasPage },
  tickets:       { title: 'Tickets de Atención',handler: () => TicketsPage },
  pedidos:       { title: 'Pedidos',            handler: () => PedidosPage },
  cupones:       { title: 'Cupones',            handler: () => CuponesPage },
  usuarios:      { title: 'Usuarios',           handler: () => UsuariosPage },
  stock:         { title: 'Stock / Inventario', handler: () => StockPage },
  heroMedia:     { title: 'Hero / Media',        handler: () => HeroMediaPage },
};

let currentPage = 'dashboard';

// ── NAVIGATE ──────────────────────────────────────────
function navigateTo(page) {
  if (!PAGES[page]) return;
  currentPage = page;

  document.querySelectorAll('.nav-item').forEach(el =>
    el.classList.toggle('active', el.dataset.page === page)
  );

  document.getElementById('pageTitle').textContent = PAGES[page].title;
  PAGES[page].handler().render();
}

// ── SIDEBAR ───────────────────────────────────────────
function openSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  sidebar.classList.add('open');
  overlay.classList.add('open');
  document.body.classList.add('sidebar-is-open');
}

function closeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  sidebar.classList.remove('open');
  overlay.classList.remove('open');
  document.body.classList.remove('sidebar-is-open');
}

// ── MODAL ─────────────────────────────────────────────
function openModal(title, bodyHtml, footerHtml = '') {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHtml;
  document.getElementById('modalFooter').innerHTML = footerHtml;
  document.getElementById('modal').classList.add('open');
  document.body.classList.add('modal-open');
}

function closeModal() {
  document.getElementById('modal').classList.remove('open');
  document.body.classList.remove('modal-open');
}

// ── LOGOUT ────────────────────────────────────────────
function logout() {
  localStorage.removeItem('admin_token');
  localStorage.removeItem('admin_user');
  window.location.href = '/admin/login.html';
}

// ══════════════════════════════════════════════════════
//  INIT — runs after all scripts are loaded
// ══════════════════════════════════════════════════════
(function init() {
  // Auth guard
  if (!localStorage.getItem('admin_token')) {
    window.location.href = '/admin/login.html';
    return;
  }

  // User info
  try {
    const user = JSON.parse(localStorage.getItem('admin_user') || '{}');
    document.getElementById('adminName').textContent = user.nombreCompleto || 'Admin';
    document.getElementById('adminEmail').textContent = user.email || '';
  } catch (_) {}

  // Date
  document.getElementById('todayDate').textContent = new Date().toLocaleDateString('es-PE', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  // ── Wire up hamburger & overlay & sidebar close ──
  document.getElementById('hamburgerBtn').addEventListener('click', openSidebar);
  document.getElementById('sidebarCloseBtn').addEventListener('click', closeSidebar);
  document.getElementById('sidebarOverlay').addEventListener('click', closeSidebar);

  // ── Wire up modal close ──
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  document.getElementById('modal').addEventListener('click', function(e) {
    if (e.target === this) closeModal();   // click on backdrop
  });

  // ── Wire up icon picker close ──
  document.getElementById('iconPickerCloseBtn').addEventListener('click', () => IconPicker.close());
  document.getElementById('iconPickerOverlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('iconPickerOverlay')) IconPicker.close();
  });

  // ── Wire up logout ──
  document.getElementById('logoutBtn').addEventListener('click', logout);

  // ── Wire up nav items ──
  document.querySelectorAll('.nav-item[data-page]').forEach(el => {
    el.addEventListener('click', () => {
      navigateTo(el.dataset.page);
      if (window.innerWidth <= 768) closeSidebar();
    });
  });

  // ── Escape key ──
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('modal').classList.contains('open')) { closeModal(); return; }
    if (document.getElementById('iconPickerOverlay').classList.contains('open')) { IconPicker.close(); return; }
    closeSidebar();
  });

  // ── Initial page ──
  navigateTo('dashboard');
})();
