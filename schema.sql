
-- Crear y seleccionar la base de datos
CREATE DATABASE IF NOT EXISTS gestor_tareas
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE gestor_tareas;


CREATE TABLE IF NOT EXISTS usuarios (
    id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    nombre      VARCHAR(100)    NOT NULL,
    email       VARCHAR(150)    NOT NULL,
    api_key     VARCHAR(100)    NOT NULL,           -- Equivale a 'eval-s12-2024'
    rol         ENUM('admin', 'usuario')
                                NOT NULL DEFAULT 'usuario',
    activo      TINYINT(1)      NOT NULL DEFAULT 1,
    creado_en   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
                                         ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    UNIQUE KEY uq_email   (email),
    UNIQUE KEY uq_api_key (api_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Usuarios que pueden acceder a la API del gestor de tareas';


CREATE TABLE IF NOT EXISTS tareas (
    id            INT UNSIGNED    NOT NULL AUTO_INCREMENT,   -- Equivale a nextId del JSON
    descripcion   VARCHAR(500)    NOT NULL,                  -- Texto de la tarea
    completada    TINYINT(1)      NOT NULL DEFAULT 0,        -- false=0 / true=1
    usuario_id    INT UNSIGNED    NULL,                      -- Quién creó la tarea (opcional)
    creado_en     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    actualizado   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
                                           ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    KEY idx_completada  (completada),
    KEY idx_usuario_id  (usuario_id),
    KEY idx_descripcion (descripcion(100)),          -- Para el filtro ?nombre= del GET

    CONSTRAINT fk_tareas_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios (id)
        ON DELETE SET NULL
        ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Tareas del gestor — equivale a data/tareas.json';



CREATE TABLE IF NOT EXISTS historial_acciones (
    id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
    tarea_id    INT UNSIGNED    NULL,                        -- NULL si la tarea fue eliminada
    accion      ENUM('CREAR', 'COMPLETAR', 'ELIMINAR')
                                NOT NULL,
    usuario_id  INT UNSIGNED    NULL,
    detalle     JSON            NULL,                        -- Snapshot del estado de la tarea
    realizado_en DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),
    KEY idx_historial_tarea   (tarea_id),
    KEY idx_historial_usuario (usuario_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  COMMENT='Auditoría de acciones realizadas sobre las tareas';




-- Usuario de sistema (equivale a la API key del proyecto)
INSERT INTO usuarios (nombre, email, api_key, rol) VALUES
    ('Administrador', 'admin@gestor-tareas.local', 'eval-s12-2024', 'admin');


ALTER TABLE tareas AUTO_INCREMENT = 5;

INSERT INTO tareas (id, descripcion, completada, usuario_id) VALUES
    (1, 'aprender node.js',            0, 1),
    (2, 'crear frontend profesional',  1, 1),
    (4, 'tareasnvas',                  0, 1);

-- Registrar la migración en el historial
INSERT INTO historial_acciones (tarea_id, accion, usuario_id, detalle) VALUES
    (1, 'CREAR', 1, '{"descripcion":"aprender node.js","completada":false}'),
    (2, 'CREAR', 1, '{"descripcion":"crear frontend profesional","completada":false}'),
    (2, 'COMPLETAR', 1, '{"descripcion":"crear frontend profesional","completada":true}'),
    (4, 'CREAR', 1, '{"descripcion":"tareasnvas","completada":false}');




-- tareas pendientes
CREATE OR REPLACE VIEW v_tareas_pendientes AS
    SELECT id, descripcion, creado_en
    FROM tareas
    WHERE completada = 0
    ORDER BY creado_en ASC;

--  tareas completadas
CREATE OR REPLACE VIEW v_tareas_completadas AS
    SELECT id, descripcion, actualizado AS completada_en
    FROM tareas
    WHERE completada = 1
    ORDER BY actualizado DESC;


CREATE OR REPLACE VIEW v_resumen_tareas AS
    SELECT
        COUNT(*)                                 AS total,
        SUM(completada = 0)                      AS pendientes,
        SUM(completada = 1)                      AS completadas,
        ROUND(SUM(completada = 1) * 100.0 / COUNT(*), 1) AS pct_completadas
    FROM tareas;



SELECT 'tareas'             AS tabla, COUNT(*) AS registros FROM tareas
UNION ALL
SELECT 'usuarios',                    COUNT(*)              FROM usuarios
UNION ALL
SELECT 'historial_acciones',          COUNT(*)              FROM historial_acciones;
