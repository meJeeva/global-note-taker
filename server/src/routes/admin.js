import { Router } from 'express';
import auth from '../middleware/auth.js';
import { getDbStats } from '../controllers/adminController.js';

const router = Router();

router.use(auth);
router.get('/db-stats', getDbStats);

export default router;
