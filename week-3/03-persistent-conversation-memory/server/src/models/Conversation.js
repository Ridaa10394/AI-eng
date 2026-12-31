import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    title: { type: String, required: true, maxlength: 100 },
  },
  { timestamps: true, autoIndex: false }
);

export const Conversation = mongoose.model("Conversation", conversationSchema);
