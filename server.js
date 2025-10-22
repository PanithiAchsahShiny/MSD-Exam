const express = require('express');
const fs = require('fs');
const app = express();
const PORT = 3000;

const FILE_PATH = './books.json';

app.use(express.json());

function readBooks() {
  try {
    const data = fs.readFileSync(FILE_PATH, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading books file:', err.message);
    return [];
  }
}

function writeBooks(books) {
  try {
    fs.writeFileSync(FILE_PATH, JSON.stringify(books, null, 2));
  } catch (err) {
    console.error('Error writing to books file:', err.message);
  }
}

app.get('/books', (req, res) => {
  const books = readBooks();
  res.json(books);
});

app.get('/books/available', (req, res) => {
  const books = readBooks();
  const availableBooks = books.filter(b => b.available === true);
  res.json(availableBooks);
});

app.post('/books', (req, res) => {
  const { title, author, available } = req.body;
  if (!title || !author || typeof available !== 'boolean') {
    return res.status(400).json({ error: 'Invalid book data' });
  }

  const books = readBooks();
  const newId = books.length > 0 ? Math.max(...books.map(b => b.id)) + 1 : 1;
  const newBook = { id: newId, title, author, available };

  books.push(newBook);
  writeBooks(books);

  res.status(201).json(newBook);
});

app.put('/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  const { title, author, available } = req.body;

  const books = readBooks();
  const bookIndex = books.findIndex(b => b.id === bookId);

  if (bookIndex === -1) {
    return res.status(404).json({ error: 'Book not found' });
  }

  if (title !== undefined) books[bookIndex].title = title;
  if (author !== undefined) books[bookIndex].author = author;
  if (available !== undefined) books[bookIndex].available = available;

  writeBooks(books);
  res.json(books[bookIndex]);
});

app.delete('/books/:id', (req, res) => {
  const bookId = parseInt(req.params.id);
  let books = readBooks();

  const bookExists = books.some(b => b.id === bookId);
  if (!bookExists) {
    return res.status(404).json({ error: 'Book not found' });
  }

  books = books.filter(b => b.id !== bookId);
  writeBooks(books);

  res.json({ message: 'Book deleted successfully' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
