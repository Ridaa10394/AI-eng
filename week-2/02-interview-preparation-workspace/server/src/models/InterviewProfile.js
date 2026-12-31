import mongoose from "mongoose";

export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"];

const interviewProfileSchema = new mongoose.Schema(
  {
    role: { type: String, required: true, trim: true, maxlength: 100 },
    experienceLevel: { type: String, required: true, enum: EXPERIENCE_LEVELS },
    topics: {
      type: [{ type: String, trim: true, maxlength: 60 }],
      validate: { validator: (arr) => arr.length > 0, message: "topics must be non-empty" },
    },
  },
  { timestamps: true }
);

export default mongoose.model("InterviewProfile", interviewProfileSchema);
