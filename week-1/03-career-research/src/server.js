import "dotenv/config";

const missing = ["OPENROUTER_API_KEY", "TAVILY_API_KEY"].filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing ${missing.join(", ")}. Copy .env.example to .env and set them.`);
  process.exit(1);
}

const { default: app } = await import("./app.js");

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Career research assistant listening on http://localhost:${port}`));
