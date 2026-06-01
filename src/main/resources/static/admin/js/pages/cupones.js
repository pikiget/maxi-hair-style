const CuponesPage = {
  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="table-wrap">
        <div class="table-header">
          <h3>Cupones de Descuento</h3>
          <div class="table-actions">
            <button class="btn btn-gold btn-sm" onclick="CuponesPage.openForm()">+ nuevo cupón</button>
          </div>
        </div>
        <div class="table-scroll">
          <table><thead><tr>
            <th>Código</th><th>Descripción</th><th>Tipo</th><th>Valor</th>
            <th>Mín. compra</th><th>Usos</th><th>Vigencia</th><th>Estado</th><th>Acciones</th>
          </tr></thead>
          <tbody id="cuponTable"></tbody></table>
        </div>
      </div>`;
    this.load();
  },

  async load() {
    try {
      const list = await CuponService.listar();
      const tbody = document.getElementById('cuponTable');
      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="9" class="table-empty">No hay cupones</td></tr>';
        return;
      }
      tbody.innerHTML = list.map(c => `<tr>
        <td><code style="background:var(--surface2);padding:3px 8px;border-radius:4px;font-weight:700;letter-spacing:1px">${H.escHtml(c.codigo)}</code></td>
        <td>${H.escHtml(c.descripcion || '—')}</td>
        <td>${c.tipo === 'PORCENTAJE' ? '<span class="badge badge-pending">%</span>' : '<span class="badge badge-confirmed">S/</span>'}</td>
        <td><strong>${c.tipo === 'PORCENTAJE' ? c.valor + '%' : 'S/ ' + Number(c.valor).toFixed(2)}</strong></td>
        <td>S/ ${Number(c.minimoCompra).toFixed(2)}</td>
        <td>${c.usoLimite === 0 ? '∞' : c.usoActual + ' / ' + c.usoLimite}</td>
        <td style="font-size:11px">
          ${c.fechaInicio ? H.fFecha(c.fechaInicio) : '—'} → ${c.fechaFin ? H.fFecha(c.fechaFin) : '∞'}
          ${c.vigente ? '<br><span class="badge badge-completed" style="font-size:9px">vigente</span>' : '<br><span class="badge badge-cancelled" style="font-size:9px">expirado</span>'}
        </td>
        <td>${c.activo ? '<span class="badge badge-completed">activo</span>' : '<span class="badge badge-cancelled">inactivo</span>'}</td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="CuponesPage.openForm(${c.id})">editar</button>
          <button class="btn btn-sm btn-outline" onclick="CuponesPage.toggle(${c.id})">${c.activo ? 'desactivar' : 'activar'}</button>
          <button class="btn btn-sm btn-danger" onclick="CuponesPage.eliminar(${c.id})">eliminar</button>
        </td>
      </tr>`).join('');
    } catch(e) { showToast(e.message, true); }
  },

  async openForm(id) {
    let c = { codigo:'', descripcion:'', tipo:'PORCENTAJE', valor:'', minimoCompra:0, maximoDescuento:'', usoLimite:1, activo:true, fechaInicio:'', fechaFin:'' };
    if (id) { try { c = await CuponService.getById(id); } catch(e) { showToast(e.message, true); return; } }
    const title = id ? 'Editar Cupón' : 'Nuevo Cupón';
    openModal(title, `
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Código</label>
          <input class="form-input" id="fCodigo" value="${H.escHtml(c.codigo)}" placeholder="Ej: BIENVENIDA10" style="text-transform:uppercase">
        </div>
        <div class="form-group">
          <label class="form-label">Tipo</label>
          <select class="form-select" id="fTipo">
            <option value="PORCENTAJE" ${c.tipo==='PORCENTAJE'?'selected':''}>Porcentaje (%)</option>
            <option value="MONTO_FIJO" ${c.tipo==='MONTO_FIJO'?'selected':''}>Monto fijo (S/)</option>
          </select>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Descripción</label>
        <input class="form-input" id="fDesc" value="${H.escHtml(c.descripcion||'')}">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Valor</label>
          <input class="form-input" type="number" step="0.01" id="fValor" value="${c.valor}" placeholder="Ej: 10">
        </div>
        <div class="form-group">
          <label class="form-label">Mínimo de compra (S/)</label>
          <input class="form-input" type="number" step="0.01" id="fMinimo" value="${c.minimoCompra||0}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Tope máx. descuento (S/, opcional)</label>
          <input class="form-input" type="number" step="0.01" id="fMaxDesc" value="${c.maximoDescuento||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Límite de usos (0 = ilimitado)</label>
          <input class="form-input" type="number" id="fUsoLimite" value="${c.usoLimite||1}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Fecha inicio</label>
          <input class="form-input" type="date" id="fFechaIni" value="${c.fechaInicio||''}">
        </div>
        <div class="form-group">
          <label class="form-label">Fecha fin</label>
          <input class="form-input" type="date" id="fFechaFin" value="${c.fechaFin||''}">
        </div>
      </div>
      <div class="form-group" style="display:flex;align-items:center;gap:12px;margin-top:4px">
        <input type="checkbox" id="fActivo" ${c.activo?'checked':''} style="width:18px;height:18px;cursor:pointer">
        <label for="fActivo" class="form-label" style="margin:0;cursor:pointer">Cupón activo</label>
      </div>`,
      `<button class="btn btn-outline" onclick="closeModal()">cancelar</button>
       <button class="btn btn-gold" onclick="CuponesPage.save(${id||'null'})">guardar</button>`
    );
  },

  async save(id) {
    const body = {
      codigo:          document.getElementById('fCodigo').value.trim().toUpperCase(),
      descripcion:     document.getElementById('fDesc').value,
      tipo:            document.getElementById('fTipo').value,
      valor:           parseFloat(document.getElementById('fValor').value),
      minimoCompra:    parseFloat(document.getElementById('fMinimo').value) || 0,
      maximoDescuento: document.getElementById('fMaxDesc').value ? parseFloat(document.getElementById('fMaxDesc').value) : null,
      usoLimite:       parseInt(document.getElementById('fUsoLimite').value) || 1,
      activo:          document.getElementById('fActivo').checked,
      fechaInicio:     document.getElementById('fFechaIni').value || null,
      fechaFin:        document.getElementById('fFechaFin').value || null,
    };
    if (!body.codigo) { showToast('El código es obligatorio', true); return; }
    if (!body.valor || body.valor <= 0) { showToast('El valor debe ser mayor a 0', true); return; }
    try {
      if (id) await CuponService.actualizar(id, body);
      else    await CuponService.crear(body);
      closeModal();
      showToast(id ? 'Cupón actualizado' : 'Cupón creado');
      this.load();
    } catch(e) { showToast(e.message, true); }
  },

  async toggle(id) {
    try { await CuponService.toggle(id); this.load(); }
    catch(e) { showToast(e.message, true); }
  },

  async eliminar(id) {
    if (!confirm('¿Eliminar este cupón? Esta acción no se puede deshacer.')) return;
    try { await CuponService.eliminar(id); showToast('Cupón eliminado'); this.load(); }
    catch(e) { showToast(e.message, true); }
  }
};
