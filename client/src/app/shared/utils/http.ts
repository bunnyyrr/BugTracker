import { HttpErrorResponse } from '@angular/common/http';
import { ApiError } from '../../core/models/api';

export function apiError(error: HttpErrorResponse): ApiError | null {
  return error.error as ApiError | null;
}

export function apiErrorMessage(error: HttpErrorResponse, fallback: string): string {
  return apiError(error)?.message ?? fallback;
}
