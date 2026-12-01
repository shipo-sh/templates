// Runs at build time: bakes PUBLIC_MESSAGE into a static file, like Next.js does with NEXT_PUBLIC_*.
const fs = require("fs");
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/message.txt", process.env.PUBLIC_MESSAGE || "(PUBLIC_MESSAGE was not set at build time)");
