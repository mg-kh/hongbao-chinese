import {
  Controller,
  Delete,
  Post,
  Query,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../role/role.decorator';
import { R2Service } from './r2.service';

const MB = 1024 * 1024;
// Server-side caps, above the dashboard's own limits (images 5 MB, PDFs 8 MB,
// audio up to 50 MB, course resources 25 MB, reel videos 100 MB) so they only stop oversized or
// abusive uploads. Multer buffers files in memory, so an unbounded upload
// could exhaust it.
const MAX_IMAGE_BYTES = 10 * MB;
const MAX_PDF_BYTES = 20 * MB;
const MAX_AUDIO_BYTES = 60 * MB;
const MAX_RESOURCE_BYTES = 30 * MB;
const MAX_VIDEO_BYTES = 110 * MB;

@ApiTags('Dashboard - R2')
@ApiBearerAuth('access-token')
@Roles(Role.ADMIN, Role.TEACHER)
@Controller('dashboard')
export class R2Controller {
  constructor(private readonly r2Service: R2Service) {}

  @Post('upload-image')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_IMAGE_BYTES } }),
  )
  uploadImage(@UploadedFile() file: Express.Multer.File) {
    return this.r2Service.uploadImage(file);
  }

  @Post('upload-pdf')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_PDF_BYTES } }),
  )
  uploadPdf(@UploadedFile() file: Express.Multer.File) {
    return this.r2Service.uploadPdf(file);
  }

  @Post('upload-audio')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_AUDIO_BYTES } }),
  )
  uploadAudio(@UploadedFile() file: Express.Multer.File) {
    return this.r2Service.uploadAudio(file);
  }

  @Post('upload-video')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_VIDEO_BYTES } }),
  )
  uploadVideo(@UploadedFile() file: Express.Multer.File) {
    return this.r2Service.uploadVideo(file);
  }

  @Post('upload-resource')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: MAX_RESOURCE_BYTES } }),
  )
  uploadResource(@UploadedFile() file: Express.Multer.File) {
    return this.r2Service.uploadResource(file);
  }

  @Delete('delete-file')
  deleteFile(@Query('id') key: string) {
    return this.r2Service.deleteFileService(key);
  }
}
