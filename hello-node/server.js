const http = require("http");
const port = process.env.PORT || 3000;
http.createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/plain; charset=utf-8" });
  res.end(`Hello depuis Shipo 🚀 (pod ${require("os").hostname()})\n`);
}).listen(port, () => console.log(`listening on ${port}`));
