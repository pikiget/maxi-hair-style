const MES=['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const DOW=['Do','Lu','Ma','Mi','Ju','Vi','Sá'];
const ReservarPage = {
  step:1, srvId:'', fecha:'', hora:'', notas:'', srvs:[], horas:[],
  cY: new Date().getFullYear(), cM: new Date().getMonth(),

  async render() {
    if(!H.isAuth()){navigateTo('login');return;}
    const pc=document.getElementById('pageContent');
    pc.innerHTML=`<div style="max-width:800px;margin:0 auto;padding:48px 24px">
      <h2 style="font-family:'Cormorant Garamond',serif;font-size:38px;font-weight:400;margin-bottom:8px">Reserva tu experiencia</h2>
      <p style="font-size:13px;color:var(--t3);margin-bottom:32px">Selecciona servicio, fecha y hora.</p>
      <div class="steps-bar">${['Servicio','Fecha & Hora','Confirmar'].map((s,i)=>`<div class="step-item${i===0?' active':''}" id="st${i+1}"><span class="step-num">${String(i+1).padStart(2,'0')}</span>${s}</div>`).join('')}</div>
      <div id="bkContent"></div>
    </div>`;
    this.step=1;
    this.srvId=ReservarPage._initSrvId||'';
    ReservarPage._initSrvId='';
    this.fecha=''; this.hora=''; this.notas='';
    try{this.srvs=await ServicioService.listar();}catch{}
    this.renderStep();
  },

  renderStep() {
    [1,2,3].forEach(i=>{
      const s=document.getElementById('st'+i);
      if(!s) return;
      s.classList.toggle('active',i===this.step);
      s.classList.toggle('done',i<this.step);
    });
    const c=document.getElementById('bkContent');
    if(this.step===1)      this.renderStep1(c);
    else if(this.step===2) this.renderStep2(c);
    else                   this.renderStep3(c);
  },

  // ── PASO 1: Servicio ──────────────────────────────────────────────
  renderStep1(c) {
    const cards = this.srvs.map(s=>`
      <div class="card bk-srv-card${this.srvId==s.id?' bk-srv-sel':''}" onclick="ReservarPage.selSrv(${s.id})"
        style="position:relative;cursor:pointer">
        <div class="prod-img" style="position:relative">
          ${s.imagenUrl
            ? `<img src="${H.esc(s.imagenUrl)}" style="width:100%;height:100%;object-fit:cover;object-position:${s.imagenPosicion||'50% 50%'};pointer-events:none">`
            : `<span class="srv-icon">${s.icono && /\bfa[sr]?\b|\bfa-/i.test(s.icono) ? '<i class="' + s.icono + '"></i>' : (s.icono || '✨')}</span>`}
          ${this.srvId==s.id
            ? `<div style="position:absolute;inset:0;background:rgba(212,168,67,.18);display:flex;align-items:center;justify-content:center;pointer-events:none">
                <i class="fa-solid fa-circle-check" style="font-size:36px;color:var(--gold)"></i>
               </div>`
            : ''}
        </div>
        <div class="prod-body">
          <div class="prod-brand"><i class="fa-regular fa-clock"></i>&nbsp;${s.duracionMinutos} min</div>
          <div class="prod-name">${H.esc(s.nombre)}</div>
          <div class="prod-footer">
            <div class="prod-price" style="color:var(--gold)">S/ ${Number(s.precio).toFixed(0)}</div>
          </div>
        </div>
      </div>`).join('');

    c.innerHTML=`
      <div style="font-size:9px;font-weight:600;color:var(--t4);letter-spacing:2px;text-transform:uppercase;margin-bottom:16px">elige tu servicio</div>
      <div class="hs-wrap hs-reservar" style="padding:0 44px;margin-bottom:24px">
        <button class="hs-nav hs-prev" onclick="HS.prev('hs-bksrv')">&#8249;</button>
        <div class="hs-viewport">
          <div class="hs-track" id="hs-bksrv-track">${cards}</div>
        </div>
        <button class="hs-nav hs-next" onclick="HS.next('hs-bksrv')">&#8250;</button>
        <div class="hs-dots" id="hs-bksrv-dots"></div>
      </div>
      <button class="btn-primary" ${this.srvId?'':'disabled style="opacity:.3;pointer-events:none"'} onclick="ReservarPage.go(2)">continuar →</button>`;

    requestAnimationFrame(() => HS.init('hs-bksrv'));
  },

  selSrv(id) {
    this.srvId = id;
    // Actualizar visualmente las cards sin destruir el slider
    document.querySelectorAll('.bk-srv-card').forEach(el => {
      const sId = el.getAttribute('onclick')?.match(/\d+/)?.[0];
      const sel  = String(sId) === String(id);
      el.classList.toggle('bk-srv-sel', sel);
      // Checkmark overlay
      const imgBox = el.querySelector('.prod-img');
      if (imgBox) {
        let chk = imgBox.querySelector('.bk-chk');
        if (sel) {
          if (!chk) {
            chk = document.createElement('div');
            chk.className = 'bk-chk';
            chk.style.cssText = 'position:absolute;inset:0;background:rgba(212,168,67,.18);display:flex;align-items:center;justify-content:center;pointer-events:none';
            chk.innerHTML = '<i class="fa-solid fa-circle-check" style="font-size:36px;color:var(--gold)"></i>';
            imgBox.appendChild(chk);
          }
        } else {
          chk?.remove();
        }
      }
    });
    // Habilitar / deshabilitar el botón continuar
    const btn = document.querySelector('#bkContent .btn-primary');
    if (btn) { btn.disabled = false; btn.style.opacity = '1'; btn.style.pointerEvents = ''; }
  },

  async go(n){
    this.step=n;
    this.renderStep();
    if(n===2) setTimeout(()=>this.renderCal(),50);
  },

  // ── PASO 2: Fecha & Hora ─────────────────────────────────────────
  renderStep2(c) {
    c.innerHTML=`<div style="font-size:9px;font-weight:600;color:var(--t4);letter-spacing:2px;text-transform:uppercase;margin-bottom:12px">elige la fecha</div>
      <div style="display:inline-flex;align-items:center;gap:8px;background:var(--cream);border:1px solid var(--pearl);padding:8px 14px;margin-bottom:16px;font-size:11px;color:var(--t2)">
        <i class="fa-regular fa-clock" style="color:var(--gold)"></i>
        <span><strong>Lun – Sáb</strong> &nbsp;10:00 am – 8:00 pm</span>
        <span style="color:var(--pearl)">|</span>
        <span style="color:var(--t3)">Domingo: previa coordinación</span>
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;max-width:380px">
        <button class="btn-back" style="padding:8px 14px" onclick="ReservarPage.chMes(-1)">‹</button>
        <h3 id="calTitle" style="font-family:'Cormorant Garamond',serif;font-size:20px;font-weight:500"></h3>
        <button class="btn-back" style="padding:8px 14px" onclick="ReservarPage.chMes(1)">›</button>
      </div>
      <div class="cal-grid" id="calGrid"></div>
      <div style="margin-top:10px;font-size:10px;color:var(--t4);display:flex;align-items:center;gap:6px;flex-wrap:wrap">
        <span style="display:inline-block;width:10px;height:10px;background:var(--pearl);border-radius:2px"></span>
        Domingo solo previa coordinación —
        <a href="https://wa.me/51957609397?text=Hola%2C%20quiero%20coordinar%20una%20cita%20para%20el%20domingo" target="_blank" style="color:var(--gold);text-decoration:underline">coordinar por WhatsApp</a>
      </div>
      <div style="font-size:9px;font-weight:600;color:var(--t4);letter-spacing:2px;text-transform:uppercase;margin:28px 0 16px">horarios disponibles</div>
      <div id="slotsWrap" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:32px"><p style="font-size:12px;color:var(--t4)">Selecciona una fecha</p></div>
      <div style="display:flex;gap:12px">
        <button class="btn-back" onclick="ReservarPage.go(1)">← volver</button>
        <button class="btn-primary" ${this.hora?'':'disabled style="opacity:.3;pointer-events:none"'} onclick="ReservarPage.go(3)">continuar →</button>
      </div>`;
    this.renderCal();
  },

  chMes(d){this.cM+=d;if(this.cM>11){this.cM=0;this.cY++}if(this.cM<0){this.cM=11;this.cY--}this.renderCal();},

  renderCal() {
    const t=document.getElementById('calTitle');if(!t)return;
    t.textContent=MES[this.cM]+' '+this.cY;
    const g=document.getElementById('calGrid');
    g.innerHTML=DOW.map(d=>`<div class="cal-dow">${d}</div>`).join('');
    const today=new Date(),first=new Date(this.cY,this.cM,1).getDay(),total=new Date(this.cY,this.cM+1,0).getDate();
    for(let i=0;i<first;i++)g.innerHTML+=`<div class="cal-day empty"></div>`;
    for(let d=1;d<=total;d++){
      const dt=new Date(this.cY,this.cM,d);
      const past=dt<new Date(today.getFullYear(),today.getMonth(),today.getDate());
      const sun=dt.getDay()===0;
      const ds=`${this.cY}-${String(this.cM+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const sel=this.fecha===ds;
      const isToday=dt.toDateString()===today.toDateString();
      g.innerHTML+=`<div class="cal-day${past||sun?' off':''}${sel?' sel':''}${isToday&&!sel?' today':''}" onclick="ReservarPage.selDia('${ds}')">${d}</div>`;
    }
  },

  async selDia(ds){
    this.fecha=ds; this.hora=''; this.renderCal();
    try {
      const raw = await CitaService.disponibilidad(1, ds, this.srvId) || [];
      this.horas = raw.length ? raw : this._generarSlots(ds);
    } catch {
      this.horas = this._generarSlots(ds);
    }
    this.renderSlots();
  },

  /** Genera slots cada 30 min de 10:00 a max 20:00 para Lun–Sáb */
  _generarSlots(ds) {
    const dow = new Date(ds + 'T12:00:00').getDay();
    if (dow === 0) return [];
    const srv = this.srvs.find(s => s.id == this.srvId) || {};
    const durMin = srv.duracionMinutos || 30;
    const slots = [];
    for (let h = 10; h < 20; h++) {
      for (let m = 0; m < 60; m += 30) {
        const finMin = h * 60 + m + durMin;
        if (finMin <= 20 * 60) {
          slots.push(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`);
        }
      }
    }
    return slots;
  },

  renderSlots(){
    const w=document.getElementById('slotsWrap');
    if(!this.horas.length){w.innerHTML='<p style="font-size:12px;color:var(--t4);background:var(--cream);padding:12px 20px">No hay horarios disponibles</p>';return;}
    w.innerHTML=this.horas.map(h=>`<div class="slot${this.hora===h?' sel':''}" onclick="ReservarPage.selSlot('${h}')">${H.fHora(h)}</div>`).join('');
  },

  selSlot(h){this.hora=h;this.renderStep();},

  // ── PASO 3: Confirmar ────────────────────────────────────────────
  renderStep3(c) {
    const srv=this.srvs.find(s=>s.id==this.srvId)||{};
    c.innerHTML=`<div style="font-size:9px;font-weight:600;color:var(--t4);letter-spacing:2px;text-transform:uppercase;margin-bottom:16px">confirma tu reserva</div>
      <div class="resumen-box"><h4>Resumen de tu cita</h4>
        <div class="rc-row"><span style="color:var(--t3)">Servicio</span><span style="font-weight:500">${H.esc(srv.nombre)}</span></div>
        <div class="rc-row"><span style="color:var(--t3)">Fecha</span><span style="font-weight:500">${this.fecha}</span></div>
        <div class="rc-row"><span style="color:var(--t3)">Hora</span><span style="font-weight:500">${H.fHora(this.hora)}</span></div>
        <div class="rc-row"><span style="color:var(--t3)">Duración</span><span style="font-weight:500">${srv.duracionMinutos} min</span></div>
        <div class="rc-row"><span style="color:var(--t3)">Total</span><span style="font-weight:500;color:var(--gold);font-family:'Cormorant Garamond',serif;font-size:18px">S/ ${Number(srv.precio||0).toFixed(2)}</span></div>
      </div>
      <div class="form-group"><label class="form-label">Notas (opcional)</label>
        <textarea class="form-input" id="bkNotas" rows="3" placeholder="Alergias, preferencias, indicaciones…">${this.notas}</textarea>
      </div>
      <div style="display:flex;gap:12px">
        <button class="btn-back" onclick="ReservarPage.go(2)">← volver</button>
        <button class="btn-primary" id="bkConfirmBtn" onclick="ReservarPage.confirm()">✓ confirmar cita</button>
      </div>`;
  },

  async confirm(){
    const btn=document.getElementById('bkConfirmBtn');
    btn.disabled=true; btn.textContent='reservando...';
    this.notas=document.getElementById('bkNotas')?.value||'';
    try{
      await CitaService.crear({
        servicioId:  +this.srvId,
        fechaCita:   this.fecha,
        horaInicio:  this.hora,
        notas:       this.notas
      });

      const srv  = this.srvs.find(s=>s.id==this.srvId)||{};
      const user = JSON.parse(localStorage.getItem('user')||'{}');
      WhatsAppService.citaReservada({
        cliente:      user.nombreCompleto || user.email || 'Cliente',
        servicio:     srv.nombre || '',
        fecha:        this.fecha,
        hora:         H.fHora(this.hora),
        duracion:     srv.duracionMinutos || '',
        precio:       srv.precio || 0,
        especialista: 'Por asignar',
        notas:        this.notas
      });

      showToast('¡Cita reservada! Abriendo WhatsApp…');
      navigateTo('misCitas');
    }catch(e){
      showToast(e.message,true);
      btn.disabled=false; btn.textContent='✓ confirmar cita';
    }
  }
};
