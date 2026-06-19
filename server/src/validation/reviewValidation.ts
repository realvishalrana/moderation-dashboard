import Joi from 'joi';

export const createReviewValidation = Joi.object({
  productId: Joi.string().trim().required(),

  author: Joi.string().trim().min(2).max(100).required(),

  rating: Joi.number().min(1).max(5).required(),

  text: Joi.string().trim().max(2000).required(),

  riskScore: Joi.number().min(0).max(100).optional(),

  moderatorReason: Joi.string().trim().max(500).allow('', null),

  status: Joi.string()
    .valid('pending', 'approved', 'rejected')
    .default('pending'),

  flags: Joi.array().items(Joi.string().trim()).default([]),
});

export const updateReviewValidation = Joi.object({
  rating: Joi.number().min(1).max(5),
  text: Joi.string().trim().max(2000).allow('', null),
}).min(1);

export const rejectReviewValidation = Joi.object({
  reason: Joi.string().trim().max(500).required(),
});
