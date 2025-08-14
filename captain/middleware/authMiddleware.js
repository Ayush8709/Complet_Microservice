import jwt from 'jsonwebtoken';
import Captain from '../models/captain.model.js'; // Make sure you're importing the Captain model here
import BlacklistToken from '../models/blacklisttoken.model.js';

const authMiddleware = async (req, res, next) => {
    try {
        // Get token from cookie or Authorization header
        let token = req.cookies.token || req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Check if the token is blacklisted
        const isBlacklisted = await BlacklistToken.findOne({ token });
        if (isBlacklisted) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Decode the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find the captain using the decoded `userId` (which is actually the captainId in the JWT)
        const captain = await Captain.findById(decoded.userId); // Adjusted to use `Captain` model instead of `User`

        if (!captain) {
            return res.status(401).json({ message: "Unauthorized user" });
        }

        // Add captain to the request object
        req.captain = captain;

        // Proceed to the next middleware or controller
        next();
    } catch (error) {
        console.error("Authentication error:", error); // Log the actual error for debugging
        res.status(500).json({ message: "Authentication failed" });
    }
};

export default authMiddleware;
