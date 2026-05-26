# 📋 Gestor de Tareas Profesional

Aplicación REST API construida con Node.js y Express para gestionar tareas.

## 🚀 Instalación y uso

### 1. Instalar dependencias:
```bash
npm install
```

### 2. Iniciar el servidor:
```bash
npm start
```

### 3. Abrir en el navegador:
```
http://localhost:3000
```

## 📁 Estructura del proyecto

```
gestor-tareas-corregido/
├── package.json
├── server.js                        # Servidor Express
├── controllers/
│   └── tareasController.js          # Lógica de controladores
├── services/
│   └── tareasService.js             # Capa de servicios (validación y normalización)
├── middlewares/
│   └── authMiddleware.js            # Middleware de autenticación con API Key
├── routes/
│   └── tareasRoutes.js              # Rutas de la API
└── public/
    ├── index.html
    ├── script.js
    └── style.css
```

## 🎯 Endpoints

| Método | Ruta                  | Descripción                  | Auth requerida |
|--------|-----------------------|------------------------------|----------------|
| GET    | /api/tareas           | Listar todas las tareas      | No             |
| GET    | /api/tareas?nombre=   | Buscar tareas por descripción | No             |
| GET    | /api/tareas/:id       | Obtener tarea por ID         | No             |
| POST   | /api/tareas           | Crear nueva tarea            | 🔒 API Key    |
| PUT    | /api/tareas/:id       | Marcar tarea como completada | 🔒 API Key    |
| DELETE | /api/tareas/:id       | Eliminar tarea               | 🔒 API Key    |

## 🔒 Seguridad

### API Key

Los endpoints de escritura (POST, PUT, DELETE) requieren el siguiente header en cada petición:

```
x-api-key: eval-s12-2024
```

Sin este header, el servidor responde con **status 401 Unauthorized**:

```json
{
  "ok": false,
  "error": "API key inválida o ausente"
}
```

**Cómo agregarlo en Postman:**
1. Abre la pestaña `Headers` de la petición.
2. Agrega una nueva fila: `Key = x-api-key` | `Value = eval-s12-2024`.
3. Envía la petición — debe retornar 201 si los datos del body son válidos.

> ⚠️ En producción, la API Key debe almacenarse en variables de entorno (archivo `.env`), nunca hardcodeada en el código.

### HTTPS

HTTPS es el protocolo HTTP con cifrado TLS/SSL. Protege los datos que viajan entre el cliente y el servidor, impidiendo que un atacante intermediario pueda leer o modificar las peticiones (ataque man-in-the-middle). En producción es obligatorio, especialmente cuando se transmiten credenciales, tokens o datos sensibles como la API Key de esta aplicación. Sin HTTPS, cualquier persona en la misma red podría interceptar el header `x-api-key` y usarlo para realizar operaciones no autorizadas.

## 🧱 Capa de servicios (`services/`)

El archivo `services/tareasService.js` contiene la lógica de negocio desacoplada del controlador:

- **`validarDatos(body)`** → verifica que los campos requeridos estén presentes. Retorna `{ valido: true }` o `{ valido: false, error: 'mensaje' }`.
- **`prepararItem(body)`** → limpia y normaliza los datos: aplica `.trim()` y `.toLowerCase()` a los strings antes de guardarlos.

## 🔍 Búsqueda por query string

El endpoint `GET /api/tareas` acepta el parámetro opcional `?nombre=texto` para filtrar resultados:

```
GET /api/tareas                  → retorna todas las tareas
GET /api/tareas?nombre=node      → retorna solo las que contienen 'node' en la descripción
GET /api/tareas?nombre=xyz       → retorna { total: 0, items: [] } con status 200
```

La búsqueda es **case-insensitive** (no distingue mayúsculas de minúsculas).
