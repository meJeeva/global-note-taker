import File from '../models/File.js';
import Note from '../models/Note.js';
import fs from 'fs';
import path from 'path';

export const uploadFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    const providedName = (req.body?.name || req.body?.filename || '').trim();
    const meta = await File.create({
      userId: req.userId,
      filename: providedName || req.file.originalname,
      filePath: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
    });
    res.status(201).json(meta);
  } catch (err) {
    res.status(500).json({ message: 'Failed to upload file', error: err.message });
  }
};

export const listMyFiles = async (req, res) => {
  try {
    const files = await File.find({ userId: req.userId }).sort({ createdAt: -1 });
    res.json(files);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch files', error: err.message });
  }
};

export const deleteFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.id);
    if (!file) return res.status(404).json({ message: 'Not found' });
    if (String(file.userId) !== String(req.userId)) return res.status(403).json({ message: 'Forbidden' });

    // Clear references in notes
    await Note.updateMany(
      { 'attachment.fileId': file._id, userId: req.userId },
      { $unset: { attachment: 1 } }
    );

    // Delete file from disk
    const abs = path.join(process.cwd(), file.filePath.replace(/^\//, ''));
    try {
      if (fs.existsSync(abs)) fs.unlinkSync(abs);
    } catch (_) { /* ignore fs errors */ }

    await file.deleteOne();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete file', error: err.message });
  }
};
