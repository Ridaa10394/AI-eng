import "dotenv/config";
import mongoose from "mongoose";
import Rubric from "./models/Rubric.js";
import { connectDB } from "./config/db.js";

const MOCK_RUBRIC = {
  title: "REST API Mini Project",
  assignmentInstructions:
    "Build a small REST API with Express that manages a collection of resources. The API must validate incoming data, return meaningful HTTP status codes and error messages, and keep routing, business logic and data access in separate modules.",
  criteria: [
    { name: "Functionality", description: "The API implements the required endpoints and they behave as described." },
    { name: "Validation", description: "Incoming data is checked and invalid requests are rejected with clear errors." },
    { name: "Error handling", description: "Failures are handled gracefully with appropriate status codes and no leaked internals." },
    { name: "Code organization", description: "Code is split into clear modules with sensible naming and separation of concerns." },
  ],
};

await connectDB();
const existing = await Rubric.findOne({ title: MOCK_RUBRIC.title });
if (existing) {
  console.log(`Mock rubric already exists: ${existing._id}`);
} else {
  const created = await Rubric.create(MOCK_RUBRIC);
  console.log(`Created mock rubric: ${created._id}`);
}
await mongoose.disconnect();
