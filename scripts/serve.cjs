// Small dependency-free local development server. Only serves dist/.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "../dist");
const port = Number(process.env.PORT || 8080);
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".txt": "text/plain" };
http.createServer((req, res) => {
  let file;
  try {
    const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
    if (!file.startsWith(root + path.sep)) throw new Error("Outside static root");
  } catch {
    res.writeHead(400).end("Bad request");
    return;
  }
  fs.readFile(file, (err, body) => {
    if (err) {
      res.writeHead(404).end("Not found");
      return;
    }
    res.writeHead(200, {
      "Content-Type": (types[path.extname(file)] || "application/octet-stream") + "; charset=utf-8",
      "Cache-Control": "no-store"
    }).end(body);
  });
}).listen(port, "127.0.0.1", () => console.log("Jetstream: http://127.0.0.1:" + port));
