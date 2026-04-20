import dotenv from "dotenv";

dotenv.config();

function readEnv(key, fallback = "") {
  const value = process.env[key] ?? fallback;
  if (typeof value === "string") {
    return value.trim();
  }
  return value;
}

const required = ["MONGO_URI", "JWT_SECRET"];

for (const key of required) {
  if (!readEnv(key)) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const env = {
  nodeEnv: readEnv("NODE_ENV", "development"),
  port: Number(readEnv("PORT", "5000")),
  mongoUri: readEnv("MONGO_URI"),
  jwtSecret: readEnv("JWT_SECRET"),
  jwtExpiresIn: readEnv("JWT_EXPIRES_IN", "7d"),
  clientOrigin: readEnv("CLIENT_ORIGIN", "http://localhost:5173")
};

