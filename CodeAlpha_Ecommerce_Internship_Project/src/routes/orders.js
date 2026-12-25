const router = require("express").Router();
const auth = require("../middleware/auth");
const Product = require("../models/Product");
const Order = require("../models/Order");

router.post("/", auth, async (req, res) => {
  try {
    const { items, deliveryAddress } = req.body;
    if (!Array.isArray(items) || items.length === 0 || !deliveryAddress?.trim())
      return res.status(400).json({ message: "Cart items and delivery address are required." });

    const orderItems = [];
    let total = 0;
    for (const item of items) {
      const product = await Product.findById(item.productId);
      const quantity = Number(item.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1)
        return res.status(400).json({ message: "One or more cart items are invalid." });
      if (product.stock < quantity)
        return res.status(400).json({ message: `${product.name} does not have enough stock.` });
      orderItems.push({ product: product._id, name: product.name, price: product.price, quantity });
      total += product.price * quantity;
    }

    for (const item of orderItems) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
    }
    const order = await Order.create({
      user: req.user.id, items: orderItems, total,
      deliveryAddress: deliveryAddress.trim()
    });
    res.status(201).json({ message: "Order placed successfully.", order });
  } catch { res.status(500).json({ message: "Could not place order." }); }
});

router.get("/my-orders", auth, async (req, res) => {
  try {
    res.json(await Order.find({ user: req.user.id }).sort({ createdAt: -1 }));
  } catch { res.status(500).json({ message: "Could not load your orders." }); }
});
module.exports = router;
