import type { ValidationErrorDetail } from './apiResponse.type';

export interface ApiExceptionOptions {
  status: number;
  code: string;
  message: string;
  details?: ValidationErrorDetail[];
  cause?: unknown;
}
