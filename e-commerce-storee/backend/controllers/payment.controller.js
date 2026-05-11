import { stripe } from "../lib/stripe.js";
import Coupon from "../models/coupons.model.js";
import Order from "../models/order.model.js";

export const createCheckoutSession =  async (req, res) => {
   try {
    const {products,couponCode} = req.body;

    if(!Array.isArray(products) || products.length === 0){
        return res.status(400).json({message: "Products array is required and cannot be empty."});
    }

    let totalAmount = 0;

    const lineItems = products.map((product) => {
        const amount = product.price * 100; // Convert to cents // stripe works with the smallest currency unit
        totalAmount += amount * product.quantity;

        return {
            price_data: {
                    currency: "eur",
                    product_data: {
                        name: product.name,
                        // Stripe expects 'images' (array) not 'image'
                        ...(product.image ? { images: [product.image] } : {}),
                    },
                    unit_amount: amount

                },
            quantity: product.quantity || 1,
        }
    });

    let coupon = null;

    // ensure req.user is available (set by protectRoute middleware)
    const userId = req.user && (req.user._id || req.user.id);

    if (couponCode) {
        coupon = await Coupon.findOne({ code: couponCode, userId: userId, isActive: true });
        if (coupon) {
            totalAmount -= Math.round((totalAmount * coupon.discountPercentage) / 100);
        }
    }

        let session;
        try {
            session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: lineItems,
        mode: "payment",
        success_url: `${process.env.CLIENT_URL}/purchase-success?session_id={CHECKOUT_SESSION_ID}`,  // stranica na koju se vraca korisnik
        cancel_url: `${process.env.CLIENT_URL}/purchase-cencelled`,
        discounts: coupon ? 
        [
            {
                coupon: await createStripeCoupon(coupon.discountPercentage),
            },
        ] : [],
        metadata: {
            userId: userId ? userId.toString() : '',
            couponCode: coupon ? coupon.code : '',
            products: JSON.stringify(
                products.map((p) => ({
                    id: p._id || p.id,
                    quantity: p.quantity || 1,
                    price: p.price || 0
                }))
            )
        },
            });
        } catch (stripeError) {
            console.error('Stripe checkout.sessions.create error:', stripeError);
            return res.status(500).json({ message: 'Stripe error', details: stripeError.message || stripeError.toString() });
        }
    if (totalAmount > 5000) { // if total is bigger than 50 EUR in cents
        if (userId) await createNewCoupon(userId);
    }
    res.status(200).json({id: session.id, url: session.url, totalAmount: totalAmount/100});

    } catch (error) {
     console.error("Error creating checkout session:", error);
     // surface some error details for easier debugging (non-sensitive)
     res.status(500).json({ message: "Internal server error", details: error.message });
    }
}

export const checkoutSuccess =  async (req, res) => {
    try {
        //console.log("Body received:", req.body);
        const { sessionId } = req.body;
        //console.log("Session ID:", sessionId); 
        const session = await stripe.checkout.sessions.retrieve(sessionId);
        //console.log("Stripe session retrieved:", session); 

        const existingOrder = await Order.findOne({ stripeSessionId: sessionId });
        if (existingOrder) {
            console.log("Order already exists:", existingOrder);
            return res.status(200).json({ newOrder: existingOrder });
        }


        if (session.payment_status === "paid") {
            try {
                const couponCode = session.metadata?.couponCode;
                const userId = session.metadata?.userId;
                if (couponCode && userId) {
                    await Coupon.findOneAndUpdate(
                        { code: couponCode, userId: userId },
                        { isActive: false }
                    );
                }
            } catch (err) {
                console.warn('Failed to deactivate coupon after successful payment', err);
            }
        }   

        const products = JSON.parse(session.metadata?.products || '[]');

        const newOrder = new Order({
            user: session.metadata?.userId,
            products: products.map(product => ({
                productId: product.id,
                quantity: product.quantity,
                price: product.price
            })),
            totalAmount: session.amount_total  / 100, // convert cents to euros                 
            stripeSessionId: sessionId,
        });

        await newOrder.save();
        res.status(200).json({newOrder});

    } catch (error) {
        console.error("Error in /checkout-success:", error);
        res.status(500).json({success:false, message: "Server error" });
    }
}


async function createStripeCoupon(discountPercentage) {
    const coupon = await stripe.coupons.create({
        percent_off: discountPercentage,
        duration: "once", 
    })

    return coupon.id;
}  

async function createNewCoupon(userId) {
    // remove any existing coupon for the user (delete by query)
    await Coupon.findOneAndDelete({ userId: userId });
    const newCoupon = new Coupon({
        code: "GIFT-" + Math.random().toString(36).substring(2, 8).toUpperCase(),
        discountPercentage: 10,
        expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        userId: userId
    });

    await newCoupon.save();
    return newCoupon;
} 

