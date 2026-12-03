import mongoose from "mongoose";
import Note from "../../DB/models/note.model.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const createNote = async (req, res, next) => {
  try {
    const { title, content } = req.body;
    await Note.create({ title, content, userId: req.query.id });
    return res.status(201).json({ message: "Note created" });
  } catch (error) {
    next(error);
  }
};

export const updateNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    const note = await Note.findById(noteId);
    if (!note) return res.status(404).json({ message: "Note not found" });
    if (note.userId.toString() !== req.query.id) {
      return res.status(403).json({ message: "You are not the owner" });
    }

    const { title, content } = req.body;
    const updated = await Note.findByIdAndUpdate(
      noteId,
      { ...(title !== undefined && { title }), ...(content !== undefined && { content }) },
      { new: true, runValidators: true }
    );
    return res.status(200).json({ message: "updated", note: updated });
  } catch (error) {
    next(error);
  }
};

export const replaceNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    const note = await Note.findById(noteId);
    if (!note) return res.status(404).json({ message: "Note not found" });
    if (note.userId.toString() !== req.query.id) {
      return res.status(403).json({ message: "You are not the owner" });
    }

    const { title, content, userId } = req.body;
    const replaced = await Note.findOneAndReplace(
      { _id: noteId },
      { title, content, userId, createdAt: note.createdAt },
      { new: true, runValidators: true }
    );
    return res.status(200).json(replaced);
  } catch (error) {
    next(error);
  }
};

export const updateAllTitles = async (req, res, next) => {
  try {
    const { title } = req.body;
    const result = await Note.updateMany(
      { userId: req.query.id },
      { title },
      { runValidators: true }
    );
    if (result.matchedCount === 0) return res.status(404).json({ message: "No note found" });
    return res.status(200).json({ message: "All notes updated" });
  } catch (error) {
    next(error);
  }
};

export const deleteNote = async (req, res, next) => {
  try {
    const { noteId } = req.params;
    const note = await Note.findById(noteId);
    if (!note) return res.status(404).json({ message: "Note not found" });
    if (note.userId.toString() !== req.query.id) {
      return res.status(403).json({ message: "You are not the owner" });
    }
    const deleted = await Note.findByIdAndDelete(noteId);
    return res.status(200).json({ message: "deleted", note: deleted });
  } catch (error) {
    next(error);
  }
};

export const paginateSort = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit) || 10, 1);

    const notes = await Note.find({ userId: req.query.id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    return res.status(200).json(notes);
  } catch (error) {
    next(error);
  }
};

export const getNoteById = async (req, res, next) => {
  try {
    const note = await Note.findById(req.params.noteId);
    if (!note) return res.status(404).json({ message: "Note not found" });
    if (note.userId.toString() !== req.query.id) {
      return res.status(403).json({ message: "You are not the owner" });
    }
    return res.status(200).json(note);
  } catch (error) {
    next(error);
  }
};

export const getNoteByContent = async (req, res, next) => {
  try {
    const note = await Note.findOne({ userId: req.query.id, content: req.query.content });
    if (!note) return res.status(404).json({ message: "No note found" });
    return res.status(200).json(note);
  } catch (error) {
    next(error);
  }
};

export const getNotesWithUser = async (req, res, next) => {
  try {
    const notes = await Note.find({ userId: req.query.id })
      .select("title userId createdAt")
      .populate({ path: "userId", select: "email -_id" });
    return res.status(200).json(notes);
  } catch (error) {
    next(error);
  }
};

export const aggregateNotes = async (req, res, next) => {
  try {
    const { id, title } = req.query;
    const match = { userId: new mongoose.Types.ObjectId(id) };
    if (title) match.title = { $regex: escapeRegex(title), $options: "i" };

    const notes = await Note.aggregate([
      { $match: match },
      { $lookup: { from: "users", localField: "userId", foreignField: "_id", as: "user" } },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          title: 1,
          userId: 1,
          createdAt: 1,
          "user.name": 1,
          "user.email": 1,
        },
      },
    ]);
    return res.status(200).json(notes);
  } catch (error) {
    next(error);
  }
};

export const deleteAllNotes = async (req, res, next) => {
  try {
    await Note.deleteMany({ userId: req.query.id });
    return res.status(200).json({ message: "Deleted" });
  } catch (error) {
    next(error);
  }
};
