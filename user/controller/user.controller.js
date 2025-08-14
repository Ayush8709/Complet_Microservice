import User from '../models/user.model.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import BlacklistToken from '../models/blacklisttoken.model.js';
import { subscribeToQueue,publishToQueue } from '../service/rabbit.js';
import EventEmitter from 'events'; 
const rideEventEmitter = new EventEmitter();


const userRegister = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "User already exists" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({ name, email, password: hashedPassword });

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.cookie('token', token, { httpOnly: true, maxAge: 3600000 });


        res.status(201).json({ message: "User created successfully", user, token });

    } catch (error) {
        res.status(500).json({ message: "User servvices not working" });
    }
}

const userLogin = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "User not found" });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(400).json({ message: "Invalid password" });
        }

        const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.cookie('token', token, { httpOnly: true, maxAge: 3600000 });

        res.status(200).json({ message: "User logged in successfully", user, token });


    } catch (error) {
        res.status(500).json({ message: "User login services not working" });
    }
}

const userLogout = async (req, res) => {
    try {
        const token = req.cookies.token;
        res.clearCookie('token');
        await BlacklistToken.create({ token });
        res.status(200).json({ message: "User logged out successfully" });

    } catch (error) {
        res.status(500).json({ message: "User logout services not working" });
    }
}

const profile = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(400).json({ message: "User information is missing" });
        }

        res.status(200).json({message:"Profile fetched successfully",user:req.user});
    } catch (error) {
        console.error("Profile error:", error);
        res.status(500).json({ message: "Profile services not working" });
    }
};

const acceptRide = async (req, res) => {
    rideEventEmitter.on("rideAccepted", (ride) => {
        console.log("Ride accepted:", ride);
        res.status(200).json({ message: "Ride accepted successfully" });
    });

    setTimeout(() => {
        res.status(204).send();
    }, 30000);

    subscribeToQueue("rideAccepted", async (msg) => {
        const data = JSON.parse(msg);
        await rideEventEmitter.emit("rideAccepted", data);
    });

}

export { userRegister, userLogin, userLogout, profile, acceptRide };





