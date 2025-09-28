import { Router } from 'express';
import auth from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { uploadFile, listMyFiles, deleteFile } from '../controllers/fileController.js';

const router = Router();

router.use(auth);

router.post('/upload', upload.single('file'), uploadFile);
router.get('/list', listMyFiles);
router.delete('/:id', deleteFile);

export default router;
