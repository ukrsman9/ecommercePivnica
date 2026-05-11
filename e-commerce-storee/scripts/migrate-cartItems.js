#!/usr/bin/env node
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const MONGO_URI = process.env.MONGO_URI || process.env.DATABASE_URL;
if (!MONGO_URI) {
  console.error('MONGO_URI not set in environment. Aborting migration.');
  process.exit(1);
}

// Load user model dynamically to avoid relative import issues
const modelsPath = path.resolve(process.cwd(), 'backend', 'models');
import(path.join(modelsPath, 'user.model.js')).then(({ default: User }) => {
  (async function migrate() {
    try {
      await mongoose.connect(MONGO_URI);
      console.log('Connected to MongoDB for migration');

      const cursor = User.find().cursor();
      let updated = 0;
      for (let doc = await cursor.next(); doc != null; doc = await cursor.next()) {
        const cart = doc.cartItems;
        // Skip if already an array of subdocs with product/quantity
        if (Array.isArray(cart) && cart.length > 0 && (cart[0].product || cart[0].id)) {
          continue;
        }

        // If cart is an object (legacy shape), convert
        if (cart && typeof cart === 'object' && !Array.isArray(cart)) {
          const newCart = [];
          for (const [key, val] of Object.entries(cart)) {
            // key might be productId or index; val might be quantity or object
            if (typeof val === 'number') {
              newCart.push({ product: key, quantity: val });
            } else if (val && typeof val === 'object') {
              // possible shapes: { quantity: X } or { id:..., quantity:...}
              const productId = val.product || val.id || key;
              const quantity = val.quantity || val.qty || 1;
              newCart.push({ product: productId, quantity });
            }
          }

          doc.cartItems = newCart;
          await doc.save();
          updated++;
        }
      }

      console.log(`Migration finished. Updated ${updated} user(s).`);
      await mongoose.disconnect();
      process.exit(0);
    } catch (err) {
      console.error('Migration error', err);
      process.exit(1);
    }
  })();
}).catch(err => {
  console.error('Failed to import User model for migration:', err);
  process.exit(1);
});
