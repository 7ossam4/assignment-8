import mongoose, { Schema, model } from "mongoose";

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  age: { type: Number, min: [18, "Age must be at least 18"], max: [60, "Age must be at most 60"] },
});

const User = mongoose.models.User || model("User", userSchema);
export default User;
