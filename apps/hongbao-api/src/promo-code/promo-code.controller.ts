import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { PromoCodeService } from './promo-code.service';
import { PromoCodeToCourseDto } from './dto/promo-code-to-course.dto';
import { PromoCodeToFlashcardDto } from './dto/promo-code-to-flashcard.dto';
import { PromoCodeToMockTestDto } from './dto/promo-code-to-mock-test.dto';
import { CreatePromoCodeDto } from './dto/create-promo-code.dto';
import { UpdatePromoCodeDto } from './dto/update-promo-code.dto';

@ApiTags('Dashboard - Promo code')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@Controller('dashboard/promo-code')
export class PromoCodeController {
  constructor(private readonly promoCodeService: PromoCodeService) {}

  @Post()
  create(@Body() createPromoCodeDto: CreatePromoCodeDto) {
    return this.promoCodeService.create(createPromoCodeDto);
  }

  @Get()
  findAll() {
    return this.promoCodeService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.promoCodeService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updatePromoCodeDto: UpdatePromoCodeDto,
  ) {
    return this.promoCodeService.update(id, updatePromoCodeDto);
  }

  @Post('promo-code-to-course')
  addCourse(@Body() data: PromoCodeToCourseDto) {
    return this.promoCodeService.addCourse(data);
  }

  @Delete('promo-code-to-course')
  removeCourse(@Body() data: PromoCodeToCourseDto) {
    return this.promoCodeService.removeCourse(data);
  }

  @Post('promo-code-to-mock-test')
  addMockTest(@Body() data: PromoCodeToMockTestDto) {
    return this.promoCodeService.addMockTest(data);
  }

  @Delete('promo-code-to-mock-test')
  removeMockTest(@Body() data: PromoCodeToMockTestDto) {
    return this.promoCodeService.removeMockTest(data);
  }

  @Post('promo-code-to-flashcard')
  addFlashcard(@Body() data: PromoCodeToFlashcardDto) {
    return this.promoCodeService.addFlashcard(data);
  }

  @Delete('promo-code-to-flashcard')
  removeFlashcard(@Body() data: PromoCodeToFlashcardDto) {
    return this.promoCodeService.removeFlashcard(data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.promoCodeService.remove(id);
  }
}
