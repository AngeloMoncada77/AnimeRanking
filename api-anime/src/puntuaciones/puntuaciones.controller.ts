import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';

import { PuntuacionesService } from './puntuaciones.service.js';

@Controller('puntuaciones')
export class PuntuacionesController {
  constructor(private readonly puntuacionesService: PuntuacionesService) {}

  // GET /puntuaciones?limit=20 -> feed de reseñas (para la pestaña Reseñas)
  @Get()
  feed(@Query('limit') limit?: string) {
    const n = limit ? Number(limit) : 20;
    return this.puntuacionesService.feed(Number.isFinite(n) && n > 0 ? Math.min(n, 50) : 20);
  }

  // POST /puntuaciones -> puntúa un anime { id_usuario, id_anime, puntaje, comentario? }
  @Post()
  async puntuar(@Body() body: {
    id_usuario?: number;
    id_anime?: number;
    puntaje?: number;
    comentario?: string;
  }) {
    const idUsuario = Number(body?.id_usuario);
    const idAnime = Number(body?.id_anime);
    const puntaje = Number(body?.puntaje);

    if (!Number.isInteger(idUsuario) || !Number.isInteger(idAnime)) {
      throw new HttpException(
        'Se requieren id_usuario e id_anime numéricos',
        HttpStatus.BAD_REQUEST,
      );
    }

    return this.puntuacionesService.puntuar({
      id_usuario: idUsuario,
      id_anime: idAnime,
      puntaje,
      comentario: body?.comentario,
    });
  }
}
