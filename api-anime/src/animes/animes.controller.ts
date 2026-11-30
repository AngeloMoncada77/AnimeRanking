import { Controller, Get, Query } from '@nestjs/common';

import { AnimesService } from './animes.service.js';

@Controller('animes')
export class AnimesController {
  constructor(private readonly animesService: AnimesService) {}

  // GET /animes          -> lista completa (Top de la Semana / Rankings)
  // GET /animes?q=steins -> búsqueda por título (pestaña Buscar)
  @Get()
  findAll(@Query('q') q?: string) {
    return this.animesService.findAll(q);
  }
}
