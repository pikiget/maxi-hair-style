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

  // ── Nuevo / Promoción — usado en servicios y productos (home, listados, detalle, carrito) ──
  promoActiva: item => {
    if (!item || !item.esPromocion || !item.precioPromocion) return false;
    const hoy = new Date().toISOString().split('T')[0];
    return !item.promoHasta || item.promoHasta >= hoy;
  },
  descuentoPct: item => {
    if (!H.promoActiva(item)) return 0;
    return Math.round(100 - (Number(item.precioPromocion) / Number(item.precio)) * 100);
  },
  // Etiquetas "nuevo" / "oferta" superpuestas (mismo estilo que las cards de producto)
  badgesHtml: item => {
    if (!item) return '';
    const promo = H.promoActiva(item);
    return `${promo ? '<span style="background:#c0392b;color:#fff;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 8px">oferta</span>' : ''}${item.esNuevo && !promo ? '<span style="background:#1a7a5e;color:#fff;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 8px">nuevo</span>' : ''}`;
  },
  // Precio con tachado + % de descuento cuando hay promoción activa
  precioHtml: (item, grande = false) => {
    const promo = H.promoActiva(item);
    if (promo) {
      const descuento = H.descuentoPct(item);
      return `
        <div style="display:flex;align-items:flex-end;gap:8px;flex-wrap:wrap">
          <div class="prod-price" style="color:#c0392b;font-size:${grande?'38px':'20px'};line-height:1">S/ ${Number(item.precioPromocion).toFixed(0)}</div>
          <div style="display:flex;flex-direction:column;align-items:flex-start">
            <span style="font-size:${grande?'12px':'10px'};background:#c0392b;color:#fff;padding:1px 6px;letter-spacing:1px;font-weight:600;margin-bottom:2px">-${descuento}%</span>
            <span style="font-size:${grande?'14px':'12px'};color:var(--t3);text-decoration:line-through;line-height:1">S/ ${Number(item.precio).toFixed(0)}</span>
          </div>
        </div>`;
    }
    return `<div class="prod-price" ${grande?'style="font-size:46px"':''}>S/ ${Number(item.precio).toFixed(0)}</div>`;
  },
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
