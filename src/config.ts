import dotenv from 'dotenv';

dotenv.config();

export interface Config {
  serpapi: {
    apiKey: string;
  };
  smtp: {
    host: string;
    port: number;
    user: string;
    password: string;
    from: string;
  };
  search: {
    defaultLocation: string;
    defaultKeywords: string;
  };
}

function getRequiredEnv(envVar: string): string {
  const value = process.env[envVar];
  if (!value) {
    throw new Error(`Missing required environment variable: ${envVar}`);
  }
  return value;
}

function getOptionalEnv(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

export const config: Config = {
  serpapi: {
    apiKey: getRequiredEnv('SERPAPI_KEY'),
  },
  smtp: {
    host: getRequiredEnv('SMTP_HOST'),
    port: parseInt(getOptionalEnv('SMTP_PORT', '587'), 10),
    user: getRequiredEnv('SMTP_USER'),
    password: getRequiredEnv('SMTP_PASS'),
    from: getRequiredEnv('EMAIL_FROM'),
  },
  search: {
    defaultLocation: getOptionalEnv('DEFAULT_SEARCH_LOCATION', 'New York, NY'),
    defaultKeywords: getOptionalEnv('DEFAULT_SEARCH_KEYWORDS', 'local business'),
  },
};

