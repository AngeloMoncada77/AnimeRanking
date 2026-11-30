import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

import type { Favorito } from './favorito.entity.js';
import type { Puntuacion } from './puntuacion.entity.js';

// Mapea la tabla "usuarios" de la base de datos "pagina_anime".
@Entity('usuarios')
export class Usuario {
  @PrimaryGeneratedColumn()
  id_usuario: number;

  @Column({ type: 'varchar', length: 100 })
  nombre: string;

  @Column({ type: 'varchar', length: 150, unique: true })
  correo: string;

  @Column({ type: 'varchar', length: 255 })
  contrasena: string;

  // Relaciones: un usuario tiene muchos favoritos y muchas puntuaciones.
  // Se usan en texto para no tener imports circulares entre entidades.
  @OneToMany('Favorito', 'usuario')
  favoritos: Favorito[];

  @OneToMany('Puntuacion', 'usuario')
  puntuaciones: Puntuacion[];
}
