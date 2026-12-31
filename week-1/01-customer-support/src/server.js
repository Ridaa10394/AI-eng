import "dotenv/config";
import { createApp } from "./app.js";

if (!process.env.OPENROUTER_API_KEY) {
  console.error("Missing OPENROUTER_API_KEY. Copy .env.example to .env and set it.");
  process.exit(1);
}

const port = process.env.PORT || 3000;
createApp().listen(port, () => console.log(`Support assistant listening on http://localhost:${port}`));
