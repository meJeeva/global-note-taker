import Note from '../models/Note.js';
import File from '../models/File.js';

export const createNote = async (req, res) => {
  try {
    const { title, content = '', visibility = 'private' } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    let attachment;
    if (req.file) {
      const stored = await File.create({
        userId: req.userId,
        filename: req.file.originalname,
        filePath: `/uploads/${req.file.filename}`,
        fileType: req.file.mimetype,
      });
      attachment = {
        fileId: stored._id,
        filename: stored.filename,
        filePath: stored.filePath,
        fileType: stored.fileType,
      };
    }
    const note = await Note.create({ userId: req.userId, title, content, visibility, attachment });
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create note', error: err.message });
  }
};

export const getMyNotes = async (req, res) => {
  try {
    const notes = await Note.find({ userId: req.userId }).sort({ updatedAt: -1 });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch notes', error: err.message });
  }
};

export const getPublicNotes = async (req, res) => {
  try {
    const notes = await Note.find({ visibility: 'public' })
      .sort({ updatedAt: -1 })
      .populate('userId', 'name');
    res.json(notes);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch public notes', error: err.message });
  }
};

export const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Not found' });
    const isOwner = String(note.userId) === String(req.userId);
    const isPublic = note.visibility === 'public';
    if (!isOwner && !isPublic) return res.status(403).json({ message: 'Forbidden' });
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch note', error: err.message });
  }
};

export const updateNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Not found' });
    if (String(note.userId) !== String(req.userId)) return res.status(403).json({ message: 'Forbidden' });

    const { title, content, visibility } = req.body;
    if (title !== undefined) note.title = title;
    if (content !== undefined) note.content = content;
    if (visibility !== undefined) note.visibility = visibility;
    if (req.file) {
      const stored = await File.create({
        userId: req.userId,
        filename: req.file.originalname,
        filePath: `/uploads/${req.file.filename}`,
        fileType: req.file.mimetype,
      });
      note.attachment = {
        fileId: stored._id,
        filename: stored.filename,
        filePath: stored.filePath,
        fileType: stored.fileType,
      };
    } else if (req.body.attachmentRemove === 'true' || req.body.attachmentRemove === true) {
      note.attachment = undefined;
    }
    await note.save();
    res.json(note);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update note', error: err.message });
  }
};

export const deleteNote = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) return res.status(404).json({ message: 'Not found' });
    if (String(note.userId) !== String(req.userId)) return res.status(403).json({ message: 'Forbidden' });
    await note.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete note', error: err.message });
  }
};
