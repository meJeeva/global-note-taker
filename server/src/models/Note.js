import mongoose from 'mongoose';

const noteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, default: '' },
    visibility: { type: String, enum: ['public', 'private'], default: 'private' },
    attachment: {
      fileId: { type: mongoose.Schema.Types.ObjectId, ref: 'File' },
      filename: String,
      filePath: String,
      fileType: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model('Note', noteSchema);
