// A background worker: no HTTP port, runs until stopped.
let n = 0;
setInterval(() => console.log(`worker tick ${++n} (${process.env.QUEUE || "default"} queue)`), 5000);
process.on("SIGTERM", () => { console.log("worker: finishing current job, bye"); process.exit(0); });
