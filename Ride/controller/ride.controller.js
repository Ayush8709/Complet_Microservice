import Ride from '../models/ride.model.js';
import { subscribeToQueue, publishToQueue } from '../service/rabbit.js';

const createRide = async (req, res) => {
    try {
        const { pickup, destination } = req.body;

        const newRide = new Ride({
            // user: req.user._id,
            pickup,
            destination,
            // captain: req.captain._id,
        });

        await newRide.save();
        publishToQueue("newRide", JSON.stringify(newRide)); // newRide name ka queue hai jisko ham jis koo ham rabbitmq tak veje hai 


        res.status(201).json({ message: 'Ride created successfully', ride: newRide });
        
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const acceptRide = async (req, res) => {
    try {
        const { rideId } = req.query;
        const ride = await Ride.findById(rideId);

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        ride.status = 'accepted';
        await ride.save();

        publishToQueue("rideAccepted", JSON.stringify(ride));

        res.status(200).json({ message: 'Ride accepted successfully', ride });
        
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

export  { createRide, acceptRide };
