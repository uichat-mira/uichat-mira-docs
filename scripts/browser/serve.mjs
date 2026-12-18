import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css",
  ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg",
  ".json": "application/json", ".xml": "application/xml",
  ".webmanifest": "application/manifest+json", ".txt": "text/plain",
};

// Serve the real files, including the redirect pages and the real 404. A
// development SPA fallback would hide missing paths from the browser tests.
export async function serve(directory, base) {
  const root = resolve(directory);
  const notFound = await readFile(resolve(root, "404.html"));
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const path = decodeURIComponent(url.pathname);
      if (!path.startsWith(base + "/")) return res.writeHead(404).end();
      let file = resolve(root, "." + path.slice(base.length));
      if (file !== root && !file.startsWith(root + sep)) return res.writeHead(403).end();
      if ((await stat(file)).isDirectory()) {
        if (!path.endsWith("/")) return res.writeHead(301, { location: url.pathname + "/" + url.search }).end();
        file = resolve(file, "index.html");
      }
      const data = await readFile(file);
      res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(data);
    } catch {
      res.writeHead(404, { "content-type": types[".html"] }).end(notFound);
    }
  });
  await new Promise((ready, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", ready);
  });
  const origin = "http://127.0.0.1:" + server.address().port;
  return { origin, url: origin + base, close: () => server.close() };
}
