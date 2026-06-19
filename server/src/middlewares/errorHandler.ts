import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';

export interface AppError extends Error {
  status?: number;
  statusCode?: number;
  code?: number;
}

export const errorHandler = (
  err: AppError,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  console.error(err);

  if (err instanceof MongooseError.CastError) {
    res.status(400).json({ msg: `Invalid value for field: ${err.path}` });
    return;
  }

  // Mongoose schema validation error
  if (err instanceof MongooseError.ValidationError) {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    res.status(400).json({ msg: 'Validation Error', data: errors });
    return;
  }

  if (err.code === 11000) {
    res.status(409).json({ msg: 'Duplicate entry, resource already exists' });
    return;
  }

  res.status(err.statusCode || err.status || 500).json({
    msg: err.message || 'Internal Server Error',
  });
};
