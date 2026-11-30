import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Anime } from '../entities/anime.entity.js';
import { Favorito } from '../entities/favorito.entity.js';
import { Usuario } from '../entities/usuario.entity.js';

// Lógica de negocio de los favoritos (tabla puente usuario <-> anime).
@Injectable()
export class FavoritosService {
  constructor(
    @InjectRepository(Favorito)
    private favoritoRepository: Repository<Favorito>,
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    @InjectRepository(Anime)
    private animeRepository: Repository<Anime>,
  ) {}

  // IDs de anime que el usuario tiene en favoritos (para pintar los corazones).
  async listarDeUsuario(idUsuario: number) {
    const favoritos = await this.favoritoRepository.find({
      where: { id_usuario: idUsuario },
    });
    return favoritos.map((f) => ({
      id_favorito: f.id_favorito,
      id_anime: f.id_anime,
    }));
  }

  // Agrega un anime a favoritos (409 si ya estaba).
  async agregar(idUsuario: number, idAnime: number) {
    const usuario = await this.usuarioRepository.findOne({
      where: { id_usuario: idUsuario },
    });
    if (!usuario) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }

    const anime = await this.animeRepository.findOne({
      where: { id_anime: idAnime },
    });
    if (!anime) {
      throw new HttpException('Anime no encontrado', HttpStatus.NOT_FOUND);
    }

    const existente = await this.favoritoRepository.findOne({
      where: { id_usuario: idUsuario, id_anime: idAnime },
    });
    if (existente) {
      throw new HttpException('Ya está en favoritos', HttpStatus.CONFLICT);
    }

    const guardado = await this.favoritoRepository.save(
      this.favoritoRepository.create({ id_usuario: idUsuario, id_anime: idAnime }),
    );

    return {
      id_favorito: guardado.id_favorito,
      id_usuario: idUsuario,
      id_anime: idAnime,
    };
  }

  // Quita un anime de favoritos.
  async quitar(idUsuario: number, idAnime: number) {
    const existente = await this.favoritoRepository.findOne({
      where: { id_usuario: idUsuario, id_anime: idAnime },
    });
    if (!existente) {
      throw new HttpException('No estaba en favoritos', HttpStatus.NOT_FOUND);
    }

    await this.favoritoRepository.remove(existente);
    return { eliminado: true };
  }
}
