// ═══════════════════════════════════════════════
//  WhatsApp Service — Maison Belle / Hair Style
//  Envía notificaciones al negocio via wa.me
//  Número: +51 957 609 397
// ═══════════════════════════════════════════════

const WhatsAppService = (() => {

  const NUMERO = '51957609397';

  function _enviar(mensaje) {
    const url = `https://wa.me/${NUMERO}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
  }

  return {

    // ── CITA RESERVADA ────────────────────────────────────────────
    citaReservada({ servicio, fecha, hora, duracion, precio, especialista, notas, cliente }) {
      const msg =
`💆‍♀️ *NUEVA CITA RESERVADA*
━━━━━━━━━━━━━━━━━━━━━━

👤 *Cliente:* ${cliente}
✨ *Servicio:* ${servicio}
📅 *Fecha:* ${fecha}
🕐 *Hora:* ${hora}
⏱ *Duración:* ${duracion} min
💰 *Precio:* S/ ${Number(precio).toFixed(2)}
👩‍⚕️ *Especialista:* ${especialista}
${notas ? `📝 *Notas:* ${notas}` : ''}
━━━━━━━━━━━━━━━━━━━━━━
📲 Por favor confirmar la cita al cliente.`;
      _enviar(msg);
    },

    // ── PEDIDO CONFIRMADO ─────────────────────────────────────────
    pedidoConfirmado({ items, subtotal, total, direccion, metodoPago, cliente, descuento, cupon, tipoEntrega }) {
      const lineas = items.map(i =>
        `  🛍 ${i.productoSku ? '[' + i.productoSku + '] ' : ''}${i.productoNombre} x${i.cantidad} — S/ ${Number(i.subtotal).toFixed(2)}`
      ).join('\n');

      const metodoEmoji = {
        EFECTIVO: '💵', TARJETA: '💳', YAPE: '📱', PLIN: '📱'
      }[metodoPago] || '💰';

      const esRecojo = tipoEntrega === 'RECOJO_TIENDA';
      const entregaLinea = esRecojo
        ? '🏪 *Entrega:* Recojo en tienda\n   📍 Av. Lima - Santiago de Surco'
        : `🚚 *Entrega:* Delivery\n   📍 ${direccion || 'Sin dirección'}`;

      const descuentoLinea = descuento && Number(descuento) > 0
        ? `🏷 *Descuento${cupon ? ' (' + cupon + ')' : ''}:* − S/ ${Number(descuento).toFixed(2)}\n`
        : '';

      const msg =
`🛒 *NUEVO PEDIDO*
━━━━━━━━━━━━━━━━━━━━━━

👤 *Cliente:* ${cliente}

📦 *Productos:*
${lineas}

💵 *Subtotal:* S/ ${Number(subtotal).toFixed(2)}
${descuentoLinea}💰 *TOTAL:* S/ ${Number(total).toFixed(2)}

${entregaLinea}
${metodoEmoji} *Pago:* ${metodoPago}
━━━━━━━━━━━━━━━━━━━━━━
📲 Por favor coordinar con el cliente.`;
      _enviar(msg);
    }

  };

})();