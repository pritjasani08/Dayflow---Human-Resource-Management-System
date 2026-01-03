import express from 'express';
import { createLeave, getLeaves, updateLeaveStatus, getMyLeaves } from '../controllers/leave.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/', authenticate, createLeave);
router.get('/me', authenticate, getMyLeaves);
router.get('/', authenticate, getLeaves);
router.put('/:id/status', authenticate, updateLeaveStatus);

export default router;

