import "dotenv/config";
import cors from "cors";
import crypto from "node:crypto";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const app = express();
const db = new DatabaseSync("database.db");
const PORT = Number(process.env.PORT) || 3001;
const PROJECT_DIR = path.dirname(fileURLToPath(import.meta.url));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS saved_places (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    feature_id TEXT NOT NULL,
    name TEXT NOT NULL,
    feature TEXT NOT NULL,
    coordinates TEXT,
    UNIQUE(user_id, feature_id)
  );
`);

if (
  !db
    .prepare("PRAGMA table_info(saved_places)")
    .all()
    .some((column) => column.name === "coordinates")
) {
  db.exec("ALTER TABLE saved_places ADD COLUMN coordinates TEXT");
}

app.use(cors());
app.use(express.json());

app.get("/api/openactive/better/facility-uses", async (req, res) => {
  const upstreamUrl = new URL(
    `/api/openactive/better/facility-uses${req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : ""}`,
    "https://better-admin.org.uk",
  );

  try {
    const response = await fetch(upstreamUrl);
    if (!response.ok) {
      return res.status(response.status).json({ error: "Better API request failed" });
    }

    const feed = await response.json();
    if (feed.next) {
      const nextUrl = new URL(feed.next);
      feed.next = `${nextUrl.pathname}${nextUrl.search}`;
    }
    res.set("Cache-Control", "public, max-age=300").json(feed);
  } catch (error) {
    console.error("Better API proxy failed:", error);
    res.status(502).json({ error: "Could not load Better facilities" });
  }
});

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function checkPassword(password, saved) {
  const [salt, hash] = saved.split(":");
  return hashPassword(password, salt) === `${salt}:${hash}`;
}

// Register or log in
app.post("/api/auth/:mode", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Enter a username and password" });
  }

  if (req.params.mode === "register") {
    const id = crypto.randomUUID();
    try {
      db.prepare(
        "INSERT INTO users (id, username, password) VALUES (?, ?, ?)",
      ).run(id, username.trim(), hashPassword(password));
      return res.json({ id, username: username.trim() });
    } catch {
      return res.status(409).json({ error: "Username already exists" });
    }
  }

  if (req.params.mode === "login") {
    const user = db
      .prepare("SELECT * FROM users WHERE username = ?")
      .get(username.trim());
    if (!user || !checkPassword(password, user.password)) {
      return res.status(401).json({ error: "Incorrect username or password" });
    }
    return res.json({ id: user.id, username: user.username });
  }

  res.status(404).json({ error: "Unknown action" });
});

// Get a user's saved places
app.get("/api/savedPlaces/:userId", (req, res) => {
  const places = db
    .prepare("SELECT * FROM saved_places WHERE user_id = ? ORDER BY id DESC")
    .all(req.params.userId);
  res.json(
    places.map((place) => ({
      ...place,
      feature: JSON.parse(place.feature),
      coordinates: place.coordinates ? JSON.parse(place.coordinates) : null,
    })),
  );
});

// Save a clicked map feature
app.post("/api/savedPlaces", (req, res) => {
  const { userId, featureId, name, feature, coordinates } = req.body;
  if (
    !userId ||
    featureId == null ||
    !name ||
    !feature ||
    !Array.isArray(coordinates)
  ) {
    return res.status(400).json({ error: "Missing saved place details" });
  }

  try {
    const result = db
      .prepare(
        "INSERT INTO saved_places (user_id, feature_id, name, feature, coordinates) VALUES (?, ?, ?, ?, ?)",
      )
      .run(
        userId,
        String(featureId),
        name,
        JSON.stringify(feature),
        JSON.stringify(coordinates),
      );
    res.status(201).json({ id: result.lastInsertRowid });
  } catch {
    res.status(409).json({ error: "This place is already saved" });
  }
});

// Remove a place from a user's favourites
app.delete("/api/savedPlaces/:userId/:featureId", (req, res) => {
  const result = db
    .prepare("DELETE FROM saved_places WHERE user_id = ? AND feature_id = ?")
    .run(req.params.userId, req.params.featureId);
  if (!result.changes)
    return res.status(404).json({ error: "Saved place not found" });
  res.status(204).end();
});

app.use(express.static(path.join(PROJECT_DIR, "dist")));
app.get("/{*path}", (req, res) => {
  res.sendFile(path.join(PROJECT_DIR, "dist", "index.html"));
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
