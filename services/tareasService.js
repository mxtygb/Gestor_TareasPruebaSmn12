// services/tareasService.js

/**
 * Valida que los campos requeridos de una tarea estén presentes y no vacíos.
 * @param {Object} body - Cuerpo de la petición
 * @returns {{ valido: boolean, error?: string }}
 */
function validarDatos(body) {
    const { descripcion } = body;

    if (!descripcion || descripcion.trim() === '') {
        return { valido: false, error: 'El campo descripcion es requerido' };
    }

    return { valido: true };
}

/**
 * Limpia y normaliza los campos de una tarea antes de guardarlos.
 * @param {Object} body - Cuerpo de la petición
 * @returns {Object} - Datos normalizados
 */
function prepararItem(body) {
    return {
        descripcion: body.descripcion.trim().toLowerCase()
    };
}

module.exports = { validarDatos, prepararItem };
