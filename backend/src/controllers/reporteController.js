const pool = require('../config/db');
const { generarReportePDF } = require('../utils/pdfGenerator');
const { generarReporteExcel } = require('../utils/excelGenerator');

// Fecha de hoy (YYYY-MM-DD) en hora de Colombia; el servidor en Vercel corre en UTC
function hoyBogota() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' });
}

// Construye el reporte de ventas según el rango de fechas y el usuario (cliente ve solo lo suyo)
async function obtenerDatosVentas(req) {
  const { desde, hasta } = req.query;
  const fechaDesde = desde || hoyBogota();
  const fechaHasta = hasta || hoyBogota();

  let sql = `
    SELECT v.numero_factura, v.fecha_venta, CONCAT(u.nombre,' ',u.apellido) AS cliente,
           v.metodo_pago, v.estado, v.subtotal, v.impuestos, v.total
    FROM ventas v
    JOIN clientes cl ON cl.id_cliente = v.id_cliente
    JOIN usuarios u ON u.id_usuario = cl.id_usuario
    WHERE DATE(v.fecha_venta AT TIME ZONE 'America/Bogota') BETWEEN ? AND ?`;
  const params = [fechaDesde, fechaHasta];

  if (req.user.rol === 'cliente') {
    const [clienteRow] = await pool.query('SELECT id_cliente FROM clientes WHERE id_usuario = ?', [req.user.id_usuario]);
    sql += ' AND v.id_cliente = ?';
    params.push(clienteRow[0]?.id_cliente || 0);
  }
  sql += ' ORDER BY v.fecha_venta DESC';

  const [rows] = await pool.query(sql, params);
  const total = rows.reduce((sum, r) => sum + Number(r.total), 0);
  return { rows, total, fechaDesde, fechaHasta };
}

// GET /api/reportes/ventas/pdf?desde=&hasta=
async function ventasPDF(req, res) {
  try {
    const { rows, total, fechaDesde, fechaHasta } = await obtenerDatosVentas(req);
    generarReportePDF(res, {
      titulo: 'Informe de Ventas',
      subtitulo: `Periodo: ${fechaDesde} al ${fechaHasta}`,
      filename: `reporte_ventas_${fechaDesde}_${fechaHasta}`,
      columnas: ['N° Factura', 'Fecha', 'Cliente', 'Método Pago', 'Estado', 'Subtotal', 'Impuestos', 'Total'],
      filas: rows.map(r => [
        r.numero_factura, new Date(r.fecha_venta).toLocaleString('es-CO', { timeZone: 'America/Bogota' }), r.cliente, r.metodo_pago, r.estado,
        `$${Number(r.subtotal).toLocaleString('es-CO')}`, `$${Number(r.impuestos).toLocaleString('es-CO')}`, `$${Number(r.total).toLocaleString('es-CO')}`,
      ]),
      resumen: { cantidad: rows.length, total },
    });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al generar el reporte PDF.', error: err.message });
  }
}

// GET /api/reportes/ventas/excel?desde=&hasta=
async function ventasExcel(req, res) {
  try {
    const { rows, total, fechaDesde, fechaHasta } = await obtenerDatosVentas(req);
    await generarReporteExcel(res, {
      titulo: `Informe de Ventas (${fechaDesde} al ${fechaHasta})`,
      filename: `reporte_ventas_${fechaDesde}_${fechaHasta}`,
      columnas: [
        { header: 'N° Factura', key: 'numero_factura', width: 20 },
        { header: 'Fecha', key: 'fecha_venta', width: 20 },
        { header: 'Cliente', key: 'cliente', width: 25 },
        { header: 'Método Pago', key: 'metodo_pago', width: 15 },
        { header: 'Estado', key: 'estado', width: 12 },
        { header: 'Subtotal', key: 'subtotal', width: 15 },
        { header: 'Impuestos', key: 'impuestos', width: 15 },
        { header: 'Total', key: 'total', width: 15 },
      ],
      filas: rows.map(r => ({ ...r, fecha_venta: new Date(r.fecha_venta).toLocaleString('es-CO', { timeZone: 'America/Bogota' }) })),
      resumen: { cantidad: rows.length, total },
    });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al generar el reporte Excel.', error: err.message });
  }
}

// GET /api/reportes/compras/pdf | excel -> solo admin/empleado
async function obtenerDatosCompras(req) {
  const { desde, hasta } = req.query;
  const fechaDesde = desde || hoyBogota();
  const fechaHasta = hasta || hoyBogota();
  const [rows] = await pool.query(
    `SELECT c.numero_factura, c.fecha_compra, p.nombre_empresa AS proveedor, c.estado, c.subtotal, c.impuestos, c.total
     FROM compras c JOIN proveedores p ON p.id_proveedor = c.id_proveedor
     WHERE DATE(c.fecha_compra AT TIME ZONE 'America/Bogota') BETWEEN ? AND ? ORDER BY c.fecha_compra DESC`,
    [fechaDesde, fechaHasta]
  );
  const total = rows.reduce((sum, r) => sum + Number(r.total), 0);
  return { rows, total, fechaDesde, fechaHasta };
}

async function comprasPDF(req, res) {
  try {
    const { rows, total, fechaDesde, fechaHasta } = await obtenerDatosCompras(req);
    generarReportePDF(res, {
      titulo: 'Informe de Compras',
      subtitulo: `Periodo: ${fechaDesde} al ${fechaHasta}`,
      filename: `reporte_compras_${fechaDesde}_${fechaHasta}`,
      columnas: ['N° Factura', 'Fecha', 'Proveedor', 'Estado', 'Subtotal', 'Impuestos', 'Total'],
      filas: rows.map(r => [
        r.numero_factura, new Date(r.fecha_compra).toLocaleString('es-CO', { timeZone: 'America/Bogota' }), r.proveedor, r.estado,
        `$${Number(r.subtotal).toLocaleString('es-CO')}`, `$${Number(r.impuestos).toLocaleString('es-CO')}`, `$${Number(r.total).toLocaleString('es-CO')}`,
      ]),
      resumen: { cantidad: rows.length, total },
    });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al generar el reporte PDF.', error: err.message });
  }
}

async function comprasExcel(req, res) {
  try {
    const { rows, total, fechaDesde, fechaHasta } = await obtenerDatosCompras(req);
    await generarReporteExcel(res, {
      titulo: `Informe de Compras (${fechaDesde} al ${fechaHasta})`,
      filename: `reporte_compras_${fechaDesde}_${fechaHasta}`,
      columnas: [
        { header: 'N° Factura', key: 'numero_factura', width: 20 },
        { header: 'Fecha', key: 'fecha_compra', width: 20 },
        { header: 'Proveedor', key: 'proveedor', width: 25 },
        { header: 'Estado', key: 'estado', width: 12 },
        { header: 'Subtotal', key: 'subtotal', width: 15 },
        { header: 'Impuestos', key: 'impuestos', width: 15 },
        { header: 'Total', key: 'total', width: 15 },
      ],
      filas: rows.map(r => ({ ...r, fecha_compra: new Date(r.fecha_compra).toLocaleString('es-CO', { timeZone: 'America/Bogota' }) })),
      resumen: { cantidad: rows.length, total },
    });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al generar el reporte Excel.', error: err.message });
  }
}

// GET /api/reportes/dashboard -> KPIs generales para el panel admin/empleado
async function dashboard(req, res) {
  try {
    const [[{ totalVentasHoy }]] = await pool.query(
      `SELECT COALESCE(SUM(total),0) AS "totalVentasHoy" FROM ventas WHERE DATE(fecha_venta AT TIME ZONE 'America/Bogota') = (NOW() AT TIME ZONE 'America/Bogota')::date AND estado != 'anulada'`);
    const [[{ totalComprasHoy }]] = await pool.query(
      `SELECT COALESCE(SUM(total),0) AS "totalComprasHoy" FROM compras WHERE DATE(fecha_compra AT TIME ZONE 'America/Bogota') = (NOW() AT TIME ZONE 'America/Bogota')::date AND estado != 'anulada'`);
    const [[{ totalProductos }]] = await pool.query(`SELECT COUNT(*) AS "totalProductos" FROM productos WHERE estado = 1`);
    const [[{ totalClientes }]] = await pool.query(`SELECT COUNT(*) AS "totalClientes" FROM clientes`);
    const [stockBajo] = await pool.query(`SELECT id_producto, nombre, stock, stock_minimo FROM productos WHERE stock <= stock_minimo AND estado = 1`);
    const [ventasPorCategoria] = await pool.query(`
      SELECT c.nombre AS categoria, COALESCE(SUM(d.subtotal),0)::float AS total
      FROM venta_detalle d
      JOIN productos p ON p.id_producto = d.id_producto
      JOIN categorias c ON c.id_categoria = p.id_categoria
      JOIN ventas v ON v.id_venta = d.id_venta AND v.estado != 'anulada'
      GROUP BY c.nombre`);

    res.json({ ok: true, totalVentasHoy, totalComprasHoy, totalProductos, totalClientes, stockBajo, ventasPorCategoria });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al obtener el dashboard.', error: err.message });
  }
}

module.exports = { ventasPDF, ventasExcel, comprasPDF, comprasExcel, dashboard };
