import Captain from '../models/captain.model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import BlacklistToken from '../models/blacklisttoken.model.js';
import { subscribeToQueue } from '../service/rabbit.js';

let pendingRequests = []; 

const captainRegister = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await Captain.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Captain already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await Captain.create({ name, email, password: hashedPassword });

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.cookie('token', token, { httpOnly: true, maxAge: 3600000 });

        res.status(201).json({ message: "Captain created successfully", user, token });

    } catch (error) {
        res.status(500).json({ message: "Captain services not working" });
    }
};

const captainLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await Captain.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Captain not found" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid password" });
        }

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.cookie('token', token, { httpOnly: true, maxAge: 3600000 });

        res.status(200).json({ message: "Captain logged in successfully", user, token });

    } catch (error) {
        res.status(500).json({ message: "Captain login services not working" });
    }
};

const captainLogout = async (req, res) => {
    try {
        const token = req.cookies.token;
        res.clearCookie('token');
        await BlacklistToken.create({ token });
        res.status(200).json({ message: "Captain logged out successfully" });

    } catch (error) {
        res.status(500).json({ message: "Captain logout services not working" });
    }
};

const profile = async (req, res) => {
    try {
        if (!req.captain) {
            return res.status(400).json({ message: "Captain information is missing" });
        }

        res.status(200).json({ message: "Profile fetched successfully", captain: req.captain });
    } catch (error) {
        console.error("Profile error:", error);
        res.status(500).json({ message: "Profile services not working" });
    }
};

const toggleAvailability = async (req, res) => {
    try {
        const captain = await Captain.findById(req.captain._id);
        captain.isAvailable = !captain.isAvailable;
        await captain.save();
        res.status(200).json({ message: "Availability updated successfully", captain });
    } catch (error) {
        res.status(500).json({ message: "Availability update services not working" });
    }
};

// Listen for new ride requests from RabbitMQ
const waitForNewRide = async (req, res) => {
    req.setTimeout(30000, () => {
        res.status(204).end(); // If timeout, send no content
    });

    pendingRequests.push(res);
};

// Subscribe to "newRide" queue using RabbitMQ
subscribeToQueue("newRide", (message) => {
    const ride = JSON.parse(message);
    
    pendingRequests.forEach(res => {
        res.status(200).json({ message: "New ride request received", ride });
    });

    // Clear the pendingRequests array
    pendingRequests = [];
});

export {
    captainRegister,
    captainLogin,
    captainLogout,
    profile,
    toggleAvailability,
    waitForNewRide
};
