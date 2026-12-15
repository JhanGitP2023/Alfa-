const PDFDocument = require('pdfkit');

/**
 * Genera una factura en PDF (venta o compra) y la envía directo por la respuesta HTTP.
 * @param {Response} res - objeto response de Express
 * @param {Object} data - { tipo: 'venta'|'compra', numero_factura, fecha, tercero: {...}, items: [...], subtotal, impuestos, total }
 */
function generarFacturaPDF(res, data) {
  const doc = new PDFDocument({ margin: 40, size: 'A4' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename=factura_${data.numero_factura}.pdf`);
  doc.pipe(res);

  // Encabezado
  doc.fillColor('#1e3a5f').fontSize(22).font('Helvetica-Bold').text('ALFA', { continued: true });
  doc.fillColor('#4a90d9').fontSize(12).font('Helvetica').text('  El Poder de la Limpieza');
  doc.moveDown(0.3);
  doc.fillColor('#333').fontSize(9).text('NIT: 900.111.222-3   |   Medellín, Colombia   |   ventas@alfalimpieza.co   |   +57 301 899 9860');
  doc.moveDown();
  doc.strokeColor('#1e3a5f').lineWidth(1.5).moveTo(40, doc.y).lineTo(555, doc.y).stroke();
  doc.moveDown();

  // Título del documento
  const titulo = data.tipo === 'venta' ? 'FACTURA DE VENTA' : 'FACTURA DE COMPRA';
  doc.fontSize(16).fillColor('#1e3a5f').font('Helvetica-Bold').text(titulo, { align: 'right' });
  doc.fontSize(10).fillColor('#333').font('Helvetica').text(`N° ${data.numero_factura}`, { align: 'right' });
  doc.text(`Fecha: ${data.fecha}`, { align: 'right' });
  doc.moveDown();

  // Datos del tercero (cliente o proveedor)
  doc.fontSize(11).font('Helvetica-Bold').text(data.tipo === 'venta' ? 'Cliente:' : 'Proveedor:');
  doc.font('Helvetica').fontSize(10);
  doc.text(`Nombre: ${data.tercero.nombre}`);
  if (data.tercero.documento) doc.text(`Documento/NIT: ${data.tercero.documento}`);
  if (data.tercero.telefono) doc.text(`Teléfono: ${data.tercero.telefono}`);
  if (data.tercero.direccion) doc.text(`Dirección: ${data.tercero.direccion}`);
  doc.moveDown();

  // Tabla de items
  const tableTop = doc.y + 5;
  const colX = { item: 40, cant: 300, precio: 360, subtotal: 460 };
  doc.font('Helvetica-Bold').fontSize(10);
  doc.rect(40, tableTop - 4, 515, 20).fill('#1e3a5f');
  doc.fillColor('#fff');
  doc.text('Producto', colX.item + 5, tableTop, { width: 250 });
  doc.text('Cant.', colX.cant, tableTop);
  doc.text('Precio Unit.', colX.precio, tableTop);
  doc.text('Subtotal', colX.subtotal, tableTop);

  let y = tableTop + 22;
  doc.font('Helvetica').fillColor('#333').fontSize(9.5);
  data.items.forEach((it, idx) => {
    if (idx % 2 === 0) doc.rect(40, y - 3, 515, 18).fill('#f2f6fb').fillColor('#333');
    doc.fillColor('#333');
    doc.text(it.nombre, colX.item + 5, y, { width: 250 });
    doc.text(String(it.cantidad), colX.cant, y);
    doc.text(`$${Number(it.precio_unitario).toLocaleString('es-CO')}`, colX.precio, y);
    doc.text(`$${Number(it.subtotal).toLocaleString('es-CO')}`, colX.subtotal, y);
    y += 18;
  });

  doc.moveTo(40, y + 4).lineTo(555, y + 4).strokeColor('#ccc').stroke();
  y += 14;

  doc.font('Helvetica').fontSize(10);
  doc.text('Subtotal:', 400, y);
  doc.text(`$${Number(data.subtotal).toLocaleString('es-CO')}`, colX.subtotal, y);
  y += 16;
  doc.text('Impuestos:', 400, y);
  doc.text(`$${Number(data.impuestos).toLocaleString('es-CO')}`, colX.subtotal, y);
  y += 16;
  doc.font('Helvetica-Bold').fontSize(12).fillColor('#1e3a5f');
  doc.text('TOTAL:', 400, y);
  doc.text(`$${Number(data.total).toLocaleString('es-CO')}`, colX.subtotal, y);

  doc.moveDown(4);
  doc.fontSize(8.5).fillColor('#888').font('Helvetica')
    .text('Gracias por confiar en Alfa - El Poder de la Limpieza. Este documento es una representación de la factura generada por el sistema.', 40, doc.y, { width: 515, align: 'center' });

  doc.end();
}

/**
 * Genera un reporte / informe general en PDF (ej. reporte diario de ventas)
 * @param {Response} res
 * @param {Object} data - { titulo, subtitulo, columnas: [...], filas: [[...],[...]], resumen: {total, cantidad} }
 */
function generarReportePDF(res, data) {
  const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename=${data.filename || 'reporte'}.pdf`);
  doc.pipe(res);

  doc.fillColor('#1e3a5f').fontSize(18).font('Helvetica-Bold').text('ALFA - ' + data.titulo);
  doc.fillColor('#555').fontSize(10).font('Helvetica').text(data.subtitulo || '');
  doc.moveDown();

  const startX = 40;
  let y = doc.y;
  const colWidth = (doc.page.width - 80) / data.columnas.length;

  doc.font('Helvetica-Bold').fontSize(9.5);
  doc.rect(startX, y, doc.page.width - 80, 20).fill('#1e3a5f');
  doc.fillColor('#fff');
  data.columnas.forEach((col, i) => doc.text(col, startX + i * colWidth + 4, y + 5, { width: colWidth - 8 }));
  y += 22;

  doc.font('Helvetica').fontSize(9);
  data.filas.forEach((fila, idx) => {
    if (y > doc.page.height - 60) {
      doc.addPage({ layout: 'landscape' });
      y = 40;
    }
    if (idx % 2 === 0) doc.rect(startX, y - 3, doc.page.width - 80, 17).fill('#f2f6fb');
    doc.fillColor('#333');
    fila.forEach((val, i) => doc.text(String(val), startX + i * colWidth + 4, y, { width: colWidth - 8 }));
    y += 17;
  });

  if (data.resumen) {
    y += 15;
    doc.font('Helvetica-Bold').fontSize(11).fillColor('#1e3a5f');
    doc.text(`Total registros: ${data.resumen.cantidad}   |   Total: $${Number(data.resumen.total).toLocaleString('es-CO')}`, startX, y);
  }

  doc.end();
}

module.exports = { generarFacturaPDF, generarReportePDF };
