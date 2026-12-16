export interface ErrorDetail {
  path: string;
  message: string;
}

export class AppError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly details?: ErrorDetail[],
  ) {
    super(message);
    this.name = 'AppError';
  }

  static notFound(resource = 'Resource') {
    return new AppError(404, `${resource} not found`);
  }

  static unauthorized(message = 'Unauthorized') {
    return new AppError(401, message);
  }
}
