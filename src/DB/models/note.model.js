import mongoose, { Schema, model } from "mongoose";

const noteSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      validate: {
        validator: (value) => !(value === value.toUpperCase() && value !== value.toLowerCase()),
        message: "Title must not be entirely uppercase",
      },
    },
    content: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  },
  { timestamps: true } 
);

const Note = mongoose.models.Note || model("Note", noteSchema);
export default Note;
