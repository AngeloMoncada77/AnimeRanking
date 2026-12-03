-- Esquema de la base de datos "pagina_anime".
-- Coincide 1:1 con las entidades TypeORM de api-anime/src/entities.
-- Sirve para crear la BD desde cero (Supabase o PostgreSQL local).

CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario  SERIAL PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  correo      VARCHAR(150) NOT NULL UNIQUE,
  contrasena  VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS animes (
  id_anime         SERIAL PRIMARY KEY,
  titulo           VARCHAR(200) NOT NULL,
  imagen           TEXT,
  puntaje          NUMERIC(4, 2),
  episodios        INTEGER,
  estudio          VARCHAR(100),
  genero           VARCHAR(150),
  posicion_ranking INTEGER
);

CREATE TABLE IF NOT EXISTS favoritos (
  id_favorito SERIAL PRIMARY KEY,
  id_usuario  INTEGER NOT NULL REFERENCES usuarios (id_usuario),
  id_anime    INTEGER NOT NULL REFERENCES animes (id_anime)
);

CREATE TABLE IF NOT EXISTS puntuaciones (
  id_puntuacion SERIAL PRIMARY KEY,
  id_usuario    INTEGER NOT NULL REFERENCES usuarios (id_usuario),
  id_anime      INTEGER NOT NULL REFERENCES animes (id_anime),
  puntaje       INTEGER NOT NULL,
  comentario    TEXT,
  fecha         TIMESTAMP NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_favoritos_usuario ON favoritos (id_usuario);
CREATE INDEX IF NOT EXISTS idx_puntuaciones_usuario ON puntuaciones (id_usuario);
CREATE INDEX IF NOT EXISTS idx_animes_ranking ON animes (posicion_ranking);

-- Seguridad: Row Level Security sin políticas = el rol público (anon, el de la
-- Data API REST de Supabase) no puede leer ni escribir estas tablas. La API
-- NestJS no se afecta porque se conecta como postgres (dueño de las tablas),
-- que omite RLS a menos que se use FORCE ROW LEVEL SECURITY.
ALTER TABLE public.usuarios     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favoritos    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animes       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.puntuaciones ENABLE ROW LEVEL SECURITY;
