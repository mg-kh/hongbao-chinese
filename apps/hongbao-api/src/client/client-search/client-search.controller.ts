import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../../auth/auth-public.decorator';
import { ClientSearchService } from './client-search.service';
import { GlobalSearchDto } from './dto/global-search.dto';

@ApiTags('# Client - Search')
@Public()
@Controller('search')
export class ClientSearchController {
  constructor(private readonly clientSearchService: ClientSearchService) {}

  /** Navbar spotlight: published courses, mock tests, flashcards and blogs. */
  @Get()
  search(@Query() query: GlobalSearchDto) {
    return this.clientSearchService.search(query);
  }
}
