const fs   = require('fs');
const path = require('path');
const TareasService = require('../services/tareasService');

// Ruta al archivo JSON que actúa como base de datos
const DB_PATH = path.join(__dirname, '../data/tareas.json');

// Lee los datos desde el archivo JSON
function leerDatos() {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
}

// Guarda los datos en el archivo JSON (persiste entre reinicios)
function guardarDatos(datos) {
    fs.writeFileSync(DB_PATH, JSON.stringify(datos, null, 2), 'utf-8');
}

// GET /api/tareas  —  con filtro opcional ?nombre=
const obtenerTareas = (req, res) => {
    console.log('📋 Obteniendo tareas...');
    const { tareas } = leerDatos();
    const { nombre } = req.query;

    let resultado = tareas;

    if (nombre && nombre.trim() !== '') {
        const busqueda = nombre.trim().toLowerCase();
        resultado = tareas.filter(t =>
            t.descripcion.toLowerCase().includes(busqueda)
        );
        console.log(`🔍 Filtro: "${busqueda}" → ${resultado.length} resultado(s)`);
    }

    res.status(200).json({ ok: true, total: resultado.length, items: resultado });
};

// POST /api/tareas
const agregarTarea = (req, res) => {
    console.log('➕ Intentando agregar tarea:', req.body);

    const { valido, error } = TareasService.validarDatos(req.body);
    if (!valido) {
        console.log('❌ Validación fallida:', error);
        return res.status(400).json({ ok: false, error });
    }

    const datosSeguros = TareasService.prepararItem(req.body);

    const datos = leerDatos();
    const nuevaTarea = {
        id: datos.nextId++,
        descripcion: datosSeguros.descripcion,
        completada: false
    };
    datos.tareas.push(nuevaTarea);
    guardarDatos(datos);

    console.log('✅ Tarea guardada en disco:', nuevaTarea);
    res.status(201).json({ ok: true, item: nuevaTarea });
};

// PUT /api/tareas/:id
const completarTarea = (req, res) => {
    const id = parseInt(req.params.id);
    console.log(`✓ Completando tarea ID: ${id}`);

    const datos = leerDatos();
    const tarea = datos.tareas.find(t => t.id === id);

    if (!tarea) {
        return res.status(404).json({ ok: false, error: 'Tarea no encontrada' });
    }

    tarea.completada = true;
    guardarDatos(datos);

    console.log('✅ Tarea completada y guardada:', tarea);
    res.status(200).json({ ok: true, item: tarea });
};

// DELETE /api/tareas/:id
const eliminarTarea = (req, res) => {
    const id = parseInt(req.params.id);
    console.log(`🗑 Eliminando tarea ID: ${id}`);

    const datos = leerDatos();
    const antes = datos.tareas.length;
    datos.tareas = datos.tareas.filter(t => t.id !== id);

    if (datos.tareas.length === antes) {
        return res.status(404).json({ ok: false, error: 'Tarea no encontrada' });
    }

    guardarDatos(datos);
    console.log('✅ Tarea eliminada y guardada');
    res.status(200).json({ ok: true, mensaje: 'Tarea eliminada correctamente' });
};

module.exports = { obtenerTareas, agregarTarea, completarTarea, eliminarTarea };
