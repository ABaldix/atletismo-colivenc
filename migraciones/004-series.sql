ALTER TABLE categoria_pruebas ADD COLUMN IF NOT EXISTS por_serie INT CHECK (por_serie BETWEEN 2 AND 12);
CREATE TABLE IF NOT EXISTS series (id SERIAL PRIMARY KEY, categoria_prueba_id INT NOT NULL REFERENCES categoria_pruebas(id) ON DELETE CASCADE, inscripcion_id INT NOT NULL REFERENCES inscripciones(id) ON DELETE CASCADE, serie INT NOT NULL CHECK (serie BETWEEN 1 AND 99), calle INT NOT NULL CHECK (calle BETWEEN 1 AND 20), UNIQUE (categoria_prueba_id, inscripcion_id));
CREATE INDEX IF NOT EXISTS idx_series_cp ON series(categoria_prueba_id);
