const pool = require('../config/db');
const { guardarImagen } = require('../utils/storage');

const SELECT_BASE = `
  SELECT p.*, c.nombre AS categoria_nombre, pr.nombre_empresa AS proveedor_nombre
  FROM productos p
  LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
  LEFT JOIN proveedores pr ON pr.id_proveedor = p.id_proveedor
`;

// GET /api/productos?categoria=&estado=&buscar=
async function listar(req, res) {
  try {
    const { categoria, estado, buscar } = req.query;
    let sql = SELECT_BASE + ' WHERE 1=1';
    const params = [];

    if (categoria) {
      sql += ' AND c.nombre = ?';
      params.push(categoria);
    }
    if (estado !== undefined) {
      sql += ' AND p.estado = ?';
      params.push(estado);
    }
    if (buscar) {
      sql += ' AND (p.nombre ILIKE ? OR p.codigo ILIKE ?)';
      params.push(`%${buscar}%`, `%${buscar}%`);
    }
    sql += ' ORDER BY p.creado_en DESC';

    const [rows] = await pool.query(sql, params);
    res.json({ ok: true, productos: rows });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al listar productos.', error: err.message });
  }
}

async function obtener(req, res) {
  try {
    const [rows] = await pool.query(SELECT_BASE + ' WHERE p.id_producto = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ ok: false, msg: 'Producto no encontrado.' });
    res.json({ ok: true, producto: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al obtener producto.', error: err.message });
  }
}

async function crear(req, res) {
  try {
    const { codigo, nombre, descripcion, id_categoria, id_proveedor, precio_compra, precio_venta, stock, stock_minimo, presentacion } = req.body;
    if (!nombre || !id_categoria || !precio_venta) {
      return res.status(400).json({ ok: false, msg: 'Nombre, categoría y precio de venta son obligatorios.' });
    }
    const imagen = req.file ? await guardarImagen(req.file) : (req.body.imagen || null);

    const [result] = await pool.query(
      `INSERT INTO productos (codigo, nombre, descripcion, id_categoria, id_proveedor, precio_compra, precio_venta, stock, stock_minimo, presentacion, imagen, creado_por)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [codigo || null, nombre, descripcion || null, id_categoria, id_proveedor || null, precio_compra || 0, precio_venta, stock || 0, stock_minimo || 5, presentacion || null, imagen, req.user.id_usuario]
    );
    res.status(201).json({ ok: true, msg: 'Producto creado correctamente.', id_producto: result.insertId });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al crear producto.', error: err.message });
  }
}

async function actualizar(req, res) {
  try {
    const { id } = req.params;
    const { codigo, nombre, descripcion, id_categoria, id_proveedor, precio_compra, precio_venta, stock, stock_minimo, presentacion, estado } = req.body;

    const [actual] = await pool.query('SELECT imagen FROM productos WHERE id_producto = ?', [id]);
    if (actual.length === 0) return res.status(404).json({ ok: false, msg: 'Producto no encontrado.' });

    const imagen = req.file ? await guardarImagen(req.file) : actual[0].imagen;

    await pool.query(
      `UPDATE productos SET codigo=?, nombre=?, descripcion=?, id_categoria=?, id_proveedor=?, precio_compra=?, precio_venta=?, stock=?, stock_minimo=?, presentacion=?, imagen=?, estado=?
       WHERE id_producto = ?`,
      [codigo || null, nombre, descripcion || null, id_categoria, id_proveedor || null, Number(precio_compra) || 0, Number(precio_venta) || 0, Number(stock) || 0, Number(stock_minimo) || 0, presentacion || null, imagen, estado ?? 1, id]
    );
    res.json({ ok: true, msg: 'Producto actualizado correctamente.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al actualizar producto.', error: err.message });
  }
}

async function eliminar(req, res) {
  try {
    const { id } = req.params;
    // Soft delete: marcamos como inactivo en lugar de borrar (preserva historial de compras/ventas)
    await pool.query('UPDATE productos SET estado = 0 WHERE id_producto = ?', [id]);
    res.json({ ok: true, msg: 'Producto desactivado correctamente.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al eliminar producto.', error: err.message });
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
