export class ApplicationError extends Error {

  public httpCode :number
  // constructor(message: string, public httpCode: number) {
  constructor(message: string, httpCode: number) {
    super(message);
    this.httpCode = httpCode
  }
}

export class AuthError extends ApplicationError {
  constructor() {
    super("Authintication Error", 401);
  }
}

export class RoleError extends ApplicationError {
  constructor() {
    super("Role Error", 403);
  }
}

export class NotFoundError extends ApplicationError {
  constructor() {
    super("Not Found Error", 404);
  }
}
