export interface CreateErrorResponseOptions {
  code: string;
  message: string;
  requestId: string;
  details?: unknown;
}
