const PedidosPage = {

  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="table-wrap">
        <div class="table-header"><h3>Pedidos</h3></div>
        <div class="table-scroll">
          <table><thead><tr>
            <th>ID</th><th>Cliente</th><th>Subtotal</th><th>Descuento</th><th>Total</th>
            <th>Entrega</th><th>Método</th><th>Estado</th><th>Boleta</th><th>Fecha</th><th>Acciones</th>
          </tr></thead>
          <tbody id="pedTable"></tbody></table>
        </div>
      </div>`;
    this.load();
  },

  async load() {
    try {
      const data = await PedidoService.listar('size=50');
      const list = data.content || data;
      const tbody = document.getElementById('pedTable');
      if (!tbody) return;
      if (list.length === 0) {
        tbody.innerHTML = '<tr><td colspan="11" class="table-empty">No hay pedidos</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(p => this._rowHtml(p)).join('');
    } catch(e) { showToast(e.message, true); }
  },

  _rowHtml(p) {
    const descuento = parseFloat(p.descuento || 0);

    // ── Productos del pedido (sub-tabla) ──────────────────────────────────
    const detallesHtml = (p.detalles || []).length > 0
      ? (p.detalles || []).map(d => `
          <tr>
            <td style="padding:8px 14px;font-size:12px;color:var(--t1)">
              ${d.productoSku ? `<span style="font-family:monospace;font-size:10px;color:var(--t4);background:var(--cream);padding:1px 5px;border:1px solid var(--pearl);margin-right:6px">${H.escHtml(d.productoSku)}</span>` : ''}${H.escHtml(d.productoNombre)}</td>
            <td style="padding:8px 14px;font-size:12px;text-align:center;color:var(--t2)">${d.cantidad}</td>
            <td style="padding:8px 14px;font-size:12px;text-align:right;color:var(--t2)">${H.fPrecio(d.precioUnitario)}</td>
            <td style="padding:8px 14px;font-size:12px;text-align:right;font-weight:600;color:var(--t1)">${H.fPrecio(d.subtotal)}</td>
          </tr>`).join('')
      : '<tr><td colspan="4" style="padding:14px;text-align:center;font-size:12px;color:var(--t4)">Sin productos registrados</td></tr>';

    // ── Fila principal ────────────────────────────────────────────────────
    return `
      <tr class="ped-main-row">
        <td>
          <div style="display:flex;align-items:center;gap:8px">
            <button class="ped-toggle" onclick="PedidosPage.toggleDetail(${p.id})" title="Ver productos del pedido">
              <i class="fa-solid fa-chevron-right" id="ptoggle-${p.id}"></i>
            </button>
            <span style="font-weight:600;font-size:13px">#${p.id}</span>
          </div>
        </td>
        <td>
          <div style="font-size:13px;font-weight:500">${H.escHtml(p.clienteNombre||'—')}</div>
          ${p.clienteEmail ? `<div style="font-size:11px;color:var(--t3)">${H.escHtml(p.clienteEmail)}</div>` : ''}
        </td>
        <td style="font-size:13px">${H.fPrecio(p.subtotal)}</td>
        <td>
          ${descuento > 0
            ? `<div style="color:var(--success);font-size:12px;font-weight:600">-${H.fPrecio(descuento)}</div>
               ${p.cuponCodigo ? `<div style="font-size:10px;color:var(--t3);margin-top:2px"><i class="fa-solid fa-tag" style="font-size:9px"></i> ${H.escHtml(p.cuponCodigo)}</div>` : ''}`
            : `<span style="color:var(--t4);font-size:12px">—</span>`}
        </td>
        <td><strong style="font-size:13px">${H.fPrecio(p.total)}</strong></td>
        <td>
          ${p.tipoEntrega === 'RECOJO_TIENDA'
            ? `<span class="ped-entrega-badge" style="background:#1a7a5e"><i class="fa-solid fa-store"></i> Recojo</span>`
            : `<span class="ped-entrega-badge" style="background:var(--gold)"><i class="fa-solid fa-truck"></i> Delivery</span>`}
        </td>
        <td style="font-size:12px;color:var(--t2)">${H.escHtml(p.metodoPago||'—')}</td>
        <td><span class="badge ${H.estadoPedidoBadge(p.estado)}">${p.estado}</span></td>
        <td>${this._boletaCell(p)}</td>
        <td style="font-size:11px;color:var(--t3);white-space:nowrap">${H.fDateTime(p.createdAt)}</td>
        <td class="ped-actions">
          ${this._statusActions(p)}
          ${p.estado === 'PAGADO' ? `
            <button class="ped-action-btn" style="background:var(--cream);color:var(--t1);border:1px solid var(--pearl)"
              onclick="PedidosPage.openBoleta(${p.id},'${H.escHtml(p.boletaNumero||'')}','${H.escHtml(p.boletaUrl||'')}')">
              <i class="fa-solid fa-receipt" style="color:var(--gold)"></i>
              ${p.boletaNumero || p.boletaUrl ? 'Ver boleta' : 'Registrar boleta'}
            </button>` : ''}
        </td>
      </tr>

      <!-- ── Fila de detalle expandible ── -->
      <tr id="pdr-${p.id}" style="display:none">
        <td colspan="11" style="padding:0;background:var(--cream);border-bottom:2px solid var(--pearl)">
          <div style="padding:20px 28px 20px 48px">

            <div style="font-size:9px;letter-spacing:1.5px;text-transform:uppercase;color:var(--t3);font-weight:600;margin-bottom:12px">
              <i class="fa-solid fa-box-open" style="color:var(--gold);margin-right:6px"></i>Productos del pedido #${p.id}
            </div>

            <!-- Tabla de productos -->
            <table style="width:100%;max-width:640px;border-collapse:collapse;background:var(--white);border:1px solid var(--pearl)">
              <thead>
                <tr style="background:var(--ivory)">
                  <th style="padding:8px 14px;font-size:9px;letter-spacing:1.2px;text-transform:uppercase;color:var(--t3);font-weight:600;text-align:left">Producto</th>
                  <th style="padding:8px 14px;font-size:9px;letter-spacing:1.2px;text-transform:uppercase;color:var(--t3);font-weight:600;text-align:center">Cant.</th>
                  <th style="padding:8px 14px;font-size:9px;letter-spacing:1.2px;text-transform:uppercase;color:var(--t3);font-weight:600;text-align:right">P. Unit.</th>
                  <th style="padding:8px 14px;font-size:9px;letter-spacing:1.2px;text-transform:uppercase;color:var(--t3);font-weight:600;text-align:right">Subtotal</th>
                </tr>
              </thead>
              <tbody>${detallesHtml}</tbody>
            </table>

            <!-- Resumen financiero -->
            <div style="max-width:640px;margin-top:1px">
              <table style="width:100%;border-collapse:collapse;background:var(--white);border:1px solid var(--pearl);border-top:none">
                <tr>
                  <td style="padding:8px 14px;font-size:11px;color:var(--t3)">Subtotal</td>
                  <td style="padding:8px 14px;font-size:12px;text-align:right">${H.fPrecio(p.subtotal)}</td>
                </tr>
                ${descuento > 0 ? `
                <tr>
                  <td style="padding:4px 14px;font-size:11px;color:var(--success)">
                    Descuento${p.cuponCodigo ? ` — cupón <strong>${H.escHtml(p.cuponCodigo)}</strong>` : ''}
                  </td>
                  <td style="padding:4px 14px;font-size:12px;text-align:right;color:var(--success);font-weight:600">-${H.fPrecio(descuento)}</td>
                </tr>` : ''}
                <tr style="border-top:1px solid var(--pearl)">
                  <td style="padding:10px 14px;font-size:12px;font-weight:700;color:var(--t1)">Total</td>
                  <td style="padding:10px 14px;font-size:14px;font-weight:700;text-align:right;color:var(--t1)">${H.fPrecio(p.total)}</td>
                </tr>
              </table>
            </div>

            <!-- Dirección delivery -->
            ${p.tipoEntrega === 'DELIVERY' && p.direccionEntrega ? `
            <div style="margin-top:10px;font-size:11px;color:var(--t2);display:flex;align-items:flex-start;gap:6px">
              <i class="fa-solid fa-location-dot" style="color:var(--gold);margin-top:1px;flex-shrink:0"></i>
              <span><strong>Dirección de entrega:</strong> ${H.escHtml(p.direccionEntrega)}</span>
            </div>` : ''}

          </div>
        </td>
      </tr>`;
  },

  _statusActions(p) {
    if (p.estado === 'CANCELADO' || p.estado === 'ENTREGADO') return '';
    const next = {
      'PENDIENTE': [{ s:'PAGADO',    icon:'fa-check',     bg:'#1a7a5e', label:'Pagado'   },
                    { s:'CANCELADO', icon:'fa-xmark',     bg:'var(--danger)', label:'Cancelar' }],
      'PAGADO':    [{ s:'ENVIADO',   icon:'fa-truck',     bg:'var(--info)',   label:'Enviado'  },
                    { s:'CANCELADO', icon:'fa-xmark',     bg:'var(--danger)', label:'Cancelar' }],
      'ENVIADO':   [{ s:'ENTREGADO', icon:'fa-box-check', bg:'#1a7a5e', label:'Entregado' },
                    { s:'CANCELADO', icon:'fa-xmark',     bg:'var(--danger)', label:'Cancelar' }],
    };
    return (next[p.estado] || []).map(a => `
      <button class="ped-action-btn" style="background:${a.bg};color:#fff"
        onclick="PedidosPage.cambiar(${p.id},'${a.s}')">
        <i class="fa-solid ${a.icon}"></i> ${a.label}
      </button>`).join('');
  },

  toggleDetail(id) {
    const row  = document.getElementById('pdr-' + id);
    const icon = document.getElementById('ptoggle-' + id);
    if (!row) return;
    const open = row.style.display === 'none';
    row.style.display = open ? '' : 'none';
    if (icon) icon.style.transform = open ? 'rotate(90deg)' : 'rotate(0deg)';
  },

  // ── Celda de boleta ──────────────────────────────────────────────────────
  _boletaCell(p) {
    if (!p.boletaNumero && !p.boletaUrl) {
      return p.estado === 'PAGADO'
        ? '<span style="font-size:11px;color:var(--t4)">pendiente</span>'
        : '<span style="font-size:11px;color:var(--t4)">—</span>';
    }
    let html = '';
    if (p.boletaNumero) {
      html += `<div style="font-size:12px;font-weight:600;color:var(--gold)">#${H.escHtml(p.boletaNumero)}</div>`;
    }
    if (p.boletaUrl) {
      const isImg = /\.(png|jpe?g|webp|gif)(\?|$)/i.test(p.boletaUrl);
      html += `<button class="btn btn-sm" style="font-size:10px;padding:2px 8px;margin-top:2px"
        onclick="PedidosPage.verBoleta('${H.escHtml(p.boletaUrl)}','${isImg}')">
        <i class="fa-solid fa-${isImg ? 'image' : 'file-pdf'}"></i> ver
      </button>`;
    }
    return html;
  },

  // ── Cambiar estado ───────────────────────────────────────────────────────
  async cambiar(id, estado) {
    if (!estado) return;
    try {
      await PedidoService.cambiarEstado(id, estado);
      showToast('Estado actualizado');
      this.load();
    } catch(e) { showToast(e.message, true); }
  },

  // ── Boleta modal ─────────────────────────────────────────────────────────
  openBoleta(id, boletaNumero, boletaUrl) {
    openModal('Boleta del Pedido #' + id, `
      <div class="form-group">
        <label class="form-label">Número de boleta / factura</label>
        <input class="form-input" id="bNum" placeholder="Ej: B001-00012345" value="${boletaNumero}">
      </div>
      <div class="form-group">
        <label class="form-label">Archivo de boleta (PDF o imagen)</label>
        <div class="img-upload" onclick="document.getElementById('bFile').click()" style="margin-bottom:8px">
          <div class="icon"><i class="fa-solid fa-file-arrow-up"></i></div>
          <p>Click para subir PDF o imagen</p>
          <input type="file" id="bFile" accept="image/*,.pdf" style="display:none"
            onchange="PedidosPage._uploadBoletaFile(this)">
        </div>
        <input type="hidden" id="bUrl" value="${boletaUrl}">
        <div id="bPreview">${boletaUrl ? PedidosPage._previewBoleta(boletaUrl) : ''}</div>
      </div>`,
      `<button class="btn btn-outline" onclick="closeModal()">cancelar</button>
       <button class="btn btn-gold" onclick="PedidosPage.saveBoleta(${id})">guardar boleta</button>`
    );
  },

  _previewBoleta(url) {
    const isImg = /\.(png|jpe?g|webp|gif)(\?|$)/i.test(url);
    if (isImg) {
      return `<img src="${url}" style="max-width:100%;max-height:180px;object-fit:contain;border:1px solid var(--pearl);border-radius:4px;margin-top:4px">`;
    }
    return `
      <div style="margin-top:8px;border:1px solid var(--pearl);border-radius:4px;overflow:hidden">
        <embed src="${url}" type="application/pdf" style="width:100%;height:180px;display:block"
          onerror="this.style.display='none'">
        <div style="display:flex;align-items:center;gap:8px;padding:8px;background:var(--cream)">
          <i class="fa-solid fa-file-pdf" style="color:#e74c3c;font-size:16px"></i>
          <a href="${url}" target="_blank" style="color:var(--gold);font-size:11px;word-break:break-all">Ver PDF en nueva pestaña</a>
        </div>
      </div>`;
  },

  async _uploadBoletaFile(input) {
    if (!input.files[0]) return;
    try {
      const r = await UploadService.upload(input.files[0], 'boletas');
      const url = r.data.url;
      document.getElementById('bUrl').value = url;
      document.getElementById('bPreview').innerHTML = PedidosPage._previewBoleta(url);
      showToast('Archivo subido');
    } catch(e) { showToast(e.message, true); }
  },

  async saveBoleta(id) {
    const boletaNumero = document.getElementById('bNum').value.trim() || null;
    const boletaUrl    = document.getElementById('bUrl').value.trim() || null;
    if (!boletaNumero && !boletaUrl) {
      showToast('Ingresa un número de boleta o sube un archivo', true);
      return;
    }
    try {
      await PedidoService.actualizarBoleta(id, { boletaNumero, boletaUrl });
      closeModal();
      showToast('Boleta registrada');
      this.load();
    } catch(e) { showToast(e.message, true); }
  },

  verBoleta(url, isImg) {
    let content;
    if (isImg === 'true') {
      content = `<img src="${url}" style="max-width:100%;max-height:65vh;display:block;margin:0 auto;border-radius:4px">`;
    } else {
      content = `
        <embed src="${url}" type="application/pdf"
          style="width:100%;height:65vh;border:none;display:block"
          onerror="this.style.display='none';document.getElementById('pdfFallback').style.display='flex'">
        <div id="pdfFallback" style="display:none;flex-direction:column;align-items:center;justify-content:center;
          height:65vh;gap:16px;background:var(--cream);border:1px solid var(--pearl)">
          <i class="fa-solid fa-file-pdf" style="font-size:48px;color:#e74c3c"></i>
          <p style="font-size:13px;color:var(--t3);margin:0">No se puede previsualizar el PDF.</p>
          <a href="${url}" target="_blank" class="btn btn-gold">
            <i class="fa-solid fa-arrow-up-right-from-square"></i> abrir PDF
          </a>
        </div>`;
    }
    openModal('Boleta', content,
      `<a href="${url}" target="_blank" class="btn btn-outline">
         <i class="fa-solid fa-arrow-up-right-from-square"></i> abrir en nueva pestaña
       </a>
       <button class="btn btn-gold" onclick="closeModal()">cerrar</button>`
    );
  }
};
