import express from 'express';
import { createHoliday, getHolidays, updateHoliday, deleteHoliday } from '../controllers/holiday.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/', authenticate, createHoliday);
router.get('/', authenticate, getHolidays);
router.put('/:id', authenticate, updateHoliday);
router.delete('/:id', authenticate, deleteHoliday);

export default router;

