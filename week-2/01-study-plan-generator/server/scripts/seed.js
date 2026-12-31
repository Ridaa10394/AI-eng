import "dotenv/config";
import mongoose from "mongoose";
import StudyGoal from "../models/StudyGoal.js";
import { connectDB } from "../config/db.js";

const deadline = new Date();
deadline.setUTCHours(0, 0, 0, 0);
deadline.setUTCDate(deadline.getUTCDate() + 4);

try {
  await connectDB();
  const goal = await StudyGoal.findOneAndUpdate(
    { subject: "React" },
    {
      subject: "React",
      topics: ["Hooks", "Routing", "Redux"],
      deadline,
      hoursPerDay: 1.5,
      proficiency: "Beginner",
      status: "active",
    },
    { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
  );
  console.log(`Seeded goal ${goal._id} (deadline ${deadline.toISOString().slice(0, 10)})`);
} catch (error) {
  console.error("Seeding failed:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
