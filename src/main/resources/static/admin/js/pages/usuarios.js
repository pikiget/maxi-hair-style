const UsuariosPage = {
  _todos: [],      // lista completa cargada del servidor
  _filtroRol: '',  // '' = todos, 'ADMIN', 'CLIENTE', 'ESPECIALISTA'
  _busqueda: '',

  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="table-wrap">
        <div class="table-header">
          <h3>Usuarios</h3>
        </div>

        <!-- Barra de búsqueda + filtros -->
        <div style="padding:16px 20px;border-bottom:1px solid var(--pearl);display:flex;flex-wrap:wrap;gap:12px;align-items:center">
          <div style="position:relative;flex:1;min-width:220px;max-width:340px">
            <i class="fa-solid fa-magnifying-glass" style="position:absolute;left:10px;top:50%;transform:translateY(-50%);color:var(--t3);font-size:13px;pointer-events:none"></i>
            <input id="userSearch" class="form-input" placeholder="Buscar por nombre o email…"
              style="padding-left:32px;font-size:12px"
              oninput="UsuariosPage._onBuscar(this.value)">
          </div>
          <div style="display:flex;gap:0;border:1px solid var(--pearl);overflow:hidden">
            ${[['', 'Todos'], ['ADMIN', 'Admin'], ['CLIENTE', 'Cliente'], ['ESPECIALISTA', 'Especialista']]
              .map(([val, lbl]) => `
                <button class="filtro-rol-btn" data-rol="${val}"
                  onclick="UsuariosPage._onFiltroRol('${val}')"
                  style="padding:7px 14px;font-size:11px;letter-spacing:.4px;border:none;cursor:pointer;
                         background:${val === '' ? 'var(--t1)' : 'var(--cream)'};
                         color:${val === '' ? '#fff' : 'var(--t2)'}">
                  ${lbl}
                </button>`).join('')}
          </div>
        </div>

        <div class="table-scroll">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Nombre</th><th>Email</th><th>Teléfono</th>
                <th>Rol</th><th>Estado</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody id="userTable"></tbody>
          </table>
        </div>
      </div>`;
    await this.load();
  },

  async load() {
    try {
      const data = await UsuarioService.listar('size=200&sort=nombre');
      this._todos = data.content || data;
      this._renderTabla();
    } catch(e) { showToast(e.message, true); }
  },

  _onBuscar(val) {
    this._busqueda = val.trim().toLowerCase();
    this._renderTabla();
  },

  _onFiltroRol(rol) {
    this._filtroRol = rol;
    // Actualizar estilos de los botones
    document.querySelectorAll('.filtro-rol-btn').forEach(btn => {
      const activo = btn.dataset.rol === rol;
      btn.style.background = activo ? 'var(--t1)' : 'var(--cream)';
      btn.style.color = activo ? '#fff' : 'var(--t2)';
    });
    this._renderTabla();
  },

  _renderTabla() {
    let lista = this._todos;

    // Filtrar por rol
    if (this._filtroRol) {
      lista = lista.filter(u => u.rol === this._filtroRol);
    }

    // Filtrar por búsqueda
    if (this._busqueda) {
      lista = lista.filter(u =>
        (u.nombre + ' ' + u.apellido).toLowerCase().includes(this._busqueda) ||
        u.email.toLowerCase().includes(this._busqueda)
      );
    }

    document.getElementById('userTable').innerHTML = lista.length === 0
      ? `<tr><td colspan="7" class="table-empty">Sin resultados</td></tr>`
      : lista.map(u => `<tr>
          <td>#${u.id}</td>
          <td><strong>${H.escHtml(u.nombre)} ${H.escHtml(u.apellido)}</strong></td>
          <td style="font-size:12px;color:var(--t2)">${H.escHtml(u.email)}</td>
          <td style="font-size:12px">${H.escHtml(u.telefono||'—')}</td>
          <td><span class="badge ${UsuariosPage._rolBadge(u.rol)}">${u.rol}</span></td>
          <td>${u.activo
            ? '<span class="badge badge-completed">activo</span>'
            : '<span class="badge badge-cancelled">inactivo</span>'}
          </td>
          <td style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
            <!-- Cambiar rol (no aparece en el propio admin) -->
            ${u.rol !== 'ADMIN' ? `
              <select class="form-select" style="font-size:10px;padding:4px 6px;width:auto"
                onchange="UsuariosPage.cambiarRol(${u.id}, this.value, this)"
                title="Cambiar rol">
                <option value="">rol…</option>
                <option value="CLIENTE"      ${u.rol==='CLIENTE'      ?'selected':''}>Cliente</option>
                <option value="ESPECIALISTA" ${u.rol==='ESPECIALISTA' ?'selected':''}>Especialista</option>
              </select>` : ''}
            ${u.activo
              ? `<button class="btn btn-sm btn-danger" onclick="UsuariosPage.desactivar(${u.id})">desactivar</button>`
              : `<button class="btn btn-sm btn-gold"   onclick="UsuariosPage.activar(${u.id})">activar</button>`}
          </td>
        </tr>`).join('');
  },

  _rolBadge(rol) {
    if (rol === 'ADMIN')        return 'badge-process';    // morado
    if (rol === 'ESPECIALISTA') return 'badge-pending';    // dorado/ámbar
    return 'badge-confirmed';                              // teal para CLIENTE
  },

  async cambiarRol(id, rol, selectEl) {
    if (!rol) return;
    try {
      await UsuarioService.cambiarRol(id, rol);
      showToast('Rol actualizado');
      // Actualizar el dato local sin recargar toda la tabla
      const u = this._todos.find(x => x.id === id);
      if (u) u.rol = rol;
      this._renderTabla();
    } catch(e) {
      showToast(e.message, true);
      // Resetear el select al valor anterior
      if (selectEl) selectEl.value = '';
    }
  },

  async desactivar(id) {
    try { await UsuarioService.desactivar(id); showToast('Usuario desactivado');
      const u = this._todos.find(x => x.id === id); if (u) u.activo = false;
      this._renderTabla();
    } catch(e) { showToast(e.message, true); }
  },

  async activar(id) {
    try { await UsuarioService.activar(id); showToast('Usuario activado');
      const u = this._todos.find(x => x.id === id); if (u) u.activo = true;
      this._renderTabla();
    } catch(e) { showToast(e.message, true); }
  }
};
