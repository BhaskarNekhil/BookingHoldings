const { createClient } = require("redis");

let client;
let connecting;

function getClient() {
  if (!process.env.REDIS_URL) return null;
  if (!client) {
    client = createClient({ url: process.env.REDIS_URL });
    client.on("error", (error) => console.warn("Redis unavailable; continuing without cache:", error.message));
  }
  if (!connecting) {
    connecting = client.connect().catch((error) => {
      connecting = null;
      console.warn("Redis connection failed; continuing without cache:", error.message);
    });
  }
  return client;
}

async function getJson(key) {
  const redis = getClient();
  if (!redis) return null;
  try {
    await connecting;
    const value = await redis.get(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

async function setJson(key, value, ttlSeconds = 60) {
  const redis = getClient();
  if (!redis) return;
  try {
    await connecting;
    await redis.set(key, JSON.stringify(value), { EX: ttlSeconds });
  } catch {
    // Database reads remain the source of truth when Redis is unavailable.
  }
}

module.exports = { getJson, setJson };
