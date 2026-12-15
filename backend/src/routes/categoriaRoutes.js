const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/categoriaController');
const { verificarToken } = require('../middlewares/auth');
const { soloRoles } = require('../middlewares/checkRole');

router.get('/', ctrl.listar); // pública (catálogo)
router.post('/', verificarToken, soloRoles('admin'), ctrl.crear);
router.put('/:id', verificarToken, soloRoles('admin'), ctrl.actualizar);
router.delete('/:id', verificarToken, soloRoles('admin'), ctrl.eliminar);

module.exports = router;
