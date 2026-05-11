import Product from "../models/product.model.js";


export const addToCart = async (req, res) => {
    try {
        const {productId} = req.body;
        const user = req.user;
        // Normalize cartItems: if legacy object, convert in-memory for this request
        if (user.cartItems && !Array.isArray(user.cartItems) && typeof user.cartItems === 'object') {
            const arr = Object.entries(user.cartItems).map(([k, v]) => {
                if (typeof v === 'number') return { product: k, quantity: v };
                if (v && typeof v === 'object') return { product: v.product || v.id || k, quantity: v.quantity || v.qty || 1 };
                return { product: k, quantity: 1 };
            });
            user.cartItems = arr;
        }

        const existingItem = (user.cartItems || []).find((item) => (item.product || item.id) == productId);
        if (existingItem) {
            existingItem.quantity = (existingItem.quantity || 0) + 1;
        } else {
            user.cartItems = user.cartItems || [];
            user.cartItems.push({ product: productId, quantity: 1 });
        }
    
        await user.save();
        res.json(user.cartItems);
       

    } catch (error) {
        console.error("Error adding to cart:", error);
        res.status(500).json({message: "Server error"});
    }

}

export const removeAllFromCart = async (req, res) => {

    try {
        const {productId} = req.body;
        const user = req.user;

        // ensure array shape in-memory
        if (user.cartItems && !Array.isArray(user.cartItems) && typeof user.cartItems === 'object') {
            const arr = Object.entries(user.cartItems).map(([k, v]) => {
                if (typeof v === 'number') return { product: k, quantity: v };
                if (v && typeof v === 'object') return { product: v.product || v.id || k, quantity: v.quantity || v.qty || 1 };
                return { product: k, quantity: 1 };
            });
            user.cartItems = arr;
        }

        if (!productId) {
            user.cartItems = [];
        } else {
            user.cartItems = (user.cartItems || []).filter(item => (item.product || item.id) != productId);
        }

        await user.save();
        res.json(user.cartItems);
       

    } catch (error) {
        console.error("Error removing from cart:", error);
        res.status(500).json({message: "Server error"});
    }
}

export const updateQuantity = async (req, res) => {

    try {
        const {id:productId} = req.params;//  ono posle : 
        const {quantity} = req.body;
        const user = req.user;

        // normalize to array shape if needed
        if (user.cartItems && !Array.isArray(user.cartItems) && typeof user.cartItems === 'object') {
            const arr = Object.entries(user.cartItems).map(([k, v]) => {
                if (typeof v === 'number') return { product: k, quantity: v };
                if (v && typeof v === 'object') return { product: v.product || v.id || k, quantity: v.quantity || v.qty || 1 };
                return { product: k, quantity: 1 };
            });
            user.cartItems = arr;
        }

        const existingItem = (user.cartItems || []).find(item => (item.product || item.id) == productId);

        if (existingItem) {
            if (quantity === 0) { // remove item if quantity is 0
                user.cartItems = (user.cartItems || []).filter(item => (item.product || item.id) != productId);
                await user.save();
                return res.json(user.cartItems);
            }

            existingItem.quantity = quantity;
            await user.save();
            return res.json(user.cartItems);
        } else {
            return res.status(404).json({ message: "Product not found in cart" });
        }
    } catch (error) {
        console.log("Error updating cart item quantity:", error);
        res.status(500).json({message: "Server error"});
    }
}

export const getCartProducts = async (req, res) => {

    try {
        const products = await Product.find({_id: {$in: req.user.cartItems}});
        
        const cartItems = products.map(product => {
             const item = req.user.cartItems.find(cartItem => cartItem.id === product._id);   
             return {...product.toJSON(), quantity: item.quantity}
        
            });
        
        res.json(cartItems);
    } catch (error) {
        console.log("Error getting cart products:", error);
        res.status(500).json({message: "Server error"});
    }
}

