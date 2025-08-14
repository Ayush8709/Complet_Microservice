import express from 'express';
import { captainRegister, captainLogin, captainLogout, profile, toggleAvailability, waitForNewRide } from '../controller/captain.controller.js';
import authMiddleware from '../middleware/authMiddleware.js'

const router = express.Router();

router.post('/register', captainRegister);
router.post('/login', captainLogin);
router.get('/logout', captainLogout); 
router.get('/profile',authMiddleware, profile);
router.patch('/toggle-availability',authMiddleware, toggleAvailability);
router.get('/new-ride',authMiddleware,waitForNewRide);

export default router;
