const pool = require('../config/db');
const { generarFacturaPDF } = require('../utils/pdfGenerator');

function generarNumeroFactura(prefijo) {
  const fecha = new Date();
  const stamp = `${fecha.getFullYear()}${(fecha.getMonth() + 1).toString().padStart(2, '0')}${fecha.getDate().toString().padStart(2, '0')}`;
  return `${prefijo}-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
}

// GET /api/ventas -> admin/empleado ven todas; cliente ve solo las suyas (filtrado en la ruta)
async function listar(req, res) {
  try {
    let sql = `SELECT v.*, CONCAT(u.nombre, ' ', u.apellido) AS cliente
               FROM ventas v
               JOIN clientes c ON c.id_cliente = v.id_cliente
               JOIN usuarios u ON u.id_usuario = c.id_usuario
               WHERE 1=1`;
    const params = [];

    if (req.user.rol === 'cliente') {
      const [clienteRow] = await pool.query('SELECT id_cliente FROM clientes WHERE id_usuario = ?', [req.user.id_usuario]);
      if (clienteRow.length === 0) return res.json({ ok: true, ventas: [] });
      sql += ' AND v.id_cliente = ?';
      params.push(clienteRow[0].id_cliente);
    }

    sql += ' ORDER BY v.fecha_venta DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ ok: true, ventas: rows });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al listar ventas.', error: err.message });
  }
}

async function obtener(req, res) {
  try {
    const { id } = req.params;
    const [venta] = await pool.query(
      `SELECT v.*, u.nombre, u.apellido, u.correo, u.telefono, u.direccion, cl.documento
       FROM ventas v
       JOIN clientes cl ON cl.id_cliente = v.id_cliente
       JOIN usuarios u ON u.id_usuario = cl.id_usuario
       WHERE v.id_venta = ?`, [id]);
    if (venta.length === 0) return res.status(404).json({ ok: false, msg: 'Venta no encontrada.' });

    const [detalle] = await pool.query(
      `SELECT d.*, pr.nombre FROM venta_detalle d JOIN productos pr ON pr.id_producto = d.id_producto WHERE d.id_venta = ?`, [id]);

    res.json({ ok: true, venta: venta[0], detalle });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al obtener venta.', error: err.message });
  }
}

// POST /api/ventas -> Cliente compra (o empleado factura para un cliente)
async function crear(req, res) {
  const conn = await pool.getConnection();
  try {
    const { id_cliente, items, metodo_pago } = req.body;
    // items: [{ id_producto, cantidad, precio_unitario }]
    let idClienteFinal = id_cliente;

    if (req.user.rol === 'cliente') {
      const [clienteRow] = await conn.query('SELECT id_cliente FROM clientes WHERE id_usuario = ?', [req.user.id_usuario]);
      if (clienteRow.length === 0) return res.status(400).json({ ok: false, msg: 'Perfil de cliente no encontrado.' });
      idClienteFinal = clienteRow[0].id_cliente;
    }

    if (!idClienteFinal || !items || items.length === 0) {
      return res.status(400).json({ ok: false, msg: 'Cliente e items son obligatorios.' });
    }

    // Validar stock disponible
    for (const it of items) {
      const [prod] = await conn.query('SELECT stock, nombre FROM productos WHERE id_producto = ?', [it.id_producto]);
      if (prod.length === 0) return res.status(404).json({ ok: false, msg: `Producto ${it.id_producto} no existe.` });
      if (prod[0].stock < it.cantidad) {
        return res.status(400).json({ ok: false, msg: `Stock insuficiente para "${prod[0].nombre}". Disponible: ${prod[0].stock}` });
      }
    }

    const subtotal = items.reduce((sum, it) => sum + it.cantidad * it.precio_unitario, 0);
    const impuestos = Math.round(subtotal * 0.19); // IVA 19%
    const total = subtotal + impuestos;
    const numero_factura = generarNumeroFactura('VENT');

    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO ventas (numero_factura, id_cliente, id_usuario_registra, subtotal, impuestos, total, metodo_pago, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pagada')`,
      [numero_factura, idClienteFinal, req.user.rol !== 'cliente' ? req.user.id_usuario : null, subtotal, impuestos, total, metodo_pago || 'efectivo']
    );
    const id_venta = result.insertId;

    for (const it of items) {
      const sub = it.cantidad * it.precio_unitario;
      await conn.query(
        `INSERT INTO venta_detalle (id_venta, id_producto, cantidad, precio_unitario, subtotal) VALUES (?, ?, ?, ?, ?)`,
        [id_venta, it.id_producto, it.cantidad, it.precio_unitario, sub]
      );
      await conn.query('UPDATE productos SET stock = stock - ? WHERE id_producto = ?', [it.cantidad, it.id_producto]);
    }

    await conn.commit();
    res.status(201).json({ ok: true, msg: 'Compra realizada correctamente. ¡Gracias por tu pedido!', id_venta, numero_factura });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ ok: false, msg: 'Error al registrar la venta.', error: err.message });
  } finally {
    conn.release();
  }
}

async function actualizarEstado(req, res) {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    await pool.query('UPDATE ventas SET estado = ? WHERE id_venta = ?', [estado, id]);
    res.json({ ok: true, msg: 'Estado de venta actualizado.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al actualizar estado.', error: err.message });
  }
}

// GET /api/ventas/:id/factura -> imprime factura PDF (cliente solo la suya)
async function imprimirFactura(req, res) {
  try {
    const { id } = req.params;
    const [venta] = await pool.query(
      `SELECT v.*, u.nombre, u.apellido, u.correo, u.telefono, u.direccion, cl.documento, cl.id_usuario
       FROM ventas v JOIN clientes cl ON cl.id_cliente = v.id_cliente JOIN usuarios u ON u.id_usuario = cl.id_usuario
       WHERE v.id_venta = ?`, [id]);
    if (venta.length === 0) return res.status(404).json({ ok: false, msg: 'Venta no encontrada.' });

    const v = venta[0];
    if (req.user.rol === 'cliente' && v.id_usuario !== req.user.id_usuario) {
      return res.status(403).json({ ok: false, msg: 'No tienes permiso para ver esta factura.' });
    }

    const [detalle] = await pool.query(
      `SELECT d.cantidad, d.precio_unitario, d.subtotal, pr.nombre
       FROM venta_detalle d JOIN productos pr ON pr.id_producto = d.id_producto WHERE d.id_venta = ?`, [id]);

    generarFacturaPDF(res, {
      tipo: 'venta',
      numero_factura: v.numero_factura,
      fecha: new Date(v.fecha_venta).toLocaleString('es-CO', { timeZone: 'America/Bogota' }),
      tercero: { nombre: `${v.nombre} ${v.apellido}`, documento: v.documento, telefono: v.telefono, direccion: v.direccion },
      items: detalle.map(d => ({ nombre: d.nombre, cantidad: d.cantidad, precio_unitario: d.precio_unitario, subtotal: d.subtotal })),
      subtotal: v.subtotal,
      impuestos: v.impuestos,
      total: v.total,
    });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al generar factura.', error: err.message });
  }
}

module.exports = { listar, obtener, crear, actualizarEstado, imprimirFactura };
