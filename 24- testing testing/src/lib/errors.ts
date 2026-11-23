export class ApplicationError extends Error {
  public httpCode: number;

  constructor(message: string, httpCode: number) {
    super(message);
    this.httpCode = httpCode;
  }
}

export class AuthError extends ApplicationError {
  constructor(message = "invalid token") {
    super(message, 401);
  }
}

export class RoleError extends ApplicationError {
  constructor(message = "forbidden") {
    super(message, 403);
  }
}

export class NotFoundError extends ApplicationError {
  constructor(message = "Not Found Error") {
    super(message, 404);
  }
}

export class UnprocessableError extends ApplicationError {
  constructor(message: string) {
    super(message, 422);
  }
}

export class ValidationError extends ApplicationError {
  public errors: unknown;

  constructor(errors: unknown) {
    super("validation error", 422);
    this.errors = errors;
  }
}
