import express from 'express';
const router = express.Router();
import { createRide, acceptRide } from '../controller/ride.controller.js';
import { authMiddleware, isCaptain } from '../middleware/authMiddleware.js';

router.post('/create-ride', authMiddleware, createRide);
router.post('/accept-ride/:rideId', isCaptain, acceptRide);

export default router;

