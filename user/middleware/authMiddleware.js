import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import BlacklistToken from '../models/blacklisttoken.model.js';

const authMiddleware = async (req, res, next) => {
    try {
        // Get token from cookie or Authorization header
        let token = req.cookies.token || req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const isBlacklisted = await BlacklistToken.findOne({ token });
        if (isBlacklisted) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Decode the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // console.log("this is userid",decoded);
        // Find the user based on the decoded ID
        const user = await User.findById(decoded.userId); // Ensure the field is `userId` from the JWT payload


        if (!user) {
            return res.status(401).json({ message: "Unauthorized user" });
        }

        // Add the user to the request object
        req.user = user;

        // Proceed to the next middleware or controller
        next();
    } catch (error) {
        console.error("Authentication error:", error); // Log the actual error for debugging
        res.status(500).json({ message: "Authentication failed" });
    }
};

export default authMiddleware;
