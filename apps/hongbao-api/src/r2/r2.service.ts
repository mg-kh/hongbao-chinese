import {
  DeleteObjectCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { successResponse } from '../utils/response';
import { withErrorHandling } from '../utils/withErrorHandling';

const ALLOWED_IMAGE_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
];

// Longest side (px) an uploaded image is scaled down to - plenty for quiz and
// lesson content, and keeps phone photos from being several MB each.
const MAX_IMAGE_DIMENSION = 1600;
const WEBP_QUALITY = 80;

const ALLOWED_PDF_MIME_TYPES = ['application/pdf'];

// Every key this service creates lives under one of these folders; deletes
// are limited to them so a caller can't remove arbitrary bucket objects.
const DELETABLE_KEY =
  /^(images|pdfs|audios|videos|resources|payment-screenshots)\/[\w./-]+$/;

const ALLOWED_AUDIO_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/ogg',
  'audio/webm',
  'audio/mp4',
  'audio/x-m4a',
];

// Reel episodes: short vertical clips. Mapped to the stored key's extension.
const ALLOWED_VIDEO_MIME_TYPES: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
};

// Course resources: downloadable documents, slides, sheets, archives, images
// and audio. Mapped to the extension the stored key gets.
const ALLOWED_RESOURCE_MIME_TYPES: Record<string, string> = {
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
    'docx',
  'application/vnd.ms-powerpoint': 'ppt',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation':
    'pptx',
  'application/vnd.ms-excel': 'xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
  'text/plain': 'txt',
  'text/csv': 'csv',
  'application/zip': 'zip',
  'application/x-zip-compressed': 'zip',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'audio/mpeg': 'mp3',
  'audio/mp4': 'm4a',
  'audio/x-m4a': 'm4a',
  'audio/wav': 'wav',
};

@Injectable()
export class R2Service {
  private readonly logger = new Logger(R2Service.name);
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly publicUrl: string;

  constructor(private readonly configService: ConfigService) {
    this.bucket = this.configService.getOrThrow<string>('R2_BUCKET_NAME');
    this.publicUrl = this.configService.getOrThrow<string>('R2_PUBLIC_URL');
    this.client = new S3Client({
      region: 'auto',
      endpoint: this.configService.getOrThrow<string>('R2_S3_API_ENDPOINT'),
      credentials: {
        accessKeyId: this.configService.getOrThrow<string>('R2_ACCESS_KEY'),
        secretAccessKey: this.configService.getOrThrow<string>(
          'R2_SECRET_ACCESS_KEY',
        ),
      },
    });
  }

  async uploadImage(file: Express.Multer.File) {
    return withErrorHandling(async () => {
      if (!file) {
        throw new BadRequestException('Image file is required');
      }

      if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
        throw new BadRequestException('Only image files are allowed');
      }

      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const { buffer, mimetype } = await this.compressImage(
        file.buffer,
        file.mimetype,
      );
      const ext = mimetype.split('/')[1]; // e.g. 'webp', 'png'
      const key = `images/${year}/${month}/${randomUUID()}.${ext}`;

      await this.uploadFile(key, buffer, mimetype);

      return successResponse({
        data: { id: key, url: `${this.publicUrl}/${key}` },
      });
    });
  }

  /**
   * Stores a checkout payment slip under `payment-screenshots/` and returns
   * its public URL. Throws on a missing or non-image file; callers run it
   * inside their own error handling.
   */
  async uploadPaymentScreenshot(file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Payment screenshot is required');
    }
    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.mimetype)) {
      throw new BadRequestException('Payment screenshot must be an image');
    }

    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const { buffer, mimetype } = await this.compressImage(
      file.buffer,
      file.mimetype,
    );
    const ext = mimetype.split('/')[1];
    const key = `payment-screenshots/${year}/${month}/${randomUUID()}.${ext}`;

    await this.uploadFile(key, buffer, mimetype);
    return `${this.publicUrl}/${key}`;
  }

  async uploadPdf(file: Express.Multer.File) {
    return withErrorHandling(async () => {
      if (!file) {
        throw new BadRequestException('PDF file is required');
      }

      if (!ALLOWED_PDF_MIME_TYPES.includes(file.mimetype)) {
        throw new BadRequestException('Only PDF files are allowed');
      }

      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const key = `pdfs/${year}/${month}/${randomUUID()}.pdf`;

      await this.uploadFile(key, file.buffer, file.mimetype);

      return successResponse({
        data: { id: key, url: `${this.publicUrl}/${key}` },
      });
    });
  }

  async uploadAudio(file: Express.Multer.File) {
    return withErrorHandling(async () => {
      if (!file) {
        throw new BadRequestException('Audio file is required');
      }

      if (!ALLOWED_AUDIO_MIME_TYPES.includes(file.mimetype)) {
        throw new BadRequestException('Only audio files are allowed');
      }

      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const ext = file.mimetype.split('/')[1];
      const key = `audios/${year}/${month}/${randomUUID()}.${ext}`;

      await this.uploadFile(key, file.buffer, file.mimetype);

      return successResponse({
        data: { id: key, url: `${this.publicUrl}/${key}` },
      });
    });
  }

  /** Stores a reel video as-is under `videos/`. */
  async uploadVideo(file: Express.Multer.File) {
    return withErrorHandling(async () => {
      if (!file) {
        throw new BadRequestException('Video file is required');
      }

      const ext = ALLOWED_VIDEO_MIME_TYPES[file.mimetype];
      if (!ext) {
        throw new BadRequestException(
          'Only MP4, WebM or MOV videos are allowed',
        );
      }

      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const key = `videos/${year}/${month}/${randomUUID()}.${ext}`;

      await this.uploadFile(key, file.buffer, file.mimetype);

      return successResponse({
        data: { id: key, url: `${this.publicUrl}/${key}` },
      });
    });
  }

  /**
   * Stores a course resource file as-is (no compression) under `resources/`.
   * The response also carries the original file name for display.
   */
  async uploadResource(file: Express.Multer.File) {
    return withErrorHandling(async () => {
      if (!file) {
        throw new BadRequestException('File is required');
      }

      const ext = ALLOWED_RESOURCE_MIME_TYPES[file.mimetype];
      if (!ext) {
        throw new BadRequestException('This file type is not allowed');
      }

      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const key = `resources/${year}/${month}/${randomUUID()}.${ext}`;

      await this.uploadFile(key, file.buffer, file.mimetype);

      return successResponse({
        data: {
          id: key,
          url: `${this.publicUrl}/${key}`,
          name: file.originalname,
        },
      });
    });
  }

  /**
   * Shrinks an uploaded image before it goes to R2: fixes phone-photo
   * rotation, caps the longest side at MAX_IMAGE_DIMENSION and re-encodes as
   * WebP. Falls back to the original bytes when the image is animated (WebP
   * re-encoding would keep only the first frame here), when compressing
   * wouldn't make it smaller, or when sharp can't process it.
   */
  private async compressImage(
    input: Buffer,
    mimetype: string,
  ): Promise<{ buffer: Buffer; mimetype: string }> {
    const original = { buffer: input, mimetype };
    try {
      const { pages = 1 } = await sharp(input).metadata();
      if (pages > 1) return original;

      const output = await sharp(input)
        .rotate()
        .resize({
          width: MAX_IMAGE_DIMENSION,
          height: MAX_IMAGE_DIMENSION,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: WEBP_QUALITY })
        .toBuffer();

      if (output.length >= input.length) return original;
      return { buffer: output, mimetype: 'image/webp' };
    } catch (error) {
      this.logger.warn(
        `Image compression failed, uploading original: ${String(error)}`,
      );
      return original;
    }
  }

  async deleteFileService(key: string) {
    return withErrorHandling(async () => {
      if (!key) {
        throw new BadRequestException('Image key is required');
      }
      if (!DELETABLE_KEY.test(key) || key.includes('..')) {
        throw new BadRequestException('Invalid file key');
      }

      await this.deleteFile(key);

      return successResponse({
        data: { key },
      });
    });
  }

  /**
   * Best-effort delete of a file by its public URL. Ignores URLs outside this
   * bucket (e.g. external links) and only logs failures, so callers can use it
   * for cleanup without failing the main request.
   */
  async deleteByPublicUrl(url?: string | null) {
    if (!url || !url.startsWith(`${this.publicUrl}/`)) return;
    const key = decodeURIComponent(url.slice(this.publicUrl.length + 1));
    if (!key) return;
    try {
      await this.deleteFile(key);
    } catch (error) {
      this.logger.warn(`Failed to delete R2 file ${key}: ${String(error)}`);
    }
  }

  async uploadFile(
    key: string,
    body: Buffer | Uint8Array | string,
    contentType?: string,
  ) {
    return await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      }),
    );
  }

  async getFile(key: string) {
    return await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
  }

  async deleteFile(key: string) {
    return await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      }),
    );
  }

  async listFiles(prefix?: string) {
    return await this.client.send(
      new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: prefix,
      }),
    );
  }
}
