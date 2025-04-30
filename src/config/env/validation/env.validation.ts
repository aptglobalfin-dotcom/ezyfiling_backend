// This file contains the validation schema for environment variables.
// It uses Joi to define the structure and constraints of the environment variables.
// This ensures that the application has the correct configuration values.
import * as Joi from 'joi';
export default () => ({
  NODE_ENV: Joi.string()
    .required()
    .valid('development', 'production', 'test', 'provision')
    .default('development'),
  PORT: Joi.number().port().required().default(6000),
  DATABASE_URL: Joi.string()
    .required()
    .default('mongodb://localhost:27017/user'),
  JWT_ACCESS_TOKEN_SECRET: Joi.string().required().default('secret'),
  JWT_ACCESS_TOKEN_EXPIRES_IN: Joi.string().required().default('1h'),
  JWT_REFRESH_TOKEN_SECRET: Joi.string().required().default('secret-refresh'),
  JWT_REFRESH_TOKEN_SECRET_EXPIRES_IN: Joi.string().required().default('7d'),
  GOOGLE_CLIENT_ID: Joi.string().required(),
  GOOGLE_CLIENT_SECRET: Joi.string().required(),
  GOOGLE_CALLBACK_URL: Joi.string().required(),
  REDIS_HOST: Joi.string().required(),
  REDIS_PORT: Joi.number().required(),
  SENDGRID_API_KEY: Joi.string().required(),
  SENDGRID_FROM_EMAIL: Joi.string().required(),
  AES_KEY: Joi.string().required(),
  GCP_PROJECT_ID: Joi.string().required(),
  GCP_KEY_FILE: Joi.string().required(),
  GCP_BUCKET_NAME: Joi.string().required(),
  RAZORPAY_KEY_ID: Joi.string().required(),
  RAZORPAY_KEY_SECRET: Joi.string().required(),
  APP_URL: Joi.string().required(),
  RAZORPAY_WEBHOOK_SECRET: Joi.string().required(),
  REDIRECT_URL: Joi.string().required(),
  APP_ADMIN_URL: Joi.string().required(),
  HR_EMAILS: Joi.string().required(),
  SUPER_ADMIN_EMAIL: Joi.string().required(),
  ADMIN_JWT_ACCESS_TOKEN_SECRET: Joi.string().required(),
  ADMIN_JWT_ACCESS_TOKEN_EXPIRES_IN: Joi.string().required(),
  ADMIN_JWT_REFRESH_TOKEN_SECRET: Joi.string().required(),
  BREVO_API_KEY: Joi.string().required(),
  BREVO_FROM_EMAIL: Joi.string().required(),
});
