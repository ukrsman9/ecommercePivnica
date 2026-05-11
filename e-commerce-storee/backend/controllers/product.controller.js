import { redis } from "../lib/redis.js";
import { cloudinary } from "../lib/cloudinary.js";
import Product from "../models/product.model.js";

export const getAllProducts = async (req, res) => {

    try {
        const products = await Product.find({});
        res.json(products);
    }
    catch (error) {
        console.log("Get all products error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }

}

export const getFeaturedProducts = async (req, res) => {

    try {
        let featuredProducts =await redis.get("featuredProducts");
        if(featuredProducts){
            return res.json(JSON.parse(featuredProducts)); 
        }

        // ako nema u redis bazi trazimo u mongo bazi
        featuredProducts = await Product.find({ isFeatured: true }).lean(); // lean vraca obicne JS objekte umesto mongoose objekata
        if(!featuredProducts){
            return res.status(404).json({message: "No featured products found"});
        }
        
        await redis.set("featured_products",JSON.stringify(featuredProducts));
        
    } catch (error) {
        console.log("Get featured products error in conntroler:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }

}

export const createProduct = async (req, res) => {
    try {
        const { name, description, price, image, category } = req.body;

        let cloudinaryResponse = null;

       if (image) {
        try {
            cloudinaryResponse = await cloudinary.uploader.upload(image, { folder: "products" });
        } catch (uploadError) {
            console.error("Cloudinary upload failed:", uploadError);
            return res.status(502).json({ message: "Image upload failed" });
        }
}

        const product = await Product.create({
            name,
            description,
            price,
            image: cloudinaryResponse?.secure_url || "",
            category,
        });

        res.status(201).json(product);
    } catch (error) {
        console.log("Create product error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }
};

export const deleteProduct = async (req, res) => {
    try {
        const productId = await Product.findById(req.params.id);
        
        if(!productId){
            return res.status(404).json({message: "Product not found"});
        }

        if(productId.image){
            const publicId = productId.image.split("/").pop().split(".")[0]; // izdvajanje public_id iz URL-a slike
            
            try {
                await cloudinary.uploader.destroy(`products/${publicId}`); // brisanje slike sa Cloudinary-a
                console.log("Image deleted from Cloudinary");
            } catch (error) {
                console.log("Error deleting image from Cloudinary:", error);

            }

            await Product.findByIdAndDelete(req.params.id);
            res.json({message: "Product deleted successfully"});
        }
    
    } catch (error) {
        console.log("DeleteProduct error:", error);    
        res.status(500).json({ message: "Server error", error: error.message });
    }

}

export const getRecommendedProducts = async (req, res) => {
    try {
        const product = await Product.aggregate([
        { 
                $sample: { size: 3 }
        },
        {
            $project: { 
                _id: 1,
                name: 1,
                description: 1,         
                image: 1,
                price: 1
            }
        }
        ]); // uzimanje 3 nasumicna proizvoda iz kolekcije

        res.json(product);
    } catch (error) {
        console.log("Get recommended products error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }

}

export const getProductsByCategory = async (req, res) => {
    const category = req.params.category;   
    try {
        const products = await Product.find({category:category});
        res.json({products});
    } catch (error) {
        console.log("Get products by category error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }


}

export const toggleFeaturedProduct = async (req, res) => {
    try {
        const productId = await Product.findById(req.params.id);
        
        if(productId){
            productId.isFeatured = !productId.isFeatured;
            const updatedProduct = await productId.save();
            await updateFeaturedProductsCache(); // osvezavanje redis keša
            res.json(updatedProduct);
        }
        else{
            return res.status(404).json({message: "Product not found"});
        }
   
   
    } catch (error) {
        console.log("Toggle featured product error:", error);
        res.status(500).json({ message: "Server error", error: error.message });
    }

}

async function updateFeaturedProductsCache() {

    try {
        const featuredProducts = await Product.find({ isFeatured: true }).lean();// lean vraca obicne JS objekte umesto mongoose objekata
        await redis.set("featured_products",JSON.stringify(featuredProducts));
    } catch (error) {
        console.log("Error updating featured products cache:", error);
   
    }
}