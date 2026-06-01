const ServiciosPage = {
  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="table-wrap">
        <div class="table-header"><h3>Servicios</h3>
          <div class="table-actions"><button class="btn btn-gold btn-sm" onclick="ServiciosPage.openForm()">+ nuevo servicio</button></div>
        </div>
        <div class="table-scroll"><table><thead><tr><th>Imagen</th><th>Nombre</th><th>Categoría</th><th>Duración</th><th>Precio</th><th>Etiquetas</th><th>Acciones</th></tr></thead>
        <tbody id="srvTable"></tbody></table></div>
      </div>`;
    this.load();
  },

  async load() {
    try {
      const list = await ServicioService.listar();
      document.getElementById('srvTable').innerHTML = list.length === 0
        ? '<tr><td colspan="6" class="table-empty">No hay servicios</td></tr>'
        : list.map(s => `<tr>
          <td>
            ${s.imagenUrl
              ? `<img src="${s.imagenUrl}" class="table-img">`
              : '<div class="table-img" style="display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-spa"></i></div>'}
          </td>
          <td><strong>${H.escHtml(s.nombre)}</strong><br><small style="color:var(--t3)">${H.escHtml(s.descripcion||'').substring(0,60)}</small></td>
          <td>${H.escHtml(s.categoriaNombre||'—')}</td>
          <td>${s.duracionMinutos} min</td>
          <td>${H.fPrecio(s.precio)}</td>
          <td style="white-space:nowrap">
            ${s.esNuevo     ? '<span class="badge badge-completed" style="margin:2px;background:#e8f8f5;color:#1a7a5e;border-color:#27ae60">nuevo</span>' : ''}
            ${s.esPromocion ? '<span class="badge badge-pending" style="margin:2px">promo</span>' : ''}
            ${!s.esNuevo&&!s.esPromocion ? '<span style="font-size:11px;color:var(--t4)">—</span>' : ''}
          </td>
          <td>
            <button class="btn btn-sm btn-outline" onclick="ServiciosPage.openForm(${s.id})">editar</button>
            <button class="btn btn-sm btn-danger" onclick="ServiciosPage.eliminar(${s.id})">eliminar</button>
          </td>
        </tr>`).join('');
    } catch(e) { showToast(e.message, true); }
  },

  async openForm(id) {
    let srv = {nombre:'',descripcion:'',duracionMinutos:'',precio:'',imagenUrl:'',categoriaId:''};
    if (id) { try { srv = await ServicioService.getById(id); } catch(e) { showToast(e.message,true); return; } }
    let cats = []; try { cats = await DashboardService.getCatServicios(); } catch {}

    openModal(id ? 'Editar Servicio' : 'Nuevo Servicio', `
      <div class="form-group">
        <label class="form-label">Imagen</label>
        <div class="img-upload" onclick="document.getElementById('srvFile').click()">
          <div class="icon"><i class="fa-solid fa-camera"></i></div><p>Click para subir imagen</p>
          <input type="file" id="srvFile" accept="image/*" style="display:none" onchange="ServiciosPage.uploadImg(this)">
        </div>
        ${srv.imagenUrl ? `<img src="${srv.imagenUrl}" class="img-preview" id="srvImgPreview">` : '<div id="srvImgPreview"></div>'}
        <input type="hidden" id="srvImgUrl" value="${srv.imagenUrl||''}">
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Nombre</label>
          <input class="form-input" id="sNombre" value="${H.escHtml(srv.nombre)}">
        </div>
        <div class="form-group">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
            <label class="form-label" style="margin-bottom:0">Categoría</label>
            <button type="button" onclick="ServiciosPage._toggleNewCat()" style="font-size:10px;color:var(--gold);background:none;border:none;cursor:pointer;letter-spacing:.5px;text-transform:uppercase;font-family:inherit;font-weight:600;padding:0;line-height:1">+ nueva categoría</button>
          </div>
          <select class="form-select" id="sCat">
            <option value="">Sin categoría</option>
            ${cats.map(c=>`<option value="${c.id}" ${c.id==srv.categoriaId?'selected':''}>${H.escHtml(c.nombre)}</option>`).join('')}
          </select>
          <div id="newCatRow" style="display:none;margin-top:8px;padding:12px;background:var(--cream);border:1px solid var(--pearl)">
            <label class="form-label">Nombre de la nueva categoría</label>
            <input class="form-input" id="newCatNombre" placeholder="Ej: Tratamientos faciales..." style="margin-bottom:8px">
            <button type="button" class="btn btn-sm btn-gold" onclick="ServiciosPage._crearCat()" style="width:100%">crear categoría</button>
          </div>
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Descripción</label>
        <textarea class="form-input" id="sDesc" rows="2">${H.escHtml(srv.descripcion||'')}</textarea>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Duración (min)</label>
          <input class="form-input" type="number" id="sDur" value="${srv.duracionMinutos}">
        </div>
        <div class="form-group">
          <label class="form-label">Precio (S/)</label>
          <input class="form-input" type="number" step="0.01" id="sPrecio" value="${srv.precio}">
        </div>
      </div>

      <!-- Novedad / Promoción -->
      <div style="border:1px solid var(--pearl);padding:14px;margin-top:8px">
        <div style="font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:var(--t3);margin-bottom:12px">✨ Novedad / Promoción</div>
        <label style="display:flex;align-items:center;gap:10px;cursor:pointer;margin-bottom:10px">
          <input type="checkbox" id="sEsNuevo" ${srv.esNuevo?'checked':''} style="width:15px;height:15px;accent-color:var(--gold);cursor:pointer">
          <span style="font-size:12px">🆕 <strong>Nuevo lanzamiento</strong> — aparecerá en la sección Novedades</span>
        </label>
        <label style="display:flex;align-items:center;gap:10px;cursor:pointer;margin-bottom:10px">
          <input type="checkbox" id="sEsPromocion" ${srv.esPromocion?'checked':''} style="width:15px;height:15px;accent-color:var(--gold);cursor:pointer"
            onchange="document.getElementById('promoFieldsSrv').style.display=this.checked?'':'none'">
          <span style="font-size:12px">🏷 <strong>En promoción</strong> — muestra precio especial</span>
        </label>
        <div id="promoFieldsSrv" style="${srv.esPromocion?'':'display:none'}">
          <div class="form-row" style="margin-top:4px">
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Precio promocional (S/)</label>
              <input class="form-input" type="number" step="0.01" min="0.01" id="sPrecioPromo"
                placeholder="0.00" value="${srv.precioPromocion||''}">
            </div>
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Vigente hasta</label>
              <input class="form-input" type="date" id="sPromoHasta" value="${srv.promoHasta||''}">
            </div>
          </div>
        </div>
      </div>`,
      `<button class="btn btn-outline" onclick="closeModal()">cancelar</button>
       <button class="btn btn-gold" onclick="ServiciosPage.save(${id||'null'})">guardar</button>`
    );
  },

  async uploadImg(input) {
    if (!input.files[0]) return;
    try {
      const r = await UploadService.upload(input.files[0], 'servicios');
      document.getElementById('srvImgUrl').value = r.data.url;
      document.getElementById('srvImgPreview').outerHTML = `<img src="${r.data.url}" class="img-preview" id="srvImgPreview">`;
      showToast('Imagen subida');
    } catch(e) { showToast(e.message, true); }
  },

  async save(id) {
    const body = {
      nombre:          document.getElementById('sNombre').value,
      descripcion:     document.getElementById('sDesc').value,
      duracionMinutos: +document.getElementById('sDur').value,
      precio:          +document.getElementById('sPrecio').value,
      imagenUrl:       document.getElementById('srvImgUrl').value,
      categoriaId:     document.getElementById('sCat').value || null,
      esNuevo:         document.getElementById('sEsNuevo')?.checked || false,
      esPromocion:     document.getElementById('sEsPromocion')?.checked || false,
      precioPromocion: document.getElementById('sPrecioPromo')?.value ? parseFloat(document.getElementById('sPrecioPromo').value) : null,
      promoHasta:      document.getElementById('sPromoHasta')?.value || null,
    };
    try {
      id ? await ServicioService.actualizar(id, body) : await ServicioService.crear(body);
      closeModal(); showToast(id ? 'Servicio actualizado' : 'Servicio creado'); this.load();
    } catch(e) { showToast(e.message, true); }
  },

  _toggleNewCat() {
    const row = document.getElementById('newCatRow');
    if (!row) return;
    const show = row.style.display === 'none';
    row.style.display = show ? 'block' : 'none';
    if (show) setTimeout(() => document.getElementById('newCatNombre')?.focus(), 50);
  },

  async _crearCat() {
    const input = document.getElementById('newCatNombre');
    const nombre = input?.value?.trim();
    if (!nombre) { showToast('Ingresa un nombre para la categoría', true); return; }
    try {
      await DashboardService.crearCatServicio({ nombre });
      const cats = await DashboardService.getCatServicios();
      const select = document.getElementById('sCat');
      if (select) {
        select.innerHTML = '<option value="">Sin categoría</option>' +
          cats.map(c => `<option value="${c.id}">${H.escHtml(c.nombre)}</option>`).join('');
        const created = cats.find(c => c.nombre === nombre);
        if (created) select.value = created.id;
      }
      document.getElementById('newCatRow').style.display = 'none';
      if (input) input.value = '';
      showToast('Categoría creada');
    } catch(e) { showToast(e.message, true); }
  },

  async eliminar(id) {
    if (!confirm('¿Eliminar este servicio?')) return;
    try { await ServicioService.eliminar(id); showToast('Servicio eliminado'); this.load(); }
    catch(e) { showToast(e.message, true); }
  }
};
