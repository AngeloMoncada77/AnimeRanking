import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AnimesModule } from './animes/animes.module.js';
import { FavoritosModule } from './favoritos/favoritos.module.js';
import { PuntuacionesModule } from './puntuaciones/puntuaciones.module.js';
import { UsuariosModule } from './usuarios/usuarios.module.js';

@Module({
  imports: [
    // Lee las variables de api-anime/.env (o las del entorno en Render/Supabase).
    ConfigModule.forRoot({ isGlobal: true }),

    // Conexión a la base de datos del proyecto de anime.
    // - Con DATABASE_URL (Supabase / Render) usa esa cadena y SSL.
    // - Sin DATABASE_URL usa DB_* con valores por defecto = BD local.
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const url = config.get<string>('DATABASE_URL');

        if (url) {
          return {
            type: 'postgres' as const,
            url,
            ssl: { rejectUnauthorized: false },
            autoLoadEntities: true,
            synchronize: false,
          };
        }

        return {
          type: 'postgres' as const,
          host: config.get<string>('DB_HOST', 'localhost'),
          port: Number(config.get<string>('DB_PORT', '5432')),
          username: config.get<string>('DB_USER', 'postgres'),
          password: config.get<string>('DB_PASSWORD', 'mikel777'),
          database: config.get<string>('DB_NAME', 'pagina_anime'),
          ssl:
            config.get<string>('DB_SSL') === 'true'
              ? { rejectUnauthorized: false }
              : undefined,
          autoLoadEntities: true,
          synchronize: false,
        };
      },
    }),
    UsuariosModule,
    AnimesModule,
    FavoritosModule,
    PuntuacionesModule,
  ],
})
export class AppModule {}
