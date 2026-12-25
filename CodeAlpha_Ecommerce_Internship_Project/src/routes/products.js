const router = require("express").Router();
const Product = require("../models/Product");

router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.search) filter.name = { $regex: req.query.search, $options: "i" };
    res.json(await Product.find(filter).sort({ createdAt: -1 }));
  } catch { res.status(500).json({ message: "Could not load products." }); }
});

router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found." });
    res.json(product);
  } catch { res.status(400).json({ message: "Invalid product ID." }); }
});
module.exports = router;
