const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/productoController');
const { verificarToken } = require('../middlewares/auth');
const { soloRoles } = require('../middlewares/checkRole');
const upload = require('../middlewares/upload');

router.get('/', ctrl.listar);       // pública: catálogo de tienda
router.get('/:id', ctrl.obtener);   // pública

router.post('/', verificarToken, soloRoles('admin', 'empleado'), upload.single('imagen'), ctrl.crear);
router.put('/:id', verificarToken, soloRoles('admin', 'empleado'), upload.single('imagen'), ctrl.actualizar);
router.delete('/:id', verificarToken, soloRoles('admin'), ctrl.eliminar);

module.exports = router;
