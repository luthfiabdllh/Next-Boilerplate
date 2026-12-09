import { NextResponse } from 'next/server';

/**
 * Standard API envelope shared by every BFF Route Handler:
 * `{ success, data?, error?, meta? }`.
 *
 * Server side: build responses with `apiSuccess()` / `apiError()` below.
 * Client side: import only the TYPES from here (`import type`), and use
 * `formatApiError()` from `@/lib/format-api-error` for error messages.
 */

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

/** Cursor pagination (`limit` + opaque `nextCursor`), e.g. audit logs. */
export interface CursorMeta {
  limit: number;
  nextCursor: string | null;
}

export type ApiMeta = PaginationMeta | CursorMeta;

export interface ApiErrorPayload {
  code: string | number;
  message: string;
  details?: unknown;
}

export interface ApiResponse<T = unknown, M extends ApiMeta = PaginationMeta> {
  success: boolean;
  data?: T;
  error?: ApiErrorPayload;
  meta?: M;
}

/**
 * Creates a standard JSON success response for Next.js Route Handlers.
 */
export function apiSuccess<T>(
  data: T,
  meta?: ApiMeta,
  status = 200,
): NextResponse<ApiResponse<T, ApiMeta>> {
  return NextResponse.json(
    {
      success: true,
      data,
      ...(meta ? { meta } : {}),
    },
    { status },
  );
}

/**
 * Creates a standard JSON error response for Next.js Route Handlers.
 */
export function apiError(
  message: string,
  code: string | number = 400,
  status = 400,
  details?: unknown,
): NextResponse<ApiResponse<never>> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status },
  );
}
