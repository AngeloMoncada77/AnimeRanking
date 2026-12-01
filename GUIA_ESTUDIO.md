# 📚 GUÍA DE ESTUDIO — Parcial (lunes 14 de diciembre)

Guía de **todo lo que se hizo en el proyecto** "AnimeRanking" (app Expo + API NestJS + BD PostgreSQL).
Está organizada por tema, con los conceptos clave, el código real del proyecto y preguntas de repaso.

---

## 1. 🏗️ Arquitectura general del proyecto

```
┌─────────────────────────┐        HTTP/REST (JSON)        ┌──────────────────────┐
│  APP MÓVIL (Expo)       │  ───────────────────────────►  │  API (NestJS)        │
│  src/ (React Native)    │   GET/POST/PUT/DELETE /api/... │  api-anime/src/      │
│  APK compilado con EAS  │  ◄───────────────────────────  │  servidor Express    │
└─────────────────────────┘        respuestas JSON         └──────────┬───────────┘
                                                                     │ SQL (TypeORM)
                                                                     ▼
                                                          ┌──────────────────────┐
                                                          │  PostgreSQL          │
                                                          │  (Supabase, en la    │
                                                          │   nube)              │
                                                          └──────────────────────┘
```

- **Frontend**: Expo SDK + React Native + Expo Router → se compila a **APK** con **EAS Build** (servicio en la nube de Expo).
- **Backend**: **NestJS** (TypeScript) → desplegado en **Vercel** (funciones serverless).
- **Base de datos**: **PostgreSQL** en **Supabase** (en la nube).
- **Código fuente**: GitHub (`AngeloMoncada77/AnimeRanking`).

---

## 2. 🌐 HTTP y REST (conceptos que caen seguro)

### Métodos HTTP y su uso en NUESTRA API

| Método | Significado | Uso típico | Ejemplo en el proyecto |
|---|---|---|---|
| **GET** | Leer datos (no modifica nada) | Listar/consultar | `GET /animes` |
| **POST** | Crear un recurso | Registro, login, guardar | `POST /usuarios/registro` |
| **PUT** | Actualizar un recurso completo | Editar perfil | `PUT /usuarios/1` |
| **DELETE** | Eliminar un recurso | Quitar favorito | `DELETE /favoritos/usuario/1/anime/5` |

### Códigos de estado (status codes) que usa el proyecto

| Código | Significado | Dónde se usa en nuestro proyecto |
|---|---|---|
| **200 OK** | Todo bien | Cualquier consulta exitosa |
| **400 Bad Request** | Petición mal formada | `POST /puntuaciones` con puntaje fuera de 1–10 |
| **401 Unauthorized** | Credenciales inválidas | Login con contraseña incorrecta |
| **404 Not Found** | No existe | `DELETE` de un favorito que no estaba |
| **409 Conflict** | Conflicto / duplicado | Agregar a favoritos un anime que ya estaba |

### Estructura de una petición REST

```
POST /api/usuarios/login HTTP/1.1          ← método + ruta
Content-Type: application/json             ← cabecera: el body es JSON

{"correo":"a@b.com","contrasena":"1234"}   ← body (JSON)
```

Respuesta:

```
HTTP/1.1 200 OK
Content-Type: application/json

{"id_usuario":1,"nombre":"Mikel","correo":"a@b.com",...}
```

- **JSON**: formato de intercambio `{ clave: valor }` — es lo que viaja entre la app y la API.
- **CORS**: mecanismo que permite que la app (otro origen) haga peticiones al servidor. En la API se activa con `app.enableCors()` → responde `Access-Control-Allow-Origin: *`.

---

## 3. 🗄️ Base de datos y SQL

### Las 4 tablas del proyecto (`api-anime/db/schema.sql`)

```sql
CREATE TABLE usuarios (
  id_usuario   SERIAL PRIMARY KEY,          -- PK autoincremental
  nombre       VARCHAR(100) NOT NULL,
  correo       VARCHAR(150) NOT NULL UNIQUE,-- correo único (no se repite)
  contrasena   VARCHAR(255) NOT NULL
);

CREATE TABLE animes (
  id_anime         SERIAL PRIMARY KEY,
  titulo           VARCHAR(200) NOT NULL,
  imagen           TEXT,
  puntaje          DECIMAL(4,2),            -- ej: 9.10
  episodios        INTEGER,
  estudio          VARCHAR(100),
  genero           VARCHAR(150),
  posicion_ranking INTEGER
);

CREATE TABLE favoritos (                    -- tabla puente (relación N:N)
  id_favorito SERIAL PRIMARY KEY,
  id_usuario  INTEGER NOT NULL REFERENCES usuarios(id_usuario),  -- FK
  id_anime    INTEGER NOT NULL REFERENCES animes(id_anime)       -- FK
);

CREATE TABLE puntuaciones (                 -- reseñas de los usuarios
  id_puntuacion SERIAL PRIMARY KEY,
  id_usuario    INTEGER NOT NULL REFERENCES usuarios(id_usuario), -- FK
  id_anime      INTEGER NOT NULL REFERENCES animes(id_anime),     -- FK
  puntaje       INTEGER NOT NULL,           -- del 1 al 10
  comentario    TEXT,
  fecha         TIMESTAMP DEFAULT now()
);
```

### Conceptos clave

- **PRIMARY KEY (PK)**: identificador único de cada fila (`id_usuario`, `id_anime`...).
- **SERIAL**: en PostgreSQL, columna entera que **se incrementa sola** (autoincremento).
- **FOREIGN KEY (FK)**: `REFERENCES` — garantiza que el dato exista en la tabla padre (integridad referencial): no puedes puntuar un anime que no existe.
- **UNIQUE**: el correo no puede repetirse.
- **NOT NULL**: el campo es obligatorio.
- **Tabla puente**: `favoritos` resuelve la relación **usuario ↔ anime many-to-many** (un usuario tiene muchos animes; un anime tiene muchos usuarios).
- **seed.sql**: archivo con datos de prueba iniciales (3 usuarios, 12 animes, 3 favoritos, 2 puntuaciones).

### Ejemplos SQL que se usaron

```sql
SELECT * FROM animes ORDER BY posicion_ranking;
SELECT * FROM animes WHERE titulo ILIKE '%attack%';   -- búsqueda case-insensitive
INSERT INTO usuarios (nombre, correo, contrasena) VALUES ('Mikel','a@b.com','123');
SELECT u.nombre, p.puntaje FROM puntuaciones p
  JOIN usuarios u ON u.id_usuario = p.id_usuario;      -- JOIN entre tablas
DELETE FROM favoritos WHERE id_usuario = 1 AND id_anime = 5;
```

---

## 4. 🧱 TypeORM (el ORM)

**ORM** = Object-Relational Mapping: mapea tablas → clases de TypeScript y filas → objetos.

### Entidades (decoradores) — `api-anime/src/entities/`

```ts
@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id_usuario: number;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'varchar', length: 150, unique: true })
  correo: string;

  @Column({ type: 'varchar', length: 255 })
  contrasena: string;
}
```

| Decorador | Significado |
|---|---|
| `@Entity('tabla')` | Esta clase = esa tabla |
| `@PrimaryGeneratedColumn()` | PK autoincremental |
| `@Column({ type, length, unique, nullable })` | Columna común con sus restricciones |

### Repository (el "acceso a datos")

```ts
// Leer
const users = await this.usuarioRepository.find();
const user  = await this.usuarioRepository.findOne({ where: { correo } });

// Buscar con condición (búsqueda de animes)
await this.animeRepository.find({
  where: { titulo: ILike(`%${q}%`) }     // ILIKE de SQL
});

// Escribir
await this.repo.save(this.repo.create({ ...datos }));
await this.repo.remove(favorito);
```

### Configuración — `app.module.ts`

```ts
TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    const url = config.get<string>('DATABASE_URL');
    if (url) {   // en la nube (Supabase): una sola cadena + SSL
      return { type: 'postgres', url, ssl: { rejectUnauthorized: false },
               autoLoadEntities: true, synchronize: false };
    }
    // en local: host, puerto, usuario... por defecto
    return { type: 'postgres', host: 'localhost', ... };
  },
});
```

- **`synchronize: false`**: TypeORM **NO** modifica el esquema solo → el esquema se aplica con `schema.sql` (control manual, como en producción).
- **`autoLoadEntities: true`**: detecta automáticamente todas las entidades de los módulos importados.

---

## 5. ⚙️ NestJS (el backend)

### Las 3 piezas de cada módulo: Controller → Service → Repository

```
HTTP ──► @Controller (recibe la petición, valida) ──► @Injectable Service (lógica de negocio)
                                                                    │
                                                            @InjectRepository (TypeORM)
                                                                    ▼
                                                                PostgreSQL
```

**Módulos del proyecto**: `usuarios`, `animes`, `favoritos`, `puntuaciones` (+ `app.module.ts` que los importa a todos).

### Controller — ejemplo real (`favoritos.controller.ts`)

```ts
@Controller('favoritos')                       // prefijo de la ruta
export class FavoritosController {
  constructor(private readonly favoritosService: FavoritosService) {}  // inyección de dependencias

  @Get('usuario/:id')                          // GET /favoritos/usuario/1
  listar(@Param('id', ParseIntPipe) id: number) {
    return this.favoritosService.listarDeUsuario(id);
  }

  @Post()                                      // POST /favoritos
  async agregar(@Body() body: { id_usuario?: number; id_anime?: number }) {
    const idUsuario = Number(body?.id_usuario);
    if (!Number.isInteger(idUsuario)) {
      throw new HttpException('Se requieren ids numéricos', HttpStatus.BAD_REQUEST); // 400
    }
    return this.favoritosService.agregar(idUsuario, idAnime);
  }

  @Delete('usuario/:id/anime/:animeId')        // DELETE /favoritos/usuario/1/anime/5
  quitar(@Param('id', ParseIntPipe) id: number,
         @Param('animeId', ParseIntPipe) animeId: number) {
    return this.favoritosService.quitar(id, animeId);
  }
}
```

| Decorador / clase | Función |
|---|---|
| `@Controller('ruta')` | Prefijo de rutas del controlador |
| `@Get/@Post/@Put/@Delete` | Método HTTP de la ruta |
| `@Param('id')` | Parámetro de la URL (`/usuario/1` → `1`) |
| `@Body()` | Cuerpo de la petición (JSON) |
| `@Query('q')` | Query string (`?q=attack`) |
| `ParseIntPipe` | Convierte/valida el parámetro a número (si no → **400**) |
| `HttpException(msg, status)` | Error HTTP con mensaje y código |
| **Inyección de dependencias** | `constructor(private readonly service: XService)` — Nest crea y entrega el objeto (patrón de Angular) |

### Service — ejemplo real (`favoritos.service.ts`)

```ts
@Injectable()
export class FavoritosService {
  constructor(
    @InjectRepository(Favorito) private favoritoRepository: Repository<Favorito>,
    @InjectRepository(Usuario)  private usuarioRepository: Repository<Usuario>,
    @InjectRepository(Anime)    private animeRepository: Repository<Anime>,
  ) {}

  async agregar(idUsuario: number, idAnime: number) {
    const usuario = await this.usuarioRepository.findOne({ where: { id_usuario: idUsuario } });
    if (!usuario) throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND); // 404
    const existente = await this.favoritoRepository.findOne({ where: { id_usuario: idUsuario, id_anime: idAnime } });
    if (existente) throw new HttpException('Ya está en favoritos', HttpStatus.CONFLICT);    // 409
    return this.favoritoRepository.save(this.favoritoRepository.create({ id_usuario: idUsuario, id_anime: idAnime }));
  }
}
```

> **Regla de oro**: el *Controller* valida la petición, el *Service* contiene la **lógica de negocio** (reglas como "no repetir favoritos"), el *Repository* ejecuta el SQL.

### Otros conceptos NestJS del proyecto

- **`main.ts`**: arranque — `NestFactory.create(AppModule)`, `app.enableCors()`, `app.listen(3000)`.
- **`ConfigModule`** (`@nestjs/config`): lee variables de entorno (`.env`) → `config.get('DATABASE_URL')`.
- **Patrón de módulos**: todo en Nest está en módulos (`@Module({ imports, controllers, providers })`).

---

## 6. 📡 Endpoints de NUESTRA API (memorizar)

| # | Método | Ruta | Qué hace | Éxito / Errores |
|---|---|---|---|---|
| 1 | GET | `/animes` | Top de animes (`?q=` busca por título) | 200 |
| 2 | GET | `/puntuaciones` | Feed de reseñas (`?limit=`) | 200 |
| 3 | POST | `/puntuaciones` | Crear reseña `{id_usuario,id_anime,puntaje,comentario}` | 200 / **400** (puntaje fuera de 1–10) |
| 4 | GET | `/favoritos/usuario/:id` | IDs de favoritos del usuario | 200 |
| 5 | POST | `/favoritos` | Agregar favorito `{id_usuario,id_anime}` | 200 / **409** (duplicado) / 404 |
| 6 | DELETE | `/favoritos/usuario/:id/anime/:animeId` | Quitar favorito | 200 / **404** (no estaba) |
| 7 | POST | `/usuarios/login` | Login `{correo,contrasena}` | 200 / **401** (malas credenciales) |
| 8 | POST | `/usuarios/registro` | Registro `{nombre,correo,contrasena}` | 200 / **409** (correo ya existe) |
| 9 | GET | `/usuarios/:id` | Perfil del usuario (con sus favoritos) | 200 |
| 10 | PUT | `/usuarios/:id` | Editar perfil `{nombre?,contrasena?}` | 200 |

---

## 7. 📱 Expo y React Native (el frontend)

### Comandos importantes

```bash
npx expo install <paquete>   # SIEMPRE install en vez de npm add (respeta la versión del SDK)
npx expo start               # servidor de desarrollo
npx expo lint                # lint (errores de estilo)
npx tsc --noEmit             # typecheck (errores de tipos)
npx expo-doctor              # diagnostica problemas de dependencias
eas build -p android --profile preview   # compila el APK en la nube
```

- **Expo Go** solo trae los módulos incluidos: si se usa un módulo nativo nuevo (`expo-location`...), hace falta **development build**.
- **EAS Build**: compila el APK en la nube (no necesita Android Studio) → descargable desde expo.dev.

### Expo Router (navegación = archivos)

Los archivos de `src/app/` **son** las rutas:

| Archivo | Ruta | Pantalla |
|---|---|---|
| `index.tsx` | `/` | **Login** (correo + contraseña) |
| `registro.tsx` | `/registro` | Registro de usuario |
| `home.tsx` | `/home` | **Principal con 5 pestañas** |
| `ubicacion.tsx` | `/ubicacion` | **Ubicación GPS** |
| `_layout.tsx` | — | Layout raíz (envuelve todo con `AuthProvider`) |

```tsx
import { router } from 'expo-router';
router.push('/registro');            // navegar
router.replace('/home');             // navegar sin poder volver (post-login)
```

### Las 5 pestañas de `home.tsx`

```ts
export type TabName = 'inicio' | 'buscar' | 'rankings' | 'resenas' | 'perfil';
```

| Pestaña | Componente | Función |
|---|---|---|
| **Inicio** | `use-top-anime` + `AnimeCard` | Top de animes desde la API + corazones de favorito |
| **Buscar** | `SearchView` | Búsqueda con *debounce* (`GET /animes?q=`) |
| **Rankings** | `RankingsView` | Top con medallas 🥇🥈🥉 |
| **Reseñas** | `ReviewsView` | Feed de últimas puntuaciones |
| **Perfil** | `ProfileView` | Editar nombre/contraseña + cerrar sesión |

Extras: **`ScoreModal`** (puntaje 1–10 + comentario), **`FavoriteButton`** (corazón con actualización optimista), **pantalla de ubicación** con `expo-location` (coordenadas → dirección → abrir Google Maps con `Linking`).

---

## 8. 🔐 Sesión con AuthContext + AsyncStorage

### Flujo de login (lo que pide el profesor)

```
1. Usuario escribe correo/contraseña en index.tsx
        ↓
2. AuthContext.login() hace POST /api/usuarios/login
        ↓  (200 OK con los datos del usuario)
3. Se guarda la sesión:  AsyncStorage.setItem('@pagina_anime_session', JSON.stringify(userData))
        ↓
4. router.replace('/home')   ← reemplaza la pantalla (no se puede volver con "atrás")
        ↓
5. Al abrir la app: AsyncStorage.getItem() → si hay sesión, entrar directo a /home
        ↓
6. Cerrar sesión: AsyncStorage.removeItem() + router.replace('/')
```

### Código real (`src/context/AuthContext.tsx`)

```ts
const SESSION_KEY = '@pagina_anime_session';

// Guardar sesión (tras login o registro)
await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(userData));

// Restaurar sesión al iniciar la app (useEffect)
const stored = await AsyncStorage.getItem(SESSION_KEY);
if (stored) setUsuario(JSON.parse(stored));

// Cerrar sesión
await AsyncStorage.removeItem(SESSION_KEY);
```

- **`AsyncStorage`**: almacenamiento **persistente** clave-valor del dispositivo (como localStorage). La sesión sobrevive al cerrar la app.
- **`useState`**: estado **en memoria** (se borra al cerrar la app).
- **Context (AuthContext)**: comparte el estado del usuario con **todas** las pantallas sin pasar props ("prop drilling").
- **`useAuth()`**: hook personalizado que consume el contexto → `const { usuario, login, logout } = useAuth()`.

### Manejo de errores de red (`src/lib/api.ts`)

```ts
export async function apiFetch(path, options) {
  for (const baseUrl of getCandidateBaseUrls()) {   // intenta cada URL candidata
    try {
      const res = await fetch(`${baseUrl}${path}`, options);
      if (!res.ok) throw new ApiError(res.status, ...);
      return await res.json();
    } catch { /* prueba la siguiente URL */ }
  }
}
```

- **`getCandidateBaseUrls()`**: primero `EXPO_PUBLIC_API_URL` (producción en la nube), luego direcciones locales (`http://<IP>:3000`, `10.0.2.2` para el emulador Android...).
- **Actualización optimista** (`use-favoritos`): el corazón cambia de estado **antes** de confirmar el servidor; si falla, se revierte.

---

## 9. ☁️ Despliegue (cómo quedó el proyecto en la nube)

| Pieza | Servicio | Detalle |
|---|---|---|
| **Código** | GitHub | `AngeloMoncada77/AnimeRanking` (rama `main`) |
| **Base de datos** | **Supabase** | PostgreSQL 14+ en la nube; esquema+seed aplicados con `db/schema.sql` y `db/seed.sql` |
| **Backend API** | **Vercel** | `https://api-anime-topaz.vercel.app` (funciones serverless) |
| **APK** | **EAS Build** | perfil `preview` con `buildType: apk` |

### Detalles que vale la pena recordar

- **Serverless**: funciones que se ejecutan por petición (no hay servidor siempre encendido) → escalan y son gratis hasta cierto uso.
- **`serverless.js`**: adaptador que crea la app NestJS **una sola vez** (cacheada) y recorta el prefijo `/api` antes de que Express vea la ruta.
- **`vercel.json`**: `rewrites` → toda petición `/api/...` se resuelve en la función única `api/index`.
- **Variables de entorno**: `DATABASE_URL` (secreta, en Vercel) y `EXPO_PUBLIC_API_URL` (en `eas.json`, se inyecta al compilar el APK). **Nunca** se suben contraseñas al repositorio (`.env` está en `.gitignore`).
- **IPv6 vs IPv4**: el host directo de Supabase (`db.<ref>.supabase.co`) solo tenía IPv6 y Vercel no lo resolvía → se usó el **pooler** `aws-2-us-east-1.pooler.supabase.com:5432` (IPv4, modo sesión).

---

## 10. ❓ Preguntas de repaso rápidas

1. **¿Qué es un ORM?** Mapeo objeto-relacional: tablas → clases, filas → objetos (TypeORM).
2. **¿Qué hace un Controller vs un Service?** Controller: recibe HTTP y valida. Service: lógica de negocio.
3. **¿Qué es una FK y para qué sirve?** Llave foránea: garantiza integridad referencial entre tablas (`REFERENCES`).
4. **¿Diferencia entre `useState` y `AsyncStorage`?** `useState` = memoria (se pierde al cerrar); `AsyncStorage` = disco (persiste).
5. **¿Qué hace `router.replace()`?** Navega reemplazando la pantalla actual (no se puede volver con "atrás") — ideal tras login/logout.
6. **¿Cuándo se usa 409?** Recurso duplicado (correo ya registrado, favorito ya existente).
7. **¿Cuándo 401 vs 400?** 401 = credenciales malas; 400 = petición mal formada (ej. puntaje 99).
8. **¿Qué es debounce?** Esperar a que el usuario deje de escribir antes de consultar la API (evita flood de peticiones).
9. **¿Qué problema resuelve el Context?** Compartir estado global (usuario logueado) sin encadenar props.
10. **¿Por qué `synchronize: false`?** Para que TypeORM no modifique el esquema solo; se controla con `schema.sql` (seguro en producción).
11. **¿Qué es CORS?** Mecanismo de seguridad para permitir peticiones entre orígenes distintos.
12. **¿Qué hace EAS Build?** Compila el APK en la nube de Expo (sin Android Studio).

---

## 11. 🧪 Comandos del proyecto (para practicar)

```bash
# Backend
cd api-anime
npm run start:dev        # desarrollo con watch
npm run build            # compila a dist/
node db/apply.mjs        # aplica schema.sql + seed.sql a la BD

# Frontend
npx expo start           # servidor de desarrollo
npx expo lint && npx tsc --noEmit   # verificar antes de entregar

# Despliegue
npx eas-cli build -p android --profile preview   # APK en la nube
vercel --prod                                     # API a producción
```

---

*Guía generada el 1/12/2026 · proyecto AnimeRanking · parcial 14/12/2026*
