const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/proveedorController');
const { verificarToken } = require('../middlewares/auth');
const { soloRoles } = require('../middlewares/checkRole');

router.use(verificarToken, soloRoles('admin', 'empleado'));

router.get('/', ctrl.listar);
router.get('/:id', ctrl.obtener);
router.post('/', ctrl.crear);
router.put('/:id', ctrl.actualizar);
router.delete('/:id', soloRoles('admin'), ctrl.eliminar);

module.exports = router;
