import mongoose from "mongoose";
import { Conversation } from "./models/Conversation.js";
import { Message } from "./models/Message.js";

mongoose.set("bufferCommands", false);

const RETRY_MS = 5000;

export async function connectDatabase(uri) {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 3000 });
    await Promise.all([Conversation.createIndexes(), Message.createIndexes()]);
    console.log("MongoDB connected");
  } catch (err) {
    console.error(`MongoDB connection failed: ${err.message}. Retrying in ${RETRY_MS / 1000}s.`);
    await mongoose.disconnect().catch(() => {});
    setTimeout(() => connectDatabase(uri), RETRY_MS).unref();
  }
}
