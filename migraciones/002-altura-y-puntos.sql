-- Altura con listón, mejora en concursos y puntuación 20→10 del club
ALTER TABLE pruebas DROP CONSTRAINT pruebas_medida_check;
ALTER TABLE pruebas ADD CONSTRAINT pruebas_medida_check CHECK (medida IN ('tiempo','metros','altura'));
UPDATE pruebas SET medida = 'altura', intentos = 3 WHERE nombre IN ('Altura','Pértiga');
UPDATE pruebas SET intentos = 3 WHERE medida = 'metros';
UPDATE pruebas SET intentos = 1 WHERE medida = 'tiempo';
ALTER TABLE categoria_pruebas ADD COLUMN IF NOT EXISTS alturas NUMERIC(5,2)[] NOT NULL DEFAULT '{}';
ALTER TABLE marcas ADD COLUMN IF NOT EXISTS detalle TEXT;
ALTER TABLE marcas DROP CONSTRAINT marcas_estado_check;
ALTER TABLE marcas ADD CONSTRAINT marcas_estado_check CHECK (estado IN ('valida','nulo','no_presentado','descalificado','pasa','en_curso'));
ALTER TABLE marcas_historial ADD COLUMN IF NOT EXISTS detalle TEXT;
ALTER TABLE categorias DROP CONSTRAINT categorias_puntuacion_general_check;
ALTER TABLE categorias ADD CONSTRAINT categorias_puntuacion_general_check CHECK (puntuacion_general IN ('puntos_club','suma_puestos','puntos_puesto'));
ALTER TABLE categorias ALTER COLUMN puntuacion_general SET DEFAULT 'puntos_club';
ALTER TABLE categorias ADD COLUMN IF NOT EXISTS puntos_max INT NOT NULL DEFAULT 20 CHECK (puntos_max BETWEEN 1 AND 1000);
ALTER TABLE categorias ADD COLUMN IF NOT EXISTS puntos_min INT NOT NULL DEFAULT 10 CHECK (puntos_min BETWEEN 0 AND 1000);
UPDATE categorias SET puntuacion_general = 'puntos_club';
CREATE OR REPLACE FUNCTION registrar_historial_marca() RETURNS trigger AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO marcas_historial (marca_id, inscripcion_id, categoria_prueba_id, intento, valor, estado, detalle, version, dispositivo, operacion)
    VALUES (OLD.id, OLD.inscripcion_id, OLD.categoria_prueba_id, OLD.intento, OLD.valor, OLD.estado, OLD.detalle, OLD.version, OLD.dispositivo, 'borrado');
    RETURN OLD;
  END IF;
  INSERT INTO marcas_historial (marca_id, inscripcion_id, categoria_prueba_id, intento, valor, estado, detalle, version, dispositivo, operacion)
  VALUES (NEW.id, NEW.inscripcion_id, NEW.categoria_prueba_id, NEW.intento, NEW.valor, NEW.estado, NEW.detalle, NEW.version, NEW.dispositivo, lower(TG_OP));
  RETURN NEW;
END; $$ LANGUAGE plpgsql;
