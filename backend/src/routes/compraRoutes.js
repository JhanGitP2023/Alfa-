const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/compraController');
const { verificarToken } = require('../middlewares/auth');
const { soloRoles } = require('../middlewares/checkRole');

router.use(verificarToken, soloRoles('admin', 'empleado'));

router.get('/', ctrl.listar);
router.get('/:id', ctrl.obtener);
router.get('/:id/factura', ctrl.imprimirFactura);
router.post('/', ctrl.crear);
router.put('/:id/estado', ctrl.actualizarEstado);
router.delete('/:id', soloRoles('admin'), ctrl.eliminar);

module.exports = router;
