import express from 'express';
import { getPayroll, getAllPayroll, createPayroll } from '../controllers/payroll.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/me', authenticate, getPayroll);
router.get('/', authenticate, getAllPayroll);
router.post('/', authenticate, createPayroll);

export default router;

