import jwt from 'jsonwebtoken';
import axios from 'axios';


const authMiddleware = async (req, res, next) => {
    try {
        // Get token from cookie or Authorization header
        let token = req.cookies.token || req.headers.authorization?.split(' ')[1];
        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        // Decode the token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Fetch user data from user service
        const response = await axios.get(`http://localhost:3001/profile`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const user = response.data.user; // fix: get nested user

        if (!user) {
            return res.status(401).json({ message: "User data not found" });
        }

        req.user = user;
        next();

    } catch (error) {
        console.error("Authentication error:", error.response?.data || error.message);
        res.status(500).json({ message: "Authentication failed" });
    }
};


const isCaptain = async (req, res, next) => {
    try {
        const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: "Unauthorized" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const response = await axios.get(`http://localhost:3000/captain/profile`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const captain = response.data;

        if (!captain) {
            return res.status(401).json({ message: "Captain Data not Get" });
        }

        req.captain = captain;

        next();
    } catch (error) {
        console.error("Authentication error:",error.message); 
        res.status(500).json({ message: "Authentication failed" });
    }
}

export { authMiddleware, isCaptain };
