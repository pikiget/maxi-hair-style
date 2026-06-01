const EspecialistasPage = {
  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="table-wrap">
        <div class="table-header"><h3>Especialistas</h3>
          <div class="table-actions"><button class="btn btn-gold btn-sm" onclick="EspecialistasPage.openForm()">+ nuevo</button></div>
        </div>
        <div class="table-scroll"><table><thead><tr><th>Foto</th><th>Nombre</th><th>Bio</th><th>Experiencia</th><th>Servicios</th><th>Estado</th><th>Acciones</th></tr></thead>
        <tbody id="espTable"></tbody></table></div>
      </div>`;
    this.load();
  },

  async load() {
    try {
      const list = await EspecialistaService.listar();
      document.getElementById('espTable').innerHTML = list.length === 0
        ? '<tr><td colspan="7" class="table-empty">No hay especialistas</td></tr>'
        : list.map(e => `<tr>
          <td>
            ${e.imagenUrl
              ? `<img src="${e.imagenUrl}" class="table-img" style="border-radius:50%">`
              : '<div class="table-img" style="display:flex;align-items:center;justify-content:center;border-radius:50%"><i class="fa-solid fa-user"></i></div>'}
          </td>
          <td><strong>${H.escHtml(e.nombre)} ${H.escHtml(e.apellido)}</strong><br><small style="color:var(--t3)">${H.escHtml(e.email)}</small></td>
          <td style="max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${H.escHtml(e.bio||'—')}</td>
          <td>${e.experienciaAnios||0} años</td>
          <td>${(e.servicios||[]).map(s=>`<span class="badge badge-confirmed" style="margin:2px">${H.escHtml(s)}</span>`).join('')||'—'}</td>
          <td><span class="badge badge-completed">activo</span></td>
          <td><button class="btn btn-sm btn-outline" onclick="EspecialistasPage.openForm(${e.id})">editar</button></td>
        </tr>`).join('');
    } catch(e) { showToast(e.message, true); }
  },

  async openForm(id) {
    let esp = { bio:'', experienciaAnios:'', servicioIds:[], imagenUrl:'', servicios:[] };
    if (id) {
      try { esp = await EspecialistaService.getById(id); } catch(e) { showToast(e.message, true); return; }
    }
    let srvs = []; try { srvs = await ServicioService.listar(); } catch {}

    // Sección de usuario sólo para nuevos especialistas
    const userSection = !id ? `
      <!-- Tabs selección de usuario -->
      <div style="display:flex;gap:0;margin-bottom:16px;border:1px solid var(--pearl)">
        <button id="tabNuevo" onclick="EspecialistasPage._switchTab('nuevo')"
          style="flex:1;padding:9px;font-size:11px;letter-spacing:.5px;text-transform:uppercase;border:none;cursor:pointer;background:var(--t1);color:#fff;font-weight:600">
          Crear nuevo usuario
        </button>
        <button id="tabVincular" onclick="EspecialistasPage._switchTab('vincular')"
          style="flex:1;padding:9px;font-size:11px;letter-spacing:.5px;text-transform:uppercase;border:none;cursor:pointer;background:var(--cream);color:var(--t2)">
          Vincular existente
        </button>
      </div>

      <!-- Panel: Crear nuevo usuario -->
      <div id="panelNuevo">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label">Nombre <span style="color:#e74c3c">*</span></label>
            <input class="form-input" type="text" id="eNombre" placeholder="Nombre">
          </div>
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label">Apellido</label>
            <input class="form-input" type="text" id="eApellido" placeholder="Apellido">
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px">
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label">Email <span style="color:#e74c3c">*</span></label>
            <input class="form-input" type="email" id="eEmail" placeholder="correo@ejemplo.com">
          </div>
          <div class="form-group" style="margin-bottom:0">
            <label class="form-label">Teléfono</label>
            <input class="form-input" type="tel" id="eTelefono" placeholder="999 999 999">
          </div>
        </div>
        <div class="form-group" style="margin-top:12px">
          <label class="form-label">Contraseña <span style="color:#e74c3c">*</span></label>
          <input class="form-input" type="password" id="ePassword" placeholder="Mínimo 6 caracteres">
        </div>
      </div>

      <!-- Panel: Vincular usuario existente -->
      <div id="panelVincular" style="display:none">
        <div class="form-group">
          <label class="form-label">Seleccionar usuario existente</label>
          <select class="form-select" id="eUsuarioId">
            <option value="">— cargando usuarios... —</option>
          </select>
        </div>
      </div>

      <hr style="border:none;border-top:1px solid var(--pearl);margin:16px 0">
    ` : '';

    const serviciosChecks = srvs.map(s => `
      <label style="display:flex;align-items:center;gap:8px;padding:4px 0;font-size:12px;cursor:pointer">
        <input type="checkbox" class="eSrvCheck" value="${s.id}"
          ${(esp.servicios||[]).includes(s.nombre) ? 'checked' : ''}>
        ${H.escHtml(s.nombre)}
      </label>`).join('');

    openModal(id ? 'Editar Especialista' : 'Nuevo Especialista', `
      ${userSection}

      <!-- Foto -->
      <div class="form-group">
        <label class="form-label">Foto del especialista</label>
        <div class="img-upload" onclick="document.getElementById('espFile').click()">
          <div class="icon"><i class="fa-solid fa-camera"></i></div><p>Click para subir foto</p>
          <input type="file" id="espFile" accept="image/*" style="display:none" onchange="EspecialistasPage.uploadImg(this)">
        </div>
        ${esp.imagenUrl
          ? `<img src="${esp.imagenUrl}" class="img-preview" id="espImgPreview" style="border-radius:50%;width:80px;height:80px;object-fit:cover">`
          : '<div id="espImgPreview"></div>'}
        <input type="hidden" id="espImgUrl" value="${esp.imagenUrl||''}">
      </div>

      <!-- Bio -->
      <div class="form-group">
        <label class="form-label">Bio</label>
        <textarea class="form-input" id="eBio" rows="3">${H.escHtml(esp.bio||'')}</textarea>
      </div>

      <!-- Experiencia -->
      <div class="form-group">
        <label class="form-label">Años de experiencia</label>
        <input class="form-input" type="number" id="eExp" value="${esp.experienciaAnios||0}" min="0" max="50">
      </div>

      <!-- Servicios -->
      <div class="form-group">
        <label class="form-label">Servicios que ofrece</label>
        <div style="max-height:160px;overflow-y:auto;border:1px solid var(--pearl);padding:8px;background:var(--cream)">
          ${serviciosChecks || '<p style="font-size:12px;color:var(--t3);padding:4px">No hay servicios disponibles</p>'}
        </div>
      </div>`,

      `<button class="btn btn-outline" onclick="closeModal()">cancelar</button>
       <button class="btn btn-gold" onclick="EspecialistasPage.save(${id||'null'})">guardar</button>`
    );

    // Cargar usuarios para el select si es nuevo especialista
    if (!id) {
      EspecialistasPage._cargarUsuarios();
    }
  },

  _switchTab(tab) {
    const esNuevo = tab === 'nuevo';
    document.getElementById('panelNuevo').style.display = esNuevo ? '' : 'none';
    document.getElementById('panelVincular').style.display = esNuevo ? 'none' : '';
    const tNuevo   = document.getElementById('tabNuevo');
    const tVincular = document.getElementById('tabVincular');
    tNuevo.style.background   = esNuevo ? 'var(--t1)' : 'var(--cream)';
    tNuevo.style.color        = esNuevo ? '#fff' : 'var(--t2)';
    tVincular.style.background = esNuevo ? 'var(--cream)' : 'var(--t1)';
    tVincular.style.color      = esNuevo ? 'var(--t2)' : '#fff';
  },

  async _cargarUsuarios() {
    try {
      const res = await UsuarioService.listar('size=100');
      const usuarios = res.content || res;
      const select = document.getElementById('eUsuarioId');
      if (!select) return;
      select.innerHTML = '<option value="">— selecciona un usuario —</option>' +
        usuarios.map(u => `<option value="${u.id}">${H.escHtml(u.nombre)} ${H.escHtml(u.apellido)} — ${H.escHtml(u.email)}</option>`).join('');
    } catch(e) {
      const select = document.getElementById('eUsuarioId');
      if (select) select.innerHTML = '<option value="">Error al cargar usuarios</option>';
    }
  },

  async uploadImg(input) {
    if (!input.files[0]) return;
    try {
      const r = await UploadService.upload(input.files[0], 'especialistas');
      document.getElementById('espImgUrl').value = r.data.url;
      document.getElementById('espImgPreview').outerHTML =
        `<img src="${r.data.url}" class="img-preview" id="espImgPreview" style="border-radius:50%;width:80px;height:80px;object-fit:cover">`;
      showToast('Foto subida');
    } catch(e) { showToast(e.message, true); }
  },

  async save(id) {
    const srvIds = [...document.querySelectorAll('.eSrvCheck:checked')].map(c => +c.value);
    const body = {
      bio: document.getElementById('eBio').value.trim(),
      experienciaAnios: +document.getElementById('eExp').value || 0,
      imagenUrl: document.getElementById('espImgUrl').value,
      servicioIds: srvIds
    };

    if (!id) {
      // Detectar qué panel está activo
      const panelNuevo = document.getElementById('panelNuevo');
      const usandoNuevo = panelNuevo && panelNuevo.style.display !== 'none';

      if (usandoNuevo) {
        const nombre   = document.getElementById('eNombre').value.trim();
        const email    = document.getElementById('eEmail').value.trim();
        const password = document.getElementById('ePassword').value;
        if (!nombre)    { showToast('El nombre es obligatorio', true); return; }
        if (!email)     { showToast('El email es obligatorio', true); return; }
        if (!password || password.length < 6) { showToast('La contraseña debe tener al menos 6 caracteres', true); return; }
        body.nombre   = nombre;
        body.apellido = document.getElementById('eApellido').value.trim();
        body.email    = email;
        body.telefono = document.getElementById('eTelefono').value.trim();
        body.password = password;
      } else {
        const uid = document.getElementById('eUsuarioId').value;
        if (!uid) { showToast('Selecciona un usuario existente', true); return; }
        body.usuarioId = +uid;
      }
    }

    try {
      id ? await EspecialistaService.actualizar(id, body) : await EspecialistaService.crear(body);
      closeModal();
      showToast('Especialista guardado');
      this.load();
    } catch(e) { showToast(e.message, true); }
  }
};
