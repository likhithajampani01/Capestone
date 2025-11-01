const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

const app = express();
app.use(express.json());
const JWT_SECRET = process.env.JWT_SECRET || "secret123";


let users = [];
let books = [];
let borrows = [];
let returns = [];
const auth = (req, res, next) => {
    const token = req.headers.authorization;
    if (!token) return res.status(401).json({ error: "Access denied" });

    try {
        const verified = jwt.verify(token, JWT_SECRET);
        req.user = verified;
        next();
    } catch {
        res.status(400).json({ error: "Invalid token" });
    }
};

// --------------------- User Routes ---------------------

// Register user
app.post("/api/register", async (req, res) => {
    try {
        const { username, password, email, mobile, admin } = req.body;
        if (users.find(u => u.username === username)) return res.status(400).json({ error: "User exists" });

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = { id: users.length + 1, username, password: hashedPassword, email, mobile, admin: !!admin };
        users.push(user);
        res.json({ message: "User registered", user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Authenticate user
app.post("/api/login", async (req, res) => {
    try {
        const { username, password } = req.body;
        const user = users.find(u => u.username === username);
        if (!user) return res.status(400).json({ error: "User not found" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(400).json({ error: "Invalid password" });

        const token = jwt.sign({ id: user.id, admin: user.admin }, JWT_SECRET, { expiresIn: "1h" });
        res.json({ message: "Login successful", token });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all users (admin only)
app.get("/api/users", auth, (req, res) => {
    if (!req.user.admin) return res.status(403).json({ error: "Access denied" });
    res.json(users);
});

// --------------------- Book Routes ---------------------

// Add new book (admin only)
app.post("/api/books", auth, (req, res) => {
    if (!req.user.admin) return res.status(403).json({ error: "Access denied" });
    const { name, author, genre } = req.body;
    const book = { id: books.length + 1, name, author, genre, available: true };
    books.push(book);
    res.json({ message: "Book added", book });
});

// Get all books
app.get("/api/books", (req, res) => {
    res.json(books);
});

// Update book (admin only)
app.put("/api/books/:id", auth, (req, res) => {
    if (!req.user.admin) return res.status(403).json({ error: "Access denied" });
    const book = books.find(b => b.id == req.params.id);
    if (!book) return res.status(404).json({ error: "Book not found" });

    const { name, author, genre, available } = req.body;
    if (name) book.name = name;
    if (author) book.author = author;
    if (genre) book.genre = genre;
    if (available !== undefined) book.available = available;

    res.json({ message: "Book updated", book });
});

// --------------------- Borrow/Return ---------------------

// Borrow a book
app.post("/api/borrow", auth, (req, res) => {
    const { bookId } = req.body;
    const book = books.find(b => b.id == bookId);
    if (!book) return res.status(404).json({ error: "Book not found" });
    if (!book.available) return res.status(400).json({ error: "Book not available" });

    book.available = false;
    const borrow = { id: borrows.length + 1, userId: req.user.id, bookId: book.id, duedate: new Date(Date.now() + 15*24*60*60*1000) };
    borrows.push(borrow);
    res.json({ message: "Book borrowed", borrow });
});

// Return a book
app.post("/api/return", auth, (req, res) => {
    const { borrowId } = req.body;
    const borrow = borrows.find(b => b.id == borrowId && b.userId == req.user.id);
    if (!borrow) return res.status(404).json({ error: "Borrow record not found" });

    const book = books.find(b => b.id == borrow.bookId);
    if (book) book.available = true;

    const ret = { id: returns.length + 1, borrowId: borrow.id, userId: req.user.id, fine: 0 };
    returns.push(ret);

    // Remove borrow record
    borrows = borrows.filter(b => b.id != borrowId);

    res.json({ message: "Book returned", ret });
});

// --------------------- Start Server ---------------------

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));