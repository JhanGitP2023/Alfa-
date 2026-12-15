const ExcelJS = require('exceljs');

/**
 * Genera un reporte Excel y lo envía como descarga.
 * @param {Response} res
 * @param {Object} data - { titulo, columnas: [{header, key, width}], filas: [{...}], filename }
 */
async function generarReporteExcel(res, data) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Alfa - El Poder de la Limpieza';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(data.titulo || 'Reporte');

  sheet.mergeCells('A1', `${String.fromCharCode(64 + data.columnas.length)}1`);
  sheet.getCell('A1').value = `ALFA - ${data.titulo}`;
  sheet.getCell('A1').font = { size: 16, bold: true, color: { argb: 'FF1E3A5F' } };
  sheet.getCell('A1').alignment = { horizontal: 'center' };
  sheet.addRow([]);

  const headerRow = sheet.addRow(data.columnas.map(c => c.header));
  headerRow.eachCell(cell => {
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } };
    cell.alignment = { horizontal: 'center' };
  });

  data.columnas.forEach((c, i) => {
    sheet.getColumn(i + 1).width = c.width || 20;
  });

  data.filas.forEach((fila, idx) => {
    const row = sheet.addRow(data.columnas.map(c => fila[c.key]));
    if (idx % 2 === 0) {
      row.eachCell(cell => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F6FB' } };
      });
    }
  });

  if (data.resumen) {
    sheet.addRow([]);
    const resumenRow = sheet.addRow([`Total registros: ${data.resumen.cantidad}`, '', `Total: $${Number(data.resumen.total).toLocaleString('es-CO')}`]);
    resumenRow.font = { bold: true };
  }

  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', `attachment; filename=${data.filename || 'reporte'}.xlsx`);

  await workbook.xlsx.write(res);
  res.end();
}

module.exports = { generarReporteExcel };
