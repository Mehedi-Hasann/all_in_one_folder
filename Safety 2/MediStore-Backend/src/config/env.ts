import dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  NODE_ENV : string;
  PORT : string;
  DATABASE_URL : string;
  BETTER_AUTH_SECRET : string;
  BETTER_AUTH_URL : string;
  APP_URL : string;
  APP_USER : string;
  APP_PASSWORD : string;
  GOOGLE_CLIENT_ID : string;
  GOOGLE_CLIENT_SECRET : string;
  STRIPE_SECRET_KEY : string;
  STRIPE_WEBHOOK_SECRET : string;
  ADMIN_EMAIL : string;
  ADMIN_PASSWORD : string;
}

const loadEnvVariables = () : EnvConfig => {

  const requiredEnvVariable = [
    'NODE_ENV',
    'PORT',
    'DATABASE_URL',
    'BETTER_AUTH_SECRET',
    'BETTER_AUTH_URL',
    'APP_URL',
    'APP_USER',
    'APP_PASSWORD',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'ADMIN_EMAIL',
    'ADMIN_PASSWORD'
  ];

  requiredEnvVariable.forEach((variable) => {
    if(!process.env[variable]) {
      throw new Error(`Environment variable ${variable} is required but not set in .env file.`);
    }
  })

  return {
    NODE_ENV : process.env.NODE_ENV as string || 'development',
    PORT : process.env.PORT as string,
    DATABASE_URL : process.env.DATABASE_URL as string,
    BETTER_AUTH_SECRET : process.env.BETTER_AUTH_SECRET as string,
    BETTER_AUTH_URL : process.env.BETTER_AUTH_URL as string,
    APP_URL : process.env.APP_URL as string,
    APP_USER : process.env.APP_USER as string,
    APP_PASSWORD : process.env.APP_PASSWORD as string,
    GOOGLE_CLIENT_ID : process.env.GOOGLE_CLIENT_ID as string,
    GOOGLE_CLIENT_SECRET : process.env.GOOGLE_CLIENT_SECRET as string,
    STRIPE_SECRET_KEY : process.env.STRIPE_SECRET_KEY as string,
    STRIPE_WEBHOOK_SECRET : process.env.STRIPE_WEBHOOK_SECRET as string,
    ADMIN_EMAIL : process.env.ADMIN_EMAIL as string,
    ADMIN_PASSWORD : process.env.ADMIN_PASSWORD as string
  }
}

export const envVars = loadEnvVariables();