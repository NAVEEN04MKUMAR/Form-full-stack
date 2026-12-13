// Central configuration loaded from environment variables.
// Copy .env.example to .env and fill in the values before starting the server.
require('dotenv').config();

const REQUIRED = ['MONGODB_URI', 'JWT_SECRET'];
const missing = REQUIRED.filter((name) => !process.env[name]);

if (missing.length > 0) {
  console.error(
    `Missing required environment variable(s): ${missing.join(', ')}.\n` +
      'Create backend/.env from backend/.env.example and set these values.'
  );
  process.exit(1);
}

module.exports = {
  port: Number(process.env.PORT) || 5003,
  mongodbUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1h',
  // Comma-separated list of allowed frontend origins
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
};
