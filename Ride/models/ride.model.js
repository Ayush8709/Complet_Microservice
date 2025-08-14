import mongoose from 'mongoose';

const rideSchema = new mongoose.Schema({
    captain : {
        type: mongoose.Schema.Types.ObjectId,
        // ref: 'Captain',
        // required: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        
    },
    
    pickup: {
        type: String,
        required: true,
    },
    destination: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ['requested', 'accepted', 'started', 'completed'],
        default: 'requested'
    }
}, { timestamps: true });

const Ride = mongoose.model("Ride", rideSchema);

export default Ride;
