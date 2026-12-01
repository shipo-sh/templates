// Keeps a counter in a file: with a volume at /data it survives deploys and moves.
const fs = require("fs");
const file = (process.env.DATA_DIR || "/data") + "/counter.txt";
require("http").createServer((req, res) => {
  let n = 0;
  try { n = Number(fs.readFileSync(file, "utf8")) || 0; } catch {}
  fs.writeFileSync(file, String(++n));
  res.end(`hit ${n} stored in ${file} (served by ${require("os").hostname()})\n`);
}).listen(process.env.PORT || 8080);
