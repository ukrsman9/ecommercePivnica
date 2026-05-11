import mongoose from "mongoose";
import User from "./user.model.js";

const orderSchema = new mongoose.Schema(
{
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref: User,
        required:true
    },
    products:[
        {
            productId:{
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
                required:true
            },
            quantity:{
                type:Number,
                required:true,
                min:1
            },
            price:{
                type:Number,
                required:true,
                min:0
            }
        },
    ],
    totalAmount:{
        type:Number,
        required:true,
        min:0
    },
    stripeSessionId:{
        type:String,
            
    },


},{timestamps:true}

);

const Order = mongoose.model("Order", orderSchema);
export default Order;