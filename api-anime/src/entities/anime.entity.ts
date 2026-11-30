import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

// Mapea la tabla "animes" de la base de datos "pagina_anime".
@Entity('animes')
export class Anime {
  @PrimaryGeneratedColumn()
  id_anime: number;

  @Column({ type: 'varchar', length: 200 })
  titulo: string;

  @Column({ type: 'text', nullable: true })
  imagen: string | null;

  @Column({ type: 'decimal', precision: 4, scale: 2, nullable: true })
  puntaje: number | null;

  @Column({ type: 'integer', nullable: true })
  episodios: number | null;

  @Column({ type: 'varchar', length: 100, nullable: true })
  estudio: string | null;

  @Column({ type: 'varchar', length: 150, nullable: true })
  genero: string | null;

  @Column({ type: 'integer', nullable: true })
  posicion_ranking: number | null;
}
