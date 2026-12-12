import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { type User } from '@prisma/client';
import { RequireTurnstile } from '../../turnstile/turnstile.decorator';
import { CurrentUser } from '../../decorators/current-user.decorator';
import { ClientPurchaseService } from './client-purchase.service';
import {
  type CreateClientPurchaseData,
  CreateClientPurchaseSchema,
} from './dto/create-client-purchase.dto';
import { FilterClientEnrollmentDto } from './dto/filter-client-enrollment.dto';
import { FilterClientPurchaseDto } from './dto/filter-client-purchase.dto';
import { ParseJsonFieldPipe } from './pipes/parse-json-field.pipe';

// Above the web client's 5 MB limit; only stops oversized or abusive uploads
// (multer buffers the file in memory).
const MAX_SCREENSHOT_BYTES = 10 * 1024 * 1024;

@ApiTags('# Client - Purchase')
@ApiBearerAuth('access-token')
@Controller('purchase')
export class ClientPurchaseController {
  constructor(private readonly clientPurchaseService: ClientPurchaseService) {}

  /**
   * multipart/form-data: `data` is the order as a JSON string
   * (CreateClientPurchaseSchema) and `paymentScreenshot` the required
   * payment slip image.
   */
  @Post()
  @RequireTurnstile('purchase')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      required: ['data', 'paymentScreenshot'],
      properties: {
        data: {
          type: 'string',
          description: 'CreateClientPurchaseDto as a JSON string',
        },
        paymentScreenshot: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('paymentScreenshot', {
      limits: { fileSize: MAX_SCREENSHOT_BYTES },
    }),
  )
  createPurchase(
    @CurrentUser() user: User,
    @Body('data', new ParseJsonFieldPipe(CreateClientPurchaseSchema)) // A plain type, not the DTO class: see CreateClientPurchaseData.
    data: CreateClientPurchaseData,
    @UploadedFile() paymentScreenshot: Express.Multer.File,
  ) {
    return this.clientPurchaseService.createPurchase(
      data,
      paymentScreenshot,
      user.id,
    );
  }

  @Get('my-purchases')
  getMyPurchases(
    @CurrentUser() user: User,
    @Query() query: FilterClientPurchaseDto,
  ) {
    return this.clientPurchaseService.getMyPurchases(query, user.id);
  }

  @Get('my-enrollments')
  getMyEnrollments(
    @CurrentUser() user: User,
    @Query() query: FilterClientEnrollmentDto,
  ) {
    return this.clientPurchaseService.getMyEnrollments(query, user.id);
  }

  @Get('lifetime-locked-products')
  getLifetimeLockedProducts(@CurrentUser() user: User) {
    return this.clientPurchaseService.getLifetimeLockedProducts(user.id);
  }

  @Get(':id')
  getPurchaseDetail(@CurrentUser() user: User, @Param('id') id: string) {
    return this.clientPurchaseService.getPurchaseDetail(id, user.id);
  }
}
