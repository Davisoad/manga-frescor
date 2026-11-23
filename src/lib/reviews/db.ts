import mysql from "mysql2/promise";
import type { Pool } from "mysql2/promise";

interface ReviewDatabaseGlobal {
  mangaefReviewPool?: Pool;
  mangaefReviewSchema?: Promise<void>;
}

const globalForReviews = globalThis as typeof globalThis & ReviewDatabaseGlobal;

export function getReviewPool(): Pool {
  if (!globalForReviews.mangaefReviewPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not configured");
    globalForReviews.mangaefReviewPool = mysql.createPool({
      uri: connectionString,
      ssl: { rejectUnauthorized: true, verifyIdentity: true },
      connectionLimit: 5,
      maxIdle: 5,
      idleTimeout: 60_000,
      waitForConnections: true,
      queueLimit: 10,
      connectTimeout: 10_000,
    });
  }
  return globalForReviews.mangaefReviewPool;
}

export async function ensureReviewSchema(): Promise<void> {
  if (!globalForReviews.mangaefReviewSchema) {
    globalForReviews.mangaefReviewSchema = (async () => {
      const pool = getReviewPool();
      await pool.execute(`
        CREATE TABLE IF NOT EXISTS mangaef_reviews (
          id CHAR(36) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
          name VARCHAR(60) NOT NULL,
          rating TINYINT UNSIGNED NOT NULL,
          comment VARCHAR(600) NOT NULL,
          status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          moderated_at DATETIME NULL DEFAULT NULL,
          KEY idx_mangaef_reviews_status_created (status, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
      await pool.execute(`
        CREATE TABLE IF NOT EXISTS mangaef_admin_sessions (
          token_hash CHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
          expires_at DATETIME NOT NULL,
          created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
          KEY idx_mangaef_admin_sessions_expiry (expires_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);
    })().catch((error: unknown) => {
      globalForReviews.mangaefReviewSchema = undefined;
      throw error;
    });
  }
  return globalForReviews.mangaefReviewSchema;
}
