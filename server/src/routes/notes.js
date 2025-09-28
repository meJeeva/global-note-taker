import { Router } from 'express';
import auth from '../middleware/auth.js';
import { createNote, getMyNotes, getPublicNotes, getNoteById, updateNote, deleteNote } from '../controllers/noteController.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.use(auth);

router.get('/', getMyNotes);
router.get('/public', getPublicNotes);
router.post('/', upload.single('attachment'), createNote);
router.get('/:id', getNoteById);
router.put('/:id', upload.single('attachment'), updateNote);
router.delete('/:id', deleteNote);

export default router;
