const express = require('express');
const Borrow = require("../models/borrow.cjs")
const Book = require("../models/Book.cjs")
const protect = require("../middleware/authMiddleware.js")

const router = express.Router();

// Borrow a book
router.post("/", protect, async (req, res) => {
  try {
    const { bookId, dueDate } = req.body;
    const book = await Book.findById(bookId);
    if (!book || !book.available) return res.status(400).json({ message: "Book not available" });

    const borrow = new Borrow({ user: req.user.id, book: bookId, dueDate });
    book.available = false;
    await book.save();
    await borrow.save();

    res.status(201).json({ message: "Book borrowed", borrow });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

