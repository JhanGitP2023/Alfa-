const pool = require('../config/db');

async function listar(req, res) {
  try {
    const { buscar } = req.query;
    let sql = 'SELECT * FROM proveedores WHERE 1=1';
    const params = [];
    if (buscar) {
      sql += ' AND (nombre_empresa ILIKE ? OR nit ILIKE ?)';
      params.push(`%${buscar}%`, `%${buscar}%`);
    }
    sql += ' ORDER BY nombre_empresa';
    const [rows] = await pool.query(sql, params);
    res.json({ ok: true, proveedores: rows });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al listar proveedores.', error: err.message });
  }
}

async function obtener(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM proveedores WHERE id_proveedor = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ ok: false, msg: 'Proveedor no encontrado.' });
    res.json({ ok: true, proveedor: rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al obtener proveedor.', error: err.message });
  }
}

async function crear(req, res) {
  try {
    const { nombre_empresa, nit, nombre_contacto, telefono, correo, direccion, ciudad, categoria_suministro } = req.body;
    if (!nombre_empresa) return res.status(400).json({ ok: false, msg: 'El nombre de la empresa es obligatorio.' });

    const [result] = await pool.query(
      `INSERT INTO proveedores (nombre_empresa, nit, nombre_contacto, telefono, correo, direccion, ciudad, categoria_suministro)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nombre_empresa, nit || null, nombre_contacto || null, telefono || null, correo || null, direccion || null, ciudad || null, categoria_suministro || null]
    );
    res.status(201).json({ ok: true, msg: 'Proveedor creado correctamente.', id_proveedor: result.insertId });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al crear proveedor.', error: err.message });
  }
}

async function actualizar(req, res) {
  try {
    const { id } = req.params;
    const { nombre_empresa, nit, nombre_contacto, telefono, correo, direccion, ciudad, categoria_suministro, estado } = req.body;
    await pool.query(
      `UPDATE proveedores SET nombre_empresa=?, nit=?, nombre_contacto=?, telefono=?, correo=?, direccion=?, ciudad=?, categoria_suministro=?, estado=?
       WHERE id_proveedor = ?`,
      [nombre_empresa, nit || null, nombre_contacto || null, telefono || null, correo || null, direccion || null, ciudad || null, categoria_suministro || null, estado ?? 1, id]
    );
    res.json({ ok: true, msg: 'Proveedor actualizado correctamente.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al actualizar proveedor.', error: err.message });
  }
}

async function eliminar(req, res) {
  try {
    await pool.query('UPDATE proveedores SET estado = 0 WHERE id_proveedor = ?', [req.params.id]);
    res.json({ ok: true, msg: 'Proveedor desactivado correctamente.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al eliminar proveedor.', error: err.message });
  }
}

module.exports = { listar, obtener, crear, actualizar, eliminar };
