import { Router } from 'express';
import { goalController } from '../controllers/goal.controller.js';
import { optionalAuthenticate } from '../middleware/auth.middleware.js';

const router = Router();

router.use(optionalAuthenticate);

router.get('/', goalController.getGoals);
router.post('/', goalController.createGoal);
router.delete('/:id', goalController.deleteGoal);
router.patch('/:id/toggle', goalController.toggleGoal);

export default router;
