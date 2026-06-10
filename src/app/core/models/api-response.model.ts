/** Standard envelope returned by the .NET 8 Web API for every endpoint. */
export interface ApiResponse<T> {
  readonly data: T;
  readonly success: boolean;
  readonly message?: string;
  readonly errors?: readonly ApiError[];
  readonly meta?: ApiMeta;
}

export interface ApiError {
  readonly code: string;
  readonly field?: string;
  readonly message: string;
}

export interface ApiMeta {
  readonly correlationId?: string;
  readonly page?: number;
  readonly pageSize?: number;
  readonly total?: number;
}

/** Server-side paginated payload. */
export interface PagedResult<T> {
  readonly items: readonly T[];
  readonly page: number;
  readonly pageSize: number;
  readonly total: number;
}
