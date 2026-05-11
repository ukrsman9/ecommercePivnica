import express from "express"
import { getAllProducts,getFeaturedProducts,createProduct,deleteProduct,getRecommendedProducts,getProductsByCategory,toggleFeaturedProduct } from "../controllers/product.controller.js"
import { protectRoute,adminRoute } from "../middleware/auth.middleware.js"


const router = express.Router();

router.get("/", protectRoute,adminRoute,getAllProducts);// ovako se dopusta da samo neko mze da pristupi ovom
router.get("/featured", getFeaturedProducts);
router.get("/category/:category", getProductsByCategory);
router.get("/recommendations", getRecommendedProducts);

router.post("/", protectRoute,adminRoute,createProduct);
router.patch("/:id", protectRoute,adminRoute,toggleFeaturedProduct);
router.delete("/:id", protectRoute,adminRoute,deleteProduct);

export default router