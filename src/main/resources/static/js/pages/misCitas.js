const MisCitasPage = {
  abrirResena({ servicioId, citaId, nombre }) {
    openModal('Dejar reseña', `
      <p style="font-size:12px;color:var(--t3);margin-bottom:16px">${H.esc(nombre)}</p>
      <div style="margin-bottom:16px">
        <div style="font-size:10px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:var(--t3);margin-bottom:8px">Calificación</div>
        <div id="resStars" style="display:flex;gap:4px;font-size:28px">
          ${[1,2,3,4,5].map(n=>`<span data-v="${n}" onclick="MisCitasPage._setStar(${n})"
            style="cursor:pointer;color:var(--pearl);transition:color .15s">★</span>`).join('')}
        </div>
        <input type="hidden" id="resCalif" value="0">
      </div>
      <div class="form-group">
        <label class="form-label" style="font-size:10px">Comentario</label>
        <textarea class="form-input" id="resComentario" rows="4" placeholder="Cuéntanos tu experiencia con este servicio..." style="resize:vertical"></textarea>
      </div>`,
      `<button class="btn btn-outline" onclick="closeModal()">cancelar</button>
       <button class="btn btn-gold" onclick="MisCitasPage._enviarResena(${servicioId},${citaId})">publicar reseña</button>`
    );
  },
  _setStar(n) {
    document.getElementById('resCalif').value = n;
    document.querySelectorAll('#resStars span').forEach(s => {
      s.style.color = +s.dataset.v <= n ? 'var(--gold)' : 'var(--pearl)';
    });
  },
  async _enviarResena(servicioId, citaId) {
    const calif = parseInt(document.getElementById('resCalif').value);
    const texto = (document.getElementById('resComentario').value || '').trim();
    if (!calif) { showToast('Selecciona una calificación', true); return; }
    if (!texto)  { showToast('Escribe un comentario', true); return; }
    try {
      await ResenaService.crear({ tipo:'SERVICIO', servicioId, citaId, calificacion:calif, comentario:texto });
      closeModal();
      showToast('✓ Reseña publicada, ¡gracias!');
    } catch(e) { showToast(e.message, true); }
  },

  async render() {
    if(!H.isAuth()){navigateTo('login');return;}
    const pc=document.getElementById('pageContent');
    pc.innerHTML=`<div style="max-width:900px;margin:0 auto;padding:48px 24px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:32px;flex-wrap:wrap;gap:12px">
        <div><h2 style="font-family:'Cormorant Garamond',serif;font-size:38px;font-weight:400">Mis Citas</h2><p style="font-size:13px;color:var(--t3);margin-top:4px">Historial y próximas citas.</p></div>
        <button class="btn-primary" onclick="navigateTo('reservar')">+ nueva cita</button>
      </div><div id="citasList"></div></div>`;
    try {
      const list=await CitaService.misCitas();
      if(!list.length){document.getElementById('citasList').innerHTML='<div style="text-align:center;padding:64px 0"><i class="fa-solid fa-calendar-days" style="font-size:56px;display:block;margin-bottom:16px;color:var(--t4)"></i><h3 style="font-family:\'Cormorant Garamond\',serif;font-size:24px;margin-bottom:8px">Sin citas</h3><p style="font-size:13px;color:var(--t3);margin-bottom:24px">¡Reserva tu primera cita ahora!</p><button class="btn-primary" onclick="navigateTo(\'reservar\')">reservar cita</button></div>';return;}
      document.getElementById('citasList').innerHTML=list.map(c=>`
        <div style="border:1px solid var(--pearl);background:var(--white);padding:24px;margin-bottom:12px;display:flex;flex-wrap:wrap;align-items:center;gap:16px;transition:border-color .2s" onmouseenter="this.style.borderColor='var(--gold-b)'" onmouseleave="this.style.borderColor='var(--pearl)'">
          <div style="flex:1;min-width:200px">
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
              <span style="font-family:'Cormorant Garamond',serif;font-size:18px;font-weight:500">${H.esc(c.servicioNombre)}</span>
              <span class="badge ${H.citaBadge(c.estado)}">${c.estado}</span>
            </div>
            <p style="font-size:12px;color:var(--t3);margin-top:4px">${H.fFecha(c.fechaCita)} · ${H.fHora(c.horaInicio)} – ${H.fHora(c.horaFin)}</p>
            <p style="font-size:12px;color:var(--t3)">Especialista: ${H.esc(c.especialistaNombre)}</p>
          </div>
          <div style="display:flex;align-items:center;gap:16px">
            <span style="font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:600">S/ ${Number(c.precioCobrado).toFixed(0)}</span>
            ${c.estado==='PENDIENTE'||c.estado==='CONFIRMADA'
              ? `<button class="btn-back" style="padding:8px 16px;font-size:10px;color:var(--rose);border-color:var(--rose-b)" onclick="MisCitasPage.cancelar(${c.id})">cancelar</button>`
              : c.estado==='COMPLETADA' && c.servicioId
                ? `<button onclick="MisCitasPage.abrirResena({servicioId:${c.servicioId},citaId:${c.id},nombre:'${H.escJs(c.servicioNombre)}'})"
                    style="padding:6px 14px;border:1px solid var(--pearl);background:transparent;color:var(--t3);font-size:10px;letter-spacing:.8px;text-transform:uppercase;cursor:pointer;font-family:inherit;transition:all .2s"
                    onmouseover="this.style.borderColor='var(--gold-b)';this.style.color='var(--t1)'"
                    onmouseout="this.style.borderColor='var(--pearl)';this.style.color='var(--t3)'">
                    ✍ reseñar
                  </button>`
                : ''}
          </div>
        </div>`).join('');
    }catch(e){showToast(e.message,true);}
  },
  async cancelar(id){try{await CitaService.cancelar(id);showToast('Cita cancelada');this.render();}catch(e){showToast(e.message,true);}}
};