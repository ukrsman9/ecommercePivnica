import express from "express"
import dotenv from "dotenv"
import cookieParser from "cookie-parser"

import authRoutes from "./routes/auth.route.js"
import productRoutes from "./routes/product.route.js"
import cartRoutes from "./routes/cart.route.js"
import { connectDB } from "./lib/db.js"
import couponsRoutes from "./routes/coupons.route.js"
import paymentRoutes from "./routes/payment.route.js"
import analyricsRoutes from "./routes/analyrics.route.js"

dotenv.config();

const app = express();

console.log(process.env.PORT);
const PORT=process.env.PORT || 5000 ;

app.use(express.json({limit:"10mb"}));
app.use(cookieParser());

app.use("/api/auth" , authRoutes)
app.use("/api/products" , productRoutes)
app.use("/api/cart" , cartRoutes)
app.use("/api/coupons" , couponsRoutes)
app.use("/api/payments" , paymentRoutes)
app.use("/api/analytics" , analyricsRoutes)


app.listen(PORT, '0.0.0.0',() => {
 console.log("Server is running on http://localhost:" + PORT);

 connectDB();
}); 

