const pool = require('../config/db');

async function listar(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM categorias ORDER BY nombre');
    res.json({ ok: true, categorias: rows });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al listar categorías.', error: err.message });
  }
}

async function crear(req, res) {
  try {
    const { nombre, descripcion, icono } = req.body;
    if (!nombre) return res.status(400).json({ ok: false, msg: 'El nombre es obligatorio.' });
    const [result] = await pool.query('INSERT INTO categorias (nombre, descripcion, icono) VALUES (?, ?, ?)', [nombre, descripcion || null, icono || null]);
    res.status(201).json({ ok: true, msg: 'Categoría creada.', id_categoria: result.insertId });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al crear categoría.', error: err.message });
  }
}

async function actualizar(req, res) {
  try {
    const { id } = req.params;
    const { nombre, descripcion, icono } = req.body;
    await pool.query('UPDATE categorias SET nombre = ?, descripcion = ?, icono = ? WHERE id_categoria = ?', [nombre, descripcion, icono, id]);
    res.json({ ok: true, msg: 'Categoría actualizada.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al actualizar categoría.', error: err.message });
  }
}

async function eliminar(req, res) {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM categorias WHERE id_categoria = ?', [id]);
    res.json({ ok: true, msg: 'Categoría eliminada.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'No se pudo eliminar. Puede que existan productos asociados.', error: err.message });
  }
}

module.exports = { listar, crear, actualizar, eliminar };
