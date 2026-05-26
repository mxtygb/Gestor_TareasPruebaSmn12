// middlewares/authMiddleware.js

// Clave definida en el servidor — en producción iría en variables de entorno
const API_KEY = 'eval-s12-2024';

/**
 * Middleware que verifica que la petición incluya el header x-api-key correcto.
 * Protege los endpoints de escritura (POST, PUT, DELETE).
 */
function verificarApiKey(req, res, next) {
    const keyRecibida = req.headers['x-api-key'];

    if (!keyRecibida || keyRecibida !== API_KEY) {
        return res.status(401).json({
            ok: false,
            error: 'API key inválida o ausente'
        });
    }

    next(); // clave correcta → continúa al controlador
}

module.exports = { verificarApiKey };
