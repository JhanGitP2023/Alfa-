const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
require('dotenv').config();

// Genera el token JWT incluyendo rol y permisos del usuario
async function generarToken(usuario) {
  const [permisosRows] = await pool.query(
    `SELECT p.nombre_permiso FROM rol_permisos rp
     JOIN permisos p ON p.id_permiso = rp.id_permiso
     WHERE rp.id_rol = ?`,
    [usuario.id_rol]
  );
  const permisos = permisosRows.map(p => p.nombre_permiso);

  const [rolRow] = await pool.query('SELECT nombre_rol FROM roles WHERE id_rol = ?', [usuario.id_rol]);
  const rol = rolRow[0]?.nombre_rol || 'cliente';

  const payload = {
    id_usuario: usuario.id_usuario,
    nombre: usuario.nombre,
    apellido: usuario.apellido,
    correo: usuario.correo,
    rol,
    permisos,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '8h' });
  return { token, payload };
}

// POST /api/auth/register  -> Registro público (siempre como CLIENTE)
async function register(req, res) {
  const conn = await pool.getConnection();
  try {
    const { nombre, apellido, correo, contrasena, telefono, direccion, tipo_documento, documento, ciudad } = req.body;

    if (!nombre || !apellido || !correo || !contrasena) {
      return res.status(400).json({ ok: false, msg: 'Nombre, apellido, correo y contraseña son obligatorios.' });
    }
    if (contrasena.length < 6) {
      return res.status(400).json({ ok: false, msg: 'La contraseña debe tener al menos 6 caracteres.' });
    }

    const [existe] = await conn.query('SELECT id_usuario FROM usuarios WHERE correo = ?', [correo]);
    if (existe.length > 0) {
      return res.status(409).json({ ok: false, msg: 'Ya existe una cuenta registrada con este correo.' });
    }

    const [rolCliente] = await conn.query("SELECT id_rol FROM roles WHERE nombre_rol = 'cliente'");
    const id_rol = rolCliente[0].id_rol;

    const hash = await bcrypt.hash(contrasena, 10);

    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO usuarios (nombre, apellido, correo, contrasena, telefono, direccion, id_rol, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1)`,
      [nombre, apellido, correo, hash, telefono || null, direccion || null, id_rol]
    );

    await conn.query(
      `INSERT INTO clientes (id_usuario, tipo_documento, documento, ciudad) VALUES (?, ?, ?, ?)`,
      [result.insertId, tipo_documento || 'CC', documento || null, ciudad || null]
    );

    await conn.commit();

    const usuario = { id_usuario: result.insertId, nombre, apellido, correo, id_rol };
    const { token, payload } = await generarToken(usuario);

    res.status(201).json({ ok: true, msg: 'Registro exitoso. ¡Bienvenido/a a Alfa!', token, usuario: payload });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ ok: false, msg: 'Error al registrar el usuario.', error: err.message });
  } finally {
    conn.release();
  }
}

// POST /api/auth/login  -> Login para cliente, empleado o admin
async function login(req, res) {
  try {
    const { correo, contrasena } = req.body;
    if (!correo || !contrasena) {
      return res.status(400).json({ ok: false, msg: 'Correo y contraseña son obligatorios.' });
    }

    const [rows] = await pool.query('SELECT * FROM usuarios WHERE correo = ?', [correo]);
    if (rows.length === 0) {
      return res.status(401).json({ ok: false, msg: 'Credenciales inválidas.' });
    }

    const usuario = rows[0];
    if (usuario.estado === 0) {
      return res.status(403).json({ ok: false, msg: 'Tu cuenta se encuentra inactiva. Contacta al administrador.' });
    }

    const passwordValida = await bcrypt.compare(contrasena, usuario.contrasena);
    if (!passwordValida) {
      return res.status(401).json({ ok: false, msg: 'Credenciales inválidas.' });
    }

    await pool.query('UPDATE usuarios SET ultimo_login = NOW() WHERE id_usuario = ?', [usuario.id_usuario]);

    const { token, payload } = await generarToken(usuario);
    res.json({ ok: true, msg: `Bienvenido/a ${usuario.nombre}`, token, usuario: payload });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, msg: 'Error al iniciar sesión.', error: err.message });
  }
}

// GET /api/auth/perfil -> Devuelve datos del usuario autenticado
async function perfil(req, res) {
  try {
    const [rows] = await pool.query(
      `SELECT u.id_usuario, u.nombre, u.apellido, u.correo, u.telefono, u.direccion, r.nombre_rol AS rol
       FROM usuarios u JOIN roles r ON r.id_rol = u.id_rol WHERE u.id_usuario = ?`,
      [req.user.id_usuario]
    );
    if (rows.length === 0) return res.status(404).json({ ok: false, msg: 'Usuario no encontrado.' });
    res.json({ ok: true, usuario: rows[0], permisos: req.user.permisos });
  } catch (err) {
    res.status(500).json({ ok: false, msg: 'Error al obtener el perfil.', error: err.message });
  }
}

module.exports = { register, login, perfil };
