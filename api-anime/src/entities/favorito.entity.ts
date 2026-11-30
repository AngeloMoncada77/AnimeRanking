import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import type { Anime } from './anime.entity.js';
import type { Usuario } from './usuario.entity.js';

// Mapea la tabla "favoritos" (tabla puente usuario <-> anime).
// Las relaciones con Usuario usan texto ("Usuario") para evitar un
// import circular entre este archivo y usuario.entity.ts.
@Entity('favoritos')
export class Favorito {
  @PrimaryGeneratedColumn()
  id_favorito: number;

  @Column({ type: 'integer' })
  id_usuario: number;

  @Column({ type: 'integer' })
  id_anime: number;

  // Relaciones (solo para las consultas con JOIN).
  // @JoinColumn dice explícitamente qué columna usa la llave foránea.
  @ManyToOne('Usuario', 'favoritos')
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario;

  @ManyToOne('Anime', { nullable: true })
  @JoinColumn({ name: 'id_anime' })
  anime: Anime;
}
