import express from 'express';
import { signIn, signUp, verifyEmail, resendVerification } from '../controllers/auth.controller.js';

const router = express.Router();

router.post('/signin', signIn);
router.post('/signup', signUp);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerification);

export default router;

