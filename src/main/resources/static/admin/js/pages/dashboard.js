const DashboardPage = {
  async render() {
    document.getElementById('pageContent').innerHTML = '<div class="stats-grid" id="statsGrid"></div><div id="stockAlerts"></div>';
    try {
      const s = await DashboardService.getStats();
      const items = [
        {icon:'<i class="fa-solid fa-user"></i>',num:s.totalUsuarios,label:'Usuarios'},
        {icon:'<i class="fa-solid fa-pump-soap"></i>',num:s.totalProductos,label:'Productos'},
        {icon:'<i class="fa-solid fa-wand-magic-sparkles"></i>',num:s.totalServicios,label:'Servicios'},
        {icon:'<i class="fa-solid fa-calendar-days"></i>',num:s.totalCitas,label:'Citas'},
        {icon:'<i class="fa-solid fa-box"></i>',num:s.totalPedidos,label:'Pedidos'},
        {icon:'<i class="fa-solid fa-user-nurse"></i>',num:s.totalEspecialistas,label:'Especialistas'},
        {icon:'<i class="fa-solid fa-triangle-exclamation"></i>',num:s.productosStockBajo,label:'Stock Bajo'},
      ];
      document.getElementById('statsGrid').innerHTML = items.map(i => `
        <div class="stat-card">
          <div class="stat-icon">${i.icon}</div>
          <div class="stat-num">${i.num}</div>
          <div class="stat-label">${i.label}</div>
        </div>`).join('');

      // Stock bajo alerts
      const bajo = await ProductoService.stockBajo();
      if (bajo.length > 0) {
        document.getElementById('stockAlerts').innerHTML = `
          <div class="table-wrap">
            <div class="table-header"><h3><i class="fa-solid fa-triangle-exclamation"></i> Alertas de Stock Bajo</h3></div>
            <div class="table-scroll"><table><thead><tr><th>Producto</th><th>Stock Actual</th><th>Stock Mínimo</th><th>Acción</th></tr></thead>
            <tbody>${bajo.map(p => `<tr>
              <td><strong>${H.escHtml(p.nombre)}</strong></td>
              <td><span class="stock-indicator ${H.stockClass(p.stockActual,p.stockMinimo)}"><span class="stock-dot"></span>${p.stockActual}</span></td>
              <td>${p.stockMinimo}</td>
              <td><button class="btn btn-sm btn-gold" onclick="StockPage.openAjuste(${p.id},'${H.escHtml(p.nombre)}',${p.stockActual})">ajustar</button></td>
            </tr>`).join('')}</tbody></table></div>
          </div>`;
      }
    } catch(e) { showToast(e.message, true); }
  }
};
