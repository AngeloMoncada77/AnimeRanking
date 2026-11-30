import {
  Body,
  Controller,
  Delete,
  Get,
  HttpException,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';

import { FavoritosService } from './favoritos.service.js';

@Controller('favoritos')
export class FavoritosController {
  constructor(private readonly favoritosService: FavoritosService) {}

  // GET /favoritos/usuario/1 -> ids de anime en favoritos del usuario
  @Get('usuario/:id')
  listar(@Param('id', ParseIntPipe) id: number) {
    return this.favoritosService.listarDeUsuario(id);
  }

  // POST /favoritos -> agrega un favorito { id_usuario, id_anime }
  @Post()
  async agregar(@Body() body: { id_usuario?: number; id_anime?: number }) {
    const idUsuario = Number(body?.id_usuario);
    const idAnime = Number(body?.id_anime);
    if (!Number.isInteger(idUsuario) || !Number.isInteger(idAnime)) {
      throw new HttpException(
        'Se requieren id_usuario e id_anime numéricos',
        HttpStatus.BAD_REQUEST,
      );
    }
    return this.favoritosService.agregar(idUsuario, idAnime);
  }

  // DELETE /favoritos/usuario/1/anime/5 -> quita el favorito
  @Delete('usuario/:id/anime/:animeId')
  quitar(
    @Param('id', ParseIntPipe) id: number,
    @Param('animeId', ParseIntPipe) animeId: number,
  ) {
    return this.favoritosService.quitar(id, animeId);
  }
}
