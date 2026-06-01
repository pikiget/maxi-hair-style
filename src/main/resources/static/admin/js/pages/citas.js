const CitasPage = {
  async render() {
    document.getElementById('pageContent').innerHTML = `
      <div class="table-wrap">
        <div class="table-header">
          <h3>Todas las Citas</h3>
          <div class="table-actions">
            <select class="form-select" style="width:auto;font-size:12px" id="citaFiltroEstado" onchange="CitasPage.load(this.value)">
              <option value="">Todos los estados</option>
              <option value="PENDIENTE">Pendiente</option>
              <option value="CONFIRMADA">Confirmada</option>
              <option value="EN_PROCESO">En proceso</option>
              <option value="COMPLETADA">Completada</option>
              <option value="CANCELADA">Cancelada</option>
            </select>
          </div>
        </div>
        <div class="table-scroll">
          <table><thead><tr>
            <th>ID</th><th>Cliente</th><th>Servicio</th><th>Especialista</th>
            <th>Fecha</th><th>Hora</th><th>Estado</th><th>Precio</th><th>Acciones</th>
          </tr></thead>
          <tbody id="citaTable"></tbody></table>
        </div>
      </div>`;
    this.load();
  },

  async load(estado) {
    try {
      const list = await CitaService.listarTodas();
      const filtrado = estado ? list.filter(c => c.estado === estado) : list;
      document.getElementById('citaTable').innerHTML = filtrado.length === 0
        ? '<tr><td colspan="9" class="table-empty">No hay citas</td></tr>'
        : filtrado.map(c => `<tr>
            <td>#${c.id}</td>
            <td>${H.escHtml(c.clienteNombre)}</td>
            <td>${H.escHtml(c.servicioNombre)}</td>
            <td>${H.escHtml(c.especialistaNombre)}</td>
            <td>${H.fFecha(c.fechaCita)}</td>
            <td>${H.fHora(c.horaInicio)} - ${H.fHora(c.horaFin)}</td>
            <td><span class="badge ${H.estadoCitaBadge(c.estado)}">${c.estado}</span></td>
            <td>${H.fPrecio(c.precioCobrado)}</td>
            <td style="white-space:nowrap">
              ${c.estado !== 'CANCELADA' && c.estado !== 'COMPLETADA' ? `
                <select class="form-select" style="width:auto;padding:5px 8px;font-size:10px;margin-bottom:4px"
                  onchange="CitasPage.cambiarEstado(${c.id},this.value)">
                  <option value="">cambiar...</option>
                  <option value="CONFIRMADA">Confirmar</option>
                  <option value="EN_PROCESO">En Proceso</option>
                  <option value="COMPLETADA">Completar</option>
                  <option value="CANCELADA">Cancelar</option>
                </select><br>` : ''}
              <button class="btn btn-sm btn-outline" onclick="CitasPage.generarTicket(${c.id})"
                title="Generar ticket de atención">🎫 ticket</button>
            </td>
          </tr>`).join('');
    } catch(e) { showToast(e.message, true); }
  },

  async cambiarEstado(id, estado) {
    if (!estado) return;
    try {
      await CitaService.cambiarEstado(id, estado);
      showToast('Estado actualizado');
      const filtro = document.getElementById('citaFiltroEstado')?.value || '';
      this.load(filtro);
    } catch(e) { showToast(e.message, true); }
  },

  async generarTicket(citaId) {
    try {
      const ticket = await TicketService.crearDesdeCita(citaId);
      showToast(`Ticket creado: ${ticket.codigo}`);
      navigateTo('tickets');
    } catch(e) {
      if (e.message && e.message.includes('Ya existe')) {
        showToast('Ya hay un ticket para esta cita. Revisa la sección Tickets.');
      } else {
        showToast(e.message, true);
      }
    }
  }
};
