import "dotenv/config";

const missing = ["OPENROUTER_API_KEY", "MONGODB_URI"].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing ${missing.join(", ")}. Copy .env.example to .env and set them.`);
  process.exit(1);
}

const { default: app } = await import("./app.js");
const { connectDatabase } = await import("./db.js");

await connectDatabase(process.env.MONGODB_URI);

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Persistent tutor listening on http://localhost:${port}`));
