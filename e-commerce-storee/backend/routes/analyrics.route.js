import express from "express"
import { adminRoute, protectRoute } from "../middleware/auth.middleware.js";
import { get } from "mongoose";
import { getAnalyricsData, getDailySales } from "../controllers/analyrics.controller.js";

const router = express.Router();

router.get("/",protectRoute, adminRoute, async (req, res) => {
    try {
       const analytics = await getAnalyricsData();

         const endDate = new Date();  // Current date and time
        const startDate = new Date(endDate.getTime() - (7 * 24 * 60 * 60 * 1000)); // 7 days ago

        const dailySales = await getDailySales(startDate, endDate);

        res.status(200).json({
                analyticsData: analytics,
                dailySalesData: dailySales
            }
        );
       

    } catch (error) {
        console.log("Error fetching analytics data:", error);
        res.status(500).json({ message: "Server Error", error: error.message });
    }
});

export  default router;