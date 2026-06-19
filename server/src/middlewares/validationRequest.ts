import { Request, Response, NextFunction } from 'express'
import { Schema } from 'joi'

type ValidationSchemas = Partial<Record<'body' | 'query' | 'params', Schema>>

export const validateRequest = (schemas: ValidationSchemas) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const validationErrors: { field: string; message: string }[] = []

    for (const [target, schema] of Object.entries(schemas) as [keyof ValidationSchemas, Schema][]) {
      if (schema) {
        const { error } = schema.validate(req[target], {
          abortEarly: false,
          errors: { wrap: { label: '' } },
        })

        if (error) {
          validationErrors.push(
            ...error.details.map((detail) => ({
              field: detail.context?.label || detail.path.join('.'),
              message: detail.message,
            }))
          )
        }
      }
    }

    if (validationErrors.length > 0)
      return res.status(400).json({ msg: 'Validation Error', data: validationErrors })

    next()
  }
}
