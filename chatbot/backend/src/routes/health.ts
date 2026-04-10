import { Router } from 'express';
import { getHealth, getDeepSeekHealth } from '../controllers/healthController';

const router = Router();

router.get('/', getHealth);
router.get('/deepseek', getDeepSeekHealth);

export default router;
