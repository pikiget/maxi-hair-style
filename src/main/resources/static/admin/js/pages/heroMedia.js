const HeroMediaPage = {
  _list: [],
  _catsProd: [],
  _catsSrv:  [],
  _dragSrcId: null,   // id del card que se está arrastrando

  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:12px">
        <div style="font-size:12px;color:var(--t3);display:flex;align-items:center;gap:6px">
          <i class="fa-solid fa-arrows-up-down-left-right" style="color:var(--gold)"></i>
          Arrastra las tarjetas para cambiar el orden
        </div>
        <button class="btn btn-gold" onclick="HeroMediaPage.openForm()">
          <i class="fa-solid fa-plus"></i> Agregar imagen / video
        </button>
      </div>
      <div id="heroGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:20px">
        <div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--t3)">
          <i class="fa-solid fa-spinner fa-spin" style="font-size:24px"></i>
        </div>
      </div>`;
    await Promise.all([this._cargar(), this._loadCats()]);
  },

  async _loadCats() {
    try {
      const [cp, cs] = await Promise.all([
        API.get('/admin/categorias/productos'),
        API.get('/admin/categorias/servicios'),
      ]);
      this._catsProd = cp || [];
      this._catsSrv  = cs || [];
    } catch(_) {}
  },

  async _cargar() {
    try {
      this._list = await HeroMediaService.listar();
      this._renderGrid();
    } catch(e) { showToast(e.message, true); }
  },

  _renderGrid() {
    const grid = document.getElementById('heroGrid');
    if (!this._list.length) {
      grid.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:60px 0;color:var(--t3)">
        <i class="fa-solid fa-image" style="font-size:48px;margin-bottom:16px;display:block;opacity:.3"></i>
        Sin banners. Agrega tu primer banner.
      </div>`;
      return;
    }
    grid.innerHTML = this._list.map((m, idx) => {
      const catBadge = m.categoriaNombre
        ? `<span style="display:inline-block;background:var(--gold);color:#fff;font-size:9px;letter-spacing:1px;padding:2px 8px;text-transform:uppercase;margin-bottom:4px">
             ${m.categoriaTipo === 'SERVICIO' ? '✂ ' : '🛍 '}${H.escHtml(m.categoriaNombre)}
           </span>`
        : `<span style="display:inline-block;background:var(--pearl);color:var(--t3);font-size:9px;letter-spacing:1px;padding:2px 8px;text-transform:uppercase;margin-bottom:4px">Sin categoría</span>`;
      const ctaBadge = m.ctaTexto
        ? `<div style="font-size:11px;color:var(--t3);margin-top:2px">CTA: <em>${H.escHtml(m.ctaTexto)}</em></div>`
        : '';
      return `
      <div class="stat-card hero-drag-card" draggable="true" data-id="${m.id}"
        style="padding:0;overflow:hidden;position:relative;transition:opacity .2s,transform .2s;cursor:grab">

        <!-- Handle de arrastre -->
        <div class="hero-drag-handle" title="Arrastra para reordenar"
          style="position:absolute;top:8px;left:8px;z-index:10;background:rgba(0,0,0,.45);color:#fff;padding:4px 7px;border-radius:3px;font-size:13px;cursor:grab;line-height:1">
          <i class="fa-solid fa-grip-dots-vertical"></i>
        </div>

        <!-- Número de orden -->
        <div style="position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:10;background:rgba(0,0,0,.45);color:#fff;font-size:10px;letter-spacing:1px;padding:3px 8px;border-radius:3px;font-weight:600">
          #${idx + 1}
        </div>

        <div style="width:100%;height:180px;background:var(--ivory);display:flex;align-items:center;justify-content:center;overflow:hidden;position:relative">
          <img src="${m.url}" style="width:100%;height:100%;object-fit:cover;pointer-events:none">
          <span style="position:absolute;top:10px;right:10px;background:${m.activo?'#27ae60':'#c0392b'};color:#fff;font-size:9px;letter-spacing:1px;padding:3px 10px;text-transform:uppercase">
            ${m.activo ? 'activo' : 'inactivo'}
          </span>
          <span style="position:absolute;bottom:0;left:0;right:0;background:linear-gradient(transparent,rgba(0,0,0,.55));padding:20px 12px 10px;color:#fff;font-size:12px;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">
            ${H.escHtml(m.titulo || '(sin título)')}
          </span>
        </div>
        <div style="padding:12px 16px">
          ${catBadge}
          ${ctaBadge}
          <div style="display:flex;gap:8px;margin-top:10px">
            <button class="btn btn-sm btn-gold" style="flex:1" onclick="HeroMediaPage.openForm(${m.id})">
              <i class="fa-solid fa-pen"></i> Editar
            </button>
            <button class="btn btn-sm" style="border:1px solid #c0392b;color:#c0392b;background:none;flex:1" onclick="HeroMediaPage.eliminar(${m.id})">
              <i class="fa-solid fa-trash"></i> Eliminar
            </button>
          </div>
        </div>
      </div>`;
    }).join('');

    // Inicializar drag & drop
    this._initDrag();
  },

  // ── Drag & Drop ─────────────────────────────────────────────────────────────
  _initDrag() {
    const cards = document.querySelectorAll('.hero-drag-card');

    cards.forEach(card => {
      card.addEventListener('dragstart', e => {
        this._dragSrcId = card.dataset.id;
        card.style.opacity = '0.4';
        card.style.transform = 'scale(.97)';
        e.dataTransfer.effectAllowed = 'move';
      });

      card.addEventListener('dragend', () => {
        card.style.opacity = '';
        card.style.transform = '';
        document.querySelectorAll('.hero-drag-card').forEach(c => {
          c.classList.remove('drag-over');
          c.style.boxShadow = '';
          c.style.borderTop = '';
        });
      });

      card.addEventListener('dragover', e => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (card.dataset.id !== this._dragSrcId) {
          card.style.boxShadow = '0 0 0 2px var(--gold)';
        }
      });

      card.addEventListener('dragleave', () => {
        card.style.boxShadow = '';
      });

      card.addEventListener('drop', e => {
        e.preventDefault();
        card.style.boxShadow = '';
        const srcId  = Number(this._dragSrcId);
        const destId = Number(card.dataset.id);
        if (srcId === destId) return;

        // Reordenar el array _list
        const srcIdx  = this._list.findIndex(m => m.id === srcId);
        const destIdx = this._list.findIndex(m => m.id === destId);
        const [moved] = this._list.splice(srcIdx, 1);
        this._list.splice(destIdx, 0, moved);

        // Asignar orden 0,1,2,... y re-renderizar
        this._list.forEach((m, i) => { m.orden = i; });
        this._renderGrid();

        // Guardar en backend
        this._saveOrden();
      });
    });
  },

  async _saveOrden() {
    try {
      await Promise.all(
        this._list.map(m => HeroMediaService.actualizar(m.id, { orden: m.orden }))
      );
      showToast('✓ Orden guardado');
    } catch(e) { showToast('Error al guardar orden', true); }
  },

  // ── Construye las options del select de categorías ──
  _catOptions(tipo, selectedId) {
    const list = tipo === 'SERVICIO' ? this._catsSrv : this._catsProd;
    if (!list.length) return '<option value="">Cargando...</option>';
    return `<option value="">— Sin categoría —</option>` +
      list.map(c => `<option value="${c.id}" ${String(c.id) === String(selectedId) ? 'selected' : ''}>${H.escHtml(c.nombre)}</option>`).join('');
  },

  openForm(id) {
    const m = id ? this._list.find(x => x.id === id) : null;
    const titulo      = m ? H.escHtml(m.titulo || '') : '';
    const orden       = m ? m.orden : this._list.length;   // auto: siguiente en la lista
    const activo      = m ? m.activo : true;
    const catTipo     = m?.categoriaTipo || 'PRODUCTO';
    const catId       = m?.categoriaId   || '';
    const ctaTexto    = m ? H.escHtml(m.ctaTexto || '') : '';

    openModal(
      m ? 'Editar banner' : 'Agregar banner',
      `<div style="display:flex;flex-direction:column;gap:16px">

        <!-- Upload / Preview -->
        ${!m ? `
        <div>
          <label style="font-size:12px;color:var(--t2);margin-bottom:6px;display:block">Imagen del banner</label>
          <div id="uploadZone" onclick="document.getElementById('heroFileInput').click()"
            style="border:2px dashed var(--gold-b);padding:28px 20px;text-align:center;cursor:pointer;transition:all .2s;border-radius:4px">
            <i class="fa-solid fa-cloud-arrow-up" style="font-size:28px;color:var(--gold);margin-bottom:8px;display:block"></i>
            <div style="font-size:12px;color:var(--t3)">Haz clic o arrastra tu imagen aquí</div>
            <div style="font-size:10px;color:var(--t4);margin-top:6px">JPG, PNG, WEBP, GIF — Cualquier extensión de imagen</div>
            <div style="display:inline-flex;align-items:center;gap:6px;margin-top:10px;background:var(--ivory);border:1px solid var(--pearl);padding:5px 12px;border-radius:4px">
              <i class="fa-solid fa-ruler-combined" style="color:var(--gold);font-size:11px"></i>
              <span style="font-size:10px;color:var(--t2);font-weight:500;letter-spacing:.3px">Medidas recomendadas: <strong>1920 × 780 px</strong></span>
            </div>
            <div style="font-size:10px;color:var(--t4);margin-top:4px">Peso máx. recomendado: 2 MB · Relación 16:5</div>
          </div>
          <input type="file" id="heroFileInput" accept="image/*"
            style="display:none" onchange="HeroMediaPage.onFileChange(this)">
          <div id="uploadPreview" style="margin-top:12px;display:none"></div>
          <div id="uploadError" style="color:#c0392b;font-size:12px;margin-top:6px;display:none"></div>
          <input type="hidden" id="heroUrlHidden" value="">
        </div>` : `
        <div>
          <label style="font-size:12px;color:var(--t2);margin-bottom:6px;display:block">Imagen actual</label>
          <div style="width:100%;height:150px;background:var(--ivory);overflow:hidden;border-radius:4px;position:relative">
            <img src="${m.url}" style="width:100%;height:100%;object-fit:cover">
          </div>
        </div>`}

        <!-- Título -->
        <div>
          <label style="font-size:12px;color:var(--t2);margin-bottom:6px;display:block">Título (opcional — se muestra sobre el banner)</label>
          <input class="form-input" id="heroTitulo" value="${titulo}" placeholder="Ej: Nueva temporada 2026">
        </div>

        <!-- Categoría tipo + selector -->
        <div style="background:var(--ivory);padding:14px;border-radius:6px;border:1px solid var(--pearl)">
          <div style="font-size:11px;letter-spacing:1px;text-transform:uppercase;color:var(--gold);font-weight:600;margin-bottom:12px">
            🎯 Promoción / Categoría vinculada
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
            <div>
              <label style="font-size:12px;color:var(--t2);margin-bottom:6px;display:block">Tipo</label>
              <select class="form-input" id="heroCatTipo" onchange="HeroMediaPage.onTipoChange()">
                <option value="PRODUCTO" ${catTipo==='PRODUCTO'?'selected':''}>🛍 Productos</option>
                <option value="SERVICIO" ${catTipo==='SERVICIO'?'selected':''}>✂ Servicios</option>
              </select>
            </div>
            <div>
              <label style="font-size:12px;color:var(--t2);margin-bottom:6px;display:block">Categoría</label>
              <select class="form-input" id="heroCatId">
                ${this._catOptions(catTipo, catId)}
              </select>
            </div>
          </div>
          <div style="margin-top:12px">
            <label style="font-size:12px;color:var(--t2);margin-bottom:6px;display:block">Texto del botón CTA (opcional)</label>
            <input class="form-input" id="heroCtaTexto" value="${ctaTexto}" placeholder="Ej: Ver productos, Reservar ahora, Ver oferta">
          </div>
        </div>

        <!-- Orden + Estado -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div>
            <label style="font-size:12px;color:var(--t2);margin-bottom:6px;display:block">Orden</label>
            <input class="form-input" id="heroOrden" type="number" value="${orden}" min="0">
          </div>
          <div>
            <label style="font-size:12px;color:var(--t2);margin-bottom:6px;display:block">Estado</label>
            <select class="form-input" id="heroActivo">
              <option value="true"  ${activo?'selected':''}>Activo</option>
              <option value="false" ${!activo?'selected':''}>Inactivo</option>
            </select>
          </div>
        </div>
      </div>`,

      `<button class="btn btn-gold" onclick="HeroMediaPage.guardar(${id||'null'})">
        <i class="fa-solid fa-floppy-disk"></i> ${m ? 'Guardar cambios' : 'Subir y guardar'}
      </button>
      <button class="btn" onclick="closeModal()" style="border:1px solid var(--pearl)">Cancelar</button>`
    );
  },

  // Reconstruye el select de categorías al cambiar tipo
  onTipoChange() {
    const tipo = document.getElementById('heroCatTipo')?.value;
    const sel  = document.getElementById('heroCatId');
    if (sel) sel.innerHTML = this._catOptions(tipo, '');
  },

  async onFileChange(input) {
    const file = input.files[0];
    const err  = document.getElementById('uploadError');
    const prev = document.getElementById('uploadPreview');
    const urlH = document.getElementById('heroUrlHidden');
    err.style.display  = 'none';
    prev.style.display = 'none';
    urlH.value = '';
    if (!file) return;

    // Solo imágenes
    if (!file.type.startsWith('image/')) {
      err.textContent = '⚠ Solo se aceptan imágenes (JPG, PNG, WEBP, GIF, etc.)';
      err.style.display = 'block';
      input.value = '';
      return;
    }

    const zone = document.getElementById('uploadZone');
    zone.innerHTML = '<i class="fa-solid fa-spinner fa-spin" style="font-size:24px;color:var(--gold)"></i>';

    try {
      const res = await UploadService.upload(file, 'hero');
      const url = res?.data?.url || res?.url;
      urlH.value = url;
      prev.style.display = 'block';
      prev.innerHTML = `<img src="${url}" style="width:100%;max-height:180px;object-fit:cover;border-radius:4px">`;
      zone.innerHTML = `<i class="fa-solid fa-circle-check" style="font-size:28px;color:#27ae60;margin-bottom:8px;display:block"></i>
        <div style="font-size:12px;color:var(--t2)">${file.name}</div>`;
    } catch(e) {
      err.textContent = 'Error al subir: ' + e.message;
      err.style.display = 'block';
      zone.innerHTML = `<i class="fa-solid fa-cloud-arrow-up" style="font-size:28px;color:var(--gold);margin-bottom:8px;display:block"></i>
        <div style="font-size:12px;color:var(--t3)">Haz clic para reintentar</div>`;
    }
  },

  _buildPayload() {
    const catTipo  = document.getElementById('heroCatTipo')?.value || null;
    const catIdVal = document.getElementById('heroCatId')?.value   || null;
    const catSel   = document.getElementById('heroCatId');
    const catNom   = catIdVal ? catSel?.options[catSel.selectedIndex]?.text : null;
    return {
      titulo:          document.getElementById('heroTitulo')?.value.trim()   || '',
      orden:           parseInt(document.getElementById('heroOrden')?.value  || '0'),
      activo:          document.getElementById('heroActivo')?.value === 'true',
      categoriaTipo:   catIdVal ? catTipo  : null,
      categoriaId:     catIdVal ? catIdVal : null,
      categoriaNombre: catIdVal ? catNom   : null,
      ctaTexto:        document.getElementById('heroCtaTexto')?.value.trim() || '',
    };
  },

  async guardar(id) {
    const payload = this._buildPayload();

    if (id) {
      try {
        await HeroMediaService.actualizar(id, payload);
        showToast('✓ Banner actualizado');
        closeModal();
        await this._cargar();
      } catch(e) { showToast(e.message, true); }
    } else {
      const url = document.getElementById('heroUrlHidden')?.value;
      if (!url) { showToast('Primero sube una imagen', true); return; }
      try {
        await HeroMediaService.crear({ tipo: 'IMAGE', url, ...payload });
        showToast('✓ Banner agregado');
        closeModal();
        await this._cargar();
      } catch(e) { showToast(e.message, true); }
    }
  },

  async eliminar(id) {
    const m = this._list.find(x => x.id === id);
    if (!confirm(`¿Eliminar el banner "${m?.titulo || 'sin título'}"?`)) return;
    try {
      await HeroMediaService.eliminar(id);
      showToast('✓ Eliminado');
      await this._cargar();
    } catch(e) { showToast(e.message, true); }
  }
};
