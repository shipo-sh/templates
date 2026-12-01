// The web entry point; the cron service overrides it with --start "node cleanup.js".
require("http").createServer((q, r) => r.end("not used by the cron service\n")).listen(process.env.PORT || 8080);
