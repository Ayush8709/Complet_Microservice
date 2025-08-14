import express from 'express';
import { userRegister, userLogin, userLogout, profile, acceptRide } from '../controller/user.controller.js';
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router();

router.post('/register', userRegister);
router.post('/login', userLogin);
router.get('/logout', userLogout); 
router.get('/profile',authMiddleware, profile);
router.post('/accept-ride',authMiddleware, acceptRide);

export default router;
