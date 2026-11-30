import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Anime } from '../entities/anime.entity.js';
import { AnimesController } from './animes.controller.js';
import { AnimesService } from './animes.service.js';

@Module({
  // Registra la entidad para poder inyectar el repositorio.
  imports: [TypeOrmModule.forFeature([Anime])],
  controllers: [AnimesController],
  providers: [AnimesService],
})
export class AnimesModule {}
