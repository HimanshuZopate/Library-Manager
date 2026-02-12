const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public'))); // Serve frontend files

// Mock Database (In-Memory)
let books = [
    { id: 1, title: "The Great Gatsby", author: "F. Scott Fitzgerald", status: "Read" },
    { id: 2, title: "1984", author: "George Orwell", status: "To Read" }
];

// Helper to generate IDs
const generateId = () => {
    return books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1;
};

// --- CRUD ROUTES ---

// READ: Get all books
app.get('/api/books', (req, res) => {
    res.json(books);
});

// CREATE: Add a new book
app.post('/api/books', (req, res) => {
    const newBook = {
        id: generateId(),
        title: req.body.title,
        author: req.body.author,
        status: req.body.status || "To Read"
    };
    books.push(newBook);
    res.status(201).json(newBook);
});

// UPDATE: Edit an existing book
app.put('/api/books/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const bookIndex = books.findIndex(b => b.id === id);

    if (bookIndex > -1) {
        books[bookIndex] = { ...books[bookIndex], ...req.body };
        res.json(books[bookIndex]);
    } else {
        res.status(404).json({ message: "Book not found" });
    }
});

// DELETE: Remove a book
app.delete('/api/books/:id', (req, res) => {
    const id = parseInt(req.params.id);
    books = books.filter(b => b.id !== id);
    res.json({ message: "Book deleted successfully" });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
