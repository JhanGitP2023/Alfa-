const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/usuarioController');
const { verificarToken } = require('../middlewares/auth');
const { soloRoles } = require('../middlewares/checkRole');

router.use(verificarToken, soloRoles('admin'));

router.get('/', ctrl.listar);
router.post('/', ctrl.crear);
router.put('/:id', ctrl.actualizar);
router.patch('/:id/estado', ctrl.cambiarEstado);
router.delete('/:id', ctrl.eliminar);

module.exports = router;
