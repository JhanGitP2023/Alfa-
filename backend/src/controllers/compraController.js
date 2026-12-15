const pool = require('../config/db');
const { generarFacturaPDF } = require('../utils/pdfGenerator');

function generarNumeroFactura(prefijo) {
  const fecha = new Date();
  const stamp = `${fecha.getFullYear()}${(fecha.getMonth() + 1).toString().padStart(2, '0')}${fecha.getDate().toString().padStart(2, '0')}`;
  return `${prefijo}-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// GET /api/compras
async function listar(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, p.nombre_empresa AS proveedor, u.nombre AS registrado_por
       FROM compras c
       JOIN proveedores p ON p.id_proveedor = c.id_proveedor
       LEFT JOIN usuarios u ON u.id_usuario = c.id_usuario
       ORDER BY c.fecha_compra DESC`
    );
    res.json({ ok: true, compras: rows });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al listar compras.', error: err.message });
  }
}

// GET /api/compras/:id
async function obtener(req, res) {
  try {
    const { id } = req.params;
    const [compra] = await pool.query(
      `SELECT c.*, p.nombre_empresa AS proveedor, p.nit, p.telefono, p.direccion
       FROM compras c JOIN proveedores p ON p.id_proveedor = c.id_proveedor WHERE c.id_compra = ?`, [id]);
    if (compra.length === 0) return res.status(404).json({ ok: false, msg: 'Compra no encontrada.' });

    const [detalle] = await pool.query(
      `SELECT d.*, pr.nombre FROM compra_detalle d JOIN productos pr ON pr.id_producto = d.id_producto WHERE d.id_compra = ?`, [id]);

    res.json({ ok: true, compra: compra[0], detalle });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al obtener compra.', error: err.message });
  }
}

// POST /api/compras -> Crea una compra y actualiza stock de productos
async function crear(req, res) {
  const conn = await pool.getConnection();
  try {
    const { id_proveedor, items, observaciones, impuestos } = req.body;
    // items: [{ id_producto, cantidad, precio_unitario }]
    if (!id_proveedor || !items || items.length === 0) {
      return res.status(400).json({ ok: false, msg: 'Proveedor e items son obligatorios.' });
    }

    const subtotal = items.reduce((sum, it) => sum + it.cantidad * it.precio_unitario, 0);
    const imp = Number(impuestos) || 0;
    const total = subtotal + imp;
    const numero_factura = generarNumeroFactura('COMP');

    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO compras (numero_factura, id_proveedor, id_usuario, subtotal, impuestos, total, estado, observaciones)
       VALUES (?, ?, ?, ?, ?, ?, 'pagada', ?)`,
      [numero_factura, id_proveedor, req.user.id_usuario, subtotal, imp, total, observaciones || null]
    );
    const id_compra = result.insertId;

    for (const it of items) {
      const sub = it.cantidad * it.precio_unitario;
      await conn.query(
        `INSERT INTO compra_detalle (id_compra, id_producto, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)`,
        [id_compra, it.id_producto, it.cantidad, it.precio_unitario, sub]
      );
      // Actualiza stock y precio de compra del producto
      await conn.query(
        `UPDATE productos SET stock = stock + ?, precio_compra = ? WHERE id_producto = ?`,
        [it.cantidad, it.precio_unitario, it.id_producto]
      );
    }

    await conn.commit();
    res.status(201).json({ ok: true, msg: 'Compra registrada correctamente.', id_compra, numero_factura });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ ok: false, msg: 'Error al registrar la compra.', error: err.message });
  } finally {
    conn.release();
  }
}

async function actualizarEstado(req, res) {
  try {
    const { id } = req.params;
    const { estado } = req.body; // pendiente | pagada | anulada
    await pool.query('UPDATE compras SET estado = ? WHERE id_compra = ?', [estado, id]);
    res.json({ ok: true, msg: 'Estado de compra actualizado.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al actualizar estado.', error: err.message });
  }
}

async function eliminar(req, res) {
  try {
    await pool.query("UPDATE compras SET estado = 'anulada' WHERE id_compra = ?", [req.params.id]);
    res.json({ ok: true, msg: 'Compra anulada correctamente.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al anular compra.', error: err.message });
  }
}

// GET /api/compras/:id/factura -> imprime factura PDF de la compra
async function imprimirFactura(req, res) {
  try {
    const { id } = req.params;
    const [compra] = await pool.query(
      `SELECT c.*, p.nombre_empresa, p.nit, p.telefono, p.direccion
       FROM compras c JOIN proveedores p ON p.id_proveedor = c.id_proveedor WHERE c.id_compra = ?`, [id]);
    if (compra.length === 0) return res.status(404).json({ ok: false, msg: 'Compra no encontrada.' });

    const [detalle] = await pool.query(
      `SELECT d.cantidad, d.precio_unitario, d.subtotal, pr.nombre
       FROM compra_detalle d JOIN productos pr ON pr.id_producto = d.id_producto WHERE d.id_compra = ?`, [id]);

    const c = compra[0];
    generarFacturaPDF(res, {
      tipo: 'compra',
      numero_factura: c.numero_factura,
      fecha: new Date(c.fecha_compra).toLocaleString('es-CO', { timeZone: 'America/Bogota' }),
      tercero: { nombre: c.nombre_empresa, documento: c.nit, telefono: c.telefono, direccion: c.direccion },
      items: detalle.map(d => ({ nombre: d.nombre, cantidad: d.cantidad, precio_unitario: d.precio_unitario, subtotal: d.subtotal })),
      subtotal: c.subtotal,
      impuestos: c.impuestos,
      total: c.total,
    });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al generar factura.', error: err.message });
  }
}

module.exports = { listar, obtener, crear, actualizarEstado, eliminar, imprimirFactura };
