const ProductosPage = {
  _allCats: [],
  _catFiltro: '',
  _tipoFiltro: 'todos',

  async render() {
    let cats = [];
    try { cats = await DashboardService.getCatProductos(); } catch {}
    ProductosPage._allCats = cats;
    const padres = cats.filter(c => !c.padre);

    document.getElementById('pageContent').innerHTML = `
      <div class="table-wrap">
        <div class="table-header">
          <h3>Productos</h3>
          <div class="table-actions">
            <button class="btn btn-gold btn-sm" onclick="ProductosPage.openForm()">+ nuevo producto</button>
          </div>
        </div>

        <!-- Barra de filtros -->
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;padding:14px 20px;border-bottom:1px solid var(--border);background:var(--bg)">
          <!-- Buscador nombre -->
          <div style="position:relative;flex:1;min-width:180px;max-width:280px">
            <i class="fa-solid fa-magnifying-glass" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--t4);font-size:11px;pointer-events:none"></i>
            <input class="search-input" placeholder="Buscar por nombre..." id="prodSearch"
              style="padding-left:30px;width:100%" onkeyup="ProductosPage.search()">
          </div>

          <!-- Filtro categoría -->
          <select id="prodCatFilter" class="form-select" style="flex:1;min-width:150px;max-width:200px;font-size:12px"
            onchange="ProductosPage._catFiltro=this.value;ProductosPage._aplicarFiltros()">
            <option value="">Todas las categorías</option>
            ${padres.map(c => `<option value="${c.id}">${H.escHtml(c.nombre)}</option>`).join('')}
          </select>

          <!-- Chips tipo -->
          <div style="display:flex;gap:6px;flex-wrap:wrap" id="tipoChips">
            ${['todos','combo','promo','nuevo'].map(t => `
              <button onclick="ProductosPage._setTipo('${t}')" id="chip-${t}"
                class="btn btn-sm ${t==='todos'?'btn-gold':'btn-outline'}"
                style="font-size:10px;letter-spacing:.8px;padding:4px 12px">
                ${t==='todos'?'Todos':t==='combo'?'Combo':t==='promo'?'Promoción':'Nuevo'}
              </button>`).join('')}
          </div>

          <!-- Limpiar filtros -->
          <button class="btn btn-sm btn-outline" style="font-size:10px;color:var(--t3)"
            onclick="ProductosPage._limpiarFiltros()">✕ limpiar</button>
        </div>

        <div class="table-scroll"><table><thead><tr><th>Img</th><th>SKU</th><th>Nombre</th><th>Marca</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Tipo</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody id="prodTable"></tbody></table></div>
      </div>`;
    this._aplicarFiltros();
  },

  _setTipo(tipo) {
    this._tipoFiltro = tipo;
    document.querySelectorAll('#tipoChips button').forEach(b => {
      const t = b.id.replace('chip-','');
      b.className = `btn btn-sm ${t===tipo?'btn-gold':'btn-outline'}`;
      b.style.cssText = 'font-size:10px;letter-spacing:.8px;padding:4px 12px';
    });
    this._aplicarFiltros();
  },

  _limpiarFiltros() {
    this._catFiltro  = '';
    this._tipoFiltro = 'todos';
    const s = document.getElementById('prodSearch');    if(s) s.value = '';
    const c = document.getElementById('prodCatFilter'); if(c) c.value = '';
    this._setTipo('todos');
  },

  search() {
    clearTimeout(this._st);
    this._st = setTimeout(() => this._aplicarFiltros(), 350);
  },

  async _aplicarFiltros() {
    try {
      let params = 'size=100';
      const nombre = (document.getElementById('prodSearch')?.value || '').trim();
      if (nombre)           params += `&nombre=${encodeURIComponent(nombre)}`;
      if (this._catFiltro)  params += `&categoriaId=${this._catFiltro}`;
      const data = await ProductoService.listar(params);
      let list = data.content || data;
      if      (this._tipoFiltro === 'combo') list = list.filter(p => p.esCombo);
      else if (this._tipoFiltro === 'promo') list = list.filter(p => p.esPromocion);
      else if (this._tipoFiltro === 'nuevo') list = list.filter(p => p.esNuevo);
      this._renderTable(list);
    } catch(e) { showToast(e.message, true); }
  },

  _renderTable(list) {
    document.getElementById('prodTable').innerHTML = list.length === 0
      ? '<tr><td colspan="10" class="table-empty">No hay productos con estos filtros</td></tr>'
      : list.map(p => `<tr>
          <td>${p.imagenUrl
            ? `<img src="${p.imagenUrl}" class="table-img">`
            : '<div class="table-img" style="display:flex;align-items:center;justify-content:center"><i class="fa-solid fa-pump-soap"></i></div>'}</td>
          <td><span style="font-family:monospace;font-size:11px;color:var(--t3)">${H.escHtml(p.sku||'—')}</span></td>
          <td><strong>${H.escHtml(p.nombre)}</strong><br><small style="color:var(--t3)">${H.escHtml(p.descripcion||'').substring(0,50)}</small></td>
          <td>${H.escHtml(p.marca||'—')}</td>
          <td>${H.escHtml(p.categoriaNombre||'—')}</td>
          <td>${H.fPrecio(p.precio)}</td>
          <td><span class="stock-indicator ${H.stockClass(p.stockActual,p.stockMinimo)}"><span class="stock-dot"></span>${p.stockActual}</span></td>
          <td style="white-space:nowrap">
            ${p.esCombo    ? '<span class="badge badge-process" style="margin:2px">combo</span>' : ''}
            ${p.esNuevo    ? '<span class="badge badge-completed" style="margin:2px;background:#e8f8f5;color:#1a7a5e;border-color:#27ae60">nuevo</span>' : ''}
            ${p.esPromocion? '<span class="badge badge-pending" style="margin:2px">promo</span>' : ''}
            ${!p.esCombo&&!p.esNuevo&&!p.esPromocion ? '<span style="font-size:11px;color:var(--t4)">—</span>' : ''}
          </td>
          <td>${p.activo
            ? '<span class="badge badge-completed">activo</span>'
            : '<span class="badge badge-cancelled">inactivo</span>'}</td>
          <td>
            <button class="btn btn-sm btn-outline" onclick="ProductosPage.openForm(${p.id})">editar</button>
            <button class="btn btn-sm btn-danger" onclick="ProductosPage.eliminar(${p.id})">eliminar</button>
          </td>
        </tr>`).join('');
  },

  async load() { await this._aplicarFiltros(); },

  // ─── FORM ────────────────────────────────────────────────────────────────────

  async openForm(id) {
    let prod = { nombre:'', marca:'', descripcion:'', precio:'', stockActual:0, stockMinimo:5, imagenUrl:'', imagenPosicion:'50% 50%', categoriaId:'' };
    if (id) {
      try { prod = await ProductoService.getById(id); }
      catch(e) { showToast(e.message, true); return; }
    }

    // Parsear ficha técnica existente
    let fichaData = { cols: 1, rows: [] };
    if (prod.fichaTecnica) {
      try {
        const f = JSON.parse(prod.fichaTecnica);
        fichaData = { cols: f.cols || 1, rows: Array.isArray(f.rows) ? f.rows : [] };
      } catch { fichaData = { cols: 1, rows: [] }; }
    }

    let allCats = [];
    try { allCats = await DashboardService.getCatProductos(); } catch {}
    ProductosPage._allCats = allCats;

    const parents  = allCats.filter(c => !c.padre);
    const children = allCats.filter(c => !!c.padre);

    // Resolver qué padre / subcategoria estaban seleccionados
    let selectedPadreId = '';
    let selectedSubId   = '';
    if (prod.categoriaId) {
      const cat = allCats.find(c => c.id == prod.categoriaId);
      if (cat) {
        if (cat.padre) { selectedPadreId = String(cat.padre.id); selectedSubId = String(cat.id); }
        else            { selectedPadreId = String(cat.id); }
      }
    }

    const subCatsForSelected = children.filter(c => c.padre && String(c.padre.id) === selectedPadreId);
    const showSub    = selectedPadreId && subCatsForSelected.length > 0;
    const subOptsHtml = subCatsForSelected
      .map(c => `<option value="${c.id}" ${String(c.id)===selectedSubId?'selected':''}>${H.escHtml(c.nombre)}</option>`)
      .join('');

    const title = id ? 'Editar Producto' : 'Nuevo Producto';

    openModal(title, `
      <div class="form-group">
        <label class="form-label">Imagen</label>
        ${prod.imagenUrl ? '' : `
        <div class="img-upload" id="prodUploadZone" onclick="document.getElementById('prodFile').click()">
          <div class="icon"><i class="fa-solid fa-camera"></i></div>
          <p>Click para subir imagen</p>
        </div>`}
        <input type="file" id="prodFile" accept="image/*" style="display:none" onchange="ProductosPage.uploadImg(this)">
        <input type="hidden" id="prodImgUrl" value="${prod.imagenUrl||''}">
        <input type="hidden" id="prodImgPos" value="${prod.imagenPosicion||'50% 50%'}">

        <!-- Focal point picker (visible cuando hay imagen) -->
        <div id="focalWrap" style="${prod.imagenUrl ? '' : 'display:none'}">
          <div style="font-size:9px;font-weight:600;color:var(--t3);letter-spacing:1.2px;text-transform:uppercase;margin:10px 0 8px">
            📍 Click en la imagen para elegir el punto focal
          </div>

          <!-- Layout: imagen izquierda | previews derecha -->
          <div style="display:flex;gap:14px;align-items:flex-start">

            <!-- Columna izquierda: imagen con crosshair -->
            <div style="flex:1;min-width:0">
              <div id="focalBox" style="position:relative;width:100%;overflow:hidden;cursor:crosshair;border:2px solid var(--gold-b);background:var(--cream)"
                onclick="ProductosPage.setFocal(event, this)">
                <img id="focalImg" src="${prod.imagenUrl||''}" style="width:100%;height:auto;display:block;pointer-events:none">
                <!-- Líneas de guía -->
                <div style="position:absolute;inset:0;pointer-events:none">
                  <div style="position:absolute;top:33.3%;left:0;right:0;height:1px;background:rgba(255,255,255,.25)"></div>
                  <div style="position:absolute;top:66.6%;left:0;right:0;height:1px;background:rgba(255,255,255,.25)"></div>
                  <div style="position:absolute;left:33.3%;top:0;bottom:0;width:1px;background:rgba(255,255,255,.25)"></div>
                  <div style="position:absolute;left:66.6%;top:0;bottom:0;width:1px;background:rgba(255,255,255,.25)"></div>
                </div>
                <!-- Punto focal -->
                <div id="focalDot" style="position:absolute;width:22px;height:22px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px var(--gold),0 2px 10px rgba(0,0,0,.6);transform:translate(-50%,-50%);pointer-events:none;left:${prod.imagenPosicion ? prod.imagenPosicion.split(' ')[0] : '50%'};top:${prod.imagenPosicion ? prod.imagenPosicion.split(' ')[1] : '50%'}"></div>
              </div>
              <button type="button" class="btn btn-sm btn-outline" style="margin-top:6px;font-size:10px;width:100%" onclick="document.getElementById('prodFile').click()">
                <i class="fa-solid fa-arrows-rotate"></i> cambiar imagen
              </button>
            </div>

            <!-- Columna derecha: previews en vivo -->
            <div style="flex-shrink:0;display:flex;flex-direction:column;gap:10px">
              <div style="font-size:9px;font-weight:600;color:var(--t3);letter-spacing:1.2px;text-transform:uppercase;margin-bottom:2px">Vista previa</div>

              <!-- Tarjeta cuadrada -->
              <div>
                <div style="font-size:9px;color:var(--t4);margin-bottom:3px">Tarjeta tienda</div>
                <div style="width:140px;height:140px;overflow:hidden;border:1px solid var(--pearl)">
                  <img id="prevCard" src="${prod.imagenUrl||''}"
                    style="width:100%;height:100%;object-fit:cover;object-position:${prod.imagenPosicion||'50% 50%'}">
                </div>
              </div>

              <!-- Tarjeta alta -->
              <div>
                <div style="font-size:9px;color:var(--t4);margin-bottom:3px">Tarjeta alta</div>
                <div style="width:140px;height:200px;overflow:hidden;border:1px solid var(--pearl)">
                  <img id="prevTall" src="${prod.imagenUrl||''}"
                    style="width:100%;height:100%;object-fit:cover;object-position:${prod.imagenPosicion||'50% 50%'}">
                </div>
              </div>

              <!-- Detalle cuadrado grande -->
              <div>
                <div style="font-size:9px;color:var(--t4);margin-bottom:3px">Detalle producto</div>
                <div style="width:140px;height:140px;overflow:hidden;border:1px solid var(--pearl)">
                  <img id="prevSquare" src="${prod.imagenUrl||''}"
                    style="width:100%;height:100%;object-fit:cover;object-position:${prod.imagenPosicion||'50% 50%'}">
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
      <div class="form-row">
        <div class="form-group" style="flex:0 0 200px">
          <label class="form-label">SKU <span style="font-size:9px;color:var(--t4);font-weight:400;text-transform:none">(código único)</span></label>
          <div style="display:flex;gap:6px">
            <input class="form-input" id="fSku" placeholder="Ej: SH-001" value="${H.escHtml(prod.sku||'')}" style="font-family:monospace;flex:1;min-width:0">
            <button type="button" id="skuGenBtn" title="Generar SKU único"
              onclick="ProductosPage.generarSku()"
              style="flex-shrink:0;padding:0 10px;border:1px solid var(--pearl);background:var(--cream);color:var(--t2);cursor:pointer;font-size:14px;transition:all .2s;height:100%"
              onmouseover="this.style.borderColor='var(--gold-b)';this.style.background='var(--gold-p)'"
              onmouseout="this.style.borderColor='var(--pearl)';this.style.background='var(--cream)'">⟳</button>
          </div>
        </div>
        <div class="form-group" style="flex:1">
          <label class="form-label">Nombre</label>
          <input class="form-input" id="fNombre" value="${H.escHtml(prod.nombre)}">
        </div>
      </div>
      <div class="form-group">
        <label class="form-label">Marca</label>
        <input class="form-input" id="fMarca" placeholder="Ej: L'Oréal, Wella..." value="${H.escHtml(prod.marca||'')}">
      </div>
      <div class="form-group">
        <label class="form-label">Descripción</label>
        <textarea class="form-input" id="fDesc" rows="3">${H.escHtml(prod.descripcion||'')}</textarea>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Precio (S/)</label>
          <input class="form-input" type="number" step="0.01" id="fPrecio" value="${prod.precio}">
        </div>
        <div class="form-group">
          <label class="form-label" style="display:flex;justify-content:space-between;align-items:center">
            <span>Categoría</span>
            <button type="button" class="btn btn-sm btn-outline"
              style="font-size:11px;padding:2px 10px;line-height:1.6"
              onclick="ProductosPage.toggleGestionCats()">⚙ Gestionar</button>
          </label>
          <select class="form-select" id="fCatPadre" onchange="ProductosPage.onCatChange()">
            <option value="">Sin categoría</option>
            ${parents.map(c => `<option value="${c.id}" ${String(c.id)===selectedPadreId?'selected':''}>${H.escHtml(c.nombre)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-group" id="subCatWrap" style="${showSub ? '' : 'display:none'}">
        <label class="form-label">Subcategoría</label>
        <select class="form-select" id="fCatSub">
          <option value="">— Ninguna (usar categoría raíz) —</option>
          ${subOptsHtml}
        </select>
      </div>
      <div id="gestionCatPanel" style="display:none;border:1px solid var(--border);border-radius:8px;padding:14px;margin-top:4px;background:var(--bg)">
        <p style="font-size:11px;font-weight:700;color:var(--t3);text-transform:uppercase;letter-spacing:.6px;margin-bottom:10px">Gestionar Categorías</p>
        <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">
          <input class="form-input" id="newCatNombre" placeholder="Nombre..." style="flex:1;min-width:120px">
          <select class="form-select" id="newCatPadre" style="flex:1;min-width:130px">
            <option value="">Categoría raíz</option>
            ${parents.map(c => `<option value="${c.id}">${H.escHtml(c.nombre)}</option>`).join('')}
          </select>
          <button type="button" class="btn btn-gold btn-sm" onclick="ProductosPage.crearCategoria()">+ Agregar</button>
        </div>
        <div id="catList" style="max-height:170px;overflow-y:auto">
          ${ProductosPage._renderCatList(allCats)}
        </div>
      </div>
      <div class="form-group" style="margin-top:4px">
        <label class="form-label">Tipo de producto</label>
        <label style="display:flex;align-items:center;gap:10px;cursor:pointer;padding:12px 16px;border:1px solid var(--pearl);background:var(--cream);transition:background .2s" id="comboLabel">
          <input type="checkbox" id="fEsCombo" ${prod.esCombo?'checked':''} style="width:16px;height:16px;accent-color:var(--gold);cursor:pointer" onchange="document.getElementById('comboLabel').style.background=this.checked?'var(--gold-p)':'var(--cream)'">
          <span style="font-size:12px;color:var(--t1)">Este producto es un <strong>combo</strong> (paquete de varios productos)</span>
        </label>
      </div>

      <!-- Novedad / Promoción -->
      <div style="border:1px solid var(--pearl);padding:14px;margin-top:8px">
        <div style="font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:var(--t3);margin-bottom:12px">✨ Novedad / Promoción</div>
        <label style="display:flex;align-items:center;gap:10px;cursor:pointer;margin-bottom:10px">
          <input type="checkbox" id="fEsNuevo" ${prod.esNuevo?'checked':''} style="width:15px;height:15px;accent-color:var(--gold);cursor:pointer">
          <span style="font-size:12px">🆕 <strong>Nuevo lanzamiento</strong> — aparecerá en la sección Novedades</span>
        </label>
        <label style="display:flex;align-items:center;gap:10px;cursor:pointer;margin-bottom:10px">
          <input type="checkbox" id="fEsPromocion" ${prod.esPromocion?'checked':''} style="width:15px;height:15px;accent-color:var(--gold);cursor:pointer"
            onchange="document.getElementById('promoFieldsProd').style.display=this.checked?'':'none'">
          <span style="font-size:12px">🏷 <strong>En promoción</strong> — muestra precio especial</span>
        </label>
        <div id="promoFieldsProd" style="${prod.esPromocion?'':'display:none'}">
          <div class="form-row" style="margin-top:4px">
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Precio promocional (S/)</label>
              <input class="form-input" type="number" step="0.01" min="0.01" id="fPrecioPromo"
                placeholder="0.00" value="${prod.precioPromocion||''}">
            </div>
            <div class="form-group" style="margin-bottom:0">
              <label class="form-label">Vigente hasta</label>
              <input class="form-input" type="date" id="fPromoHasta" value="${prod.promoHasta||''}">
            </div>
          </div>
        </div>
      </div>

      <!-- Ficha Técnica -->
      <div style="border:1px solid var(--pearl);padding:14px;margin-top:8px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;flex-wrap:wrap;gap:8px">
          <div style="font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:var(--t3)">📋 Ficha Técnica</div>
          <div style="display:flex;gap:4px;align-items:center">
            <span style="font-size:9px;color:var(--t4);text-transform:uppercase;letter-spacing:.8px;margin-right:2px">columnas:</span>
            <button type="button" id="fichaColBtn1" onclick="ProductosPage.setFichaCols(1)"
              style="padding:3px 12px;font-size:11px;border:1px solid var(--pearl);background:${fichaData.cols===2?'var(--cream)':'var(--gold)'};color:${fichaData.cols===2?'var(--t2)':'#fff'};cursor:pointer;transition:all .15s;font-family:inherit">1</button>
            <button type="button" id="fichaColBtn2" onclick="ProductosPage.setFichaCols(2)"
              style="padding:3px 12px;font-size:11px;border:1px solid var(--pearl);background:${fichaData.cols===2?'var(--gold)':'var(--cream)'};color:${fichaData.cols===2?'#fff':'var(--t2)'};cursor:pointer;transition:all .15s;font-family:inherit">2</button>
          </div>
        </div>
        <input type="hidden" id="fichaCols" value="${fichaData.cols||1}">
        <div id="fichaRows">
          ${fichaData.rows.map(r => ProductosPage._fichaRowHtml(r.clave||'', r.valor||'')).join('')}
        </div>
        <button type="button" onclick="ProductosPage.addFichaRow()"
          style="width:100%;margin-top:8px;padding:9px;border:1px dashed var(--gold-b);background:transparent;color:var(--t3);cursor:pointer;font-size:10px;letter-spacing:1px;text-transform:uppercase;font-family:inherit;transition:background .15s"
          onmouseover="this.style.background='var(--cream)'" onmouseout="this.style.background='transparent'">
          + agregar campo
        </button>
      </div>

      <div class="form-row" style="margin-top:8px">
        <div class="form-group">
          <label class="form-label">Stock Actual</label>
          <input class="form-input" type="number" id="fStock" value="${prod.stockActual}">
        </div>
        <div class="form-group">
          <label class="form-label">Stock Mínimo</label>
          <input class="form-input" type="number" id="fStockMin" value="${prod.stockMinimo}">
        </div>
      </div>`,
      `<button class="btn btn-outline" onclick="closeModal()">cancelar</button>
       <button class="btn btn-gold" onclick="ProductosPage.save(${id||'null'})">guardar</button>`
    );
  },

  // ─── CATEGORÍAS ──────────────────────────────────────────────────────────────

  _renderCatList(cats) {
    if (!cats.length) return '<p style="color:var(--t3);font-size:12px;text-align:center;padding:8px 0">Sin categorías</p>';
    const parents  = cats.filter(c => !c.padre);
    const children = cats.filter(c => !!c.padre);
    let html = '';
    for (const p of parents) {
      html += `<div style="display:flex;justify-content:space-between;align-items:center;padding:5px 8px;background:var(--bg2);border-radius:6px;margin-bottom:4px">
        <span style="font-size:13px;font-weight:600">${H.escHtml(p.nombre)}</span>
        <button type="button" class="btn btn-sm btn-danger" style="padding:1px 8px;font-size:11px" onclick="ProductosPage.eliminarCategoria(${p.id})">✕</button>
      </div>`;
      const subs = children.filter(c => c.padre.id == p.id);
      for (const s of subs) {
        html += `<div style="display:flex;justify-content:space-between;align-items:center;padding:3px 8px 3px 22px;margin-bottom:2px">
          <span style="font-size:12px;color:var(--t2)">↳ ${H.escHtml(s.nombre)}</span>
          <button type="button" class="btn btn-sm btn-danger" style="padding:1px 8px;font-size:11px" onclick="ProductosPage.eliminarCategoria(${s.id})">✕</button>
        </div>`;
      }
    }
    return html;
  },

  toggleGestionCats() {
    const p = document.getElementById('gestionCatPanel');
    if (p) p.style.display = p.style.display === 'none' ? '' : 'none';
  },

  onCatChange() {
    const padreId  = document.getElementById('fCatPadre').value;
    const children = ProductosPage._allCats.filter(c => c.padre && String(c.padre.id) === padreId);
    const wrap     = document.getElementById('subCatWrap');
    const sel      = document.getElementById('fCatSub');
    if (!wrap || !sel) return;
    sel.innerHTML = '<option value="">— Ninguna (usar categoría raíz) —</option>'
      + children.map(c => `<option value="${c.id}">${H.escHtml(c.nombre)}</option>`).join('');
    wrap.style.display = padreId && children.length ? '' : 'none';
  },

  async crearCategoria() {
    const nombre  = (document.getElementById('newCatNombre').value || '').trim();
    const padreId = document.getElementById('newCatPadre').value || null;
    if (!nombre) { showToast('Ingresa un nombre para la categoría', true); return; }
    try {
      await DashboardService.crearCatProducto({ nombre, padreId: padreId ? parseInt(padreId) : null });
      showToast('Categoría creada');
      await ProductosPage._refreshCatPanel();
      document.getElementById('newCatNombre').value = '';
    } catch(e) { showToast(e.message, true); }
  },

  async eliminarCategoria(id) {
    if (!confirm('¿Eliminar esta categoría? Los productos asociados quedarán sin categoría.')) return;
    try {
      await DashboardService.eliminarCatProducto(id);
      showToast('Categoría eliminada');
      await ProductosPage._refreshCatPanel();
    } catch(e) { showToast(e.message, true); }
  },

  async _refreshCatPanel() {
    const allCats = await DashboardService.getCatProductos();
    ProductosPage._allCats = allCats;
    const parents = allCats.filter(c => !c.padre);

    const catListEl = document.getElementById('catList');
    if (catListEl) catListEl.innerHTML = ProductosPage._renderCatList(allCats);

    const fCatPadre = document.getElementById('fCatPadre');
    if (fCatPadre) {
      const prev = fCatPadre.value;
      fCatPadre.innerHTML = '<option value="">Sin categoría</option>'
        + parents.map(c => `<option value="${c.id}" ${String(c.id)===prev?'selected':''}>${H.escHtml(c.nombre)}</option>`).join('');
    }

    const newCatPadre = document.getElementById('newCatPadre');
    if (newCatPadre) {
      newCatPadre.innerHTML = '<option value="">Categoría raíz</option>'
        + parents.map(c => `<option value="${c.id}">${H.escHtml(c.nombre)}</option>`).join('');
    }

    ProductosPage.onCatChange();
  },

  // ─── IMAGEN + FOCAL POINT ────────────────────────────────────────────────────

  async uploadImg(input) {
    if (!input.files[0]) return;
    try {
      const r = await UploadService.upload(input.files[0], 'productos');
      const url = r.data.url;
      document.getElementById('prodImgUrl').value = url;
      document.getElementById('prodImgPos').value = '50% 50%';

      // Mostrar la zona del focal picker
      const uploadZone = document.getElementById('prodUploadZone');
      if (uploadZone) uploadZone.style.display = 'none';

      const wrap = document.getElementById('focalWrap');
      if (wrap) {
        wrap.style.display = '';
        // Actualizar imagen principal y previews
        ['focalImg','prevCard','prevTall','prevSquare'].forEach(id => {
          const el = document.getElementById(id);
          if (el) { el.src = url; el.style.objectPosition = '50% 50%'; }
        });
        // Resetear dot al centro
        const dot = document.getElementById('focalDot');
        if (dot) { dot.style.left = '50%'; dot.style.top = '50%'; }
      }
      showToast('Imagen subida — ajusta el punto focal');
    } catch(e) { showToast(e.message, true); }
  },

  setFocal(e, box) {
    const rect = box.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width  * 100).toFixed(1);
    const y = ((e.clientY - rect.top)  / rect.height * 100).toFixed(1);
    const pos = `${x}% ${y}%`;

    // Guardar valor
    const posInput = document.getElementById('prodImgPos');
    if (posInput) posInput.value = pos;

    // Mover crosshair
    const dot = document.getElementById('focalDot');
    if (dot) { dot.style.left = x + '%'; dot.style.top = y + '%'; }

    // Actualizar previews en tiempo real
    ['prevCard','prevTall','prevSquare'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.objectPosition = pos;
    });
  },

  // ─── GUARDAR ─────────────────────────────────────────────────────────────────

  async save(id) {
    const padreVal = document.getElementById('fCatPadre').value;
    const subEl    = document.getElementById('fCatSub');
    const subVal   = subEl ? subEl.value : '';

    // Recolectar ficha técnica
    const fichaElems = document.querySelectorAll('#fichaRows .ficha-row');
    const fichaItems = [];
    fichaElems.forEach(row => {
      const inputs = row.querySelectorAll('input');
      const clave  = (inputs[0]?.value || '').trim();
      const valor  = (inputs[1]?.value || '').trim();
      if (clave) fichaItems.push({ clave, valor });
    });
    const fichaCols    = parseInt(document.getElementById('fichaCols')?.value || '1');
    const fichaTecnica = fichaItems.length > 0
      ? JSON.stringify({ cols: fichaCols, rows: fichaItems })
      : null;

    const body = {
      sku:         document.getElementById('fSku').value.trim() || null,
      nombre:      document.getElementById('fNombre').value,
      marca:       document.getElementById('fMarca').value,
      descripcion: document.getElementById('fDesc').value,
      precio:      parseFloat(document.getElementById('fPrecio').value),
      stockActual: parseInt(document.getElementById('fStock').value),
      stockMinimo: parseInt(document.getElementById('fStockMin').value),
      imagenUrl:        document.getElementById('prodImgUrl').value,
      imagenPosicion:   document.getElementById('prodImgPos')?.value || '50% 50%',
      fichaTecnica,
      categoriaId:      subVal || padreVal || null,
      esCombo:          document.getElementById('fEsCombo')?.checked || false,
      esNuevo:          document.getElementById('fEsNuevo')?.checked || false,
      esPromocion:      document.getElementById('fEsPromocion')?.checked || false,
      precioPromocion:  document.getElementById('fPrecioPromo')?.value ? parseFloat(document.getElementById('fPrecioPromo').value) : null,
      promoHasta:       document.getElementById('fPromoHasta')?.value || null,
    };
    try {
      if (id) await ProductoService.actualizar(id, body);
      else    await ProductoService.crear(body);
      closeModal();
      showToast(id ? 'Producto actualizado' : 'Producto creado');
      this.load();
    } catch(e) { showToast(e.message, true); }
  },

  // ─── GENERAR SKU ─────────────────────────────────────────────────────────────

  async generarSku() {
    const btn = document.getElementById('skuGenBtn');
    if (btn) { btn.textContent = '…'; btn.disabled = true; }
    try {
      const res = await ProductoService.generarSku();
      const sku = res.data || res.message || res;
      const input = document.getElementById('fSku');
      if (input) {
        input.value = sku;
        input.style.background = 'var(--gold-p)';
        setTimeout(() => { input.style.background = ''; }, 900);
      }
    } catch(e) { showToast(e.message, true); }
    finally { if (btn) { btn.textContent = '⟳'; btn.disabled = false; } }
  },

  // ─── ELIMINAR ────────────────────────────────────────────────────────────────

  async eliminar(id) {
    if (!confirm('¿Eliminar este producto?')) return;
    try { await ProductoService.eliminar(id); showToast('Producto eliminado'); this.load(); }
    catch(e) { showToast(e.message, true); }
  },

  // ─── FICHA TÉCNICA ───────────────────────────────────────────────────────────

  _fichaRowHtml(clave = '', valor = '') {
    return `<div class="ficha-row" style="display:flex;gap:6px;margin-bottom:6px;align-items:center">
      <input class="form-input" placeholder="Característica (ej: Tipo de cabello)" value="${H.escHtml(clave)}" style="flex:1;min-width:0;font-size:12px">
      <input class="form-input" placeholder="Valor (ej: Rizado, liso)" value="${H.escHtml(valor)}" style="flex:1.4;min-width:0;font-size:12px">
      <button type="button" onclick="this.closest('.ficha-row').remove()"
        style="flex-shrink:0;width:30px;height:32px;border:1px solid var(--pearl);background:var(--cream);cursor:pointer;color:var(--t3);font-size:12px;display:flex;align-items:center;justify-content:center;transition:background .15s"
        onmouseover="this.style.background='#fde8e8';this.style.borderColor='#e74c3c';this.style.color='#e74c3c'"
        onmouseout="this.style.background='var(--cream)';this.style.borderColor='var(--pearl)';this.style.color='var(--t3)'">✕</button>
    </div>`;
  },

  addFichaRow() {
    const rows = document.getElementById('fichaRows');
    if (!rows) return;
    const tmp = document.createElement('div');
    tmp.innerHTML = ProductosPage._fichaRowHtml('', '');
    rows.appendChild(tmp.firstElementChild);
    // Focus en el primer input del nuevo campo
    const newRow = rows.lastElementChild;
    newRow?.querySelector('input')?.focus();
  },

  setFichaCols(n) {
    const inp = document.getElementById('fichaCols');
    if (inp) inp.value = n;
    const btn1 = document.getElementById('fichaColBtn1');
    const btn2 = document.getElementById('fichaColBtn2');
    if (btn1) { btn1.style.background = n === 1 ? 'var(--gold)' : 'var(--cream)'; btn1.style.color = n === 1 ? '#fff' : 'var(--t2)'; }
    if (btn2) { btn2.style.background = n === 2 ? 'var(--gold)' : 'var(--cream)'; btn2.style.color = n === 2 ? '#fff' : 'var(--t2)'; }
  }
};
