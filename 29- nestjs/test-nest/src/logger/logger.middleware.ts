import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: () => void) {
    res.on('finish', () => {
      console.log(
        `method: ${req.method}, url: ${req.originalUrl}, code: ${res.statusCode}`,
      );
    });
    next();
  }
}
