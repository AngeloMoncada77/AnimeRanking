import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Anime } from '../entities/anime.entity.js';
import { Puntuacion } from '../entities/puntuacion.entity.js';
import { Usuario } from '../entities/usuario.entity.js';
import { PuntuacionesController } from './puntuaciones.controller.js';
import { PuntuacionesService } from './puntuaciones.service.js';

@Module({
  // Registra las entidades para poder inyectar los repositorios.
  imports: [TypeOrmModule.forFeature([Puntuacion, Usuario, Anime])],
  controllers: [PuntuacionesController],
  providers: [PuntuacionesService],
})
export class PuntuacionesModule {}
