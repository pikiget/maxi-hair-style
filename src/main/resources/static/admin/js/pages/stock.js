const StockPage = {
  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="stats-grid" style="margin-bottom:20px">
        <div class="stat-card"><div class="stat-icon"><i class="fa-solid fa-clipboard-list"></i></div><div class="stat-num" id="stTotal">—</div><div class="stat-label">Total Productos</div></div>
        <div class="stat-card"><div class="stat-icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="stat-num" id="stBajo">—</div><div class="stat-label">Stock Bajo</div></div>
      </div>
      <div class="table-wrap">
        <div class="table-header"><h3>Inventario Completo</h3></div>
        <div class="table-scroll"><table><thead><tr><th>Producto</th><th>Categoría</th><th>Stock Actual</th><th>Stock Mínimo</th><th>Estado</th><th>Acción</th></tr></thead>
        <tbody id="stockTable"></tbody></table></div>
      </div>`;
    await StockPage.load();
  },

  async load() {
    try {
      const data = await ProductoService.listar('size=100');
      const list = data.content || data;
      const bajo = list.filter(p => p.stockActual <= p.stockMinimo);

      const elTotal = document.getElementById('stTotal');
      const elBajo  = document.getElementById('stBajo');
      const elTable = document.getElementById('stockTable');

      if (elTotal) elTotal.textContent = list.length;
      if (elBajo)  elBajo.textContent  = bajo.length;
      if (elTable) elTable.innerHTML   = list.map(p => `<tr>
        <td><strong>${H.escHtml(p.nombre)}</strong></td>
        <td>${H.escHtml(p.categoriaNombre||'—')}</td>
        <td><span class="stock-indicator ${H.stockClass(p.stockActual,p.stockMinimo)}"><span class="stock-dot"></span> ${p.stockActual} unidades</span></td>
        <td>${p.stockMinimo}</td>
        <td>${p.stockActual<=0
          ? '<span class="badge badge-cancelled">agotado</span>'
          : p.stockActual<=p.stockMinimo
            ? '<span class="badge badge-pending">bajo</span>'
            : '<span class="badge badge-completed">ok</span>'}</td>
        <td><button class="btn btn-sm btn-gold" onclick="StockPage.openAjuste(${p.id},'${H.escHtml(p.nombre)}',${p.stockActual})">ajustar stock</button></td>
      </tr>`).join('');
    } catch(e) { showToast(e.message, true); }
  },

  openAjuste(id, nombre, stockActual) {
    openModal('Ajustar Stock — ' + nombre, `
      <p style="font-size:13px;color:var(--t3);margin-bottom:16px">Stock actual: <strong style="color:var(--t1)">${stockActual} unidades</strong></p>
      <div class="form-group"><label class="form-label">Tipo de movimiento</label>
        <select class="form-select" id="ajTipo">
          <option value="ENTRADA">Entrada (agregar)</option>
          <option value="SALIDA">Salida (restar)</option>
          <option value="AJUSTE">Ajuste (valor exacto)</option>
        </select>
      </div>
      <div class="form-group"><label class="form-label">Cantidad</label>
        <input class="form-input" type="number" id="ajCant" min="1" value="1">
      </div>
      <div class="form-group"><label class="form-label">Motivo</label>
        <input class="form-input" id="ajMotivo" placeholder="Ej: Compra a proveedor, Venta directa...">
      </div>`,
      `<button class="btn btn-outline" onclick="closeModal()">cancelar</button>
       <button class="btn btn-gold" onclick="StockPage.saveAjuste(${id})">confirmar</button>`
    );
  },

  async saveAjuste(id) {
    const tipo     = document.getElementById('ajTipo').value;
    const cantidad = +document.getElementById('ajCant').value;
    const motivo   = document.getElementById('ajMotivo').value;
    try {
      await ProductoService.ajustarStock(id, { tipo, cantidad, motivo });
      closeModal();
      showToast('Stock actualizado');
      await StockPage.load();   // ← referencia directa, no this
    } catch(e) { showToast(e.message, true); }
  }
};