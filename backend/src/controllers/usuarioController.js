const bcrypt = require('bcryptjs');
const pool = require('../config/db');

// GET /api/usuarios?rol=empleado
async function listar(req, res) {
  try {
    const { rol } = req.query;
    let sql = `SELECT u.id_usuario, u.nombre, u.apellido, u.correo, u.telefono, u.direccion, u.estado, r.nombre_rol AS rol, u.creado_en
               FROM usuarios u JOIN roles r ON r.id_rol = u.id_rol WHERE 1=1`;
    const params = [];
    if (rol) {
      sql += ' AND r.nombre_rol = ?';
      params.push(rol);
    }
    sql += ' ORDER BY u.creado_en DESC';
    const [rows] = await pool.query(sql, params);
    res.json({ ok: true, usuarios: rows });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al listar usuarios.', error: err.message });
  }
}

// POST /api/usuarios -> Crear empleado o admin (solo admin puede hacerlo)
async function crear(req, res) {
  const conn = await pool.getConnection();
  try {
    const { nombre, apellido, correo, contrasena, telefono, direccion, rol, cargo, salario, fecha_ingreso } = req.body;
    if (!nombre || !apellido || !correo || !contrasena || !rol) {
      return res.status(400).json({ ok: false, msg: 'Nombre, apellido, correo, contraseña y rol son obligatorios.' });
    }

    const [existe] = await conn.query('SELECT id_usuario FROM usuarios WHERE correo = ?', [correo]);
    if (existe.length > 0) return res.status(409).json({ ok: false, msg: 'El correo ya está registrado.' });

    const [rolRow] = await conn.query('SELECT id_rol FROM roles WHERE nombre_rol = ?', [rol]);
    if (rolRow.length === 0) return res.status(400).json({ ok: false, msg: 'Rol inválido.' });

    const hash = await bcrypt.hash(contrasena, 10);

    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO usuarios (nombre, apellido, correo, contrasena, telefono, direccion, id_rol, estado) VALUES (?,?,?,?,?,?,?,1)`,
      [nombre, apellido, correo, hash, telefono || null, direccion || null, rolRow[0].id_rol]
    );

    if (rol === 'empleado') {
      await conn.query(
        `INSERT INTO empleados (id_usuario, cargo, salario, fecha_ingreso) VALUES (?, ?, ?, ?)`,
        [result.insertId, cargo || null, salario || null, fecha_ingreso || null]
      );
    }

    await conn.commit();
    res.status(201).json({ ok: true, msg: `Usuario (${rol}) creado correctamente.`, id_usuario: result.insertId });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ ok: false, msg: 'Error al crear usuario.', error: err.message });
  } finally {
    conn.release();
  }
}

async function actualizar(req, res) {
  try {
    const { id } = req.params;
    const { nombre, apellido, telefono, direccion, estado } = req.body;
    await pool.query('UPDATE usuarios SET nombre=?, apellido=?, telefono=?, direccion=?, estado=? WHERE id_usuario=?',
      [nombre, apellido, telefono, direccion, estado ?? 1, id]);
    res.json({ ok: true, msg: 'Usuario actualizado correctamente.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al actualizar usuario.', error: err.message });
  }
}

async function cambiarEstado(req, res) {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    await pool.query('UPDATE usuarios SET estado = ? WHERE id_usuario = ?', [estado, id]);
    res.json({ ok: true, msg: `Usuario ${estado ? 'activado' : 'desactivado'} correctamente.` });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al cambiar estado.', error: err.message });
  }
}

async function eliminar(req, res) {
  try {
    await pool.query('UPDATE usuarios SET estado = 0 WHERE id_usuario = ?', [req.params.id]);
    res.json({ ok: true, msg: 'Usuario desactivado correctamente.' });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al eliminar usuario.', error: err.message });
  }
}

module.exports = { listar, crear, actualizar, cambiarEstado, eliminar };
