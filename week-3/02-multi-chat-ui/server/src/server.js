import "dotenv/config";

if (!process.env.OPENROUTER_API_KEY) {
  console.error("Missing OPENROUTER_API_KEY. Copy .env.example to .env and set it.");
  process.exit(1);
}

const { default: app } = await import("./app.js");

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Memory-enabled tutor listening on http://localhost:${port}`));
