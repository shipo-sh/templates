const http = require("http");
const { Pool } = require("pg");
const db = new Pool({ connectionString: process.env.DATABASE_URL });
http.createServer(async (req, res) => {
  if (req.url === "/health") return res.end("ok");
  const { rows } = await db.query("SELECT version, at FROM releases ORDER BY at");
  res.setHeader("content-type", "text/plain; charset=utf-8");
  res.end(rows.map((r) => `${r.at.toISOString()} ${r.version}`).join("\n") + "\n");
}).listen(process.env.PORT, () => console.log("listening"));
