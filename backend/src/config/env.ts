import 'dotenv/config';

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
  googleMapsServerKey: required('GOOGLE_MAPS_SERVER_KEY'),
  databaseUrl: process.env.DATABASE_URL ?? null,
  nodeEnv: process.env.NODE_ENV ?? 'development',
};
