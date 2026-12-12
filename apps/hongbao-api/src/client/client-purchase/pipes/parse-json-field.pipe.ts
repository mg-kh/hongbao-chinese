import { BadRequestException, PipeTransform } from '@nestjs/common';
import { ZodValidationException } from 'nestjs-zod';
import { type ZodType } from 'zod';

/**
 * Parses a multipart form field holding JSON and validates it against
 * `schema`. Multipart bodies are flat strings, so a nested payload (like a
 * checkout's items) is sent as one JSON field next to the file.
 */
export class ParseJsonFieldPipe<T> implements PipeTransform<unknown, T> {
  constructor(private readonly schema: ZodType<T>) {}

  transform(value: unknown): T {
    if (typeof value !== 'string' || !value) {
      throw new BadRequestException('Request data is required');
    }
    let json: unknown;
    try {
      json = JSON.parse(value);
    } catch {
      throw new BadRequestException('Request data must be valid JSON');
    }
    const result = this.schema.safeParse(json);
    if (!result.success) throw new ZodValidationException(result.error);
    return result.data;
  }
}
