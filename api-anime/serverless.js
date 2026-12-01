// Adaptador de la API NestJS para Vercel (funciones serverless).
// Usa el build de TypeScript (dist/) y lo expone como handler de Vercel.
//
// Cómo funciona:
// 1. La app NestJS (Express) se crea UNA SOLA VEZ por proceso en frío y se cachea.
// 2. Vercel monta las funciones bajo /api, así que se recorta ese prefijo
//    antes de que Express vea la ruta: /api/usuarios/login -> /usuarios/login.
// 3. GET / responde un JSON de salud para comprobar que la API está viva.
//
// Nota: en Vercel el handler recibe los objetos (req, res) de Node http,
// que son exactamente los que Express espera, así que no hace falta
// serverless-http (que es solo para AWS/Azure Lambda).

import { NestFactory } from '@nestjs/core';

// Import explícito de pg: TypeORM lo carga con require() dinámico y Vercel
// no lo rastrea solo. Con este import estático, Vercel incluye pg (y sus
// dependencias) en el paquete de la función serverless.
import pg from 'pg';
void pg;

import { AppModule } from './dist/src/app.module.js';

// Promesa cacheada: si dos peticiones llegan a la vez en frío, solo se crea
// una instancia de la app (evita abrir dos pools de conexiones a la BD).
let appPromise = null;

function obtenerExpress() {
  if (!appPromise) {
    appPromise = NestFactory.create(AppModule, { logger: ['error', 'warn'] })
      .then(async (app) => {
        app.enableCors(); // permite que la app Expo haga peticiones desde otro origen
        await app.init();
        return app.getHttpAdapter().getInstance(); // instancia de Express
      })
      .catch((err) => {
        appPromise = null; // si falló, el próximo intento lo reintentará
        throw err;
      });
  }
  return appPromise;
}

export default async function handler(req, res) {
  const url = req.url ?? '/';

  // Quita el prefijo /api que Vercel agrega a estas funciones.
  const ruta = url === '/api' ? '/' : url.startsWith('/api/') ? url.slice(4) : url;

  // Salud de la API: GET / (o GET /api)
  if (ruta === '/' || ruta.startsWith('/?')) {
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        ok: true,
        servicio: 'api-anime',
        plataforma: 'vercel',
        rutas: ['/usuarios/login', '/usuarios/registro', '/animes', '/favoritos', '/puntuaciones'],
      }),
    );
    return;
  }

  req.url = ruta;
  const express = await obtenerExpress();
  return express(req, res);
}
