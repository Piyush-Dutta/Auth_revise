import express from "express";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";

import AuthRouter from "./Routes/AuthRoutes.js";
import { bookListSchema } from "./Types/type.js";
import { Books } from "./db/books.js";

const app = express();

app.use(express.json());
app.use(cookieParser());

// Authentication routes
app.use("/auth", AuthRouter);

// CREATE BOOK
app.post("/books", async (req, res) => {
    const { data, success, error } =
        bookListSchema.safeParse(req.body);

    if (!success) {
        return res.status(400).json({
            message: "Invalid book details",
            errors: error.issues
        });
    }

    try {
        const newBook = await Books.create(data);

        return res.status(201).json({
            message: "Book created successfully",
            book: newBook
        });
    } catch (error) {
        return res.status(500).json({
            message: "Book creation failed"
        });
    }
});

// GET ALL BOOKS
app.get("/books", async (req, res) => {
    try {
        const books = await Books.find();

        return res.status(200).json({
            books
        });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch books"
        });
    }
});

// GET SINGLE BOOK
app.get("/books/:id", async (req, res) => {
    try {
        const book = await Books.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        return res.status(200).json({ book });
    } catch (error) {
        return res.status(500).json({
            message: "Failed to fetch book"
        });
    }
});

// UPDATE BOOK
app.put("/books/:id", async (req, res) => {
    const { data, success, error } =
        bookListSchema.safeParse(req.body);

    if (!success) {
        return res.status(400).json({
            message: "Invalid book details",
            errors: error.issues
        });
    }

    try {
        const updatedBook = await Books.findByIdAndUpdate(
            req.params.id,
            data,
            { new: true, runValidators: true }
        );

        if (!updatedBook) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        return res.status(200).json({
            message: "Book updated successfully",
            book: updatedBook
        });
    } catch (error) {
        return res.status(500).json({
            message: "Book update failed"
        });
    }
});

// DELETE BOOK
app.delete("/books/:id", async (req, res) => {
    try {
        const deletedBook = await Books.findByIdAndDelete(
            req.params.id
        );

        if (!deletedBook) {
            return res.status(404).json({
                message: "Book not found"
            });
        }

        return res.status(200).json({
            message: "Book deleted successfully"
        });
    } catch (error) {
        return res.status(500).json({
            message: "Book deletion failed"
        });
    }
});

// DATABASE CONNECTION
async function startServer() {
    try {
        await mongoose.connect(process.env.MONGODB_URL);

        console.log("MongoDB connected successfully");

        app.listen(3000, () => {
            console.log("Server running on port 3000");
        });
    } catch (error) {
        console.log("Database connection failed:", error.message);
    }
}

startServer();
