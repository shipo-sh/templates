// Counts visits in Postgres. DATABASE_URL comes from `shipo db add postgres`.
const http = require("http");
const os = require("os");
const { Pool } = require("pg");

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5, connectionTimeoutMillis: 3000 });

async function migrate() {
  await pool.query("CREATE TABLE IF NOT EXISTS visits (id bigserial PRIMARY KEY, at timestamptz NOT NULL DEFAULT now())");
}

http.createServer(async (req, res) => {
  if (req.url !== "/") { res.writeHead(404); return res.end(); }
  try {
    await pool.query("INSERT INTO visits DEFAULT VALUES");
    const { rows } = await pool.query("SELECT count(*)::int AS n, (SELECT inet_server_addr()::text) AS db FROM visits");
    res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
    res.end(`Visite n°${rows[0].n} (app ${os.hostname()}, base ${rows[0].db})\n`);
  } catch (err) {
    res.writeHead(503, { "content-type": "text/plain; charset=utf-8" });
    res.end(`base indisponible: ${err.message}\n`);
  }
}).listen(process.env.PORT || 3000, async () => {
  if (!process.env.DATABASE_URL) return console.log("no DATABASE_URL yet: shipo db add postgres");
  await migrate().catch((e) => console.error("migration failed:", e.message));
  console.log("listening");
});
