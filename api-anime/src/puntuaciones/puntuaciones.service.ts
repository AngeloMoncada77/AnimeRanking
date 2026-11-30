import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Anime } from '../entities/anime.entity.js';
import { Puntuacion } from '../entities/puntuacion.entity.js';
import { Usuario } from '../entities/usuario.entity.js';

// Lógica de negocio de las puntuaciones (el usuario le pone nota a un anime).
@Injectable()
export class PuntuacionesService {
  constructor(
    @InjectRepository(Puntuacion)
    private puntuacionRepository: Repository<Puntuacion>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    @InjectRepository(Anime)
    private animeRepository: Repository<Anime>,
  ) {}

  // Feed de reseñas: últimas puntuaciones con su anime y usuario.
  async feed(limit = 20) {
    const puntuaciones = await this.puntuacionRepository.find({
      relations: { anime: true, usuario: true },
      order: { fecha: 'DESC' },
      take: limit,
    });

    return puntuaciones.map((p) => ({
      id_puntuacion: p.id_puntuacion,
      id_usuario: p.id_usuario,
      usuario: p.usuario?.nombre ?? 'Usuario',
      id_anime: p.id_anime,
      titulo: p.anime?.titulo ?? 'Sin título',
      imagen: p.anime?.imagen ?? '',
      puntaje: p.puntaje,
      comentario: p.comentario,
      fecha: p.fecha,
    }));
  }

  // Puntúa un anime (1 a 10). Si ya puntuó ese anime, actualiza la nota.
  async puntuar(datos: {
    id_usuario: number;
    id_anime: number;
    puntaje: number;
    comentario?: string;
  }) {
    if (!Number.isInteger(datos.puntaje) || datos.puntaje < 1 || datos.puntaje > 10) {
      throw new HttpException('El puntaje debe ser un entero entre 1 y 10', HttpStatus.BAD_REQUEST);
    }

    const usuario = await this.usuarioRepository.findOne({
      where: { id_usuario: datos.id_usuario },
    });
    if (!usuario) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    const anime = await this.animeRepository.findOne({
      where: { id_anime: datos.id_anime },
    });
    if (!anime) {
      throw new HttpException('Anime no encontrado', HttpStatus.NOT_FOUND);
    }

    const existente = await this.puntuacionRepository.findOne({
      where: { id_usuario: datos.id_usuario, id_anime: datos.id_anime },
    });

    const comentario = datos.comentario?.trim() || null;

    if (existente) {
      existente.puntaje = datos.puntaje;
      existente.comentario = comentario;
      const guardado = await this.puntuacionRepository.save(existente);
      return { ...this.map(guardado), actualizada: true };
    }

    const nueva = this.puntuacionRepository.create({
      id_usuario: datos.id_usuario,
      id_anime: datos.id_anime,
      puntaje: datos.puntaje,
      comentario,
    });
    const guardada = await this.puntuacionRepository.save(nueva);
    return { ...this.map(guardada), actualizada: false };
  }

  private map(p: Puntuacion) {
    return {
      id_puntuacion: p.id_puntuacion,
      id_usuario: p.id_usuario,
      id_anime: p.id_anime,
      puntaje: p.puntaje,
      comentario: p.comentario,
      fecha: p.fecha,
    };
  }
}
