import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const protectRoute = async(req, res, next) => {
    try {
        const accessToken = req.cookies.accessToken;

        if (!accessToken) {
            return res.status(401).json({ message: "Not authorized, no access token provided" });
        }

        try {
            const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
            const user = await User.findById(decoded.userId).select("-password");    // -password znaci da ne zelimo da nam se vrati password

            if (!user) {
                return res.status(401).json({ message: "User not found" });
            }

            req.user = user; 
            next();

        }catch (error) {
            if (error.name === "TokenExpiredError") {
                return res.status(401).json({ message: "Access token expired" });
            }else{
                throw error;
            }
        }

    }catch (error) {
        console.log("Protect route error middlewere:", error);
        res.status(401).json({ message: "Not authorized, token failed", error: error.message });
    }

}

export const adminRoute = (req, res, next) => {
    if(req.user && req.user.role === 'admin'){
        next(); 
    }
    else{
        res.status(403).json({message: "Denaid -Admin access only"});
    }

}