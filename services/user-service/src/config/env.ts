import * as dotenv from 'dotenv';

dotenv.config();

interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  REDIS_URL: string;
  DATABASE_HOST: string;
  DATABASE_PORT: number;
  DATABASE_NAME: string;
  DATABASE_USER: string;
  DATABASE_PASSWORD: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN: string;
}

const getEnvVariable = (key: string, defaultValue?: string): string => {
  const value = process.env[key];
  if (!value && !defaultValue) {
    throw new Error(`Environment variable ${key} is required but not set`);
  }
  return value || defaultValue!;
};

export const envConfig: EnvConfig = {
  NODE_ENV: getEnvVariable('NODE_ENV', 'development'),
  PORT: parseInt(getEnvVariable('PORT', '5001')),
  REDIS_URL: getEnvVariable('REDIS_URL', 'redis://localhost:6379'),
  DATABASE_HOST: getEnvVariable('DATABASE_HOST', 'localhost'),
  DATABASE_PORT: parseInt(getEnvVariable('DATABASE_PORT', '5432')),
  DATABASE_NAME: getEnvVariable('DATABASE_NAME', 'palmera'),
  DATABASE_USER: getEnvVariable('DATABASE_USER', 'palmera_user'),
  DATABASE_PASSWORD: getEnvVariable('DATABASE_PASSWORD', 'palmera_secure_password_2024'),
  JWT_SECRET: getEnvVariable('JWT_SECRET', 'palmera_jwt_secret_key_change_in_production_2024'),
  JWT_EXPIRES_IN: getEnvVariable('JWT_EXPIRES_IN', '7d'),
};

// Validate critical environment variables
export const validateEnv = (): void => {
  const requiredVars = ['JWT_SECRET'];
  
  const missingVars = requiredVars.filter(varName => !process.env[varName]);
  
  if (missingVars.length > 0) {
    console.warn(`⚠️  Warning: Missing environment variables: ${missingVars.join(', ')}`);
    console.warn('⚠️  Using default values. Please set these in production!');
  }
  
  if (process.env.NODE_ENV === 'production' && process.env.JWT_SECRET === 'palmera_jwt_secret_key_change_in_production_2024') {
    throw new Error('❌ JWT_SECRET must be changed in production environment!');
  }
};
