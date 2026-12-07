import "dotenv/config";
import cors from "cors";
import crypto from "node:crypto";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

// Set up the API server and its local SQLite store
const app = express();
const db = new DatabaseSync("database.db");
const PORT = Number(process.env.PORT) || 3000;
const PROJECT_DIR = path.dirname(fileURLToPath(import.meta.url));

// Create account and saved-place tables on first launch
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

// Add the coordinates column to databases created by an earlier version
if (
  !db
    .prepare("PRAGMA table_info(saved_places)")
    .all()
    .some((column) => column.name === "coordinates")
) {
  db.exec("ALTER TABLE saved_places ADD COLUMN coordinates TEXT");
}

app.use(cors());
// Parse JSON request bodies before API handlers access req.body
app.use(express.json());

// Create proxy for the bette  facility feed so the browser can access it through this server
app.get("/api/openactive/better/facility-uses", async (req, res) => {
  const upstreamUrl = new URL(
    `/api/openactive/better/facility-uses${req.url.includes("?") ? req.url.slice(req.url.indexOf("?")) : ""}`,
    "https://better-admin.org.uk",
  );

  try {
    const response = await fetch(upstreamUrl);
    if (!response.ok) {
      return res
        .status(response.status)
        .json({ error: "Better API request failed" });
    }

    const feed = await response.json();
    // Convert absolute pagination URLs to paths so subsequent pages use this proxy.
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

// Store a salted scrypt hash instead of the users plain-text password
function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function checkPassword(password, saved) {
  // Recompute with the stored salt and compare with the persisted hash.
  const [salt, hash] = saved.split(":");
  return hashPassword(password, salt) === `${salt}:${hash}`;
}

// Register an account or verify credentials for an existing account.
app.post("/api/auth/:mode", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Enter a username and password" });
  }

  // Registration creates a random ID and relies on the unique username constraint.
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

  // Login returns the same public account fields as registration.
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

// Return a user's saved places with their stored JSON fields decoded.
app.get("/api/savedPlaces/:userId", (req, res) => {
  const places = db
    .prepare("SELECT * FROM saved_places WHERE user_id = ? ORDER BY id DESC")
    .all(req.params.userId);
  // Features and coordinates are stored as JSON text in SQLite.
  res.json(
    places.map((place) => ({
      ...place,
      feature: JSON.parse(place.feature),
      coordinates: place.coordinates ? JSON.parse(place.coordinates) : null,
    })),
  );
});

// Save the selected feature snapshot and its map coordinates for later display.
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

  // The unique user/feature key prevents duplicate favourites.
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

// Delete one saved feature and report when no matching row existed.
app.delete("/api/savedPlaces/:userId/:featureId", (req, res) => {
  const result = db
    .prepare("DELETE FROM saved_places WHERE user_id = ? AND feature_id = ?")
    .run(req.params.userId, req.params.featureId);
  // SQLite reports zero changes when the requested favourite did not exist.
  if (!result.changes)
    return res.status(404).json({ error: "Saved place not found" });
  res.status(204).end();
});

// Serve the built client and route other browser paths back to its entry page.
app.use(express.static(path.join(PROJECT_DIR, "dist")));
app.get("/{*path}", (req, res) => {
  res.sendFile(path.join(PROJECT_DIR, "dist", "index.html"));
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
