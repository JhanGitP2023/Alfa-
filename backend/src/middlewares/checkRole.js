/**
 * Restringe el acceso a una ruta según el/los rol(es) permitido(s).
 * Uso: soloRoles('admin', 'empleado')
 */
function soloRoles(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ ok: false, msg: 'No autenticado.' });
    }
    if (!rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({ ok: false, msg: 'No tienes permisos para acceder a este recurso.' });
    }
    next();
  };
}

/**
 * Restringe el acceso según permisos específicos asignados al rol del usuario.
 * Uso: tienePermiso('productos.crear')
 */
function tienePermiso(...permisosRequeridos) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ ok: false, msg: 'No autenticado.' });
    }
    const permisosUsuario = req.user.permisos || [];
    const autorizado = permisosRequeridos.some(p => permisosUsuario.includes(p));
    if (!autorizado) {
      return res.status(403).json({ ok: false, msg: 'Permiso insuficiente para esta acción.' });
    }
    next();
  };
}

module.exports = { soloRoles, tienePermiso };
