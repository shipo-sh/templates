const fs = require("fs");
const http = require("http");
const baked = fs.readFileSync(__dirname + "/dist/message.txt", "utf8");
http.createServer((req, res) => res.end(`baked at build: ${baked}\n`)).listen(process.env.PORT || 8080);
