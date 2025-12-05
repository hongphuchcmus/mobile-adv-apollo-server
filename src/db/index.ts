import { drizzle } from "drizzle-orm/better-sqlite3";

process.loadEnvFile(".env");

export const db = drizzle(process.env.DB_FILE_NAME!);
