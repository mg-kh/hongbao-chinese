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
import { CouponService } from './coupon.service';
import { CouponToCourseDto } from './dto/coupon-to-course.dto';
import { CouponToFlashcardDto } from './dto/coupon-to-flashcard.dto';
import { CouponToMockTestDto } from './dto/coupon-to-mock-test.dto';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';

@ApiTags('Dashboard - Coupon')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN)
@Controller('dashboard/coupon')
export class CouponController {
  constructor(private readonly couponService: CouponService) {}

  @Post()
  create(@Body() createCouponDto: CreateCouponDto) {
    return this.couponService.create(createCouponDto);
  }

  @Get()
  findAll() {
    return this.couponService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.couponService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateCouponDto: UpdateCouponDto) {
    return this.couponService.update(id, updateCouponDto);
  }

  @Post('coupon-to-course')
  addCourse(@Body() data: CouponToCourseDto) {
    return this.couponService.addCourse(data);
  }

  @Delete('coupon-to-course')
  removeCourse(@Body() data: CouponToCourseDto) {
    return this.couponService.removeCourse(data);
  }

  @Post('coupon-to-mock-test')
  addMockTest(@Body() data: CouponToMockTestDto) {
    return this.couponService.addMockTest(data);
  }

  @Delete('coupon-to-mock-test')
  removeMockTest(@Body() data: CouponToMockTestDto) {
    return this.couponService.removeMockTest(data);
  }

  @Post('coupon-to-flashcard')
  addFlashcard(@Body() data: CouponToFlashcardDto) {
    return this.couponService.addFlashcard(data);
  }

  @Delete('coupon-to-flashcard')
  removeFlashcard(@Body() data: CouponToFlashcardDto) {
    return this.couponService.removeFlashcard(data);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.couponService.remove(id);
  }
}
