const H = {
  fPrecio: p => `S/ ${Number(p).toFixed(2)}`,
  fFecha: f => {
    if (!f) return '—';
    const d = new Date(f + 'T00:00:00');
    return d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  },
  fHora: h => {
    if (!h) return '—';
    const [hr, m] = h.split(':');
    const n = +hr;
    return `${n % 12 || 12}:${m} ${n >= 12 ? 'PM' : 'AM'}`;
  },
  fDateTime: d => d ? new Date(d).toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—',
  esc:   s => s ? String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;') : '',
  escJs: s => s ? String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'").replace(/"/g,'\\"') : '',

  // Auth helpers
  isAuth: () => !!localStorage.getItem('token'),
  getUser: () => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } },

  // Badge CSS classes
  badgeCita:  e => ({ PENDIENTE:'b-pending', CONFIRMADA:'b-confirmed', EN_PROCESO:'b-process', COMPLETADA:'b-completed', CANCELADA:'b-cancelled' })[e] || '',
  badgePedido:e => ({ PENDIENTE:'b-pending', PAGADO:'b-confirmed',    ENVIADO:'b-process',    ENTREGADO:'b-completed',  CANCELADO:'b-cancelled'  })[e] || '',

  // Aliases usados en misCitas.js / misPedidos.js
  citaBadge:  e => H.badgeCita(e),
  pedidoBadge:e => H.badgePedido(e),

  labelCita:  e => ({ PENDIENTE:'Pendiente', CONFIRMADA:'Confirmada', EN_PROCESO:'En proceso', COMPLETADA:'Completada', CANCELADA:'Cancelada' })[e] || e,
  labelPedido:e => ({ PENDIENTE:'Pendiente', PAGADO:'Pagado',         ENVIADO:'Enviado',       ENTREGADO:'Entregado',   CANCELADO:'Cancelado'  })[e] || e,
};

// ── Funciones globales de compatibilidad ──
function isLoggedIn() { return H.isAuth(); }
function getUser()    { return H.getUser(); }

function showToast(msg, isErr = false) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.className = 'toast show' + (isErr ? ' err' : '');
  setTimeout(() => t.className = 'toast', 2500);
}

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  if (typeof updateNavAuth === 'function') updateNavAuth();
  if (typeof navigateTo  === 'function') navigateTo('home');
}
