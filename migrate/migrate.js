// Runs before each new version goes live (shipo.toml: pre_deploy). Idempotent.
const { Client } = require("pg");
(async () => {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await db.query(`CREATE TABLE IF NOT EXISTS releases (version text, at timestamptz DEFAULT now())`);
  await db.query(`INSERT INTO releases (version) VALUES ($1)`, [process.env.APP_VERSION || "dev"]);
  console.log("migrated for version", process.env.APP_VERSION || "dev");
  await db.end();
})().catch((e) => { console.error("migration failed:", e.message); process.exit(1); });
