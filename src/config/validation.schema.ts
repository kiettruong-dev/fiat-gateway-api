import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'sandbox', 'local')
    .default('development'),
  PORT: Joi.number().default(3000),
});
