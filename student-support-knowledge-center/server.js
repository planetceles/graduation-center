const express = require("express");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { rateLimit } = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;
const USER = process.env.APP_USERNAME;
const PASS = process.env.APP_PASSWORD;
const DATA_FILE = path.join(__dirname, "data", "resources.json");

if (!USER || !PASS || PASS.length < 16) {
  console.error("Set APP_USERNAME and APP_PASSWORD (at least 16 characters) before starting.");
  process.exit(1);
}
if (process.env.NODE_ENV === "production") app.set("trust proxy", 1);
app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 120, standardHeaders: "draft-7", legacyHeaders: false }));

function safeEqual(a, b) {
  const aa = crypto.createHash("sha256").update(String(a)).digest();
  const bb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(aa, bb);
}
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Basic ")) {
    let decoded = "";
    try { decoded = Buffer.from(header.slice(6), "base64").toString("utf8"); } catch {}
    const split = decoded.indexOf(":");
    const u = split >= 0 ? decoded.slice(0, split) : "";
    const p = split >= 0 ? decoded.slice(split + 1) : "";
    if (safeEqual(u, USER) && safeEqual(p, PASS)) return next();
  }
  res.set("WWW-Authenticate", 'Basic realm="Student Support Knowledge Center", charset="UTF-8"');
  return res.status(401).send("Authentication required.");
}
function loadResources() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, "utf8")); }
  catch { return JSON.parse(fs.readFileSync(path.join(__dirname, "public", "resources.json"), "utf8")); }
}
function saveResources(items) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2), "utf8");
}
app.use("/api", requireAuth);
app.get("/api/resources", (req, res) => res.json(loadResources()));
app.post("/api/resources", (req, res) => {
  const item = req.body || {};
  const required = ["title", "institution", "category", "type", "url", "description"];
  if (required.some(k => typeof item[k] !== "string" || !item[k].trim())) return res.status(400).json({error:"Complete all required fields."});
  let parsed;
  try { parsed = new URL(item.url); } catch { return res.status(400).json({error:"Enter a valid URL."}); }
  if (!["https:", "http:"].includes(parsed.protocol)) return res.status(400).json({error:"Only web links are allowed."});
  const items = loadResources();
  const record = {
    id: "user-" + crypto.randomUUID(),
    title: item.title.trim(), institution: item.institution.trim(),
    category: item.category.trim(), type: item.type.trim(),
    url: parsed.href, description: item.description.trim(),
    verified: new Date().toISOString().slice(0,10),
    tags: Array.isArray(item.tags) ? item.tags.filter(x => typeof x === "string").slice(0,12) : [],
    priority: "User added"
  };
  items.unshift(record);
  saveResources(items);
  res.status(201).json(record);
});
app.delete("/api/resources/:id", (req, res) => {
  const items = loadResources();
  const next = items.filter(x => x.id !== req.params.id || !x.id.startsWith("user-"));
  if (next.length === items.length) return res.status(404).json({error:"Only user-added resources can be deleted."});
  saveResources(next);
  res.json({ok:true});
});
app.use(express.static(path.join(__dirname, "public"), { index: "index.html" }));
app.get("*", (req,res) => res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT, "0.0.0.0", () => console.log(`Knowledge Center listening on ${PORT}`));
