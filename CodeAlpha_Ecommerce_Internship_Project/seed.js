require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./src/models/Product");

const products = [
  { name: "Wireless Headphones", description: "Comfortable over-ear headphones with clear sound.", price: 1499, category: "Electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700", stock: 15 },
  { name: "Smart Watch", description: "A simple smart watch for everyday activity tracking.", price: 2299, category: "Electronics", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700", stock: 12 },
  { name: "Backpack", description: "Everyday backpack with a spacious main compartment.", price: 999, category: "Accessories", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700", stock: 20 },
  { name: "Running Shoes", description: "Lightweight shoes for walking and daily use.", price: 1899, category: "Fashion", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700", stock: 10 },
  { name: "Water Bottle", description: "Reusable bottle for school, work and travel.", price: 399, category: "Accessories", image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=700", stock: 30 },
  { name: "Desk Lamp", description: "Modern desk lamp for a study or work table.", price: 799, category: "Home", image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700", stock: 18 }
];

mongoose.connect(process.env.MONGODB_URI).then(async () => {
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log("Sample products inserted.");
  await mongoose.disconnect();
}).catch(err => { console.error(err); process.exit(1); });
