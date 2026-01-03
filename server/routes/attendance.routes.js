import express from 'express';
import { checkIn, checkOut, getAttendance, getAllAttendance } from '../controllers/attendance.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/checkin', authenticate, checkIn);
router.post('/checkout', authenticate, checkOut);
router.get('/me', authenticate, getAttendance);
router.get('/all', authenticate, getAllAttendance);

export default router;

