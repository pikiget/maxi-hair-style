// ═══════════════════════════════════════════════════
//  Quiz Capilar — Recomendador de productos
// ═══════════════════════════════════════════════════

const QuizPage = {

  _step: 0,
  _answers: { textura: null, cuero: null, estado: null, soluciones: [] },
  _para: { paraQuien: null, nombre: '' },
  _saved: false,

  // ── Preguntas alineadas con los valores de la BD ───────────────────────────
  _preguntas: [
    {
      id:    'textura',
      titulo: '¿Cuál es la textura de tu cabello?',
      tipo:   'single',
      opciones: [
        { val: 'seco',    label: 'Seco',    icon: 'fa-solid fa-sun',                desc: 'Se reseca con facilidad' },
        { val: 'normal',  label: 'Normal',  icon: 'fa-solid fa-check-circle',        desc: 'Equilibrado, sin extremos' },
        { val: 'graso',   label: 'Graso',   icon: 'fa-solid fa-droplet',             desc: 'Se engrasa rápido' },
        { val: 'mixto',   label: 'Mixto',   icon: 'fa-solid fa-circle-half-stroke',  desc: 'Raíces grasas, puntas secas' },
      ],
    },
    {
      id:    'cuero',
      titulo: '¿Cómo es tu cuero cabelludo?',
      tipo:   'single',
      opciones: [
        { val: 'sensible', label: 'Sensible',    icon: 'fa-solid fa-heart',       desc: 'Se irrita o pica con facilidad' },
        { val: 'caspa',    label: 'Con caspa',   icon: 'fa-solid fa-snowflake',   desc: 'Aparece caspa frecuentemente' },
        { val: 'normal',   label: 'Normal',      icon: 'fa-solid fa-face-smile',  desc: 'Sin problemas aparentes' },
        { val: 'graso',    label: 'Graso',       icon: 'fa-solid fa-droplet',     desc: 'Cuero cabelludo muy grasoso' },
      ],
    },
    {
      id:    'estado',
      titulo: '¿En qué estado se encuentra tu cabello?',
      tipo:   'single',
      opciones: [
        { val: 'dañado',      label: 'Dañado',         icon: 'fa-solid fa-heart-crack',         desc: 'Quebradizo, poroso o con puntas abiertas' },
        { val: 'teñido',      label: 'Teñido',          icon: 'fa-solid fa-palette',              desc: 'Con tinte, mechas o decoloración' },
        { val: 'sin_quimica', label: 'Sin química',     icon: 'fa-solid fa-leaf',                 desc: 'Cabello natural sin procesos' },
        { val: 'rizado',      label: 'Rizado / Ondulado', icon: 'fa-solid fa-circle-notch',      desc: 'Con rizos o curvas naturales' },
      ],
    },
    {
      id:    'soluciones',
      titulo: '¿Qué resultados buscas?',
      subtitulo: 'Puedes elegir más de una opción',
      tipo:   'multi',
      opciones: [
        { val: 'brillo',       label: 'Más brillo',        icon: 'fa-solid fa-star' },
        { val: 'volumen',      label: 'Volumen',            icon: 'fa-solid fa-arrow-up' },
        { val: 'suavidad',     label: 'Suavidad',           icon: 'fa-solid fa-feather' },
        { val: 'control_frizz',label: 'Control frizz',      icon: 'fa-solid fa-wind' },
        { val: 'hidratacion',  label: 'Hidratación',        icon: 'fa-solid fa-tint' },
        { val: 'crecimiento',  label: 'Crecimiento',        icon: 'fa-solid fa-seedling' },
      ],
    },
  ],

  // ── Buscar productos usando campos quiz de la BD ──────────────────────────
  async _buscarProductos(a) {
    let todos = [];
    try {
      const d = await ProductoService.listar('size=200');
      todos = d.content || d;
    } catch { return []; }

    // Solo productos activos con al menos 1 campo quiz configurado
    const conQuiz = todos.filter(p =>
      p.quizTexturas || p.quizCueros || p.quizEstados || p.quizSoluciones
    );

    // Función helper: el campo CSV del producto contiene el valor buscado
    const coincide = (campo, val) => {
      if (!campo || !val) return false;
      return campo.split(',').map(v => v.trim()).includes(val);
    };

    // Calcular score por producto (0 a 4 puntos)
    const scored = conQuiz.map(p => {
      let score = 0;
      if (a.textura && coincide(p.quizTexturas, a.textura)) score++;
      if (a.cuero   && coincide(p.quizCueros,   a.cuero))   score++;
      if (a.estado  && coincide(p.quizEstados,   a.estado))  score++;
      if ((a.soluciones || []).some(s => coincide(p.quizSoluciones, s))) score++;
      return { p, score };
    });

    // Ordenar por score desc, solo los que tienen al menos 1 punto
    const resultados = scored
      .filter(x => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map(x => x.p);

    // Fallback: si no hay coincidencias por quiz, mostrar los primeros productos
    if (resultados.length === 0) {
      return todos.slice(0, 8);
    }

    return resultados.slice(0, 8);
  },

  // ── Render principal ──────────────────────────────────────────────────────
  render() {
    this._step    = 0;
    this._answers = { textura: null, cuero: null, estado: null, soluciones: [] };
    this._para    = { paraQuien: null, nombre: '' };
    this._saved   = false;
    const el = document.getElementById('content');
    if (!el) return;
    el.innerHTML = `
      <div id="quizShell" style="min-height:80vh;display:flex;flex-direction:column">
        <div id="quizBody" style="flex:1"></div>
      </div>`;
    this._renderIntro();
  },

  // ── Renderiza el paso actual ──────────────────────────────────────────────
  _renderStep() {
    const total   = this._preguntas.length;
    const stepIdx = this._step;
    const body    = document.getElementById('quizBody');
    if (!body) return;

    if (stepIdx >= total) { this._renderResultados(); return; }

    const q      = this._preguntas[stepIdx];
    const pct    = Math.round(((stepIdx) / total) * 100);
    const isMulti = q.tipo === 'multi';
    const selVal  = isMulti ? this._answers.soluciones : this._answers[q.id];

    body.innerHTML = `
      <!-- Progress -->
      <div style="background:var(--cream);padding:28px 24px 0;border-bottom:1px solid var(--pearl)">
        <div style="max-width:680px;margin:0 auto">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <span style="font-size:10px;letter-spacing:2px;text-transform:uppercase;color:var(--gold);font-weight:600">
              Paso ${stepIdx + 1} de ${total}
            </span>
            <span style="font-size:10px;color:var(--t4)">${pct}% completado</span>
          </div>
          <div style="height:3px;background:var(--pearl);border-radius:99px;overflow:hidden">
            <div style="height:100%;width:${pct}%;background:var(--gold);transition:width .5s ease;border-radius:99px"></div>
          </div>
        </div>
      </div>

      <!-- Pregunta -->
      <div style="max-width:680px;margin:0 auto;padding:48px 24px 40px" id="quizQ">
        <h2 style="font-family:'Cormorant Garamond',serif;font-size:clamp(24px,3.5vw,36px);font-weight:400;color:var(--t1);margin-bottom:${q.subtitulo?'8px':'32px'};line-height:1.25">
          ${q.titulo}
        </h2>
        ${q.subtitulo ? `<p style="font-size:12px;color:var(--t4);letter-spacing:1px;text-transform:uppercase;margin-bottom:28px">${q.subtitulo}</p>` : ''}

        <!-- Opciones -->
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-bottom:36px" id="quizOpts">
          ${q.opciones.map(o => {
            const sel = isMulti ? selVal.includes(o.val) : selVal === o.val;
            return `
            <div id="opt-${o.val}" onclick="QuizPage._selOpt('${q.id}','${o.val}','${isMulti}')"
              style="padding:22px 16px;border:2px solid ${sel ? 'var(--gold)' : 'var(--pearl)'};
                     background:${sel ? 'var(--gold-p)' : '#fff'};
                     cursor:pointer;transition:all .18s;text-align:center;user-select:none"
              onmouseover="if(this.style.borderColor!=='var(--gold)'){this.style.borderColor='var(--gold-b)';this.style.background='var(--cream)'}"
              onmouseout="if(this.style.borderColor!=='var(--gold)'){this.style.borderColor='var(--pearl)';this.style.background='#fff'}">
              <i class="${o.icon}" style="font-size:24px;color:${sel ? 'var(--gold)' : 'var(--t3)'};margin-bottom:12px;display:block;transition:color .18s"></i>
              <div style="font-size:13px;font-weight:600;color:var(--t1);margin-bottom:${o.desc?'6px':'0'}">${o.label}</div>
              ${o.desc ? `<div style="font-size:11px;color:var(--t4);line-height:1.4">${o.desc}</div>` : ''}
            </div>`;
          }).join('')}
        </div>

        <!-- Botones navegación -->
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px">
          <button onclick="QuizPage._prev()"
            style="padding:10px 24px;border:1px solid var(--pearl);background:transparent;font-size:12px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;color:var(--t3);font-family:inherit;transition:all .2s"
            onmouseover="this.style.borderColor='var(--t3)'" onmouseout="this.style.borderColor='var(--pearl)'">
            <i class="fa-solid fa-arrow-left" style="margin-right:6px;font-size:10px"></i>Anterior
          </button>
          <button id="quizNext" onclick="QuizPage._next()" ${this._canNext() ? '' : 'disabled'}
            style="padding:12px 32px;background:var(--t1);color:#fff;border:none;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;font-family:inherit;font-weight:600;transition:opacity .2s;${this._canNext() ? '' : 'opacity:.35;cursor:default'}"
            onmouseover="if(!this.disabled)this.style.opacity='.85'" onmouseout="this.style.opacity='1'">
            ${stepIdx === total - 1
              ? '<i class="fa-solid fa-wand-magic-sparkles" style="margin-right:8px"></i>Ver mis recomendaciones'
              : 'Siguiente <i class="fa-solid fa-arrow-right" style="margin-left:6px;font-size:10px"></i>'}
          </button>
        </div>
      </div>`;

    this._animIn('#quizQ', { opacity: 0, x: 30, duration: 0.35, ease: 'power2.out' });
  },

  // ── Animación de entrada con red de seguridad ─────────────────────────────
  //  GSAP `from` deja los elementos en opacity:0 mientras anima; si la animación
  //  se interrumpe (móvil, doble navegación...) el elemento quedaría invisible.
  //  Este helper limpia los estilos inline tras un margen para garantizar que
  //  SIEMPRE terminen visibles.
  _animIn(selector, opts) {
    const els = document.querySelectorAll(selector);
    if (!els.length) return;
    if (typeof gsap !== 'undefined') {
      try { gsap.from(els, opts); } catch (_) {}
    }
    setTimeout(() => els.forEach(el => { el.style.opacity = ''; el.style.transform = ''; }), 1500);
  },

  // ── Intro ─────────────────────────────────────────────────────────────────
  _renderIntro() {
    const body = document.getElementById('quizBody');
    if (!body) return;
    body.innerHTML = `
      <div style="text-align:center;padding:80px 24px;max-width:580px;margin:0 auto">
        <div style="width:80px;height:80px;border-radius:50%;background:var(--gold-p);border:2px solid var(--gold-b);display:flex;align-items:center;justify-content:center;margin:0 auto 28px">
          <i class="fa-solid fa-flask-vial" style="font-size:30px;color:var(--gold)"></i>
        </div>
        <p style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:var(--gold);margin-bottom:14px;font-weight:600">diagnóstico capilar</p>
        <h1 style="font-family:'Cormorant Garamond',serif;font-size:clamp(32px,5vw,52px);font-weight:300;color:var(--t1);line-height:1.1;margin-bottom:16px">
          Descubre los productos<br><em style="color:var(--gold)">perfectos para ti</em>
        </h1>
        <p style="font-size:14px;color:var(--t3);line-height:1.8;max-width:420px;margin:0 auto 36px">
          Responde 4 preguntas rápidas y te recomendaremos los productos ideales para el cuidado de tu cabello.
        </p>
        <div style="display:flex;gap:24px;justify-content:center;margin-bottom:36px;flex-wrap:wrap">
          <div style="text-align:center">
            <div style="font-size:22px;font-weight:700;color:var(--t1)">4</div>
            <div style="font-size:10px;color:var(--t4);letter-spacing:1px;text-transform:uppercase">preguntas</div>
          </div>
          <div style="width:1px;background:var(--pearl)"></div>
          <div style="text-align:center">
            <div style="font-size:22px;font-weight:700;color:var(--t1)">2 min</div>
            <div style="font-size:10px;color:var(--t4);letter-spacing:1px;text-transform:uppercase">aprox.</div>
          </div>
          <div style="width:1px;background:var(--pearl)"></div>
          <div style="text-align:center">
            <div style="font-size:22px;font-weight:700;color:var(--t1)">100%</div>
            <div style="font-size:10px;color:var(--t4);letter-spacing:1px;text-transform:uppercase">personalizado</div>
          </div>
        </div>
        <button onclick="QuizPage._start()"
          style="padding:14px 40px;background:var(--t1);color:#fff;border:none;font-size:12px;letter-spacing:2px;text-transform:uppercase;cursor:pointer;font-family:inherit;font-weight:600;transition:opacity .2s"
          onmouseover="this.style.opacity='.85'" onmouseout="this.style.opacity='1'">
          <i class="fa-solid fa-play" style="margin-right:10px;font-size:10px"></i>Comenzar diagnóstico
        </button>
      </div>`;
    this._animIn('#quizBody > div > *', { opacity: 0, y: 24, duration: 0.5, stagger: 0.08, ease: 'power2.out' });
  },

  // ── Comenzar: exige login y luego pregunta para quién ─────────────────────
  _start() {
    if (!H.isAuth()) { this._gate(); return; }
    this._renderParaQuien();
  },

  // ── Gate: usuario no autenticado ──────────────────────────────────────────
  _gate() {
    const body = document.getElementById('quizBody');
    if (!body) return;
    body.innerHTML = `
      <div style="text-align:center;padding:80px 24px;max-width:480px;margin:0 auto">
        <div style="width:72px;height:72px;border-radius:50%;background:var(--gold-p);border:2px solid var(--gold-b);display:flex;align-items:center;justify-content:center;margin:0 auto 24px">
          <i class="fa-solid fa-lock" style="font-size:26px;color:var(--gold)"></i>
        </div>
        <h2 style="font-family:'Cormorant Garamond',serif;font-size:clamp(26px,4vw,38px);font-weight:300;color:var(--t1);line-height:1.15;margin-bottom:14px">
          Inicia sesión para tu<br><em style="color:var(--gold)">diagnóstico capilar</em>
        </h2>
        <p style="font-size:14px;color:var(--t3);line-height:1.8;margin-bottom:32px">
          Necesitas una cuenta para realizar el diagnóstico y guardar tus resultados.
        </p>
        <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
          <button onclick="navigateTo('login')"
            style="padding:13px 34px;background:var(--t1);color:#fff;border:1px solid var(--t1);font-size:12px;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;font-family:inherit;font-weight:600;transition:opacity .2s"
            onmouseover="this.style.opacity='.85'" onmouseout="this.style.opacity='1'">
            Ingresar
          </button>
          <button onclick="navigateTo('register')"
            style="padding:13px 34px;background:transparent;color:var(--t1);border:1px solid var(--pearl);font-size:12px;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;font-family:inherit;font-weight:600;transition:all .2s"
            onmouseover="this.style.borderColor='var(--t1)'" onmouseout="this.style.borderColor='var(--pearl)'">
            Crear cuenta
          </button>
        </div>
        <button onclick="QuizPage._renderIntro()"
          style="margin-top:24px;padding:8px 18px;background:none;border:none;color:var(--t4);font-size:11px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;font-family:inherit">
          <i class="fa-solid fa-arrow-left" style="margin-right:6px;font-size:10px"></i>Volver
        </button>
      </div>`;
    this._animIn('#quizBody > div > *', { opacity: 0, y: 20, duration: 0.45, stagger: 0.07, ease: 'power2.out' });
  },

  // ── ¿Para quién es el diagnóstico? ────────────────────────────────────────
  _renderParaQuien() {
    const body = document.getElementById('quizBody');
    if (!body) return;
    const sel    = this._para.paraQuien;
    const esOtro = sel === 'OTRO';

    body.innerHTML = `
      <div style="max-width:620px;margin:0 auto;padding:64px 24px 48px;text-align:center">
        <p style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:var(--gold);margin-bottom:14px;font-weight:600">antes de empezar</p>
        <h2 style="font-family:'Cormorant Garamond',serif;font-size:clamp(26px,4vw,40px);font-weight:300;color:var(--t1);line-height:1.15;margin-bottom:10px">
          ¿Para quién es este <em style="color:var(--gold)">diagnóstico</em>?
        </h2>
        <p style="font-size:13px;color:var(--t3);margin-bottom:36px">Personalizamos las recomendaciones según la persona.</p>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;margin-bottom:28px">
          <div onclick="QuizPage._selPara('MI')"
            style="padding:30px 18px;border:2px solid ${sel==='MI'?'var(--gold)':'var(--pearl)'};background:${sel==='MI'?'var(--gold-p)':'#fff'};cursor:pointer;transition:all .18s;user-select:none"
            onmouseover="if(this.style.borderColor!=='var(--gold)'){this.style.borderColor='var(--gold-b)'}"
            onmouseout="if(this.style.borderColor!=='var(--gold)'){this.style.borderColor='var(--pearl)'}">
            <i class="fa-solid fa-user" style="font-size:28px;color:${sel==='MI'?'var(--gold)':'var(--t3)'};margin-bottom:14px;display:block"></i>
            <div style="font-size:14px;font-weight:600;color:var(--t1);margin-bottom:4px">Para mí</div>
            <div style="font-size:11px;color:var(--t4)">Quiero cuidar mi cabello</div>
          </div>
          <div onclick="QuizPage._selPara('OTRO')"
            style="padding:30px 18px;border:2px solid ${esOtro?'var(--gold)':'var(--pearl)'};background:${esOtro?'var(--gold-p)':'#fff'};cursor:pointer;transition:all .18s;user-select:none"
            onmouseover="if(this.style.borderColor!=='var(--gold)'){this.style.borderColor='var(--gold-b)'}"
            onmouseout="if(this.style.borderColor!=='var(--gold)'){this.style.borderColor='var(--pearl)'}">
            <i class="fa-solid fa-user-group" style="font-size:28px;color:${esOtro?'var(--gold)':'var(--t3)'};margin-bottom:14px;display:block"></i>
            <div style="font-size:14px;font-weight:600;color:var(--t1);margin-bottom:4px">Para alguien más</div>
            <div style="font-size:11px;color:var(--t4)">Un regalo o recomendación</div>
          </div>
        </div>

        <div style="max-width:360px;margin:0 auto 32px;overflow:hidden;transition:all .25s;${esOtro?'':'max-height:0;opacity:0;margin-bottom:0'}">
          <input id="quizNombreDest" type="text" value="${H.esc(this._para.nombre)}" placeholder="Nombre de la persona (opcional)"
            oninput="QuizPage._para.nombre=this.value"
            style="width:100%;padding:13px 16px;border:1px solid var(--pearl);font-size:13px;font-family:inherit;color:var(--t1);background:#fff;outline:none"
            onfocus="this.style.borderColor='var(--gold)'" onblur="this.style.borderColor='var(--pearl)'">
        </div>

        <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap">
          <button onclick="QuizPage._renderIntro()"
            style="padding:11px 26px;border:1px solid var(--pearl);background:transparent;font-size:12px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;color:var(--t3);font-family:inherit;transition:all .2s"
            onmouseover="this.style.borderColor='var(--t3)'" onmouseout="this.style.borderColor='var(--pearl)'">
            <i class="fa-solid fa-arrow-left" style="margin-right:6px;font-size:10px"></i>Volver
          </button>
          <button onclick="QuizPage._beginQuestions()" ${sel ? '' : 'disabled'}
            style="padding:13px 34px;background:var(--t1);color:#fff;border:none;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;font-family:inherit;font-weight:600;transition:opacity .2s;${sel ? '' : 'opacity:.35;cursor:default'}"
            onmouseover="if(!this.disabled)this.style.opacity='.85'" onmouseout="this.style.opacity='1'">
            Continuar <i class="fa-solid fa-arrow-right" style="margin-left:6px;font-size:10px"></i>
          </button>
        </div>
      </div>`;
    this._animIn('#quizBody > div > *', { opacity: 0, y: 20, duration: 0.4, stagger: 0.06, ease: 'power2.out' });
  },

  _selPara(val) {
    this._para.paraQuien = val;
    this._renderParaQuien();
  },

  // ── Persistir el diagnóstico en la base de datos ──────────────────────────
  async _guardar(productos) {
    if (this._saved || !H.isAuth()) return;
    this._saved = true;   // evita doble guardado si se re-renderiza
    try {
      await QuizService.guardar({
        paraQuien:            this._para.paraQuien || 'MI',
        nombreDestinatario:   this._para.paraQuien === 'OTRO' ? (this._para.nombre || null) : null,
        textura:              this._answers.textura,
        cuero:                this._answers.cuero,
        estado:               this._answers.estado,
        soluciones:           this._answers.soluciones || [],
        productosRecomendados:(productos || []).map(p => p.id),
      });
    } catch (e) {
      this._saved = false;  // permitir reintento si falló
      console.warn('No se pudo guardar el diagnóstico:', e.message);
    }
  },

  _beginQuestions() {
    if (!this._para.paraQuien) return;
    this._step = 0;
    this._renderStep();
  },

  // ── Resultados ────────────────────────────────────────────────────────────
  async _renderResultados() {
    const body = document.getElementById('quizBody');
    if (!body) return;

    body.innerHTML = `
      <div style="text-align:center;padding:80px 24px">
        <div style="width:56px;height:56px;border:3px solid var(--pearl);border-top-color:var(--gold);border-radius:50%;animation:spin .8s linear infinite;margin:0 auto 20px"></div>
        <p style="font-size:13px;color:var(--t3);letter-spacing:1px">Analizando tu perfil capilar...</p>
      </div>
      <style>@keyframes spin{to{transform:rotate(360deg)}}</style>`;

    const productos = await this._buscarProductos(this._answers);
    const a = this._answers;

    // Guardar el diagnóstico en la BD (una sola vez por ejecución)
    this._guardar(productos);

    // Labels de perfil
    const labelsTextura   = { seco:'Cabello seco', normal:'Cabello normal', graso:'Cabello graso', mixto:'Cabello mixto' };
    const labelsCuero     = { sensible:'Cuero sensible', caspa:'Con caspa', normal:'Cuero normal', graso:'Cuero graso' };
    const labelsEstado    = { dañado:'Cabello dañado', teñido:'Cabello teñido', sin_quimica:'Sin química', rizado:'Rizado/Ondulado' };
    const labelsSoluciones= { brillo:'Brillo', volumen:'Volumen', suavidad:'Suavidad', control_frizz:'Control frizz', hidratacion:'Hidratación', crecimiento:'Crecimiento' };

    const tag = txt => `<span style="background:var(--gold-p);color:var(--t1);border:1px solid var(--gold-b);padding:4px 14px;font-size:11px;font-weight:600;letter-spacing:.5px">${txt}</span>`;
    const perfilHtml = [
      a.textura  ? tag(labelsTextura[a.textura]  || a.textura)  : '',
      a.cuero    ? tag(labelsCuero[a.cuero]      || a.cuero)    : '',
      a.estado   ? tag(labelsEstado[a.estado]    || a.estado)   : '',
      ...(a.soluciones||[]).map(s => tag(labelsSoluciones[s] || s)),
    ].filter(Boolean).join('');

    const hoy = new Date().toISOString().split('T')[0];
    const cardsHtml = productos.length === 0
      ? `<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--t3);font-size:13px">
           No encontramos coincidencias exactas. &nbsp;
           <a onclick="navigateTo('productos')" style="color:var(--gold);cursor:pointer;font-weight:600">Explorar tienda completa →</a>
         </div>`
      : productos.map(p => {
          const promo = p.esPromocion && p.precioPromocion && (!p.promoHasta || p.promoHasta >= hoy);
          return `
          <div class="card" onclick="ProductosPage.openDetail(${p.id})" style="cursor:pointer">
            <div class="prod-img" style="position:relative">
              ${p.imagenUrl
                ? `<img src="${p.imagenUrl}" style="width:100%;height:100%;object-fit:cover;object-position:${p.imagenPosicion||'50% 50%'}">`
                : '<i class="fa-solid fa-bottle-droplet" style="font-size:36px;color:var(--t3)"></i>'}
              ${promo ? '<span style="position:absolute;top:10px;left:10px;background:#c0392b;color:#fff;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 8px">oferta</span>' : ''}
              ${p.esNuevo && !promo ? '<span style="position:absolute;top:10px;left:10px;background:#1a7a5e;color:#fff;font-size:8px;letter-spacing:1.5px;text-transform:uppercase;padding:3px 8px">nuevo</span>' : ''}
            </div>
            <div class="prod-body">
              <div class="prod-brand">${H.esc(p.marca || p.categoriaNombre || '')}</div>
              <div class="prod-name">${H.esc(p.nombre)}</div>
              <div class="prod-footer">
                ${promo
                  ? `<div style="display:flex;align-items:flex-end;gap:6px">
                       <div class="prod-price" style="color:#c0392b;font-size:20px;line-height:1">S/ ${Number(p.precioPromocion).toFixed(0)}</div>
                       <div style="font-size:12px;color:var(--t3);text-decoration:line-through">S/ ${Number(p.precio).toFixed(0)}</div>
                     </div>`
                  : `<div class="prod-price">S/ ${Number(p.precio).toFixed(0)}</div>`}
                ${isLoggedIn() && p.stockActual > 0
                  ? `<button class="add-btn" onclick="event.stopPropagation();App.addCart(${p.id},this)">+</button>`
                  : ''}
              </div>
            </div>
          </div>`;
        }).join('');

    body.innerHTML = `
      <!-- Cabecera resultados -->
      <div style="background:var(--t1);color:#fff;padding:48px 24px 40px;text-align:center">
        <i class="fa-solid fa-wand-magic-sparkles" style="font-size:32px;color:var(--gold);margin-bottom:16px;display:block"></i>
        <p style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:var(--gold);margin-bottom:10px;font-weight:600">tu perfil capilar</p>
        <h2 style="font-family:'Cormorant Garamond',serif;font-size:clamp(26px,4vw,40px);font-weight:300;margin-bottom:20px">
          Productos <em style="color:var(--gold)">recomendados para ti</em>
        </h2>
        <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;max-width:640px;margin:0 auto">
          ${perfilHtml}
        </div>
      </div>

      <!-- Grid de productos -->
      <div style="max-width:1200px;margin:0 auto;padding:48px 24px 64px">
        <p style="font-size:11px;color:var(--t4);text-align:center;letter-spacing:1px;text-transform:uppercase;margin-bottom:32px">
          ${productos.length} producto${productos.length !== 1 ? 's' : ''} recomendado${productos.length !== 1 ? 's' : ''}
        </p>
        <div class="grid-4">${cardsHtml}</div>

        <!-- Botones finales -->
        <div style="display:flex;gap:12px;justify-content:center;margin-top:40px;flex-wrap:wrap">
          <button onclick="QuizPage._step=0;QuizPage._answers={textura:null,cuero:null,estado:null,soluciones:[]};QuizPage._para={paraQuien:null,nombre:''};QuizPage._saved=false;QuizPage._renderIntro()"
            style="padding:11px 28px;border:1px solid var(--pearl);background:transparent;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;cursor:pointer;font-family:inherit;color:var(--t2);transition:all .2s"
            onmouseover="this.style.borderColor='var(--t2)'" onmouseout="this.style.borderColor='var(--pearl)'">
            <i class="fa-solid fa-rotate-left" style="margin-right:6px"></i>Repetir diagnóstico
          </button>
          <button onclick="navigateTo('productos')"
            style="padding:11px 28px;background:var(--t1);color:#fff;border:1px solid var(--t1);font-size:11px;letter-spacing:1.2px;text-transform:uppercase;cursor:pointer;font-family:inherit;font-weight:600;transition:opacity .2s"
            onmouseover="this.style.opacity='.85'" onmouseout="this.style.opacity='1'">
            <i class="fa-solid fa-store" style="margin-right:6px"></i>Ver tienda completa
          </button>
        </div>
      </div>`;

    this._animIn('.card', { opacity: 0, y: 24, duration: 0.45, stagger: 0.07, ease: 'power2.out', delay: 0.1 });
  },

  // ── Seleccionar opción ────────────────────────────────────────────────────
  _selOpt(questionId, val, isMultiStr) {
    const isMulti = isMultiStr === 'true';
    if (isMulti) {
      const arr = this._answers.soluciones;
      const idx = arr.indexOf(val);
      idx === -1 ? arr.push(val) : arr.splice(idx, 1);
    } else {
      this._answers[questionId] = val;
    }
    this._renderStep();
  },

  _canNext() {
    const q = this._preguntas[this._step];
    if (!q) return false;
    if (q.tipo === 'multi') return this._answers.soluciones.length > 0;
    return this._answers[q.id] !== null;
  },

  _next() {
    if (!this._canNext()) return;
    this._step++;
    this._renderStep();
  },

  _prev() {
    if (this._step === 0) { this._renderParaQuien(); return; }
    this._step--;
    this._renderStep();
  },
};
