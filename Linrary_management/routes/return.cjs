
const express = require('express');
const Return = require('../models/return.cjs');
const Borrow = require("../models/borrow.cjs")
const Book = require("../models/Book.cjs")
const protect = require("../middleware/authMiddleware.js")

const router = express.Router();

// Return a book
router.post("/", protect, async (req, res) => {
  try {
    const { borrowId } = req.body;
    const borrow = await Borrow.findById(borrowId).populate("book");

    if (!borrow) return res.status(404).json({ message: "Borrow record not found" });
    if (borrow.returned) return res.status(400).json({ message: "Already returned" });

    const returnRecord = new Return({ borrowRecord: borrowId, fineAmount: 0 });

    borrow.returned = true;
    await borrow.save();

    borrow.book.available = true;
    await borrow.book.save();

    await returnRecord.save();
    res.json({ message: "Book returned", returnRecord });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

