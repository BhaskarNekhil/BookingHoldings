const { Pool } = require("pg");
const dotenvOptions = process.env.DOTENV_CONFIG_PATH
  ? { path: process.env.DOTENV_CONFIG_PATH }
  : {};
require("dotenv").config(dotenvOptions);

const pool = new Pool({
  host: process.env.DATABASE_HOST || process.env.POSTGRES_HOST,
  port: Number(process.env.DATABASE_PORT || process.env.POSTGRES_PORT || 5432),
  user: process.env.DATABASE_USER || process.env.POSTGRES_USER,
  password: process.env.DATABASE_PASSWORD ?? process.env.POSTGRES_PASSWORD,
  database: process.env.DATABASE_NAME || process.env.POSTGRES_DATABASE,
  max: Number(process.env.DATABASE_POOL_SIZE || 5),
});

pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error);
});

module.exports = pool;
