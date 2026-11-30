import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';

import { Anime } from '../entities/anime.entity.js';

@Injectable()
export class AnimesService {
  constructor(
    @InjectRepository(Anime)
    private animeRepository: Repository<Anime>,
  ) {}

  // Trae todos los animes ordenados por su posición en el ranking.
  // Si viene "q", filtra por título (búsqueda de la pestaña Buscar).
  findAll(q?: string) {
    const termino = q?.trim();
    if (termino) {
      return this.animeRepository.find({
        where: { titulo: ILike(`%${termino}%`) },
        order: { posicion_ranking: 'ASC' },
      });
    }
    return this.animeRepository.find({ order: { posicion_ranking: 'ASC' } });
  }
}
