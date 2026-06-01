/**
 * IconPicker — Selector de iconos Font Awesome 6
 * Uso: IconPicker.open(callbackFn)
 * El callback recibe la clase FA, ej: "fa-solid fa-scissors"
 */
const IconPicker = (() => {

  // ── Catálogo de iconos por categoría ──────────────────────────────────────
  const ICONS = {
    'Salón & Belleza': [
      { cls: 'fa-solid fa-scissors',          label: 'tijeras' },
      { cls: 'fa-solid fa-spa',               label: 'spa' },
      { cls: 'fa-solid fa-star',              label: 'estrella' },
      { cls: 'fa-solid fa-heart',             label: 'corazon' },
      { cls: 'fa-solid fa-face-smile',        label: 'sonrisa' },
      { cls: 'fa-solid fa-hand-sparkles',     label: 'manos brillantes' },
      { cls: 'fa-solid fa-eye',               label: 'ojo' },
      { cls: 'fa-solid fa-lips',              label: 'labios' },
      { cls: 'fa-solid fa-wand-magic-sparkles', label: 'varita' },
      { cls: 'fa-solid fa-gem',               label: 'joya' },
      { cls: 'fa-solid fa-crown',             label: 'corona' },
      { cls: 'fa-solid fa-paintbrush',        label: 'pincel' },
      { cls: 'fa-solid fa-palette',           label: 'paleta' },
      { cls: 'fa-solid fa-spray-can-sparkles',label: 'spray' },
      { cls: 'fa-solid fa-droplet',           label: 'gota' },
      { cls: 'fa-solid fa-feather',           label: 'pluma' },
      { cls: 'fa-solid fa-leaf',              label: 'hoja' },
      { cls: 'fa-solid fa-sun',               label: 'sol' },
      { cls: 'fa-solid fa-moon',              label: 'luna' },
      { cls: 'fa-solid fa-wind',              label: 'viento' },
    ],
    'Cuerpo & Salud': [
      { cls: 'fa-solid fa-hand-holding-heart',label: 'mano corazon' },
      { cls: 'fa-solid fa-hands',             label: 'manos' },
      { cls: 'fa-solid fa-person',            label: 'persona' },
      { cls: 'fa-solid fa-person-dress',      label: 'persona vestido' },
      { cls: 'fa-solid fa-dumbbell',          label: 'pesas' },
      { cls: 'fa-solid fa-heartbeat',         label: 'latido' },
      { cls: 'fa-solid fa-brain',             label: 'cerebro' },
      { cls: 'fa-solid fa-tooth',             label: 'diente' },
      { cls: 'fa-solid fa-eye-dropper',       label: 'gotero' },
      { cls: 'fa-solid fa-kit-medical',       label: 'kit medico' },
      { cls: 'fa-solid fa-pills',             label: 'pildoras' },
      { cls: 'fa-solid fa-syringe',           label: 'jeringa' },
      { cls: 'fa-solid fa-fire',              label: 'fuego' },
      { cls: 'fa-solid fa-snowflake',         label: 'nieve' },
      { cls: 'fa-solid fa-water',             label: 'agua' },
    ],
    'Productos': [
      { cls: 'fa-solid fa-bottle-droplet',    label: 'botella gotero' },
      { cls: 'fa-solid fa-pump-soap',         label: 'jabon' },
      { cls: 'fa-solid fa-jar',               label: 'frasco' },
      { cls: 'fa-solid fa-soap',              label: 'barra jabon' },
      { cls: 'fa-solid fa-box',               label: 'caja' },
      { cls: 'fa-solid fa-bag-shopping',      label: 'bolsa compra' },
      { cls: 'fa-solid fa-tag',               label: 'etiqueta' },
      { cls: 'fa-solid fa-tags',              label: 'etiquetas' },
      { cls: 'fa-solid fa-gift',              label: 'regalo' },
      { cls: 'fa-solid fa-cart-shopping',     label: 'carrito' },
      { cls: 'fa-solid fa-store',             label: 'tienda' },
      { cls: 'fa-solid fa-percent',           label: 'descuento' },
    ],
    'Cabello': [
      { cls: 'fa-solid fa-scissors',          label: 'corte' },
      { cls: 'fa-solid fa-wind',              label: 'secado' },
      { cls: 'fa-solid fa-paintbrush',        label: 'tinte' },
      { cls: 'fa-solid fa-palette',           label: 'color' },
      { cls: 'fa-solid fa-wand-magic-sparkles', label: 'alisado' },
      { cls: 'fa-solid fa-rotate',            label: 'rulos' },
      { cls: 'fa-solid fa-fire-flame-curved', label: 'plancha' },
    ],
    'Uñas': [
      { cls: 'fa-solid fa-hand',              label: 'mano' },
      { cls: 'fa-solid fa-hand-back-fist',    label: 'puño' },
      { cls: 'fa-solid fa-paintbrush',        label: 'esmalte' },
      { cls: 'fa-solid fa-gem',               label: 'decoracion' },
      { cls: 'fa-solid fa-star',              label: 'glitter' },
      { cls: 'fa-solid fa-droplet',           label: 'gel' },
    ],
    'General': [
      { cls: 'fa-solid fa-calendar-days',     label: 'calendario' },
      { cls: 'fa-solid fa-clock',             label: 'reloj' },
      { cls: 'fa-solid fa-users',             label: 'usuarios' },
      { cls: 'fa-solid fa-user-nurse',        label: 'especialista' },
      { cls: 'fa-solid fa-chart-line',        label: 'grafico' },
      { cls: 'fa-solid fa-circle-check',      label: 'check' },
      { cls: 'fa-solid fa-award',             label: 'premio' },
      { cls: 'fa-solid fa-medal',             label: 'medalla' },
      { cls: 'fa-solid fa-trophy',            label: 'trofeo' },
      { cls: 'fa-solid fa-shield-halved',     label: 'escudo' },
      { cls: 'fa-solid fa-bolt',              label: 'rayo' },
      { cls: 'fa-solid fa-sparkles',          label: 'destellos' },
      { cls: 'fa-solid fa-rocket',            label: 'cohete' },
      { cls: 'fa-solid fa-location-dot',      label: 'ubicacion' },
      { cls: 'fa-solid fa-phone',             label: 'telefono' },
      { cls: 'fa-solid fa-envelope',          label: 'correo' },
      { cls: 'fa-solid fa-house',             label: 'casa' },
      { cls: 'fa-solid fa-building',          label: 'edificio' },
      { cls: 'fa-solid fa-music',             label: 'musica' },
      { cls: 'fa-solid fa-camera',            label: 'camara' },
      { cls: 'fa-solid fa-image',             label: 'imagen' },
      { cls: 'fa-solid fa-video',             label: 'video' },
    ],
  };

  let _callback = null;
  let _activeCat = 'Salón & Belleza';
  let _allIcons = Object.values(ICONS).flat();

  function _buildCats() {
    const el = document.getElementById('iconCats');
    if (!el) return;
    el.innerHTML = Object.keys(ICONS).map(cat =>
      `<button class="ipc-cat${cat === _activeCat ? ' active' : ''}"
        onclick="IconPicker._setCat('${cat}')">${cat}</button>`
    ).join('');
  }

  function _buildGrid(list) {
    const el = document.getElementById('iconGrid');
    if (!el) return;
    el.innerHTML = list.length === 0
      ? '<div class="ipc-empty"><i class="fa-solid fa-face-sad-tear"></i><p>Sin resultados</p></div>'
      : list.map(ic =>
          `<button class="ipc-item" title="${ic.label}" onclick="IconPicker._pick('${ic.cls}')">
            <i class="${ic.cls}"></i>
            <span>${ic.label}</span>
          </button>`
        ).join('');
  }

  return {
    open(callback) {
      _callback = callback;
      _activeCat = 'Salón & Belleza';
      document.getElementById('iconSearch').value = '';
      _buildCats();
      _buildGrid(ICONS[_activeCat]);
      document.getElementById('iconPickerOverlay').classList.add('open');
      setTimeout(() => document.getElementById('iconSearch').focus(), 100);
    },

    close() {
      document.getElementById('iconPickerOverlay').classList.remove('open');
      _callback = null;
    },

    closeOnBackdrop(e) {
      if (e.target.id === 'iconPickerOverlay') this.close();
    },

    _setCat(cat) {
      _activeCat = cat;
      document.getElementById('iconSearch').value = '';
      _buildCats();
      _buildGrid(ICONS[cat]);
    },

    filter(q) {
      const term = q.toLowerCase().trim();
      if (!term) {
        // Mostrar categoría activa
        _buildCats();
        _buildGrid(ICONS[_activeCat]);
        return;
      }
      // Ocultar tabs cuando se busca
      document.getElementById('iconCats').innerHTML = '';
      const results = _allIcons.filter(ic =>
        ic.label.includes(term) || ic.cls.includes(term)
      );
      _buildGrid(results);
    },

    _pick(cls) {
      if (_callback) _callback(cls);
      this.close();
    }
  };
})();