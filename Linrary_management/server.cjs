const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const userRoutes = require("./routes/userRoutes.cjs");
const bookRoutes = require("./routes/book.cjs");
const borrowRoutes = require("./routes/borrow.cjs");
const returnRoutes = require("./routes/return.cjs");

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors());

app.get("/", (req, res) => {
  res.send("Library Managemt System");
});

app.use("/api/users", userRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/borrow", borrowRoutes);
app.use("/api/return", returnRoutes);

const port = 3000;
app.listen(port, () => {
    console.log(`Server started on ${port}`);
});