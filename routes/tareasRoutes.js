const express = require('express');
const router = express.Router();

const {
    obtenerTareas,
    agregarTarea,
    completarTarea,
    eliminarTarea
} = require('../controllers/tareasController');

const { verificarApiKey } = require('../middlewares/authMiddleware');

// Rutas públicas (sin autenticación)
router.get('/', obtenerTareas);
router.get('/:id', (req, res) => {
    // Endpoint público para obtener una tarea por ID
    res.status(501).json({ ok: false, error: 'Endpoint no implementado' });
});

// Rutas protegidas con API Key (POST, PUT, DELETE)
router.post('/', verificarApiKey, agregarTarea);
router.put('/:id', verificarApiKey, completarTarea);
router.delete('/:id', verificarApiKey, eliminarTarea);

module.exports = router;
