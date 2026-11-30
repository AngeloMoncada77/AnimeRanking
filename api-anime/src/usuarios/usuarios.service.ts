import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorito } from '../entities/favorito.entity.js';
import { Puntuacion } from '../entities/puntuacion.entity.js';
import { Usuario } from '../entities/usuario.entity.js';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(Usuario)
    private usuarioRepository: Repository<Usuario>,
    @InjectRepository(Favorito)
    private favoritoRepository: Repository<Favorito>,
    @InjectRepository(Puntuacion)
    private puntuacionRepository: Repository<Puntuacion>,
  ) {}

  findAll() {
    return this.usuarioRepository.find();
  }

  // Busca un usuario que coincida con el correo y la contraseña.
  async login(correo: string, contrasena: string) {
    return this.usuarioRepository.findOne({
      where: { correo, contrasena },
    });
  }

  // Revisa si un correo ya está registrado (para el registro).
  async findByCorreo(correo: string) {
    return this.usuarioRepository.findOne({ where: { correo } });
  }

  // Registra un usuario nuevo en la base de datos.
  async registro(datos: { nombre: string; correo: string; contrasena: string }) {
    const nuevo = this.usuarioRepository.create({
      nombre: datos.nombre.trim(),
      correo: datos.correo.trim(),
      contrasena: datos.contrasena.trim(),
    });
    const guardado = await this.usuarioRepository.save(nuevo);
    // Devolvemos los datos sin la contraseña.
    return {
      id_usuario: guardado.id_usuario,
      nombre: guardado.nombre,
      correo: guardado.correo,
    };
  }

  // Perfil completo: datos del usuario + sus favoritos + sus puntuaciones.
  async getPerfil(id: number) {
    const usuario = await this.usuarioRepository.findOne({
      where: { id_usuario: id },
      relations: { favoritos: { anime: true }, puntuaciones: { anime: true } },
    });

    if (!usuario) return null;

    return {
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      correo: usuario.correo,
      favoritos: (usuario.favoritos ?? []).map((f) => ({
        id_favorito: f.id_favorito,
        id_anime: f.anime?.id_anime ?? f.id_anime,
        titulo: f.anime?.titulo ?? 'Sin título',
        imagen: f.anime?.imagen ?? '',
        puntaje: f.anime?.puntaje ?? null,
      })),
      puntuaciones: (usuario.puntuaciones ?? []).map((p) => ({
        id_puntuacion: p.id_puntuacion,
        id_anime: p.anime?.id_anime ?? p.id_anime,
        titulo: p.anime?.titulo ?? 'Sin título',
        imagen: p.anime?.imagen ?? '',
        puntaje: p.puntaje,
        comentario: p.comentario,
        fecha: p.fecha,
      })),
    };
  }

  // Actualiza los datos del usuario (nombre y/o contraseña).
  async actualizarPerfil(id: number, datos: { nombre?: string; contrasena?: string }) {
    const usuario = await this.usuarioRepository.findOne({
      where: { id_usuario: id },
    });
    if (!usuario) return null;

    if (datos.nombre && datos.nombre.trim()) {
      usuario.nombre = datos.nombre.trim();
    }
    if (datos.contrasena && datos.contrasena.trim()) {
      usuario.contrasena = datos.contrasena.trim();
    }

    const guardado = await this.usuarioRepository.save(usuario);
    return {
      id_usuario: guardado.id_usuario,
      nombre: guardado.nombre,
      correo: guardado.correo,
    };
  }
}
