const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reporteController');
const { verificarToken } = require('../middlewares/auth');
const { soloRoles } = require('../middlewares/checkRole');

router.use(verificarToken);

router.get('/ventas/pdf', ctrl.ventasPDF);       // admin, empleado y cliente (filtrado por dueño)
router.get('/ventas/excel', ctrl.ventasExcel);
router.get('/compras/pdf', soloRoles('admin', 'empleado'), ctrl.comprasPDF);
router.get('/compras/excel', soloRoles('admin', 'empleado'), ctrl.comprasExcel);
router.get('/dashboard', soloRoles('admin', 'empleado'), ctrl.dashboard);

module.exports = router;
