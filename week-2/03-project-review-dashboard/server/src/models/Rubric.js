import mongoose from "mongoose";

const criterionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { _id: false }
);

const rubricSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    criteria: {
      type: [criterionSchema],
      validate: { validator: (arr) => arr.length > 0, message: "criteria must be non-empty" },
    },
    assignmentInstructions: { type: String, required: true, trim: true, maxlength: 3000 },
  },
  { timestamps: true }
);

export default mongoose.model("Rubric", rubricSchema);
