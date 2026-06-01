const TicketsPage = {
  _filtro: '',

  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="table-wrap">
        <div class="table-header">
          <h3>Tickets de Atención</h3>
          <div class="table-actions">
            <select class="form-select" style="width:auto;font-size:12px" id="ticketFiltro" onchange="TicketsPage.filtrar(this.value)">
              <option value="">Todos</option>
              <option value="ABIERTO">Abiertos</option>
              <option value="EN_PROCESO">En proceso</option>
              <option value="CERRADO">Cerrados</option>
              <option value="ANULADO">Anulados</option>
            </select>
            <input class="search-input" placeholder="Buscar por código..." id="ticketSearch"
              onkeyup="TicketsPage.buscarPorCodigo()">
          </div>
        </div>
        <div class="table-scroll">
          <table><thead><tr>
            <th>Código</th><th>Cliente</th><th>Especialista</th><th>Fecha cita</th>
            <th>Servicios</th><th>Estado</th><th>Monto</th><th>Pedido</th><th>Acciones</th>
          </tr></thead>
          <tbody id="ticketTable"></tbody></table>
        </div>
      </div>`;
    this.load();
  },

  async load(estado) {
    try {
      const list = await TicketService.listar(estado || this._filtro || '');
      this.renderTable(list);
    } catch(e) { showToast(e.message, true); }
  },

  renderTable(list) {
    const tbody = document.getElementById('ticketTable');
    if (!list.length) {
      tbody.innerHTML = '<tr><td colspan="9" class="table-empty">No hay tickets</td></tr>';
      return;
    }
    tbody.innerHTML = list.map(t => `<tr>
      <td>
        <code style="background:var(--surface2);padding:3px 8px;border-radius:4px;font-size:11px;font-weight:700">${H.escHtml(t.codigo)}</code>
      </td>
      <td>${H.escHtml(t.clienteNombre)}</td>
      <td>${H.escHtml(t.especialistaNombre)}</td>
      <td style="font-size:12px">${H.fFecha(t.fechaCita)}<br><small style="color:var(--t3)">${H.fHora(t.horaInicio)}</small></td>
      <td>
        <div style="display:flex;align-items:center;gap:6px">
          <span style="font-weight:700;color:${t.serviciosCompletados===t.totalServicios?'#27ae60':'var(--t2)'}">
            ${t.serviciosCompletados}/${t.totalServicios}
          </span>
          <div style="width:60px;height:6px;background:var(--pearl);border-radius:3px;overflow:hidden">
            <div style="height:100%;width:${t.totalServicios?Math.round(t.serviciosCompletados/t.totalServicios*100):0}%;background:${t.serviciosCompletados===t.totalServicios?'#27ae60':'var(--gold)'};transition:width .3s"></div>
          </div>
        </div>
      </td>
      <td>
        <select class="form-select" style="width:auto;padding:5px 8px;font-size:10px" onchange="TicketsPage.cambiarEstado(${t.id},this.value)">
          <option value="ABIERTO"     ${t.estado==='ABIERTO'    ?'selected':''}>🟡 Abierto</option>
          <option value="EN_PROCESO"  ${t.estado==='EN_PROCESO' ?'selected':''}>🔵 En proceso</option>
          <option value="CERRADO"     ${t.estado==='CERRADO'    ?'selected':''}>🟢 Cerrado</option>
          <option value="ANULADO"     ${t.estado==='ANULADO'    ?'selected':''}>🔴 Anulado</option>
        </select>
      </td>
      <td>${t.montoCobrado ? H.fPrecio(t.montoCobrado) : '<span style="color:var(--t4)">—</span>'}</td>
      <td>${t.pedidoId ? `<span class="badge badge-confirmed">#${t.pedidoId}</span>` : '<span style="color:var(--t4)">—</span>'}</td>
      <td>
        <button class="btn btn-sm btn-outline" onclick="TicketsPage.openDetalle(${t.id})">ver detalle</button>
      </td>
    </tr>`).join('');
  },

  filtrar(estado) {
    this._filtro = estado;
    this.load(estado);
  },

  buscarPorCodigo() {
    clearTimeout(this._st);
    this._st = setTimeout(async () => {
      const q = document.getElementById('ticketSearch').value.trim();
      if (!q) { this.load(); return; }
      try {
        const t = await TicketService.getByCodigo(q);
        this.renderTable([t]);
      } catch { this.renderTable([]); }
    }, 500);
  },

  async cambiarEstado(id, estado) {
    try { await TicketService.cambiarEstado(id, estado); showToast('Estado actualizado'); this.load(); }
    catch(e) { showToast(e.message, true); }
  },

  async openDetalle(id) {
    let t;
    try { t = await TicketService.getById(id); } catch(e) { showToast(e.message, true); return; }

    // Obtener servicios disponibles para agregar
    let todosServicios = [];
    try { const r = await API.get('/api/v1/servicios?size=100'); todosServicios = r.content || r; } catch {}

    const serviciosCheckboxes = t.servicios.map(ts => `
      <div style="display:flex;align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid var(--pearl)">
        <input type="checkbox" id="ts_${ts.id}" ${ts.completado?'checked':''}
          onchange="TicketsPage.toggleServicio(${t.id},${ts.id},this.checked)"
          style="width:18px;height:18px;margin-top:2px;cursor:pointer;accent-color:var(--gold)">
        <div style="flex:1">
          <label for="ts_${ts.id}" style="font-weight:600;cursor:pointer">${H.escHtml(ts.servicioNombre)}</label>
          ${ts.notas ? `<div style="font-size:11px;color:var(--t3)">${H.escHtml(ts.notas)}</div>` : ''}
        </div>
        <span class="badge ${ts.completado?'badge-completed':'badge-pending'}">${ts.completado?'realizado':'pendiente'}</span>
      </div>`).join('');

    const serviciosDisp = todosServicios.filter(s => !t.servicios.find(ts => ts.servicioId === s.id));

    openModal(`Ticket ${t.codigo}`, `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;font-size:12px">
        <div><span style="color:var(--t3)">Cliente:</span> <strong>${H.escHtml(t.clienteNombre)}</strong></div>
        <div><span style="color:var(--t3)">Especialista:</span> <strong>${H.escHtml(t.especialistaNombre)}</strong></div>
        <div><span style="color:var(--t3)">Fecha:</span> <strong>${H.fFecha(t.fechaCita)} ${H.fHora(t.horaInicio)}</strong></div>
        <div><span style="color:var(--t3)">Pedido vinculado:</span> <strong>${t.pedidoId ? '#'+t.pedidoId : '—'}</strong></div>
      </div>

      <div style="font-weight:700;margin-bottom:8px">Servicios (${t.serviciosCompletados}/${t.totalServicios} realizados)</div>
      <div id="ticketServicios">${serviciosCheckboxes || '<p style="color:var(--t3);font-size:12px">Sin servicios registrados</p>'}</div>

      ${serviciosDisp.length ? `
      <div style="margin-top:14px">
        <div style="font-weight:700;margin-bottom:8px;font-size:13px">Agregar servicio adicional</div>
        <div style="display:flex;gap:8px">
          <select class="form-select" id="nuevoServicio" style="flex:1">
            <option value="">Seleccionar...</option>
            ${serviciosDisp.map(s => `<option value="${s.id}">${H.escHtml(s.nombre)}</option>`).join('')}
          </select>
          <button class="btn btn-outline btn-sm" onclick="TicketsPage.agregarServicio(${t.id})">+ agregar</button>
        </div>
      </div>` : ''}

      <div style="margin-top:16px;display:grid;grid-template-columns:1fr 1fr;gap:12px">
        <div class="form-group">
          <label class="form-label">Monto cobrado (S/)</label>
          <input class="form-input" type="number" step="0.01" id="tMonto" value="${t.montoCobrado||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Vincular pedido ID</label>
          <input class="form-input" type="number" id="tPedidoId" value="${t.pedidoId||''}" placeholder="ID del pedido">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Notas internas</label>
        <textarea class="form-input" id="tNotas" rows="2">${H.escHtml(t.notas||'')}</textarea>
      </div>`,
      `<button class="btn btn-outline" onclick="closeModal()">cerrar</button>
       <button class="btn btn-gold" onclick="TicketsPage.guardarDetalle(${t.id})">guardar cambios</button>`
    );
  },

  async toggleServicio(ticketId, tsId, val) {
    try { await TicketService.toggleServicio(ticketId, tsId, val); showToast('Actualizado'); }
    catch(e) { showToast(e.message, true); }
  },

  async agregarServicio(ticketId) {
    const srvId = document.getElementById('nuevoServicio').value;
    if (!srvId) { showToast('Selecciona un servicio', true); return; }
    try {
      await TicketService.agregarServicio(ticketId, srvId);
      showToast('Servicio agregado');
      closeModal();
      this.openDetalle(ticketId);
    } catch(e) { showToast(e.message, true); }
  },

  async guardarDetalle(id) {
    const monto    = document.getElementById('tMonto').value;
    const notas    = document.getElementById('tNotas').value;
    const pedidoId = document.getElementById('tPedidoId').value;
    try {
      if (monto) await TicketService.actualizarMonto(id, { monto: parseFloat(monto), notas });
      if (pedidoId) await TicketService.vincularPedido(id, pedidoId);
      closeModal();
      showToast('Ticket guardado');
      this.load();
    } catch(e) { showToast(e.message, true); }
  }
};
