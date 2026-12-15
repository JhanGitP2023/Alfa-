const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Verifica el token JWT enviado en el header Authorization: Bearer <token>
 * y adjunta la información del usuario (payload) a req.user
 */
function verificarToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ ok: false, msg: 'Acceso denegado. Token no proporcionado.' });
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = payload; // { id_usuario, nombre, correo, rol, permisos }
    next();
  } catch (err) {
    return res.status(401).json({ ok: false, msg: 'Token inválido o expirado.' });
  }
}

module.exports = { verificarToken };
