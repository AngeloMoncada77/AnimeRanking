import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';

import type { Anime } from './anime.entity.js';
import type { Usuario } from './usuario.entity.js';

// Mapea la tabla "puntuaciones" (el usuario le pone nota a un anime).
// Las relaciones con Usuario usan texto ("Usuario") para evitar un
// import circular entre este archivo y usuario.entity.ts.
@Entity('puntuaciones')
export class Puntuacion {
  @PrimaryGeneratedColumn()
  id_puntuacion: number;

  @Column({ type: 'integer' })
  id_usuario: number;

  @Column({ type: 'integer' })
  id_anime: number;

  @Column({ type: 'integer' })
  puntaje: number;

  @Column({ type: 'text', nullable: true })
  comentario: string | null;

  @Column({ type: 'timestamp', default: () => 'now()' })
  fecha: Date;

  // Relaciones (solo para las consultas con JOIN).
  // @JoinColumn dice explícitamente qué columna usa la llave foránea.
  @ManyToOne('Usuario', 'puntuaciones')
  @JoinColumn({ name: 'id_usuario' })
  usuario: Usuario;

  @ManyToOne('Anime', { nullable: true })
  @JoinColumn({ name: 'id_anime' })
  anime: Anime;
}
