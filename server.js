const express = require('express');
const cors = require('cors');
const path = require('path');

const tareasRoutes = require('./routes/tareasRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, 'public')));

// Rutas API
app.use('/api/tareas', tareasRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Manejo de errores
app.use((err, req, res, next) => {
    console.error('Error:', err.stack);
    res.status(500).json({ 
        error: 'Algo salió mal en el servidor',
        mensaje: err.message 
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log('===========================================');
    console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
    console.log('===========================================');
    console.log(`📋 Abre tu navegador en: http://localhost:${PORT}`);
    console.log('🔄 Presiona Ctrl+C para detener el servidor');
    console.log('===========================================');
});
