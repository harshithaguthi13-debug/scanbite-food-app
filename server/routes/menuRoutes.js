const express = require("express");
const router = express.Router();
const Menu = require("../models/Menu");

// GET all menu items
router.get("/", async (req, res) => {
  try {
    const menu = await Menu.find();
    res.json(menu);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST new item
router.post("/", async (req, res) => {
  try {
    const newItem = new Menu({
      name: req.body.name,
      price: req.body.price,
      category: req.body.category,
    });

    const savedItem = await newItem.save();
    res.status(201).json(savedItem);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// DELETE item
router.delete("/:id", async (req, res) => {
  try {
    await Menu.findByIdAndDelete(req.params.id);
    res.json({ message: "Item Deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});
// Delete all menu items
router.delete("/", async (req, res) => {
  try {
    await Menu.deleteMany({});
    res.json({ message: "All menu deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
module.exports = router;