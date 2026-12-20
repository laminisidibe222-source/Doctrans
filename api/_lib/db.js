// Neon Postgres — pool partagé entre les fonctions serverless (réutilisé tant
// que l'instance chaude reste en vie).
import pg from "pg";

const { Pool } = pg;

let pool = null;

export function getPool() {
  if (pool) return pool;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured");
  }

  pool = new Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 8000,
  });

  // Une connexion idle qui meurt ne doit pas faire tomber l'instance.
  pool.on("error", (err) => console.error("[db] idle client error:", err.message));

  return pool;
}
