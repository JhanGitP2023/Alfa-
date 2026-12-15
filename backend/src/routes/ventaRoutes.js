const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/ventaController');
const { verificarToken } = require('../middlewares/auth');
const { soloRoles } = require('../middlewares/checkRole');

router.use(verificarToken); // admin, empleado y cliente autenticados

router.get('/', ctrl.listar);
router.get('/:id', ctrl.obtener);
router.get('/:id/factura', ctrl.imprimirFactura);
router.post('/', ctrl.crear); // cliente compra o empleado factura
router.put('/:id/estado', soloRoles('admin', 'empleado'), ctrl.actualizarEstado);

module.exports = router;
