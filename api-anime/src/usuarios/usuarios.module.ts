import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Favorito } from '../entities/favorito.entity.js';
import { Puntuacion } from '../entities/puntuacion.entity.js';
import { Usuario } from '../entities/usuario.entity.js';
import { UsuariosController } from './usuarios.controller.js';
import { UsuariosService } from './usuarios.service.js';

@Module({
  // Registra las entidades para poder inyectar los repositorios.
  imports: [TypeOrmModule.forFeature([Usuario, Favorito, Puntuacion])],
  controllers: [UsuariosController],
  providers: [UsuariosService],
})
export class UsuariosModule {}
