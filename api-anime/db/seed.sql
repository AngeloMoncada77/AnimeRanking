-- Datos semilla de la base de datos "pagina_anime".
-- Generado por db/dump-local.mjs desde la BD local.
-- Se ejecuta DESPUÉS de schema.sql (ver db/apply.mjs).

BEGIN;

-- usuarios: 3 fila(s)
INSERT INTO usuarios (id_usuario, nombre, correo, contrasena) VALUES (1, 'Mikel', 'mikel3132056411@gmail.com', 'mikel123');
INSERT INTO usuarios (id_usuario, nombre, correo, contrasena) VALUES (2, 'juanpablo', 'juan@gmail.com', '123456');
INSERT INTO usuarios (id_usuario, nombre, correo, contrasena) VALUES (3, 'mikel', 'mikel.123@gmail.com', 'mikel999');

-- animes: 12 fila(s)
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (1, 'Fullmetal Alchemist: Brotherhood', 'https://cdn.myanimelist.net/images/anime/1208/94745l.jpg', '9.10', 64, 'Bones', 'Action, Adventure', 1);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (2, 'Steins;Gate', 'https://cdn.myanimelist.net/images/anime/1935/127974l.jpg', '9.07', 24, 'White Fox', 'Sci-Fi, Thriller', 2);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (3, 'Attack on Titan', 'https://cdn.myanimelist.net/images/anime/10/47347l.jpg', '9.05', 25, 'Wit Studio', 'Action, Drama', 3);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (4, 'Hunter x Hunter (2011)', 'https://cdn.myanimelist.net/images/anime/1337/99013l.jpg', '9.03', 148, 'Madhouse', 'Action, Adventure', 4);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (5, 'Demon Slayer', 'https://cdn.myanimelist.net/images/anime/1286/99889l.jpg', '8.45', 26, 'ufotable', 'Action, Supernatural', 5);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (6, 'Jujutsu Kaisen', 'https://cdn.myanimelist.net/images/anime/1171/109222l.jpg', '8.50', 24, 'MAPPA', 'Action, Fantasy', 6);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (7, 'Gintama', 'https://cdn.myanimelist.net/images/anime/1908/135431l.jpg', '9.02', 367, 'Sunrise', 'Action, Comedy', 7);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (8, 'Death Note', 'https://cdn.myanimelist.net/images/anime/9/9453l.jpg', '8.62', 37, 'Madhouse', 'Mystery, Thriller', 8);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (9, 'One Punch Man', 'https://cdn.myanimelist.net/images/anime/12/76049l.jpg', '8.50', 12, 'Madhouse', 'Action, Comedy', 9);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (10, 'Naruto Shippuden', 'https://cdn.myanimelist.net/images/anime/1565/111306l.jpg', '8.19', 500, 'Studio Pierrot', 'Action, Adventure', 10);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (11, 'Bleach', 'https://cdn.myanimelist.net/images/anime/3/7327l.jpg', '8.01', 366, 'Studio Pierrot', 'Action, Adventure', 11);
INSERT INTO animes (id_anime, titulo, imagen, puntaje, episodios, estudio, genero, posicion_ranking) VALUES (12, 'Your Name', 'https://cdn.myanimelist.net/images/anime/5/87048l.jpg', '8.83', 1, 'CoMix Wave Films', 'Drama, Romance, Supernatural', 12);

-- favoritos: 3 fila(s)
INSERT INTO favoritos (id_favorito, id_usuario, id_anime) VALUES (1, 1, 1);
INSERT INTO favoritos (id_favorito, id_usuario, id_anime) VALUES (2, 1, 3);
INSERT INTO favoritos (id_favorito, id_usuario, id_anime) VALUES (3, 2, 5);

-- puntuaciones: 2 fila(s)
INSERT INTO puntuaciones (id_puntuacion, id_usuario, id_anime, puntaje, comentario, fecha) VALUES (1, 1, 1, 10, 'La mejor serie que he visto', '2026-11-09T20:13:50.726Z');
INSERT INTO puntuaciones (id_puntuacion, id_usuario, id_anime, puntaje, comentario, fecha) VALUES (2, 2, 3, 9, 'Muy buena, aunque el final es rapido', '2026-11-09T20:13:50.731Z');

SELECT setval(pg_get_serial_sequence('usuarios', 'id_usuario'), COALESCE((SELECT MAX(id_usuario) FROM usuarios), 1), true);
SELECT setval(pg_get_serial_sequence('animes', 'id_anime'), COALESCE((SELECT MAX(id_anime) FROM animes), 1), true);
SELECT setval(pg_get_serial_sequence('favoritos', 'id_favorito'), COALESCE((SELECT MAX(id_favorito) FROM favoritos), 1), true);
SELECT setval(pg_get_serial_sequence('puntuaciones', 'id_puntuacion'), COALESCE((SELECT MAX(id_puntuacion) FROM puntuaciones), 1), true);

COMMIT;
