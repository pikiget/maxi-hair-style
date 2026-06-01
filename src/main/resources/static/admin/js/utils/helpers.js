const H = {
  fPrecio: (p) => `S/ ${Number(p).toFixed(2)}`,
  fFecha: (f) => f ? new Date(f+'T00:00:00').toLocaleDateString('es-PE',{day:'2-digit',month:'short',year:'numeric'}) : '—',
  fHora: (h) => { if(!h)return '—'; const[hr,m]=h.split(':'); const n=+hr; return `${n%12||12}:${m} ${n>=12?'PM':'AM'}`; },
  fDateTime: (d) => d ? new Date(d).toLocaleDateString('es-PE',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}) : '—',
  escHtml: (s) => s ? String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;') : '',
  estadoCitaBadge: (e) => ({PENDIENTE:'badge-pending',CONFIRMADA:'badge-confirmed',EN_PROCESO:'badge-process',COMPLETADA:'badge-completed',CANCELADA:'badge-cancelled'})[e]||'',
  estadoPedidoBadge: (e) => ({PENDIENTE:'badge-pending',PAGADO:'badge-confirmed',ENVIADO:'badge-process',ENTREGADO:'badge-completed',CANCELADO:'badge-cancelled'})[e]||'',
  stockClass: (actual, min) => actual<=0?'stock-out':actual<=min?'stock-low':'stock-ok',
};

function showToast(msg, isError=false) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = 'toast show' + (isError ? ' error' : '');
  setTimeout(() => t.className = 'toast', 2500);
}

function openModal(title, bodyHtml, footerHtml='') {
  document.getElementById('modalTitle').textContent = title;
  document.getElementById('modalBody').innerHTML = bodyHtml;
  document.getElementById('modalFooter').innerHTML = footerHtml;
  document.getElementById('modal').classList.add('open');
}

function closeModal() { document.getElementById('modal').classList.remove('open'); }
