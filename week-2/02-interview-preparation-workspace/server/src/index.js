import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

if (!process.env.OPENROUTER_API_KEY) {
  console.error("Missing OPENROUTER_API_KEY. Copy .env.example to .env and set it.");
  process.exit(1);
}

const port = process.env.PORT || 5000;

try {
  await connectDB();
  app.listen(port, () => console.log(`Interview workspace API listening on http://localhost:${port}`));
} catch (err) {
  console.error("Failed to start:", err.message);
  process.exit(1);
}
