const express = require('express');
const Book = require("../models/Book.cjs")
const protect = require("../middleware/authMiddleware.js")
const router = express.Router();

// Get all books
router.get("/", async (req, res) => {
  const books = await Book.find();
  res.json(books);
});

// Add new book
router.post("/", protect, async (req, res) => {
  try {
    const { title, author, genre, isbn, publishedYear } = req.body;
    const newBook = new Book({ title, author, genre, isbn, publishedYear });
    await newBook.save();
    res.status(201).json({ message: "Book added", book: newBook });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update
router.put("/:id", protect, async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: "Book updated", book });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete
router.delete("/:id", protect, async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: "Book deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

