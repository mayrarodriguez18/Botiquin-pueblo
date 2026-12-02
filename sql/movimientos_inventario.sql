-- Script de creación: historial de movimientos de inventario
-- Ejecutar en PostgreSQL (pgAdmin o psql) antes de iniciar el backend.

CREATE TABLE IF NOT EXISTS movimientos_inventario (
    id_movimiento       SERIAL PRIMARY KEY,
    tipo_movimiento     VARCHAR(20) NOT NULL CHECK (tipo_movimiento IN ('ENTRADA', 'SALIDA')),
    id_medicamento      INT NULL,
    id_lote             INT NULL,
    id_centro           INT NULL,
    id_centro_origen    INT NULL,
    id_centro_destino   INT NULL,
    id_inventario       INT NULL,
    cantidad            INT NOT NULL DEFAULT 0,
    id_usuario          INT NULL,
    fecha_movimiento    TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    descripcion         VARCHAR(255) NULL,
    CONSTRAINT fk_mov_medicamento FOREIGN KEY (id_medicamento) REFERENCES medicamentos (id_medicamento) ON DELETE SET NULL,
    CONSTRAINT fk_mov_lote         FOREIGN KEY (id_lote)        REFERENCES lotes (id_lote)             ON DELETE SET NULL,
    CONSTRAINT fk_mov_centro       FOREIGN KEY (id_centro)      REFERENCES centros_salud (id_centro)  ON DELETE SET NULL,
    CONSTRAINT fk_mov_centro_origen   FOREIGN KEY (id_centro_origen)  REFERENCES centros_salud (id_centro) ON DELETE SET NULL,
    CONSTRAINT fk_mov_centro_destino  FOREIGN KEY (id_centro_destino) REFERENCES centros_salud (id_centro) ON DELETE SET NULL,
    CONSTRAINT fk_mov_usuario      FOREIGN KEY (id_usuario)     REFERENCES usuarios (id_user)         ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_mov_centro ON movimientos_inventario (id_centro);
CREATE INDEX IF NOT EXISTS idx_mov_tipo   ON movimientos_inventario (tipo_movimiento);
CREATE INDEX IF NOT EXISTS idx_mov_fecha  ON movimientos_inventario (fecha_movimiento DESC);