import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
} from '@nestjs/common';
import { UsuariosService } from './usuarios.service.js';

@Controller('usuarios')
export class UsuariosController {
  constructor(private readonly usuariosService: UsuariosService) {}

  // GET /usuarios -> lista todos (útil para probar que la BD responde)
  @Get()
  findAll() {
    return this.usuariosService.findAll();
  }

  // POST /usuarios/login -> valida correo y contraseña
  @Post('login')
  async login(@Body() body: { correo: string; contrasena: string }) {
    const usuario = await this.usuariosService.login(body.correo, body.contrasena);
    if (!usuario) {
      throw new HttpException('Credenciales inválidas', HttpStatus.UNAUTHORIZED);
    }
    // Devolvemos los datos sin la contraseña.
    return {
      id_usuario: usuario.id_usuario,
      nombre: usuario.nombre,
      correo: usuario.correo,
    };
  }

  // POST /usuarios/registro -> crea una cuenta nueva
  @Post('registro')
  async registro(
    @Body() body: { nombre?: string; correo?: string; contrasena?: string },
  ) {
    // 1. Validamos que vengan los tres campos
    if (!body?.nombre?.trim() || !body?.correo?.trim() || !body?.contrasena?.trim()) {
      throw new HttpException(
        'Faltan campos obligatorios (nombre, correo, contrasena)',
        HttpStatus.BAD_REQUEST,
      );
    }

    // 2. Revisamos que el correo no exista ya
    const existente = await this.usuariosService.findByCorreo(body.correo.trim());
    if (existente) {
      throw new HttpException('El correo ya está registrado', HttpStatus.CONFLICT);
    }

    // 3. Lo creamos y devolvemos los datos sin la contraseña
    return this.usuariosService.registro(body as {
      nombre: string;
      correo: string;
      contrasena: string;
    });
  }

  // GET /usuarios/1 -> perfil con favoritos y puntuaciones
  @Get(':id')
  async getPerfil(@Param('id', ParseIntPipe) id: number) {
    const perfil = await this.usuariosService.getPerfil(id);
    if (!perfil) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }
    return perfil;
  }

  // PUT /usuarios/1 -> actualiza nombre y/o contraseña
  @Put(':id')
  async actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { nombre?: string; contrasena?: string },
  ) {
    const usuario = await this.usuariosService.actualizarPerfil(id, body);
    if (!usuario) {
      throw new HttpException('Usuario no encontrado', HttpStatus.NOT_FOUND);
    }
    return usuario;
  }
}
