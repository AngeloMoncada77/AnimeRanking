import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Anime } from '../entities/anime.entity.js';
import { Favorito } from '../entities/favorito.entity.js';
import { Usuario } from '../entities/usuario.entity.js';
import { FavoritosController } from './favoritos.controller.js';
import { FavoritosService } from './favoritos.service.js';

@Module({
  // Registra las entidades para poder inyectar los repositorios.
  imports: [TypeOrmModule.forFeature([Favorito, Usuario, Anime])],
  controllers: [FavoritosController],
  providers: [FavoritosService],
})
export class FavoritosModule {}
