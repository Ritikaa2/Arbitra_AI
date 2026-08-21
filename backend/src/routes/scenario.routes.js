import { Router } from 'express';
import { scenarioController } from '../controllers/scenario.controller.js';

const router = Router();

router.get('/', scenarioController.getAllScenarios);
router.get('/:id', scenarioController.getScenarioById);

export default router;
